/* ---------- Bilderrätsel ----------
   Alle Bilder sind hier selbst gezeichnet (SVG). Der Schlüssel steht hinten in der Frage. */
const RAETSEL = (() => {
  const flagge = (b, h, inhalt, extra = "") => `<svg viewBox="0 0 ${b} ${h}" class="flagge" role="img" aria-label="Flagge" ${extra}>${inhalt}</svg>`;
  const rect = (x, y, b, h, f) => `<rect x="${x}" y="${y}" width="${b}" height="${h}" fill="${f}"/>`;
  const quer = (b, h, farben) => flagge(b, h, farben.map((f, i) => rect(0, h / farben.length * i, b, h / farben.length + .02, f)).join(""));
  const laengs = (b, h, farben) => flagge(b, h, farben.map((f, i) => rect(b / farben.length * i, 0, b / farben.length + .02, h, f)).join(""));
  const stern = (x, y, r, r2, n, f) => { let p = ""; for (let i = 0; i < 2 * n; i++) { const a = Math.PI * i / n, q = i % 2 ? r2 : r; p += (i ? "L" : "M") + (x + q * Math.sin(a)).toFixed(2) + " " + (y - q * Math.cos(a)).toFixed(2); } return `<path d="${p}Z" fill="${f}"/>`; };
  // Tierspuren: dunkle Abdrücke im Schnee, die Laufrichtung zeigt nach oben
  const spur = (inhalt, b = 150, h = 100) => `<svg viewBox="0 0 ${b} ${h}" class="spur" role="img" aria-label="Tierspur"><rect width="${b}" height="${h}" rx="9" fill="#EDF3FB"/><g fill="#4A5A78" stroke="#4A5A78" stroke-linecap="round" stroke-linejoin="round" stroke-width="0">${inhalt}</g></svg>`;
  const ei = (x, y, rx, ry, w = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${w} ${x} ${y})"/>`;
  const kralle = (x, y, w, l = 6) => `<path d="M${x} ${y}l0 ${-l}" stroke-width="2.4" transform="rotate(${w} ${x} ${y})"/>`;
  const ballen = (x, y, g) => `<path d="M${x} ${y - 9 * g}C${x + 7 * g} ${y - 9 * g} ${x + 12 * g} ${y + 1 * g} ${x + 11 * g} ${y + 6 * g}C${x + 10 * g} ${y + 11 * g} ${x + 4 * g} ${y + 8 * g} ${x} ${y + 8 * g}C${x - 4 * g} ${y + 8 * g} ${x - 10 * g} ${y + 11 * g} ${x - 11 * g} ${y + 6 * g}C${x - 12 * g} ${y + 1 * g} ${x - 7 * g} ${y - 9 * g} ${x} ${y - 9 * g}Z"/>`;
  const hund = (x, y, g) => ballen(x, y, g) + ei(x - 13 * g, y - 9 * g, 4.6 * g, 6.6 * g, -24) + ei(x - 5.4 * g, y - 19 * g, 4.6 * g, 7 * g, -7) + ei(x + 5.4 * g, y - 19 * g, 4.6 * g, 7 * g, 7) + ei(x + 13 * g, y - 9 * g, 4.6 * g, 6.6 * g, 24)
    + kralle(x - 16.6 * g, y - 16.6 * g, -24, 5 * g) + kralle(x - 6.6 * g, y - 27.6 * g, -7, 5 * g) + kralle(x + 6.6 * g, y - 27.6 * g, 7, 5 * g) + kralle(x + 16.6 * g, y - 16.6 * g, 24, 5 * g);
  const katze = (x, y, g) => `<path d="M${x} ${y - 8 * g}C${x + 8 * g} ${y - 9 * g} ${x + 13 * g} ${y} ${x + 11 * g} ${y + 5 * g}C${x + 10 * g} ${y + 9 * g} ${x + 6 * g} ${y + 9 * g} ${x + 4 * g} ${y + 7 * g}C${x + 2 * g} ${y + 10 * g} ${x - 2 * g} ${y + 10 * g} ${x - 4 * g} ${y + 7 * g}C${x - 6 * g} ${y + 9 * g} ${x - 10 * g} ${y + 9 * g} ${x - 11 * g} ${y + 5 * g}C${x - 13 * g} ${y} ${x - 8 * g} ${y - 9 * g} ${x} ${y - 8 * g}Z"/>`
    + ei(x - 13.5 * g, y - 8 * g, 4.2 * g, 5 * g, -28) + ei(x - 5.2 * g, y - 16 * g, 4.4 * g, 5.4 * g, -8) + ei(x + 5.2 * g, y - 16 * g, 4.4 * g, 5.4 * g, 8) + ei(x + 13.5 * g, y - 8 * g, 4.2 * g, 5 * g, 28);
  const ente = (x, y, g, w) => `<g transform="translate(${x} ${y}) rotate(${w}) scale(${g})"><path d="M0 12C-5 4 -11 -4 -17 -12Q-9 -11 -8.5 -15Q-3 -14 0 -22Q3 -14 8.5 -15Q9 -11 17 -12C11 -4 5 4 0 12Z" opacity=".42"/><path d="M0 12L-17 -12M0 12L0 -22M0 12L17 -12" stroke-width="3.4" fill="none"/><path d="M0 12L1.5 17" stroke-width="2.6"/></g>`;
  const huf = (x, y, g) => `<path d="M${x - 10 * g} ${y + 13 * g}C${x - 20 * g} ${y - 2 * g} ${x - 15 * g} ${y - 20 * g} ${x} ${y - 20 * g}C${x + 15 * g} ${y - 20 * g} ${x + 20 * g} ${y - 2 * g} ${x + 10 * g} ${y + 13 * g}L${x + 6 * g} ${y + 13 * g}L${x} ${y - 3 * g}L${x - 6 * g} ${y + 13 * g}Z"/>`;
  const klaue = (x, y, g, w) => `<g transform="translate(${x} ${y}) rotate(${w}) scale(${g})"><path d="M-1.6 12C-8 13 -10 4 -7.6 -5C-6.2 -11 -3.4 -16 -1.6 -17C-.6 -10 -.8 3 -1.6 12Z"/><path d="M1.6 12C8 13 10 4 7.6 -5C6.2 -11 3.4 -16 1.6 -17C.6 -10 .8 3 1.6 12Z"/></g>`;
  const dachs = (x, y, g) => { let s = `<path d="M${x - 13 * g} ${y + 4 * g}C${x - 13 * g} ${y - 5 * g} ${x - 6 * g} ${y - 8 * g} ${x} ${y - 8 * g}C${x + 6 * g} ${y - 8 * g} ${x + 13 * g} ${y - 5 * g} ${x + 13 * g} ${y + 4 * g}C${x + 13 * g} ${y + 9 * g} ${x + 5 * g} ${y + 7 * g} ${x} ${y + 7 * g}C${x - 5 * g} ${y + 7 * g} ${x - 13 * g} ${y + 9 * g} ${x - 13 * g} ${y + 4 * g}Z"/>`;
    [-13, -6.8, 0, 6.8, 13].forEach((d, i) => { const h = [12.5, 15, 16, 15, 12.5][i]; s += ei(x + d * g, y - h * g, 3.1 * g, 4 * g) + `<path d="M${x + d * g} ${y - (h + 9) * g}l0 ${-7 * g}" stroke-width="${2.4 * g}"/>`; }); return s; };
  // Sternbilder
  const himmel = (punkte, linien) => { let s = `<svg viewBox="0 0 180 104" class="himmel" role="img" aria-label="Sternbild"><rect width="180" height="104" rx="9" fill="#071033"/>`;
    for (let i = 0; i < 46; i++) s += `<circle cx="${(i * 67.3) % 176 + 2}" cy="${(i * 41.7) % 100 + 2}" r="${.35 + (i % 4) * .14}" fill="#9FB6FF" opacity=".7"/>`;
    s += `<path d="${linien.map(l => "M" + l.map(k => punkte[k].slice(0, 2).join(" ")).join("L")).join("")}" stroke="#5E7BD6" stroke-width="1" fill="none"/>`;
    return s + punkte.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="${p[2]}" fill="#FFF7DC"/><circle cx="${p[0]}" cy="${p[1]}" r="${p[2] * 2.3}" fill="#FFF7DC" opacity=".16"/>`).join("") + "</svg>"; };
  // Kurven
  const tafel = inhalt => `<svg viewBox="0 0 200 104" class="kurve" role="img" aria-label="Kurve"><rect width="200" height="104" rx="9" fill="#0B1030"/><path d="M0 26H200M0 52H200M0 78H200M40 0V104M80 0V104M120 0V104M160 0V104" stroke="#26305F" stroke-width=".7"/>${inhalt}</svg>`;
  const kerzen = [[62, 54, 66, 48], [54, 60, 64, 50], [60, 44, 64, 40], [44, 36, 50, 30], [36, 42, 47, 31], [42, 30, 45, 24], [30, 34, 40, 25], [34, 46, 52, 30], [46, 40, 51, 34], [40, 24, 44, 19], [24, 28, 34, 17], [28, 16, 31, 11]];
  const B = {
    dreieck: `<svg viewBox="0 0 120 100" role="img" aria-label="Form"><path d="M60 8L112 94H8Z" fill="#FFC43D" stroke="#FFF1CE" stroke-width="4" stroke-linejoin="round"/></svg>`,
    fl_de: quer(5, 3, ["#000", "#DD0000", "#FFCE00"]), fl_fr: laengs(3, 2, ["#0050A4", "#FFF", "#EF4135"]), fl_it: laengs(3, 2, ["#009246", "#FFF", "#CE2B37"]),
    fl_ch: flagge(32, 32, rect(0, 0, 32, 32, "#DA291C") + rect(6, 13, 20, 6, "#FFF") + rect(13, 6, 6, 20, "#FFF")),
    fl_se: flagge(16, 10, rect(0, 0, 16, 10, "#006AA7") + rect(5, 0, 2, 10, "#FECC02") + rect(0, 4, 16, 2, "#FECC02")),
    fl_no: flagge(22, 16, rect(0, 0, 22, 16, "#BA0C2F") + rect(6, 0, 4, 16, "#FFF") + rect(0, 6, 22, 4, "#FFF") + rect(7, 0, 2, 16, "#00205B") + rect(0, 7, 22, 2, "#00205B")),
    fl_is: flagge(25, 18, rect(0, 0, 25, 18, "#02529C") + rect(7, 0, 4, 18, "#FFF") + rect(0, 7, 25, 4, "#FFF") + rect(8, 0, 2, 18, "#DC1E35") + rect(0, 8, 25, 2, "#DC1E35")),
    fl_gr: flagge(27, 18, [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => rect(0, i * 2, 27, 2.02, i % 2 ? "#FFF" : "#0D5EAF")).join("") + rect(0, 0, 10, 10, "#0D5EAF") + rect(4, 0, 2, 10, "#FFF") + rect(0, 4, 10, 2, "#FFF")),
    fl_jm: flagge(24, 12, rect(0, 0, 24, 12, "#FED100") + `<path d="M3 0H21L12 4.5Z M3 12H21L12 7.5Z" fill="#009B3A"/><path d="M0 1.5V10.5L9 6Z M24 1.5V10.5L15 6Z" fill="#000"/>`),
    fl_ee: quer(11, 7, ["#0072CE", "#000", "#FFF"]),
    fl_mu: quer(3, 2, ["#EA2839", "#1A206D", "#FFD500", "#00A551"]),
    fl_np: `<svg viewBox="-4 -4 98 122" class="nepal" role="img" aria-label="Flagge"><path d="M0 0L84 58H34L84 112H0Z" fill="#DC143C" stroke="#003893" stroke-width="7" stroke-linejoin="miter"/>${stern(21, 84, 13, 8.2, 12, "#FFF")}<path d="M8 38A14 14 0 0 0 36 38A14.5 11 0 0 1 8 38Z" fill="#FFF"/>${stern(22, 40, 8, 5.4, 8, "#FFF")}</svg>`,
    fl_qa: flagge(28, 11, rect(0, 0, 28, 11, "#8A1538") + `<path d="M0 0H7.6${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `L9.9 ${((i + .5) * 11 / 9).toFixed(3)}L7.6 ${((i + 1) * 11 / 9).toFixed(3)}`).join("")}H0Z" fill="#FFF"/>`),
    fl_nr: flagge(24, 12, rect(0, 0, 24, 12, "#012169") + rect(0, 5.5, 24, 1, "#FFC72C") + stern(6, 9, 2, 1.05, 12, "#FFF")),
    wagen: himmel([[24, 26, 2.6], [21, 58, 2.4], [62, 73, 2.4], [80, 54, 1.9], [111, 60, 2.6], [134, 66, 2.4], [153, 93, 2.6]].map(([x, y, r]) => [176 - x, y - 6, r]), [[0, 1, 2, 3, 0], [3, 4, 5, 6]]),
    kassiopeia: himmel([[158, 62, 2.4], [116, 84, 2.6], [96, 50, 2.6], [60, 54, 2.3], [22, 24, 2]], [[0, 1, 2, 3, 4]]),
    roemisch: `<svg viewBox="0 0 220 74" role="img" aria-label="Römische Zahl"><rect x="2" y="2" width="216" height="70" rx="6" fill="#CFC7B4" stroke="#8F866F" stroke-width="3"/><text x="110" y="49" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-size="29" font-weight="700" fill="#3B3528">MCMLXXXIV</text></svg>`,
    sp_hund: spur(hund(48, 74, 1.05) + hund(102, 50, 1.05)), sp_katze: spur(katze(48, 76, 1.05) + katze(102, 48, 1.05)),
    sp_ente: spur(ente(48, 64, 1.12, -10) + ente(104, 48, 1.12, 10)), sp_pferd: spur(huf(46, 64, 1.18) + huf(106, 40, 1.18)), sp_reh: spur(klaue(48, 70, 1.3, -8) + klaue(102, 36, 1.3, 8)),
    sp_hase: spur(ei(72, 88, 5, 6.5) + ei(78, 66, 5, 6.5) + ei(57, 28, 6.8, 16, -5) + ei(93, 26, 6.8, 16, 5), 150, 104), sp_dachs: spur(dachs(46, 82, 1.15) + dachs(106, 60, 1.15)),
    ku_sturz: tafel(`<path d="M0 46L14 41L26 44L40 34L54 38L68 27L82 31L96 20L106 24L114 18L122 40L130 37L138 66L147 61L156 86L168 82L180 92L200 90V104H0Z" fill="#FF4F6E" opacity=".18"/><path d="M0 46L14 41L26 44L40 34L54 38L68 27L82 31L96 20L106 24L114 18L122 40L130 37L138 66L147 61L156 86L168 82L180 92L200 90" fill="none" stroke="#FF5C78" stroke-width="3" stroke-linejoin="round"/>`),
    ku_kerzen: tafel(kerzen.map(([a, e, t, h], i) => { const x = 16 + i * 15.2, f = e < a ? "#2FD58A" : "#FF5C78"; return `<path d="M${x} ${h * 1.35}V${t * 1.35}" stroke="${f}" stroke-width="1.6"/><rect x="${x - 4.6}" y="${Math.min(a, e) * 1.35}" width="9.2" height="${Math.max(3, Math.abs(a - e) * 1.35)}" fill="${f}" rx="1"/>`; }).join("")),
    ku_sks: tafel(`<path d="M0 78H200" stroke="#FFC43D" stroke-width="1.6" stroke-dasharray="5 4"/><path d="M4 98L20 78C30 48 40 44 50 48C60 52 62 70 70 78C78 60 86 16 100 14C114 16 122 60 130 78C138 70 140 52 150 48C160 44 170 50 178 78L194 100" fill="none" stroke="#7FD0FF" stroke-width="3.2" stroke-linejoin="round"/>`)
  };
  return B;
})();
