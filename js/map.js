/* Interaktivní mapa – Leaflet (vlastní kopie ve vendor/) + dlaždice OpenStreetMap.
   Mapa se hýbe až po kliknutí/klepnutí do ní, aby nepřebírala posun stránky. */
(function () {
  var box = document.getElementById('map');
  if (!box) return;
  var LAT = 50.0989973, LON = 14.5151022; // adresní bod 343/26 (stejná poloha jako na Sreality)

  function init() {
    var map = L.map(box, {
      center: [LAT, LON], zoom: 17, minZoom: 12, maxZoom: 19,
      dragging: false, touchZoom: false, scrollWheelZoom: false,
      doubleClickZoom: false, boxZoom: false, keyboard: false, tap: false
    });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
    }).addTo(map);
    var pin = L.divIcon({
      className: 'map-pin',
      html: '<svg viewBox="0 0 32 44" width="36" height="50" aria-hidden="true"><path d="M16 1C7.7 1 1 7.6 1 15.8 1 27 16 43 16 43s15-16 15-27.2C31 7.6 24.300 1 16 1z" fill="#d11f2c" stroke="#fff" stroke-width="2"/><circle cx="16" cy="16" r="5.500" fill="#fff"/></svg>',
      iconSize: [36, 50], iconAnchor: [18, 49]
    });
    L.marker([LAT, LON], { icon: pin, interactive: false, keyboard: false }).addTo(map);

    var hint = box.parentNode.querySelector('.map-hint');
    var active = false;
    function on() {
      if (active) return; active = true;
      ['dragging', 'touchZoom', 'scrollWheelZoom', 'doubleClickZoom', 'boxZoom'].forEach(function (h) { map[h].enable(); });
      box.classList.add('active');
      if (hint) hint.classList.add('hide');
    }
    function off() {
      if (!active) return; active = false;
      ['dragging', 'touchZoom', 'scrollWheelZoom', 'doubleClickZoom', 'boxZoom'].forEach(function (h) { map[h].disable(); });
      box.classList.remove('active');
      if (hint) hint.classList.remove('hide');
    }
    box.addEventListener('click', on);
    document.addEventListener('click', function (e) { if (!box.contains(e.target)) off(); });
    box.addEventListener('mouseleave', off);
  }

  function load() {
    var s = document.createElement('script');
    s.src = 'vendor/leaflet/leaflet.js';
    s.onload = init;
    document.head.appendChild(s);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { io.disconnect(); load(); }
    }, { rootMargin: '500px' });
    io.observe(box);
  } else load();
})();
