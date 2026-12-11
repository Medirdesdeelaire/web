/* Medir desde el aire · desbloqueo con correo (Brevo) y lista de interesados en el examen práctico STS-01.
   Uso: MDA.desbloqueado() → true/false · MDA.pedir({titulo, texto, boton}, alDesbloquear)
   El correo va al formulario de avisos de Brevo que ya existe (EMAIL + OPT_IN). La casilla del STS-01 no se envía
   a Brevo: si se marca, se ofrece mandar un correo al autor. La marca de desbloqueo se guarda en este navegador. */
(function () {
  var BREVO = "https://920af4eb.sibforms.com/serve/MUIFAAeAMPr0S_LsDmX1t1duQjThP695kFoU8jmlc5t0bVs7LRF-zykO0eknYaratSzM72p_hoI3YYpZgz1UPje4YshoJbYwi-ei2U_nBbaQcT0_aw5W5HJoxn-XTmitCFQ3Oc9aZimhhWTs4PLjhL1F3hAsly1MPV9EOzaWoDxs8TKsWX8hWXXAjNR9gdqosavFLbdLvxdkgIUUHw==";
  var LLAVE = "mda_correo";
  var CONTACTO = "flydonostia@gmail.com";
  var PROXIMA = "sábado 30 de enero de 2027";  /* próxima convocatoria del práctico STS-01 */
  var PRIVACIDAD = "https://medirdesdeelaire.com/privacidad.html";

  function desbloqueado() { try { return localStorage.getItem(LLAVE) === "1"; } catch (e) { return false; } }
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
    ".mda-err{color:#F29B8F !important;font-size:14px !important;display:none}";

  function estilo() {
    if (document.getElementById("mda-css")) return;
    var s = document.createElement("style"); s.id = "mda-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  var ASUNTO = "Examen práctico STS-01 · lista de interesados";
  var CUERPO = "Hola:\n\nMe gustaría apuntarme a la formación y el examen práctico del escenario STS-01 en Orio.\n\nConvocatoria: " + PROXIMA + " (si no puedo, otra fecha: )\nProvincia: \nTeléfono (opcional): \n\nGracias.";
  function mailtoSTS() {
    return "mailto:" + CONTACTO + "?subject=" + encodeURIComponent(ASUNTO) + "&body=" + encodeURIComponent(CUERPO);
  }
  function gmailSTS() {
    return "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(CONTACTO) + "&su=" + encodeURIComponent(ASUNTO) + "&body=" + encodeURIComponent(CUERPO);
  }
  /* Tres caminos, porque un enlace mailto no hace nada si el ordenador no tiene un programa de correo configurado. */
  function opcionesSTS() {
    return '<a class="mda-btn" href="' + gmailSTS() + '" target="_blank" rel="noopener">Escribir con Gmail</a>' +
      '<a class="mda-btn mda-btn2" href="' + mailtoSTS() + '">Abrir mi programa de correo</a>' +
      '<button type="button" class="mda-btn mda-btn2" data-mda-copiar>Copiar la dirección y el texto</button>' +
      '<p class="mda-nota">O escribe tú a <b style="color:#fff;user-select:all">' + CONTACTO + '</b> para reservar plaza.</p>';
  }
  function copiar(b) {
    var txt = CONTACTO + "\n\nAsunto: " + ASUNTO + "\n\n" + CUERPO;
    var hecho = function () { b.textContent = "Copiado ✓ · pégalo en tu correo"; };
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(txt).then(hecho, function () { a_mano(txt); hecho(); }); }
    else { a_mano(txt); hecho(); }
  }
  function a_mano(txt) {
    var t = document.createElement("textarea"); t.value = txt; t.style.position = "fixed"; t.style.opacity = "0";
    document.body.appendChild(t); t.select(); try { document.execCommand("copy"); } catch (e) {} t.remove();
  }
  function cablear(caja) {
    var b = caja.querySelector("[data-mda-copiar]"); if (b) b.onclick = function () { copiar(b); };
  }
  function contactoSTS() {
    estilo();
    var velo = document.createElement("div");
    velo.className = "mda-velo";
    velo.innerHTML = '<div class="mda-caja" role="dialog" aria-modal="true" aria-labelledby="mda-t2">' +
      '<button type="button" class="mda-x" aria-label="Cerrar">×</button>' +
      '<h2 id="mda-t2">Apúntate al práctico del STS-01</h2>' +
      "<p>Próxima convocatoria: <b>" + PROXIMA + "</b> en Orio. Envía este correo para reservar plaza y te la confirmaré.</p>" +
      opcionesSTS() + "</div>";
    document.body.appendChild(velo);
    var cerrar = function () { velo.remove(); };
    velo.querySelector(".mda-x").onclick = cerrar;
    velo.addEventListener("click", function (e) { if (e.target === velo) cerrar(); });
    cablear(velo);
  }

  function pedir(op, alDesbloquear) {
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
      '<label class="mda-sts"><input type="checkbox" class="mda-quiere"><span>Vivo en España y me gustaría hacer el <b>examen práctico del STS-01</b>. <i>Opcional.</i><br><small style="color:#8FA6BA">Próxima convocatoria: ' + PROXIMA + ' en Orio (Gipuzkoa) · formación y examen en una mañana · 250 € con el certificado (200 € con cualquiera de los libros) · <a href="https://medirdesdeelaire.com/practico-sts-01/" target="_blank" rel="noopener">Detalles</a></small></span></label>' +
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
        f.innerHTML = '<button type="button" class="mda-x" aria-label="Cerrar">×</button>' +
          "<h2>¡Listo! Un último paso</h2>" +
          "<p>Para apuntarte al <b>examen práctico del STS-01</b> en Orio, envía este correo. La próxima convocatoria es el " + PROXIMA + ".</p>" +
          opcionesSTS() +
          '<button type="button" class="mda-sec">Continuar</button>' +
          '<p class="mda-nota">Recuerda confirmar también la suscripción desde el correo que te acaba de llegar.</p>';
        cablear(f);
        var seguir = function () { cerrar(); if (alDesbloquear) alDesbloquear(); };
        f.querySelector(".mda-x").onclick = seguir; f.querySelector(".mda-sec").onclick = seguir;
      }).catch(function () {
        b.disabled = false; b.textContent = op.boton || "Desbloquear gratis";
        err.textContent = "No hay conexión. Inténtalo de nuevo cuando tengas internet."; err.style.display = "block";
      });
    });
  }

  window.MDA = { desbloqueado: desbloqueado, pedir: pedir, mailtoSTS: mailtoSTS, gmailSTS: gmailSTS, contactoSTS: contactoSTS };
})();
