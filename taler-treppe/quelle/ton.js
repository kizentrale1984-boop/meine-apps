/* ---------- Musik und Klänge ----------
   Eigene Komposition. Alle Klänge rechnet der Browser selbst aus, es gibt keine Tondateien.
   Musikarten: "menue" (Varieté-Swing), 0, 1 und 2 (Spannung für die Stufen 1-5, 6-10 und 11-15). */
function klangwerk(ctx) {
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const node = (type, props, to) => { const n = ctx[type](); for (const k in props) { if (n[k] instanceof AudioParam) n[k].value = props[k]; else n[k] = props[k]; } if (to) n.connect(to); return n; };
  // Begrenzer: laute Spitzen werden weich abgerundet statt zu knacken
  const rund = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = (i / 1024 - 1) * 2, a = Math.abs(x); rund[i] = Math.sign(x) * (a < .6 ? a : .6 + .36 * Math.tanh((a - .6) / .36)); }
  const grenzer = node("createWaveShaper", { curve: rund }, ctx.destination), vor = node("createGain", { gain: .5 }, grenzer);
  const comp = node("createDynamicsCompressor", { threshold: -16, ratio: 5, attack: .005, release: .2 }, vor);
  const master = node("createGain", { gain: .85 }, comp);
  const music = node("createGain", { gain: 0 }, master), fx = node("createGain", { gain: .9 }, master);
  // Hall aus abklingendem Rauschen
  const len = Math.floor(ctx.sampleRate * 1.9), ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
  const hall = node("createConvolver", { buffer: ir }), hallM = node("createGain", { gain: .5 }, music), hallF = node("createGain", { gain: .5 }, fx);
  const hall2 = node("createConvolver", { buffer: ir }, hallF); hall.connect(hallM);
  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  // Applaus: viele kurze Klatscher in einem Puffer
  let klatschen = null;
  function applausPuffer() {
    if (klatschen) return klatschen; const sr = ctx.sampleRate, n = Math.floor(sr * 2.6); klatschen = ctx.createBuffer(2, n, sr);
    for (let c = 0; c < 2; c++) { const d = klatschen.getChannelData(c);
      for (let k = 0; k < 420; k++) { const p = Math.floor(Math.random() * (n - 900)), a = .10 + Math.random() * .22, w = .82 + Math.random() * .12, z = 90 + Math.random() * 160; let y1 = 0, y2 = 0, f = 2 * Math.cos(2 * Math.PI * (900 + Math.random() * 1500) / sr) * w;
        for (let i = 0; i < 800; i++) { const x = (Math.random() * 2 - 1) * Math.exp(-i / z), y = x + f * y1 - w * w * y2; y2 = y1; y1 = y; d[p + i] += y * a * .34; } } }
    return klatschen; }

  function env(t, peak, att, dur, to) { const g = node("createGain", { gain: 0 }, to); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + att); g.gain.exponentialRampToValueAtTime(.0004, t + dur); return g; }
  function osc(type, f, t, dur, to, det) { const o = node("createOscillator", { type }, to); o.frequency.setValueAtTime(f, t); if (det) o.detune.value = det; o.start(t); o.stop(t + dur + .02); return o; }
  function hiss(t, dur, to) { const s = node("createBufferSource", { buffer: noise, loop: true }, to); s.start(t, Math.random()); s.stop(t + dur + .02); return s; }

  function pad(t, dur, notes, vol, bright) {
    const f = node("createBiquadFilter", { type: "lowpass", Q: .8 }); f.frequency.setValueAtTime(bright * .6, t); f.frequency.linearRampToValueAtTime(bright, t + dur * .6);
    const g = node("createGain", { gain: 0 }); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * .35); g.gain.setValueAtTime(vol, t + dur * .8); g.gain.linearRampToValueAtTime(0, t + dur * 1.15);
    f.connect(g); g.connect(music); g.connect(hall);
    notes.forEach(m => { osc("sawtooth", hz(m), t, dur * 1.15, f, -7); osc("sawtooth", hz(m), t, dur * 1.15, f, 7); });
  }
  function bass(t, m, dur, vol) { const f = node("createBiquadFilter", { type: "lowpass", frequency: 760 }, env(t, vol, .012, dur, music)); osc("triangle", hz(m), t, dur, f); osc("sawtooth", hz(m), t, dur, node("createGain", { gain: .4 }, f)); }
  function wood(t, m, vol, out, wet) { const g = env(t, vol, .004, .55, out); g.connect(wet); osc("sine", hz(m), t, .55, g); const h = env(t, vol * .35, .002, .09, out); osc("sine", hz(m) * 3.98, t, .1, h); }
  function tick(t, vol, out, hoch) { const f = node("createBiquadFilter", { type: "highpass", frequency: hoch || 6500 }, env(t, vol, .001, .045, out)); hiss(t, .05, f); }
  function drum(t, vol, out) { const o = osc("sine", 120, t, .34, env(t, vol, .004, .32, out)); o.frequency.exponentialRampToValueAtTime(46, t + .11); }
  function bell(t, m, vol, dur, out) { const g = env(t, vol, .004, dur, out || fx); g.connect(out ? hall : hall2); osc("sine", hz(m), t, dur, g); osc("triangle", hz(m) * 2, t, dur, node("createGain", { gain: .25 }, g)); osc("sine", hz(m) * 3.01, t, dur, node("createGain", { gain: .12 }, g)); }
  function brass(t, notes, vol, dur, cut, out) { const g = env(t, vol, .03, dur, out || fx); g.connect(out ? hall : hall2); const f = node("createBiquadFilter", { type: "lowpass" }, g); f.frequency.setValueAtTime(cut * .4, t); f.frequency.linearRampToValueAtTime(cut, t + .12); notes.forEach(m => { osc("sawtooth", hz(m), t, dur, f, -6); osc("sawtooth", hz(m), t, dur, f, 6); }); }
  function klimper(t, vol) { const g = env(t, vol, .001, .22, fx); g.connect(hall2); const f = 3300 + Math.random() * 1500; [1, 1.52, 2.13].forEach((k, i) => osc("sine", f * k, t, .22, node("createGain", { gain: [1, .6, .35][i] }, g))); }

  // Spannungsmusik: acht Takte in d-Moll, [Basston, Akkord]
  const BARS = [[38, [53, 57, 64]], [41, [53, 57, 60]], [34, [53, 58, 62]], [43, [55, 58, 64]], [38, [53, 57, 62]], [39, [55, 58, 62]], [43, [55, 58, 62]], [33, [52, 55, 61]]];
  const ARP = [0, 2, 1, 3, 2, 4, 1, 3], BPM = [84, 98, 112], UP = [0, 2, 3];
  const BASS = [[0, 6, 12], [0, 3, 6, 9, 12], [0, 2, 4, 6, 8, 10, 12, 14]], WOOD = [[2, 4, 10, 14], [0, 2, 6, 8, 10, 14], [0, 2, 3, 6, 8, 10, 11, 14]];
  // Varieté-Swing in F-Dur: gehender Bass, Akkorde auf dem Off, kleine Glockenmelodie
  const SWING = [[41, [57, 60, 62, 67], [41, 45, 48, 50]], [38, [54, 60, 64, 66], [38, 42, 45, 48]], [43, [58, 62, 65, 69], [43, 46, 50, 52]], [36, [58, 62, 64, 67], [48, 46, 45, 43]], [41, [57, 60, 62, 67], [41, 45, 48, 51]], [46, [58, 62, 65, 69], [46, 50, 49, 48]], [43, [58, 62, 65, 69], [43, 45, 46, 47]], [36, [58, 60, 64, 69], [48, 43, 40, 36]]];
  const MELO = [[0, 2, 3, null, 2, null, 1, 2], [3, null, 2, 1, null, 0, 1, null], [1, 2, null, 3, null, 2, 3, null], [3, 2, 1, null, 0, null, null, null], [0, null, 2, 3, null, 3, 2, null], [1, 2, 3, null, 2, 1, null, 2], [3, null, 3, 2, 1, null, 2, null], [0, null, null, 2, null, null, null, null]];
  const stepLen = art => art === "menue" ? 60 / 126 / 3 : 60 / BPM[art] / 4;
  function step(t, n, art) {
    if (art === "menue") { // Triolenraster: 12 Schritte je Takt
      const s = n % 12, bar = Math.floor(n / 12) % 8, [, ch, lauf] = SWING[bar], sl = stepLen(art), beat = s / 3;
      if (s % 3 === 0) { bass(t, lauf[beat], sl * 2.7, .22); wood(t, lauf[beat] + 12, .05, music, hall); tick(t, beat % 2 ? .10 : .05, music, 7000); }
      if (s % 3 === 2 && beat > 1) tick(t, .05, music, 8000);
      if (s === 5 || s === 11) brass(t, ch, .062, .17, 2100, music);
      const i = s % 3 === 0 ? beat * 2 : s % 3 === 2 ? Math.floor(beat) * 2 + 1 : -1; if (i >= 0) { const k = MELO[bar][i]; if (k != null) bell(t, ch[k] + 12, .12, .8, music); }
      return; }
    const s = n % 16, bar = Math.floor(n / 16) % 8, sl = stepLen(art), up = UP[art], [root, ch] = BARS[bar];
    if (s === 0) pad(t, sl * 16, ch.map(m => m + up), .065, [700, 1000, 1500][art]);
    if (BASS[art].includes(s)) bass(t, root + up + (art === 2 && s % 8 === 6 ? 12 : 0), sl * (art === 2 ? 1.8 : 4), s === 0 ? .36 : .25);
    if (WOOD[art].includes(s)) { const k = ARP[(s / 2 + bar * 3 | 0) % 8], m = ch[k % 3] + (k > 2 ? 12 : 0) + 12 + up; wood(t, m, .21 + .02 * art, music, hall); }
    if (art > 0 && s % 4 === (art === 1 ? 0 : 2)) tick(t, .07, music);
    if (art === 2 && (s === 0 || s === 3)) drum(t, s ? .3 : .5, music);
    if (art === 1 && s === 0) drum(t, .32, music);
  }
  const sfx = {
    knopf(t) { wood(t, 79, .14, fx, hall2); },
    pick(t) { wood(t, 76, .22, fx, hall2); },
    lock(t, dur) { // Trommelwirbel und ansteigender Ton bis zur Auflösung
      drum(t, .9, fx); brass(t, [38, 45], .12, .9, 600);
      const g = node("createGain", { gain: 0 }, fx); g.gain.setValueAtTime(.02, t); g.gain.linearRampToValueAtTime(.16, t + dur); g.gain.linearRampToValueAtTime(0, t + dur + .06); g.connect(hall2);
      const o = osc("sawtooth", hz(38), t, dur + .05, node("createBiquadFilter", { type: "lowpass", frequency: 520 }, g)); o.frequency.linearRampToValueAtTime(hz(43), t + dur);
      for (let x = .25; x < dur; x += .075) drum(t + x, .07 + .2 * x / dur, fx);
      for (let x = .12; x < dur; x += .047) hiss(t + x, .05, node("createBiquadFilter", { type: "bandpass", frequency: 1700, Q: .8 }, env(t + x, (.16 + .5 * Math.pow(x / dur, 1.6)) * (.8 + Math.random() * .3), .003, .055, fx))); // Wirbel auf der kleinen Trommel
    },
    right(t) { [62, 66, 69, 74].forEach((m, i) => bell(t + i * .085, m + 12, .2, 1.1)); brass(t + .3, [50, 57, 62, 66], .1, 1.2, 2200); sfx.applaus(t + .35, 1.5); },
    safe(t) { [62, 66, 69, 74, 78, 81].forEach((m, i) => bell(t + i * .09, m + 7, .2, 1.6)); brass(t + .1, [45, 52, 57, 61], .11, .6, 2000); brass(t + .62, [50, 57, 62, 66], .15, 2, 2800); drum(t + .62, .8, fx); sfx.applaus(t + .6, 2.4); },
    wrong(t) { brass(t, [49, 50, 56], .15, .55, 900); brass(t + .42, [43, 44, 50], .17, 1.7, 700); drum(t + .42, .9, fx); },
    timeup(t) { [0, .2, .4].forEach(x => brass(t + x, [57, 58], .13, .16, 1600)); sfx.wrong(t + .65); },
    clock(t, urgent) { tick(t, .25, fx); wood(t, urgent ? 84 : 79, urgent ? .2 : .12, fx, hall2); },
    half(t) { [81, 74, 69, 62].forEach((m, i) => wood(t + i * .07, m, .24, fx, hall2)); },
    crowd(t) { const g = node("createGain", { gain: 0 }, fx); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .35); g.gain.linearRampToValueAtTime(0, t + 1.3); hiss(t, 1.35, node("createBiquadFilter", { type: "bandpass", frequency: 900, Q: .7 }, g)); bell(t + .85, 74, .18, 1); },
    ring(t) { [0, .09, .18, .27, .6, .69, .78, .87].forEach((x, i) => bell(t + x, i % 2 ? 85 : 81, .2, .16)); },
    quit(t) { [[50, 57, 65], [46, 58, 62], [50, 57, 66]].forEach((c, i) => brass(t + i * .42, c, .12, i === 2 ? 2 : .6, 1700)); bell(t + .84, 78, .16, 2); sfx.applaus(t + .9, 1.6); },
    million(t) { [[50, 57, 62, 66], [55, 59, 62, 67], [57, 61, 64, 69], [50, 57, 62, 66, 74]].forEach((c, i) => { const x = t + [0, .45, .9, 1.5][i]; brass(x, c, .17, i === 3 ? 3.4 : .6, 3200); drum(x, 1, fx); });
      for (let i = 0; i < 20; i++) bell(t + 1.5 + i * .12, [74, 78, 81, 86, 90][i % 5], .11, 1); sfx.applaus(t + 1.4, 2.6); sfx.applaus(t + 3.6, 2.6); },
    applaus(t, dur) { const d = Math.min(dur || 1.6, 2.55), g = node("createGain", { gain: 0 }, fx); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.6, t + .16); g.gain.setValueAtTime(.6, t + d * .45); g.gain.linearRampToValueAtTime(0, t + d); const s = node("createBufferSource", { buffer: applausPuffer() }, g); s.start(t, 0, d); },
    hops(t) { const o = osc("sine", 250, t, .14, env(t, .2, .005, .15, fx)); o.frequency.exponentialRampToValueAtTime(560, t + .12); wood(t + .30, 69, .26, fx, hall2); },
    sturz(t) { const o = osc("sine", 980, t, .5, env(t, .16, .01, .52, fx)); o.frequency.exponentialRampToValueAtTime(220, t + .48); drum(t + .5, .8, fx); },
    muenzen(t, n) { for (let i = 0; i < (n || 9); i++) klimper(t + i * .055 + Math.random() * .05, .065 + Math.random() * .05); },
    karte(t) { const g = env(t, .75, .05, .22, fx), f = node("createBiquadFilter", { type: "bandpass", Q: 1.2 }, g); f.frequency.setValueAtTime(700, t); f.frequency.exponentialRampToValueAtTime(3200, t + .18); hiss(t, .24, f); },
    zauber(t) { [74, 78, 81, 86, 90, 93].forEach((m, i) => bell(t + i * .06, m, .12, .9)); },
    tusch(t) { brass(t, [53, 57, 60, 65], .14, .22, 2600); brass(t + .24, [53, 57, 60, 65], .14, .22, 2600); brass(t + .48, [58, 62, 65, 70], .16, 1.4, 3000); drum(t, .8, fx); drum(t + .48, .9, fx); for (let x = 0; x < .48; x += .06) tick(t + x, .08, fx, 4000); },
    plapper(t, n) { // Gloria "spricht": kurze, zufällige Pieptöne
      for (let i = 0; i < Math.min(n || 8, 16); i++) { const x = t + i * .078, f = 560 + Math.random() * 520, g = env(x, .115, .008, .066, fx), o = osc("triangle", f, x, .07, g); o.frequency.linearRampToValueAtTime(f * (.8 + Math.random() * .5), x + .06); osc("square", f * 1.5, x, .07, node("createGain", { gain: .16 }, g)); } },
    keckern(t) { // das typische Schackern einer Elster
      for (let i = 0; i < 7; i++) { const x = t + i * .082, g = env(x, .55, .006, .062, fx), f = node("createBiquadFilter", { type: "bandpass", frequency: 2100 + (i % 2) * 380, Q: 2.4 }, g); hiss(x, .07, f); osc("sawtooth", 330 + (i % 2) * 40, x, .07, node("createGain", { gain: .5 }, f)); } }
  };
  return { ctx, master, music, step, stepLen, sfx };
}
const Ton = {
  a: null, art: null, n: 0, next: 0, leise: false,
  auf() { // Browser erlauben Ton erst nach einem Fingertipp
    if (!mem.ton) return; try { if (!this.a) { this.a = klangwerk(new (window.AudioContext || window.webkitAudioContext)()); setInterval(() => this.pump(), 60); const art = this.art; this.art = undefined; this.musik(art); }
      if (this.a.ctx.state !== "running" && !document.hidden) this.wach = this.a.ctx.resume(); } catch (e) { this.a = null; } },
  pump() { const a = this.a; if (!a || this.art === null || !mem.ton || !mem.musik || a.ctx.state !== "running") return; const now = a.ctx.currentTime;
    if (this.next < now) this.next = now + .05;
    while (this.next < now + .24) { a.step(this.next, this.n++, this.art); this.next += a.stepLen(this.art); } },
  pegel() { return !mem.musik || this.art === null ? 0 : (this.art === "menue" ? .62 : .8) * (this.leise ? .28 : 1); },
  musik(art) { const a = this.a; if (art === this.art && a) return; this.art = art; this.n = 0; if (!a) return; const t = a.ctx.currentTime; this.next = t + .12;
    a.music.gain.cancelScheduledValues(t); a.music.gain.setTargetAtTime(this.pegel(), t, art === null ? .09 : .14); },
  still() { this.musik(null); },
  daempfen(an) { this.leise = an; const a = this.a; if (a) a.music.gain.setTargetAtTime(this.pegel(), a.ctx.currentTime, .15); },
  fx(name, x) { const a = this.a; if (!a || !mem.ton) return; const los = () => a.sfx[name](a.ctx.currentTime + .02, x), seit = performance.now(); // gleich nach dem ersten Antippen wacht der Ton erst auf
    if (a.ctx.state === "running") los(); else if (this.wach) this.wach.then(() => { if (performance.now() - seit < 700) los(); }, () => { }); },
  stelle() { this.auf(); const a = this.a; if (!a) return; const t = a.ctx.currentTime; a.master.gain.setTargetAtTime(mem.ton ? .85 : 0, t, .04); a.music.gain.setTargetAtTime(this.pegel(), t, .1); }
};
document.addEventListener("visibilitychange", () => { const a = Ton.a; if (!a) return; if (document.hidden) a.ctx.suspend(); else if (mem.ton) a.ctx.resume(); });
