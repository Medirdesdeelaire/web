/* Visitantes de América: aviso discreto con la normativa de su país (las páginas con este script hablan de AESA). */
(function () {
  try {
    var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    var EU = {"Europe/Lisbon": ["portugal", "Portugal"], "Atlantic/Madeira": ["portugal", "Portugal"], "Atlantic/Azores": ["portugal", "Portugal"],
      "Europe/Andorra": ["andorra", "Andorra"], "Europe/London": ["reino-unido", "Reino Unido"], "Africa/Casablanca": ["marruecos", "Marruecos"]};
    if (tz.indexOf("America/") !== 0 && tz !== "Pacific/Honolulu" && tz !== "Pacific/Galapagos" && !EU[tz]) return;
    try { if (localStorage.getItem("pais-cerrado")) return; } catch (e) {}
    var z = tz.replace("America/", ""), p = null;
    var MX = ["Mexico_City","Cancun","Merida","Monterrey","Matamoros","Chihuahua","Ciudad_Juarez","Ojinaga","Mazatlan","Bahia_Banderas","Hermosillo","Tijuana"];
    var US = ["New_York","Chicago","Denver","Los_Angeles","Phoenix","Anchorage","Boise","Detroit","Juneau","Sitka","Nome","Adak","Menominee","Metlakatla","Yakutat"];
    if (z === "Santiago" || z === "Punta_Arenas") p = ["chile", "Chile", "la DGAC"];
    else if (z.indexOf("Argentina/") === 0 || z === "Buenos_Aires") p = ["argentina", "Argentina", "la ANAC"];
    else if (z === "Bogota") p = ["colombia", "Colombia", "la Aerocivil"];
    else if (z === "Lima") p = ["peru", "Perú", "el MTC"];
    else if (MX.indexOf(z) > -1) p = ["mexico", "México", "la AFAC"];
    else if (US.indexOf(z) > -1 || /^(Indiana|Kentucky|North_Dakota)\//.test(z) || tz === "Pacific/Honolulu") p = ["estados-unidos", "Estados Unidos", "la FAA"];
    var OTROS = {"Guayaquil": ["ecuador", "Ecuador", "la DGAC"], "La_Paz": ["bolivia", "Bolivia", "la DGAC"],
      "Costa_Rica": ["costa-rica", "Costa Rica", "la DGAC"], "Santo_Domingo": ["republica-dominicana", "República Dominicana", "el IDAC"],
      "Montevideo": ["uruguay", "Uruguay", "la DINACIA"], "Tegucigalpa": ["honduras", "Honduras", "la AHAC"],
      "Guatemala": ["guatemala", "Guatemala", "la DGAC"], "Panama": ["panama", "Panamá", "la AAC"],
      "Asuncion": ["paraguay", "Paraguay", "la DINAC"], "Caracas": ["venezuela", "Venezuela", "el INAC"],
      "El_Salvador": ["el-salvador", "El Salvador", "la AAC"], "Managua": ["nicaragua", "Nicaragua", "el INAC"],
      "Havana": ["cuba", "Cuba", "el IACC"], "Belize": ["belice", "Belice", "la Aviación Civil"]};
    var BR = ["Sao_Paulo","Bahia","Fortaleza","Recife","Belem","Manaus","Cuiaba","Campo_Grande","Porto_Velho","Boa_Vista","Rio_Branco","Araguaina","Maceio","Santarem","Noronha","Eirunepe"];
    if (!p && OTROS[z]) p = OTROS[z];
    if (!p && tz === "Pacific/Galapagos") p = OTROS["Guayaquil"];
    if (!p && BR.indexOf(z) > -1) p = ["brasil", "Brasil", "la ANAC"];
    if (EU[tz]) p = [EU[tz][0], EU[tz][1], ""];
    var TX = {"portugal": "¿Vuelas en Portugal? Además de la norma europea, para grabar con el dron hace falta un permiso de la AAN.",
      "andorra": "¿Vuelas en Andorra? No es de la UE: tiene su propio reglamento de drones y tu registro de AESA no vale allí.",
      "reino-unido": "¿Vuelas en el Reino Unido? Desde el Brexit tiene sus propias normas: necesitas el Flyer ID y el Operator ID de la CAA.",
      "marruecos": "¿Estás en Marruecos? Importar y volar un dron exige licencia previa, y la aduana retiene los que no la tienen."};
    var txt = p && TX[p[0]] ? TX[p[0]] : p ? "¿Vuelas en " + p[1] + "? Allí las normas las pone " + p[2] + ", no AESA."
                : "¿Vuelas fuera de España? Las normas de AESA no se aplican en tu país.";
    var url = p ? "/paises/" + p[0] + "/" : "/paises/";
    var ver = p ? "Normativa de drones en " + p[1] + " →" : "Normativa de drones por país →";
    var d = document.createElement("div");
    d.setAttribute("role", "note");
    d.style.cssText = "background:#EAF5F3;border-bottom:1px solid #CFE7E3;color:#13294B;font:15px/1.45 'IBM Plex Sans',system-ui,sans-serif;padding:10px 44px 10px 16px;text-align:center;position:relative";
    d.innerHTML = txt + ' <a href="' + url + '" style="color:#1F8A84;font-weight:600;white-space:nowrap">' + ver + "</a>" +
      '<button type="button" aria-label="Cerrar el aviso" style="position:absolute;right:8px;top:50%;transform:translateY(-50%);border:0;background:none;font-size:22px;line-height:1;color:#5A6B7B;cursor:pointer;padding:4px 8px">×</button>';
    d.querySelector("button").onclick = function () { d.remove(); try { localStorage.setItem("pais-cerrado", "1"); } catch (e) {} };
    var h = document.querySelector("header");
    if (h && h.parentNode) h.parentNode.insertBefore(d, h.nextSibling); else document.body.insertBefore(d, document.body.firstChild);
  } catch (e) {}
})();
