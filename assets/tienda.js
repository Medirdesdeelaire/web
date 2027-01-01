/* Fuera de España (zonas horarias de América), los enlaces de los libros de la serie van a la tienda de Amazon
   donde compra ese lector. Los libros con Kindle van a su edición Kindle, sin envío ni aduana:
   México → amazon.com.mx, Brasil → amazon.com.br, resto de América → amazon.com.
   Las tapas blandas sin Kindle van siempre a amazon.com (México y Brasil no venden tapas blandas de KDP).
   En España no cambia nada. */
(function () {
  try {
    var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (tz.indexOf("America/") !== 0) return;
    var MX = ["Mexico_City", "Cancun", "Merida", "Monterrey", "Matamoros", "Chihuahua", "Ojinaga", "Mazatlan", "Bahia_Banderas", "Hermosillo", "Tijuana"];
    var BR = ["Sao_Paulo", "Bahia", "Fortaleza", "Recife", "Belem", "Manaus", "Cuiaba", "Campo_Grande", "Porto_Velho", "Boa_Vista", "Rio_Branco", "Araguaina", "Maceio", "Santarem", "Noronha", "Eirunepe"];
    var zona = tz.slice(8);
    var tiendaKindle = MX.indexOf(zona) > -1 ? "www.amazon.com.mx" : (BR.indexOf(zona) > -1 ? "www.amazon.com.br" : "www.amazon.com");
    var KINDLE = { "B0HVJFZL2J": "B0HTS89W2P", "B0HVKPKWBM": "B0HVKPKWBM" };   // Del vuelo al plano (tapa blanda → Kindle) · Piloto de dron (ya es el Kindle)
    var SOLO_PAPEL = ["B0HXQQ7XMK", "B0HXYMQSKP", "B0HYL424NW"];               // Termografía, manual de Termovisor, Teledetección
    document.querySelectorAll('a[href*="amazon.es/dp/"]').forEach(function (a) {
      var m = a.href.match(/amazon\.es\/dp\/([A-Z0-9]{10})/);
      if (!m) return;
      if (KINDLE[m[1]]) a.href = "https://" + tiendaKindle + "/dp/" + KINDLE[m[1]];
      else if (SOLO_PAPEL.indexOf(m[1]) > -1) a.href = "https://www.amazon.com/dp/" + m[1];
    });
  } catch (e) {}
})();
