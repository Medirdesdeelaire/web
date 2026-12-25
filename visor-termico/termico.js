/* Termovisor Web · lectura de fotos térmicas en el navegador.
   FLIR: JPG radiométrico (registros FFF). DJI: TIFF de temperaturas exportado con DJI Thermal Analysis Tool o con Termovisor.
   Todo ocurre en el equipo del usuario: las fotos no se envían a ningún sitio. */
(function (raiz) {
  "use strict";

  async function inflar(bytes) {
    const ds = new DecompressionStream("deflate");
    const flujo = new Blob([bytes]).stream().pipeThrough(ds);
    return new Uint8Array(await new Response(flujo).arrayBuffer());
  }

  /* PNG en escala de grises de 16 bits, sin entrelazado (el que usa FLIR para los datos en bruto). */
  async function png16(u8) {
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    let p = 8, w = 0, h = 0, prof = 0, tipo = 0; const idat = [];
    while (p < u8.length) {
      const len = dv.getUint32(p), t = String.fromCharCode(u8[p + 4], u8[p + 5], u8[p + 6], u8[p + 7]);
      if (t === "IHDR") { w = dv.getUint32(p + 8); h = dv.getUint32(p + 12); prof = u8[p + 16]; tipo = u8[p + 17]; }
      else if (t === "IDAT") idat.push(u8.subarray(p + 8, p + 8 + len));
      else if (t === "IEND") break;
      p += 12 + len;
    }
    if (prof !== 16 || tipo !== 0) throw new Error("PNG térmico no admitido");
    let total = 0; idat.forEach(c => total += c.length);
    const z = new Uint8Array(total); let o = 0; idat.forEach(c => { z.set(c, o); o += c.length; });
    const d = await inflar(z), bpp = 2, paso = w * bpp, sal = new Uint8Array(h * paso);
    for (let y = 0; y < h; y++) {
      const f = d[y * (paso + 1)], src = y * (paso + 1) + 1, dst = y * paso;
      for (let x = 0; x < paso; x++) {
        const a = x >= bpp ? sal[dst + x - bpp] : 0, b = y > 0 ? sal[dst + x - paso] : 0, c = (x >= bpp && y > 0) ? sal[dst + x - paso - bpp] : 0;
        let v = d[src + x];
        if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
        else if (f === 4) { const pp = a + b - c, pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c); v += (pa <= pb && pa <= pc) ? a : (pb <= pc ? b : c); }
        sal[dst + x] = v & 255;
      }
    }
    const raw = new Uint16Array(w * h);
    for (let i = 0; i < w * h; i++) raw[i] = sal[2 * i] | (sal[2 * i + 1] << 8);   // FLIR guarda el PNG con los bytes al revés
    return { w, h, raw };
  }

  /* Junta los segmentos APP1 «FLIR» del JPG y devuelve el bloque FFF. */
  function bloqueFFF(u8) {
    let p = 2, total = -1; const trozos = {};
    while (p + 4 < u8.length) {
      if (u8[p] !== 0xFF) { p++; continue; }
      const m = u8[p + 1];
      if (m === 0xD8 || m === 0x01 || (m >= 0xD0 && m <= 0xD7) || m === 0xFF) { p++; continue; }
      if (m === 0xDA || m === 0xD9) break;
      const len = (u8[p + 2] << 8) | u8[p + 3];
      if (m === 0xE1 && u8[p + 4] === 0x46 && u8[p + 5] === 0x4C && u8[p + 6] === 0x49 && u8[p + 7] === 0x52 && u8[p + 8] === 0) {
        trozos[u8[p + 10]] = u8.subarray(p + 12, p + 2 + len); total = u8[p + 11];
      }
      p += 2 + len;
    }
    if (total < 0) return null;
    let n = 0; for (let i = 0; i <= total; i++) { if (!trozos[i]) return null; n += trozos[i].length; }
    const fff = new Uint8Array(n); let o = 0;
    for (let i = 0; i <= total; i++) { fff.set(trozos[i], o); o += trozos[i].length; }
    return fff;
  }

  async function leerFLIR(u8) {
    const fff = bloqueFFF(u8); if (!fff) return null;
    const dv = new DataView(fff.buffer, fff.byteOffset, fff.byteLength);
    const dir = dv.getUint32(24), n = dv.getUint32(28), reg = {};
    for (let i = 0; i < n; i++) {
      const e = dir + 32 * i, tipo = dv.getUint16(e);
      if (tipo > 0 && !(tipo in reg)) reg[tipo] = { off: dv.getUint32(e + 12), len: dv.getUint32(e + 16) };
    }
    if (!reg[1] || !reg[32]) throw new Error("La foto FLIR no trae datos radiométricos");
    const r = reg[1], w = dv.getUint16(r.off + 2, true), h = dv.getUint16(r.off + 4, true), ini = r.off + 32;
    let raw;
    if (fff[ini] === 0x89 && fff[ini + 1] === 0x50) raw = (await png16(fff.subarray(ini, r.off + r.len))).raw;
    else { raw = new Uint16Array(w * h); for (let i = 0; i < w * h; i++) raw[i] = dv.getUint16(ini + 2 * i, true); }
    const c = reg[32].off, f = k => dv.getFloat32(c + k, true);
    const cam = { E: f(32), dist: f(36), Trefl: f(40) - 273.15, Tatm: f(44) - 273.15, Twin: f(48) - 273.15, tauWin: f(52), HR: f(60),
      R1: f(88), B: f(92), F: f(96), a1: f(112), a2: f(116), b1: f(120), b2: f(124), X: f(128), O: dv.getInt32(c + 776, true), R2: f(780) };
    if (!(cam.tauWin > 0)) cam.tauWin = 1;
    const par = { emisividad: cam.E, distancia: cam.dist, reflejada: cam.Trefl, aire: cam.Tatm, humedad: cam.HR <= 1 ? cam.HR * 100 : cam.HR };
    return { tipo: "FLIR", w, h, raw, cam, par, temperaturas: p => aGrados(raw, cam, p || par) };
  }

  /* Del valor en bruto a °C, con la emisividad, la reflejada, la distancia, el aire y la humedad (fórmula de FLIR). */
  function aGrados(raw, k, p) {
    const E = Math.max(0.01, Math.min(1, +p.emisividad)), dist = Math.max(0, +p.distancia), K = 273.15;
    const Tr = +p.reflejada + K, Ta = +p.aire + K, HR = Math.max(0, Math.min(100, +p.humedad)) / 100, Tw = k.Twin + K, tw = k.tauWin;
    const agua = HR * Math.exp(1.5587 + 0.06939 * (Ta - K) - 0.00027816 * (Ta - K) ** 2 + 0.00000068455 * (Ta - K) ** 3);
    const at = (al, be) => Math.exp(-Math.sqrt(dist / 2) * (al + be * Math.sqrt(agua)));
    const tau = k.X * at(k.a1, k.b1) + (1 - k.X) * at(k.a2, k.b2);
    const pl = t => k.R1 / (k.R2 * (Math.exp(k.B / t) - k.F)) - k.O;
    const resta = (1 - E) / E * pl(Tr) + (1 - tau) / E / tau * pl(Ta) + (1 - tw) / (E * tau * tw) * pl(Tw) + (1 - tau) / (E * tau * tw) / tau * pl(Ta);
    const div = E * tau * tw * tau, out = new Float32Array(raw.length);
    for (let i = 0; i < raw.length; i++) {
      const o = (raw[i] / div - resta + k.O) * k.R2, t = k.B / Math.log(k.R1 / o + k.F) - K;
      out[i] = isFinite(t) ? t : NaN;
    }
    return out;
  }

  /* TIFF de temperaturas (DJI Thermal Analysis Tool, Termovisor): necesita geotiff.js en la página. */
  async function leerTIFF(buf) {
    const G = raiz.GeoTIFF; if (!G) throw new Error("Falta el lector de TIFF");
    const t = await G.fromArrayBuffer(buf), im = await t.getImage(), w = im.getWidth(), h = im.getHeight();
    const r = (await im.readRasters({ interleave: false }))[0];
    const v = new Float32Array(w * h), entero = !(r instanceof Float32Array || r instanceof Float64Array);
    let med = 0; for (let i = 0; i < r.length; i += 97) med = Math.max(med, r[i]);
    for (let i = 0; i < w * h; i++) {
      let x = r[i];
      if (entero && med > 20000) x = x / 100 - 273.15;          // centésimas de kelvin
      else if (entero && med > 2000) x = x / 10 - 273.15;       // décimas de kelvin
      v[i] = x;
    }
    return { tipo: "TIFF", w, h, par: null, temperaturas: () => v };
  }

  async function abrir(buf, nombre) {
    const u8 = new Uint8Array(buf);
    if (u8[0] === 0xFF && u8[1] === 0xD8) {
      const f = await leerFLIR(u8);
      if (f) return f;
      throw new Error("Esta foto no es un JPG radiométrico de FLIR. Si es de un dron DJI, expórtala antes a TIFF (te lo explicamos más abajo).");
    }
    if ((u8[0] === 0x49 && u8[1] === 0x49) || (u8[0] === 0x4D && u8[1] === 0x4D)) return leerTIFF(buf);
    throw new Error("Formato no admitido: abre un JPG radiométrico de FLIR o un TIFF de temperaturas.");
  }

  raiz.Termico = { abrir, leerFLIR, aGrados };
  if (typeof module !== "undefined") module.exports = raiz.Termico;
})(typeof window !== "undefined" ? window : globalThis);
