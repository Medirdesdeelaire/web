/* Medir desde el aire · aviso de los días gratis en Kindle.
   Se enciende y se apaga solo, a la hora exacta de la promoción de Amazon (00:00 a 23:59 de California = 9:00 a 8:59 en España).
   Para otra promoción, añade una entrada a PROMOS. Para verlo fuera de fecha: ?aviso=prueba */
(function () {
  var PROMOS = [
    { id: "piloto-2026-12-navidad", libro: "Piloto de dron", portada: "/assets/piloto-portada.jpg",
      url: "https://www.amazon.es/dp/B0HVKPKWBM?tag=medirdesdeela-21",
      desde: "2026-12-25T08:00:00Z", hasta: "2026-12-27T08:00:00Z", app: true },
    { id: "vuelo-2026-12", libro: "Del vuelo al plano", portada: "/assets/portada.jpg",
      url: "https://www.amazon.es/dp/B0HVJFZL2J?tag=medirdesdeela-21",
      desde: "2026-12-16T08:00:00Z", hasta: "2026-12-19T08:00:00Z", app: false }
  ];
  try { if (/[?&]aula=120(&|$)/.test(location.search) || localStorage.getItem("mda_aula") === "1") return; } catch (e) {}
  var enApp = /\/altura-120\/app\//.test(location.pathname);
  var prueba = /[?&]aviso=prueba/.test(location.search);
  var ahora = Date.now(), p = null;
  for (var i = 0; i < PROMOS.length; i++) {
    var x = PROMOS[i];
    if (enApp && !x.app) continue;
    if (prueba || (ahora >= Date.parse(x.desde) && ahora < Date.parse(x.hasta))) { p = x; break; }
  }
  if (!p) return;
  var llave = "mda_aviso_" + p.id;
  try { if (!prueba && localStorage.getItem(llave)) return; } catch (e) {}

  /* «hasta mañana a las 8:59» o «hasta el sábado a las 8:59», contado en hora de España */
  function dia(ms) { return new Intl.DateTimeFormat("es-ES", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(ms)); }
  var fin = Date.parse(p.hasta) - 60000, cuando;
  if (dia(fin) === dia(ahora)) cuando = "hasta hoy a las 8:59";
  else if (dia(fin) === dia(ahora + 864e5)) cuando = "hasta mañana a las 8:59";
  else cuando = "hasta el " + new Intl.DateTimeFormat("es-ES", { timeZone: "Europe/Madrid", weekday: "long" }).format(new Date(fin)) + " a las 8:59";
  var zona = ""; try { if (Intl.DateTimeFormat().resolvedOptions().timeZone !== "Europe/Madrid") zona = " (hora de España)"; } catch (e) {}

  var css = ".mda-av{position:fixed;left:50%;bottom:16px;z-index:9000;width:calc(100% - 32px);max-width:560px;box-sizing:border-box;display:flex;gap:14px;align-items:center;" +
    "padding:12px 44px 12px 12px;background:#0B1B30;color:#E6EEF5;border:1px solid #2A4560;border-radius:14px;box-shadow:0 18px 44px rgba(4,10,18,.38);" +
    "font:14.5px/1.45 system-ui,-apple-system,'Segoe UI',sans-serif;transform:translate(-50%,140%);opacity:0;transition:transform .5s cubic-bezier(.2,.8,.2,1),opacity .5s}" +
    ".mda-av.vis{transform:translate(-50%,0);opacity:1}" +
    ".mda-av img{width:46px;height:auto;flex:none;border-radius:3px;box-shadow:0 4px 12px rgba(0,0,0,.45)}" +
    ".mda-av .t{flex:1;min-width:0}.mda-av .k{display:block;font-size:11.5px;letter-spacing:.09em;text-transform:uppercase;color:#7FD6CB;font-weight:600;margin-bottom:2px}" +
    ".mda-av b{color:#fff;font-weight:600}.mda-av i{font-style:italic}" +
    ".mda-av a.b{flex:none;padding:9px 14px;border-radius:9px;background:#E07A3F;color:#fff;font-weight:600;text-decoration:none;white-space:nowrap}" +
    ".mda-av a.b:hover{background:#C9682F}" +
    ".mda-av button{position:absolute;top:6px;right:8px;border:0;background:none;color:#8FA6BA;font-size:22px;line-height:1;cursor:pointer;padding:4px}" +
    "@media (max-width:520px){.mda-av{flex-wrap:wrap;padding-right:40px}.mda-av .t{flex-basis:calc(100% - 60px)}.mda-av a.b{flex:1;text-align:center}.mda-av img{width:40px}}" +
    "@media (prefers-reduced-motion:reduce){.mda-av{transition:none}}";
  function montar() {
    var s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
    var d = document.createElement("aside");
    d.className = "mda-av"; d.setAttribute("aria-label", "Promoción");
    d.innerHTML = '<img src="' + p.portada + '" alt="">' +
      '<div class="t"><span class="k">Gratis en Kindle · ' + cuando + zona + '</span><b><i>' + p.libro + '</i></b>, de la serie Medir desde el aire.</div>' +
      '<a class="b" href="' + p.url + '" target="_blank" rel="noopener sponsored">Descargar gratis</a>' +
      '<button type="button" aria-label="Cerrar">×</button>';
    document.body.appendChild(d);
    setTimeout(function () { d.classList.add("vis"); }, 1200);
    d.querySelector("button").onclick = function () {
      d.classList.remove("vis"); setTimeout(function () { d.remove(); }, 500);
      try { localStorage.setItem(llave, "1"); } catch (e) {}
    };
  }
  if (document.body) montar(); else document.addEventListener("DOMContentLoaded", montar);
})();

/* Web instalable y consultable sin cobertura (sw.js). Botón «Instalar» donde haya [data-instalar]. */
(function () {
  try {
    if ("serviceWorker" in navigator) window.addEventListener("load", function () { navigator.serviceWorker.register("/sw.js").catch(function () {}); });
    var aviso = null;
    window.addEventListener("beforeinstallprompt", function (e) {
      if (!document.querySelector("[data-instalar]")) return;   // en el resto de páginas, Chrome muestra su propio aviso
      e.preventDefault(); aviso = e;
      document.querySelectorAll("[data-instalar]").forEach(function (b) { b.hidden = false; });
    });
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-instalar]");
      if (!b || !aviso) return;
      aviso.prompt(); aviso.userChoice.finally(function () { aviso = null; b.hidden = true; });
    });
    if (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches)
      document.addEventListener("DOMContentLoaded", function () { document.querySelectorAll(".caja-instalar").forEach(function (c) { c.remove(); }); });
  } catch (e) {}
})();
