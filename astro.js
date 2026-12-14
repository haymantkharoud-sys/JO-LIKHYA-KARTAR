// Jo Likhya Kartar — advanced calculations (shared by the Mac and iPhone apps).
// Everything here takes a computed chart D (engine.compute output) and returns plain data.
import * as E from "./engine.js";

export const SIGNS = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
export const PL = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"];
export const SEVEN = PL.slice(0, 7);
const SL = E.SIGN_LORD, VO = E.VIM_ORDER, VY = E.VIM_YEARS, NAKS = E.NAKSHATRAS;
const mod = (a, n) => ((a % n) + n) % n, DAY = 86400000, YD = 365.25, NSPAN = 360 / 27;
const countR = (a, b) => mod(b - a, 12) + 1;
export const ordn = n => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");                       // inclusive count from sign a to sign b
export const zoneOfMeta = m => { const t = m.tz || "UTC"; const f = /^UTC([+-][\d.]+)$/.exec(t); return f ? E.zoneOf(null, f[1]) : E.zoneOf(t); };
const birthMs = D => E.jdToMs(D.meta.jd);
// dasha years -> moment, by the dasha year in Settings (true sidereal by default)
const dms_ = (D, y) => E.jdToMs(E.dashaClock(D.meta.jd, D.meta.ayanamsa).at(y));
const row = (D, p) => D.planets.find(r => r.name === p);
const houseOf = (D, s) => mod(s - D.asc.sign, 12) + 1;

// ---------------------------------------------------------------- generic dasha helpers
function stamp(t, zone) { return E.localDate(t, zone); }
function mark(list, now = Date.now()) { for (const x of list) { x.current = x.t0 <= now && now < x.t1; if (x.sub) mark(x.sub, now); } return list; }

// ---------------------------------------------------------------- Yogini dasha
export const YOGINI = [["Mangala", "Moon", 1], ["Pingala", "Sun", 2], ["Dhanya", "Jupiter", 3], ["Bhramari", "Mars", 4],
  ["Bhadrika", "Mercury", 5], ["Ulka", "Saturn", 6], ["Siddha", "Venus", 7], ["Sankata", "Rahu", 8]];
export function yogini(D) {
  const zone = zoneOfMeta(D.meta), [ni, , frac] = E.nakInfo(D.planets[1].lon);
  const first = mod(ni + 1 + 3, 8) === 0 ? 7 : mod(ni + 1 + 3, 8) - 1;   // (nakshatra no. + 3) mod 8 -> 1 Mangala … 0 Sankata
  let y = -frac * YOGINI[first][2], t = dms_(D, y);
  const out = [];
  for (let k = 0; k < 24; k++) {                                           // three 36-year cycles
    const i = (first + k) % 8, [name, lord, yrs] = YOGINI[i], y1 = y + yrs, t1 = dms_(D, y1), sub = [];
    let ys = y, s = t;
    for (let j = 0; j < 8; j++) { const [n2, l2, y2] = YOGINI[(i + j) % 8], ye = ys + yrs * y2 / 36, e = dms_(D, ye); sub.push({ name: n2, lord: l2, t0: s, t1: e, start: stamp(s, zone), end: stamp(e, zone) }); ys = ye; s = e; }
    out.push({ name, lord, years: yrs, t0: t, t1, start: stamp(t, zone), end: stamp(t1, zone), sub });
    y = y1; t = t1;
  }
  const bal = YOGINI[first][2] * (1 - frac);
  return { periods: mark(out), first: YOGINI[first][0], balance: bal };
}

// ---------------------------------------------------------------- Chara dasha (K.N. Rao)
const EVEN_FOOTED = [3, 4, 5, 9, 10, 11];
const NODE_EXALT = { Rahu: [1, 2], Ketu: [7, 8] }, NODE_DEBIL = { Rahu: [7, 8], Ketu: [1, 2] };
function signOf(D, p) { return row(D, p).sign; }
function dignityIn(p, s) {
  if (p in NODE_EXALT) return NODE_EXALT[p].includes(s) ? "Exalted" : NODE_DEBIL[p].includes(s) ? "Debilitated" : "";
  const ex = E.EXALT[p][0]; return s === ex ? "Exalted" : s === (ex + 6) % 12 ? "Debilitated" : "";
}
// stronger co-lord of Scorpio (Mars/Ketu) or Aquarius (Saturn/Rahu)
export function strongerLord(D, a, b, s) {
  const sa = signOf(D, a), sb = signOf(D, b);
  if (sa === s && sb !== s) return b;
  if (sb === s && sa !== s) return a;
  const n = x => PL.filter(q => signOf(D, q) === signOf(D, x)).length;
  if (n(a) !== n(b)) return n(a) > n(b) ? a : b;
  const ex = x => dignityIn(x, signOf(D, x)) === "Exalted";
  if (ex(a) !== ex(b)) return ex(a) ? a : b;
  return row(D, a).deg >= row(D, b).deg ? a : b;
}
export function signLord(D, s) { return s === 7 ? strongerLord(D, "Mars", "Ketu", 7) : s === 10 ? strongerLord(D, "Saturn", "Rahu", 10) : SL[s]; }
export function chara(D) {
  const zone = zoneOfMeta(D.meta), lag = D.asc.sign, back = EVEN_FOOTED.includes((lag + 8) % 12);
  const seq = Array.from({ length: 12 }, (_, h) => mod(lag + (back ? -h : h), 12));
  const dur = s => {
    const L = signLord(D, s), h = signOf(D, L);
    let y = (EVEN_FOOTED.includes(s) ? countR(h, s) : countR(s, h)) - 1;
    if (y <= 0) y = 12;
    const dg = dignityIn(L, h); if (dg === "Exalted") y += 1; else if (dg === "Debilitated") y -= 1;
    return { y, L };
  };
  let Y = 0, t = birthMs(D); const out = [];
  for (const s of seq) {
    const { y, L } = dur(s), Y1 = Y + y, t1 = dms_(D, Y1), fwd = [0, 4, 5, 6, 10, 11].includes(s), sub = [];
    for (let k = 0; k < 12; k++) { const ss = mod(s + (fwd ? 1 + k : -1 - k), 12), a = dms_(D, Y + k * y / 12), b = dms_(D, Y + (k + 1) * y / 12); sub.push({ sign: ss, t0: a, t1: b, start: stamp(a, zone), end: stamp(b, zone) }); }
    out.push({ sign: s, lord: L, years: y, t0: t, t1, start: stamp(t, zone), end: stamp(t1, zone), sub });
    Y = Y1; t = t1;
  }
  return { periods: mark(out), direction: back ? "anti-zodiacal" : "zodiacal" };
}

// ---------------------------------------------------------------- Jaimini
export function arudhas(D) {
  const lag = D.asc.sign, out = [];
  for (let h = 1; h <= 12; h++) {
    const s = mod(lag + h - 1, 12), L = signLord(D, s), ls = signOf(D, L);
    let p = mod(ls + countR(s, ls) - 1, 12);
    if (p === s || p === mod(s + 6, 12)) p = mod(p + 9, 12);
    out.push({ h, name: h === 1 ? "Arudha Lagna" : h === 12 ? "Upapada" : h === 7 ? "Darapada" : `A${h}`, short: h === 1 ? "AL" : h === 12 ? "UL" : `A${h}`, sign: p, house: houseOf(D, p), lord: L });
  }
  return out;
}
export function rashiAspects(s) {           // signs aspected by sign s (Jaimini rashi drishti)
  const m = s % 3;
  if (m === 0) return [1, 4, 7, 10].map(x => x % 12).filter(x => x !== mod(s + 1, 12));
  if (m === 1) return [0, 3, 6, 9].filter(x => x !== mod(s - 1, 12));
  return [2, 5, 8, 11].filter(x => x !== s);
}
export function jaimini(D) {
  const A = arudhas(D), AK = D.karakas[0].planet, kk = D.charts.D9.planets[AK];
  const aspectsOn = s => PL.filter(p => rashiAspects(signOf(D, p)).includes(s));
  return { arudhas: A, AK, karakamsa: kk, karakamsaHouse: houseOf(D, kk),
    inKarakamsaD1: PL.filter(p => signOf(D, p) === kk), inKarakamsaD9: PL.filter(p => D.charts.D9.planets[p] === kk),
    twelfthD9: PL.filter(p => D.charts.D9.planets[p] === mod(kk + 11, 12)),
    alAspected: aspectsOn(A[0].sign), ulAspected: aspectsOn(A[11].sign), aspectsOn };
}

// ---------------------------------------------------------------- KP (Krishnamurti) system
export function starSub(lon) {
  const ni = Math.floor(mod(lon, 360) / NSPAN), star = VO[ni % 9], within = mod(lon, 360) - ni * NSPAN, st = VO.indexOf(star);
  let acc = 0, sub = star, subStart = 0, subSpan = NSPAN;
  for (let i = 0; i < 9; i++) { const l = VO[(st + i) % 9], w = NSPAN * VY[l] / 120; if (within < acc + w) { sub = l; subStart = acc; subSpan = w; break; } acc += w; }
  const si = VO.indexOf(sub), inSub = within - subStart; let ss = sub, a2 = 0;
  for (let i = 0; i < 9; i++) { const l = VO[(si + i) % 9], w = subSpan * VY[l] / 120; if (inSub < a2 + w) { ss = l; break; } a2 += w; }
  return { sign: Math.floor(mod(lon, 360) / 30), signLord: SL[Math.floor(mod(lon, 360) / 30)], star, sub, subsub: ss, nak: NAKS[ni] };
}
export function kp(D, now = null) {
  const m = D.meta, A = E.angles(m.jd, m.lat, m.lon, "P", "krishnamurti"), B = E.bodies(m.jd, "krishnamurti", m.node);
  const inHouse = lon => { for (let i = 0; i < 12; i++) { const a = A.cusps[i], b = A.cusps[(i + 1) % 12]; if (mod(lon - a, 360) < mod(b - a, 360)) return i + 1; } return 1; };
  const planets = PL.map(p => ({ p, lon: B[p].lon, house: inHouse(B[p].lon), retro: B[p].speed < 0 && !["Sun", "Moon"].includes(p), ...starSub(B[p].lon) }));
  const cusps = A.cusps.map((lon, i) => ({ h: i + 1, lon, ...starSub(lon) }));
  const sig = cusps.map(c => {
    const occ = planets.filter(x => x.house === c.h).map(x => x.p), owner = SL[c.sign];
    const l1 = planets.filter(x => occ.includes(x.star)).map(x => x.p), l3 = planets.filter(x => x.star === owner).map(x => x.p);
    return { h: c.h, l1, l2: occ, l3, l4: [owner] };
  });
  let ruling = null;
  if (now) {
    const N = E.angles(now.jd, now.lat, now.lon, "P", "krishnamurti"), NB = E.bodies(now.jd, "krishnamurti", m.node);
    const L = starSub(N.asc), Mo = starSub(NB.Moon.lon);
    ruling = { at: now, lagnaSign: L.signLord, lagnaStar: L.star, lagnaSub: L.sub, moonSign: Mo.signLord, moonStar: Mo.star, moonSub: Mo.sub, day: now.dayLord };
  }
  return { cusps, planets, sig, ruling, ayanamsa: E.ayanamsaAt(m.jd, "krishnamurti") };
}

// ---------------------------------------------------------------- Bhava Chalit (Sripati)
export function chalit(D) {
  const m = D.meta, A = E.angles(m.jd, m.lat, m.lon, "W", m.ayanamsa), asc = A.asc, mc = A.mc, ic = mod(mc + 180, 360), dsc = mod(asc + 180, 360);
  const md = Array(13);
  md[1] = asc; md[4] = ic; md[7] = dsc; md[10] = mc;
  const tri = (a, b, i, j) => { const arc = mod(md[b] - md[a], 360); md[i] = mod(md[a] + arc / 3, 360); md[j] = mod(md[a] + 2 * arc / 3, 360); };
  tri(1, 4, 2, 3); tri(4, 7, 5, 6); tri(7, 10, 8, 9); tri(10, 1, 11, 12);
  const sandhi = h => { const a = md[h], b = md[h % 12 + 1]; return mod(a + mod(b - a, 360) / 2, 360); };   // between h and h+1
  const bhavaOf = lon => { for (let h = 1; h <= 12; h++) { const a = sandhi(h === 1 ? 12 : h - 1), b = sandhi(h); if (mod(lon - a, 360) < mod(b - a, 360)) return h; } return 1; };
  const planets = D.planets.map(r => ({ p: r.name, rasi: r.house, bhava: bhavaOf(r.lon) }));
  return { madhya: md.slice(1), sandhi: Array.from({ length: 12 }, (_, i) => sandhi(i + 1)), planets, moved: planets.filter(x => x.rasi !== x.bhava) };
}

// ---------------------------------------------------------------- Gulika & Mandi
export function dayFrame(jd, lat, lon, zone, date) {
  const mid = E.localToJd(date, "00:00:00", zone).jd;
  let { rise, set } = E.sunEvents(mid, lat, lon);
  if (rise === null || set === null) return null;
  let wdDate = date, day = true, start = rise, end = set;
  if (jd < rise) { const prev = E.sunEvents(mid - 1, lat, lon); day = false; start = prev.set; end = rise; wdDate = E.localDate(E.jdToMs(mid - 0.5), zone); }
  else if (jd >= set) { day = false; start = set; end = E.sunEvents(set + 1 / 1440, lat, lon).rise; }
  const [y, mo, d] = wdDate.split("-").map(Number), w = new Date(Date.UTC(y, mo - 1, d)).getUTCDay();   // 0 Sunday
  return { day, start, end, w };
}
export function gulika(D) {
  const m = D.meta, zone = zoneOfMeta(m), f = dayFrame(m.jd, m.lat, m.lon, zone, m.date);
  if (!f) return null;
  const part = (f.end - f.start) / 8, first = f.day ? f.w : (f.w + 4) % 7, idx = mod(6 - first, 7);
  const g = E.angles(f.start + idx * part, m.lat, m.lon, "W", m.ayanamsa).asc, md = E.angles(f.start + (idx + 0.5) * part, m.lat, m.lon, "W", m.ayanamsa).asc;
  const pack = lon => { const s = Math.floor(lon / 30), [ni, pd] = E.nakInfo(lon); return { lon, sign: s, deg: lon - s * 30, house: houseOf(D, s), nakshatra: NAKS[ni], pada: pd }; };
  return { gulika: pack(g), mandi: pack(md), day: f.day };
}

// ---------------------------------------------------------------- transits over time
export function signAt(jd, p, D) { return Math.floor(E.bodies(jd, D.meta.ayanamsa, D.meta.node)[p].lon / 30); }
export function ingresses(D, p, jd0, jd1) {
  const step = p === "Jupiter" ? 2 : p === "Saturn" ? 4 : 4, out = [], key = D.meta.ayanamsa, node = D.meta.node;
  const sg = jd => Math.floor(E.bodies(jd, key, node)[p].lon / 30);
  let a = jd0, sa = sg(a);
  const segs = [{ sign: sa, jd0, jd1: null }];
  while (a < jd1) {
    const b = Math.min(a + step, jd1), sb = sg(b);
    if (sb !== sa) {
      let lo = a, hi = b; for (let i = 0; i < 20; i++) { const mid = (lo + hi) / 2; if (sg(mid) === sa) lo = mid; else hi = mid; }
      out.push({ jd: hi, from: sa, to: sb, retro: mod(sb - sa, 12) === 11 });
      segs[segs.length - 1].jd1 = hi; segs.push({ sign: sb, jd0: hi, jd1: null });
      sa = sb;
    }
    a = b;
  }
  segs[segs.length - 1].jd1 = jd1;
  return { events: out, segs };
}
export function sadeSati(D, satSegs) {
  const moon = D.planets[1].sign, out = [];
  for (const s of satSegs) {
    const rel = mod(s.sign - moon, 12) + 1;
    const kind = rel === 12 ? "Sade Sati · rising" : rel === 1 ? "Sade Sati · peak" : rel === 2 ? "Sade Sati · setting" : rel === 4 ? "Kantaka Shani" : rel === 8 ? "Ashtama Shani" : null;
    if (kind) out.push({ ...s, kind, rel });
  }
  // merge contiguous sade sati segments into full spells
  const spells = []; let cur = null;
  for (const s of out) if (s.kind.startsWith("Sade")) { if (cur && s.jd0 - cur.jd1 < 450) cur.jd1 = s.jd1; else { cur = { jd0: s.jd0, jd1: s.jd1 }; spells.push(cur); } }
  return { phases: out, spells };
}
// months where Jupiter and Saturn both influence a house (occupy it or aspect it by graha drishti)
export function doubleTransit(D, jd0, months = 60) {
  const ASPJ = [1, 5, 7, 9], ASPS = [1, 3, 7, 10], lag = D.asc.sign, out = [];
  for (let k = 0; k < months; k++) {
    const jd = jd0 + k * 30.4375, B = E.bodies(jd, D.meta.ayanamsa, D.meta.node), js = Math.floor(B.Jupiter.lon / 30), ss = Math.floor(B.Saturn.lon / 30);
    const jh = new Set(ASPJ.map(a => mod(js + a - 1, 12))), sh = new Set(ASPS.map(a => mod(ss + a - 1, 12)));
    const houses = []; for (let s = 0; s < 12; s++) if (jh.has(s) && sh.has(s)) houses.push(mod(s - lag, 12) + 1);
    out.push({ jd, ms: E.jdToMs(jd), js, ss, houses });
  }
  return out;
}

// ---------------------------------------------------------------- Varshaphal (Tajika annual chart)
const TRI_DAY = ["Sun", "Venus", "Saturn", "Venus", "Jupiter", "Moon", "Mercury", "Mars", "Saturn", "Mars", "Jupiter", "Moon"];
const TRI_NIGHT = ["Jupiter", "Moon", "Mercury", "Mars", "Sun", "Venus", "Saturn", "Venus", "Saturn", "Mars", "Jupiter", "Moon"];
export function solarReturnJd(D, age) {
  const target = D.planets[0].lon, key = D.meta.ayanamsa;
  let jd = D.meta.jd + age * 365.2564;
  for (let i = 0; i < 12; i++) { const s = E.bodies(jd, key, D.meta.node).Sun; let d = mod(target - s.lon + 180, 360) - 180; jd += d / s.speed; if (Math.abs(d) < 1e-7) break; }
  return jd;
}
export function tajikaAspect(fromSign, toSign) { const d = mod(toSign - fromSign, 12) + 1; return [3, 5, 9, 11].includes(d) ? "benefic" : [1, 4, 7, 10].includes(d) ? "malefic" : null; }
export function varshaphal(D, age, place = null) {
  const m = D.meta, zone = zoneOfMeta(m), jd = solarReturnJd(D, age), ms = E.jdToMs(jd);
  const P = place || { lat: m.lat, lon: m.lon, zone, tz: m.tz };
  const V = E.compute(E.localDate(ms, P.zone || zone), E.localTime(ms, P.zone || zone), P.lat, P.lon, P.zone?.kind === "fixed" ? null : (P.tz || m.tz),
    m.ayanamsa, m.node, P.zone?.kind === "fixed" ? String(P.zone.off / 3600000) : null, (m.name || "") + " · Varsha " + age);
  const vl = V.asc.sign, muntha = mod(D.asc.sign + age, 12), f = dayFrame(V.meta.jd, P.lat, P.lon, P.zone || zone, V.meta.date);
  const day = f ? f.day : true;
  const sgn = p => V.planets.find(r => r.name === p).sign;
  const cand = [
    { role: "Dina-Ratri pati", p: SL[sgn(day ? "Sun" : "Moon")] }, { role: "Janma Lagna lord", p: SL[D.asc.sign] },
    { role: "Muntha lord", p: SL[muntha] }, { role: "Varsha Lagna lord", p: SL[vl] }, { role: "Tri-rashi pati", p: (day ? TRI_DAY : TRI_NIGHT)[vl] }];
  cand.forEach(c => c.aspect = tajikaAspect(sgn(c.p), vl));
  const uniq = [...new Map(cand.map(c => [c.p, c])).values()];
  const ben = uniq.filter(c => c.aspect === "benefic"), mal = uniq.filter(c => c.aspect === "malefic");
  const pick = ben.length ? ben[0] : mal.length ? mal[0] : uniq[0];
  const yearLord = { p: pick.p, why: ben.length === 1 ? "the only office-bearer aspecting the Varsha Lagna with a friendly aspect" : ben.length > 1 ? "first in priority among those with a friendly aspect on the Varsha Lagna" : mal.length ? "aspects the Varsha Lagna (inimical aspect)" : "no office-bearer aspects the Varsha Lagna; first in priority" };
  // Mudda dasha: Vimshottari compressed into one year, seeded from the natal Moon's nakshatra lord progressed by completed years
  const [, , frac] = E.nakInfo(D.planets[1].lon), seed = VO[(VO.indexOf(D.vimshottari.birth_lord) + age) % 9];
  // the Varsha year runs solar return to solar return; its divisions follow the dasha year setting
  const C = E.dashaClock(jd, D.meta.ayanamsa), at = y => E.jdToMs(C.at(y)), mudda = []; let y = 0, t = ms, i0 = VO.indexOf(seed);
  for (let k = 0; k < 9; k++) {
    const l = VO[(i0 + k) % 9], full = VY[l] / 120, d = k === 0 ? full * (1 - frac) : full, e = at(y + d);
    mudda.push({ lord: l, t0: t, t1: e, start: E.localDate(t, zone), end: E.localDate(e, zone) }); y += d; t = e;
  }
  // the first lord's elapsed share is carried over to close the year
  const end = at(1);
  if (t < end) mudda.push({ lord: seed, t0: t, t1: end, start: E.localDate(t, zone), end: E.localDate(end, zone) });
  mark(mudda);
  return { age, jd, ms, V, muntha, munthaHouse: mod(muntha - vl, 12) + 1, munthaLord: SL[muntha], day, candidates: uniq, yearLord, mudda };
}

// ---------------------------------------------------------------- birth-time sensitivity
export function sensitivity(D, maxMin = 180, stepSec = 20) {
  const m = D.meta, codes = [["D1", 1], ["D9", 9], ["D10", 10], ["D60", 60]];
  const lagnaAt = jd => E.angles(jd, m.lat, m.lon, "W", m.ayanamsa).asc;
  const base = Object.fromEntries(codes.map(([c, n]) => [c, E.vargaSign(lagnaAt(m.jd), n)]));
  const res = Object.fromEntries(codes.map(([c]) => [c, { before: null, after: null }]));
  for (const dir of [-1, 1]) {
    const open = new Set(codes.map(x => x[0]));
    for (let s = stepSec; s <= maxMin * 60 && open.size; s += stepSec) {
      const a = lagnaAt(m.jd + dir * s / 86400);
      for (const [c, n] of codes) if (open.has(c) && E.vargaSign(a, n) !== base[c]) { res[c][dir < 0 ? "before" : "after"] = s / 60; open.delete(c); }
    }
  }
  // Moon's pada (moves the dasha balance and nakshatra-based readings)
  const moonAt = jd => E.bodies(jd, m.ayanamsa, m.node).Moon.lon, [n0, p0] = E.nakInfo(moonAt(m.jd)), pd = { before: null, after: null };
  for (const dir of [-1, 1]) for (let mnt = 5; mnt <= 24 * 60; mnt += 5) { const [n, p] = E.nakInfo(moonAt(m.jd + dir * mnt / 1440)); if (n !== n0 || p !== p0) { pd[dir < 0 ? "before" : "after"] = mnt; break; } }
  return { lagna: res, moonPada: pd, maxMin };
}

// ---------------------------------------------------------------- Ashtakavarga (Parashara)
const AVT = [
  [[1, 2, 4, 7, 8, 9, 10, 11], [3, 6, 10, 11], [1, 2, 4, 7, 8, 9, 10, 11], [3, 5, 6, 9, 10, 11, 12], [5, 6, 9, 11], [6, 7, 12], [1, 2, 4, 7, 8, 9, 10, 11], [3, 4, 6, 10, 11, 12]],
  [[3, 6, 7, 8, 10, 11], [1, 3, 6, 7, 9, 10, 11], [2, 3, 5, 6, 10, 11], [1, 3, 4, 5, 7, 8, 10, 11], [1, 2, 4, 7, 8, 10, 11], [3, 4, 5, 7, 9, 10, 11], [3, 5, 6, 11], [3, 6, 10, 11]],
  [[3, 5, 6, 10, 11], [3, 6, 11], [1, 2, 4, 7, 8, 10, 11], [3, 5, 6, 11], [6, 10, 11, 12], [6, 8, 11, 12], [1, 4, 7, 8, 9, 10, 11], [1, 3, 6, 10, 11]],
  [[5, 6, 9, 11, 12], [2, 4, 6, 8, 10, 11], [1, 2, 4, 7, 8, 9, 10, 11], [1, 3, 5, 6, 9, 10, 11, 12], [6, 8, 11, 12], [1, 2, 3, 4, 5, 8, 9, 11], [1, 2, 4, 7, 8, 9, 10, 11], [1, 2, 4, 6, 8, 10, 11]],
  [[1, 2, 3, 4, 7, 8, 9, 10, 11], [2, 5, 7, 9, 11], [1, 2, 4, 7, 8, 10, 11], [1, 2, 4, 5, 6, 9, 10, 11], [1, 2, 3, 4, 7, 8, 10, 11], [2, 5, 6, 9, 10, 11], [3, 5, 6, 12], [1, 2, 4, 5, 6, 7, 9, 10, 11]],
  [[8, 11, 12], [1, 2, 3, 4, 5, 8, 9, 11, 12], [3, 4, 6, 9, 11, 12], [3, 5, 6, 9, 11], [5, 8, 9, 10, 11], [1, 2, 3, 4, 5, 8, 9, 10, 11], [3, 4, 5, 8, 9, 10, 11], [1, 2, 3, 4, 5, 8, 9, 11]],
  [[1, 2, 4, 7, 8, 10, 11], [3, 6, 11], [3, 5, 6, 10, 11, 12], [6, 8, 9, 10, 11, 12], [5, 6, 11, 12], [6, 11, 12], [3, 5, 6, 11], [1, 3, 4, 6, 10, 11]]];
export function ashtakavarga(D) {
  const c = D.charts.D1, src = [...SEVEN.map(p => c.planets[p]), c.lagna], bav = {};
  SEVEN.forEach((t, ti) => { const a = Array(12).fill(0); AVT[ti].forEach((hs, si) => hs.forEach(h => a[(src[si] + h - 1) % 12]++)); bav[t] = a; });
  return { bav, sav: Array.from({ length: 12 }, (_, s) => SEVEN.reduce((n, p) => n + bav[p][s], 0)) };
}

// ---------------------------------------------------------------- Panchang for a day & place
const TITHI = ["Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami", "Shashthi", "Saptami", "Ashtami", "Navami", "Dashami", "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi", "Purnima",
  "Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami", "Shashthi", "Saptami", "Ashtami", "Navami", "Dashami", "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi", "Amavasya"];
export const YOGAS = ["Vishkambha", "Priti", "Ayushman", "Saubhagya", "Shobhana", "Atiganda", "Sukarma", "Dhriti", "Shula", "Ganda", "Vriddhi", "Dhruva", "Vyaghata", "Harshana", "Vajra", "Siddhi",
  "Vyatipata", "Variyan", "Parigha", "Shiva", "Siddha", "Sadhya", "Shubha", "Shukla", "Brahma", "Indra", "Vaidhriti"];
const KARANA_MOV = ["Bava", "Balava", "Kaulava", "Taitila", "Gara", "Vanija", "Vishti"];
const karanaName = i => i === 0 ? "Kimstughna" : i >= 57 ? ["Shakuni", "Chatushpada", "Naga"][i - 57] : KARANA_MOV[(i - 1) % 7];
export const VARA = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const VARA_LORD = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
const CHOG_DAY = ["Udveg", "Chal", "Labh", "Amrit", "Kaal", "Shubh", "Rog"], CHOG_NIGHT = ["Shubh", "Amrit", "Chal", "Rog", "Kaal", "Labh", "Udveg"];
const CHOG_DAY_START = [0, 3, 6, 2, 5, 1, 4], CHOG_NIGHT_START = [0, 2, 4, 6, 1, 3, 5];
export const CHOG_GOOD = { Amrit: "best", Shubh: "good", Labh: "good", Chal: "neutral", Udveg: "avoid", Rog: "avoid", Kaal: "avoid" };
function pAt(jd, key) { const B = E.bodies(jd, key, "mean"), el = mod(B.Moon.lon - B.Sun.lon, 360);
  return { t: Math.floor(el / 12), n: Math.floor(B.Moon.lon / NSPAN), y: Math.floor(mod(B.Sun.lon + B.Moon.lon, 360) / NSPAN), k: Math.floor(el / 6), msign: Math.floor(B.Moon.lon / 30) }; }
function endOf(jd, key, f) { const v = f(pAt(jd, key)); let a = jd, b = jd + 1 / 24, i = 0;
  while (f(pAt(b, key)) === v && i++ < 80) { a = b; b += 1 / 24; }
  for (let k = 0; k < 22; k++) { const m = (a + b) / 2; if (f(pAt(m, key)) === v) a = m; else b = m; } return b; }
export function panchang(date, place, key = "lahiri", withEnds = true) {
  const zone = place.zone, mid = E.localToJd(date, "00:00:00", zone).jd, ev = E.sunEvents(mid, place.lat, place.lon);
  if (ev.rise === null) return null;
  const rise = ev.rise, set = ev.set, next = E.sunEvents(set + 1 / 1440, place.lat, place.lon).rise;
  const [y, mo, d] = date.split("-").map(Number), w = new Date(Date.UTC(y, mo - 1, d)).getUTCDay(), a = pAt(rise, key);
  const T = j => E.localTime(E.jdToMs(j), zone).slice(0, 5), part = (set - rise) / 8, np = (next - set) / 8;
  const slot = (i, p, s) => ({ start: s + (i - 1) * p, end: s + i * p, s: T(s + (i - 1) * p), e: T(s + i * p) });
  const muh = (set - rise) / 15, midday = (rise + set) / 2;
  const chog = [...Array(8)].map((_, i) => ({ name: CHOG_DAY[(CHOG_DAY_START[w] + i) % 7], ...slot(i + 1, part, rise), day: true }))
    .concat([...Array(8)].map((_, i) => ({ name: CHOG_NIGHT[(CHOG_NIGHT_START[w] + i) % 7], ...slot(i + 1, np, set), day: false })));
  const P = {
    date, w, vara: VARA[w], varaLord: VARA_LORD[w], rise, set, next, sunrise: T(rise), sunset: T(set),
    tithi: { i: a.t, name: `${a.t < 15 ? "Shukla" : "Krishna"} ${TITHI[a.t]}`, paksha: a.t < 15 ? "Shukla" : "Krishna", n: a.t % 15 + 1 },
    nakshatra: { i: a.n, name: NAKS[a.n] }, yoga: { i: a.y, name: YOGAS[a.y] }, karana: { i: a.k, name: karanaName(a.k) }, moonSign: a.msign,
    rahu: slot([8, 2, 7, 5, 6, 4, 3][w], part, rise), yama: slot([5, 4, 3, 2, 1, 7, 6][w], part, rise), gulika: slot([7, 6, 5, 4, 3, 2, 1][w], part, rise),
    abhijit: w === 3 ? null : { start: midday - muh / 2, end: midday + muh / 2, s: T(midday - muh / 2), e: T(midday + muh / 2) }, chog, zone,
  };
  if (withEnds) {
    P.tithi.ends = T(endOf(rise, key, x => x.t)); P.nakshatra.ends = T(endOf(rise, key, x => x.n));
    P.yoga.ends = T(endOf(rise, key, x => x.y)); P.karana.ends = T(endOf(rise, key, x => x.k));
    P.tithi.endsJd = endOf(rise, key, x => x.t); P.nakshatra.endsJd = endOf(rise, key, x => x.n);
  }
  return P;
}

// ---------------------------------------------------------------- Muhurta finder
const N = n => NAKS.indexOf(n);
export const MUHURTA = {
  marriage: { label: "Marriage (Vivah)", nak: ["Rohini", "Mrigashira", "Magha", "Uttara Phalguni", "Hasta", "Swati", "Anuradha", "Mula", "Uttara Ashadha", "Uttara Bhadrapada", "Revati"].map(N), days: [1, 3, 4, 5] },
  griha: { label: "Griha Pravesh", nak: ["Rohini", "Mrigashira", "Uttara Phalguni", "Chitra", "Anuradha", "Uttara Ashadha", "Uttara Bhadrapada", "Revati"].map(N), days: [1, 3, 4, 5] },
  property: { label: "Property purchase or registration", nak: ["Rohini", "Mrigashira", "Punarvasu", "Pushya", "Uttara Phalguni", "Chitra", "Anuradha", "Uttara Ashadha", "Uttara Bhadrapada", "Revati"].map(N), days: [1, 3, 4, 5] },
  vehicle: { label: "Vehicle purchase", nak: ["Ashwini", "Mrigashira", "Punarvasu", "Pushya", "Hasta", "Chitra", "Swati", "Anuradha", "Shravana", "Dhanishta", "Shatabhisha", "Revati"].map(N), days: [1, 3, 4, 5] },
  business: { label: "Business or new venture", nak: ["Ashwini", "Rohini", "Mrigashira", "Pushya", "Uttara Phalguni", "Hasta", "Chitra", "Anuradha", "Uttara Ashadha", "Shravana", "Uttara Bhadrapada", "Revati"].map(N), days: [3, 4, 5] },
  general: { label: "Any auspicious work", nak: ["Ashwini", "Rohini", "Mrigashira", "Punarvasu", "Pushya", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Anuradha", "Uttara Ashadha", "Shravana", "Dhanishta", "Uttara Bhadrapada", "Revati"].map(N), days: [1, 3, 4, 5] },
};
const BAD_YOGA = [0, 5, 8, 9, 12, 14, 16, 18, 26];   // Vishkambha, Atiganda, Shula, Ganda, Vyaghata, Vajra, Vyatipata, Parigha, Vaidhriti
export function muhurta(event, place, fromDate, days = 60, person = null, key = "lahiri") {
  const ev = MUHURTA[event], out = [], [y, m, d] = fromDate.split("-").map(Number);
  for (let i = 0; i < days; i++) {
    const dt = new Date(Date.UTC(y, m - 1, d + i)), date = dt.toISOString().slice(0, 10), P = panchang(date, place, key, false);
    if (!P) continue;
    const why = [], warn = []; let score = 0;
    const tn = P.tithi.n, rikta = [4, 9, 14].includes(tn), amavasya = P.tithi.i === 29;
    if (ev.nak.includes(P.nakshatra.i)) { score += 3; why.push(`${P.nakshatra.name} nakshatra`); } else warn.push(`${P.nakshatra.name} is not a preferred nakshatra`);
    if (rikta || amavasya) { score -= 3; warn.push(`${P.tithi.name} (${amavasya ? "Amavasya" : "Rikta tithi"})`); } else { score += 1; why.push(P.tithi.name); }
    if (ev.days.includes(P.w)) { score += 1; why.push(P.vara); } else warn.push(`${P.vara} is not preferred`);
    if (P.karana.name === "Vishti") { score -= 2; warn.push("Bhadra (Vishti karana) at sunrise"); }
    if (BAD_YOGA.includes(P.yoga.i)) { score -= 2; warn.push(`${P.yoga.name} yoga`); }
    if (event === "marriage" && P.tithi.paksha === "Krishna" && tn >= 11) { score -= 1; warn.push("late Krishna paksha"); }
    if (person) {
      const tara = (mod(P.nakshatra.i - person.nak, 27) + 1) % 9 || 9, cb = mod(P.moonSign - person.moonSign, 12) + 1;
      if ([3, 5, 7].includes(tara)) { score -= 2; warn.push(`Tara bala weak (${["", "Janma", "Sampat", "Vipat", "Kshema", "Pratyari", "Sadhaka", "Vadha", "Mitra", "Ati-mitra"][tara]})`); } else { score += 1; why.push("good Tara bala"); }
      if ([1, 3, 6, 7, 10, 11].includes(cb)) { score += 1; why.push("good Chandra bala"); } else { score -= 1; warn.push(`Moon ${ordn(cb)} from natal Moon`); }
    }
    const goodChog = P.chog.filter(c => c.day && (c.name === "Amrit" || c.name === "Shubh" || c.name === "Labh") && !(c.start < P.rahu.end && c.end > P.rahu.start));
    out.push({ date, P, score, why, warn, window: P.abhijit ? `Abhijit ${P.abhijit.s}–${P.abhijit.e}` : goodChog[0] ? `${goodChog[0].name} ${goodChog[0].s}–${goodChog[0].e}` : null,
      ok: ev.nak.includes(P.nakshatra.i) && !rikta && !amavasya && P.karana.name !== "Vishti" && ![16, 26].includes(P.yoga.i) });
  }
  return out;
}

// ---------------------------------------------------------------- Shadbala & Bhava Bala (B.V. Raman's method)
const DEEP_EX = { Sun: 10, Moon: 33, Mars: 298, Mercury: 165, Jupiter: 95, Venus: 357, Saturn: 200 };
const MT_SIGN = { Sun: 4, Moon: 1, Mars: 0, Mercury: 5, Jupiter: 8, Venus: 6, Saturn: 10 };
const NAISARGIKA = { Sun: 60, Moon: 51.43, Venus: 42.86, Jupiter: 34.29, Mercury: 25.71, Mars: 17.14, Saturn: 8.57 };
export const REQUIRED_RUPAS = { Sun: 5, Moon: 6, Mars: 5, Mercury: 7, Jupiter: 6.5, Venus: 5.5, Saturn: 5 };
const DISC = { Mars: 9.4, Mercury: 6.6, Jupiter: 190.4, Venus: 16.6, Saturn: 158.0 };
const CHALDEAN = ["Sun", "Venus", "Mercury", "Moon", "Saturn", "Jupiter", "Mars"];
const WEEKDAY_LORD = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
const fold = d => { d = mod(d, 360); return d > 180 ? 360 - d : d; };
function natRel(a, b) { const [f, e] = E.FRIENDS[a]; return f.split(" ").includes(b) ? 1 : e && e.split(" ").includes(b) ? -1 : 0; }
function compoundRel(D, a, b) {        // 2 great friend … -2 great enemy
  const sa = signOf(D, a), sb = signOf(D, b), d = mod(sb - sa, 12) + 1, temp = [2, 3, 4, 10, 11, 12].includes(d) ? 1 : -1;
  return natRel(a, b) + temp;
}
// Parashara drishti value (virupas) of a planet at lon a on a point at lon b, with Raman's special-aspect additions
export function drishti(p, a, b) {
  const d = mod(b - a, 360); let v = 0;
  if (d >= 30 && d < 60) v = (d - 30) / 2; else if (d >= 60 && d < 90) v = d - 60 + 15; else if (d >= 90 && d < 120) v = (120 - d) / 2 + 30;
  else if (d >= 120 && d < 150) v = 150 - d; else if (d >= 150 && d < 180) v = (d - 150) * 2; else if (d >= 180 && d < 300) v = (300 - d) / 2;
  if (p === "Saturn" && ((d >= 60 && d < 90) || (d >= 270 && d < 300))) v += 45;
  if (p === "Jupiter" && ((d >= 120 && d < 150) || (d >= 240 && d < 270))) v += 30;
  if (p === "Mars" && ((d >= 90 && d < 120) || (d >= 210 && d < 240))) v += 15;
  return v;
}
function meanTropical(jd) {             // mean longitudes (Meeus), tropical
  const T = (jd - 2451545.0) / 36525;
  return { Sun: mod(280.466457 + 36000.7698278 * T, 360), Mercury: mod(252.250906 + 149474.0722491 * T, 360), Venus: mod(181.979801 + 58519.2130302 * T, 360),
    Mars: mod(355.433 + 19141.6964471 * T, 360), Jupiter: mod(34.351519 + 3036.3027748 * T, 360), Saturn: mod(50.077444 + 1223.5110686 * T, 360) };
}
export function shadbala(D) {
  const m = D.meta, zone = zoneOfMeta(m), R = Object.fromEntries(D.planets.map(r => [r.name, r])), c = D.charts, lag = D.asc.sign;
  const comp = {}; SEVEN.forEach(p => comp[p] = {});
  // ---- Sthana
  SEVEN.forEach(p => {
    const L = R[p].lon;
    comp[p].uchcha = fold(L - DEEP_EX[p] - 180) / 3;
    let sv = 0;
    for (const code of ["D1", "D2", "D3", "D7", "D9", "D12", "D30"]) {
      const s = c[code].planets[p], lord = SL[s];
      if (code === "D1" && s === MT_SIGN[p]) sv += 45;
      else if (E.OWN[p].includes(s)) sv += 30;
      else { const r = lord === p ? 2 : compoundRel(D, p, lord); sv += { 2: 22.5, 1: 15, 0: 7.5, "-1": 3.75, "-2": 1.875 }[r]; }
    }
    comp[p].saptavargaja = sv;
    const odd = s => s % 2 === 0, d1 = R[p].sign, d9 = c.D9.planets[p], fem = p === "Moon" || p === "Venus";
    comp[p].ojayugma = ((fem ? !odd(d1) : odd(d1)) ? 15 : 0) + ((fem ? !odd(d9) : odd(d9)) ? 15 : 0);
    const h = R[p].house; comp[p].kendra = [1, 4, 7, 10].includes(h) ? 60 : [2, 5, 8, 11].includes(h) ? 30 : 15;
    const dk = Math.floor(R[p].deg / 10); comp[p].drekkana = (dk === 0 && ["Sun", "Mars", "Jupiter"].includes(p)) || (dk === 1 && ["Mercury", "Saturn"].includes(p)) || (dk === 2 && ["Moon", "Venus"].includes(p)) ? 15 : 0;
    comp[p].sthana = comp[p].uchcha + comp[p].saptavargaja + comp[p].ojayugma + comp[p].kendra + comp[p].drekkana;
  });
  // ---- Dig (from the powerless point; bhava madhya of Sripati houses)
  const A = E.angles(m.jd, m.lat, m.lon, "W", m.ayanamsa), asc = A.asc, mc = A.mc, ic = mod(mc + 180, 360), dsc = mod(asc + 180, 360);
  const powerless = { Sun: ic, Mars: ic, Jupiter: dsc, Mercury: dsc, Moon: mc, Venus: mc, Saturn: asc };
  SEVEN.forEach(p => comp[p].dig = fold(R[p].lon - powerless[p]) / 3);
  // ---- Kala
  const lmtH = mod((E.jdToMs(m.jd) / 3600000 + m.lon / 15), 24), fromMid = lmtH < 12 ? lmtH : 24 - lmtH, dayStr = fromMid * 5;
  const el = mod(R.Moon.lon - R.Sun.lon, 360), pk = fold(el) / 3, f = dayFrame(m.jd, m.lat, m.lon, zone, m.date);
  const ayana = {}, dec = p => E.declination(m.jd, p);
  SEVEN.forEach(p => { const dl = dec(p); let v;
    if (p === "Mercury") v = (24 + Math.abs(dl)) * 1.25;
    else if (p === "Moon" || p === "Saturn") v = (24 - dl) * 1.25; else v = (24 + dl) * 1.25;
    ayana[p] = Math.max(0, p === "Sun" ? v * 2 : v); });
  // ahargana from the Kali epoch (JD 588465.5, a Friday) for year and month lords
  const A0 = Math.floor(E.localToJd(m.date, "12:00:00", zone).jd - 588465.5), wd = n => mod(5 + n, 7);
  const abda = WEEKDAY_LORD[wd(Math.floor(A0 / 360) * 360)], masa = WEEKDAY_LORD[wd(Math.floor(A0 / 30) * 30)];
  const vara = f ? WEEKDAY_LORD[f.w] : null;
  let hora = null; if (f) { const rise = f.day ? f.start : E.sunEvents(f.start - 1, m.lat, m.lon).rise, hrs = Math.floor((m.jd - rise) * 24); hora = CHALDEAN[mod(CHALDEAN.indexOf(vara) + hrs, 7)]; }
  SEVEN.forEach(p => {
    const nat = ["Sun", "Jupiter", "Venus"].includes(p) ? dayStr : ["Moon", "Mars", "Saturn"].includes(p) ? 60 - dayStr : 60;
    let paksha = D.nature[p] === "benefic" ? pk : 60 - pk; if (p === "Moon") paksha *= 2;
    let tri = p === "Jupiter" ? 60 : 0;
    if (f) { const part = Math.min(2, Math.floor((m.jd - f.start) / ((f.end - f.start) / 3))), lords = f.day ? ["Mercury", "Sun", "Saturn"] : ["Moon", "Venus", "Mars"]; if (lords[part] === p) tri = 60; }
    comp[p].natonnata = nat; comp[p].paksha = paksha; comp[p].tribhaga = tri;
    comp[p].abda = abda === p ? 15 : 0; comp[p].masa = masa === p ? 30 : 0; comp[p].vara = vara === p ? 45 : 0; comp[p].hora = hora === p ? 60 : 0;
    comp[p].ayana = ayana[p]; comp[p].yuddha = 0;
  });
  // planetary war (Mars–Saturn within 1°)
  const war = ["Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
  for (let i = 0; i < war.length; i++) for (let j = i + 1; j < war.length; j++) {
    const a = war[i], b = war[j]; if (fold(R[a].lon - R[b].lon) >= 1) continue;
    const tot = p => comp[p].sthana + comp[p].dig + comp[p].natonnata + comp[p].paksha + comp[p].tribhaga + comp[p].abda + comp[p].masa + comp[p].vara + comp[p].hora + comp[p].ayana;
    const diff = Math.abs(tot(a) - tot(b)) / Math.abs(DISC[a] - DISC[b]), win = tot(a) >= tot(b) ? a : b, lose = win === a ? b : a;
    comp[win].yuddha += diff; comp[lose].yuddha -= diff;
  }
  SEVEN.forEach(p => { const k = comp[p]; k.kala = k.natonnata + k.paksha + k.tribhaga + k.abda + k.masa + k.vara + k.hora + k.ayana + k.yuddha; });
  // ---- Cheshta (Sun: ayana bala; Moon: paksha bala; others from the cheshta kendra)
  const ay = E.ayanamsaAt(m.jd, m.ayanamsa), MT = meanTropical(m.jd), sid = x => mod(x - ay, 360);
  SEVEN.forEach(p => {
    if (p === "Sun") comp[p].cheshta = comp[p].ayana / 2;
    else if (p === "Moon") comp[p].cheshta = comp[p].paksha / 2;
    else { const inner = p === "Mercury" || p === "Venus", mean = inner ? sid(MT.Sun) : sid(MT[p]), sigh = inner ? sid(MT[p]) : sid(MT.Sun);
      comp[p].cheshta = fold(sigh - (mean + R[p].lon) / 2) / 3; }
  });
  // ---- Naisargika & Drik
  const isBen = p => D.nature[p] === "benefic";
  SEVEN.forEach(p => {
    comp[p].naisargika = NAISARGIKA[p];
    let s = 0; SEVEN.forEach(q => { if (q === p) return; const v = drishti(q, R[q].lon, R[p].lon); s += isBen(q) ? v : -v; });
    comp[p].drik = s / 4;
  });
  const planets = SEVEN.map(p => { const k = comp[p], total = k.sthana + k.dig + k.kala + k.cheshta + k.naisargika + k.drik, rupas = total / 60;
    return { p, ...k, total, rupas, required: REQUIRED_RUPAS[p], ratio: rupas / REQUIRED_RUPAS[p],
      ishta: Math.sqrt(Math.max(0, k.uchcha) * Math.max(0, Math.min(60, k.cheshta))), kashta: Math.sqrt(Math.max(0, 60 - k.uchcha) * Math.max(0, 60 - Math.min(60, k.cheshta))) }; });
  // ---- Bhava Bala: lord's shadbala + bhava dig bala + bhava drishti bala
  const C = chalit(D), byP = Object.fromEntries(planets.map(x => [x.p, x]));
  const houses = C.madhya.map((md, i) => {
    const s = Math.floor(md / 30), d = md - s * 30, lord = SL[s], adhipati = byP[lord] ? byP[lord].total : 0;
    // reference point by sign type: human -> 7th madhya, quadruped -> 10th, water -> 4th, insect -> 1st
    const human = [2, 5, 6, 10].includes(s) || (s === 8 && d < 15), quad = [0, 1, 4].includes(s) || (s === 8 && d >= 15) || (s === 9 && d < 15), water = [3, 11].includes(s) || (s === 9 && d >= 15);
    const ref = human ? C.madhya[6] : quad ? C.madhya[9] : water ? C.madhya[3] : C.madhya[0];
    const dig = fold(md - mod(ref + 180, 360)) / 3;
    let dr = 0; SEVEN.forEach(q => { const v = drishti(q, R[q].lon, md); dr += (q === "Jupiter" || q === "Mercury") ? v : (isBen(q) ? v / 4 : -v / 4); });
    const total = adhipati + dig + dr;
    return { h: i + 1, sign: s, lord, adhipati, dig, drishti: dr, total, rupas: total / 60 };
  });
  return { planets, houses, lords: { abda, masa, vara, hora } };
}

// ---------------------------------------------------------------- My Techniques (the user's own rules)
const sgn = (D, p) => row(D, p).sign;
const aspectsSigns = (D, p) => D.aspects.filter(a => a.from === p).map(a => a.sign);
// every way two grahas are connected in D1
export function connections(D, a, b) {
  if (a === b) return ["same graha"];
  const sa = sgn(D, a), sb = sgn(D, b), d = countR(sa, sb), out = [];
  if (sa === sb) out.push("same sign");
  const ab = aspectsSigns(D, a).includes(sb), ba = aspectsSigns(D, b).includes(sa);
  if (ab && ba) out.push("mutual aspect"); else if (ab) out.push(`${a} aspects ${b}`); else if (ba) out.push(`${b} aspects ${a}`);
  if (d === 5 || d === 9) out.push("trine");
  if (SL[sa] === b && SL[sb] === a) out.push("sign exchange");
  else { if (SL[sa] === b) out.push(`${a} in ${b}'s sign`); if (SL[sb] === a) out.push(`${b} in ${a}'s sign`); }
  return out;
}
// Jupiter's link to a graha: same sign, Jupiter's aspect, or trine
export function jupiterLink(D, p) {
  if (p === "Jupiter") return ["is Jupiter"];
  const js = sgn(D, "Jupiter"), ps = sgn(D, p), d = countR(js, ps), out = [];
  if (js === ps) out.push("same sign");
  if (aspectsSigns(D, "Jupiter").includes(ps)) out.push(`Jupiter's ${ordn(d)} aspect`);
  if ((d === 5 || d === 9) && !out.length) out.push("trine");
  return out;
}
// a graha's link to a sign: placed in it, aspects it, trine to it, or connected with its lord
function signLink(D, p, s) {
  const ps = sgn(D, p), d = countR(ps, s), out = [];
  if (ps === s) out.push(`in ${SIGNS[s]}`);
  if (aspectsSigns(D, p).includes(s)) out.push(`aspects ${SIGNS[s]}`);
  if (d === 5 || d === 9) out.push(`trine to ${SIGNS[s]}`);
  const L = SL[s]; if (L !== p) { const c = connections(D, p, L); if (c.length) out.push(`with ${L}, lord of ${SIGNS[s]} (${c.join(", ")})`); } else out.push(`lord of ${SIGNS[s]} itself`);
  return out;
}
const ms = s => new Date(s).getTime();
function lordPeriods(D, lord) {
  const out = [];
  for (const m of D.vimshottari.mahadashas) {
    if (m.lord === lord) out.push({ level: "Mahadasha", md: m.lord, ad: null, start: m.start, end: m.end });
    for (const a of m.sub) if (a.lord === lord && m.lord !== lord) out.push({ level: "Antardasha", md: m.lord, ad: a.lord, start: a.start, end: a.end });
  }
  return out;
}
export function govtJob(D) {
  const refs = [["Lagna", D.asc.sign], ["Moon", sgn(D, "Moon")]];
  return refs.map(([from, r]) => {
    const L = h => SL[mod(r + h - 1, 12)], L4 = L(4), L9 = L(9), L10 = L(10), s4 = mod(r + 3, 12);
    const a = L4 === "Jupiter" ? [] : connections(D, L4, "Jupiter");
    const c49 = connections(D, L4, L9), j4 = jupiterLink(D, L4), j9 = jupiterLink(D, L9);
    const b = c49.length && j4.length && j9.length;
    const dd = signLink(D, L10, s4);
    const yoga = !!(a.length || b);
    return { from, L4, L9, L10, sign4: s4, yoga,
      A: { ok: !!a.length, why: a, note: L4 === "Jupiter" ? "the 4th lord is Jupiter itself" : "" },
      B: { ok: !!b, why: { lords: c49, j4, j9 } },
      D: { ok: !!dd.length, why: dd },
      timing: yoga ? lordPeriods(D, L4) : [] };
  });
}
// Marriage timing (the user's technique)
//  Male:   Jupiter transits natal Venus's sign or the 5th/9th/7th from Venus (the year); inside it, Venus transits the 5th/9th/7th
//          from natal Jupiter (the month).
//  Female: Jupiter transits the 5th/9th/7th from natal Mars (the year); inside it, Mars transits the 5th/9th/7th from natal Jupiter.
//  A window is stronger when an antardasha of the 7th lord or of a graha in the 7th (from the Lagna) runs inside it.
const VENUS_REL = { 1: "over natal Venus", 5: "5th from Venus", 9: "9th from Venus", 7: "7th from Venus" };
const TRI7 = { 5: "5th", 9: "9th", 7: "7th" };
function spansIn(D, p, signs, jd0, jd1, step = 1) {
  const sg = jd => Math.floor(E.bodies(jd, D.meta.ayanamsa, D.meta.node)[p].lon / 30), out = [];
  let a = jd0, sa = sg(a), cur = signs.includes(sa) ? { sign: sa, jd0: a } : null;
  while (a < jd1) {
    const b = Math.min(a + step, jd1), sb = sg(b);
    if (sb !== sa) { let lo = a, hi = b; for (let i = 0; i < 25; i++) { const m = (lo + hi) / 2; if (sg(m) === sa) lo = m; else hi = m; }
      if (cur) { cur.jd1 = hi; out.push(cur); cur = null; } if (signs.includes(sb)) cur = { sign: sb, jd0: hi }; sa = sb; }
    a = b;
  }
  if (cur) { cur.jd1 = jd1; out.push(cur); }
  return out;
}
export function marriageWindows(D, sex = "M", ageFrom = 16, ageTo = 75) {
  const fem = sex === "F", v = sgn(D, "Venus"), ma = sgn(D, "Mars"), ju = sgn(D, "Jupiter"), s7 = mod(D.asc.sign + 6, 12), L7 = SL[s7];
  const in7 = D.planets.filter(r => r.sign === s7).map(r => r.name), keys = [...new Set([L7, ...in7])];
  const b0 = D.meta.jd, jd0 = b0 + ageFrom * YD, jd1 = b0 + ageTo * YD;
  const base = fem ? ma : v, baseName = fem ? "Mars" : "Venus";
  const relOf = s => { const d = countR(base, s); return fem ? (TRI7[d] ? `${TRI7[d]} from natal Mars` : null) : VENUS_REL[d] || null; };
  const sub = fem ? "Mars" : "Venus", subSigns = [5, 9, 7].map(k => mod(ju + k - 1, 12));
  const J = ingresses(D, "Jupiter", jd0, jd1).segs.filter(s => relOf(s.sign));
  const out = [];
  for (const s of J) {
    const ads = [], mds = new Set();
    for (const m of D.vimshottari.mahadashas) {
      const ma0 = E.msToJd(ms(m.start)), mb = E.msToJd(ms(m.end)); if (mb <= s.jd0 || ma0 >= s.jd1) continue;
      if (keys.includes(m.lord)) mds.add(m.lord);
      for (const a of m.sub) { const aa = E.msToJd(ms(a.start)), ab = E.msToJd(ms(a.end)); if (ab <= s.jd0 || aa >= s.jd1) continue;
        const st = Math.max(ms(a.start), E.jdToMs(s.jd0)), en = Math.min(ms(a.end), E.jdToMs(s.jd1));
        if (keys.includes(a.lord) && en - st >= 7 * 864e5) ads.push({ md: m.lord, ad: a.lord, start: st, end: en }); }
    }
    const months = spansIn(D, sub, subSigns, s.jd0, s.jd1, fem ? 2 : 1).map(x => {
      const a = E.jdToMs(x.jd0), b = E.jdToMs(x.jd1), inAd = ads.find(d => d.start < b && d.end > a);
      return { start: a, end: b, sign: x.sign, rel: `${TRI7[countR(ju, x.sign)]} from natal Jupiter`, best: !!inAd };
    });
    out.push({ jd0: s.jd0, jd1: s.jd1, start: E.jdToMs(s.jd0), end: E.jdToMs(s.jd1), jSign: s.sign, rel: relOf(s.sign),
      strong: ads.length > 0, ads, mdSupport: [...mds], periods: ads.map(x => `${x.md}-${x.ad}`), months, sub });
  }
  return { sex: fem ? "F" : "M", base: baseName, venus: v, mars: ma, jupiter: ju, s7, L7, in7, keys, sub, subSigns, windows: out };
}
export function techSummary(D) {
  const g = govtJob(D).filter(x => x.yoga);
  return g.length ? [{ name: "Government job technique", where: g.map(x => x.from).join(" and ") }] : [];
}

// ---------------------------------------------------------------- Rectification from life events
export const LIFE_EVENTS = {
  marriage: { label: "Marriage", houses: [2, 7, 11], karaka: ["Venus", "Jupiter"], varga: "D9", cusp: 7, good: true },
  child: { label: "Birth of a child", houses: [2, 5, 11], karaka: ["Jupiter"], varga: "D7", cusp: 5, good: true },
  job: { label: "Started a job", houses: [2, 6, 10, 11], karaka: ["Sun", "Saturn", "Mercury"], varga: "D10", cusp: 10, good: true },
  promotion: { label: "Promotion or rise in status", houses: [9, 10, 11], karaka: ["Sun", "Jupiter"], varga: "D10", cusp: 10, good: true },
  govt: { label: "Government job", houses: [4, 6, 10, 11], karaka: ["Sun", "Jupiter"], varga: "D10", cusp: 10, good: true },
  business: { label: "Started a business", houses: [7, 10, 11], karaka: ["Mercury", "Jupiter"], varga: "D10", cusp: 7, good: true },
  property: { label: "Bought property or a house", houses: [4, 11, 2], karaka: ["Mars", "Venus"], varga: "D4", cusp: 4, good: true },
  vehicle: { label: "Bought a vehicle", houses: [4, 11], karaka: ["Venus"], varga: "D4", cusp: 4, good: true },
  education: { label: "Degree or exam success", houses: [4, 5, 9, 11], karaka: ["Mercury", "Jupiter"], varga: "D24", cusp: 4, good: true },
  abroad: { label: "Moved abroad or long travel", houses: [3, 9, 12], karaka: ["Rahu"], varga: "D4", cusp: 12, good: true },
  father: { label: "Father's death", houses: [3, 4, 8, 10], karaka: ["Sun"], varga: "D12", cusp: 9, good: false },
  mother: { label: "Mother's death", houses: [5, 8, 10, 11], karaka: ["Moon"], varga: "D12", cusp: 4, good: false },
  accident: { label: "Accident or surgery", houses: [6, 8, 12], karaka: ["Mars", "Saturn", "Rahu"], varga: "D30", cusp: 8, good: false },
  illness: { label: "Serious illness", houses: [6, 8, 12], karaka: ["Saturn", "Rahu"], varga: "D30", cusp: 6, good: false },
  loss: { label: "Job loss or financial loss", houses: [8, 12, 5], karaka: ["Saturn"], varga: "D10", cusp: 12, good: false },
  separation: { label: "Divorce or separation", houses: [1, 6, 12], karaka: ["Venus", "Saturn"], varga: "D9", cusp: 7, good: false },
};
function signifies(C, code, p, houses) {
  const c = C.charts[code]; if (!c) return [];
  const lag = c.lagna, at = c.planets[p], owner = ["Rahu", "Ketu"].includes(p) ? SL[at] : p, hit = [];
  const hin = countR(lag, at); if (houses.includes(hin)) hit.push(`in ${ordn(hin)}`);
  for (let s = 0; s < 12; s++) if (SL[s] === owner && houses.includes(countR(lag, s))) hit.push(`${["Rahu", "Ketu"].includes(p) ? "via " + owner + ", " : ""}rules ${ordn(countR(lag, s))}`);
  return hit;
}
function lordsAt(C, ms) {
  const md = C.vimshottari.mahadashas.find(m => ms >= Date.parse(m.start) && ms < Date.parse(m.end));
  const ad = md && md.sub.find(a => ms >= Date.parse(a.start) && ms < Date.parse(a.end));
  const pd = ad && ad.sub && ad.sub.find(a => ms >= Date.parse(a.start) && ms < Date.parse(a.end));
  return [md?.lord, ad?.lord, pd?.lord];
}
export function candidateChart(D, offMin) {
  const m = D.meta, z = zoneOfMeta(m), ms = E.localToJd(m.date, m.time, z).ms + offMin * 6e4;
  return E.compute(E.localDate(ms, z), E.localTime(ms, z), m.lat, m.lon, z.kind === "fixed" ? null : m.tz, m.ayanamsa, m.node, z.kind === "fixed" ? String(z.off / 36e5) : null, m.name);
}
export function scoreEvents(C, events) {
  let total = 0; const per = [];
  const K = kp(C);
  const kpSig = p => K.sig.filter(c => [c.l1, c.l2, c.l3, c.l4].some(l => l.includes(p))).map(c => c.h);
  for (const ev of events) {
    const T = LIFE_EVENTS[ev.type]; if (!T || !ev.date) continue;
    const ms = Date.parse(ev.date + "T06:30:00Z"), L = lordsAt(C, ms), why = []; let pts = 0;
    L.forEach((p, i) => { if (!p) return; const w = [1, 2, 3][i], lvl = ["MD", "AD", "PD"][i];
      const h1 = signifies(C, "D1", p, T.houses); if (h1.length) { pts += w; why.push(`${lvl} ${p} ${h1.join(", ")}`); }
      const hv = signifies(C, T.varga, p, T.houses); if (hv.length) { pts += w * 0.5; why.push(`${lvl} ${p} in ${T.varga}: ${hv.join(", ")}`); }
      if (T.karaka.includes(p)) pts += w * 0.3; });
    const sub = K.cusps[T.cusp - 1].sub, ks = kpSig(sub), kh = ks.filter(h => T.houses.includes(h));
    if (kh.length) { pts += 3; why.push(`KP: cusp ${T.cusp} sub lord ${sub} signifies ${kh.join(", ")}`); }
    const jd = E.msToJd(ms), B = E.bodies(jd, C.meta.ayanamsa, C.meta.node), hs = mod(C.asc.sign + T.cusp - 1, 12);
    const js = Math.floor(B.Jupiter.lon / 30), ss = Math.floor(B.Saturn.lon / 30), jOn = [1, 5, 7, 9].includes(countR(js, hs)), sOn = [1, 3, 7, 10].includes(countR(ss, hs));
    if (T.good ? jOn : sOn) { pts += 1; why.push(`${T.good ? "Jupiter" : "Saturn"} transit on the ${ordn(T.cusp)}`); }
    if (jOn && sOn) { pts += 1; why.push(`double transit on the ${ordn(T.cusp)}`); }
    total += pts; per.push({ type: ev.type, date: ev.date, pts, lords: L.filter(Boolean).join("–"), why });
  }
  return { total, per };
}

// ---------------------------------------------------------------- Jupiter transit diary (Bhrigu Nandi Nadi style)
export const JUP_MEANING = {
  Lagna: "self, health and a fresh start", Sun: "father, authority, government and recognition", Moon: "mother, mind, home and public life",
  Mars: "brothers, property, land and courage", Mercury: "education, business, communication and friends", Jupiter: "growth, teachers, children and wisdom",
  Venus: "marriage and spouse, comforts, vehicles and the arts", Saturn: "career and work, responsibility and stability", Rahu: "foreign links, sudden rise, unusual openings",
  Ketu: "a spiritual turn, detachment and research",
};
export function jupiterDiary(D, toAge = 90, sex = "M") {
  const b = D.meta.jd, segs = ingresses(D, "Jupiter", b, b + toAge * YD).segs, v = sgn(D, "Venus"), mo = sgn(D, "Moon"), lag = D.asc.sign;
  const at = s => [...(lag === s ? ["Lagna"] : []), ...PL.filter(p => sgn(D, p) === s)];
  return segs.map(s => {
    const over = at(s.sign), asp = [5, 7, 9].flatMap(k => at(mod(s.sign + k - 1, 12)).map(p => ({ p, k })));
    const md = lordsAt(D, E.jdToMs(s.jd0));
    return { jd0: s.jd0, jd1: s.jd1, start: E.jdToMs(s.jd0), end: E.jdToMs(s.jd1), sign: s.sign, house: countR(lag, s.sign), fromMoon: countR(mo, s.sign),
      over, asp, marriage: sex === "F" ? (TRI7[countR(sgn(D, "Mars"), s.sign)] ? `${TRI7[countR(sgn(D, "Mars"), s.sign)]} from natal Mars` : null) : VENUS_REL[countR(v, s.sign)] || null, dasha: md.filter(Boolean).slice(0, 2).join(" – "), age0: (s.jd0 - b) / YD, age1: (s.jd1 - b) / YD };
  });
}

// ---------------------------------------------------------------- Bhrigu Bindu (midpoint of the arc from Rahu forward to the Moon, mean node)
export function bhriguBindu(D) {
  const ra = row(D, "Rahu").lon, mo = row(D, "Moon").lon, lon = mod(ra + mod(mo - ra, 360) / 2, 360), s = Math.floor(lon / 30);
  const n = Math.floor(lon / (360 / 27)), pada = Math.floor((lon % (360 / 27)) / (360 / 108)) + 1;
  return { lon, sign: s, deg: lon - s * 30, house: countR(D.asc.sign, s), fromMoon: countR(sgn(D, "Moon"), s), nak: E.NAKSHATRAS[n], pada, nakLord: E.VIM_ORDER[n % 9], lord: SL[s] };
}
const crossRoots = (D, p, target, jd0, jd1, step) => {
  const f = jd => { let d = mod(E.bodies(jd, D.meta.ayanamsa, D.meta.node)[p].lon - target, 360); return d > 180 ? d - 360 : d; }, out = [];
  let a = jd0, fa = f(a);
  while (a < jd1) { const b = Math.min(a + step, jd1), fb = f(b);
    if (Math.sign(fa) !== Math.sign(fb) && Math.abs(fa) < 90 && Math.abs(fb) < 90) { let lo = a, hi = b, flo = fa; for (let i = 0; i < 35; i++) { const m = (lo + hi) / 2, fm = f(m); if (Math.sign(fm) === Math.sign(flo)) { lo = m; flo = fm; } else hi = m; }
      const jd = (lo + hi) / 2; out.push({ jd, ms: E.jdToMs(jd), retro: E.bodies(jd, D.meta.ayanamsa, D.meta.node)[p].speed < 0 }); }
    a = b; fa = fb; }
  return out;
};
// slow planets over the Bhrigu Bindu: exact passes from birth to `years` ahead, with the dasha running
export function bbTransits(D, years = 30) {
  const B = bhriguBindu(D), b0 = D.meta.jd, end = E.msToJd(Date.now()) + years * YD, out = [];
  for (const [p, st] of [["Jupiter", 4], ["Saturn", 8], ["Rahu", 10], ["Ketu", 10]])
    for (const x of crossRoots(D, p, B.lon, b0, end, st)) { const L = lordsAt(D, x.ms); out.push({ p, ...x, dasha: L.filter(Boolean).slice(0, 2).join(" – "), age: (x.jd - b0) / YD }); }
  return { B, passes: out.sort((a, b) => a.jd - b.jd) };
}

// ---------------------------------------------------------------- Vargottama with the Ashtakavarga check (the user's rule)
// A vargottama graha gives its results only when its sign has 25 or more Sarvashtakavarga bindus.
export function vargottamaCheck(D) {
  const sav = ashtakavarga(D).sav;
  return D.planets.filter(r => r.vargottama).map(r => ({ p: r.name, sign: r.sign, house: r.house, sav: sav[r.sign], ok: sav[r.sign] >= 25 }));
}

// ---------------------------------------------------------------- Raj Yoga, First and Second Grade (the user's rules, D1 from the Lagna)
export function rajYoga(D) {
  const lag = D.asc.sign, s9 = mod(lag + 8, 12), s10 = mod(lag + 9, 12), L9 = SL[s9], L10 = SL[s10];
  const R = p => row(D, p), H = p => R(p).house, ex = p => R(p).dignity === "Exalted", asp = (p, s) => aspectsSigns(D, p).includes(s);
  const both = L9 === L10 ? `${L9} (lord of both)` : `${L9} (9th lord) and ${L10} (10th lord)`;
  // First grade
  const xch = SEVEN.filter(p => p !== L10 && SL[sgn(D, L10)] === p && SL[sgn(D, p)] === L10);
  const f1 = { ok: !!xch.length, why: xch.length ? `${L10} (10th lord) in sign exchange with ${xch.join(", ")}` : `${L10} (10th lord) is in no sign exchange` };
  const f2 = { ok: ex(L9) && ex(L10), why: `${L9} ${ex(L9) ? "exalted" : "not exalted"}; ${L10} ${ex(L10) ? "exalted" : "not exalted"}` };
  const f3 = { ok: H(L9) === 9 && H(L10) === 10, why: `${L9} in house ${H(L9)}; ${L10} in house ${H(L10)}` };
  const in910 = p => [9, 10].includes(H(p));
  const f4ok = (in910(L9) && ex(L10)) || (in910(L10) && ex(L9));
  const f4 = { ok: L9 !== L10 && f4ok, why: f4ok ? (in910(L9) && ex(L10) ? `${L9} in house ${H(L9)}, ${L10} exalted` : `${L10} in house ${H(L10)}, ${L9} exalted`) : `neither lord sits in the 9th/10th with the other exalted` };
  const sat = sgn(D, "Saturn"), satAsp = [[9, s9], [10, s10]].filter(([, s]) => asp("Saturn", s) || sat === mod(s + 6, 12)).map(([h]) => h);
  const gate = { ok: !!satAsp.length, why: satAsp.length ? `Saturn (house ${H("Saturn")}) aspects the ${satAsp.map(ordn).join(" and ")} house` : `Saturn (house ${H("Saturn")}) aspects neither the 9th nor the 10th` };
  const dus = [...new Set([L9, L10, "Saturn"])].filter(p => [6, 8, 12].includes(H(p)));
  const clean = { ok: !dus.length, why: dus.length ? `${dus.map(p => `${p} in the ${ordn(H(p))}`).join(", ")}` : "none of the 9th lord, 10th lord and Saturn is in the 6th, 8th or 12th" };
  const a = { ok: (L9 === "Mars" || L10 === "Mars") && H("Mars") === 3, why: L9 === "Mars" || L10 === "Mars" ? `Mars (lord of ${L9 === "Mars" ? "9th" : "10th"}) in house ${H("Mars")}${H("Mars") === 3 ? ", aspecting the 9th and 10th" : ""}` : "Mars rules neither the 9th nor the 10th" };
  const b9 = [L9, L10].filter(p => [9, 10, 11].includes(H(p)));
  const b = { ok: !!b9.length, why: b9.length ? b9.map(p => `${p} in house ${H(p)}`).join(", ") : `${both} not in the 9th, 10th or 11th` };
  const c9 = [L9, L10].filter(ex);
  const c = { ok: !!c9.length, why: c9.length ? `${[...new Set(c9)].join(" and ")} exalted` : "neither lord exalted" };
  const js = connections(D, "Jupiter", "Saturn"), first4 = f1.ok || f2.ok || f3.ok || f4.ok;
  const d = { ok: !!js.length && (first4 || gate.ok), why: js.length ? `Jupiter and Saturn: ${js.join(", ")}${!(first4 || gate.ok) ? " — but it counts only with one of rules 1–4 or Saturn's aspect on the 9th/10th" : ""}` : "Jupiter and Saturn are not associated" };
  // 5: (a), (b), (c) need Saturn's aspect on the 9th or 10th; (d) needs that or one of rules 1–4; all need the 6/8/12 check
  const f5 = { ok: clean.ok && ((gate.ok && (a.ok || b.ok || c.ok)) || d.ok), gate, clean, parts: { a, b, c, d } };
  const first = [f1, f2, f3, f4];
  // Second grade
  const s1 = { ok: !!connections(D, L9, L10).length && in910(L9) && in910(L10), why: `${L9} in house ${H(L9)}, ${L10} in house ${H(L10)}${L9 !== L10 && connections(D, L9, L10).length ? "; " + connections(D, L9, L10).join(", ") : ""}` };
  const exIn = s => D.planets.filter(r => SEVEN.includes(r.name) && r.sign === s && r.dignity === "Exalted").map(r => r.name);
  const e9 = exIn(s9), e10 = exIn(s10);
  const s2 = { ok: !!e9.length && !!e10.length, why: `9th: ${e9.join(", ") || "no exalted graha"}; 10th: ${e10.join(", ") || "no exalted graha"}` };
  const exAsp = s => SEVEN.filter(p => ex(p) && asp(p, s));
  const a9 = exAsp(s9), a10 = exAsp(s10);
  const s3 = { ok: !!a9.length && !!a10.length, why: `9th aspected by ${a9.join(", ") || "no exalted graha"}; 10th by ${a10.join(", ") || "no exalted graha"}` };
  const x9 = asp(L9, s10), x10 = asp(L10, s9);
  const s4 = { ok: x9 && x10, why: `${L9} ${x9 ? "aspects" : "does not aspect"} the 10th; ${L10} ${x10 ? "aspects" : "does not aspect"} the 9th` };
  const second = [s1, s2, s3, s4];
  return { L9, L10, first, f5, second, firstOk: first.some(x => x.ok) || f5.ok, secondOk: second.some(x => x.ok) };
}

// ---------------------------------------------------------------- Kalachakra dasha (BPHS; full-cycle fraction method)
// Researched Dec 2026 against BPHS (Santhanam, G.C. Sharma), PVR Narasimha Rao's tutorial and JHora, Sanjay Rath (SJC 2005),
// Sumeet Chugh, Maitreya (Saravali) and PyJHora. The most widely followed reading:
//  · the Moon's nakshatra pada picks one of 16 nine-sign cycles (4 groups × 4 padas); Revati is in the Ashwini group (BPHS 46.58)
//  · balance: the fraction of the pada the Moon has crossed × the cycle's paramayus has already elapsed at birth
//  · antardashas: the same cycle's nine signs, starting from the dasha sign, each = dasha years × sign years ÷ paramayus
//  · after the ninth sign the next pada's cycle follows (pada 4 passes to pada 1 of the other group in the same chakra)
//  · gatis (BPHS): Manduka Vi→Cn, Le→Ge; Markati Le→Cn (a turn back at Cancer/Leo); Simhavalokana Pi→Sc, Sg→Ar (and mirrors)
export const KC_YEARS = [7, 16, 9, 21, 5, 9, 16, 7, 10, 4, 4, 10];
const KC_GROUP = (() => { const g = Array(27); [0, 2, 6, 8, 12, 14, 18, 20, 24, 26].forEach(n => g[n] = 0); [1, 7, 13, 19, 25].forEach(n => g[n] = 1);
  [3, 9, 15, 21].forEach(n => g[n] = 2); [4, 5, 10, 11, 16, 17, 22, 23].forEach(n => g[n] = 3); return g; })();
const KC_CYCLES = [
  [[0, 1, 2, 3, 4, 5, 6, 7, 8], [9, 10, 11, 7, 6, 5, 3, 4, 2], [1, 0, 11, 10, 9, 8, 0, 1, 2], [3, 4, 5, 6, 7, 8, 9, 10, 11]],      // Savya I (Ashwini)
  [[7, 6, 5, 3, 4, 2, 1, 0, 11], [10, 9, 8, 0, 1, 2, 3, 4, 5], [6, 7, 8, 9, 10, 11, 7, 6, 5], [3, 4, 2, 1, 0, 11, 10, 9, 8]],      // Savya II (Bharani)
  [[8, 9, 10, 11, 0, 1, 2, 4, 3], [5, 6, 7, 11, 10, 9, 8, 7, 6], [5, 4, 3, 2, 1, 0, 8, 9, 10], [11, 0, 1, 2, 4, 3, 5, 6, 7]],      // Apasavya I (Rohini)
  [[11, 10, 9, 8, 7, 6, 5, 4, 3], [2, 1, 0, 8, 9, 10, 11, 0, 1], [2, 4, 3, 5, 6, 7, 11, 10, 9], [8, 7, 6, 5, 4, 3, 2, 1, 0]]];     // Apasavya II (Mrigashira)
const KC_GNAME = ["Savya I (Ashwini group)", "Savya II (Bharani group)", "Apasavya I (Rohini group)", "Apasavya II (Mrigashira group)"];
const kcParam = (g, p) => KC_CYCLES[g][p].reduce((s, x) => s + KC_YEARS[x], 0);
const kcNext = (g, p) => p < 3 ? [g, p + 1] : [g ^ 1, 0];
// a gati on the step a→b, given the direction of the step before it
function kcGati(a, b, prevDir) {
  const d = mod(b - a, 12), pair = (x, y) => a === x && b === y;
  if ((d === 4 || d === 8) && (pair(11, 7) || pair(8, 0) || pair(7, 11) || pair(0, 8))) return "Simhavalokana";
  if ((d === 2 || d === 10) && (pair(5, 3) || pair(4, 2) || pair(3, 5) || pair(2, 4))) return "Manduka";
  if ((pair(4, 3) || pair(3, 4)) && prevDir && (d === 1 ? 1 : -1) !== prevDir) return "Markati";
  return null;
}
const kcDir = (a, b) => { const d = mod(b - a, 12); return d === 0 ? 0 : d <= 6 ? 1 : -1; };
// method "full": the pada fraction is applied to the whole cycle (BPHS as translated by Santhanam; JHora; Sanjay Rath; Sumeet Chugh)
// method "first": the pada fraction is applied to the cycle's first dasha only (B.V. Raman; Phaladeepika 22.10)
export function kalachakra(D, method = "full", toAge = 120) {
  const mo = row(D, "Moon").lon, P = 360 / 108, pi = Math.floor(mo / P), nak = Math.floor(pi / 4), pada = pi % 4, frac = (mo - pi * P) / P;
  const g0 = KC_GROUP[nak], cyc0 = KC_CYCLES[g0][pada], param0 = kcParam(g0, pada), savya = g0 < 2;
  const deha = savya ? cyc0[0] : cyc0[8], jeeva = savya ? cyc0[8] : cyc0[0];
  const elapsed = frac * param0, now = Date.now(), zone = zoneOfMeta(D.meta);
  let k = 0, acc = 0;
  if (method !== "first") while (k < 8 && acc + KC_YEARS[cyc0[k]] <= elapsed) acc += KC_YEARS[cyc0[k++]];
  const inFirst = method === "first" ? frac * KC_YEARS[cyc0[0]] : elapsed - acc;
  const stampY = y => { const t = dms_(D, y); return { t, s: stamp(t, zone) }; };
  // sub-periods: the cycle's nine signs from position i, each = span × years ÷ paramayus
  const subs = (g, p, i, y0, span, depth) => { const c = KC_CYCLES[g][p], par = kcParam(g, p), out = []; let y = y0, prevDir = 0, prev = null;
    for (let j = 0; j < 9; j++) { const ix = (i + j) % 9, s = c[ix], dur = span * KC_YEARS[s] / par, a = stampY(y), b = stampY(y + dur);
      const gati = prev == null ? null : kcGati(prev, s, prevDir);
      const it = { sign: s, lord: SL[s], t0: a.t, t1: b.t, start: a.s, end: b.s, current: a.t <= now && now < b.t, gati };
      if (depth > 1) it.sub = subs(g, p, ix, y, dur, depth - 1);
      out.push(it); if (prev != null) prevDir = kcDir(prev, s) || prevDir; prev = s; y += dur; }
    return out; };
  const periods = []; let g = g0, p = pada, i = k, y = -inFirst, prev = k > 0 ? cyc0[k - 1] : null, prevDir = k > 1 ? kcDir(cyc0[k - 2], cyc0[k - 1]) : 0, cycleNo = 0;
  while (y < toAge) {
    const c = KC_CYCLES[g][p], s = c[i], yrs = KC_YEARS[s], a = stampY(y), b = stampY(y + yrs);
    const gati = prev == null ? null : kcGati(prev, s, prevDir);
    periods.push({ sign: s, lord: SL[s], years: yrs, t0: a.t, t1: b.t, start: a.s, end: b.s, current: a.t <= now && now < b.t, gati,
      cycle: { group: g, pada: p + 1, name: KC_GNAME[g], param: kcParam(g, p), birth: cycleNo === 0 },
      deha: cycleNo === 0 && s === deha && (savya ? i === 0 : i === 8), jeeva: cycleNo === 0 && s === jeeva && (savya ? i === 8 : i === 0),
      sub: subs(g, p, i, y, yrs, 2) });
    if (prev != null) prevDir = kcDir(prev, s) || prevDir; prev = s; y += yrs;
    if (++i === 9) { [g, p] = kcNext(g, p); i = 0; cycleNo++; }
  }
  const inSign = s => D.planets.filter(r => r.sign === s && r.name !== "Ascendant").map(r => r.name);
  return { method: method === "first" ? "first" : "full", nakshatra: E.NAKSHATRAS[nak], pada: pada + 1, group: KC_GNAME[g0], savya, cycle: cyc0, paramayus: param0, deha, jeeva,
    dehaGrahas: inSign(deha), jeevaGrahas: inSign(jeeva), elapsed, balance: KC_YEARS[cyc0[k]] - inFirst, first: cyc0[k], periods };
}

// ---------------------------------------------------------------- Pranapada (BPHS 3.71–74, Santhanam)
// From sunrise, every 15 vighatis (6 minutes) carries Pranapada one sign: 2° a vighati, 5° a minute.
// Base: the Sun's longitude, + 240° if the Sun is in a fixed sign, + 120° if in a dual sign.
// Sunrise as JHora takes it: centre of the disc, no refraction.
// Rectification (SJC / P.V.R. Narasimha Rao): for a human birth Pranapada sits in the 1st, 5th, 7th or 9th from the Moon in the Navamsa.
// Also shown: the same from the Navamsa Lagna, and trine or 7th from the Lagna in the Rasi (Jyotisha Ratnakara).
const navOf = lon => { const s = Math.floor(mod(lon, 360) / 30), part = Math.floor((mod(lon, 360) - s * 30) / (10 / 3)); return mod([s, s + 8, s + 4][s % 3] + part, 12); };
const GOOD_PP = [1, 5, 7, 9];
function lastSunrise(D) {
  const jd = D.meta.jd, { lat, lon } = D.meta;
  let r = E.hinduSunrise(jd - 1.1, lat, lon); if (r == null) return null;
  for (let i = 0; i < 3; i++) { const n = E.hinduSunrise(r + 0.01, lat, lon); if (n != null && n <= jd) r = n; else break; }
  return r;
}
export function pranapada(D) {
  const rise = lastSunrise(D); if (rise == null) return null;
  const sunR = row(D, "Sun"), moR = row(D, "Moon"), sun = sunR.lon, ss = Math.floor(sun / 30);
  const base = sun + [0, 240, 120][ss % 3];
  const at = dtMin => { // dtMin minutes from the birth moment
    const vig = (D.meta.jd - rise) * 1440 / 0.4 + dtMin / 0.4, lonPP = mod(base + (sunR.speed || 1) * dtMin / 1440 + vig * 2, 360);
    const moon = mod(moR.lon + (moR.speed || 13.2) * dtMin / 1440, 360);
    return { lon: lonPP, d9: navOf(lonPP), moonD9: navOf(moon) };
  };
  const now = at(0), lagD9 = D.charts.D9.lagna, sign = Math.floor(now.lon / 30);
  const fromMoon = countR(now.moonD9, now.d9), fromLagD9 = countR(lagD9, now.d9), fromLag = countR(D.asc.sign, sign);
  // nearest birth times (to the second, within ± 6 minutes) that satisfy the Moon rule in the Navamsa
  const wins = []; let open = null;
  for (let s = -360; s <= 360; s++) { const x = at(s / 60), ok = GOOD_PP.includes(countR(x.moonD9, x.d9));
    if (ok && !open) open = { s0: s, d9: x.d9 }; if ((!ok || s === 360) && open) { wins.push({ ...open, s1: ok ? s : s - 1 }); open = null; } }
  wins.sort((a, b) => Math.min(Math.abs(a.s0), Math.abs(a.s1), a.s0 <= 0 && a.s1 >= 0 ? 0 : 1e9) - Math.min(Math.abs(b.s0), Math.abs(b.s1), b.s0 <= 0 && b.s1 >= 0 ? 0 : 1e9));
  return { lon: now.lon, sign, deg: now.lon - sign * 30, house: countR(D.asc.sign, sign), d9: now.d9, moonD9: now.moonD9, lagD9,
    sunrise: rise, minutesFromSunrise: (D.meta.jd - rise) * 1440,
    moonRule: { from: fromMoon, ok: GOOD_PP.includes(fromMoon) }, navLagnaRule: { from: fromLagD9, ok: GOOD_PP.includes(fromLagD9) },
    rasiRule: { from: fromLag, ok: GOOD_PP.includes(fromLag) }, windows: wins.slice(0, 4) };
}

// ---------------------------------------------------------------- Vimshottari below pratyantar: sookshma (and prana), on demand
// Each level splits its parent in the Vimshottari order from the parent's lord, in proportion to the lords' years (÷ 120).
export function vimChildren(D, item) {
  const order = VO.slice(VO.indexOf(item.lord)).concat(VO.slice(0, VO.indexOf(item.lord))), now = Date.now(), zone = zoneOfMeta(D.meta);
  const mk = (l, a, b, y0, y) => ({ lord: l, start: stamp(a, zone), end: stamp(b, zone), t0: a, t1: b, y0, y, current: a <= now && now < b });
  if (item.y0 != null && item.y != null) { let y = item.y0; return order.map(l => { const d = item.y * VY[l] / 120, it = mk(l, dms_(D, y), dms_(D, y + d), y, d); y += d; return it; }); }
  // a period without dasha-year bounds (older charts): split its dates in proportion
  const t0 = item.t0 ?? E.localToJd(item.start, "00:00:00", zone).ms, t1 = item.t1 ?? E.localToJd(item.end, "00:00:00", zone).ms; let t = t0;
  return order.map(l => { const d = (t1 - t0) * VY[l] / 120, it = mk(l, t, t + d); t += d; return it; });
}

// ---------------------------------------------------------------- BTR through the marriage date (the user's technique, D1)
// On the marriage date: antardasha, pratyantar and sookshma must each be of Venus (karaka) or the 1st, 7th or 12th lord;
// Rahu or Ketu sitting in the 1st, 7th or 12th also qualify (they give their dispositor's results); a planet merely sitting
// there does not. Pratyantar and sookshma may not be the same planet (antardasha and pratyantar may). Mahadasha is not used.
export function marriageQualifiers(D) {
  const lag = D.asc.sign, L = h => SL[mod(lag + h - 1, 12)], why = {};
  const add = (p, w) => { (why[p] = why[p] || []).push(w); };
  add("Venus", "karaka"); [[1, "1st"], [7, "7th"], [12, "12th"]].forEach(([h, n]) => add(L(h), `${n} lord`));
  for (const n of ["Rahu", "Ketu"]) { const h = row(D, n).house; if ([1, 7, 12].includes(h)) add(n, `in the ${ordn(h)}`); }
  return why;
}
export function marriageBTR(D, ms) {
  const Q = marriageQualifiers(D), M = D.vimshottari.mahadashas, inP = x => Date.parse(x.start) <= ms && ms < Date.parse(x.end);
  const md = M.find(inP), ad = md && md.sub.find(inP), pd = ad && ad.sub.find(inP), sd = pd ? vimChildren(D, pd).find(x => x.t0 <= ms && ms < x.t1) : null;
  if (!ad || !pd || !sd) return { ok: false, out: true, Q };
  const chk = x => ({ lord: x.lord, ok: !!Q[x.lord], why: Q[x.lord] ? Q[x.lord].join(", ") : "" });
  const A = chk(ad), P = chk(pd), S = chk(sd), diff = pd.lord !== sd.lord;
  return { Q, ad: A, pd: P, sd: S, diff, ok: A.ok && P.ok && S.ok && diff, sdEnds: sd.t1, sdStarts: sd.t0 };
}
// Second-by-second search (used by Run): Moon and nodes interpolated from minute samples, Lagna from the houses call each second,
// Pranapada analytic (5° a minute); cross-checked against full recomputes.
// On each marriage date: antardasha, pratyantar and sookshma lords must each be Venus, the 1st, 7th or 12th lord (D1),
// or Rahu/Ketu sitting in the 1st, 7th or 12th (they give their dispositor's results); pratyantar ≠ sookshma.
// Hard rule at that time: Pranapada in the 1st, 5th or 9th house of the Navamsa (from the Navamsa Lagna).
function vimAt(moon, Y) {
  const NK = 360 / 27, n = Math.floor(mod(moon, 360) / NK), i = n % 9, frac = (mod(moon, 360) - n * NK) / NK;
  let e = Y + frac * VY[VO[i]], k = 0;
  while (e >= VY[VO[(i + k) % 9]] && k < 27) e -= VY[VO[(i + k++) % 9]];
  const md = VO[(i + k) % 9];
  const sub = (lord, span, x) => { const st = VO.indexOf(lord); for (let j = 0; j < 9; j++) { const l = VO[(st + j) % 9], d = span * VY[l] / 120; if (x < d || j === 8) return [l, x, d]; x -= d; } };
  const [ad, e2, dA] = sub(md, VY[md], e), [pd, e3, dP] = sub(ad, dA, e2), [sd] = sub(pd, dP, e3);
  return { md, ad, pd, sd };
}
const ordH = h => h + (h === 1 ? "st" : h === 2 ? "nd" : h === 3 ? "rd" : "th");
// ---------------------------------------------------------------- Varga Chatushtaya (Skanda Hora; Saunaka Hora, Prasnaratna)
// Multiply the sidereal Lagna by 9, 12, 81 (Kunda, Prasna Marga) and 108, drop whole circles; each result should fall in the
// Moon's birth nakshatra or a trine of it (the 10th or 19th nakshatra from it). Two or more of the four passing = time accepted.
// Also shown, for comparison only: SJC's Kunda reading (Visti Larsen / Sanjay Rath), Kunda sign in trine or 7th from the Rasi Lagna.
export function vargaChatushtaya(asc, moon) {
  const NK = 360 / 27, mn = Math.floor(mod(moon, 360) / NK);
  const mults = [9, 12, 81, 108].map(m => { const lon = mod(asc * m, 360), n = Math.floor(lon / NK); return { m, lon, n, nak: NAKS[n], from: mod(n - mn, 27) + 1, ok: mod(n - mn, 9) === 0 }; });
  const count = mults.filter(x => x.ok).length, k = mults[2], ks = Math.floor(k.lon / 30), from = countR(Math.floor(mod(asc, 360) / 30), ks);
  return { moonNak: NAKS[mn], mults, count, ok: count >= 2, kunda: k, sjc: { sign: ks, from, ok: [1, 5, 7, 9].includes(from) } };
}
export function btrMarriage(D, dates, range = 0) {
  const { lat, lon } = D.meta, jd0 = D.meta.jd, ayan = D.meta.ayanamsa, node = D.meta.node, zone = zoneOfMeta(D.meta);
  const mjs = dates.filter(Boolean).map(d => E.msToJd(E.localToJd(d, "12:00:00", zone).ms)).filter(j => j > jd0);
  const P = pranapada(D); if (!P || !mjs.length) return null;
  const N = Math.ceil(range / 60) + 1, smp = new Map();
  const S = k => { if (!smp.has(k)) smp.set(k, E.bodies(jd0 + k * 60 / 86400, ayan, node)); return smp.get(k); };
  const lerp = (a, b, f) => mod(a + (mod(b - a + 180, 360) - 180) * f, 360);
  const sunSp = row(D, "Sun").speed || 1;
  const evalAt = s => {
    const k = Math.floor(s / 60), f = s / 60 - k, A = S(k), B = S(k + 1);
    const moon = lerp(A.Moon.lon, B.Moon.lon, f), rahu = lerp(A.Rahu.lon, B.Rahu.lon, f);
    const asc = E.angles(jd0 + s / 86400, lat, lon, "W", ayan).asc, lag = Math.floor(asc / 30), d9 = navOf(asc);
    const Q = new Map([["Venus", "karaka"]]);
    for (const h of [1, 7, 12]) { const L = SL[mod(lag + h - 1, 12)]; Q.set(L, (Q.has(L) ? Q.get(L) + ", " : "") + ordH(h) + " lord"); }
    for (const [nd, nl] of [["Rahu", rahu], ["Ketu", mod(rahu + 180, 360)]]) { const h = countR(lag, Math.floor(nl / 30)); if ([1, 7, 12].includes(h)) Q.set(nd, `in ${ordH(h)}, for ${SL[Math.floor(nl / 30)]}`); }
    const pp = mod(P.lon + 5 * s / 60 + sunSp * s / 86400, 360), ppH = countR(d9, navOf(pp)), ppOk = [1, 5, 9].includes(ppH);
    const ev = mjs.map(mj => { const bj = jd0 + s / 86400, Y = E.dashaYear() === "true" ? E.dashaClock(bj, ayan).years(mj) : (mj - bj) / 365.25, v = vimAt(moon, Y);
      const ok = { ad: Q.has(v.ad), pd: Q.has(v.pd), sd: Q.has(v.sd), diff: v.pd !== v.sd }; return { ...v, ok, pass: ok.ad && ok.pd && ok.sd && ok.diff }; });
    const vc = vargaChatushtaya(asc, moon), mp = ppOk && ev.every(x => x.pass);
    return { s, lag, d9, Q, ppH, ppOk, ev, vc, mp, pass: mp && vc.ok };
  };
  const here = evalAt(0);
  if (!range) return { here };
  const wins = []; let open = null, mpN = 0, vcN = 0, mpNear = null, vcNear = null;
  const nearer = (a, s) => a == null || Math.abs(s) < Math.abs(a) ? s : a;
  for (let s = -range; s <= range; s++) { const x = evalAt(s), ok = x.pass;
    if (x.mp) { mpN++; mpNear = nearer(mpNear, s); } if (x.vc.ok) { vcN++; vcNear = nearer(vcNear, s); }
    if (ok && !open) open = { s0: s }; if (open && (!ok || s === range)) { open.s1 = ok ? s : s - 1; wins.push(open); open = null; } }
  const dist = w => w.s0 <= 0 && w.s1 >= 0 ? 0 : Math.min(Math.abs(w.s0), Math.abs(w.s1));
  wins.sort((a, b) => dist(a) - dist(b));
  const best = wins[0] ? (wins[0].s0 <= 0 && wins[0].s1 >= 0 ? 0 : Math.abs(wins[0].s0) < Math.abs(wins[0].s1) ? wins[0].s0 : wins[0].s1) : null;
  return { here, wins: wins.slice(0, 6), best, bestEval: best != null ? evalAt(best) : null, diag: { mpN, vcN, mpNear, vcNear } };
}
