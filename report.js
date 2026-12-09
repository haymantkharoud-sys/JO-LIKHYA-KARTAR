// Jo Likhya Kartar — kundali PDF report, built on the device.
// A port of report.py: a tiny PDF writer (Helvetica core fonts, vector charts) and the same 5-page layout.
const W_REG = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584, 761, 556, 556, 222, 556, 333, 1000, 556, 556, 333, 1000, 667, 333, 1000, 556, 611, 556, 556, 222, 222, 333, 333, 350, 556, 1000, 333, 1000, 500, 333, 944, 556, 500, 667, 278, 333, 556, 556, 556, 556, 260, 556, 333, 737, 370, 556, 584, 333, 737, 333, 400, 584, 333, 333, 333, 556, 537, 278, 333, 333, 365, 556, 834, 834, 834, 611, 667, 667, 667, 667, 667, 667, 1000, 722, 667, 667, 667, 667, 278, 278, 278, 278, 722, 722, 778, 778, 778, 778, 778, 584, 778, 722, 722, 722, 722, 667, 667, 611, 556, 556, 556, 556, 556, 556, 889, 500, 556, 556, 556, 556, 278, 278, 278, 278, 556, 556, 556, 556, 556, 556, 556, 584, 611, 556, 556, 556, 556, 500, 556, 500];
const W_BOLD = [278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584, 761, 556, 611, 278, 556, 500, 1000, 556, 556, 333, 1000, 667, 333, 1000, 611, 611, 611, 611, 278, 278, 500, 500, 350, 556, 1000, 333, 1000, 556, 333, 944, 611, 500, 667, 278, 333, 556, 556, 556, 556, 280, 556, 333, 737, 370, 556, 584, 333, 737, 333, 400, 584, 333, 333, 333, 611, 556, 278, 333, 333, 365, 556, 834, 834, 834, 611, 722, 722, 722, 722, 722, 722, 1000, 722, 667, 667, 667, 667, 278, 278, 278, 278, 722, 722, 778, 778, 778, 778, 778, 584, 778, 722, 722, 722, 722, 667, 667, 611, 556, 556, 556, 556, 556, 556, 889, 556, 556, 556, 556, 556, 278, 278, 278, 278, 611, 611, 611, 611, 611, 611, 611, 584, 611, 611, 611, 611, 611, 556, 611, 556];


const W = 595.28, H = 841.89, M = 42;
const INK = [0.114, 0.110, 0.102], MUTED = [0.478, 0.463, 0.431], FAINT = [0.80, 0.80, 0.82], RULE = [0.88, 0.88, 0.90];
const SOFT = [0.969, 0.965, 0.949], BEN = [0.243, 0.478, 0.333], MAL = [0.690, 0.282, 0.184], ACC = [0.184, 0.365, 0.541];
const SIGNS = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
const SS = ["Ar", "Ta", "Ge", "Cn", "Le", "Vi", "Li", "Sc", "Sg", "Cp", "Aq", "Pi"];
const PL = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"];
const AB = { Sun: "Su", Moon: "Mo", Mars: "Ma", Mercury: "Me", Jupiter: "Ju", Venus: "Ve", Saturn: "Sa", Rahu: "Ra", Ketu: "Ke" };
const ASP = { Sun: [7], Moon: [7], Mars: [4, 7, 8], Mercury: [7], Jupiter: [5, 7, 9], Venus: [7], Saturn: [3, 7, 10], Rahu: [5, 7, 9], Ketu: [5, 7, 9] };
const NH = [[[[.5, 0], [.25, .25], [.5, .5], [.75, .25]], [.5, .25], [.5, .45], 1], [[[0, 0], [.5, 0], [.25, .25]], [.25, .085], [.25, .19], 0],
  [[[0, 0], [.25, .25], [0, .5]], [.085, .25], [.19, .25], 0], [[[0, .5], [.25, .25], [.5, .5], [.25, .75]], [.25, .5], [.43, .5], 1],
  [[[0, .5], [.25, .75], [0, 1]], [.085, .75], [.19, .75], 0], [[[0, 1], [.25, .75], [.5, 1]], [.25, .915], [.25, .81], 0],
  [[[.5, 1], [.25, .75], [.5, .5], [.75, .75]], [.5, .75], [.5, .55], 1], [[[.5, 1], [.75, .75], [1, 1]], [.75, .915], [.75, .81], 0],
  [[[1, 1], [.75, .75], [1, .5]], [.915, .75], [.81, .75], 0], [[[1, .5], [.75, .75], [.5, .5], [.75, .25]], [.75, .5], [.57, .5], 1],
  [[[1, .5], [.75, .25], [1, 0]], [.915, .25], [.81, .25], 0], [[[1, 0], [.75, .25], [.5, 0]], [.75, .085], [.75, .19], 0]];
const SOUTH = { 11: [0, 0], 0: [1, 0], 1: [2, 0], 2: [3, 0], 10: [0, 1], 3: [3, 1], 9: [0, 2], 4: [3, 2], 8: [0, 3], 7: [1, 3], 6: [2, 3], 5: [3, 3] };
const SUBST = { "′": "'", "″": '"', "→": "->", "›": ">", "ᴿ": "R", "☌": "conj", "✓": "+", "≤": "<=", "≥": ">=", "★": "*" };

// cp1252
const CP = { 0x20AC: 0x80, 0x201A: 0x82, 0x0192: 0x83, 0x201E: 0x84, 0x2026: 0x85, 0x2020: 0x86, 0x2021: 0x87, 0x02C6: 0x88, 0x2030: 0x89,
  0x0160: 0x8A, 0x2039: 0x8B, 0x0152: 0x8C, 0x017D: 0x8E, 0x2018: 0x91, 0x2019: 0x92, 0x201C: 0x93, 0x201D: 0x94, 0x2022: 0x95, 0x2013: 0x96,
  0x2014: 0x97, 0x02DC: 0x98, 0x2122: 0x99, 0x0161: 0x9A, 0x203A: 0x9B, 0x0153: 0x9C, 0x017E: 0x9E, 0x0178: 0x9F };
const byteOf = c => { const u = c.codePointAt(0); if (u < 0x80 || (u >= 0xA0 && u <= 0xFF)) return u; return CP[u] ?? null; };
function clean(s) {
  s = [...String(s ?? "")].map(c => SUBST[c] ?? c).join("");
  let out = "";
  for (const c of s) { if (byteOf(c) !== null) out += c; else { const b = c.normalize("NFKD").replace(/[^\x00-\x7f]/g, ""); out += b || "?"; } }
  return out;
}
const bytes = s => [...clean(s)].map(byteOf);
function textWidth(s, size, bold = false) { const t = bold ? W_BOLD : W_REG; let w = 0; for (const b of bytes(s)) w += b >= 32 ? t[b - 32] : 500; return w * size / 1000; }
function fit(s, size, maxw, bold = false) {
  s = clean(s); if (textWidth(s, size, bold) <= maxw) return s;
  while (s && textWidth(s + "...", size, bold) > maxw) s = s.slice(0, -1);
  return s.trimEnd() + "...";
}
const f2 = n => n.toFixed(2), f3 = n => n.toFixed(3);

class PDF {
  constructor() { this.pages = []; this.ops = null; }
  newPage() { this.ops = []; this.pages.push(this.ops); }
  Y(y) { return H - y; }
  fill(c) { this.ops.push(`${f3(c[0])} ${f3(c[1])} ${f3(c[2])} rg`); }
  stroke(c) { this.ops.push(`${f3(c[0])} ${f3(c[1])} ${f3(c[2])} RG`); }
  lw(w) { this.ops.push(`${f2(w)} w`); }
  line(x1, y1, x2, y2, c = RULE, w = 0.6) { this.stroke(c); this.lw(w); this.ops.push(`${f2(x1)} ${f2(this.Y(y1))} m ${f2(x2)} ${f2(this.Y(y2))} l S`); }
  poly(pts, fill = null, stroke = null, w = 0.6) {
    const path = pts.map(([x, y], i) => `${f2(x)} ${f2(this.Y(y))} ${i ? "l" : "m"}`).join(" ") + " h";
    if (fill) this.fill(fill); if (stroke) { this.stroke(stroke); this.lw(w); }
    this.ops.push(path + (fill && stroke ? " B" : fill ? " f" : " S"));
  }
  rect(x, y, w, h, fill = null, stroke = null, lw = 0.6) { this.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, stroke, lw); }
  rrect(x, y, w, h, r, fill) {
    const k = 0.5523 * r, Y = v => f2(this.Y(v)), X = f2; this.fill(fill);
    this.ops.push(`${X(x + r)} ${Y(y)} m ${X(x + w - r)} ${Y(y)} l ${X(x + w - r + k)} ${Y(y)} ${X(x + w)} ${Y(y + r - k)} ${X(x + w)} ${Y(y + r)} c ${X(x + w)} ${Y(y + h - r)} l ` +
      `${X(x + w)} ${Y(y + h - r + k)} ${X(x + w - r + k)} ${Y(y + h)} ${X(x + w - r)} ${Y(y + h)} c ${X(x + r)} ${Y(y + h)} l ${X(x + r - k)} ${Y(y + h)} ${X(x)} ${Y(y + h - r + k)} ${X(x)} ${Y(y + h - r)} c ` +
      `${X(x)} ${Y(y + r)} l ${X(x)} ${Y(y + r - k)} ${X(x + r - k)} ${Y(y)} ${X(x + r)} ${Y(y)} c f`);
  }
  text(x, y, s, size = 9, font = "R", color = INK, align = "l") {
    s = clean(s); if (!s) return 0;
    const tw = textWidth(s, size, font === "B");
    if (align === "c") x -= tw / 2; else if (align === "r") x -= tw;
    const raw = bytes(s).map(b => b === 92 ? "\\\\" : b === 40 ? "\\(" : b === 41 ? "\\)" : String.fromCharCode(b)).join("");
    this.fill(color);
    this.ops.push(`BT /${{ R: "F1", B: "F2", I: "F3" }[font]} ${f2(size)} Tf ${f2(x)} ${f2(this.Y(y))} Td (${raw}) Tj ET`);
    return tw;
  }
  runs(x, y, parts, size = 9, align = "l", gap = 0) {
    const total = parts.reduce((a, [t, f]) => a + textWidth(t, size, f === "B"), 0) + gap * (parts.length - 1);
    if (align === "c") x -= total / 2; else if (align === "r") x -= total;
    for (const [t, f, c] of parts) x += this.text(x, y, t, size, f, c) + gap;
    return total;
  }
  build(title = "") {
    const objs = [], add = s => { objs.push(s); return objs.length; };
    const cat = add(""), pagesId = add("");
    const fnt = n => add(`<< /Type /Font /Subtype /Type1 /BaseFont /${n} /Encoding /WinAnsiEncoding >>`);
    const f1 = fnt("Helvetica"), fb = fnt("Helvetica-Bold"), fi = fnt("Helvetica-Oblique");
    const kids = [];
    for (const ops of this.pages) {
      const data = ops.join("\n");
      const cs = add(`<< /Length ${data.length} >>\nstream\n${data}\nendstream`);
      kids.push(add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${f2(W)} ${f2(H)}] /Contents ${cs} 0 R /Resources << /Font << /F1 ${f1} 0 R /F2 ${fb} 0 R /F3 ${fi} 0 R >> >> >>`));
    }
    objs[cat - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
    objs[pagesId - 1] = `<< /Type /Pages /Kids [${kids.map(k => k + " 0 R").join(" ")}] /Count ${kids.length} >>`;
    const t = bytes(title).filter(b => b !== 40 && b !== 41 && b !== 92).map(b => String.fromCharCode(b)).join("");
    const now = new Date(), p = n => String(n).padStart(2, "0");
    const info = add(`<< /Title (${t}) /Producer (Jo Likhya Kartar) /CreationDate (D:${now.getFullYear()}${p(now.getMonth() + 1)}${p(now.getDate())}${p(now.getHours())}${p(now.getMinutes())}${p(now.getSeconds())}) >>`);
    let out = "%PDF-1.4\n%\xe2\xe3\xcf\xd3\n"; const offs = [];
    objs.forEach((b, i) => { offs.push(out.length); out += `${i + 1} 0 obj\n${b}\nendobj\n`; });
    const x = out.length;
    out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offs.map(o => String(o).padStart(10, "0") + " 00000 n \n").join("");
    out += `trailer\n<< /Size ${objs.length + 1} /Root ${cat} 0 R /Info ${info} 0 R >>\nstartxref\n${x}\n%%EOF\n`;
    const u8 = new Uint8Array(out.length); for (let i = 0; i < out.length; i++) u8[i] = out.charCodeAt(i) & 255;
    return u8;
  }
}

const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const pad2 = n => String(n).padStart(2, "0");
function fdate(s) { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s); return m ? `${m[3]} ${MON[+m[2] - 1]} ${m[1]}` : s; }
const ncol = (D, p) => D.nature[p] === "benefic" ? BEN : MAL;
const mod = (a, n) => ((a % n) + n) % n;

function drawChart(pdf, D, code, x, y, size, style = "north", detail = false) {
  const c = D.charts[code], lag = c.lagna, rows = Object.fromEntries(D.planets.map(r => [r.name, r]));
  const toks = Array.from({ length: 12 }, () => []);
  toks[lag].push(["As" + (detail ? ` ${Math.trunc(D.asc.deg)}°` : ""), INK, "B"]);
  for (const p of PL) {
    const r = rows[p], rr = detail && r.retro && p !== "Rahu" && p !== "Ketu" ? "R" : "", dg = detail ? ` ${Math.trunc(r.deg)}°` : "";
    toks[c.planets[p]].push([AB[p] + rr + dg, ncol(D, p), "B"]);
  }
  const fs = size * (detail ? 0.037 : 0.043), lh = fs * 1.22;
  const block = (tk, cx, cy, per) => {
    if (!tk.length) return; const lines = []; for (let i = 0; i < tk.length; i += per) lines.push(tk.slice(i, i + per));
    const y0 = cy - (lines.length - 1) * lh / 2 + fs * 0.35;
    lines.forEach((ln, i) => pdf.runs(cx, y0 + i * lh, ln.map(([t, col, f]) => [t, f, col]), fs, "c", fs * 0.45));
  };
  if (style === "south") {
    const cell = size / 4;
    for (let s = 0; s < 12; s++) { const [gx, gy] = SOUTH[s]; pdf.rect(x + gx * cell, y + gy * cell, cell, cell, null, FAINT, 0.7); }
    const [gx, gy] = SOUTH[lag];
    pdf.line(x + gx * cell, y + gy * cell + cell * .24, x + gx * cell + cell * .24, y + gy * cell, ACC, 1.2);
    pdf.text(x + size / 2, y + size / 2 + 3, `${c.code} ${c.name}`, fs * 1.05, "B", FAINT, "c");
    for (let s = 0; s < 12; s++) {
      const [gx, gy] = SOUTH[s], cx = x + gx * cell + cell / 2, cy = y + gy * cell + cell / 2;
      pdf.text(x + gx * cell + cell - 3, y + gy * cell + cell - 3, SS[s], fs * .62, "R", MUTED, "r");
      block(toks[s], cx, cy, detail ? 2 : 3);
    }
  } else {
    pdf.rect(x, y, size, size, null, FAINT, 0.7);
    for (const [a, b] of [[[0, 0], [1, 1]], [[1, 0], [0, 1]], [[.5, 0], [1, .5]], [[1, .5], [.5, 1]], [[.5, 1], [0, .5]], [[0, .5], [.5, 0]]])
      pdf.line(x + a[0] * size, y + a[1] * size, x + b[0] * size, y + b[1] * size, FAINT, 0.7);
    for (let s = 0; s < 12; s++) {
      const [, cc, an, dm] = NH[mod(s - lag, 12)];
      pdf.text(x + an[0] * size, y + an[1] * size + fs * .3, String(s + 1), fs * .62, "R", MUTED, "c");
      const per = detail ? (dm ? 2 : 1) : (dm ? 3 : 2);
      block(toks[s], x + cc[0] * size, y + cc[1] * size - (dm ? size * .015 : 0), per);
    }
  }
}

class Report {
  constructor(D, place, style) { this.D = D; this.place = place; this.style = style; this.pdf = new PDF(); this.y = 0; this.title = D.meta.name || "Untitled chart"; }
  page() { this.pdf.newPage(); this.y = M; }
  need(h) { if (this.y + h > H - M - 22) this.page(); }
  heading(s, sub = "") {
    this.need(40); this.y += 8; this.pdf.text(M, this.y + 10, s, 12.5, "B");
    if (sub) this.pdf.text(W - M, this.y + 10, sub, 8.5, "R", MUTED, "r");
    this.y += 16; this.pdf.line(M, this.y, W - M, this.y, INK, 0.8); this.y += 4;
  }
  label(s) { this.need(24); this.y += 10; this.pdf.text(M, this.y + 8, s.toUpperCase(), 7.2, "B", MUTED); this.y += 14; }
  table(cols, rows, { size = 8.2, rh = 14.2, head = true, x0 = M, width = null } = {}) {
    width = width || (W - 2 * M); const ws = cols.map(c => c[1] * width);
    const tx = (xx, w, al) => al === "l" ? xx + 4 : al === "r" ? xx + w - 4 : xx + w / 2;
    if (head) {
      this.need(rh * 2); let xx = x0;
      cols.forEach(([t, , al], i) => { this.pdf.text(tx(xx, ws[i], al), this.y + rh * .66, t, 7.4, "B", MUTED, al); xx += ws[i]; });
      this.y += rh; this.pdf.line(x0, this.y, x0 + width, this.y, FAINT, .6);
    }
    for (const r of rows) {
      this.need(rh); let xx = x0;
      cols.forEach(([, , al], i) => {
        const cell = r[i]; let s, colr, font;
        if (Array.isArray(cell)) { s = cell[0]; colr = cell[1]; font = cell[2] || "R"; } else { s = cell; colr = INK; font = "R"; }
        s = fit(s, size, ws[i] - 8, font === "B");
        this.pdf.text(tx(xx, ws[i], al), this.y + rh * .66, s, size, font, colr, al); xx += ws[i];
      });
      this.y += rh; this.pdf.line(x0, this.y, x0 + width, this.y, RULE, .4);
    }
  }

  cover() {
    const D = this.D, pdf = this.pdf, m = D.meta, P = D.panchanga, rows = Object.fromEntries(D.planets.map(r => [r.name, r]));
    this.page();
    const now = new Date();
    pdf.text(M, this.y + 8, "JO LIKHYA KARTAR  ·  JANAM KUNDALI", 7.5, "B", MUTED);
    pdf.text(W - M, this.y + 8, `Prepared ${pad2(now.getDate())} ${MON[now.getMonth()]} ${now.getFullYear()}`, 7.5, "R", MUTED, "r");
    this.y += 36;
    pdf.text(M, this.y, fit(this.title, 26, W - 2 * M, true), 26, "B");
    this.y += 20;
    let when;
    const lm = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})/.exec(m.local);
    if (lm) { const dow = (new Date(Date.UTC(+lm[1], +lm[2] - 1, +lm[3])).getUTCDay() + 6) % 7;
      when = `${DAYS[dow]}, ${lm[3]} ${MONTH[+lm[2] - 1]} ${lm[1]}  ·  ${lm[4]}:${lm[5]}:${lm[6]}`; } else when = `${m.date} ${m.time}`;
    const lat = +m.lat, lon = +m.lon;
    const coords = `${Math.abs(lat).toFixed(4)}° ${lat >= 0 ? "N" : "S"}, ${Math.abs(lon).toFixed(4)}° ${lon >= 0 ? "E" : "W"}`;
    pdf.text(M, this.y, when, 10.5, "R", INK); this.y += 15;
    pdf.text(M, this.y, fit([this.place, coords, m.tz].filter(Boolean).join("  ·  "), 9, W - 2 * M), 9, "R", MUTED); this.y += 13;
    const ay = { lahiri: "Lahiri", raman: "B.V. Raman", krishnamurti: "Krishnamurti", true_chitra: "True Chitra", fagan_bradley: "Fagan-Bradley", yukteshwar: "Yukteshwar" }[m.ayanamsa] || m.ayanamsa;
    pdf.text(M, this.y, `${ay} ayanamsa ${m.ayanamsa_str}  ·  ${m.node[0].toUpperCase() + m.node.slice(1)} node  ·  Whole-sign houses  ·  Vimshottari year ${D.vimshottari.year_days} days`, 9, "R", MUTED);
    this.y += 18;
    const moon = rows.Moon, sun = rows.Sun;
    const items = [["Lagna", `${D.asc.sign_name} ${D.asc.deg_str.slice(0, 6)}`], ["Moon", moon.sign_name], ["Nakshatra", `${moon.nakshatra} ${moon.pada}`],
      ["Sun", sun.sign_name], ["Tithi", P.tithi], ["Vara", P.vara], ["Yoga", P.yoga], ["Karana", P.karana]];
    const bw = (W - 2 * M) / 4;
    pdf.rrect(M, this.y, W - 2 * M, 62, 8, SOFT);
    items.forEach(([k, v], i) => { const cx = M + (i % 4) * bw + 12, cy = this.y + 18 + Math.floor(i / 4) * 28;
      pdf.text(cx, cy - 1, k.toUpperCase(), 6.6, "B", MUTED); pdf.text(cx, cy + 10, fit(v, 9.6, bw - 18, true), 9.6, "B"); });
    this.y += 80;

    const top = this.y, size = 282;
    pdf.text(M, top + 2, "D1 · Rasi", 10, "B"); pdf.text(M + size, top + 2, "Body, general life", 8, "R", MUTED, "r");
    drawChart(pdf, D, "D1", M, top + 12, size, this.style, true);
    const rx = M + size + 26, rw = W - M - rx; let yy = top + 2;
    const V = D.vimshottari, md = V.mahadashas.find(x => x.current);
    pdf.text(rx, yy, "Running dasha", 10, "B"); yy += 20;
    if (md) {
      const ad = md.sub.find(x => x.current), pd = ad ? ad.sub.find(x => x.current) : null;
      const chain = [[md.lord, "B", INK]];
      if (ad) chain.push(["  >  ", "R", MUTED], [ad.lord, "B", INK]);
      if (pd) chain.push(["  >  ", "R", MUTED], [pd.lord, "B", INK]);
      pdf.runs(rx, yy, chain, 15); yy += 16;
      for (const [lab, it] of [["Mahadasha", md], ["Antardasha", ad], ["Pratyantar", pd]]) {
        if (!it) continue;
        pdf.text(rx, yy + 8, lab, 8, "R", MUTED); pdf.text(rx + 62, yy + 8, it.lord, 8.5, "B");
        pdf.text(rx + rw, yy + 8, `${fdate(it.start)} - ${fdate(it.end)}`, 8, "R", MUTED, "r"); yy += 14;
      }
    } else { pdf.text(rx, yy, "Outside listed range", 9, "R", MUTED); yy += 14; }
    yy += 16;
    pdf.text(rx, yy, "Chara karakas", 10, "B"); pdf.text(rx + rw, yy, "7-planet scheme", 7.5, "R", MUTED, "r"); yy += 8;
    const K = D.karakas;
    for (const [k, lab] of [[K[0], "Atmakaraka"], [K[1], "Amatyakaraka"], [K[6], "Darakaraka"]]) {
      yy += 15; pdf.text(rx, yy, lab, 8, "R", MUTED); pdf.text(rx + 76, yy, k.planet, 9, "B", ncol(D, k.planet));
      pdf.text(rx + rw, yy, `${SS[rows[k.planet].sign]} ${k.deg}`, 8, "R", MUTED, "r");
    }
    yy += 26; pdf.text(rx, yy, "Day", 10, "B"); yy += 8;
    for (const [lab, v] of [["Sunrise", (P.sunrise || "-").slice(0, 5)], ["Sunset", (P.sunset || "-").slice(0, 5)], ["Vara lord", P.vara_lord],
      ["Moon phase", `${P.moon_phase_deg.toFixed(1)}° from Sun`]]) {
      yy += 15; pdf.text(rx, yy, lab, 8, "R", MUTED); pdf.text(rx + rw, yy, v, 8.5, "B", INK, "r");
    }
    yy += 22;
    pdf.runs(rx, yy, [["• ", "B", BEN], ["benefic     ", "R", MUTED], ["• ", "B", MAL], ["malefic", "R", MUTED]], 7.5);
    pdf.text(rx, yy + 11, "R after a planet = retrograde. Degrees within sign.", 7.5, "R", MUTED);

    this.y = top + 12 + size + 26;
    const gap = 24, s2 = (W - 2 * M - gap) / 2;
    [["D9"], ["D10"]].forEach(([code], i) => {
      const c = D.charts[code], x = M + i * (s2 + gap);
      pdf.text(x, this.y, `${code} · ${c.name}`, 10, "B"); pdf.text(x + s2, this.y, c.signifies, 8, "R", MUTED, "r");
      drawChart(pdf, D, code, x, this.y + 10, Math.min(s2, H - M - 34 - (this.y + 10)), this.style);
    });
  }

  planets() {
    const D = this.D; this.page();
    this.heading("Grahas", "Sidereal positions at birth");
    const cols = [["Graha", .11, "l"], ["Sign", .11, "l"], ["Degree", .1, "l"], ["Nakshatra", .15, "l"], ["N. lord", .08, "l"], ["House", .06, "c"],
      ["Dignity", .11, "l"], ["Nature", .08, "l"], ["Functional", .14, "l"], ["Flags", .06, "c"]];
    const a = D.asc;
    const rows = [[["Lagna", INK, "B"], a.sign_name, a.deg_str, `${a.nakshatra} ${a.pada}`, a.nak_lord, "1", "", "", "", a.vargottama ? "V" : ""]];
    for (const r of D.planets) {
      const p = r.name, fl = [["R", r.retro && p !== "Rahu" && p !== "Ketu"], ["C", r.combust], ["V", r.vargottama]].filter(x => x[1]).map(x => x[0]).join("");
      const dg = r.dignity, dc = ["Exalted", "Own sign", "Moolatrikona"].includes(dg) ? BEN : ["Debilitated", "Enemy"].includes(dg) ? MAL : MUTED;
      const f = D.functional[p];
      rows.push([[p, ncol(D, p), "B"], r.sign_name, r.deg_str, `${r.nakshatra} ${r.pada}`, r.nak_lord, String(r.house), [dg, dc], [D.nature[p], ncol(D, p)],
        [f.label.split(" (")[0], f.kind === "benefic" ? BEN : f.kind === "malefic" ? MAL : MUTED], fl]);
    }
    this.table(cols, rows);
    this.pdf.text(M, this.y + 11, `R retrograde  ·  C combust  ·  V vargottama  ·  Functional nature is a rule-based reading of the houses each graha rules for ${a.sign_name} lagna.`, 7.2, "R", MUTED);
    this.y += 14;

    this.heading("Bhavas", "Whole-sign houses, sign-based graha drishti");
    this.table([["House", .07, "c"], ["Sign", .13, "l"], ["Lord (in house)", .17, "l"], ["Occupants", .21, "l"], ["Benefic aspects", .21, "l"], ["Malefic aspects", .21, "l"]],
      D.houses.map(h => [[String(h.house), INK, "B"], h.sign_name, `${h.lord} (${h.lord_house})`, h.occupants.join(", ") || "-",
        [h.benefic_aspects.join(", ") || "-", BEN], [h.malefic_aspects.join(", ") || "-", MAL]]));

    this.heading("Drishti", "What each graha aspects");
    const rp = Object.fromEntries(D.planets.map(r => [r.name, r])), lag = D.asc.sign;
    this.table([["Graha", .12, "l"], ["From", .1, "l"], ["Aspects", .78, "l"]], PL.map(p => {
      const s = rp[p].sign;
      const parts = ASP[p].map(k => { const t = (s + k - 1) % 12, on = PL.filter(q => q !== p && rp[q].sign === t).map(q => AB[q]);
        return `${k}th -> H${mod(t - lag, 12) + 1} ${SS[t]}${on.length ? " (" + on.join(", ") + ")" : ""}`; });
      return [[p, ncol(D, p), "B"], `H${rp[p].house} ${SS[s]}`, parts.join("   ·   ")];
    }));

    this.need(150); this.y += 8;
    const top = this.y, half = (W - 2 * M - 24) / 2;
    ["Chara karakas", "Panchanga"].forEach((t, i) => { const x = M + i * (half + 24); this.pdf.text(x, top + 10, t, 12.5, "B"); this.pdf.line(x, top + 16, x + half, top + 16, INK, .8); });
    this.y = top + 20;
    this.table([["Karaka", .42, "l"], ["Graha", .3, "l"], ["Degree", .28, "l"]], D.karakas.map(k => [[k.role, INK, "B"], [k.planet, ncol(D, k.planet), "B"], k.deg]), { width: half });
    const end1 = this.y; this.y = top + 20;
    const P = D.panchanga;
    const prow = [["Tithi", P.tithi], ["Nakshatra", P.nakshatra], ["Yoga", P.yoga], ["Karana", P.karana], ["Vara", `${P.vara} (${P.vara_lord})`],
      ["Sunrise / Sunset", `${(P.sunrise || "-").slice(0, 5)} / ${(P.sunset || "-").slice(0, 5)}`], ["Moon from Sun", `${P.moon_phase_deg.toFixed(1)}°`]];
    this.table([["", .4, "l"], ["", .6, "l"]], prow.map(([a2, b]) => [[a2, MUTED], [b, INK, "B"]]), { head: false, x0: M + half + 24, width: half });
    this.pdf.text(M + half + 24 + 4, this.y + 11, "Vara counted from sunrise.", 7.2, "R", MUTED);
    this.y = Math.max(end1, this.y);
  }

  dasha() {
    const V = this.D.vimshottari; this.page();
    this.heading("Vimshottari dasha", `Moon in ${V.moon_nakshatra}  ·  balance at birth ${V.balance_str} of ${V.birth_lord}`);
    this.table([["Mahadasha", .25, "l"], ["From", .25, "l"], ["To", .25, "l"], ["", .25, "r"]], V.mahadashas.map(m => {
      const c = m.current ? ACC : INK; return [[m.lord, c, "B"], [fdate(m.start), c], [fdate(m.end), c], [m.current ? "running" : "", ACC, "B"]];
    }), { rh: 13.2 });
    this.label("Antardashas");
    const cw = (W - 2 * M - 2 * 18) / 3, bh = 10 * 10.6 + 8; let rowy = 0;
    V.mahadashas.forEach((m, i) => {
      const col = i % 3; if (col === 0) { this.need(bh + 6); rowy = this.y; }
      const x = M + col * (cw + 18); let yy = rowy;
      this.pdf.text(x, yy + 8, `${m.lord} mahadasha`, 8.4, "B", m.current ? ACC : INK);
      this.pdf.text(x + cw, yy + 8, m.start.slice(0, 4) + "-" + m.end.slice(0, 4), 7.5, "R", MUTED, "r");
      yy += 12; this.pdf.line(x, yy, x + cw, yy, FAINT, .5);
      for (const a of m.sub) {
        yy += 10.6; const c = a.current ? ACC : INK, f = a.current ? "B" : "R";
        this.pdf.text(x, yy - 2, `${AB[m.lord]}-${AB[a.lord]}`, 7.8, f, c);
        this.pdf.text(x + cw, yy - 2, `${fdate(a.start)}  to  ${fdate(a.end)}`, 7.4, f, a.current ? c : MUTED, "r");
      }
      if (col === 2 || i === V.mahadashas.length - 1) this.y = rowy + bh + 6;
    });
    const md = V.mahadashas.find(x => x.current), ad = md && md.sub.find(x => x.current);
    if (ad) {
      this.label(`Pratyantardashas in ${md.lord} - ${ad.lord}`);
      this.table([["Period", .25, "l"], ["From", .25, "l"], ["To", .25, "l"], ["", .25, "r"]], ad.sub.map(p => {
        const c = p.current ? ACC : INK;
        return [[`${AB[md.lord]}-${AB[ad.lord]}-${AB[p.lord]}`, c, p.current ? "B" : "R"], [fdate(p.start), c], [fdate(p.end), c], [p.current ? "running" : "", ACC, "B"]];
      }), { rh: 13 });
    }
  }

  vargas() {
    const D = this.D, codes = D.chart_order.filter(k => !["D1", "D9", "D10"].includes(k));
    this.page(); this.heading("Divisional charts", "Shodashavarga and beyond, Parashara rules");
    const n = 4, rowsN = Math.ceil(codes.length / n);
    const sz = Math.min((W - 2 * M - 14 * (n - 1)) / n, (H - M - 22 - this.y) / rowsN - 27), gap = (W - 2 * M - n * sz) / (n - 1);
    let rowy = 0;
    codes.forEach((k, i) => {
      if (i % n === 0) { this.need(sz + 24); rowy = this.y; }
      const x = M + (i % n) * (sz + gap), c = D.charts[k];
      const nw = this.pdf.text(x, rowy + 9, `${k} ${c.name}`, 8.2, "B");
      this.pdf.text(x + sz, rowy + 9, fit(c.signifies, 6.8, sz - nw - 8), 6.8, "R", MUTED, "r");
      drawChart(this.pdf, D, k, x, rowy + 14, sz, this.style);
      if (i % n === n - 1 || i === codes.length - 1) this.y = rowy + sz + 26;
    });
  }

  placement() {
    const D = this.D; this.page();
    this.heading("Sign placements across vargas", "Green = exalted / own sign, red = debilitated");
    const codes = D.chart_order;
    const rows = [[["Lagna", INK, "B"], ...codes.map(k => SS[D.charts[k].lagna])]];
    for (const p of PL) rows.push([[p, ncol(D, p), "B"], ...codes.map(k => { const c = D.charts[k], dg = c.dig[p];
      return [SS[c.planets[p]], ["Exalted", "Own sign"].includes(dg) ? BEN : dg === "Debilitated" ? MAL : INK]; })]);
    this.table([["", .1, "l"], ...codes.map(k => [k, .9 / codes.length, "c"])], rows, { size: 7.6, rh: 15 });

    this.heading("Who aspects whom", "Number = aspect counted from the aspecting graha");
    const rp = Object.fromEntries(D.planets.map(r => [r.name, r]));
    this.table([["Aspecting", .14, "l"], ...PL.map(p => [AB[p], .086, "c"]), ["As", .086, "c"]], PL.map(f => [[f, ncol(D, f), "B"], ...[...PL, "Lagna"].map(t => {
      if (t === f) return ["-", FAINT];
      const a = D.aspects.find(x => x.from === f && (t === "Lagna" ? x.lagna_aspected : x.targets.includes(t)));
      const conj = t !== "Lagna" && rp[t].sign === rp[f].sign;
      return a ? [a.type.replace("th", ""), ncol(D, f), "B"] : conj ? ["conj", MUTED] : "";
    })]), { size: 8, rh: 15 });

    this.heading("Natural and functional nature");
    this.table([["Graha", .14, "l"], ["Natural", .12, "l"], ["Functional", .5, "l"], ["Rules", .12, "l"], ["In house", .12, "c"]], D.planets.map(r => {
      const f = D.functional[r.name];
      return [[r.name, INK, "B"], [D.nature[r.name], ncol(D, r.name)], [f.label, f.kind === "benefic" ? BEN : f.kind === "malefic" ? MAL : MUTED],
        f.houses.join(", ") || "-", String(r.house)];
    }));
    this.y += 18; this.need(40);
    for (const ln of ["Natural benefics: Jupiter, Venus, waxing Moon (84°-276° from the Sun) and unafflicted Mercury.",
      "Calculated with the Swiss Ephemeris (Moshier). Independent software, not affiliated with Jagannatha Hora."]) {
      this.pdf.text(M, this.y, ln, 7.4, "R", MUTED); this.y += 11;
    }
  }

  footers() {
    const n = this.pdf.pages.length;
    this.pdf.pages.forEach((ops, i) => {
      this.pdf.ops = ops;
      this.pdf.line(M, H - M + 4, W - M, H - M + 4, RULE, .5);
      this.pdf.text(M, H - M + 16, fit(this.title, 7.5, 260) + "  ·  Jo Likhya Kartar", 7.5, "R", MUTED);
      this.pdf.text(W - M, H - M + 16, `${i + 1} / ${n}`, 7.5, "R", MUTED, "r");
    });
  }
  build() { this.cover(); this.planets(); this.dasha(); this.vargas(); this.placement(); this.footers(); return this.pdf.build(this.title + " - Kundali"); }
}

export function buildReport(D, place = "", style = "north") { return new Report(D, place, style === "south" ? "south" : "north").build(); }
