// SENJA ARUS — audio.js
// Original procedural sound: wind bells whose pitch rises as you align with
// the arus (reading the wind by sound), a soft motor hum, gate chimes,
// monsoon rain hush. All synthesized live with WebAudio — no audio files.
window.SA = window.SA || {};
SA.audio = (function () {
  var ctx = null, master = null, bellTimer = 0;
  var PELOG = [0, 1.12, 2.35, 3.5, 4.7, 5.85, 7.0]; // pelog-flavoured steps, original tuning
  function ensure() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return true; }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
      return true;
    } catch (e) { return false; }
  }
  function tone(freq, dur, type, vol, slideTo) {
    if (!ctx) return;
    var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
    o.type = type || "sine"; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
  }
  // Called each frame: bells ring faster and higher the truer you ride the wind.
  function windBells(dt, alignment, monsoon) {
    if (!ctx) return;
    bellTimer -= dt;
    if (bellTimer <= 0) {
      var step = Math.max(0, Math.min(6, Math.round((alignment + 1) * 3)));
      var f = 523.25 * Math.pow(2, PELOG[step] / 12);
      tone(f, 0.7, "sine", 0.05 + Math.max(0, alignment) * 0.06);
      tone(f * 2.76, 0.25, "sine", 0.018); // bell partial
      bellTimer = monsoon > 0.5 ? 0.9 : 1.5 - Math.max(0, alignment) * 0.8;
    }
  }
  function gateChime(n) { tone(660 + n * 18, 0.5, "triangle", 0.14); tone(990 + n * 18, 0.7, "sine", 0.08); }
  function delivered() { [0, 2, 4, 6].forEach(function (s, i) { setTimeout(function () { tone(523.25 * Math.pow(2, PELOG[s] / 12), 0.9, "triangle", 0.14); }, i * 140); }); }
  function lost() { tone(392, 1.4, "sine", 0.12, 196); }
  function warning() { tone(880, 0.18, "square", 0.045); }
  return { ensure: ensure, windBells: windBells, gateChime: gateChime, delivered: delivered, lost: lost, warning: warning };
})();
