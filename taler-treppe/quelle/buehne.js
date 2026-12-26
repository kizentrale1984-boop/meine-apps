/* ---------- Bühne: Treppe, Kamera und Spielfiguren ----------
   STUFEN enthält für jede Stufe die Ecken von Trittfläche und Leuchttafel im Bühnenbild (Anteile von 0 bis 1). */
const Buehne = {
  b: 0, h: 0, fb: 0, fh: 0, cam: { x: 0, y: 0, z: 1 }, figuren: [], ziel: 0, an: 0, blick: null, img: null,
  async thema(id) {
    document.body.dataset.buehne = id; const farbe = getComputedStyle(document.body).getPropertyValue("--boden1").trim(); document.querySelector('meta[name="theme-color"]').content = farbe || "#0A0320";
    this.img = await ladeBild("spiel_" + id); this.id = id; this.male(); Luft.stimmung(id);
  },
  // Punkt auf einer Stufe: u von links nach rechts, v von vorn nach hinten. Stufe 0 ist der Boden davor.
  punkt(stufe, u = .5, v = .45) {
    const t = i => i >= 0 ? STUFEN.stufen[i].tritt : STUFEN.stufen[0].tritt.map((p, k) => [2 * p[0] - STUFEN.stufen[1].tritt[k][0], 2 * p[1] - STUFEN.stufen[1].tritt[k][1]]), halb = stufe % 1 ? (t(Math.floor(stufe) - 1).map((p, k) => { const q = t(Math.ceil(stufe) - 1)[k]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; })) : null, e = halb || t(stufe - 1), m = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    const p = m(m(e[0], e[1], u), m(e[3], e[2], u), v); return { x: p[0] * this.b, y: p[1] * this.h, g: (e[1][0] - e[0][0]) * this.b }; },
  groesse(ms = 0) { // Sichtbar ist nur, was das Fragenbrett frei lässt: fb und fh. FB und FH sind das ganze Fenster.
    const f = $("fenster"), br = $("brett"), da = !br.hidden; this.FB = f.clientWidth; this.FH = f.clientHeight; if (!this.FB || !this.FH) return; this.quer = breit.matches; this.voll = !da; f.classList.toggle("voll", !da);
    this.fb = da && this.quer ? br.offsetLeft : this.FB; this.fh = da && !this.quer ? br.offsetTop + 12 : this.FH; f.style.setProperty("--vh", this.fh + "px");
    const b = this.quer ? Math.max(this.FB * 1.55, 1250, this.FH / .75) : Math.max(1340, this.FB * 2.6, this.FH / .75); if (Math.abs(b - this.b) > 1) { this.b = b; this.h = b * .75; const w = $("welt"); w.style.width = this.b + "px"; w.style.height = this.h + "px"; this.figuren.forEach(p => this.stelle(p)); }
    this.zielZeigen(); this.kamera(this.blick, ms, this.blickZoom || 1); Gloria.platz(); },
  spanne() { if (this.figuren.length < 2) return 0; const s = this.figuren.map(p => p.stufe); return Math.max(...s) - Math.min(...s) + 1; },
  // Bild und leuchtende Stufen auf eine Leinwand malen
  male() {
    const c = $("bild"), i = this.img; if (!i) return; if (c.width !== i.naturalWidth) { c.width = i.naturalWidth; c.height = i.naturalHeight; }
    const x = c.getContext("2d", { alpha: false }), B = c.width, H = c.height; x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; x.drawImage(i, 0, 0);
    const form = p => { x.beginPath(); p.forEach((q, k) => k ? x.lineTo(q[0] * B, q[1] * H) : x.moveTo(q[0] * B, q[1] * H)); x.closePath(); };
    const lauf = (p, a, b) => { const g = x.createLinearGradient(0, p[0][1] * H, 0, p[2][1] * H); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
    for (let n = 1; n <= this.an; n++) { const s = STUFEN.stufen[n - 1], letzte = n === this.an;
      if (letzte) { x.globalCompositeOperation = "color"; x.globalAlpha = 1; x.fillStyle = "#FFB020"; form(s.tritt); x.fill(); form(s.tafel); x.fill(); x.globalCompositeOperation = "screen"; x.globalAlpha = .72; x.fillStyle = "#FFA51F"; form(s.tritt); x.fill(); x.globalAlpha = .55; x.fillStyle = lauf(s.tafel, "rgba(255,154,31,1)", "rgba(255,90,0,0)"); form(s.tafel); x.fill(); }
      else { x.globalCompositeOperation = "screen"; x.globalAlpha = .34; x.fillStyle = "#FF8FC0"; form(s.tritt); x.fill(); x.globalAlpha = .72; x.fillStyle = lauf(s.tafel, "rgba(255,154,61,.78)", "rgba(255,46,126,0)"); form(s.tafel); x.fill(); } }
    x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; },
  leuchte(n) { if (n !== this.an) { this.an = n; this.male(); } },
  zielZeigen(n = this.ziel) { this.ziel = n; const s = $("ziel"); s.setAttribute("viewBox", "0 0 1 1"); s.setAttribute("preserveAspectRatio", "none"); if (!n) { s.innerHTML = ""; return; } const t = STUFEN.stufen[n - 1], f = p => p.map(q => q.join(",")).join(" "); s.innerHTML = `<polygon points="${f(t.tritt)}" fill="#FFE9A8"/><polygon points="${f(t.tafel)}" fill="#FFC43D" opacity=".55"/>`; },
  // Kamera: {stufe} oder "taler"; ms = Dauer der Fahrt. Im Duell zoomt sie heraus, bis alle Figuren zu sehen sind.
  kamera(ziel, ms = 900, zoom = 1, kurve = "cubic-bezier(.3,.7,.2,1)") {
    if (!ziel || !this.b) return; this.blick = ziel; this.blickZoom = zoom; let px, py, ax, ay, z = zoom; const duell = this.figuren.length > 1, sp = this.spanne(), unten = this.quer || this.voll ? this.FH : this.fh + 14;
    if (ziel === "taler") { px = STUFEN.taler[0] * this.b; py = STUFEN.taler[1] * this.h; ax = this.fb * .5; ay = this.fh * .46; }
    else { const p = this.punkt(ziel.stufe); px = p.x; py = p.y; ax = this.fb * (this.voll && !this.quer ? .76 : duell ? .66 : this.quer ? .60 : .67); ay = this.fh * (this.quer ? .72 : .80) - (this.quer ? 0 : 6); if (duell && sp > 1) { if (sp > 3) z *= Math.min(1, this.fb * .56 / (sp * .0409 * this.b)); const r = this.figuren.map(q => q.stufe), m = this.punkt((Math.min(...r) + Math.max(...r)) / 2); px = px * .4 + m.x * .6; py = py * .4 + m.y * .6; ay = this.fh * (this.quer ? .68 : .76); } }
    z = Math.max(z, this.FB * 1.01 / this.b, unten / this.h); const tx = grenze(ax - px * z, this.FB - this.b * z, 0), ty = grenze(ay - py * z, unten - this.h * z, 0), w = $("welt");
    w.style.transition = ms && !ruhig.matches ? `transform ${ms}ms ${kurve}` : "none"; w.style.transform = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) scale(${z.toFixed(4)})`; this.cam = { x: tx, y: ty, z };
    if (ziel.stufe != null) { const p = this.punkt(ziel.stufe); $("fenster").style.setProperty("--mx", (tx + p.x * z) + "px"); $("fenster").style.setProperty("--my", (ty + (p.y - p.g * .8) * z) + "px"); } },
  // Figuren
  setze(liste) { $("figuren").replaceChildren(); this.figuren = liste.map((s, i) => { const e = el("div", "figur"), sch = el("div", "sch"), im = new Image(); im.alt = ""; im.src = bild(s.figur); e.append(sch, im); $("figuren").append(e); return { e, im, sch, stufe: s.stufe, i }; }); this.figuren.forEach(p => this.stelle(p)); },
  ort(p, stufe = p.stufe) { // teilen sich mehrere eine Stufe, rücken sie zusammen
    const da = this.figuren.filter(q => q === p || q.stufe === stufe), n = da.length, k = da.sort((a, b) => a.i - b.i).indexOf(p);
    const plan = [[[.5, .45]], [[.28, .30], [.72, .62]], [[.22, .22], [.76, .30], [.48, .80]], [[.22, .20], [.74, .20], [.26, .80], [.78, .80]], [[.18, .15], [.52, .15], [.84, .15], [.32, .80], [.70, .80]], [[.16, .12], [.50, .12], [.84, .12], [.16, .82], [.50, .82], [.84, .82]]][n - 1][k]; const o = this.punkt(stufe, plan[0], plan[1]); o.v = plan[1]; o.n = n; return o; },
  stelle(p) { if (!this.b) return; const o = this.ort(p), h = o.g * (o.n > 1 ? 1.72 : 1.9); p.e.style.transform = `translate(${o.x.toFixed(1)}px,${o.y.toFixed(1)}px)`; p.e.style.zIndex = 100 - Math.round(o.v * 60); p.im.style.height = h + "px"; p.sch.style.width = h * .66 + "px"; p.sch.style.height = h * .22 + "px"; p.o = o; },
  dran(i) { this.figuren.forEach((p, k) => p.e.classList.toggle("dran", k === i && this.figuren.length > 1)); },
  async huepfe(i, nach, ton = true) { // Stufe für Stufe, hinauf im Bogen, hinunter als Purzelbaum
    const p = this.figuren[i]; if (!p) return; p.e.style.zIndex = 200; const lauf = p.lauf = (p.lauf || 0) + 1;
    while (p.stufe !== nach && p.lauf === lauf && this.figuren[i] === p) { const hoch = nach > p.stufe, von = this.ort(p), alt = p.stufe; p.stufe += hoch ? 1 : -1; const zu = this.ort(p), dx = von.x - zu.x, dy = von.y - zu.y, s = von.g * .95, ms = ruhig.matches ? 1 : hoch ? 460 : 340; p.stufe = alt; p.stufe += hoch ? 1 : -1;
      p.e.style.transform = `translate(${zu.x.toFixed(1)}px,${zu.y.toFixed(1)}px)`; if (ton) hoch ? Ton.fx("hops") : 0;
      const k = hoch ? [{ transform: `translate(calc(-50% + ${dx}px),calc(9% + ${dy}px)) scale(1,1)` }, { transform: `translate(calc(-50% + ${dx}px),calc(9% + ${dy}px)) scale(1.14,.80)`, offset: .18 }, { transform: `translate(calc(-50% + ${dx * .45}px),calc(9% + ${Math.min(dy, 0) * .5 - s}px)) scale(.92,1.12)`, offset: .56 }, { transform: "translate(-50%,9%) scale(1.13,.82)", offset: .86 }, { transform: "translate(-50%,9%) scale(1,1)" }]
        : [{ transform: `translate(calc(-50% + ${dx}px),calc(9% + ${dy}px)) rotate(0)` }, { transform: `translate(calc(-50% + ${dx * .5}px),calc(9% + ${dy * .5 - s * .35}px)) rotate(-26deg)`, offset: .5 }, { transform: "translate(-50%,9%) rotate(0)" }];
      this.leuchteNach(); const a = p.im.animate(k, { duration: ms, easing: "ease-in-out" }); p.sch.animate([{ opacity: .25 }, { opacity: 1 }], { duration: ms }); this.kamera({ stufe: p.stufe }, ms + 200); await a.finished.catch(() => { }); }
    if (p.lauf === lauf) this.figuren.forEach(q => this.stelle(q)); },
  leuchteNach() { if (this.figuren.length < 2 && this.figuren[0]) this.leuchte(this.figuren[0].stufe); },
  // Ort einer Figur auf dem Bildschirm (für fliegende Taler)
  schirm(i) { const p = this.figuren[i], f = $("fenster").getBoundingClientRect(); if (!p || !p.o) return { x: f.left + f.width / 2, y: f.top + f.height / 2 }; return { x: f.left + this.cam.x + p.o.x * this.cam.z, y: f.top + this.cam.y + (p.o.y - p.o.g) * this.cam.z }; },
  blitz(farbe) { $("blitz").style.background = farbe; $("blitz").animate([{ opacity: .55 }, { opacity: 0 }], { duration: 700, easing: "ease-out" }); },
  wackeln() { if (!ruhig.matches) $("spiel").animate([0, -7, 6, -5, 4, -2, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 380 }); }
};

/* ---------- Gloria ----------
   GLORIA enthält je Haltung, wo die Zusatzbilder (Augen zu, Schnabel auf) sitzen: [links, oben, Breite, Höhe] in Prozent. */
const Gloria = {
  p: "frage", uhr: 0, sprecher: 0,
  async start() { for (const h of Object.keys(GLORIA.haltung)) await ladeBild("gloria_" + h); $("gloria").style.setProperty("--gb", GLORIA.verhaeltnis); this.haltung("frage", true); this.blinzeln(); },
  haltung(h, still) {
    if (this.p === h && !still) return; this.p = h; const d = GLORIA.haltung[h]; $("gBasis").src = bild("gloria_" + h);
    for (const [id, t] of [["gZu", "zu"], ["gAuf", "auf"]]) { const e = $(id); e.classList.remove("an"); if (d[t]) { e.src = bild("gloria_" + h + "_" + t); [e.style.left, e.style.top, e.style.width, e.style.height] = d[t].map(v => v + "%"); e.dataset.da = 1; } else { delete e.dataset.da; e.removeAttribute("src"); } }
    if (!still && !ruhig.matches) $("gloria").animate([{ transform: "scale(.95,1.05)" }, { transform: "scale(1.05,.95)", offset: .4 }, { transform: "scale(1)" }], { duration: 300, easing: "ease-out" }); },
  blinzeln() { clearTimeout(this.uhr); this.uhr = setTimeout(() => { const e = $("gZu"), s = $("startZu"); if (e.dataset.da) e.classList.add("an"); s.classList.add("an"); setTimeout(() => { e.classList.remove("an"); s.classList.remove("an"); this.blinzeln(); }, 130); }, 1800 + Math.random() * 3600); },
  sagt(text, h, extra = {}) { // text darf {name}, {A}, {n} enthalten
    if (h) this.haltung(h); const b = $("blase"); clearInterval(this.sprecher); clearTimeout(this.ausblenden); if (!text) { b.classList.add("weg"); return; }
    const t = text.replace(/\{(\w+)\}/g, (_, k) => extra[k] ?? ""); b.getAnimations().forEach(a => a.cancel()); b.textContent = t; b.classList.remove("weg"); b.style.width = ""; this.platz(); const r = document.createRange(); r.selectNodeContents(b); b.style.width = Math.ceil(r.getBoundingClientRect().width) + 28 + "px"; this.platz();
    if (!ruhig.matches) b.animate([{ transform: "scale(.6)", opacity: 0 }, { transform: "scale(1.04)", opacity: 1, offset: .7 }, { transform: "scale(1)" }], { duration: 260 });
    Ton.fx("plapper", Math.round(t.length / 5)); const auf = $("gAuf"), ende = performance.now() + Math.min(2400, t.length * 48); let an = false;
    this.sprecher = setInterval(() => { an = !an && performance.now() < ende; auf.classList.toggle("an", an && !!auf.dataset.da); if (performance.now() >= ende) { clearInterval(this.sprecher); auf.classList.remove("an"); } }, 105);
    if (extra.kurz) this.ausblenden = setTimeout(() => b.classList.add("weg"), extra.kurz); },
  platz() { // Größe und Ort auf der Bühne, die Sprechblase sitzt über dem Hut
    const f = Buehne, g = $("gloria"), mehrere = f.figuren.length > 1; if (!f.FB) return; const q = f.quer, h = q ? Math.min(f.FH * .62, f.fb * .56, 620) * (mehrere && !f.voll ? .9 : 1) : grenze(f.fh * (mehrere ? .84 : f.fh < 250 ? 1 : 1.12), 140, Math.max(f.voll ? 390 : 330, f.FB * .72)), b = h * GLORIA.verhaeltnisZahl;
    const oben = f.fh - h * (q ? .93 : mehrere ? .62 : .74), links = -b * (q ? .15 : mehrere ? .32 : f.voll ? .26 : .215); g.style.width = b + "px"; g.style.height = h + "px"; g.style.left = links + "px"; g.style.top = oben + "px";
    const bl = $("blase"), hutX = links + b * GLORIA.hut[0], hutY = oben + h * GLORIA.hut[1], kopf = Math.max(...["betrag", "runde"].map(k => $(k).offsetHeight)) + 14; const max = q ? 290 : Math.max(232, f.FB * .42), rand = !q && $("hat").firstChild ? 58 : 12; let x = Math.max(8, hutX - 24); bl.style.maxWidth = Math.min(max, f.fb - x - rand) + "px"; const bh = bl.offsetHeight || 60; let y = hutY - bh - 12;
    if (y < kopf) { y = kopf; if (y + bh + 6 > hutY) { x = Math.max(8, hutX + b * .105); bl.style.maxWidth = Math.min(max, f.fb - x - rand) + "px"; } } bl.style.left = x + "px"; bl.style.top = y + "px"; }
};

/* ---------- Luft: Schnee, Glühwürmchen, Sternschnuppen und Glitzer hinter der Schrift ---------- */
const Luft = {
  art: "theater", teile: [], c: null, x: null, lauft: false,
  stimmung(id) { this.art = id; this.teile = []; },
  an(id) { this.c = id ? $(id) : null; if (this.c) { this.x = this.c.getContext("2d"); this.mass(); if (!this.lauft && !ruhig.matches) { this.lauft = true; requestAnimationFrame(t => this.bild(t)); } } },
  mass() { if (!this.c) return; const b = this.c.clientWidth, h = this.c.clientHeight; if (b && (this.c.width !== b || this.c.height !== h)) { this.c.width = b; this.c.height = h; } this.teile = []; },
  bild(t) {
    if (!this.c) { this.lauft = false; return; } requestAnimationFrame(q => this.bild(q)); if (t - (this.letzt || 0) < 32) return; const dt = Math.min(.06, (t - (this.letzt || t)) / 1000); this.letzt = t;
    const x = this.x, b = this.c.width, h = this.c.height; if (!b) return; x.clearRect(0, 0, b, h); const n = { theater: 16, winter: 46, dschungel: 15, weltraum: 14 }[this.art] * Math.min(1.6, b * h / 330000 + .35) | 0, R = Math.random;
    while (this.teile.length < n) this.teile.push({ x: R() * b, y: R() * h, r: R(), p: R() * 7, v: .4 + R() * .9 });
    for (const q of this.teile) { q.p += dt * (1 + q.v);
      if (this.art === "winter") { q.y += dt * (22 + q.r * 34); q.x += Math.sin(q.p) * dt * 16; if (q.y > h + 4) { q.y = -4; q.x = R() * b; } x.globalAlpha = .35 + q.r * .5; x.fillStyle = "#fff"; x.beginPath(); x.arc(q.x, q.y, 1 + q.r * 1.9, 0, 7); x.fill(); }
      else if (this.art === "dschungel") { q.x += Math.cos(q.p * .7) * dt * 14; q.y += Math.sin(q.p * .9) * dt * 12; const a = Math.max(0, Math.sin(q.p * 1.3)); x.globalAlpha = a * .22; x.fillStyle = "#D2FF4A"; x.beginPath(); x.arc(q.x, q.y, 7, 0, 7); x.fill(); x.globalAlpha = a; x.beginPath(); x.arc(q.x, q.y, 1.7, 0, 7); x.fill(); }
      else { if (this.art === "theater") { q.y += dt * (5 + q.r * 9); q.x += Math.sin(q.p * .6) * dt * 6; if (q.y > h) { q.y = 0; q.x = R() * b; } } const a = Math.pow(Math.max(0, Math.sin(q.p * 1.1)), 6), g = (2.2 + q.r * 3.4) * a; x.globalAlpha = a * .9; x.fillStyle = this.art === "theater" ? "#FFE7A8" : "#CFE8FF"; x.beginPath(); x.moveTo(q.x, q.y - g); x.quadraticCurveTo(q.x, q.y, q.x + g, q.y); x.quadraticCurveTo(q.x, q.y, q.x, q.y + g); x.quadraticCurveTo(q.x, q.y, q.x - g, q.y); x.quadraticCurveTo(q.x, q.y, q.x, q.y - g); x.fill(); } }
    if (this.art === "weltraum") { if (!this.s && R() < .006) this.s = { x: R() * b * .7, y: R() * h * .3, t: 0 }; const s = this.s; if (s) { s.t += dt * 1.4; const px = s.x + s.t * 260, py = s.y + s.t * 110, g = x.createLinearGradient(px, py, px - 70, py - 30); g.addColorStop(0, "#fff"); g.addColorStop(1, "transparent"); x.globalAlpha = Math.max(0, 1 - s.t); x.strokeStyle = g; x.lineWidth = 2; x.beginPath(); x.moveTo(px, py); x.lineTo(px - 70, py - 30); x.stroke(); if (s.t > 1) this.s = null; } }
    x.globalAlpha = 1; }
};

/* ---------- Funken: fliegende Taler und Konfetti über allem ---------- */
const Funken = {
  teile: [], lauft: false, muenzen: [],
  async start() { for (let i = 0; i < 5; i++) this.muenzen.push(await ladeBild("muenze" + i)); addEventListener("resize", () => this.mass()); this.mass(); },
  mass() { const c = $("funken"), d = Math.min(2, devicePixelRatio || 1); this.d = d; c.width = innerWidth * d; c.height = innerHeight * d; },
  los() { if (!this.lauft && !ruhig.matches) { this.lauft = true; this.letzt = performance.now(); requestAnimationFrame(t => this.bild(t)); } else if (ruhig.matches) this.teile = []; },
  // Taler springen aus einem Punkt; mit ziel fliegen sie danach dorthin
  spritz(x, y, n, ziel) { for (let i = 0; i < n; i++) { const w = -Math.PI / 2 + (Math.random() - .5) * 2.4, v = 240 + Math.random() * 380; this.teile.push({ a: "m", x, y, vx: Math.cos(w) * v, vy: Math.sin(w) * v, g: 24 + Math.random() * 20, p: Math.random() * 8, vp: 7 + Math.random() * 9, t: -i * .012, ziel, ab: .42 + Math.random() * .3 }); } this.los(); },
  regen(n, dauer = 2.4) { for (let i = 0; i < n; i++) this.teile.push({ a: "m", x: Math.random() * innerWidth, y: -40, vx: (Math.random() - .5) * 60, vy: 120 + Math.random() * 160, g: 24 + Math.random() * 26, p: Math.random() * 8, vp: 5 + Math.random() * 9, t: -Math.random() * dauer }); this.los(); },
  konfetti(n) { const f = ["#FFC43D", "#FF5C9E", "#6FD3FF", "#8BE36B", "#B493FF", "#fff"]; for (let i = 0; i < n; i++) { const l = i % 2; this.teile.push({ a: "k", x: l ? -10 : innerWidth + 10, y: innerHeight * (.35 + Math.random() * .25), vx: (l ? 1 : -1) * (180 + Math.random() * 420), vy: -320 - Math.random() * 420, g: 6 + Math.random() * 7, p: Math.random() * 6, vp: 4 + Math.random() * 10, f: eins(f), t: -Math.random() * .5 }); } this.los(); },
  bild(t) {
    const c = $("funken"), x = c.getContext("2d"), dt = Math.min(.05, (t - this.letzt) / 1000); this.letzt = t; x.setTransform(this.d, 0, 0, this.d, 0, 0); x.clearRect(0, 0, innerWidth, innerHeight); const uebrig = [];
    for (const q of this.teile) { q.t += dt; if (q.t < 0) { uebrig.push(q); continue; } q.p += q.vp * dt;
      if (q.ziel && q.t > q.ab) { const k = Math.min(1, dt * (5 + (q.t - q.ab) * 16)); q.x += (q.ziel.x - q.x) * k; q.y += (q.ziel.y - q.y) * k; if (Math.hypot(q.ziel.x - q.x, q.ziel.y - q.y) < 16) continue; }
      else { q.vy += (q.a === "k" ? 620 : 980) * dt; if (q.a === "k") { q.vx *= 1 - 1.4 * dt; q.vy = Math.min(q.vy, 190); q.x += Math.sin(q.p) * 26 * dt; } q.x += q.vx * dt; q.y += q.vy * dt; }
      if (q.y > innerHeight + 60 || q.t > 9) continue;
      if (q.a === "m") { const i = Math.floor(q.p) % 8, spiegel = i > 4, m = this.muenzen[spiegel ? 8 - i : i], h = q.g, b = h * m.naturalWidth / m.naturalHeight; x.save(); x.translate(q.x, q.y); if (spiegel) x.scale(-1, 1); x.drawImage(m, -b / 2, -h / 2, b, h); x.restore(); }
      else { x.save(); x.translate(q.x, q.y); x.rotate(q.p * .6); x.scale(1, Math.cos(q.p * 1.7)); x.fillStyle = q.f; x.fillRect(-q.g / 2, -q.g * .32, q.g, q.g * .64); x.restore(); }
      uebrig.push(q); }
    this.teile = uebrig; if (uebrig.length) requestAnimationFrame(q => this.bild(q)); else { this.lauft = false; x.clearRect(0, 0, innerWidth, innerHeight); } }
};
