/* ---------- Einstellungen: hier lässt sich leicht etwas ändern ---------- */
const PREISE = [100, 200, 300, 500, 1000, 2000, 4000, 8000, 16000, 32000, 64000, 125000, 250000, 500000, 1000000];
const SICHER = [5, 10];                    // sichere Stufen
const SEKUNDEN = 30;                       // Countdown pro Frage
const THEMEN = { w: "Allgemeinwissen", b: "Börse und Geld", t: "Tiere und Tiermedizin" };
const FIGUREN = { fuchs: "Fuchs", frosch: "Frosch", pinguin: "Pinguin", loewe: "Löwe", schwein: "Schwein", hase: "Hase" };
const BUEHNEN = [
  { id: "theater", name: "Goldtheater", ab: 0 },
  { id: "winter", name: "Wintergala", ab: 10000 },
  { id: "dschungel", name: "Dschungelnacht", ab: 60000 },
  { id: "weltraum", name: "Sternenbühne", ab: 250000 }
];
const RAENGE = [[0, "Noch ganz leer"], [1, "Krümelsammler"], [5000, "Sparfüchse"], [25000, "Goldhamster"], [100000, "Schatzsucher"], [400000, "Talerbarone"], [1000000, "Millionäre"], [5000000, "Taler-Majestäten"]];
const LAENGEN = [[5, "Kurz"], [8, "Mittel"], [12, "Lang"]];
// Telefonjoker: Jede erfundene Figur kennt sich in einem Thema besonders gut aus
const LEUTE = [
  { name: "Tante Hilde", info: "Löst jeden Tag das große Kreuzworträtsel", thema: "w" },
  { name: "Herr Knickmann", info: "Hat 40 Jahre in der Bank gearbeitet", thema: "b" },
  { name: "Dr. Pfötchen", info: "Leitet eine Tierarztpraxis", thema: "t" }
];
// Überraschungskarten: Farben oben und unten, Text
const KARTEN = {
  herz: ["Zweite Chance", "Ein Fehler wird verziehen", "#F0337F", "#8A0B48"],
  zurueck: ["Joker zurück", "Ein benutzter Joker ist wieder da", "#1BAE74", "#07553A"],
  uhr: ["Mehr Zeit", "+15 Sekunden pro Frage", "#2F78E8", "#0C337F"],
  wahl: ["Thema wählen", "Bei den nächsten 3 Fragen", "#9A4BF0", "#45149A"],
  tauschen: ["Frage tauschen", "Einmal eine andere Frage", "#F0813A", "#8A3208"],
  doppelt: ["Doppelte Beute", "Euer Gewinn zählt in der Schatzkammer doppelt", "#E5313F", "#7A0A18"],
  sprung: ["Doppelsprung", "Die nächste richtige Antwort zählt doppelt", "#27A9CF", "#0A4D66"],
  falle: ["Bananenschale", "Ein Gegner rutscht eine Stufe runter", "#6DB52B", "#2C5A08"]
};
const KARTENBILD = { tauschen: "tausch" };

/* ---------- Helfer ---------- */
const $ = id => document.getElementById(id);
const zahl = n => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
const grenze = (v, a, b) => Math.min(b, Math.max(a, v));
const mischen = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const eins = a => a[Math.floor(Math.random() * a.length)];
const el = (tag, klasse, text) => { const e = document.createElement(tag); if (klasse) e.className = klasse; if (text != null) e.textContent = text; return e; };
const warte = ms => new Promise(r => setTimeout(r, ms));
const wert = stufe => stufe > 0 ? PREISE[stufe - 1] : 0;
const sichereStufe = stufe => SICHER.filter(s => s <= stufe).pop() || 0;
const ruhig = matchMedia("(prefers-reduced-motion:reduce)");

/* ---------- Gedächtnis: bleibt nur auf diesem Gerät ----------
   Klappt Speichern nicht (z. B. im privaten Modus), läuft das Spiel trotzdem. */
const SPEICHER = "taler-treppe";
const mem = { v: 2, best: 0, schatz: 0, gesamt: 0, buehne: "theater", ton: true, musik: true, timer: true, vorlesen: false, vibration: true, gesehen: {}, runden: 8, spieler: [{ name: "", figur: "fuchs", leicht: false }, { name: "", figur: "frosch", leicht: false }], spiel: null };
try {
  const s = JSON.parse(localStorage.getItem(SPEICHER));
  if (s && typeof s === "object") {
    if (Number.isFinite(s.best)) mem.best = s.best;
    if (s.v === 2) {
      for (const k of ["schatz", "gesamt", "runden"]) if (Number.isFinite(s[k])) mem[k] = s[k];
      for (const k of ["ton", "musik", "timer", "vorlesen", "vibration"]) if (typeof s[k] === "boolean") mem[k] = s[k];
      if (BUEHNEN.some(b => b.id === s.buehne && b.ab <= mem.schatz)) mem.buehne = s.buehne;
      if (s.gesehen && typeof s.gesehen === "object") mem.gesehen = s.gesehen;
      if (Array.isArray(s.spieler) && s.spieler.length >= 2 && s.spieler.length <= 6 && s.spieler.every(p => p && FIGUREN[p.figur])) mem.spieler = s.spieler.map(p => ({ name: String(p.name || "").slice(0, 12), figur: p.figur, leicht: !!p.leicht }));
      if (s.spiel && typeof s.spiel === "object") mem.spiel = s.spiel;
    } else { // Fassung 1 übernehmen
      if (typeof s.sound === "boolean") mem.ton = s.sound; if (typeof s.timer === "boolean") mem.timer = s.timer;
    }
  }
} catch (e) { }
const merken = () => { try { localStorage.setItem(SPEICHER, JSON.stringify(mem)); } catch (e) { } };
const brumm = m => { if (mem.vibration && navigator.vibrate) try { navigator.vibrate(m); } catch (e) { } };

/* ---------- Bilder: stecken als Text in dieser Datei und werden einmal in echte Bilder verwandelt ---------- */
const bildUrl = {};
function bild(name) {
  if (!bildUrl[name]) { const b = atob(BILDER[name]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); bildUrl[name] = URL.createObjectURL(new Blob([u], { type: "image/webp" })); delete BILDER[name]; }
  return bildUrl[name];
}
const geladen = {};
const ladeBild = name => geladen[name] || (geladen[name] = new Promise((gut, schlecht) => { const i = new Image(); i.onload = () => gut(i); i.onerror = schlecht; i.src = bild(name); }));

/* ---------- Vorlesen mit der Stimme des Geräts ----------
   Nur Stimmen, die auf dem Gerät selbst laufen. So geht kein Text an fremde Server. */
const Stimme = {
  s: null, u: null,
  suche() { if (!("speechSynthesis" in window)) return; const v = speechSynthesis.getVoices().filter(x => /^de/i.test(x.lang) && x.localService); this.s = v.find(x => /^de[-_]de/i.test(x.lang)) || v[0] || null; },
  an() { return mem.vorlesen && !!this.s; },
  sprich(text, fertig) {
    let ende = false; const f = () => { if (ende) return; ende = true; clearTimeout(zeit); Ton.daempfen(false); this.u = null; if (fertig) fertig(); };
    const u = this.u = new SpeechSynthesisUtterance(text); u.voice = this.s; u.lang = this.s.lang; u.rate = 1.02; u.pitch = 1.12; u.onend = u.onerror = f;
    const zeit = setTimeout(f, 5000 + text.length * 110); Ton.daempfen(true); speechSynthesis.cancel(); speechSynthesis.speak(u);
  },
  still() { if (this.u) { this.u.onend = this.u.onerror = null; this.u = null; speechSynthesis.cancel(); Ton.daempfen(false); } }
};
if ("speechSynthesis" in window) { Stimme.suche(); speechSynthesis.addEventListener && speechSynthesis.addEventListener("voiceschanged", () => { Stimme.suche(); if (typeof optionen === "function") optionen(); }); }
const aussprache = t => t.replace(/[„“”]/g, "").replace(/°C/g, "Grad Celsius").replace(/km\/h/g, "Kilometer pro Stunde").replace(/S&P/g, "S und P").replace(/ß\?/g, "Eszett?").replace(/ …/g, "");
