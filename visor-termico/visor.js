/* Visor térmico básico de Medir desde el aire · interfaz. */
(function () {
  "use strict";
  const $ = s => document.querySelector(s);
  const st = { im: null, t: null, w: 0, h: 0, pal: "hierro", lo: 0, hi: 1, auto: true, herr: "zona", med: [], nombre: "", arrastre: null };
  let PAL = null;
  const fmt = v => isFinite(v) ? v.toFixed(1).replace(".", ",") + " °C" : "—";

  async function paletas() { if (!PAL) PAL = await (await fetch("paletas.json")).json(); return PAL; }

  function rangoAuto() {
    let mn = Infinity, mx = -Infinity;
    for (const v of st.t) if (isFinite(v)) { if (v < mn) mn = v; if (v > mx) mx = v; }
    st.lo = mn; st.hi = mx > mn ? mx : mn + 1;
    $("#tv-min").value = st.lo.toFixed(1).replace(".", ","); $("#tv-max").value = st.hi.toFixed(1).replace(".", ",");
  }

  function pintar() {
    const c = $("#tv-imagen"), x = c.getContext("2d"), id = x.createImageData(st.w, st.h), L = PAL[st.pal], d = st.hi - st.lo;
    for (let i = 0; i < st.t.length; i++) {
      const v = st.t[i], k = isFinite(v) ? Math.max(0, Math.min(255, Math.round((v - st.lo) / d * 255))) : 0, col = L[k], o = 4 * i;
      id.data[o] = col[0]; id.data[o + 1] = col[1]; id.data[o + 2] = col[2]; id.data[o + 3] = 255;
    }
    x.putImageData(id, 0, 0);
    const g = $("#tv-escala").getContext("2d");
    for (let y = 0; y < 256; y++) { const col = L[255 - y]; g.fillStyle = `rgb(${col})`; g.fillRect(0, y, 16, 1); }
    $("#tv-esc-max").textContent = fmt(st.hi); $("#tv-esc-min").textContent = fmt(st.lo);
    marcas();
  }

  function zona(z) {
    let mn = Infinity, mx = -Infinity, s = 0, n = 0;
    for (let y = z.y0; y <= z.y1; y++) for (let xx = z.x0; xx <= z.x1; xx++) {
      const v = st.t[y * st.w + xx]; if (!isFinite(v)) continue;
      if (v < mn) mn = v; if (v > mx) mx = v; s += v; n++;
    }
    return { mn, mx, me: n ? s / n : NaN };
  }

  function medir() {
    st.med.forEach(m => { if (m.tipo === "p") m.v = st.t[m.y * st.w + m.x]; else Object.assign(m, zona(m)); });
    const ul = $("#tv-res"); ul.innerHTML = "";
    if (!st.med.length) { ul.innerHTML = '<li class="vacio">Pon un punto o una zona sobre la imagen.</li>'; return; }
    st.med.forEach((m, i) => {
      const li = document.createElement("li");
      li.innerHTML = m.tipo === "p" ? `<b>${m.n}</b><span>${fmt(m.v)}</span>` : `<b>${m.n}</b><span>máx ${fmt(m.mx)} · mín ${fmt(m.mn)} · media ${fmt(m.me)}</span>`;
      const b = document.createElement("button"); b.type = "button"; b.textContent = "×"; b.title = "Quitar"; b.onclick = () => { st.med.splice(i, 1); medir(); marcas(); };
      li.appendChild(b); ul.appendChild(li);
    });
  }

  function marcas() {
    const s = $("#tv-marcas"), k = st.w / Math.max(1, s.clientWidth), fs = 12 * k, lw = 1.5 * k;
    let h = "";
    const etiqueta = (x, y, t) => `<text x="${x}" y="${y}" font-size="${fs}" paint-order="stroke" stroke="#0A1A30" stroke-width="${3 * k}" fill="#fff" font-family="IBM Plex Mono, monospace">${t}</text>`;
    st.med.forEach(m => {
      if (m.tipo === "p") {
        const r = 5 * k;
        h += `<g stroke="#fff" stroke-width="${lw}"><line x1="${m.x + .5 - r}" y1="${m.y + .5}" x2="${m.x + .5 + r}" y2="${m.y + .5}"/><line x1="${m.x + .5}" y1="${m.y + .5 - r}" x2="${m.x + .5}" y2="${m.y + .5 + r}"/></g>`;
        h += etiqueta(m.x + r + 2 * k, m.y - r, `${m.n} ${fmt(m.v)}`);
      } else {
        h += `<rect x="${m.x0}" y="${m.y0}" width="${m.x1 - m.x0 + 1}" height="${m.y1 - m.y0 + 1}" fill="none" stroke="#fff" stroke-width="${lw}"/>`;
        h += etiqueta(m.x0 + 2 * k, m.y0 - 4 * k < fs ? m.y1 + fs + 2 * k : m.y0 - 4 * k, `${m.n} ${fmt(m.mx)}`);
      }
    });
    const a = st.arrastre;
    if (a) h += `<rect x="${Math.min(a.x0, a.x1)}" y="${Math.min(a.y0, a.y1)}" width="${Math.abs(a.x1 - a.x0) + 1}" height="${Math.abs(a.y1 - a.y0) + 1}" fill="rgba(255,255,255,.08)" stroke="#fff" stroke-dasharray="${4 * k}" stroke-width="${lw}"/>`;
    s.innerHTML = h;
  }

  function pos(e) {
    const r = $("#tv-marcas").getBoundingClientRect();
    return { x: Math.max(0, Math.min(st.w - 1, Math.floor((e.clientX - r.left) / r.width * st.w))), y: Math.max(0, Math.min(st.h - 1, Math.floor((e.clientY - r.top) / r.height * st.h))) };
  }
  function nombreNuevo(t) { const n = st.med.filter(m => m.tipo === t).length + 1; return (t === "p" ? "P" : "Z") + n; }

  function eventos() {
    const s = $("#tv-marcas"), tip = $("#tv-cursor");
    s.addEventListener("pointermove", e => {
      if (!st.t) return; const p = pos(e), r = s.getBoundingClientRect();
      tip.hidden = false; tip.textContent = fmt(st.t[p.y * st.w + p.x]);
      tip.style.left = (e.clientX - r.left + 14) + "px"; tip.style.top = (e.clientY - r.top + 14) + "px";
      if (st.arrastre) { st.arrastre.x1 = p.x; st.arrastre.y1 = p.y; marcas(); }
    });
    s.addEventListener("pointerleave", () => { tip.hidden = true; });
    s.addEventListener("pointerdown", e => {
      if (!st.t) return; const p = pos(e);
      if (st.herr === "punto") { st.med.push({ tipo: "p", n: nombreNuevo("p"), x: p.x, y: p.y }); medir(); marcas(); return; }
      s.setPointerCapture(e.pointerId); st.arrastre = { x0: p.x, y0: p.y, x1: p.x, y1: p.y };
    });
    s.addEventListener("pointerup", () => {
      const a = st.arrastre; if (!a) return; st.arrastre = null;
      const z = { tipo: "z", n: nombreNuevo("z"), x0: Math.min(a.x0, a.x1), y0: Math.min(a.y0, a.y1), x1: Math.max(a.x0, a.x1), y1: Math.max(a.y0, a.y1) };
      if (z.x1 - z.x0 < 2 || z.y1 - z.y0 < 2) { marcas(); return; }
      st.med.push(z); medir(); marcas();
    });
    window.addEventListener("resize", marcas);
    document.querySelectorAll('input[name="tv-herr"]').forEach(r => r.onchange = () => { st.herr = r.value; });
    $("#tv-pal").onchange = e => { st.pal = e.target.value; pintar(); };
    $("#tv-auto").onchange = e => { st.auto = e.target.checked; if (st.auto) { rangoAuto(); pintar(); } };
    ["#tv-min", "#tv-max"].forEach(q => $(q).onchange = () => {
      const a = parseFloat($("#tv-min").value.replace(",", ".")), b = parseFloat($("#tv-max").value.replace(",", "."));
      if (isFinite(a) && isFinite(b) && b > a) { st.lo = a; st.hi = b; st.auto = false; $("#tv-auto").checked = false; pintar(); }
    });
    $("#tv-aplicar").onclick = () => {
      if (!st.im || !st.im.par) return;
      const p = {}; document.querySelectorAll("[data-par]").forEach(i => p[i.dataset.par] = parseFloat(i.value.replace(",", ".")));
      if (Object.values(p).some(v => !isFinite(v))) return;
      st.t = st.im.temperaturas(p); if (st.auto) rangoAuto(); pintar(); medir();
    };
    $("#tv-borrar").onclick = () => { st.med = []; medir(); marcas(); };
    $("#tv-png").onclick = descargar;
    $("#tv-archivo").onchange = e => { const f = e.target.files[0]; if (f) f.arrayBuffer().then(b => cargar(b, f.name)); e.target.value = ""; };
    document.querySelectorAll("[data-ejemplo]").forEach(b => b.onclick = async () => {
      const url = b.dataset.ejemplo; cargar(await (await fetch(url)).arrayBuffer(), url.split("/").pop());
    });
    const zd = $("#tv-zona");
    ["dragenter", "dragover"].forEach(ev => zd.addEventListener(ev, e => { e.preventDefault(); zd.classList.add("encima"); }));
    ["dragleave", "drop"].forEach(ev => zd.addEventListener(ev, e => { e.preventDefault(); zd.classList.remove("encima"); }));
    zd.addEventListener("drop", e => { const f = e.dataTransfer.files[0]; if (f) f.arrayBuffer().then(b => cargar(b, f.name)); });
  }

  async function cargar(buf, nombre) {
    const aviso = $("#tv-aviso"); aviso.hidden = true;
    try {
      await paletas();
      const im = await Termico.abrir(buf, nombre);
      Object.assign(st, { im, w: im.w, h: im.h, t: im.temperaturas(), med: [], nombre, auto: true });
      const c = $("#tv-imagen"); c.width = st.w; c.height = st.h;
      $("#tv-marcas").setAttribute("viewBox", `0 0 ${st.w} ${st.h}`);
      $("#tv-app").classList.add("con-foto"); $("#tv-auto").checked = true;
      $("#tv-nombre").textContent = nombre; $("#tv-tipo").textContent = im.tipo === "FLIR" ? `FLIR radiométrica · ${st.w} × ${st.h}` : `TIFF de temperaturas · ${st.w} × ${st.h}`;
      const pp = $("#tv-pars"); pp.hidden = !im.par;
      if (im.par) for (const [k, v] of Object.entries(im.par)) { const i = document.querySelector(`[data-par="${k}"]`); if (i) i.value = (k === "emisividad" ? v.toFixed(2) : v.toFixed(1)).replace(".", ","); }
      rangoAuto(); pintar(); medir();
    } catch (e) { aviso.textContent = e.message; aviso.hidden = false; }
  }

  function descargar() {
    if (!st.t) return;
    const k = Math.max(1, Math.round(1280 / st.w)), W = st.w * k, pad = 90, c = document.createElement("canvas");
    c.width = W + pad; c.height = st.h * k + 40; const x = c.getContext("2d");
    x.fillStyle = "#0A1A30"; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingEnabled = true;
    x.drawImage($("#tv-imagen"), 0, 0, W, st.h * k);
    const svg = new XMLSerializer().serializeToString($("#tv-marcas")).replace("<svg", `<svg width="${W}" height="${st.h * k}"`);
    const img = new Image();
    img.onload = () => {
      x.drawImage(img, 0, 0, W, st.h * k);
      const eh = st.h * k * 0.7, ey = (st.h * k - eh) / 2;
      x.drawImage($("#tv-escala"), W + 30, ey, 18, eh);
      x.fillStyle = "#E6EEF5"; x.font = "15px IBM Plex Mono, monospace"; x.textAlign = "center";
      x.fillText(fmt(st.hi), W + 39, ey - 10); x.fillText(fmt(st.lo), W + 39, ey + eh + 22);
      x.textAlign = "left"; x.font = "14px IBM Plex Sans, sans-serif"; x.fillStyle = "#8FD3C9";
      x.fillText("Visor térmico · medirdesdeelaire.com · El programa completo: Termovisor", 12, st.h * k + 26);
      const a = document.createElement("a"); a.download = st.nombre.replace(/\.[^.]+$/, "") + "_termovisor.png"; a.href = c.toDataURL("image/png"); a.click();
    };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  document.addEventListener("DOMContentLoaded", eventos);
})();
