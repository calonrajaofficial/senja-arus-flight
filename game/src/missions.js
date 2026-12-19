// SENJA ARUS — missions.js
// 9 sorties, each threading 3 wind-gates = 27 wind-gates in all.
// Cargo is never trade goods: letters and medicine, entrusted island to island.
// Sorties 3, 6 and 9 are flown under the 3 monsoons (see weather.js).
window.SA = window.SA || {};
SA.missions = (function () {
  // from, to, cargo, kg, minutes of light, monsoon index (-1 = clear dusk)
  var SORTIES = [
    { from: "terang",  to: "sawah",   cargo: "Letters for Sawah Langit",   kg: 6,  light: 150, monsoon: -1, note: "First light. Learn the ribbons." },
    { from: "sawah",   to: "lonceng", cargo: "Fever medicine, 12 vials",   kg: 9,  light: 145, monsoon: -1, note: "The bells ring truer than the compass." },
    { from: "lonceng", to: "kabut",   cargo: "A midwife's letters",        kg: 5,  light: 140, monsoon: 0,  note: "MONSOON I — Kabut Rendah closes early." },
    { from: "kabut",   to: "arus",    cargo: "Quinine and seed rice",      kg: 14, light: 140, monsoon: -1, note: "Heavy. The wing answers slowly." },
    { from: "arus",    to: "senja",   cargo: "Lamp oil and news",          kg: 11, light: 135, monsoon: -1, note: "Climb into the sun to charge." },
    { from: "senja",   to: "pulang",  cargo: "Medicine before dark",       kg: 8,  light: 130, monsoon: 1,  note: "MONSOON II — divert or push?" },
    { from: "pulang",  to: "sawah",   cargo: "Everyone's replies",         kg: 7,  light: 130, monsoon: -1, note: "Paper is light; promises are not." },
    { from: "sawah",   to: "arus",    cargo: "Insulin in a clay jar",      kg: 10, light: 125, monsoon: -1, note: "Keep her level. Keep her kind." },
    { from: "arus",    to: "senja",   cargo: "The last letters of the day",kg: 6,  light: 120, monsoon: 2,  note: "MONSOON III — deliver before dark." }
  ];
  // 27 wind-gates: 3 per sortie, placed along the route with a listening detour.
  function gatesFor(sortieIndex, islands) {
    var s = SORTIES[sortieIndex];
    var a = islands.byId(s.from), b = islands.byId(s.to), gates = [];
    var dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
    var px = -dy / len, py = dx / len; // perpendicular: the detour that reads the wind
    var bends = [0.28, -0.34, 0.18];
    for (var i = 0; i < 3; i++) {
      var t = 0.28 + i * 0.24;
      gates.push({
        n: sortieIndex * 3 + i + 1, // gate 1..27 across the campaign
        x: a.x + dx * t + px * len * bends[i] * 0.55,
        y: a.y + dy * t + py * len * bends[i] * 0.55,
        alt: a.alt + (b.alt - a.alt) * t + 260 + i * 90,
        r: 150
      });
    }
    return gates;
  }
  function totalGates() { return SORTIES.length * 3; } // 27
  return { SORTIES: SORTIES, gatesFor: gatesFor, totalGates: totalGates };
})();
