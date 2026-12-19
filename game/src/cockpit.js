// SENJA ARUS — cockpit.js
// Bamboo-and-brass cockpit: lit dials for altitude, speed, heading and the
// arus compass, a letter satchel and medicine cradle in view, lantern glow.
// Toggle with C; chase view is the default.
window.SA = window.SA || {};
SA.cockpit = (function () {
  function dial(c, x, y, r, frac, label, value, color) {
    c.fillStyle = "rgba(10,30,36,0.92)"; c.strokeStyle = "#c9973f"; c.lineWidth = 3;
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); c.stroke();
    for (var i = 0; i <= 10; i++) {
      var a = Math.PI * 0.75 + i * Math.PI * 1.5 / 10;
      c.strokeStyle = "rgba(255,217,138,0.8)"; c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x + Math.cos(a) * (r - 7), y + Math.sin(a) * (r - 7));
      c.lineTo(x + Math.cos(a) * (r - 2), y + Math.sin(a) * (r - 2)); c.stroke();
    }
    var na = Math.PI * 0.75 + Math.max(0, Math.min(1, frac)) * Math.PI * 1.5;
    c.strokeStyle = color; c.lineWidth = 4; c.beginPath();
    c.moveTo(x, y); c.lineTo(x + Math.cos(na) * (r - 10), y + Math.sin(na) * (r - 10)); c.stroke();
    c.fillStyle = "#ffd98a"; c.beginPath(); c.arc(x, y, 4, 0, Math.PI * 2); c.fill();
    c.textAlign = "center"; c.fillStyle = "#fff3d6"; c.font = "bold 13px Georgia, serif";
    c.fillText(label, x, y + r - 24);
    c.font = "bold 15px Georgia, serif"; c.fillStyle = "#ffd98a"; c.fillText(value, x, y + r - 8);
    c.textAlign = "left";
  }
  function draw(c, s) {
    var p = s.plane, W = 1280, H = 480;
    // Bamboo frame + wing roots
    c.fillStyle = "#3a2413";
    c.beginPath(); c.moveTo(0, H); c.lineTo(0, 300); c.lineTo(300, H); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(W, H); c.lineTo(W, 300); c.lineTo(W - 300, H); c.closePath(); c.fill();
    c.fillStyle = "#54341a"; c.fillRect(0, H - 118, W, 118);
    c.strokeStyle = "#c9973f"; c.lineWidth = 3; c.beginPath(); c.moveTo(0, H - 118); c.lineTo(W, H - 118); c.stroke();
    // Solar wing panels above
    c.fillStyle = "rgba(24,60,86,0.9)";
    c.beginPath(); c.moveTo(120, 0); c.lineTo(560, 0); c.lineTo(480, 46); c.lineTo(190, 46); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(720, 0); c.lineTo(1160, 0); c.lineTo(1090, 46); c.lineTo(800, 46); c.closePath(); c.fill();
    c.strokeStyle = "rgba(255,210,62,0.7)"; c.lineWidth = 1.5;
    for (var i = 0; i < 6; i++) {
      c.beginPath(); c.moveTo(200 + i * 62, 2); c.lineTo(250 + i * 44, 44); c.stroke();
      c.beginPath(); c.moveTo(800 + i * 62, 2); c.lineTo(830 + i * 44, 44); c.stroke();
    }
    c.fillStyle = "#ffe9b0"; c.font = "bold 14px Georgia, serif"; c.textAlign = "center";
    c.fillText("SOLAR WING · CHARGING " + Math.round(s.sunFace * 100) + "%", 640, 50); c.textAlign = "left";
    // Lit dials
    dial(c, 430, 420, 52, p.alt / 1600, "ALTITUDE", Math.round(p.alt) + " m", "#ffd23e");
    dial(c, 565, 420, 52, p.speed / 72, "SPEED", Math.round(p.speed * 3.6) + " km/h", "#7ae0d4");
    dial(c, 700, 420, 52, SA.hud.headingDeg(p) / 360, "HEADING", String(SA.hud.headingDeg(p)).padStart(3, "0") + "°", "#ffb347");
    dial(c, 835, 420, 52, (s.align + 1) / 2, "ARUS ♪", s.align > 0.55 ? "RIDING" : s.align < -0.3 ? "FIGHTING" : "READING", "#8fe388");
    // Letter satchel + medicine cradle, left and right of the panel
    c.fillStyle = "#7a4a21"; c.beginPath(); c.roundRect(282, 292, 150, 62, 8); c.fill();
    c.fillStyle = "#fff3d6"; c.font = "bold 15px Georgia, serif";
    c.fillText("✉ LETTERS", 298, 300); c.font = "13px Georgia, serif";
    c.fillText(s.sortie.cargo.slice(0, 22), 298, 322); c.fillText(s.sortie.kg + " kg · safe " + Math.round(p.cargoSafe) + "%", 298, 340);
    c.fillStyle = "#5c3a5e"; c.beginPath(); c.roundRect(848, 292, 150, 62, 8); c.fill();
    c.fillStyle = "#ffe9f4"; c.font = "bold 15px Georgia, serif";
    c.fillText("✚ MEDICINE", 864, 300); c.font = "13px Georgia, serif";
    c.fillText("battery " + Math.round(p.battery) + "%", 864, 322);
    c.fillText("light " + Math.max(0, Math.floor(s.light / 60)) + " min left", 864, 340);
    // Lanterns
    [60, 1220].forEach(function (x) {
      var g = c.createRadialGradient(x, 356, 2, x, 356, 44);
      g.addColorStop(0, "rgba(255,190,80,0.95)"); g.addColorStop(1, "rgba(255,140,40,0)");
      c.fillStyle = g; c.beginPath(); c.arc(x, 356, 44, 0, Math.PI * 2); c.fill();
      c.fillStyle = "#ffcf7a"; c.beginPath(); c.arc(x, 356, 9, 0, Math.PI * 2); c.fill();
    });
  }
  return { draw: draw, dial: dial };
})();
