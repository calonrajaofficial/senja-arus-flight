// SENJA ARUS — islands.js
// Seven floating rice-terrace islands of the Listening Archipelago.
// Each island: terraced paddies (gold/green bands), a short grass runway,
// lanterns, and one thing it lacks — which is why you fly. Original names.
window.SA = window.SA || {};
SA.islands = (function () {
  var ISLANDS = [
    { id: "terang",  name: "Terang Awal",  x: 0,     y: 0,     alt: 420, r: 520, hue: 96,  lacks: "letters from the mainland", runway: 20 },
    { id: "sawah",   name: "Sawah Langit", x: 2600,  y: 1800,  alt: 560, r: 640, hue: 84,  lacks: "fever medicine",             runway: 65 },
    { id: "lonceng", name: "Lonceng Kecil",x: -2400, y: 3200,  alt: 640, r: 480, hue: 110, lacks: "a midwife's letters",        runway: 130 },
    { id: "kabut",   name: "Kabut Rendah", x: 4200,  y: 4600,  alt: 500, r: 700, hue: 74,  lacks: "quinine and seed rice",      runway: 310 },
    { id: "arus",    name: "Arus Balik",   x: -800,  y: 6200,  alt: 780, r: 560, hue: 122, lacks: "lamp oil and news",          runway: 45 },
    { id: "senja",   name: "Senja Terakhir",x: 3000, y: 8200,  alt: 860, r: 620, hue: 58,  lacks: "medicine before dark",       runway: 200 },
    { id: "pulang",  name: "Pulang",       x: -3200, y: 8800,  alt: 700, r: 760, hue: 92,  lacks: "everyone's replies",         runway: 95 }
  ];
  ISLANDS.forEach(function (s) { s.x *= 0.72; s.y *= 0.72; }); // compact archipelago: a sortie fits the light
  function byId(id) { for (var i = 0; i < ISLANDS.length; i++) if (ISLANDS[i].id === id) return ISLANDS[i]; return ISLANDS[0]; }
  function nearest(x, y) {
    var best = null, bd = 1e18;
    ISLANDS.forEach(function (s) { var d = (s.x - x) * (s.x - x) + (s.y - y) * (s.y - y); if (d < bd) { bd = d; best = s; } });
    return { island: best, dist: Math.sqrt(bd) };
  }
  // Deterministic terrace rings for one island (seeded by index, no random at render).
  function terraces(island, seed) {
    var out = [], n = 7;
    for (var i = 0; i < n; i++) {
      var t = i / (n - 1);
      out.push({
        r: island.r * (1 - t * 0.72),
        lift: t * 90,
        wobble: Math.sin(seed * 3.1 + i * 1.7) * 0.06,
        flooded: i % 2 === 0 // flooded paddies mirror the sunset
      });
    }
    return out;
  }
  return { ISLANDS: ISLANDS, byId: byId, nearest: nearest, terraces: terraces };
})();
