// Jo Likhya Kartar — kundali PDF report, built on the device.
// A port of report.py: a tiny PDF writer (Helvetica core fonts, vector charts) and the same layout.
// Hindi and Punjabi: text is shaped with HarfBuzz and set in embedded Noto Sans Devanagari / Gurmukhi.
import { T as TR, ABBR as IAB, signName, dur } from "./i18n.js";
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

// ---- Indic text (loaded on demand by ready(lang))
const CUR = { lang: "en" };
let IND = null;
const IRE = /[\u0900-\u0A7F]/, IRUN = /([\u0900-\u0A7F\u200C\u200D]+(?:[ \u00A0]+[\u0900-\u0A7F\u200C\u200D]+)*)/;
const FONT_FILES = { hi: ["NotoSansDevanagari-Regular.ttf", "NotoSansDevanagari-Bold.ttf", "NotoSansDevanagari"], pa: ["NotoSansGurmukhi-Regular.ttf", "NotoSansGurmukhi-Bold.ttf", "NotoSansGurmukhi"] };
export async function ready(lang, { base = new URL("./", import.meta.url).href, load } = {}) {
  if (!lang || lang === "en" || !FONT_FILES[lang]) return;
  if (IND && IND.lang === lang) return;
  const hb = await import("./hb.js");
  const get = load || (async f => { const r = await fetch(base + "fonts/" + f); if (!r.ok) throw new Error("font " + f); return new Uint8Array(await r.arrayBuffer()); });
  const mk = async (f, weight) => {
    const bytes = await get(f), face = new hb.Face(new hb.Blob(bytes)), font = new hb.Font(face);
    let flate = null;
    try { if (typeof CompressionStream !== "undefined") flate = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate"))).arrayBuffer()); } catch { flate = null; }
    return { bytes, flate, font, upem: face.upem, cache: new Map(), name: `${FONT_FILES[lang][2]}-${weight}` };
  };
  const [R, B] = await Promise.all([mk(FONT_FILES[lang][0], "Regular"), mk(FONT_FILES[lang][1], "Bold")]);
  IND = { lang, hb, R, B };
}
function shapeRun(t, bold) {
  const F = bold ? IND.B : IND.R; let r = F.cache.get(t); if (r) return r;
  const buf = new IND.hb.Buffer(); buf.addText(t); buf.guessSegmentProperties(); IND.hb.shape(F.font, buf);
  const g = buf.getGlyphInfosAndPositions();
  r = { F, glyphs: g.map(x => ({ g: x.codepoint, ax: x.xAdvance, dx: x.xOffset, dy: x.yOffset })), adv: g.reduce((a, x) => a + x.xAdvance, 0) / F.upem };
  F.cache.set(t, r); return r;
}
const splitRuns = s => s.split(IRUN).filter(x => x !== "").map(t => ({ t, ind: IRE.test(t) }));
const hasInd = s => !!IND && IRE.test(s);
const tr = s => CUR.lang === "en" ? s : TR(s, CUR.lang);
function measure(s, size, bold = false) {
  s = String(s ?? ""); if (!hasInd(s)) return textWidth(s, size, bold);
  return splitRuns(s).reduce((w, r) => w + (r.ind ? shapeRun(r.t, bold).adv * size : textWidth(r.t, size, bold)), 0);
}
function fitX(s, size, maxw, bold = false, raw = false) {
  s = raw ? String(s ?? "") : tr(s); if (!hasInd(s)) return fit(s, size, maxw, bold);
  if (measure(s, size, bold) <= maxw) return s;
  let a = Array.from(s); while (a.length && measure(a.join("") + "...", size, bold) > maxw) a.pop();
  return a.join("").trimEnd() + "...";
}
function wrap(s, size, maxw, bold = false) {
  const words = String(s).split(/\s+/), lines = []; let cur = "";
  for (const w of words) { const t = cur ? cur + " " + w : w; if (measure(t, size, bold) > maxw && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}
const ssx = s => CUR.lang === "en" ? SS[s] : signName(s, CUR.lang);
const abx = p => CUR.lang === "en" ? (AB[p] || p) : IAB[CUR.lang][p];

class PDF {
  constructor() { this.pages = []; this.ops = null; this.used = { R: new Set(), B: new Set() }; }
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
  text(x, y, s, size = 9, font = "R", color = INK, align = "l", raw = false) {
    s = raw ? String(s ?? "") : tr(s);
    if (hasInd(s)) return this.itext(x, y, s, size, font, color, align);
    s = clean(s); if (!s) return 0;
    const tw = textWidth(s, size, font === "B");
    if (align === "c") x -= tw / 2; else if (align === "r") x -= tw;
    const esc = bytes(s).map(b => b === 92 ? "\\\\" : b === 40 ? "\\(" : b === 41 ? "\\)" : String.fromCharCode(b)).join("");
    this.fill(color);
    this.ops.push(`BT /${{ R: "F1", B: "F2", I: "F3" }[font]} ${f2(size)} Tf ${f2(x)} ${f2(this.Y(y))} Td (${esc}) Tj ET`);
    return tw;
  }
  itext(x, y, s, size, font, color, align) {
    const bold = font === "B", tw = measure(s, size, bold);
    if (align === "c") x -= tw / 2; else if (align === "r") x -= tw;
    for (const r of splitRuns(s)) {
      if (!r.ind) { x += this.text(x, y, r.t, size, font, color, "l", true); continue; }
      const sh = shapeRun(r.t, bold), k = size / sh.F.upem, used = this.used[bold ? "B" : "R"];
      let op = `BT /${bold ? "F5" : "F4"} ${f2(size)} Tf`, gx = x;
      for (const q of sh.glyphs) { op += ` 1 0 0 1 ${f2(gx + q.dx * k)} ${f2(this.Y(y) + q.dy * k)} Tm <${q.g.toString(16).padStart(4, "0")}> Tj`; gx += q.ax * k; used.add(q.g); }
      this.fill(color); this.ops.push(op + " ET"); x = gx;
    }
    return tw;
  }
  runs(x, y, parts, size = 9, align = "l", gap = 0) {
    parts = parts.map(([t, f, c, raw]) => [raw ? String(t) : tr(t), f, c]);
    const total = parts.reduce((a, [t, f]) => a + measure(t, size, f === "B"), 0) + gap * (parts.length - 1);
    if (align === "c") x -= total / 2; else if (align === "r") x -= total;
    for (const [t, f, c] of parts) x += this.text(x, y, t, size, f, c, "l", true) + gap;
    return total;
  }
  build(title = "") {
    const objs = [], add = s => { objs.push(s); return objs.length; };
    const cat = add(""), pagesId = add("");
    const fnt = n => add(`<< /Type /Font /Subtype /Type1 /BaseFont /${n} /Encoding /WinAnsiEncoding >>`);
    const f1 = fnt("Helvetica"), fb = fnt("Helvetica-Bold"), fi = fnt("Helvetica-Oblique");
    let extra = "";
    if (IND && (this.used.R.size || this.used.B.size)) {
      const bin = u => { let o = ""; for (let i = 0; i < u.length; i += 8192) o += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return o; };
      const t0 = (F, used) => {
        const data = F.flate || F.bytes;
        const ff = add(`<< /Length ${data.length} /Length1 ${F.bytes.length}${F.flate ? " /Filter /FlateDecode" : ""} >>\nstream\n${bin(data)}\nendstream`);
        const fd = add(`<< /Type /FontDescriptor /FontName /${F.name} /Flags 32 /FontBBox [-600 -450 1700 1150] /ItalicAngle 0 /Ascent 1069 /Descent -493 /CapHeight 714 /StemV 80 /FontFile2 ${ff} 0 R >>`);
        const w = [...used].sort((a, b) => a - b).map(g => `${g} [${Math.round(F.font.glyphHAdvance(g) * 1000 / F.upem)}]`).join(" ");
        const cid = add(`<< /Type /Font /Subtype /CIDFontType2 /BaseFont /${F.name} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${fd} 0 R /DW 1000 /W [${w}] /CIDToGIDMap /Identity >>`);
        return add(`<< /Type /Font /Subtype /Type0 /BaseFont /${F.name} /Encoding /Identity-H /DescendantFonts [${cid} 0 R] >>`);
      };
      if (this.used.R.size) extra += ` /F4 ${t0(IND.R, this.used.R)} 0 R`;
      if (this.used.B.size) extra += ` /F5 ${t0(IND.B, this.used.B)} 0 R`;
    }
    const kids = [];
    for (const ops of this.pages) {
      const data = ops.join("\n");
      const cs = add(`<< /Length ${data.length} >>\nstream\n${data}\nendstream`);
      kids.push(add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${f2(W)} ${f2(H)}] /Contents ${cs} 0 R /Resources << /Font << /F1 ${f1} 0 R /F2 ${fb} 0 R /F3 ${fi} 0 R${extra} >> >> >>`));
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
function fdate(s) { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s); return !m ? s : CUR.lang === "en" ? `${m[3]} ${MON[+m[2] - 1]} ${m[1]}` : `${m[3]}-${m[2]}-${m[1]}`; }
const LOC = {
  hi: { flags: s => `R वक्री  ·  C अस्त  ·  V वर्गोत्तम  ·  कार्यात्मक स्वभाव ${s} लग्न के भावों के स्वामित्व के नियमों पर आधारित है।`,
    vimsub: (n, l, b) => `चंद्र नक्षत्र ${n}  ·  जन्म के समय ${l} दशा शेष ${b}`, praty: (a, b) => `${a}-${b} में प्रत्यंतर दशाएँ`,
    node: l => `पाप समान (छाया ग्रह); राशि स्वामी ${l} का फल देता है`, house: "भाव" },
  pa: { flags: s => `R ਵੱਕਰੀ  ·  C ਅਸਤ  ·  V ਵਰਗੋਤਮ  ·  ਕਾਰਜੀ ਸੁਭਾਅ ${s} ਲਗਨ ਦੇ ਭਾਵਾਂ ਦੀ ਮਾਲਕੀ ਦੇ ਨਿਯਮਾਂ ਤੇ ਅਧਾਰਿਤ ਹੈ।`,
    vimsub: (n, l, b) => `ਚੰਦਰ ਨਕਸ਼ੱਤਰ ${n}  ·  ਜਨਮ ਸਮੇਂ ${l} ਦਸ਼ਾ ਬਾਕੀ ${b}`, praty: (a, b) => `${a}-${b} ਵਿੱਚ ਪ੍ਰਤਿਅੰਤਰ ਦਸ਼ਾਵਾਂ`,
    node: l => `ਪਾਪ ਵਾਂਗ (ਛਾਇਆ ਗ੍ਰਹਿ); ਰਾਸ਼ੀ ਸੁਆਮੀ ${l} ਦਾ ਫਲ ਦਿੰਦਾ ਹੈ`, house: "ਭਾਵ" },
};
const L = () => LOC[CUR.lang];
const ncol = (D, p) => D.nature[p] === "benefic" ? BEN : MAL;
const mod = (a, n) => ((a % n) + n) % n;

function drawChart(pdf, D, code, x, y, size, style = "north", detail = false) {
  const c = D.charts[code], lag = c.lagna, rows = Object.fromEntries(D.planets.map(r => [r.name, r]));
  const toks = Array.from({ length: 12 }, () => []);
  toks[lag].push([abx("As") + (detail ? ` ${Math.trunc(D.asc.deg)}°` : ""), INK, "B"]);
  for (const p of PL) {
    const r = rows[p], rr = detail && r.retro && p !== "Rahu" && p !== "Ketu" ? "R" : "", dg = detail ? ` ${Math.trunc(r.deg)}°` : "";
    toks[c.planets[p]].push([abx(p) + rr + dg, ncol(D, p), "B"]);
  }
  const fs = size * (detail ? 0.037 : 0.043), lh = fs * 1.22;
  const block = (tk, cx, cy, per) => {
    if (!tk.length) return; const lines = []; for (let i = 0; i < tk.length; i += per) lines.push(tk.slice(i, i + per));
    const y0 = cy - (lines.length - 1) * lh / 2 + fs * 0.35;
    lines.forEach((ln, i) => pdf.runs(cx, y0 + i * lh, ln.map(([t, col, f]) => [t, f, col, true]), fs, "c", fs * 0.45));
  };
  if (style === "south") {
    const cell = size / 4;
    for (let s = 0; s < 12; s++) { const [gx, gy] = SOUTH[s]; pdf.rect(x + gx * cell, y + gy * cell, cell, cell, null, FAINT, 0.7); }
    const [gx, gy] = SOUTH[lag];
    pdf.line(x + gx * cell, y + gy * cell + cell * .24, x + gx * cell + cell * .24, y + gy * cell, ACC, 1.2);
    pdf.text(x + size / 2, y + size / 2 + 3, `${c.code} ${c.name}`, fs * 1.05, "B", FAINT, "c");
    for (let s = 0; s < 12; s++) {
      const [gx, gy] = SOUTH[s], cx = x + gx * cell + cell / 2, cy = y + gy * cell + cell / 2;
      pdf.text(x + gx * cell + cell - 3, y + gy * cell + cell - 3, ssx(s), fs * .62, "R", MUTED, "r", true);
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
  constructor(D, place, style, opts = {}) {
    this.D = D; this.place = place; this.style = style; this.pdf = new PDF(); this.y = 0; this.title = D.meta.name || "Untitled chart";
    const lang = opts.lang && opts.lang !== "en" && IND && IND.lang === opts.lang ? opts.lang : "en";
    this.lang = lang; this.brand = opts.brand && opts.brand.name ? opts.brand : null; this.extras = opts.extras || null;
  }
  page() { this.pdf.newPage(); this.y = M; }
  need(h) { if (this.y + h > H - M - 22) this.page(); }
  heading(s, sub = "") {
    this.need(40); this.y += 8; this.pdf.text(M, this.y + 10, s, 12.5, "B");
    if (sub) this.pdf.text(W - M, this.y + 10, sub, 8.5, "R", MUTED, "r");
    this.y += 16; this.pdf.line(M, this.y, W - M, this.y, INK, 0.8); this.y += 4;
  }
  label(s) { this.need(24); this.y += 10; this.pdf.text(M, this.y + 8, tr(s).toUpperCase(), 7.2, "B", MUTED, "l", true); this.y += 14; }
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
        s = fitX(s, size, ws[i] - 8, font === "B");
        this.pdf.text(tx(xx, ws[i], al), this.y + rh * .66, s, size, font, colr, al, true); xx += ws[i];
      });
      this.y += rh; this.pdf.line(x0, this.y, x0 + width, this.y, RULE, .4);
    }
  }

  cover() {
    const D = this.D, pdf = this.pdf, m = D.meta, P = D.panchanga, rows = Object.fromEntries(D.planets.map(r => [r.name, r]));
    this.page();
    const now = new Date();
    const en = this.lang === "en", prepared = en ? `${pad2(now.getDate())} ${MON[now.getMonth()]} ${now.getFullYear()}` : `${pad2(now.getDate())}-${pad2(now.getMonth() + 1)}-${now.getFullYear()}`;
    pdf.text(M, this.y + 8, en ? `JANAM KUNDALI  ·  PREPARED ${prepared.toUpperCase()}` : `${tr("Janam Kundali")}  ·  ${tr("Prepared")} ${prepared}`, 7.5, "B", MUTED, "l", true);
    const b = this.brand;
    if (b) pdf.runs(W - M, this.y + 8, [[b.name, "B", INK, true], ...[b.title, b.phone, b.web].filter(Boolean).map(t => ["  ·  " + t, "R", MUTED, true])], 7.5, "r");
    else pdf.text(W - M, this.y + 8, "Jo Likhya Kartar", 7.5, "R", MUTED, "r", true);
    this.y += 36;
    pdf.text(M, this.y, fitX(this.title, 26, W - 2 * M, true, true), 26, "B", INK, "l", true);
    this.y += 20;
    let when;
    const lm = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})/.exec(m.local);
    if (lm) { const dow = (new Date(Date.UTC(+lm[1], +lm[2] - 1, +lm[3])).getUTCDay() + 6) % 7;
      when = `${DAYS[dow]}, ${lm[3]} ${MONTH[+lm[2] - 1]} ${lm[1]}  ·  ${lm[4]}:${lm[5]}:${lm[6]}`; } else when = `${m.date} ${m.time}`;
    const lat = +m.lat, lon = +m.lon;
    const coords = `${Math.abs(lat).toFixed(4)}° ${lat >= 0 ? "N" : "S"}, ${Math.abs(lon).toFixed(4)}° ${lon >= 0 ? "E" : "W"}`;
    pdf.text(M, this.y, when, 10.5, "R", INK); this.y += 15;
    pdf.text(M, this.y, fitX([this.place, coords, m.tz].filter(Boolean).join("  ·  "), 9, W - 2 * M, false, true), 9, "R", MUTED, "l", true); this.y += 13;
    const ay = { lahiri: "Lahiri", raman: "B.V. Raman", krishnamurti: "Krishnamurti", true_chitra: "True Chitra", fagan_bradley: "Fagan-Bradley", yukteshwar: "Yukteshwar" }[m.ayanamsa] || m.ayanamsa;
    pdf.text(M, this.y, `${ay} ayanamsa ${m.ayanamsa_str}  ·  ${m.node[0].toUpperCase() + m.node.slice(1)} node  ·  Whole-sign houses  ·  Dasha year ${D.vimshottari.year_label || D.vimshottari.year_days + " days"}`, 9, "R", MUTED);
    this.y += 18;
    const moon = rows.Moon, sun = rows.Sun;
    const items = [["Lagna", `${D.asc.sign_name} ${D.asc.deg_str.slice(0, 6)}`], ["Moon", moon.sign_name], ["Nakshatra", `${moon.nakshatra} ${moon.pada}`],
      ["Sun", sun.sign_name], ["Tithi", P.tithi], ["Vara", P.vara], ["Yoga", P.yoga], ["Karana", P.karana]];
    const bw = (W - 2 * M) / 4;
    pdf.rrect(M, this.y, W - 2 * M, 62, 8, SOFT);
    items.forEach(([k, v], i) => { const cx = M + (i % 4) * bw + 12, cy = this.y + 18 + Math.floor(i / 4) * 28;
      pdf.text(cx, cy - 1, tr(k).toUpperCase(), 6.6, "B", MUTED, "l", true); pdf.text(cx, cy + 10, fitX(v, 9.6, bw - 18, true), 9.6, "B", INK, "l", true); });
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
      pdf.text(rx + rw, yy, `${ssx(rows[k.planet].sign)} ${k.deg}`, 8, "R", MUTED, "r", true);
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
    this.pdf.text(M, this.y + 11, this.lang === "en" ? `R retrograde  ·  C combust  ·  V vargottama  ·  Functional nature is a rule-based reading of the houses each graha rules for ${a.sign_name} lagna.` : L().flags(tr(a.sign_name)), 7.2, "R", MUTED, "l", true);
    this.y += 14;

    this.heading("Bhavas", "Whole-sign houses, sign-based graha drishti");
    this.table([["House", .07, "c"], ["Sign", .13, "l"], ["Lord (in house)", .17, "l"], ["Occupants", .21, "l"], ["Benefic aspects", .21, "l"], ["Malefic aspects", .21, "l"]],
      D.houses.map(h => [[String(h.house), INK, "B"], h.sign_name, `${h.lord} (${h.lord_house})`, h.occupants.join(", ") || "-",
        [h.benefic_aspects.join(", ") || "-", BEN], [h.malefic_aspects.join(", ") || "-", MAL]]));

    this.heading("Drishti", "What each graha aspects");
    const rp = Object.fromEntries(D.planets.map(r => [r.name, r])), lag = D.asc.sign;
    this.table([["Graha", .12, "l"], ["From", .1, "l"], ["Aspects", .78, "l"]], PL.map(p => {
      const s = rp[p].sign;
      const parts = ASP[p].map(k => { const t = (s + k - 1) % 12, on = PL.filter(q => q !== p && rp[q].sign === t).map(q => abx(q));
        const en = this.lang === "en", hh = mod(t - lag, 12) + 1, onx = on.length ? " (" + on.join(", ") + ")" : "";
        return en ? `${k}th -> H${hh} ${SS[t]}${onx}` : `${k} -> ${L().house} ${hh} ${ssx(t)}${onx}`; });
      return [[p, ncol(D, p), "B"], this.lang === "en" ? `H${rp[p].house} ${SS[s]}` : `${L().house} ${rp[p].house} ${ssx(s)}`, parts.join("   ·   ")];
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
    this.heading("Vimshottari dasha", this.lang === "en" ? `Moon in ${V.moon_nakshatra}  ·  balance at birth ${V.balance_str} of ${V.birth_lord}` : L().vimsub(tr(V.moon_nakshatra), tr(V.birth_lord), dur(V.balance_str, this.lang)));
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
        this.pdf.text(x, yy - 2, `${abx(m.lord)}-${abx(a.lord)}`, 7.8, f, c, "l", true);
        this.pdf.text(x + cw, yy - 2, `${fdate(a.start)}${this.lang === "en" ? "  to  " : "  –  "}${fdate(a.end)}`, 7.4, f, a.current ? c : MUTED, "r", true);
      }
      if (col === 2 || i === V.mahadashas.length - 1) this.y = rowy + bh + 6;
    });
    const md = V.mahadashas.find(x => x.current), ad = md && md.sub.find(x => x.current);
    if (ad) {
      this.label(this.lang === "en" ? `Pratyantardashas in ${md.lord} - ${ad.lord}` : L().praty(tr(md.lord), tr(ad.lord)));
      this.table([["Period", .25, "l"], ["From", .25, "l"], ["To", .25, "l"], ["", .25, "r"]], ad.sub.map(p => {
        const c = p.current ? ACC : INK;
        return [[`${abx(md.lord)}-${abx(ad.lord)}-${abx(p.lord)}`, c, p.current ? "B" : "R"], [fdate(p.start), c], [fdate(p.end), c], [p.current ? "running" : "", ACC, "B"]];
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
      this.pdf.text(x + sz, rowy + 9, fitX(c.signifies, 6.8, sz - nw - 8), 6.8, "R", MUTED, "r", true);
      drawChart(this.pdf, D, k, x, rowy + 14, sz, this.style);
      if (i % n === n - 1 || i === codes.length - 1) this.y = rowy + sz + 26;
    });
  }

  placement() {
    const D = this.D; this.page();
    this.heading("Sign placements across vargas", "Green = exalted / own sign, red = debilitated");
    const codes = D.chart_order;
    const rows = [[["Lagna", INK, "B"], ...codes.map(k => ssx(D.charts[k].lagna))]];
    for (const p of PL) rows.push([[p, ncol(D, p), "B"], ...codes.map(k => { const c = D.charts[k], dg = c.dig[p];
      return [ssx(c.planets[p]), ["Exalted", "Own sign"].includes(dg) ? BEN : dg === "Debilitated" ? MAL : INK]; })]);
    this.table([["", .1, "l"], ...codes.map(k => [k, .9 / codes.length, "c"])], rows, { size: this.lang === "en" ? 7.6 : 6.4, rh: 15 });

    this.heading("Who aspects whom", "Number = aspect counted from the aspecting graha");
    const rp = Object.fromEntries(D.planets.map(r => [r.name, r]));
    this.table([["Aspecting", .14, "l"], ...PL.map(p => [abx(p), .086, "c"]), [abx("As"), .086, "c"]], PL.map(f => [[f, ncol(D, f), "B"], ...[...PL, "Lagna"].map(t => {
      if (t === f) return ["-", FAINT];
      const a = D.aspects.find(x => x.from === f && (t === "Lagna" ? x.lagna_aspected : x.targets.includes(t)));
      const conj = t !== "Lagna" && rp[t].sign === rp[f].sign;
      return a ? [a.type.replace("th", ""), ncol(D, f), "B"] : conj ? ["conj", MUTED] : "";
    })]), { size: 8, rh: 15 });

    this.heading("Natural and functional nature");
    this.table([["Graha", .14, "l"], ["Natural", .12, "l"], ["Functional", .5, "l"], ["Rules", .12, "l"], ["In house", .12, "c"]], D.planets.map(r => {
      const f = D.functional[r.name];
      const lab = this.lang !== "en" && f.label.startsWith("Acts as malefic") ? L().node(tr(r.sign_lord)) : f.label;
      return [[r.name, INK, "B"], [D.nature[r.name], ncol(D, r.name)], [lab, f.kind === "benefic" ? BEN : f.kind === "malefic" ? MAL : MUTED],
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
      const b = this.brand, by = b ? [b.name, b.phone, b.web].filter(Boolean).join("  ·  ") : "Jo Likhya Kartar";
      this.pdf.text(M, H - M + 16, fitX(this.title + "  ·  " + by, 7.5, W - 2 * M - 40, false, true), 7.5, "R", MUTED, "l", true);
      this.pdf.text(W - M, H - M + 16, `${i + 1} / ${n}`, 7.5, "R", MUTED, "r");
    });
  }
  yogas() {
    const ex = this.extras; if (!ex || (!ex.yogas && !ex.ashtaka)) return;
    this.page();
    if (ex.yogas) {
      this.heading("Yogas", "Combinations found in the chart");
      if (!ex.yogas.length) { this.pdf.text(M, this.y + 14, "No classical combinations found.", 9, "R", MUTED); this.y += 22; }
      const ww = W - 2 * M - 150;
      for (const y of ex.yogas) {
        const lines = wrap(y.why, 7.8, ww), h = Math.max(30, 13 + lines.length * 10 + 6); this.need(h);
        const tone = y.tone === "bad" ? MAL : y.tone === "mixed" ? MUTED : BEN;
        this.pdf.text(M, this.y + 12, fitX(y.name, 9, 140, true), 9, "B", tone, "l", true);
        this.pdf.text(M, this.y + 23, y.cat, 7.2, "R", MUTED);
        lines.forEach((ln, i) => this.pdf.text(M + 150, this.y + 12 + i * 10, ln, 7.8, "R", INK, "l", true));
        this.y += h; this.pdf.line(M, this.y - 4, W - M, this.y - 4, RULE, .4);
      }
      this.pdf.text(M, this.y + 8, "Yogas are read from rules; weigh them with dasha and the strength of the planets involved.", 7.2, "R", MUTED); this.y += 16;
    }
    if (ex.ashtaka) {
      const A = ex.ashtaka, lag = this.D.asc.sign; this.need(220);
      this.heading("Ashtakavarga", "Bindus per sign, out of 337");
      const cols = [["", .16, "l"], ...SS.map((_, s) => [ssx(s), .065, "c"]), ["Total", .06, "c"]];
      const rows = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"].map(p => [[p, ncol(this.D, p), "B"], ...A.bav[p].map(String), [String(A.bav[p].reduce((a, b) => a + b, 0)), INK, "B"]]);
      rows.push([["Sarvashtakavarga", INK, "B"], ...A.sav.map(v => [String(v), v >= 28 ? BEN : v < 25 ? MAL : INK, "B"]), [String(A.sav.reduce((a, b) => a + b, 0)), INK, "B"]]);
      this.table(cols, rows, { size: this.lang === "en" ? 8 : 7, rh: 15 });
      this.pdf.text(M, this.y + 11, this.lang === "en" ? `Lagna is ${SIGNS[lag]}. 28 or more bindus in a sign is strong, under 25 is weak.` : `${tr("Lagna")}: ${ssx(lag)}  ·  28+ = ${tr("Strength")}`, 7.2, "R", MUTED, "l", true); this.y += 16;
    }
  }
  build() {
    CUR.lang = this.lang;
    try { this.cover(); this.planets(); this.dasha(); this.yogas(); this.vargas(); this.placement(); this.footers(); return this.pdf.build(this.title + " - Kundali"); }
    finally { CUR.lang = "en"; }
  }
}

// Consultation summary: one or two pages with the birth details, D1 and D9, the points discussed and the session notes.
class Summary extends Report {
  build(sections, notes) {
    CUR.lang = this.lang;
    try {
      const pdf = this.pdf, D = this.D, m = D.meta, now = new Date(); this.page();
      const b = this.brand;
      pdf.text(M, this.y + 8, `CONSULTATION SUMMARY  ·  ${pad2(now.getDate())} ${MON[now.getMonth()]} ${now.getFullYear()}`, 7.5, "B", MUTED, "l", true);
      if (b) pdf.runs(W - M, this.y + 8, [[b.name, "B", INK, true], ...[b.title, b.phone, b.web].filter(Boolean).map(t => ["  ·  " + t, "R", MUTED, true])], 7.5, "r");
      this.y += 34; pdf.text(M, this.y, fitX(this.title, 22, W - 2 * M, true, true), 22, "B", INK, "l", true); this.y += 17;
      pdf.text(M, this.y, fitX(`${fdate(m.date)} · ${m.time.slice(0, 5)} · ${this.place || ""}`, 9.5, W - 2 * M, false, true), 9.5, "R", MUTED, "l", true); this.y += 14;
      const sz = (W - 2 * M - 20) / 2;
      ["D1", "D9"].forEach((code, i) => { const x = M + i * (sz + 20); pdf.text(x, this.y + 10, `${code} · ${D.charts[code].name}`, 8, "B", MUTED); drawChart(pdf, D, code, x, this.y + 16, sz, this.style, false); });
      this.y += sz + 30;
      for (const sec of sections) {
        this.need(40); this.label(sec.h);
        for (const ln of sec.lines) { const ls = wrap(ln, 9, W - 2 * M - 10); this.need(ls.length * 12 + 4);
          ls.forEach((l, i) => { if (!i) pdf.text(M, this.y + 9, "•", 9, "R", MUTED, "l", true); pdf.text(M + 10, this.y + 9, l, 9, "R", INK, "l", true); this.y += 12; }); this.y += 2; }
      }
      if (notes && notes.trim()) { this.need(40); this.label("Notes from the session");
        for (const para of notes.trim().split(/\n+/)) { const ls = wrap(para, 9.5, W - 2 * M); this.need(ls.length * 13 + 6); ls.forEach(l => { pdf.text(M, this.y + 10, l, 9.5, "R", INK, "l", true); this.y += 13; }); this.y += 5; } }
      this.footers(); return pdf.build(this.title + " - Consultation");
    } finally { CUR.lang = "en"; }
  }
}
export function buildSummary(D, place = "", style = "north", opts = {}, sections = [], notes = "") { return new Summary(D, place, style === "south" ? "south" : "north", opts).build(sections, notes); }

export function buildReport(D, place = "", style = "north", opts = {}) { return new Report(D, place, style === "south" ? "south" : "north", opts).build(); }
