/* ---------- Spiel ----------
   g ist das laufende Spiel. modus "team": alle gegen Gloria, modus "duell": jeder gegen jeden. */
let g = null, seite = "start", installieren = null, karteFertig = null;
const breit = matchMedia("(min-aspect-ratio:1/1)");
const ich = () => g.spieler[g.dran], team = () => g.modus === "team", offen = () => document.querySelector("dialog[open]");
const spruch = (art, haltung, extra) => Gloria.sagt(eins(SPRUECHE[art]), haltung, extra);
const laune = m => { document.body.dataset.laune = m || ""; };
const schlussrunde = () => !team() && g.runde === g.runden;

function zeige(id) {
  seite = id; for (const s of ["start", "wahl", "spiel", "schatz"]) $(s).hidden = s !== id;
  Luft.an({ start: "luftStart", spiel: "luftSpiel" }[id]); if (id !== "spiel") { laune(); Stimme.still(); wach(false); Ton.musik("menue"); }
  if (id !== "start" && !(history.state && history.state.taler)) try { history.pushState({ taler: 1 }, ""); } catch (e) { }
}
// Bildschirm während des Spiels nicht abdunkeln
let wachhalter = null;
async function wach(an) { try { if (an && !wachhalter && navigator.wakeLock) { wachhalter = await navigator.wakeLock.request("screen"); wachhalter.addEventListener("release", () => { wachhalter = null; }); } else if (!an && wachhalter) { wachhalter.release(); wachhalter = null; } } catch (e) { wachhalter = null; } }

/* ---------- Startseite ---------- */
async function startseite() {
  g = null; const id = mem.buehne; zeige("start"); $("schatzKlein").textContent = zahl(mem.schatz);
  const f = $("btnFortsetzen"), s = mem.spiel; f.hidden = !s; if (s) f.textContent = s.modus === "team" ? `Weiter bei Frage ${s.spieler[0].stufe + 1}` : `Weiter in Runde ${s.runde}`;
  if (breit.matches) $("startquer").style.backgroundImage = `url(${bild("spiel_" + id)})`; else { $("startA").src = bild("start_" + id); $("startZu").src = bild("start_" + id + "_zu"); }
  if (Buehne.id !== id) await Buehne.thema(id);
}

/* ---------- Spielerwahl ---------- */
function spielerwahl() {
  zeige("wahl"); const ul = $("spielerliste"); ul.replaceChildren(...mem.spieler.map((p, i) => {
    const li = el("li"), fig = el("button", "fig"), im = new Image(), n = el("input"), weg = el("button", "weg"), h = el("button", "haken", "Leichtere Fragen");
    im.src = bild(p.figur); im.alt = FIGUREN[p.figur]; fig.setAttribute("aria-label", "Figur wechseln"); fig.append(im);
    fig.onclick = () => { const alle = Object.keys(FIGUREN), belegt = mem.spieler.map(q => q.figur); let k = alle.indexOf(p.figur); do k = (k + 1) % alle.length; while (belegt.includes(alle[k]) && alle[k] !== p.figur); if (alle[k] === p.figur) return; p.figur = alle[k]; Ton.fx("hops"); merken(); im.src = bild(p.figur); im.alt = FIGUREN[p.figur]; im.animate([{ transform: "translateY(0) scale(1.1,.85)" }, { transform: "translateY(-14px) scale(.95,1.1)" }, { transform: "none" }], 320); };
    n.value = p.name; n.placeholder = `Spieler ${i + 1}`; n.maxLength = 12; n.autocomplete = "off"; n.setAttribute("aria-label", `Name von Spieler ${i + 1}`); n.oninput = () => { p.name = n.value.trim(); merken(); }; n.onkeydown = e => { if (e.key === "Enter") n.blur(); };
    weg.innerHTML = '<svg width="18" height="18" viewBox="0 0 18 18" stroke="#CDB9FF" stroke-width="2.6" stroke-linecap="round"><path d="M4 4l10 10M14 4L4 14"/></svg>'; weg.hidden = mem.spieler.length < 3; weg.setAttribute("aria-label", "Spieler entfernen"); weg.onclick = () => { mem.spieler.splice(i, 1); merken(); Ton.fx("knopf"); spielerwahl(); };
    h.setAttribute("aria-pressed", p.leicht); h.onclick = () => { p.leicht = !p.leicht; h.setAttribute("aria-pressed", p.leicht); Ton.fx("knopf"); merken(); };
    li.append(fig, n, weg, h); return li; }));
  $("btnDazu").hidden = mem.spieler.length >= 6;
  $("laenge").replaceChildren(...LAENGEN.map(([r, t]) => { const b = el("button"); b.append(el("b", "", t), `${r} Runden`); b.setAttribute("aria-pressed", mem.runden === r); b.onclick = () => { mem.runden = r; merken(); Ton.fx("knopf"); spielerwahl(); }; return b; }));
}

/* ---------- Spielstart ---------- */
const neuerSpieler = (name, figur, leicht) => ({ name, figur, leicht, stufe: 0, richtig: 0, joker: { half: true, crowd: true, phone: true }, frei: 2, tausch: 0, schutz: false, sprung: false, gezogen: [] });
function neuesSpiel(modus) {
  const s = modus === "team" ? [neuerSpieler("", eins(Object.keys(FIGUREN)), false)] : mem.spieler.map((p, i) => neuerSpieler(p.name || `Spieler ${i + 1}`, p.figur, p.leicht));
  g = { modus, runden: modus === "team" ? 15 : mem.runden, runde: 1, dran: 0, spieler: s, extra: { zeit: 0, wahl: 0, doppelt: false }, themen: { w: 0, b: 0, t: 0 }, benutzt: [], frage: null, phase: "start" };
  if (modus === "duell") g.themen = null; mem.spiel = null; merken(); aufbauen(); auftakt();
}
function aufbauen() {
  document.body.classList.toggle("duell", !team()); document.body.classList.toggle("sechs", g.spieler.length > 4); zeige("spiel"); wach(true); laune();
  $("endefeld").hidden = true; $("fragefeld").hidden = false; Buehne.an = team() ? g.spieler[0].stufe : 0; Buehne.setze(g.spieler); Buehne.male(); Buehne.zielZeigen(0); kopf();
}
async function auftakt() { // Kamerafahrt vom großen Taler hinunter zur ersten Stufe
  const mein = g; g.phase = "auftakt"; $("brett").hidden = true; $("gloria").style.opacity = 0; Gloria.sagt(""); Ton.still(); Buehne.groesse(); Buehne.kamera("taler", 0, 1.22); Ton.fx("tusch");
  await warte(ruhig.matches ? 50 : 650); if (g !== mein) return; if (g.phase === "auftakt") { Buehne.kamera({ stufe: 0 }, ruhig.matches ? 0 : 2500, 1, "cubic-bezier(.45,.05,.25,1)"); await kurz(1900); } if (g !== mein) return;
  $("gloria").style.opacity = 1; spruch(team() ? "startTeam" : "startDuell", "jubel"); await kurz(2300); if (g !== mein) return; naechste();
}
let ueberspringen = null; const kurz = ms => new Promise(r => { const t = setTimeout(fertig, ruhig.matches ? Math.min(ms, 400) : ms); function fertig() { clearTimeout(t); ueberspringen = null; r(); } ueberspringen = fertig; });

/* ---------- Kopfzeile, Spielerleiste, aktive Karten ---------- */
function kopf() {
  const p = ich(); if (team()) { const s = sichereStufe(p.stufe), b = $("betrag"), l = Math.min(15, p.stufe + 1); b.replaceChildren(el("small", "", `Frage ${l} von 15`), el("b", "goldschrift", `${zahl(PREISE[l - 1])} Taler`)); if (s) b.append(el("small", "", `Sicher: ${zahl(wert(s))}`)); $("runde").replaceChildren(); }
  else { const vorn = Math.max(...g.spieler.map(q => q.stufe)); $("runde").replaceChildren(...g.spieler.map((q, i) => { const d = el("div", "p" + (i === g.dran && g.phase !== "ende" ? " dran" : "") + (vorn && q.stufe === vorn ? " vorn" : "")), im = new Image(); im.alt = ""; im.src = bild(q.figur); d.append(im, el("b", "", q.name), el("i", "", zahl(wert(q.stufe)))); return d; })); }
  const h = []; const dazu = (b, t, n) => { const s = el("span"), im = new Image(); im.alt = ""; im.src = bild(b); s.append(im, el("b", "", t)); if (n) s.append(el("i", "", n)); h.push(s); };
  if (g.phase !== "ende") { if (p.schutz) dazu("herz", "Zweite Chance"); if (p.sprung) dazu("sprung", "Doppelsprung"); if (g.extra.zeit) dazu("uhr", "15 Sekunden mehr"); if (g.extra.wahl) dazu("wahl", "Thema wählen", g.extra.wahl); if (g.extra.doppelt) dazu("doppelt", "Doppelte Beute"); } $("hat").replaceChildren(...h);
}
function knoepfe() {
  const p = ich(), an = g.phase === "pick", frei = team() || p.frei > 0; for (const [id, k] of [["jHalf", "half"], ["jCrowd", "crowd"], ["jPhone", "phone"]]) $(id).disabled = !an || !frei || !p.joker[k] || (k === "half" && g.opts.filter(o => !o.raus).length < 3); const t = $("jTausch"); t.hidden = !p.tausch; t.disabled = !an; $("dock").classList.toggle("vier", !!p.tausch);
  const b = $("btnLock"); b.disabled = !an || g.sel < 0; b.textContent = g.phase === "warten" ? "Mal sehen …" : g.sel < 0 ? "Antwort wählen" : `${"ABCD"[g.sel]} einloggen`;
}

/* ---------- Fragen ziehen ----------
   Erst neue Fragen dieser Stufe, dann neue aus den Nachbarstufen. Ist alles bekannt, kommen die, die am längsten her sind. */
function ziehe(stufe, thema) {
  const jetzt = new Set(g.benutzt), nah = [0, 1, -1, 2, -2, 3, 4].map(d => stufe + d).filter(m => m > 0 && m < 16), schon = m => mem.gesehen[m] || [];
  const alle = m => ["w", "b", "t"].filter(t => !thema || t === thema).flatMap(t => FRAGEN[m - 1][t].map((_, i) => t + i)).filter(k => !jetzt.has(m + k)), neue = m => alle(m).filter(k => !schon(m).includes(k));
  let n = nah.find(m => neue(m).length), topf = n ? neue(n) : [];
  if (!n) { n = nah.find(m => alle(m).length); if (!n) { jetzt.clear(); g.benutzt = []; n = stufe; } topf = alle(n).sort((a, b) => schon(n).indexOf(a) - schon(n).indexOf(b)); topf = topf.slice(0, Math.max(5, topf.length >> 1)); }
  if (!thema && g.themen) { const min = Math.min(...topf.map(k => g.themen[k[0]])); topf = topf.filter(k => g.themen[k[0]] === min); }
  const k = eins(topf); mem.gesehen[n] = schon(n).filter(x => x !== k).concat(k); g.benutzt.push(n + k); if (g.themen) g.themen[k[0]]++; return { stufe: n, t: k[0], i: +k.slice(1) };
}
const frageStufe = p => { const n = Math.min(15, p.stufe + 1); return p.leicht ? Math.max(1, Math.round(n * .6)) : n; };
const sichern = fertig => { mem.spiel = JSON.parse(JSON.stringify({ fertig: !!fertig, ok: !!g.ok, modus: g.modus, runden: g.runden, runde: g.runde, dran: g.dran, spieler: g.spieler, extra: g.extra, themen: g.themen, benutzt: g.benutzt, frage: g.frage })); merken(); };

async function naechste() {
  const p = ich(), mein = g; g.phase = "vor"; let thema = null; laune();
  if (team() && g.extra.wahl > 0) { thema = await waehle("Welches Thema soll es sein?", Object.entries(THEMEN).map(([k, t]) => ({ wert: k, text: t }))); if (g !== mein) return; g.extra.wahl--; }
  g.frage = ziehe(frageStufe(p), thema); sichern(); brettZeigen(() => team() ? stelleFrage() : bereit());
}
// Das Fragenbrett gleitet weich an seinen neuen Platz
function brettZeigen(tun) {
  const b = $("brett"), neu = b.hidden, alt = b.offsetTop; b.hidden = false; tun(); lampen(); const d = neu ? (breit.matches ? 0 : b.offsetHeight) : alt - b.offsetTop, dx = neu && breit.matches ? b.offsetWidth : 0; Buehne.groesse(neu ? 560 : 340);
  if ((d || dx) && !ruhig.matches) b.animate([{ transform: `translate(${dx}px,${d}px)` }, { transform: "none" }], { duration: neu ? 560 : 340, easing: "cubic-bezier(.2,.8,.25,1)" }); b.scrollTop = 0;
}
function karteFuellen(thema, text, bildname) {
  $("thema").textContent = thema; $("frage").textContent = text; const r = $("raetsel"); r.hidden = !bildname; r.innerHTML = bildname ? RAETSEL[bildname] : "";
  $("karte").classList.remove("lauf", "heiss"); $("fragefeld").classList.remove("fertig"); $("fazit").hidden = true; $("fazit").className = "fazit"; $("dock").hidden = false;
}
function bereit() { // Handy weitergeben: Die Frage erscheint erst auf Knopfdruck
  const p = ich(); g.phase = "bereit"; g.opts = []; g.sel = -1; kopf(); Buehne.dran(g.dran); Buehne.zielZeigen(Math.min(15, p.stufe + 1)); Buehne.leuchte(0); Buehne.kamera({ stufe: p.stufe }, 700); Ton.musik(p.stufe < 5 ? 0 : p.stufe < 10 ? 1 : 2);
  karteFuellen(schlussrunde() ? "Letzte Runde" : `Runde ${g.runde} von ${g.runden}`, `${p.name}, bist du bereit?`); zeitZeigen(true); $("antworten").replaceChildren(..."ABCD".split("").map(b => antwortKnopf(b, "", true)));
  $("dock").hidden = true; const f = $("fazit"); f.hidden = false; f.className = "fazit ruhig"; const l = Math.min(15, p.stufe + 1), j = p.frei && Object.values(p.joker).some(Boolean) ? ` Noch ${p.frei === 1 ? "ein Joker" : "zwei Joker"}.` : ""; $("fazitText").replaceChildren(el("p", "", `Es geht um ${zahl(PREISE[l - 1])} Taler${p.leicht ? ", mit einer leichteren Frage" : ""}.${j}`)); $("btnWeiter").textContent = "Frage zeigen"; $("btnWeiter").focus({ preventScroll: true });
  if (schlussrunde() && g.dran === 0) spruch("schluss", "jubel"); else spruch("dran", "frage", { name: p.name });
}
const antwortKnopf = (b, text, leer) => { const k = el("button", "a" + (leer ? " leer" : "")), im = new Image(); im.alt = ""; im.src = bild("m_" + b); k.append(im, el("span", "", text), el("em")); k.setAttribute("aria-pressed", "false"); if (leer) { k.disabled = true; k.setAttribute("aria-hidden", "true"); } return k; };
function stelleFrage() {
  const f = g.frage, p = ich(), [q, a, warum, bildname] = FRAGEN[f.stufe - 1][f.t][f.i]; g.phase = "zeigen"; g.sel = -1; g.warum = warum; g.text = q; g.zeit = SEKUNDEN + g.extra.zeit; g.left = g.zeit; g.gezeigt = -1; g.gewarnt = false; g.halt = false; g.opts = mischen(a.map((text, i) => ({ text, ok: i === 0, raus: false })));
  laune(); kopf(); Buehne.dran(g.dran); Buehne.zielZeigen(Math.min(15, p.stufe + 1)); if (team()) Buehne.leuchte(p.stufe); Buehne.kamera({ stufe: p.stufe }); karteFuellen(THEMEN[f.t], q, bildname);
  $("antworten").replaceChildren(...g.opts.map((o, i) => { const k = antwortKnopf("ABCD"[i], o.text); k.onclick = () => nimm(i); o.el = k; if (!ruhig.matches) k.animate([{ opacity: 0, transform: "translateX(34px)" }, { opacity: 1, transform: "none" }], { duration: 260, delay: 160 + i * 90, fill: "backwards", easing: "ease-out" }); return k; }));
  zeitZeigen(); knoepfe(); $("frage").focus({ preventScroll: true });
  const l = p.stufe + 1; Ton.musik(p.stufe < 5 ? 0 : p.stufe < 10 ? 1 : 2); if (team()) spruch(l === 15 ? "letzte" : bildname && Math.random() < .6 ? "bild" : l < 6 ? "leicht" : l < 11 ? "mittel" : "schwer", l === 15 ? "schreck" : l > 10 ? "frech" : "frage", { kurz: 5200 }); else if (bildname) spruch("bild", "frage", { kurz: 3500 }); else Gloria.sagt("", "frage");
  const meine = f; setTimeout(() => { if (!g || g.frage !== meine || g.phase !== "zeigen") return; g.phase = "pick"; knoepfe(); if (Stimme.an()) { g.halt = true; Stimme.sprich(aussprache(q) + " " + g.opts.map((o, i) => `${"ABCD"[i]}: ${aussprache(o.text)}`).join(". ") + ".", () => { if (g && g.frage === meine) g.halt = false; }); } }, ruhig.matches ? 0 : 620);
}

/* ---------- Countdown: steht still, solange ein Fenster offen ist, vorgelesen wird oder die App im Hintergrund liegt ---------- */
let uhr = performance.now();
setInterval(() => { const jetzt = performance.now(), dt = Math.min(1, (jetzt - uhr) / 1000); uhr = jetzt; if (!g || g.phase !== "pick" || !mem.timer || g.halt || document.hidden || offen()) return; g.left -= dt; zeitZeigen(); if (g.left <= 0) aufloesen(true); }, 100);
function zeitZeigen(leer) {
  const n = leer || !mem.timer ? 0 : Math.max(0, Math.ceil(g.left)), an = leer || !mem.timer ? 30 : Math.ceil(30 * n / g.zeit), schluessel = leer ? "x" : n + "/" + mem.timer; if (schluessel === g.gezeigt) return; g.gezeigt = schluessel;
  const heiss = !leer && mem.timer && n <= 10; $("karte").querySelectorAll(".lampe").forEach((l, i) => l.classList.toggle("aus", i >= an)); $("karte").classList.toggle("heiss", heiss); $("zeit").textContent = leer || !mem.timer ? "" : n;
  if (heiss && n > 0) { Ton.fx("clock", n <= 3); if (!g.gewarnt) { g.gewarnt = true; spruch("knapp", "frech", { kurz: 3000 }); } if (n <= 3) brumm(25); }
}
function lampen() { // 30 Glühlampen gleichmäßig um den Rahmen verteilen
  const k = $("karte"), b = k.offsetWidth + 14, h = k.offsetHeight + 14, r = 25, n = 30, q = Math.PI * r / 2, seg = [b - 2 * r, q, h - 2 * r, q, b - 2 * r, q, h - 2 * r, q], U = seg.reduce((x, y) => x + y, 0); let l = k.querySelectorAll(".lampe"); if (!l.length) { for (let i = 0; i < n; i++) k.append(el("i", "lampe")); l = k.querySelectorAll(".lampe"); }
  l.forEach((e, i) => { let s = (U * i / n + (b - 2 * r) / 2) % U, j = 0; while (s > seg[j]) s -= seg[j++]; const w = s / r, [x, y] = [[r + s, 0], [b - r + Math.sin(w) * r, r - Math.cos(w) * r], [b, r + s], [b - r + Math.cos(w) * r, h - r + Math.sin(w) * r], [b - r - s, h], [r - Math.sin(w) * r, h - r + Math.cos(w) * r], [0, h - r - s], [r - Math.cos(w) * r, r - Math.sin(w) * r]][j]; e.style.left = x - 7 + "px"; e.style.top = y - 7 + "px"; });
}

/* ---------- Antworten und Joker ---------- */
function nimm(i) { if (g.phase !== "pick" || g.opts[i].raus) return; g.sel = i; g.opts.forEach((o, k) => o.el.setAttribute("aria-pressed", String(k === i))); knoepfe(); Ton.fx("pick"); brumm(10); }
const vermerk = (o, t) => { const m = o.el.lastChild; if (m.textContent) m.append(el("br")); m.append(t); };
function jokerWeg(k) { const p = ich(); p.joker[k] = false; if (!team()) p.frei--; knoepfe(); sichern(); }
function halb() { if (g.phase !== "pick" || $("jHalf").disabled) return; jokerWeg("half"); Ton.fx("half"); mischen(g.opts.filter(o => !o.ok && !o.raus)).slice(0, Math.max(0, g.opts.filter(o => !o.raus).length - 2)).forEach(raus); knoepfe(); spruch("halb", "frech", { kurz: 3000 }); }
function raus(o) { o.raus = true; o.el.disabled = true; if (g.sel >= 0 && g.opts[g.sel] === o) g.sel = -1; o.el.setAttribute("aria-pressed", "false"); const fertig = () => o.el.classList.add("raus"); if (ruhig.matches) fertig(); else o.el.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateX(60px) rotate(4deg)" }], { duration: 320, easing: "ease-in" }).finished.then(fertig, fertig); }
// Je schwerer die Frage, desto öfter liegt das Publikum daneben
function stimmen(l, opts) {
  const da = opts.filter(o => !o.raus), falsch = mischen(da.filter(o => !o.ok)); let k = grenze(.82 - .03 * l + (Math.random() - .5) * .26, .12, .92); if (falsch.length === 1) k += (1 - k) * .3; if (!falsch.length) k = 1;
  const w = falsch.map((_, i) => (Math.random() + .25) * (i ? 1 : 1.8)), sum = w.reduce((a, b) => a + b, 0), res = new Map(opts.map(o => [o, 0])); let weg = 0; falsch.forEach((o, i) => { const v = Math.round(100 * (1 - k) * w[i] / sum); res.set(o, v); weg += v; }); res.set(opts.find(o => o.ok), 100 - weg); return opts.map(o => res.get(o)); }
function publikum() {
  if (g.phase !== "pick" || $("jCrowd").disabled) return; jokerWeg("crowd"); Ton.fx("crowd"); Stimme.still(); g.halt = false; const v = stimmen(g.frage.stufe, g.opts);
  $("saeulen").replaceChildren(...v.map((x, i) => { const d = el("div"); if (!g.opts[i].raus) { const b = el("i"); b.style.setProperty("--v", x * 92 / Math.max(50, ...v)); d.append(`${x} %`, b); vermerk(g.opts[i], `${x} %`); } d.append(el("span", "", "ABCD"[i])); return d; })); $("dlgPublikum").showModal(); spruch("publikum", "frech", { kurz: 4500 }); }
function telefon() {
  if (g.phase !== "pick" || $("jPhone").disabled) return; Stimme.still(); g.halt = false; $("t8").textContent = "Wen willst du anrufen?"; if (team()) $("t8").textContent = "Wen ruft ihr an?"; $("btnAuflegen").hidden = true; $("btnNichtAnrufen").hidden = false;
  $("telefonText").replaceChildren(...LEUTE.map(l => { const b = el("button", "wahlknopf"), s = el("span", "", l.name); s.append(el("small", "", l.info)); b.append(s); b.onclick = () => anruf(l); return b; })); $("dlgTelefon").showModal(); }
function anruf(l) {
  if (!ich().joker.phone) return; jokerWeg("phone"); Ton.fx("ring"); spruch("telefon", "frech", { kurz: 4500 }); const da = g.opts.filter(o => !o.raus), kennt = l.thema === g.frage.t, n = g.frage.stufe; let sicher = kennt ? .98 - .018 * n : .78 - .034 * n; if (da.length === 2) sicher += (1 - sicher) * .35; if (da.length === 1) sicher = 1;
  const o = Math.random() < sicher ? da.find(x => x.ok) : mischen(da.filter(x => !x.ok))[0], pr = grenze(Math.round((sicher * 100 + (Math.random() - .5) * 16) / 5) * 5, 20, 95), was = `${"ABCD"[g.opts.indexOf(o)]}, ${o.text}`; $("t8").textContent = l.name; $("btnNichtAnrufen").hidden = true; $("btnAuflegen").hidden = false;
  $("telefonText").replaceChildren(el("p", "gesagt", pr >= 80 ? `Das weiß ich! ${team() ? "Nehmt" : "Nimm"} ${was}. Da bin ich mir zu ${pr} Prozent sicher.` : pr >= 55 ? `Ich glaube, es ist ${was}. Sagen wir, zu ${pr} Prozent.` : `Puh, da muss ich raten: ${was}. Mehr als ${pr} Prozent gebe ich darauf nicht.`)); vermerk(o, "Telefon"); $("btnAuflegen").focus(); }
function tauschen() { const p = ich(); if (g.phase !== "pick" || !p.tausch) return; p.tausch--; Stimme.still(); Ton.fx("karte"); g.frage = ziehe(frageStufe(p)); sichern(); brettZeigen(stelleFrage); spruch("tausch", "frech", { kurz: 3500 }); }

/* ---------- Einloggen und Auflösung ---------- */
function einloggen() {
  if (g.phase !== "pick" || g.sel < 0) return; g.phase = "warten"; Stimme.still(); g.halt = false; Ton.still(); g.opts.forEach(o => o.el.disabled = true); g.opts[g.sel].el.classList.add("warten"); $("karte").classList.remove("heiss"); $("karte").classList.add("lauf"); laune("warten"); knoepfe(); brumm([30, 60, 30]);
  const p = ich(); spruch(team() ? "einloggen" : "einloggenDuell", "denkt", { A: "ABCD"[g.sel], name: p.name }); const dauer = p.stufe < 5 ? 1.5 : p.stufe < 10 ? 2.1 : 2.8, mein = g; Buehne.kamera({ stufe: p.stufe }, dauer * 1000, 1.14, "ease-in-out"); Ton.fx("lock", dauer); setTimeout(() => { if (g === mein) aufloesen(false); }, dauer * 1000);
}
function aufloesen(spaet) {
  const p = ich(), c = spaet ? null : g.opts[g.sel], r = g.opts.find(o => o.ok), ok = !!c && c.ok, mein = g; Stimme.still(); $("karte").classList.remove("lauf", "heiss"); laune(); if (c) c.el.classList.remove("warten");
  if (!ok && p.schutz) { // Karte "Zweite Chance"
    p.schutz = false; g.sel = -1; g.left = Math.max(g.left, Math.min(20, g.zeit)); g.gezeigt = -1; g.phase = "pick"; g.opts.forEach(o => { if (!o.raus) o.el.disabled = false; }); if (c) { c.el.setAttribute("aria-pressed", "false"); raus(c); } Ton.fx("half"); Ton.musik(p.stufe < 5 ? 0 : p.stufe < 10 ? 1 : 2); Buehne.kamera({ stufe: p.stufe }, 500); spruch("schutz", "frech", { kurz: 4000 }); zeitZeigen(); kopf(); knoepfe(); sichern(); return; }
  g.phase = "fertig"; g.ok = ok; Ton.still(); zeitZeigen(true); g.opts.forEach(o => { o.el.disabled = true; o.el.setAttribute("aria-pressed", "false"); if (o !== r && o !== c) o.el.classList.add("matt"); });
  r.el.classList.add("gut"); r.el.lastChild.textContent = "Richtig"; if (c && !ok) { c.el.classList.add("schlecht"); c.el.lastChild.textContent = "Falsch"; }
  const alt = p.stufe, flott = g.zeit - g.left < 6, eng = mem.timer && g.left <= 5; let neu, titel, h;
  if (ok) { p.richtig++; const schritte = team() ? 1 : 1 + (schlussrunde() ? 1 : 0) + (p.sprung ? 1 : 0); p.sprung = false; neu = Math.min(15, alt + schritte); } else neu = team() ? sichereStufe(alt) : Math.max(sichereStufe(alt), alt - 1);
  p.stufe = neu; const n = neu - alt, sicherNeu = ok && SICHER.some(s => alt < s && neu >= s);
  if (team()) titel = ok ? neu === 15 ? "Richtig! Das ist die Million!" : sicherNeu ? `Richtig! ${zahl(wert(neu))} Taler sind sicher.` : `Richtig! Ihr habt ${zahl(wert(neu))} Taler.` : (spaet ? "Zeit abgelaufen. Richtig ist: " : "Leider falsch. Richtig ist: ") + r.text;
  else titel = ok ? `Richtig, ${p.name}! ${n === 1 ? "Eine Stufe" : n === 2 ? "Zwei Stufen" : "Drei Stufen"} hoch.` : `${spaet ? "Zu spät" : "Falsch"}, ${p.name}! ${n === 0 ? "Du bleibst stehen." : "Eine Stufe runter."}`;
  if (ok && n === 0) titel = `Richtig, ${p.name}! Höher geht es nicht.`;
  const erklaerung = !team() && !ok ? `Richtig ist: ${r.text}. ${g.warum}` : g.warum;
  // Klang, Licht und Glorias Reaktion
  if (ok) { Ton.fx(neu === 15 ? "million" : sicherNeu ? "safe" : "right"); brumm(sicherNeu ? [40, 40, 40, 40, 120] : [40, 40, 90]); Buehne.blitz("radial-gradient(circle at 60% 60%,#FFE9A8,rgba(255,180,40,.4) 45%,transparent 75%)"); } else { Ton.fx(spaet ? "timeup" : "wrong"); brumm(260); Buehne.blitz("#C81E45"); Buehne.wackeln(); }
  if (team()) h = ok ? neu === 15 ? ["million", "schreck"] : sicherNeu ? ["sicher", "schreck"] : eng ? ["richtigKnapp", "frage"] : flott && alt > 2 && Math.random() < .5 ? ["richtigFlott", "schreck"] : alt >= 8 ? ["richtigSchwer", "schreck"] : ["richtig", Math.random() < .5 ? "schreck" : "frech"] : [spaet ? "zeit" : "falsch", alt > 2 ? "reich" : "jubel"];
  else { const fuehrt = ok && g.spieler.every(q => q === p || q.stufe < neu) && !g.spieler.every(q => q === p || q.stufe < alt); h = ok ? [fuehrt && neu > 1 ? "fuehrung" : "duellRichtig", "jubel"] : [spaet ? "duellZeit" : n === 0 ? "duellBoden" : "duellFalsch", n === 0 ? "frech" : "schreck"]; }
  spruch(h[0], h[1], { name: p.name, n: neu }); if (!ok) setTimeout(() => { if (g === mein) Ton.fx("keckern"); }, spaet ? 1500 : 900);
  // Zusammenfassung unten
  brettZeigen(() => { $("dock").hidden = true; $("fragefeld").classList.add("fertig"); const f = $("fazit"); f.hidden = false; f.className = "fazit" + (ok ? "" : " nein"); $("fazitText").replaceChildren(el("strong", "", titel), el("p", "", erklaerung)); const karte = kartenFaellig(); $("btnWeiter").textContent = team() ? ok ? neu === 15 ? "Zum großen Taler" : karte ? "Überraschung wählen" : `Weiter zu Frage ${neu + 1}` : "Ergebnis ansehen" : karte ? "Überraschung wählen" : spielEnde() ? "Zur Siegerehrung" : `Weiter: ${g.spieler[(g.dran + 1) % g.spieler.length].name} ist dran`; });
  $("btnWeiter").focus({ preventScroll: true }); if (team() && !(ok && neu < 15)) { mem.spiel = null; merken(); } else sichern(true);
  // Figur bewegen, Taler fliegen lassen
  Buehne.zielZeigen(0); const kasten = r.el.getBoundingClientRect(); if (ok) { Funken.spritz(kasten.left + kasten.width * .62, kasten.top + 20, 8 + Math.min(16, neu * 1.4 | 0), Buehne.schirm(g.dran)); Ton.fx("muenzen", 10); if (sicherNeu) Funken.konfetti(70); } else if (n < 0 && wert(alt) > wert(neu)) { const s = Buehne.schirm(g.dran), gl = $("gloria").getBoundingClientRect(); Funken.spritz(s.x, s.y, 12, { x: gl.left + gl.width * .5, y: gl.top + gl.height * .5 }); }
  setTimeout(async () => { if (g !== mein) return; if (!ok && n < 0) Ton.fx("sturz"); await Buehne.huepfe(g.dran, neu); if (g === mein) { kopfNachher(); Buehne.kamera({ stufe: neu }, 500); } }, ok ? 420 : 520);
}
function kopfNachher() { if (team()) { const p = ich(), b = $("betrag"); b.replaceChildren(el("small", "", "Euer Gewinn"), el("b", "goldschrift", `${zahl(wert(p.stufe))} Taler`)); if (!ruhig.matches) b.animate([{ transform: "scale(1.25)" }, { transform: "none" }], 380); } else kopf(); }
const kartenFaellig = () => { const p = ich(); return g.ok && p.stufe < 15 && SICHER.find(s => p.stufe >= s && !p.gezogen.includes(s)); };
const spielEnde = () => !team() && g.dran === g.spieler.length - 1 && (g.runde >= g.runden || g.spieler.some(q => q.stufe === 15));

async function weiter() {
  if (g.phase === "bereit") { brettZeigen(stelleFrage); return; } if (g.phase !== "fertig") return; const mein = g, p = ich(); g.phase = "uebergang"; Ton.fx("knopf");
  if (kartenFaellig()) { await karten(p); if (g !== mein) return; }
  if (team()) { if (!g.ok) return ende("verloren"); if (p.stufe === 15) return ende("million"); return naechste(); }
  if (spielEnde()) return ende("duell"); g.dran = (g.dran + 1) % g.spieler.length; if (g.dran === 0) g.runde++; naechste();
}

/* ---------- Überraschungskarten ---------- */
const opfer = p => g.spieler.filter(q => q !== p && q.stufe > sichereStufe(q.stufe));
async function karten(p) {
  const s = SICHER.filter(x => p.stufe >= x && !p.gezogen.includes(x)).pop(); SICHER.forEach(x => { if (x <= s && !p.gezogen.includes(x)) p.gezogen.push(x); }); const weg = Object.values(p.joker).some(v => !v);
  let topf = team() ? ["wahl", "tauschen", ...(p.schutz ? [] : ["herz"]), ...(weg ? ["zurueck"] : []), ...(mem.timer && !g.extra.zeit ? ["uhr"] : []), ...(g.extra.doppelt ? [] : ["doppelt"])] : ["sprung", ...(p.schutz ? [] : ["herz"]), ...(opfer(p).length ? ["falle"] : []), ...(p.frei < 2 && weg ? ["zurueck"] : [])];
  topf = mischen(topf).slice(0, 3); team() ? spruch("karten", "frech") : spruch("kartenDuell", "frech", { name: p.name }); Ton.fx("zauber");
  $("t9").textContent = `Stufe ${s} ist sicher!`; $("kartenText").textContent = team() ? "Wählt eine Überraschung" : `${p.name}, wähle eine Überraschung`;
  const k = await new Promise(gut => { karteFertig = gut; $("faecher").replaceChildren(...topf.map((t, i) => { const [titel, text, c1, c2] = KARTEN[t], b = el("button", "wk"), im = new Image(); im.alt = ""; im.src = bild(KARTENBILD[t] || t); b.style.setProperty("--k1", c1); b.style.setProperty("--k2", c2); b.append(im, el("b", "", titel), el("span", "", text)); b.onclick = () => { if (!karteFertig) return; karteFertig = null; Ton.fx("zauber"); brumm(30); [...$("faecher").children].forEach(x => { if (x !== b) x.animate([{ opacity: 1 }, { opacity: 0, transform: "translateY(60px) scale(.9)" }], { duration: 260, fill: "forwards" }); }); b.animate([{ transform: "none" }, { transform: "translateY(-16px) scale(1.12)" }], { duration: 300, fill: "forwards" }); setTimeout(() => gut(t), ruhig.matches ? 0 : 620); };
    if (!ruhig.matches) b.animate([{ transform: "translateY(220px) rotateY(180deg) rotate(14deg)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 480, delay: 140 + i * 130, fill: "backwards", easing: "cubic-bezier(.2,.9,.3,1.1)" }); setTimeout(() => Ton.fx("karte"), 140 + i * 130); return b; })); $("dlgKarten").showModal(); $("t9").focus(); });
  $("dlgKarten").close();
  if (k === "herz") p.schutz = true; if (k === "uhr") g.extra.zeit = 15; if (k === "wahl") g.extra.wahl = 3; if (k === "tauschen") p.tausch++; if (k === "doppelt") g.extra.doppelt = true; if (k === "sprung") p.sprung = true;
  if (k === "zurueck") { const w = Object.keys(p.joker).filter(j => !p.joker[j]); if (team() && w.length > 1) { const j = await waehle("Welchen Joker wollt ihr zurück?", w.map(x => ({ wert: x, text: { half: "50:50", crowd: "Publikum", phone: "Telefon" }[x], bild: { half: "halb", crowd: "publikum", phone: "telefon" }[x] }))); p.joker[j] = true; } else { w.forEach(j => p.joker[j] = true); if (!team()) p.frei++; } }
  if (k === "falle") { const o = opfer(p), i = o.length > 1 ? await waehle("Wer soll ausrutschen?", o.map(q => ({ wert: g.spieler.indexOf(q), text: q.name, klein: `steht auf Stufe ${q.stufe}`, bild: q.figur }))) : g.spieler.indexOf(o[0]), q = g.spieler[i]; q.stufe--; Ton.fx("sturz"); spruch("falle", "jubel", { name: q.name }); Buehne.kamera({ stufe: q.stufe }, 400); await Buehne.huepfe(i, q.stufe); kopf(); await warte(ruhig.matches ? 200 : 1500); }
  kopf();
}
// Auswahlfenster, das eine Entscheidung verlangt
const waehle = (titel, liste) => new Promise(gut => { const d = $("dlgWahl"); $("t10").textContent = titel; $("wahlListe").replaceChildren(...liste.map(x => { const b = el("button", "wahlknopf"), s = el("span", "", x.text); if (x.klein) s.append(el("small", "", x.klein)); if (x.bild) { const im = new Image(); im.alt = ""; im.src = bild(x.bild); b.append(im); } b.append(s); b.onclick = () => { Ton.fx("knopf"); d.close(); gut(x.wert); }; return b; })); d.showModal(); });

/* ---------- Ergebnis ---------- */
function gutschreiben(betrag) { // Taler in die Schatzkammer, meldet neu freigeschaltete Bühnen
  const vor = mem.schatz; mem.schatz += betrag; mem.gesamt++; const neu = BUEHNEN.filter(b => b.ab > vor && b.ab <= mem.schatz); merken(); return neu.pop() || null; }
function ende(art) {
  const mein = g; g.phase = "ende"; mem.spiel = null; laune(); Ton.still(); Buehne.zielZeigen(0); const e = $("ergebnis"), n = []; let neu = null, betrag = 0, titel, text;
  if (art !== "duell") {
    const p = g.spieler[0]; betrag = wert(p.stufe); $("betrag").replaceChildren(); $("hat").replaceChildren(); Buehne.kamera({ stufe: p.stufe }, 700); const alt = mem.best, beute = betrag * (g.extra.doppelt ? 2 : 1); if (betrag > alt) mem.best = betrag; neu = gutschreiben(beute);
    titel = art === "million" ? "Ihr seid Taler-Millionäre!" : art === "auf" ? "Klug aufgehört" : betrag ? "Die sichere Stufe hat gehalten" : "Diesmal geht ihr leer aus";
    text = art === "million" ? "Alle 15 Fragen richtig. Höher geht es auf dieser Treppe nicht." : art === "auf" ? `Frage ${p.stufe + 1} bleibt offen.` : betrag ? "Bis zur nächsten Runde!" : "Ab Stufe 5 ist der erste Gewinn sicher.";
    if (betrag) text += g.extra.doppelt ? ` Dank doppelter Beute landen ${zahl(beute)} Taler in der Schatzkammer.` : " Die Taler liegen jetzt in der Schatzkammer."; if (betrag > alt && alt > 0) text += ` Neuer Rekord! Bisher waren es ${zahl(alt)}.`;
    n.push(el("h2", "", titel), el("div", "summe goldschrift", `${zahl(betrag)} Taler`), el("p", "", text)); $("btnNochmal").textContent = "Neue Runde";
    if (art === "million") { spruch("million", "schreck"); Buehne.kamera("taler", 2600, 1.1, "ease-in-out"); Funken.regen(130, 5); Funken.konfetti(160); setTimeout(() => { if (g === mein) Gloria.haltung("jubel"); }, 3000); }
    else if (art === "auf") { Ton.fx("quit"); spruch("aufhoeren", "frage"); Funken.konfetti(60); } else spruch(betrag ? "endeSicher" : "endeNichts", betrag ? "frech" : "reich");
    if (betrag && art !== "million") Funken.regen(Math.min(60, 10 + p.stufe * 5), 1.6);
  } else {
    const r = g.spieler.map((p, i) => ({ p, i })).sort((a, b) => b.p.stufe - a.p.stufe || b.p.richtig - a.p.richtig), gleich = (a, b) => a.p.stufe === b.p.stufe && a.p.richtig === b.p.richtig, sieger = r.filter(x => gleich(x, r[0])); betrag = wert(r[0].p.stufe); neu = gutschreiben(betrag);
    const ol = el("ol", "rang"); let nr = 0; r.forEach((x, k) => { if (!k || !gleich(x, r[k - 1])) nr = k + 1; const li = el("li"), im = new Image(), w = el("span", "wer", x.p.name); im.alt = ""; im.src = bild(x.p.figur); w.append(el("small", "", `${x.p.richtig} richtig`)); li.append(el("span", "nr", nr), im, w, el("b", "", zahl(wert(x.p.stufe)))); ol.append(li); });
    n.push(el("h2", "", sieger.length > 1 ? "Gleichstand an der Spitze!" : `${sieger[0].p.name} gewinnt!`), ol); if (betrag) n.push(el("p", "hinweis", `${zahl(betrag)} Taler wandern in die Schatzkammer.`)); n[n.length - 1].style.marginTop = "10px"; $("btnNochmal").textContent = "Revanche"; kopf();
    Ton.fx("million"); sieger.length > 1 ? spruch("gleich", "jubel") : spruch("sieg", "jubel", { name: sieger[0].p.name }); Funken.konfetti(150); Funken.regen(40, 2.5); Buehne.dran(sieger[0].i); Buehne.kamera({ stufe: sieger[0].p.stufe }, 1200);
  }
  if (neu) { const b = el("button", "neu"), i = el("i"); i.style.backgroundImage = `url(${bild("spiel_" + neu.id)})`; b.append(i, el("span", "", `Neue Bühne frei: ${neu.name}! Antippen und umziehen.`)); b.onclick = async () => { b.disabled = true; mem.buehne = neu.id; merken(); Ton.fx("zauber"); await Buehne.thema(neu.id); Buehne.blitz("#fff"); b.lastChild.textContent = `Willkommen in der ${neu.name}!`; if (neu.id === "goldtheater") b.lastChild.textContent = "Willkommen!"; }; n.push(b); setTimeout(() => Ton.fx("zauber"), 1500); }
  merken(); brettZeigen(() => { $("fragefeld").hidden = true; $("endefeld").hidden = false; e.replaceChildren(...n); }); e.firstChild.tabIndex = -1; e.firstChild.focus({ preventScroll: true });
}

/* ---------- Schatzkammer ---------- */
function schatzkammer() {
  zeige("schatz"); const s = mem.schatz, naechste = BUEHNEN.find(b => b.ab > s), stufe = s <= 0 ? 0 : s < 5000 ? 1 : s < 25000 ? 2 : s < 100000 ? 3 : s < 500000 ? 4 : 5; $("truhe").src = bild("schatz_" + stufe); $("schatzSumme").textContent = zahl(s); $("schatzRang").textContent = RAENGE.filter(r => r[0] <= s).pop()[1];
  const von = BUEHNEN.filter(b => b.ab <= s).pop().ab; $("schatzBalken").hidden = !naechste; if (naechste) $("schatzBalken").firstChild.style.width = Math.max(3, 100 * (s - von) / (naechste.ab - von)) + "%"; $("schatzHinweis").textContent = naechste ? `Noch ${zahl(naechste.ab - s)} Taler bis zur Bühne „${naechste.name}“` : "Alle Bühnen sind freigeschaltet. Ab jetzt sammelt ihr nur noch zum Angeben.";
  $("buehnen").replaceChildren(...BUEHNEN.map(b => { const zu = b.ab > s, k = el("button", zu ? "zu" : ""), i = el("span", "bildchen"), u = el("span", "unterschrift"); i.style.backgroundImage = `url(${bild("spiel_" + b.id)})`; u.append(el("b", "", b.name), zu ? `ab ${zahl(b.ab)} Talern` : mem.buehne === b.id ? "Ausgewählt" : "Auswählen"); k.append(i, u); k.disabled = zu; k.setAttribute("aria-pressed", mem.buehne === b.id); k.onclick = async () => { mem.buehne = b.id; merken(); Ton.fx("zauber"); await Buehne.thema(b.id); schatzkammer(); }; return k; }));
  $("rekord").textContent = mem.best ? `Rekord gegen Gloria: ${zahl(mem.best)} Taler` : ""; if (s) Ton.fx("muenzen", 7);
}

/* ---------- Einstellungen und Menü ---------- */
function optionen() {
  const reihe = (k, t, info, aus) => { const b = el("button", "schalter"), s = el("span", "", t); s.append(el("small", "", info)); b.append(s, el("i")); b.setAttribute("aria-pressed", !aus && mem[k]); b.disabled = !!aus; b.onclick = () => { mem[k] = !mem[k]; merken(); if (k === "ton" || k === "musik") Ton.stelle(); if (k === "vibration") brumm(60); if (k === "vorlesen" && mem.vorlesen && Stimme.s) Stimme.sprich("Ab jetzt lese ich euch die Fragen vor."); if (k === "timer" && g && g.opts) { g.gezeigt = -1; if (g.phase === "pick") zeitZeigen(); } Ton.fx("knopf"); optionen(); tonKnopf(); }; return b; };
  const l = [reihe("ton", "Ton", "Alles laut oder alles stumm"), reihe("musik", "Musik", "Klänge bleiben auch ohne Musik an"), reihe("timer", "Countdown", `${SEKUNDEN} Sekunden pro Frage`), reihe("vorlesen", "Fragen vorlesen", Stimme.s ? "Die Zeit läuft erst nach dem Vorlesen" : "Auf diesem Gerät gibt es keine deutsche Stimme", !Stimme.s)]; if (navigator.vibrate) l.push(reihe("vibration", "Vibration", "Kurzes Brummen bei Antworten")); $("optionen").replaceChildren(...l);
}
function tonKnopf() { const b = $("btnTon"); b.setAttribute("aria-label", mem.ton ? "Ton ausschalten" : "Ton einschalten"); b.innerHTML = `<svg width="22" height="22" viewBox="0 0 22 22" fill="#fff"><path d="M3 8h4l5-4v14l-5-4H3z"/>${mem.ton ? '<path d="M15 7.5a5 5 0 0 1 0 7M17.5 5a8.5 8.5 0 0 1 0 12" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>' : '<path d="M15 8.5l5 5M20 8.5l-5 5" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>'}</svg>`; }
const gewinn = () => team() && (g.phase !== "fertig" || g.ok) ? g.spieler[0].stufe : 0; // so viele Stufen nimmt das Team beim Aufhören mit
function menue() { if (!g || g.phase === "warten" || g.phase === "auftakt" || g.phase === "uebergang" || offen()) return; if (g.phase === "ende") return startseite(); $("mAufhoeren").textContent = gewinn() ? `Mit ${zahl(wert(gewinn()))} Talern aufhören` : "Spiel beenden"; $("mSpaeter").hidden = !mem.spiel; $("mStufen").hidden = !team(); $("dlgMenue").showModal(); }
function stufenliste() { const j = Math.min(15, g.spieler[0].stufe + 1); $("stufenliste").replaceChildren(...PREISE.map((b, i) => { const n = i + 1, li = el("li", (n < j ? "fertig" : n === j ? "jetzt" : "") + (SICHER.includes(n) ? " sicher" : "")); li.append(el("span", "n", n), el("span", "b", zahl(b)), el("span", "s", SICHER.includes(n) ? "sicher" : "")); return li; }).reverse()); $("dlgStufen").showModal(); }
function aufhoerenFragen() { $("dlgMenue").close(); const n = gewinn(); $("t5").textContent = n ? `Mit ${zahl(wert(n))} Talern aufhören?` : "Spiel wirklich beenden?"; $("aufText").textContent = n ? "Die Runde ist damit beendet." : !team() ? "Dann zählt der Stand von jetzt." : g.phase === "fertig" ? "Die Runde ist schon entschieden." : "Ihr habt noch keine Taler gewonnen."; $("dlgAuf").showModal(); }
function aufhoeren() { $("dlgAuf").close(); Stimme.still(); if (!team()) return ende("duell"); if (gewinn()) return ende("auf"); if (g.phase === "fertig") return ende("verloren"); mem.spiel = null; merken(); startseite(); }

function fortsetzen() {
  const s = mem.spiel; try { if (!s || !FRAGEN[s.frage.stufe - 1][s.frage.t][s.frage.i] || !s.spieler.every(p => FIGUREN[p.figur] && p.stufe >= 0 && p.stufe <= 15)) throw 0; } catch (e) { mem.spiel = null; merken(); return startseite(); }
  g = { ...JSON.parse(JSON.stringify(s)), phase: "vor", opts: [], sel: -1 }; aufbauen(); $("brett").hidden = true; $("gloria").style.opacity = 1; Buehne.groesse(); Buehne.kamera({ stufe: ich().stufe }, 0);
  if (s.fertig) { g.phase = "fertig"; g.ok = s.ok; weiter(); } else brettZeigen(() => team() ? stelleFrage() : bereit());
}
const mitWarnung = f => { if (!mem.spiel) return f(); $("dlgNeu").showModal(); $("btnNeuJa").onclick = () => { $("dlgNeu").close(); f(); }; };

/* ---------- Bedienung ---------- */
for (const art of ["pointerdown", "pointerup", "click", "keydown"]) document.addEventListener(art, () => Ton.auf(), { capture: true }); // Ton gibt es erst nach dem ersten Antippen
$("btnTeam").onclick = () => mitWarnung(() => neuesSpiel("team")); $("btnDuell").onclick = () => mitWarnung(() => { Ton.fx("knopf"); spielerwahl(); }); $("btnFortsetzen").onclick = fortsetzen;
$("btnSchatz").onclick = () => { schatzkammer(); }; $("btnOptionen").onclick = $("mOptionen").onclick = () => { optionen(); $("dlgOptionen").showModal(); }; $("btnRegeln").onclick = () => $("dlgRegeln").showModal();
$("btnDazu").onclick = () => { const frei = Object.keys(FIGUREN).find(f => !mem.spieler.some(p => p.figur === f)); mem.spieler.push({ name: "", figur: frei, leicht: false }); merken(); Ton.fx("knopf"); spielerwahl(); }; $("btnLos").onclick = () => neuesSpiel("duell");
$("btnNochmal").onclick = () => neuesSpiel(g ? g.modus : "team"); document.querySelectorAll("[data-heim]").forEach(b => b.onclick = () => { Ton.fx("knopf"); startseite(); });
$("jHalf").onclick = halb; $("jCrowd").onclick = publikum; $("jPhone").onclick = telefon; $("jTausch").onclick = tauschen; $("btnLock").onclick = einloggen; $("btnWeiter").onclick = weiter;
$("btnMenue").onclick = menue; $("btnTon").onclick = () => { mem.ton = !mem.ton; merken(); Ton.stelle(); tonKnopf(); }; $("mStufen").onclick = stufenliste; $("mSpaeter").onclick = () => { $("dlgMenue").close(); Ton.fx("knopf"); startseite(); }; $("mAufhoeren").onclick = aufhoerenFragen; $("btnAufJa").onclick = aufhoeren;
document.querySelectorAll("[data-zu]").forEach(b => b.addEventListener("click", () => b.closest("dialog").close())); $("dlgKarten").addEventListener("cancel", e => e.preventDefault()); $("dlgWahl").addEventListener("cancel", e => e.preventDefault());
$("fenster").addEventListener("pointerdown", e => { if (ueberspringen && g && g.phase === "auftakt") { ueberspringen(); } else if (g && g.phase === "pick") $("blase").classList.add("weg"); });
// Am PC: Tasten A bis D oder 1 bis 4 wählen, Enter loggt ein, M öffnet das Menü
document.addEventListener("keydown", e => {
  if (seite !== "spiel" || !g || e.ctrlKey || e.metaKey || e.altKey || e.repeat || offen()) return; const k = e.key.toLowerCase(); if (k === "m") return menue(); let i = "abcd".indexOf(k); if (i < 0) i = "1234".indexOf(k); if (i >= 0 && k && g.opts && g.opts[i]) return nimm(i);
  if (e.key === "Enter") { const a = document.activeElement; if (g.phase === "auftakt" && ueberspringen) return ueberspringen(); if (g.phase === "pick" && g.sel >= 0 && (a === document.body || a === $("frage") || a === g.opts[g.sel].el)) { e.preventDefault(); einloggen(); } }
});
// Zurück-Taste am Handy: erst Fenster schließen, im Spiel das Menü zeigen, sonst zur Startseite
addEventListener("popstate", () => { if (seite === "start") return; const d = offen(); if (d || seite === "spiel") { try { history.pushState({ taler: 1 }, ""); } catch (e) { } if (d) { if (d.id !== "dlgKarten" && d.id !== "dlgWahl") d.close(); } else menue(); } else startseite(); });
document.addEventListener("visibilitychange", () => { if (document.hidden) Stimme.still(); if (g && document.hidden) g.halt = false; if (!document.hidden && seite === "spiel") wach(true); });
breit.addEventListener("change", () => { if (seite === "start") startseite(); });
new ResizeObserver(() => { if (seite === "spiel") { lampen(); Buehne.groesse(); } Luft.mass(); }).observe($("fenster")); addEventListener("resize", () => Luft.mass());

/* ---------- App auf dem Handy: Installieren und Offline-Modus ---------- */
addEventListener("beforeinstallprompt", e => { e.preventDefault(); installieren = e; $("btnInstall").hidden = false; }); addEventListener("appinstalled", () => { installieren = null; $("btnInstall").hidden = true; });
$("btnInstall").onclick = () => { if (installieren) { installieren.prompt(); installieren = null; $("btnInstall").hidden = true; } };
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => { });

/* ---------- Vorhang auf ---------- */
(async () => {
  document.querySelectorAll("img[data-bild]").forEach(i => { i.src = bild(i.dataset.bild); }); tonKnopf(); optionen(); try { await document.fonts.load("20px Lilita"); } catch (e) { }
  await startseite(); $("laden").style.opacity = 0; setTimeout(() => $("laden").remove(), 420); await Gloria.start(); await Funken.start(); for (const n of ["fuchs", "frosch", "pinguin", "loewe", "schwein", "hase", "m_A", "m_B", "m_C", "m_D"]) await ladeBild(n);
})();
