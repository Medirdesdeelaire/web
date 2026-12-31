/* Fuera de España (zonas horarias de América), los enlaces de los libros de la serie van a amazon.com,
   donde también se venden y donde compra ese lector. En España no cambia nada. */
(function () {
  try {
    var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (tz.indexOf("America/") !== 0) return;
    var LIBROS = ["B0HVJFZL2J", "B0HVKPKWBM", "B0HXQQ7XMK", "B0HXYMQSKP", "B0HYL424NW"];
    document.querySelectorAll('a[href*="amazon.es/dp/"]').forEach(function (a) {
      var m = a.href.match(/amazon\.es\/dp\/([A-Z0-9]{10})/);
      if (m && LIBROS.indexOf(m[1]) > -1) a.href = "https://www.amazon.com/dp/" + m[1];
    });
  } catch (e) {}
})();
