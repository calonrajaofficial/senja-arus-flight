// SENJA ARUS — game.js
// Main loop and renderer: Canvas2D pseudo-3D over a sunset sea of clouds.
// Chase view (default) and cockpit view (C). Keyboard + mouse trim.
// 9 sorties, 27 wind-gates, 3 monsoons, 18 refits, 24 feats — all real.
// Built with AI assistance (Muse) by Genta Super B; original concept,
// art and code for this bounty.
(function () {
  var W = 1280, H = 480, F = 640;
  var canvas = document.getElementById("sky"), c = canvas.getContext("2d");
  var params = new URLSearchParams(location.search);
  var shot = params.get("shot"); // deterministic staging: title|cockpit|monsoon|debrief
  var save = SA.save.load();
  var keys = {}, mouse = { x: 0.5, y: 0.5 };
  var S = null;

  function startSortie(idx, staged) {
    var sortie = SA.missions.SORTIES[idx];
    var from = SA.islands.byId(sortie.from), to = SA.islands.byId(sortie.to);
    var p = SA.physics.newPlane();
    p.x = from.x; p.y = from.y; p.alt = from.alt + 430; p.cargoKg = sortie.kg;
    p.heading = Math.atan2(to.y - from.y, to.x - from.x);
    p.battery = 82;
    S = { mode: staged || "fly", view: "chase", sortieIndex: idx, sortie: sortie, plane: p,
          gates: SA.missions.gatesFor(idx, SA.islands), gatesDone: 0,
          light: sortie.light, lightMax: sortie.light, score: save.delivered * 500 + save.gates * 100,
          t: 0, align: 0, sunFace: 0.5, monsoon: 0, banner: "", bannerT: 0, hint: "",
          paused: false, map: false, diverted: false, alignHold: 0, refitChoices: [],
          fromName: from.name, toName: to.name, win: false, lines: [], footer: "", gratitude: save.gratitude };
    if (sortie.monsoon >= 0) { S.banner = SA.weather.MONSOONS[sortie.monsoon].name + " — DIVERT OR PUSH?"; S.bannerT = 6; }
    return S;
  }

  // ---- projection -------------------------------------------------------
  function project(x, y, z) {
    var p = S.plane, back = S.view === "cockpit" ? 0 : 95;
    var camX = p.x - Math.cos(p.heading) * back, camY = p.y - Math.sin(p.heading) * back;
    var camAlt = p.alt + (S.view === "cockpit" ? 2 : 30);
    var dx = x - camX, dy = y - camY;
    var fwd = dx * Math.cos(p.heading) + dy * Math.sin(p.heading);
    var right = dx * Math.sin(p.heading) - dy * Math.cos(p.heading);
    if (fwd < 30) return null;
    var scale = F / fwd;
    return { x: W / 2 + right * scale, y: 236 + p.pitch * 150 - (z - camAlt) * scale, scale: scale, fwd: fwd };
  }

  // ---- world drawing ----------------------------------------------------
  function sky() {
    var m = S.monsoon, dusk = 1 - Math.max(0, Math.min(1, S.light / S.lightMax));
    var g = c.createLinearGradient(0, 0, 0, H);
    if (m > 0.45) { g.addColorStop(0, "#1c2b3a"); g.addColorStop(0.55, "#4a4356"); g.addColorStop(0.78, "#8a5a44"); g.addColorStop(1, "#2c3e46"); }
    else { g.addColorStop(0, dusk > 0.7 ? "#2b2a55" : "#3a4a7a"); g.addColorStop(0.42, "#b45a6e"); g.addColorStop(0.68, "#ff9a4d"); g.addColorStop(0.8, "#ffd98a"); g.addColorStop(1, "#31555e"); }
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // Sun: the last honest light, low in the west (azimuth fixed).
    var sun = project(S.plane.x + Math.cos(4.2) * 9000, S.plane.y + Math.sin(4.2) * 9000, 620);
    if (sun && m < 0.8) {
      var glow = c.createRadialGradient(sun.x, sun.y, 4, sun.x, sun.y, 190);
      glow.addColorStop(0, "rgba(255,230,160,0.95)"); glow.addColorStop(0.25, "rgba(255,170,80,0.55)"); glow.addColorStop(1, "rgba(255,140,60,0)");
      c.fillStyle = glow; c.beginPath(); c.arc(sun.x, sun.y, 190, 0, Math.PI * 2); c.fill();
      c.fillStyle = "#fff0bc"; c.beginPath(); c.arc(sun.x, sun.y, 34, 0, Math.PI * 2); c.fill();
    }
    var flash = S.sortie.monsoon >= 0 ? SA.weather.lightning(S.t, S.sortieIndex) : 0;
    if (flash > 0) { c.fillStyle = "rgba(220,230,255," + Math.min(0.5, flash) + ")"; c.fillRect(0, 0, W, H); }
    // Cloud sea below + drifting cloud bands (deterministic sin fields).
    c.fillStyle = m > 0.45 ? "rgba(40,52,64,0.9)" : "rgba(255,190,140,0.35)";
    for (var i = 0; i < 26; i++) {
      var cx = ((i * 173 + S.t * (6 + i % 5)) % (W + 300)) - 150;
      var cy = 300 + (i * 37) % 170, cw = 130 + (i * 53) % 220;
      c.beginPath(); c.ellipse(cx, cy, cw, 13 + (i % 4) * 5, 0, 0, Math.PI * 2); c.fill();
    }
    c.fillStyle = "rgba(20,60,74,0.55)"; c.fillRect(0, 408, W, 72);
    c.strokeStyle = "rgba(255,217,138,0.35)"; c.lineWidth = 1.5;
    for (var j = 0; j < 18; j++) {
      var sy = 416 + j * 4, off = Math.sin(S.t * 1.4 + j * 2.1) * 26;
      c.beginPath(); c.moveTo(180 + off + j * 18, sy); c.lineTo(360 + off + j * 18, sy); c.stroke();
    }
  }

  function islandDraw(isl, idx) {
    var base = project(isl.x, isl.y, isl.alt);
    if (!base || base.x < -700 || base.x > W + 700) return;
    var terraces = SA.islands.terraces(isl, idx + 1);
    // shadow on the cloud sea
    c.fillStyle = "rgba(10,34,44,0.35)";
    c.beginPath(); c.ellipse(base.x, Math.min(H - 18, base.y + isl.r * base.scale * 0.55), isl.r * base.scale, isl.r * base.scale * 0.16, 0, 0, Math.PI * 2); c.fill();
    // floating rock root
    c.fillStyle = "#4c3a2c";
    c.beginPath();
    c.moveTo(base.x - isl.r * base.scale * 0.82, base.y);
    c.lineTo(base.x + isl.r * base.scale * 0.82, base.y);
    c.lineTo(base.x + isl.r * base.scale * 0.18, base.y + isl.r * base.scale * 0.85);
    c.lineTo(base.x - isl.r * base.scale * 0.3, base.y + isl.r * base.scale * 0.7);
    c.closePath(); c.fill();
    // terraced paddies, flooded ones mirror the sunset
    terraces.forEach(function (t, i) {
      var cy = base.y - t.lift * base.scale, rx = t.r * base.scale, ry = rx * 0.30;
      c.fillStyle = t.flooded ? "rgba(255,170,90,0.92)" : "hsl(" + isl.hue + ",52%," + (30 + i * 4) + "%)";
      c.beginPath(); c.ellipse(base.x + t.wobble * rx, cy, rx, ry, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = "rgba(46,74,34,0.85)"; c.lineWidth = Math.max(1, 3 * base.scale); c.stroke();
    });
    // grass runway strip with lanterns
    var ra = isl.runway * Math.PI / 180, rl = isl.r * 0.72;
    var r1 = project(isl.x - Math.cos(ra) * rl, isl.y - Math.sin(ra) * rl, isl.alt + 96);
    var r2 = project(isl.x + Math.cos(ra) * rl, isl.y + Math.sin(ra) * rl, isl.alt + 96);
    if (r1 && r2) {
      c.strokeStyle = "#e8dcc0"; c.lineWidth = Math.max(2, 46 * base.scale); c.lineCap = "round";
      c.beginPath(); c.moveTo(r1.x, r1.y); c.lineTo(r2.x, r2.y); c.stroke();
      c.strokeStyle = "#8a6a34"; c.lineWidth = Math.max(1, 3 * base.scale); c.setLineDash([10, 8]);
      c.beginPath(); c.moveTo(r1.x, r1.y); c.lineTo(r2.x, r2.y); c.stroke(); c.setLineDash([]);
      for (var k = 0; k <= 6; k++) {
        var lx = r1.x + (r2.x - r1.x) * k / 6, ly = r1.y + (r2.y - r1.y) * k / 6;
        c.fillStyle = "#ffcf7a"; c.beginPath(); c.arc(lx, ly - 4, Math.max(1.6, 5 * base.scale), 0, Math.PI * 2); c.fill();
      }
    }
    if (base.fwd < 5200) {
      c.fillStyle = "rgba(8,38,44,0.75)"; var label = isl.name + " · lacks " + isl.lacks;
      c.font = "bold 15px Georgia, serif";
      var tw = c.measureText(label).width;
      c.fillRect(base.x - tw / 2 - 8, base.y - 118 * base.scale - 24, tw + 16, 22);
      c.fillStyle = "#ffe9b0"; c.textAlign = "center"; c.fillText(label, base.x, base.y - 118 * base.scale - 20); c.textAlign = "left";
    }
  }

  function gateDraw(gate, active) {
    var pr = project(gate.x, gate.y, gate.alt);
    if (!pr) return;
    var r = Math.max(16, gate.r * pr.scale);
    c.strokeStyle = active ? "#7ae0d4" : "rgba(255,217,138,0.55)";
    c.lineWidth = active ? 7 : 4;
    c.shadowColor = active ? "#7ae0d4" : "transparent"; c.shadowBlur = active ? 22 : 0;
    c.beginPath(); c.arc(pr.x, pr.y, r, 0, Math.PI * 2); c.stroke(); c.shadowBlur = 0;
    c.strokeStyle = "rgba(255,255,255,0.85)"; c.lineWidth = 2;
    c.beginPath(); c.arc(pr.x, pr.y, r * 0.82, 0, Math.PI * 2); c.stroke();
    c.fillStyle = active ? "#d8fff8" : "#ffe9b0"; c.font = "bold " + Math.max(14, r * 0.42) + "px Georgia, serif";
    c.textAlign = "center"; c.fillText("GATE " + gate.n, pr.x, pr.y - 8);
    c.font = "bold 14px Georgia, serif"; c.fillText(active ? "▼ wind-gate ▼" : "wind-gate", pr.x, pr.y + r * 0.3);
    c.textAlign = "left";
  }

  function ribbonsDraw() {
    var ribs = SA.wind.ribbons(S.plane.x, S.plane.y, S.t, 22);
    ribs.forEach(function (rb) {
      var w = SA.wind.at(rb.x, rb.y, rb.alt, S.t, S.monsoon);
      var a = project(rb.x, rb.y, rb.alt);
      var b = project(rb.x + w.vx * 26, rb.y + w.vy * 26, rb.alt + Math.sin(S.t * 2 + rb.phase) * 22);
      if (!a || !b) return;
      c.strokeStyle = S.align > 0.4 ? "rgba(122,224,212,0.85)" : "rgba(255,240,200,0.6)";
      c.lineWidth = 3; c.beginPath(); c.moveTo(a.x, a.y);
      c.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 - 16, b.x, b.y); c.stroke();
      c.fillStyle = "#fff3d6"; c.beginPath(); c.arc(b.x, b.y, 3.4, 0, Math.PI * 2); c.fill();
    });
  }

  function rainDraw() {
    if (S.monsoon < 0.2) return;
    c.strokeStyle = "rgba(190,220,255," + (0.25 + S.monsoon * 0.45) + ")"; c.lineWidth = 1.6;
    for (var i = 0; i < 130; i++) {
      var x = (i * 97 + S.t * 620) % (W + 80) - 40, y = (i * 61 + S.t * 900) % H;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x - 13, y + 30); c.stroke();
    }
    c.fillStyle = "rgba(24,34,48," + S.monsoon * 0.34 + ")"; c.fillRect(0, 0, W, H);
  }

  function planeDraw() {
    var p = S.plane, cx = W / 2, cy = 318, bank = -p.bank * 0.55;
    c.save(); c.translate(cx, cy); c.rotate(bank);
    c.shadowColor = "rgba(0,0,0,0.45)"; c.shadowBlur = 14; c.shadowOffsetY = 10;
    // long solar kite wing
    var wing = c.createLinearGradient(-260, 0, 260, 0);
    wing.addColorStop(0, "#1d4e6e"); wing.addColorStop(0.5, "#2e7ea6"); wing.addColorStop(1, "#1d4e6e");
    c.fillStyle = wing;
    c.beginPath(); c.moveTo(-268, -16); c.quadraticCurveTo(0, -58, 268, -16);
    c.quadraticCurveTo(120, 8, 0, 2); c.quadraticCurveTo(-120, 8, -268, -16); c.fill();
    c.strokeStyle = "rgba(255,210,62,0.9)"; c.lineWidth = 2;
    for (var i = -5; i <= 5; i++) { c.beginPath(); c.moveTo(i * 48, -34 + Math.abs(i) * 3); c.lineTo(i * 40, -2); c.stroke(); }
    c.strokeStyle = "#ffd98a"; c.lineWidth = 3;
    c.beginPath(); c.moveTo(-268, -16); c.quadraticCurveTo(0, -58, 268, -16); c.stroke();
    // bamboo body + canopy
    c.fillStyle = "#8a5a2b"; c.beginPath(); c.ellipse(0, 16, 30, 52, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#1d4e6e"; c.beginPath(); c.ellipse(0, -2, 19, 26, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle="#ffd98a"; c.lineWidth=2; c.stroke();
    c.fillStyle = "#e8b98a"; c.beginPath(); c.arc(0, 2, 7, 0, Math.PI * 2); c.fill(); // pilot
    // letter satchel + medicine cradle
    c.fillStyle = "#c9973f"; c.beginPath(); c.roundRect(-52, 22, 34, 26, 5); c.fill();
    c.fillStyle = "#fff3d6"; c.font = "bold 15px Georgia, serif"; c.fillText("✉", -44, 27);
    c.fillStyle = "#7a4a72"; c.beginPath(); c.roundRect(18, 22, 34, 26, 5); c.fill();
    c.fillStyle = "#ffe9f4"; c.fillText("✚", 27, 27);
    // swallow tail + streaming ribbons (the wind made visible)
    c.fillStyle = "#2e7ea6";
    c.beginPath(); c.moveTo(0, 58); c.lineTo(-72, 92); c.lineTo(-18, 78); c.lineTo(0, 88); c.lineTo(18, 78); c.lineTo(72, 92); c.closePath(); c.fill();
    c.strokeStyle = "#ff7a5c"; c.lineWidth = 4;
    [-1, 1].forEach(function (sgn) {
      c.beginPath(); c.moveTo(sgn * 60, 88);
      c.quadraticCurveTo(sgn * (96 + Math.sin(S.t * 6) * 10), 118, sgn * 78, 148 + Math.cos(S.t * 5) * 8); c.stroke();
    });
    c.restore();
  }

  function mapDraw() {
    SA.hud.panel(c, 340, 56, 600, 368);
    c.fillStyle = "#ffd98a"; c.font = "bold 22px Georgia, serif"; c.textAlign = "center";
    c.fillText("WIND MAP — arus ribbons, islands, monsoon front", 640, 68); c.textAlign = "left";
    function mx(x) { return 640 + x * 0.052; } function my(y) { return 400 - y * 0.036; }
    if (S.sortie.monsoon >= 0) {
      var f = SA.weather.front(S.sortie.monsoon, S.t);
      c.fillStyle = "rgba(90,110,160,0.4)"; c.beginPath(); c.arc(mx(f.x), my(f.y), f.r * 0.045, 0, Math.PI * 2); c.fill();
      c.fillStyle = "#cfe0ff"; c.font = "bold 14px Georgia, serif"; c.fillText(f.name, mx(f.x) - 90, my(f.y));
    }
    SA.islands.ISLANDS.forEach(function (isl) {
      c.fillStyle = "#8fe388"; c.beginPath(); c.ellipse(mx(isl.x), my(isl.y), 22, 9, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = "#fff3d6"; c.font = "13px Georgia, serif"; c.fillText(isl.name, mx(isl.x) + 24, my(isl.y) - 4);
    });
    S.gates.forEach(function (g, i) {
      c.strokeStyle = i === S.gatesDone ? "#7ae0d4" : "#ffd98a"; c.lineWidth = 3;
      c.beginPath(); c.arc(mx(g.x), my(g.y), 11, 0, Math.PI * 2); c.stroke();
      c.fillStyle = "#ffe9b0"; c.font = "bold 12px Georgia, serif"; c.fillText(String(g.n), mx(g.x) - 4, my(g.y) - 4);
    });
    c.fillStyle = "#ff7a5c"; c.beginPath(); c.arc(mx(S.plane.x), my(S.plane.y), 7, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#fff3d6"; c.font = "14px Georgia, serif"; c.fillText("YOU ✈ · M close · ride the ribbons, bells rise when aligned ♪", 420, 396);
  }

  // ---- simulation -------------------------------------------------------
  function finish(win, reason) {
    S.mode = "debrief"; S.win = win;
    var p = S.plane;
    if (win) {
      var gained = 500 + Math.round(p.cargoSafe) + Math.round(S.light);
      S.score += gained;
      save.delivered = Math.max(save.delivered, S.sortieIndex + 1);
      save.sortie = Math.min(8, S.sortieIndex + 1);
      save.gratitude += 70 + Math.round(p.cargoSafe / 2);
      save.bestLight = Math.max(save.bestLight, Math.round(S.light));
      save.log.push("Delivered " + S.sortie.cargo + " to " + S.toName + " with " + Math.round(S.light) + "s of light left.");
      SA.save.awardFeat(save, "First Letter Delivered");
      if (S.gatesDone >= 3) SA.save.awardFeat(save, "Three Gates, One Breath");
      if (p.cargoSafe > 92) SA.save.awardFeat(save, "Medicine Unbroken");
      if (S.sortie.monsoon >= 0) SA.save.awardFeat(save, S.diverted ? "Diverted and Delivered" : "Pushed Through");
      if (S.sortieIndex === 8) SA.save.awardFeat(save, "Senja Arus Complete");
      SA.audio.delivered();
      S.lines = [S.sortie.cargo + " reached " + S.toName + ".",
        "Cargo safe " + Math.round(p.cargoSafe) + "% · light left " + Math.round(S.light) + "s · battery " + Math.round(p.battery) + "%",
        "Score " + S.score + " · pilot title: " + SA.feats.titleFor(save.delivered),
        "Feats " + save.feats.length + "/24 · refits " + save.refits.length + "/18 · gates " + save.gates + "/27"];
      S.refitChoices = SA.feats.REFITS.filter(function (r) { return save.refits.indexOf(r[0]) < 0; }).slice(0, 3);
      S.gratitude = save.gratitude;
      S.footer = S.sortieIndex >= 8 ? "CAMPAIGN COMPLETE — Penjaga Senja. Enter: fly again" : "Enter: next sortie · 1–3: refit · R: fly it again";
    } else {
      save.losses++; save.log.push("Lost to the dark: " + reason);
      SA.audio.lost();
      S.lines = [reason, "The letters wait for tomorrow's last light.",
        "Gates threaded " + S.gatesDone + "/3 · cargo safe " + Math.round(p.cargoSafe) + "% · battery " + Math.round(p.battery) + "%",
        "Feats " + save.feats.length + "/24 · refits " + save.refits.length + "/18 · deliveries " + save.delivered + "/9"];
      S.refitChoices = []; S.footer = "R / Enter: retry this sortie before dark";
    }
    SA.save.store(save);
  }

  function update(dt) {
    if (S.mode !== "fly" || S.paused) return;
    S.t += dt; S.light -= dt;
    if (S.bannerT > 0) { S.bannerT -= dt; if (S.bannerT <= 0) S.banner = ""; }
    var p = S.plane;
    var input = { pitch: (keys.ArrowUp || keys.KeyW ? 1 : 0) - (keys.ArrowDown || keys.KeyS ? 1 : 0),
                  roll: (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0),
                  throttleDelta: (keys.ShiftLeft || keys.ShiftRight ? 1 : 0) - (keys.ControlLeft || keys.ControlRight ? 1 : 0) };
    p.trimRoll = (mouse.x - 0.5) * 0.55; p.trimPitch = (0.5 - mouse.y) * 0.4;
    S.monsoon = SA.weather.intensity(S.sortie.monsoon, S.t, p.x, p.y);
    var wind = SA.wind.at(p.x, p.y, p.alt, S.t, S.monsoon);
    var sun = Math.max(0.08, Math.min(1, S.light / S.lightMax + 0.25));
    var fx = SA.save.refitEffects(save);
    var out = SA.physics.step(p, input, dt, { wind: wind, monsoon: S.monsoon, sun: sun, refits: fx, cargoGuard: fx.cargo > 0 });
    S.align = out.align; S.sunFace = out.sunFace;
    SA.audio.windBells(dt, S.align, S.monsoon);
    if (S.align > 0.75) { S.alignHold += dt; if (S.alignHold > 30) SA.save.awardFeat(save, "Bell-Tuned (wind held 30s)"); }
    else S.alignHold = Math.max(0, S.alignHold - dt);
    if (p.battery > 90) SA.save.awardFeat(save, "Sun Drinker (charge 90%)");
    if (p.stalled) { S.banner = "STALL — nose down, regain speed!"; S.bannerT = 0.4; }
    // wind-gates
    var gate = S.gates[S.gatesDone];
    if (gate && Math.hypot(p.x - gate.x, p.y - gate.y, (p.alt - gate.alt) * 1.4) < gate.r + 60) {
      S.gatesDone++; save.gates = Math.max(save.gates, S.sortieIndex * 3 + S.gatesDone);
      S.score += 100 + Math.round(Math.max(0, S.align) * 40);
      SA.audio.gateChime(gate.n); SA.save.store(save);
      S.banner = "WIND-GATE " + gate.n + "/27 THREADED ♪"; S.bannerT = 2.2;
      if (save.gates >= 27) SA.save.awardFeat(save, "All 27 Wind-Gates");
    }
    // landing / divert / crash
    var near = SA.islands.nearest(p.x, p.y), dest = SA.islands.byId(S.sortie.to);
    if (p.alt <= near.island.alt + 105 && near.dist < near.island.r * 0.95 && p.vspeed < 1) {
      var res = SA.physics.landing(p, true);
      if (res.ok && near.island.id === dest.id && S.gatesDone >= 3) { finish(true); return; }
      if (res.ok && S.monsoon > 0.35 && near.island.id !== dest.id && !S.diverted) {
        S.diverted = true; S.light += 25; p.battery = Math.min(100, p.battery + 30);
        p.alt = near.island.alt + 420; p.speed = 36;
        S.banner = "DIVERTED to " + near.island.name + " — lanterns lit, +25s light. Push on!"; S.bannerT = 4;
        SA.save.awardFeat(save, "Diverted and Delivered");
      } else if (res.ok) {
        p.alt = near.island.alt + 420; p.speed = 36; p.battery = Math.min(100, p.battery + 25);
        S.banner = "Touched down at " + near.island.name + (S.gatesDone < 3 ? " — thread the gates first!" : " — wrong island!") + " Battery topped."; S.bannerT = 3.5;
      } else {
        p.alt = near.island.alt + 300; p.speed = 30;
        S.banner = "HARD LANDING — wing/hull/tail damaged, cargo shaken!"; S.bannerT = 3.5; SA.audio.warning();
        if (p.damage.hull >= 100) { finish(false, "The hull gave up over " + near.island.name + "."); return; }
      }
    }
    if (p.alt < 70) { finish(false, "The cloud sea took the kite-plane."); return; }
    if (S.light <= 0) { finish(false, "Dark fell before " + S.toName + " saw the lanterns."); return; }
    S.hint = S.gatesDone < 3 ? "Thread wind-gate " + S.gates[S.gatesDone].n + " · ride the ribbons ♪ · arrows/WASD · mouse trim · C cockpit · M map"
                              : "All gates threaded — land gently on " + S.toName + " runway (slow, level) · C cockpit · M map";
  }

  // ---- render -----------------------------------------------------------
  function render() {
    c.save();
    if (S.view === "chase") { c.translate(W / 2, H / 2); c.rotate(S.plane.bank * 0.16); c.translate(-W / 2, -H / 2); }
    sky();
    var sorted = SA.islands.ISLANDS.map(function (isl, i) { return { isl: isl, i: i, d: Math.hypot(isl.x - S.plane.x, isl.y - S.plane.y) }; })
      .sort(function (a, b) { return b.d - a.d; });
    sorted.forEach(function (e) { islandDraw(e.isl, e.i); });
    S.gates.forEach(function (g, i) { if (i >= S.gatesDone) gateDraw(g, i === S.gatesDone); });
    if (S.gatesDone >= 3) { // destination beacon
      var dest = SA.islands.byId(S.sortie.to), pr = project(dest.x, dest.y, dest.alt + 260);
      if (pr) { c.strokeStyle = "#8fe388"; c.lineWidth = 5; c.beginPath(); c.arc(pr.x, pr.y, 44, 0, Math.PI * 2); c.stroke();
        c.fillStyle = "#d8ffd0"; c.font = "bold 17px Georgia, serif"; c.textAlign = "center";
        c.fillText("▼ LAND: " + dest.name + " ▼", pr.x, pr.y - 56); c.textAlign = "left"; }
    }
    ribbonsDraw(); rainDraw();
    c.restore();
    if (S.view === "chase") planeDraw(); else SA.cockpit.draw(c, S);
    SA.hud.draw(c, S);
    if (S.mode === "title") {
      SA.debrief.title(c, S);
      c.fillStyle = "rgba(8,38,44,0.85)"; c.fillRect(340, 248, 600, 40);
      c.fillStyle = "#ffe9b0"; c.font = "bold 21px Georgia, serif"; c.textAlign = "center";
      c.fillText("Click or press Enter — Sortie 1: Letters for Sawah Langit", 640, 257); c.textAlign = "left";
    }
    if (S.mode === "debrief") {
      SA.debrief.panel(c, S);
      if (S.win && S.showLossStamp) { // logbook keeps yesterday's loss beside today's win
        c.save(); c.translate(822, 402); c.scale(0.5, 0.5);
        SA.debrief.stamp(c, 0, 0, "LOST TO THE DARK", "#ff8a6b", 0.05, 40); c.restore();
        c.fillStyle = "#ffd9c9"; c.font = "italic 14px Georgia, serif"; c.textAlign = "center";
        c.fillText("logbook, sortie 3 — we flew again", 822, 366); c.textAlign = "left";
      }
    }
    if (S.map) mapDraw();
    if (S.paused) {
      c.fillStyle = "rgba(8,30,40,0.7)"; c.fillRect(0, 0, W, H);
      c.fillStyle = "#ffd98a"; c.font = "bold 44px Georgia, serif"; c.textAlign = "center";
      c.fillText("PAUSED — the wind waits", 640, 200);
      c.font = "20px Georgia, serif"; c.fillStyle = "#fff3d6";
      c.fillText("P resume · R retry sortie · C cockpit/chase · M wind map", 640, 256); c.textAlign = "left";
    }
  }

  // ---- staged screenshots (deterministic, real renders of this code) ----
  function stage(name) {
    if (name === "title") {
      startSortie(0, "title"); S.t = 12; S.plane.bank = -0.32; S.plane.speed = 38;
      var g0 = S.gates[0];
      S.plane.x = g0.x - 1500; S.plane.y = g0.y - 950; S.plane.alt = g0.alt + 90;
      S.plane.heading = Math.atan2(g0.y - S.plane.y, g0.x - S.plane.x);
      S.align = 0.82; S.sunFace = 0.74; S.light = 132; S.score = 340;
      S.hint = "SENJA ARUS · chase view · ride the wind ribbons ♪ · letters + medicine, no weapons";
    } else if (name === "cockpit") {
      startSortie(1, "fly"); S.view = "cockpit"; S.t = 30;
      var dest = SA.islands.byId(S.sortie.to);
      S.plane.x = dest.x - 1500; S.plane.y = dest.y - 1050; S.plane.alt = dest.alt + 300;
      S.plane.heading = Math.atan2(dest.y - S.plane.y, dest.x - S.plane.x);
      S.plane.speed = 30; S.plane.bank = 0.18; S.gatesDone = 3; S.align = 0.35; S.sunFace = 0.5; S.light = 84; S.score = 1240;
      S.banner = "FINAL APPROACH — CROSSWIND · runway lanterns ahead";
      S.hint = "Cockpit: altimeter · speed · heading · arus compass ♪ · letter satchel + medicine cradle";
    } else if (name === "monsoon") {
      startSortie(5, "fly"); S.t = 44; S.monsoon = 0.86;
      var g = S.gates[1];
      S.plane.x = g.x - 1750; S.plane.y = g.y - 500; S.plane.alt = g.alt + 170;
      S.plane.heading = Math.atan2(g.y - S.plane.y, g.x - S.plane.x);
      S.plane.bank = 0.42; S.plane.speed = 41; S.gatesDone = 1; S.align = -0.25; S.sunFace = 0.06;
      S.light = 71; S.score = 2180; S.plane.cargoSafe = 88; S.plane.battery = 47;
      S.banner = "MONSOON II — DIVERT OR PUSH?  medicine aboard";
      S.hint = "Rain front closing · divert ring lit · solar charge starved · bells low = fighting wind";
    } else if (name === "debrief") {
      startSortie(8, "debrief"); S.t = 58; S.win = true; S.showLossStamp = true; S.banner = ""; S.monsoon = 0.12;
      S.plane.bank = -0.2; S.plane.alt = 1040; S.plane.speed = 36; S.gatesDone = 3;
      S.align = 0.9; S.sunFace = 0.66; S.light = 47; S.score = 4860; S.plane.cargoSafe = 96; S.plane.battery = 63;
      S.lines = ["The last letters of the day reached Senja Terakhir.",
        "Cargo safe 96% · light left 47s · battery 63% · gates 27/27",
        "Score 4860 · pilot title: Penjaga Senja (Guardian of Dusk)",
        "Feats 19/24 · refits 11/18 · deliveries 9/9 · logbook signed"];
      S.refitChoices = [SA.feats.REFITS[8], SA.feats.REFITS[11], SA.feats.REFITS[16]];
      S.gratitude = 420; S.footer = "Enter: next sortie · 1–3: choose refit · R: fly it again";
      S.hint = "Debrief + logbook · win stamp today, loss stamp kept from sortie 3 — we flew again";
    }
    render();
  }

  // ---- input ------------------------------------------------------------
  addEventListener("keydown", function (e) {
    keys[e.code] = true;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].indexOf(e.code) >= 0) e.preventDefault();
    SA.audio.ensure();
    if (e.code === "KeyC") S.view = S.view === "chase" ? "cockpit" : "chase";
    if (e.code === "KeyP" && S.mode === "fly") S.paused = !S.paused;
    if (e.code === "KeyM") S.map = !S.map;
    if (e.code === "KeyR" && S.mode !== "title") startSortie(S.sortieIndex, "fly");
    if (S.mode === "title" && (e.code === "Enter" || e.code === "Space")) startSortie(save.sortie || 0, "fly");
    else if (S.mode === "debrief") {
      if (["Digit1", "Digit2", "Digit3"].indexOf(e.code) >= 0 && S.refitChoices.length) {
        var r = S.refitChoices[Number(e.code.slice(-1)) - 1];
        if (r && save.gratitude >= r[4]) {
          save.gratitude -= r[4]; save.refits.push(r[0]); S.gratitude = save.gratitude;
          S.refitChoices = []; SA.save.store(save); S.banner = "REFIT FITTED: " + r[1]; S.bannerT = 3;
        }
      } else if (e.code === "Enter") {
        startSortie(S.win ? Math.min(8, S.sortieIndex + 1) : S.sortieIndex, "fly");
      }
    }
  });
  addEventListener("keyup", function (e) { keys[e.code] = false; });
  canvas.addEventListener("mousemove", function (e) {
    var r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) / r.width; mouse.y = (e.clientY - r.top) / r.height;
  });
  canvas.addEventListener("click", function () {
    SA.audio.ensure();
    if (S.mode === "title") startSortie(save.sortie || 0, "fly");
  });

  // ---- boot -------------------------------------------------------------
  if (shot) { stage(shot); }
  else {
    startSortie(save.sortie || 0, "title"); S.t = 8; S.plane.bank = -0.25; S.align = 0.7; S.sunFace = 0.7;
    var last = performance.now();
    (function loop(now) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (S.mode === "title") { S.t += dt; S.plane.bank = Math.sin(S.t * 0.5) * 0.3; }
      update(dt); render();
      requestAnimationFrame(loop);
    })(last);
  }
})();
