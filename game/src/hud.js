// SENJA ARUS — hud.js
// The listening HUD: altitude, speed, heading always lit; battery and sun,
// wind alignment (the arus meter), cargo condition, light remaining,
// sortie + gate progress, per-surface damage. Readable at thumbnail size.
window.SA = window.SA || {};
SA.hud = (function () {
  var GOLD = "#ffd98a", CREAM = "#fff3d6", TEAL = "rgba(8,38,44,0.82)", LINE = "rgba(255,217,138,0.55)";
  function panel(c, x, y, w, h) {
    c.fillStyle = TEAL; c.strokeStyle = LINE; c.lineWidth = 1.5;
    c.beginPath(); c.roundRect(x, y, w, h, 10); c.fill(); c.stroke();
  }
  function bar(c, x, y, w, frac, color) {
    c.fillStyle = "rgba(255,255,255,0.16)"; c.fillRect(x, y, w, 9);
    c.fillStyle = color; c.fillRect(x, y, w * Math.max(0, Math.min(1, frac)), 9);
  }
  function headingDeg(p) { var d = Math.round((90 - p.heading * 180 / Math.PI) % 360); return (d + 360) % 360; }
  function draw(c, s) {
    var p = s.plane, W = 1280;
    c.textBaseline = "top";
    // Top mission strip
    panel(c, 14, 10, 560, 54);
    c.fillStyle = GOLD; c.font = "bold 19px Georgia, serif";
    c.fillText("SORTIE " + (s.sortieIndex + 1) + "/9  ·  " + s.sortie.cargo, 26, 16);
    c.fillStyle = CREAM; c.font = "15px Georgia, serif";
    c.fillText(s.fromName + "  →  " + s.toName + "   ·   gates " + s.gatesDone + "/3 (of 27)   ·   " + s.sortie.kg + " kg", 26, 40);
    // Light + score, top right
    panel(c, W - 330, 10, 316, 54);
    c.fillStyle = GOLD; c.font = "bold 19px Georgia, serif";
    c.fillText("LIGHT " + Math.max(0, Math.floor(s.light / 60)) + ":" + String(Math.max(0, Math.floor(s.light % 60))).padStart(2, "0") + "   SCORE " + s.score, W - 316, 16);
    bar(c, W - 316, 44, 288, s.light / s.lightMax, s.light < 30 ? "#ff7a5c" : "#ffb347");
    // Compass strip, top centre
    panel(c, 596, 10, 288, 54);
    var hd = headingDeg(p), names = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
    c.font = "bold 16px Georgia, serif"; c.textAlign = "center";
    for (var i = -4; i <= 4; i++) {
      var d = ((hd + i * 15) % 360 + 360) % 360;
      c.fillStyle = i === 0 ? GOLD : "rgba(255,243,214,0.65)";
      c.fillText(d % 45 === 0 ? names[Math.round(d / 45) % 8] : String(d), 740 + i * 32, 18);
    }
    c.fillStyle = GOLD; c.fillText("▲ HDG " + String(hd).padStart(3, "0") + "°", 740, 40);
    c.textAlign = "left";
    // Left instruments: ALT / SPD / VSI big
    panel(c, 14, 330, 252, 136);
    c.fillStyle = GOLD; c.font = "bold 15px Georgia, serif"; c.fillText("INSTRUMENTS LIT", 26, 338);
    c.fillStyle = CREAM; c.font = "bold 27px Georgia, serif";
    c.fillText("ALT " + Math.round(p.alt) + " m", 26, 358);
    c.fillText("SPD " + Math.round(p.speed * 3.6) + " km/h", 26, 390);
    c.font = "bold 19px Georgia, serif"; c.fillStyle = p.vspeed < -4 ? "#ff9a7a" : CREAM;
    c.fillText("VSI " + (p.vspeed >= 0 ? "+" : "") + p.vspeed.toFixed(1) + " m/s" + (p.stalled ? "  STALL!" : ""), 26, 424);
    c.fillStyle = GOLD; c.font = "15px Georgia, serif";
    c.fillText("HDG " + String(hd).padStart(3, "0") + "° · THR " + Math.round(p.throttle * 100) + "%", 26, 446);
    // Right: battery, sun, arus alignment, cargo, damage
    panel(c, W - 286, 300, 272, 166);
    c.fillStyle = GOLD; c.font = "bold 15px Georgia, serif"; c.fillText("SOLAR KITE-PLANE", W - 272, 308);
    c.fillStyle = CREAM; c.font = "16px Georgia, serif";
    c.fillText("BATTERY " + Math.round(p.battery) + "%", W - 272, 328);
    bar(c, W - 138, 330, 110, p.battery / 100, p.battery < 20 ? "#ff7a5c" : "#8fe388");
    c.fillText("SUN CHARGE", W - 272, 350);
    bar(c, W - 138, 352, 110, s.sunFace, "#ffd23e");
    c.fillText("ARUS " + (s.align > 0.55 ? "RIDING ♪" : s.align < -0.3 ? "FIGHTING" : "READING"), W - 272, 372);
    bar(c, W - 138, 374, 110, (s.align + 1) / 2, s.align > 0.3 ? "#7ae0d4" : "#ff9a7a");
    c.fillText("CARGO " + Math.round(p.cargoSafe) + "% safe", W - 272, 394);
    bar(c, W - 138, 396, 110, p.cargoSafe / 100, "#f4c95d");
    c.font = "14px Georgia, serif"; c.fillStyle = "rgba(255,243,214,0.9)";
    c.fillText("DMG wing " + Math.round(p.damage.wing) + " · hull " + Math.round(p.damage.hull) + " · tail " + Math.round(p.damage.tail), W - 272, 418);
    c.fillText(s.monsoon > 0.25 ? "⚠ MONSOON " + Math.round(s.monsoon * 100) + "% — DIVERT OR PUSH?" : "Sky: clear dusk · bells ♪ = wind", W - 272, 438);
    // Bottom hint line
    c.fillStyle = "rgba(8,38,44,0.72)"; c.fillRect(280, 448, 720, 24);
    c.fillStyle = CREAM; c.font = "14px Georgia, serif"; c.textAlign = "center";
    c.fillText(s.hint || "Arrows/WASD fly · mouse trim · Shift/Ctrl throttle · C cockpit · M wind map · P pause · R retry", 640, 453);
    c.textAlign = "left";
    if (s.banner) {
      c.fillStyle = "rgba(90,16,8,0.85)"; c.fillRect(340, 76, 600, 44);
      c.strokeStyle = "#ffb347"; c.strokeRect(340, 76, 600, 44);
      c.fillStyle = "#ffe9b0"; c.font = "bold 24px Georgia, serif"; c.textAlign = "center";
      c.fillText(s.banner, 640, 86); c.textAlign = "left";
    }
  }
  return { draw: draw, panel: panel, bar: bar, headingDeg: headingDeg, GOLD: GOLD, CREAM: CREAM };
})();
