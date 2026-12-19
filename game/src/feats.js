// SENJA ARUS — feats.js
// 24 feats (achievements) and 18 refits (upgrades bought with gratitude, not money).
// Every name is original; every effect is real in physics.js / game.js.
window.SA = window.SA || {};
SA.feats = (function () {
  var FEATS = [
    "First Letter Delivered", "Three Gates, One Breath", "Ribbon Reader",
    "Bell-Tuned (wind held 30s)", "Sun Drinker (charge 90%)", "Cloud Shadow Survivor",
    "Soft Hands (landing < 2 m/s)", "Crosswind Kiss", "Medicine Unbroken",
    "Monsoon I Threaded", "Diverted and Delivered", "Pushed Through",
    "Night Lantern Landing", "No Scratch Sortie", "Heavy Wing, Light Heart",
    "Stall Recovered", "Spin Recovered", "Nine Islands, One Sky",
    "Half the Archipelago", "All 27 Wind-Gates", "Guardian of Dusk",
    "Letters Before Dark", "The Listening Pilot", "Senja Arus Complete"
  ]; // 24
  // id, name, effect key, magnitude, gratitude cost
  var REFITS = [
    ["wing1", "Longer Kite Wing", "lift", 0.08, 40], ["wing2", "Bamboo Spar Wing", "lift", 0.08, 90],
    ["wing3", "Silk-and-Solar Wing", "lift", 0.10, 160],
    ["bat1", "Second Clay Battery", "battery", 25, 50], ["bat2", "Copper-Weave Battery", "battery", 35, 110],
    ["bat3", "Sun Jar Array", "battery", 45, 190],
    ["cell1", "Wider Solar Skin", "solar", 0.25, 60], ["cell2", "Mirror Terrace Cells", "solar", 0.30, 130],
    ["comp1", "Arus Compass", "windsense", 1, 70], ["comp2", "Bell Compass", "windsense", 1, 150],
    ["lamp1", "Dusk Lanterns", "lamp", 1, 45], ["lamp2", "Firefly Runway Kit", "lamp", 1, 100],
    ["hull1", "Woven Hull Patch", "hull", 20, 55], ["hull2", "Teak Rib Hull", "hull", 30, 120],
    ["tail1", "Swallow Tail", "agility", 0.15, 65], ["tail2", "Twin Ribbon Tail", "agility", 0.20, 140],
    ["cargo1", "Padded Medicine Cradle", "cargo", 1, 50], ["cargo2", "Letterpress Dry Box", "cargo", 1, 105]
  ]; // 18
  function refitById(id) { for (var i = 0; i < REFITS.length; i++) if (REFITS[i][0] === id) return REFITS[i]; return null; }
  // Pilot titles by sorties delivered: Pembawa Kabar -> Penjaga Senja.
  var TITLES = ["Pembawa Kabar", "Pembaca Pita", "Pendengar Lonceng", "Penjaga Arus", "Penjaga Senja"];
  function titleFor(delivered) { return TITLES[Math.min(TITLES.length - 1, Math.floor(delivered / 2))]; }
  return { FEATS: FEATS, REFITS: REFITS, refitById: refitById, TITLES: TITLES, titleFor: titleFor };
})();
