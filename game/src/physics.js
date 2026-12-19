// SENJA ARUS — physics.js
// Solar kite-plane flight model: lift from the long wing, stall and spin,
// per-surface damage (wing / hull / tail), cargo weight, battery and sun.
// No weapons. Speed is not the point; arriving before dark is.
window.SA = window.SA || {};
SA.physics = (function () {
  function newPlane() {
    return { x: 0, y: 0, alt: 900, heading: 0.6, speed: 34, vspeed: 0, bank: 0, pitch: 0,
             throttle: 0.55, battery: 82, trimRoll: 0, trimPitch: 0, stalled: false, spin: 0,
             damage: { wing: 0, hull: 0, tail: 0 }, cargoKg: 6, cargoSafe: 100 };
  }
  // One fixed step. input: {pitch, roll, throttleDelta} in -1..1.
  // env: {wind, monsoon 0..1, sun 0..1, refits:{lift,battery,solar,agility,hull}}
  function step(p, input, dt, env) {
    var liftBonus = 1 + (env.refits.lift || 0);
    var agility = 1 + (env.refits.agility || 0);
    p.throttle = Math.max(0, Math.min(1, p.throttle + (input.throttleDelta || 0) * dt * 0.7));
    var bankTarget = ((input.roll || 0) + p.trimRoll) * 0.85;
    p.bank += (bankTarget - p.bank) * Math.min(1, dt * 3.2 * agility);
    p.pitch += (((input.pitch || 0) + p.trimPitch) * 0.5 - p.pitch) * Math.min(1, dt * 2.6);
    var turnRate = Math.tan(p.bank) * 9.81 / Math.max(14, p.speed) * (1 - p.damage.tail / 220);
    p.heading += turnRate * dt + p.spin * dt;
    // Energy: throttle + sun-facing wing vs drag, cargo, monsoon, fighting wind.
    var align = SA.wind.alignment(p.heading, env.wind);
    var motor = p.throttle * 26 * (p.battery > 0 ? 1 : 0.12);
    var drag = 0.009 * p.speed * p.speed + p.cargoKg * 0.09 + env.monsoon * 2.2 - align * 1.6;
    p.speed += (motor - drag - Math.sin(p.pitch) * 7) * dt;
    p.speed = Math.max(6, Math.min(72, p.speed));
    var stallSpeed = 17 + p.cargoKg * 0.35 - (liftBonus - 1) * 30 + p.damage.wing * 0.05;
    p.stalled = p.speed < stallSpeed;
    if (p.stalled) { p.spin = Math.max(-1.4, Math.min(1.4, p.bank * 2.2)); }
    else p.spin *= Math.max(0, 1 - dt * 2.5);
    var lift = (p.speed - stallSpeed) * 0.16 * liftBonus * Math.cos(p.bank) * (1 - p.damage.wing / 260);
    p.vspeed = Math.sin(p.pitch) * p.speed * 0.34 + lift - 3.4 + env.wind.lift - (p.stalled ? 7 : 0);
    p.alt += p.vspeed * dt;
    p.x += (Math.cos(p.heading) * p.speed + env.wind.vx * 0.55) * dt;
    p.y += (Math.sin(p.heading) * p.speed + env.wind.vy * 0.55) * dt;
    // Battery: solar skin charges facing the low sun, monsoon shadow starves it.
    var sunFace = Math.max(0, Math.cos(p.heading - 4.2)) * env.sun * (1 - env.monsoon * 0.65);
    var charge = sunFace * 3.4 * (1 + (env.refits.solar || 0)) * (p.alt > 700 ? 1.35 : 0.8);
    var drain = 0.22 + p.throttle * 0.72 + Math.max(0, -align) * 0.45 - Math.max(0, align) * 0.3 + env.monsoon * 0.35;
    p.battery = Math.max(0, Math.min(100 + (env.refits.battery || 0), p.battery + (charge - drain) * dt));
    // Rough air shakes the cargo; a padded cradle (refit) forgives it.
    if (env.monsoon > 0.55 || p.stalled) p.cargoSafe = Math.max(0, p.cargoSafe - dt * (env.cargoGuard ? 0.1 : 0.3));
    return { align: align, stallSpeed: stallSpeed, sunFace: sunFace };
  }
  // Landing judgement: gentle on a runway = delivered; hard = surfaces pay.
  function landing(p, onRunway) {
    var sink = -p.vspeed;
    if (onRunway && sink < 3.2 && p.speed < 46) return { ok: true, soft: sink < 1.6, sink: sink };
    var hurt = Math.max(0, sink - 2) * 6 + Math.max(0, p.speed - 40);
    p.damage.wing = Math.min(100, p.damage.wing + hurt * 0.5);
    p.damage.hull = Math.min(100, p.damage.hull + hurt * 0.8);
    p.damage.tail = Math.min(100, p.damage.tail + hurt * 0.35);
    p.cargoSafe = Math.max(0, p.cargoSafe - hurt * 1.4);
    return { ok: false, soft: false, sink: sink, hurt: hurt };
  }
  return { newPlane: newPlane, step: step, landing: landing };
})();
