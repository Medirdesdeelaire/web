/* Medir desde el aire · desbloqueo con correo (Brevo) y lista de interesados en el examen práctico STS-01.
   Uso: MDA.desbloqueado() → true/false · MDA.pedir({titulo, texto, boton}, alDesbloquear)
   El correo va al formulario de avisos de Brevo que ya existe (EMAIL + OPT_IN). La casilla del STS-01 no se envía
   a Brevo: si se marca, se abre el formulario de inscripción del práctico. La marca de desbloqueo se guarda en este navegador. */
(function () {
  var BREVO = "https://920af4eb.sibforms.com/serve/MUIFAAeAMPr0S_LsDmX1t1duQjThP695kFoU8jmlc5t0bVs7LRF-zykO0eknYaratSzM72p_hoI3YYpZgz1UPje4YshoJbYwi-ei2U_nBbaQcT0_aw5W5HJoxn-XTmitCFQ3Oc9aZimhhWTs4PLjhL1F3hAsly1MPV9EOzaWoDxs8TKsWX8hWXXAjNR9gdqosavFLbdLvxdkgIUUHw==";
  var LLAVE = "mda_correo";
  var PROXIMA = "sábado 30 de enero de 2027";  /* próxima convocatoria del práctico STS-01 */
  var PRIVACIDAD = "https://medirdesdeelaire.com/privacidad.html";

  /* Modo aula (enlace para los alumnos del instituto: ?aula=120): todo abierto, sin correo, sin práctico ni avisos. Se recuerda en el dispositivo. */
  var AULA = "mda_aula", ENLACE_AULA = /[?&]aula=120(&|$)/.test(location.search);
  try { if (ENLACE_AULA) localStorage.setItem(AULA, "1"); } catch (e) {}
  function enAula() { try { return ENLACE_AULA || localStorage.getItem(AULA) === "1"; } catch (e) { return ENLACE_AULA; } }
  function desbloqueado() { if (enAula()) return true; try { return localStorage.getItem(LLAVE) === "1"; } catch (e) { return false; } }
  function marcar() { try { localStorage.setItem(LLAVE, "1"); } catch (e) {} }

  var CSS = ".mda-velo{position:fixed;inset:0;z-index:9999;background:rgba(4,10,18,.72);display:flex;align-items:center;justify-content:center;padding:16px}" +
    ".mda-caja{position:relative;width:100%;max-width:440px;max-height:92vh;overflow:auto;background:#0B1B30;color:#E6EEF5;border:1px solid #2A4560;border-radius:16px;padding:26px 22px 20px;font:15px/1.5 system-ui,-apple-system,'Segoe UI',sans-serif;box-shadow:0 24px 60px rgba(0,0,0,.5)}" +
    ".mda-caja h2{margin:0 0 8px;font-size:21px;line-height:1.25;color:#fff}" +
    ".mda-caja p{margin:0 0 14px;color:#C9D6E2}" +
    ".mda-caja input[type=email]{width:100%;box-sizing:border-box;padding:12px 14px;border-radius:10px;border:1px solid #3A5A78;background:#081525;color:#fff;font:inherit;margin:4px 0 12px}" +
    ".mda-caja label{display:flex;gap:10px;align-items:flex-start;margin:0 0 10px;font-size:14px;color:#C9D6E2;cursor:pointer}" +
    ".mda-caja label input{margin-top:3px;flex:none;width:18px;height:18px;accent-color:#E07A3F}" +
    ".mda-caja a{color:#7FD6CB}" +
    ".mda-btn{display:block;width:100%;box-sizing:border-box;text-align:center;padding:13px 16px;border:0;border-radius:10px;background:#E07A3F;color:#fff !important;font:600 16px system-ui,sans-serif;cursor:pointer;text-decoration:none;margin-top:6px}" +
    ".mda-btn2{background:#1B3550;border:1px solid #3A5A78}" +
    ".mda-sec{display:block;width:100%;padding:11px;border:0;background:none;color:#8FA6BA;font:14px system-ui,sans-serif;cursor:pointer;margin-top:4px}" +
    ".mda-x{position:absolute;top:8px;right:10px;border:0;background:none;color:#8FA6BA;font-size:26px;line-height:1;cursor:pointer}" +
    ".mda-nota{font-size:12.5px !important;color:#8FA6BA !important;margin:12px 0 0 !important}" +
    ".mda-sts{border-top:1px solid #23405C;padding-top:10px;margin-top:4px}" +
    ".mda-err{color:#F29B8F !important;font-size:14px !important;display:none}" +
    ".mda-ins{max-width:480px}" +
    ".mda-fila{margin:0 0 12px;border:0;padding:0;min-width:0}" +
    ".mda-et{display:block !important;margin:0 0 5px !important;font-size:13px !important;font-weight:600;letter-spacing:.02em;color:#9FB4C7 !important;cursor:default !important;padding:0}" +
    ".mda-et i{font-weight:400}" +
    ".mda-ins input:not([type=checkbox]):not([type=radio]),.mda-ins select,.mda-ins textarea{display:block;width:100%;box-sizing:border-box;padding:11px 13px;border-radius:10px;border:1px solid #3A5A78;background:#081525;color:#fff;font:inherit;margin:0}" +
    ".mda-ins input:focus,.mda-ins select:focus,.mda-ins textarea:focus{outline:2px solid #5FB8B0;outline-offset:1px;border-color:#5FB8B0}" +
    ".mda-ins textarea{resize:vertical;min-height:58px}" +
    ".mda-dos{display:grid;grid-template-columns:1fr 1fr;gap:0 12px}" +
    "@media (max-width:420px){.mda-dos{grid-template-columns:1fr}}" +
    ".mda-opc{display:grid;grid-template-columns:1fr 1fr;gap:10px}" +
    ".mda-opc label{margin:0;padding:10px 12px;border:1px solid #3A5A78;border-radius:10px;background:#081525;align-items:center}" +
    ".mda-opc label:has(input:checked){border-color:#E07A3F;background:#1A2533}" +
    ".mda-opc label input{margin-top:0}" +
    ".mda-ok{background:#12352F;border:1px solid #2E6B61;border-radius:10px;padding:9px 12px;font-size:14px;color:#BFE9E2 !important}" +
    ".mda-hecho{width:54px;height:54px;border-radius:50%;background:#12352F;border:1px solid #5FB8B0;color:#7FD6CB;font-size:28px;display:flex;align-items:center;justify-content:center;margin:4px 0 12px}";

  function estilo() {
    if (document.getElementById("mda-css")) return;
    var s = document.createElement("style"); s.id = "mda-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  /* Inscripción al práctico: el formulario envía los datos a la hoja de cálculo del autor (Google Apps Script),
     que los ordena por convocatoria y le avisa por correo. La dirección del autor no aparece en la web. */
  var INSCRIPCION = "https://script.google.com/macros/s/AKfycbyJJp0U7W-qqgK-MRg05HZ6BE5ymx8GD6cY2n5WUx8_Pv2nzNrj-cmUv0BU05WPxxZWLg/exec";
  var PROXIMA_ISO = "2027-01-30";
  function mayus(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function inscripcionSTS(op) {
    op = op || {};
    estilo();
    var velo = document.createElement("div");
    velo.className = "mda-velo";
    velo.innerHTML =
      '<form class="mda-caja mda-ins" role="dialog" aria-modal="true" aria-labelledby="mda-t2" novalidate>' +
      '<button type="button" class="mda-x" aria-label="Cerrar">×</button>' +
      '<h2 id="mda-t2">Solicita información de la jornada del STS&#8209;01</h2>' +
      (op.aviso ? '<p class="mda-ok">' + op.aviso + "</p>" : "") +
      "<p>Jornada teórico-práctica con examen y título el mismo día, en Orio (Gipuzkoa). Para presentarte necesitas tener aprobado el examen teórico del STS de AESA. Rellena tus datos y te pediré el certificado; con él te envío las condiciones.</p>" +
      '<div class="mda-fila"><label class="mda-et" for="mda-nombre">Nombre y apellidos</label><input id="mda-nombre" name="nombre" autocomplete="name" required></div>' +
      '<div class="mda-fila"><label class="mda-et" for="mda-correo">Correo electrónico</label><input id="mda-correo" type="email" name="correo" autocomplete="email" required value="' + esc(op.correo || "") + '"></div>' +
      '<div class="mda-dos"><div class="mda-fila"><label class="mda-et" for="mda-tel">Teléfono <i>(opcional)</i></label><input id="mda-tel" type="tel" name="telefono" autocomplete="tel"></div>' +
      '<div class="mda-fila"><label class="mda-et" for="mda-prov">Provincia</label><input id="mda-prov" name="provincia" autocomplete="address-level1"></div></div>' +
      '<div class="mda-fila"><label class="mda-et" for="mda-conv">Convocatoria</label><select id="mda-conv" name="conv">' +
      '<option value="' + PROXIMA_ISO + '">' + mayus(PROXIMA) + "</option>" +
      '<option value="otra">No puedo ese día: avísame de la siguiente</option></select></div>' +
      '<fieldset class="mda-fila"><legend class="mda-et">¿Tienes alguno de los libros de la serie?</legend>' +
      '<div class="mda-opc"><label><input type="radio" name="libro" value="si"><span>Sí</span></label>' +
      '<label><input type="radio" name="libro" value="no" checked><span>No</span></label></div></fieldset>' +
      '<div class="mda-fila"><label class="mda-et" for="mda-notas">Algo que deba saber <i>(opcional)</i></label><textarea id="mda-notas" name="notas" rows="2" placeholder="Por ejemplo, si vienes con otra persona"></textarea></div>' +
      '<input type="text" name="web" value="" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px">' +
      '<label><input type="checkbox" name="teorico"><span>Tengo aprobado el <b>examen teórico del STS</b> y enviaré el certificado cuando me lo pidas.</span></label>' +
      '<label><input type="checkbox" name="acepto"><span>He leído la <a href="' + PRIVACIDAD + '#sts" target="_blank" rel="noopener">política de privacidad</a>. Los datos solo se usan para organizar el práctico.</span></label>' +
      '<p class="mda-err"></p>' +
      '<button type="submit" class="mda-btn">Solicitar información</button>' +
      '<p class="mda-nota">Enviar la solicitud no te compromete a nada. Primero te pediré el certificado del teórico; sin él no se tramita la solicitud.</p>' +
      "</form>";
    document.body.appendChild(velo);
    var f = velo.querySelector("form"), err = velo.querySelector(".mda-err");
    var fin = function () { velo.remove(); if (op.alCerrar) op.alCerrar(); };
    velo.querySelector(".mda-x").onclick = fin;
    velo.addEventListener("click", function (e) { if (e.target === velo) fin(); });
    setTimeout(function () { var i = f.nombre; if (i) i.focus(); }, 50);
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var nombre = f.nombre.value.trim(), correo = f.correo.value.trim();
      var fallo = !nombre ? "Escribe tu nombre." :
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) ? "Escribe un correo válido." :
        !f.teorico.checked ? "Para solicitar información hay que tener aprobado el examen teórico del STS." :
        !f.acepto.checked ? "Marca la casilla de la política de privacidad para continuar." : "";
      if (fallo) { err.textContent = fallo; err.style.display = "block"; return; }
      err.style.display = "none";
      var otra = f.conv.value === "otra";
      var libro = f.querySelector("input[name=libro]:checked");
      var datos = new URLSearchParams({
        web: f.web.value, nombre: nombre, correo: correo,
        telefono: f.telefono.value.trim(), provincia: f.provincia.value.trim(), notas: f.notas.value.trim(),
        convocatoria: otra ? "Próximas fechas" : mayus(PROXIMA), iso: otra ? "9999-12-31" : PROXIMA_ISO,
        libro: libro ? libro.value : "no"
      });
      var b = f.querySelector(".mda-btn"); b.disabled = true; b.textContent = "Enviando…";
      fetch(INSCRIPCION, { method: "POST", body: datos, mode: "no-cors" }).then(function () {
        f.innerHTML = '<button type="button" class="mda-x" aria-label="Cerrar">×</button>' +
          '<div class="mda-hecho">✓</div><h2 id="mda-t2">¡Solicitud enviada!</h2>' +
          "<p>Gracias, " + esc(nombre.split(" ")[0]) + ". " + (otra ? "Te escribiré cuando haya una nueva convocatoria." : "Te escribiré a <b>" + esc(correo) + "</b> para pedirte el certificado del examen teórico del STS. Con él te envío las condiciones de la jornada del " + PROXIMA + ".") + "</p>" +
          '<p class="mda-nota">Si en unos días no ves mi respuesta, mira en la carpeta de correo no deseado.</p>' +
          '<button type="button" class="mda-btn mda-btn2">Cerrar</button>';
        f.querySelector(".mda-x").onclick = fin; f.querySelector(".mda-btn2").onclick = fin;
      }).catch(function () {
        b.disabled = false; b.textContent = "Solicitar información";
        err.textContent = "No hay conexión. Inténtalo de nuevo cuando tengas internet."; err.style.display = "block";
      });
    });
  }
  function contactoSTS() { inscripcionSTS(); }

  function pedir(op, alDesbloquear) {
    if (enAula()) { if (alDesbloquear) alDesbloquear(); return; }
    op = op || {};
    if (desbloqueado()) { if (alDesbloquear) alDesbloquear(); return; }
    estilo();
    var velo = document.createElement("div");
    velo.className = "mda-velo";
    velo.innerHTML =
      '<form class="mda-caja" role="dialog" aria-modal="true" aria-labelledby="mda-t" novalidate>' +
      '<button type="button" class="mda-x" aria-label="Cerrar">×</button>' +
      '<h2 id="mda-t">' + (op.titulo || "Desbloquéalo gratis") + "</h2>" +
      "<p>" + (op.texto || "Solo te pedimos tu correo. Te avisaremos de novedades de normativa y de los libros de la serie. Nada más.") + "</p>" +
      '<input type="email" name="EMAIL" autocomplete="email" placeholder="Tu correo electrónico" aria-label="Correo electrónico" required>' +
      '<label><input type="checkbox" name="OPT_IN" value="1" required><span>Acepto recibir los avisos de Medir desde el aire y he leído la <a href="' + PRIVACIDAD + '" target="_blank" rel="noopener">política de privacidad</a>.</span></label>' +
      '<label class="mda-sts"><input type="checkbox" class="mda-quiere"><span>Vivo en España y me gustaría hacer el <b>examen práctico del STS-01</b>. <i>Opcional.</i><br><small style="color:#8FA6BA">Próxima convocatoria: ' + PROXIMA + ' en Orio (Gipuzkoa) · jornada teórico-práctica con examen y título el mismo día · con condiciones especiales para los lectores de la serie · <a href="https://medirdesdeelaire.com/practico-sts-01/" target="_blank" rel="noopener">Detalles</a></small></span></label>' +
      '<input type="text" name="email_address_check" value="" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px">' +
      '<input type="hidden" name="locale" value="es"><input type="hidden" name="html_type" value="simple">' +
      '<p class="mda-err"></p>' +
      '<button type="submit" class="mda-btn">' + (op.boton || "Desbloquear gratis") + "</button>" +
      '<p class="mda-nota">Te llegará un correo para confirmar la suscripción. Puedes darte de baja cuando quieras.</p>' +
      "</form>";
    document.body.appendChild(velo);
    var f = velo.querySelector("form"), err = velo.querySelector(".mda-err");
    function cerrar() { velo.remove(); }
    velo.querySelector(".mda-x").onclick = cerrar;
    velo.addEventListener("click", function (e) { if (e.target === velo) cerrar(); });
    setTimeout(function () { var i = f.querySelector("input[type=email]"); if (i) i.focus(); }, 50);
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var correo = f.EMAIL.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) { err.textContent = "Escribe un correo válido."; err.style.display = "block"; return; }
      if (!f.OPT_IN.checked) { err.textContent = "Marca la casilla de aceptación para continuar."; err.style.display = "block"; return; }
      err.style.display = "none";
      var quiere = f.querySelector(".mda-quiere").checked;
      var b = f.querySelector(".mda-btn"); b.disabled = true; b.textContent = "Enviando…";
      fetch(BREVO, { method: "POST", body: new FormData(f), mode: "no-cors" }).then(function () {
        marcar();
        if (!quiere) { cerrar(); if (alDesbloquear) alDesbloquear(); return; }
        cerrar();
        inscripcionSTS({ correo: correo, alCerrar: alDesbloquear,
          aviso: "Suscripción hecha. Recuerda confirmarla desde el correo que te acaba de llegar." });
      }).catch(function () {
        b.disabled = false; b.textContent = op.boton || "Desbloquear gratis";
        err.textContent = "No hay conexión. Inténtalo de nuevo cuando tengas internet."; err.style.display = "block";
      });
    });
  }

  window.MDA = { enAula: enAula, desbloqueado: desbloqueado, pedir: pedir, inscripcionSTS: inscripcionSTS, contactoSTS: contactoSTS };
})();
