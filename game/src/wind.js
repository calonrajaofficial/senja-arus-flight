// SENJA ARUS — wind.js
// The arus: a readable wind field. Ribbons stream along it in the sky;
// flying WITH the current saves battery and gains push, against it costs.
// The wind bells (audio.js) rise in pitch as you align — read wind by sound.
window.SA = window.SA || {};
SA.wind = (function () {
  // Wind vector (m/s) at a point: a broad dusk current + island thermals + monsoon shove.
  function at(x, y, alt, t, monsoon) {
    var ang = 0.9 + Math.sin(x * 0.00035 + t * 0.02) * 0.7 + Math.cos(y * 0.00028) * 0.5;
    var spd = 5 + Math.max(0, (alt - 500)) * 0.008 + (monsoon || 0) * 9;
    var vx = Math.cos(ang) * spd, vy = Math.sin(ang) * spd, lift = 0;
    // Thermals over sun-warmed terraces: gentle rising air near islands.
    var isl = SA.islands.ISLANDS;
    for (var i = 0; i < isl.length; i++) {
      var d = Math.hypot(x - isl[i].x, y - isl[i].y);
      if (d < isl[i].r * 1.6) lift += (1 - d / (isl[i].r * 1.6)) * 2.4;
    }
    return { vx: vx, vy: vy, lift: lift, dir: Math.atan2(vy, vx), speed: spd };
  }
  // -1 fighting the current, +1 riding it. The heart of the game.
  function alignment(headingRad, wind) {
    var d = headingRad - wind.dir;
    return Math.cos(d);
  }
  // Ribbon anchor points around the aircraft, deterministic in t (no Math.random).
  function ribbons(cx, cy, t, count) {
    var out = [];
    for (var i = 0; i < count; i++) {
      var a = i * 2.39996, rad = 260 + (i % 7) * 190;
      out.push({ x: cx + Math.cos(a) * rad + Math.sin(t * 0.3 + i) * 60,
                 y: cy + Math.sin(a) * rad + Math.cos(t * 0.23 + i * 1.3) * 60,
                 alt: 620 + (i % 5) * 130, phase: i * 0.7 });
    }
    return out;
  }
  return { at: at, alignment: alignment, ribbons: ribbons };
})();
