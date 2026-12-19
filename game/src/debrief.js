// SENJA ARUS — debrief.js
// Title, win (DELIVERED BEFORE DARK), loss (LOST TO THE DARK), logbook and
// refit screens. Philosophy on the title: the last honest light, a current
// read — never fought — and letters carried in gotong royong, without weapons.
window.SA = window.SA || {};
SA.debrief = (function () {
  var GOLD = "#ffd98a", CREAM = "#fff3d6";
  function title(c, s) {
    c.textAlign = "center";
    c.fillStyle = "rgba(8,30,40,0.45)"; c.fillRect(215, 62, 850, 178);
    c.strokeStyle = "rgba(255,217,138,0.8)"; c.lineWidth = 2; c.strokeRect(215, 62, 850, 178);
    c.fillStyle = GOLD; c.font = "bold 80px Georgia, serif";
    c.shadowColor = "rgba(255,140,40,0.8)"; c.shadowBlur = 26;
    c.fillText("SENJA ARUS", 640, 72); c.shadowBlur = 0;
    c.fillStyle = CREAM; c.font = "bold 25px Georgia, serif";
    c.fillText("9 sorties · 27 wind-gates · 3 monsoons · 18 refits · 24 feats", 640, 162);
    c.font = "italic 20px Georgia, serif";
    c.fillText("Fly a solar kite-plane carrying letters and medicine between floating", 640, 192);
    c.fillText("rice-terrace islands — reading the wind by sound. No weapons. Before dark.", 640, 216);
    c.textAlign = "left";
  }
  function stamp(c, x, y, text, color, angle, size) {
    c.save(); c.translate(x, y); c.rotate(angle);
    c.strokeStyle = color; c.lineWidth = 4; c.strokeRect(-285, -34, 570, 68);
    c.fillStyle = color; c.font = "bold " + (size || 40) + "px Georgia, serif"; c.textAlign = "center";
    c.fillText(text, 0, -20); c.restore(); c.textAlign = "left";
  }
  // Debrief panel: result stamp, logbook, feats, refit choices.
  function panel(c, s) {
    SA.hud.panel(c, 320, 60, 640, 368);
    c.textAlign = "center"; c.fillStyle = GOLD; c.font = "bold 26px Georgia, serif";
    c.fillText(s.win ? "SORTIE " + (s.sortieIndex + 1) + " DEBRIEF — LOGBOOK" : "SORTIE " + (s.sortieIndex + 1) + " — THE DARK KEPT IT", 640, 78);
    c.textAlign = "left";
    if (s.win) stamp(c, 640, 152, "DELIVERED BEFORE DARK", "#8fe388", -0.035, 38);
    else stamp(c, 640, 152, "LOST TO THE DARK", "#ff8a6b", 0.03, 44);
    c.fillStyle = CREAM; c.font = "18px Georgia, serif";
    var lines = s.lines || [];
    lines.forEach(function (ln, i) { c.fillText(ln, 340, 204 + i * 26); });
    if (s.refitChoices && s.refitChoices.length) {
      c.fillStyle = GOLD; c.font = "bold 18px Georgia, serif";
      c.fillText("Choose a refit (keys 1–3) · gratitude " + s.gratitude, 340, 204 + lines.length * 26 + 6);
      c.fillStyle = CREAM; c.font = "17px Georgia, serif";
      s.refitChoices.forEach(function (r, i) {
        c.fillText((i + 1) + ". " + r[1] + "  —  " + r[4] + " gratitude", 356, 204 + lines.length * 26 + 32 + i * 24);
      });
    }
    c.fillStyle = GOLD; c.font = "bold 17px Georgia, serif"; c.textAlign = "center";
    c.fillText(s.footer || "Enter: next sortie · R: fly it again", 500, 414); c.textAlign = "left";
  }
  return { title: title, stamp: stamp, panel: panel };
})();
