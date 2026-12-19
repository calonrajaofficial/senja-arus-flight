// SENJA ARUS — weather.js
// 3 monsoons: moving rain fronts that close runways, slant the rain,
// hide the sun (solar charge dies in their shadow) and force the choice:
// DIVERT to a lit island, or PUSH through and trust the bells.
window.SA = window.SA || {};
SA.weather = (function () {
  var MONSOONS = [
    { name: "MONSOON I — Kabut Menutup", x: 1800, y: 4200, r: 2600, drift: 14, wind: 9,  rain: 0.55 },
    { name: "MONSOON II — Arus Miring",  x: 600,  y: 7800, r: 3000, drift: 18, wind: 12, rain: 0.75 },
    { name: "MONSOON III — Gelap Awal",  x: 1600, y: 7600, r: 3400, drift: 22, wind: 15, rain: 0.95 }
  ]; // 3
  function front(index, t) {
    if (index < 0) return null;
    var m = MONSOONS[index];
    return { name: m.name, x: m.x * 0.72 + Math.sin(t * 0.01 + index) * 500 - t * m.drift * 0.4,
             y: m.y * 0.72 + Math.cos(t * 0.008 + index * 2) * 400, r: m.r, wind: m.wind, rain: m.rain };
  }
  // 0 = clear dusk, 1 = inside the front. Drives rain, turbulence, solar shadow.
  function intensity(index, t, x, y) {
    var f = front(index, t); if (!f) return 0;
    var d = Math.hypot(x - f.x, y - f.y);
    return Math.max(0, Math.min(1, 1.25 - d / f.r));
  }
  function lightning(t, seed) { // distant, deterministic flashes
    var v = Math.sin(t * 2.7 + seed * 13.7) * Math.sin(t * 0.91 + seed);
    return v > 0.985 ? (v - 0.985) * 60 : 0;
  }
  return { MONSOONS: MONSOONS, front: front, intensity: intensity, lightning: lightning };
})();
