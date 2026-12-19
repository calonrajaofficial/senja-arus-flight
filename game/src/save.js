// SENJA ARUS — save.js
// Pilot logbook in localStorage: sorties delivered, gates threaded, feats,
// refits owned, gratitude earned, best light remaining. Offline, no network.
window.SA = window.SA || {};
SA.save = (function () {
  var KEY = "senja-arus-logbook-v1";
  function fresh() {
    return { sortie: 0, delivered: 0, gates: 0, gratitude: 0, feats: [], refits: [],
             bestLight: 0, losses: 0, log: ["Logbook opened at Terang Awal. The wind is listening."] };
  }
  function load() {
    try { var raw = localStorage.getItem(KEY); if (raw) { var s = JSON.parse(raw); if (s && s.log) return s; } } catch (e) {}
    return fresh();
  }
  function store(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function awardFeat(s, name) {
    if (s.feats.indexOf(name) >= 0) return false;
    s.feats.push(name); s.log.push("Feat: " + name); store(s); return true;
  }
  function refitEffects(s) {
    var fx = { lift: 0, battery: 0, solar: 0, agility: 0, hull: 0, windsense: 0, lamp: 0, cargo: 0 };
    s.refits.forEach(function (id) {
      var r = SA.feats.refitById(id); if (r) fx[r[2]] = (fx[r[2]] || 0) + r[3];
    });
    return fx;
  }
  return { fresh: fresh, load: load, store: store, awardFeat: awardFeat, refitEffects: refitEffects, KEY: KEY };
})();
