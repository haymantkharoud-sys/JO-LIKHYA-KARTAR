// Jo Likhya Kartar — on-device Jyotish engine.
// A line-for-line port of engine.py, running the Swiss Ephemeris (Moshier) compiled to WebAssembly.
// Output has the same shape as the Mac app's /api/chart, so the same interface works on both.
import Swisseph from './swisseph.js';

let M = null, buf = null;
export async function init() {
  if (M) return;
  const node = !!globalThis.process?.versions?.node;
  M = await Swisseph({ locateFile: p => { const u = new URL(p, import.meta.url); return node ? decodeURIComponent(u.pathname) : u.href; } });
  buf = { xx: M._malloc(6 * 8), serr: M._malloc(256), cusps: M._malloc(13 * 8), ascmc: M._malloc(10 * 8),
          geo: M._malloc(3 * 8), tret: M._malloc(10 * 8) };
}
const F64 = (ptr, n) => new Float64Array(M.HEAPF64.buffer, ptr, n);

export const SIGNS = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
const NAKSHATRAS = ["Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni",
  "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana",
  "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"];
const PLANETS = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"];
const ABBR = { Sun: "Su", Moon: "Mo", Mars: "Ma", Mercury: "Me", Jupiter: "Ju", Venus: "Ve", Saturn: "Sa", Rahu: "Ra", Ketu: "Ke", Asc: "As" };
const SWE_ID = { Sun: 0, Moon: 1, Mars: 4, Mercury: 2, Jupiter: 5, Venus: 3, Saturn: 6 };
const SIGN_LORD = ["Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter"];
const VIM_ORDER = ["Ketu", "Venus", "Sun", "Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury"];
const VIM_YEARS = { Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17 };
const YEAR_DAYS = 365.25;
const AYANAMSAS = { lahiri: 1, raman: 3, krishnamurti: 5, true_chitra: 27, fagan_bradley: 0, yukteshwar: 7 };
const FLG_MOSEPH = 4, FLG_SIDEREAL = 65536, FLG_SPEED = 256;

const EXALT = { Sun: [0, 10], Moon: [1, 3], Mars: [9, 28], Mercury: [5, 15], Jupiter: [3, 5], Venus: [11, 27], Saturn: [6, 20] };
const OWN = { Sun: [4], Moon: [3], Mars: [0, 7], Mercury: [2, 5], Jupiter: [8, 11], Venus: [1, 6], Saturn: [9, 10] };
const MOOLATRIKONA = { Sun: [4, 0, 20], Moon: [1, 3, 30], Mars: [0, 0, 12], Mercury: [5, 16, 20], Jupiter: [8, 0, 10], Venus: [6, 0, 15], Saturn: [10, 0, 20] };
const FRIENDS = { Sun: ["Moon Mars Jupiter", "Venus Saturn"], Moon: ["Sun Mercury", ""], Mars: ["Sun Moon Jupiter", "Mercury"],
  Mercury: ["Sun Venus", "Moon"], Jupiter: ["Sun Moon Mars", "Mercury Venus"], Venus: ["Mercury Saturn", "Sun Moon"], Saturn: ["Mercury Venus", "Sun Moon Mars"] };
const COMBUST_ORB = { Moon: 12, Mars: 17, Mercury: 14, Jupiter: 11, Venus: 10, Saturn: 15 };
const COMBUST_ORB_RETRO = { Mercury: 12, Venus: 8 };
const ASPECT_HOUSES = Object.fromEntries(PLANETS.map(p => [p, [7]]));
Object.assign(ASPECT_HOUSES, { Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10], Rahu: [5, 7, 9], Ketu: [5, 7, 9] });
const TITHI_NAMES = ["Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami", "Shashthi", "Saptami", "Ashtami", "Navami", "Dashami", "Ekadashi", "Dwadashi",
  "Trayodashi", "Chaturdashi", "Purnima", "Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami", "Shashthi", "Saptami", "Ashtami", "Navami",
  "Dashami", "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi", "Amavasya"];
const YOGA_NAMES = ["Vishkambha", "Priti", "Ayushman", "Saubhagya", "Shobhana", "Atiganda", "Sukarma", "Dhriti", "Shula", "Ganda", "Vriddhi", "Dhruva",
  "Vyaghata", "Harshana", "Vajra", "Siddhi", "Vyatipata", "Variyan", "Parigha", "Shiva", "Siddha", "Sadhya", "Shubha", "Shukla", "Brahma", "Indra", "Vaidhriti"];
const KARANA_MOVABLE = ["Bava", "Balava", "Kaulava", "Taitila", "Gara", "Vanija", "Vishti"];
const VARA = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const VARA_LORD = ["Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Sun"];

const mod = (a, n) => ((a % n) + n) % n;
const modality = s => s % 3;
const element = s => s % 4;
const odd = s => s % 2 === 0;

export function vargaSign(lon, n) {
  lon = mod(lon, 360);
  const s = Math.floor(lon / 30);
  let d = Math.min(lon - s * 30, 30 - 1e-9);
  if (n === 1) return s;
  if (n === 2) { const first = d < 15; return odd(s) ? (first ? 4 : 3) : (first ? 3 : 4); }
  if (n === 3) return (s + Math.floor(d / 10) * 4) % 12;
  if (n === 4) return (s + Math.floor(d / 7.5) * 3) % 12;
  if (n === 5) { const part = Math.floor(d / 6); return (odd(s) ? [0, 10, 8, 2, 6] : [1, 5, 11, 9, 7])[part]; }
  if (n === 6) return ((odd(s) ? 0 : 6) + Math.floor(d / 5)) % 12;
  if (n === 7) return ((odd(s) ? s : s + 6) + Math.floor(d / (30 / 7))) % 12;
  if (n === 8) return ([0, 8, 4][modality(s)] + Math.floor(d / 3.75)) % 12;
  if (n === 9) return Math.floor(lon * 9 / 30) % 12;
  if (n === 10) return ((odd(s) ? s : s + 8) + Math.floor(d / 3)) % 12;
  if (n === 12) return (s + Math.floor(d / 2.5)) % 12;
  if (n === 16) return ([0, 4, 8][modality(s)] + Math.floor(d / (30 / 16))) % 12;
  if (n === 20) return ([0, 8, 4][modality(s)] + Math.floor(d / 1.5)) % 12;
  if (n === 24) return ((odd(s) ? 4 : 3) + Math.floor(d / 1.25)) % 12;
  if (n === 27) return ([0, 3, 6, 9][element(s)] + Math.floor(d / (30 / 27))) % 12;
  if (n === 30) {
    const tbl = odd(s) ? [[5, 0], [10, 10], [18, 8], [25, 2], [30, 6]] : [[5, 1], [12, 5], [20, 11], [25, 9], [30, 7]];
    for (const [lim, sg] of tbl) if (d < lim) return sg;
  }
  if (n === 40) return ((odd(s) ? 0 : 6) + Math.floor(d * 40 / 30)) % 12;
  if (n === 45) return ([0, 4, 8][modality(s)] + Math.floor(d * 45 / 30)) % 12;
  if (n === 60) return (s + Math.floor(d * 2)) % 12;
  if (n === 81) return Math.floor(lon * 81 / 30) % 12;
  throw new Error("varga " + n);
}

const VARGAS = [[1, "D1", "Rasi", "Body, general life"], [2, "D2", "Hora", "Wealth"], [3, "D3", "Drekkana", "Siblings, courage"],
  [4, "D4", "Chaturthamsa", "Fortune, property"], [5, "D5", "Panchamsa", "Fame, power"], [6, "D6", "Shashthamsa", "Health, enemies"],
  [7, "D7", "Saptamsa", "Children"], [8, "D8", "Ashtamsa", "Longevity, obstacles"], [9, "D9", "Navamsa", "Spouse, dharma"],
  [10, "D10", "Dasamsa", "Career"], [12, "D12", "Dwadasamsa", "Parents"], [16, "D16", "Shodasamsa", "Vehicles, comforts"],
  [20, "D20", "Vimsamsa", "Spiritual practice"], [24, "D24", "Siddhamsa", "Education"], [27, "D27", "Bhamsa", "Strengths"],
  [30, "D30", "Trimsamsa", "Misfortunes"], [40, "D40", "Khavedamsa", "Maternal legacy"], [45, "D45", "Akshavedamsa", "Paternal legacy"],
  [60, "D60", "Shashtiamsa", "Past-life karma"], [81, "D81", "Navanavamsa", "Subtle strength"]];

function nakInfo(lon) { const span = 360 / 27, i = Math.floor(lon / span), frac = (lon - i * span) / span; return [i, Math.floor(frac * 4) + 1, frac]; }

function dignity(planet, lon) {
  if (planet === "Rahu" || planet === "Ketu") return "";
  const s = Math.floor(lon / 30), d = lon - s * 30, exS = EXALT[planet][0];
  if (s === exS) return "Exalted";
  if (s === (exS + 6) % 12) return "Debilitated";
  const mt = MOOLATRIKONA[planet];
  if (s === mt[0] && mt[1] <= d && d < mt[2]) return "Moolatrikona";
  if (OWN[planet].includes(s)) return "Own sign";
  const lord = SIGN_LORD[s], [f, e] = FRIENDS[planet];
  if (f.split(" ").includes(lord)) return "Friend";
  if (e && e.split(" ").includes(lord)) return "Enemy";
  return "Neutral";
}
function signDignity(planet, s) {
  if (planet === "Rahu" || planet === "Ketu") return "";
  const ex = EXALT[planet][0];
  if (s === ex) return "Exalted";
  if (s === (ex + 6) % 12) return "Debilitated";
  if (OWN[planet].includes(s)) return "Own sign";
  const [f, e] = FRIENDS[planet], lord = SIGN_LORD[s];
  return f.split(" ").includes(lord) ? "Friend" : (e && e.split(" ").includes(lord) ? "Enemy" : "Neutral");
}
const pad = (n, w = 2) => String(n).padStart(w, "0");
function pyRound(x) { const f = Math.floor(x), r = x - f; return r > 0.5 ? f + 1 : r < 0.5 ? f : (f % 2 === 0 ? f : f + 1); }
export function dms(x) {
  let d = Math.trunc(x), m = Math.trunc((x - d) * 60), s = pyRound(((x - d) * 60 - m) * 60);
  if (s === 60) { s = 0; m += 1; }
  if (m === 60) { m = 0; d += 1; }
  return `${pad(d)}°${pad(m)}′${pad(s)}″`;
}

// ---------------------------------------------------------------- time zones (IANA, offline via Intl)
const dtfCache = {};
function zoneParts(ms, tz) {
  const f = dtfCache[tz] || (dtfCache[tz] = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric",
    month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }));
  const o = {}; for (const p of f.formatToParts(new Date(ms))) o[p.type] = p.value;
  return { y: +o.year, mo: +o.month, d: +o.day, h: +o.hour % 24, mi: +o.minute, s: +o.second };
}
function offsetMs(ms, tz) { const p = zoneParts(ms, tz); return Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi, p.s) - Math.floor(ms / 1000) * 1000; }
// A "zone" is {kind:'fixed', off:ms} or {kind:'iana', tz}
function zoneOffsetAt(utcMs, z) { return z.kind === "fixed" ? z.off : offsetMs(utcMs, z.tz); }
function localToUtc(y, mo, d, h, mi, s, z) {
  const guess = Date.UTC(y, mo - 1, d, h, mi, s);
  if (z.kind === "fixed") return guess - z.off;
  let u = guess - offsetMs(guess, z.tz);
  const o2 = offsetMs(u, z.tz); u = guess - o2;
  return u;
}
function partsAt(utcMs, z) { const off = zoneOffsetAt(utcMs, z), t = new Date(utcMs + off);
  return { y: t.getUTCFullYear(), mo: t.getUTCMonth() + 1, d: t.getUTCDate(), h: t.getUTCHours(), mi: t.getUTCMinutes(), s: t.getUTCSeconds(),
    ms: t.getUTCMilliseconds(), off, dow: (t.getUTCDay() + 6) % 7 }; }
function isoLocal(utcMs, z) { const p = partsAt(utcMs, z), o = Math.round(p.off / 1000), sg = o >= 0 ? "+" : "-", a = Math.abs(o);
  const sec = a % 60 ? ":" + pad(a % 60) : "";
  return `${p.y}-${pad(p.mo)}-${pad(p.d)}T${pad(p.h)}:${pad(p.mi)}:${pad(p.s)}${sg}${pad(Math.floor(a / 3600))}:${pad(Math.floor(a / 60) % 60)}${sec}`; }
const ymd = (utcMs, z) => { const p = partsAt(utcMs, z); return `${p.y}-${pad(p.mo)}-${pad(p.d)}`; };
const jdFromMs = ms => ms / 86400000 + 2440587.5;
const msFromJd = jd => (jd - 2440587.5) * 86400000;
const julday = (y, m, d, h) => M.ccall("swe_julday", "number", ["number", "number", "number", "number", "number"], [y, m, d, h, 1]);

function calcUt(jd, id, flags) {
  const r = M.ccall("swe_calc_ut", "number", ["number", "number", "number", "number", "number"], [jd, id, flags, buf.xx, buf.serr]);
  if (r < 0) throw new Error(M.UTF8ToString(buf.serr));
  return Array.from(F64(buf.xx, 6));
}
function riseTrans(jd0, which, lat, lon, bits = 0) {
  F64(buf.geo, 3).set([lon, lat, 0]);
  const r = M.ccall("swe_rise_trans", "number", ["number", "number", "number", "number", "number", "number", "number", "number", "number", "number"],
    [jd0, 0, 0, FLG_MOSEPH, which | bits, buf.geo, 0, 0, buf.tret, buf.serr]);
  return r >= 0 ? F64(buf.tret, 1)[0] : null;
}

// ---------------------------------------------------------------- main compute
export function compute(date, time, lat, lon, tz, ayanamsa = "lahiri", node = "mean", tzoffset = null, name = "") {
  if (!M) throw new Error("Engine not ready");
  const [y, mo, d] = date.split("-").map(Number);
  const parts = time.split(":").map(p => Math.trunc(parseFloat(p)));
  while (parts.length < 3) parts.push(0);
  const [hh, mi, ss] = parts;
  let zone, tzlabel;
  if (tzoffset !== null && tzoffset !== undefined && tzoffset !== "") {
    zone = { kind: "fixed", off: parseFloat(tzoffset) * 3600000 };
    const v = parseFloat(tzoffset); tzlabel = "UTC" + (v >= 0 ? "+" : "") + String(v);
  } else {
    try { new Intl.DateTimeFormat("en-US", { timeZone: tz }); } catch { throw new Error(`Unknown timezone: ${tz}`); }
    zone = { kind: "iana", tz }; tzlabel = tz;
  }
  const utcMs = localToUtc(y, mo, d, hh, mi, ss, zone);
  const u = new Date(utcMs);
  const jd = julday(u.getUTCFullYear(), u.getUTCMonth() + 1, u.getUTCDate(), u.getUTCHours() + u.getUTCMinutes() / 60 + u.getUTCSeconds() / 3600);

  M.ccall("swe_set_sid_mode", "void", ["number", "number", "number"], [AYANAMSAS[ayanamsa] ?? 1, 0, 0]);
  const flags = FLG_MOSEPH | FLG_SIDEREAL | FLG_SPEED;
  const ayan = M.ccall("swe_get_ayanamsa_ut", "number", ["number"], [jd]);

  const pos = {};
  for (const [p, id] of Object.entries(SWE_ID)) { const x = calcUt(jd, id, flags); pos[p] = [x[0], x[3]]; }
  const nx = calcUt(jd, node === "true" ? 11 : 10, flags);
  pos.Rahu = [mod(nx[0], 360), nx[3]];
  pos.Ketu = [mod(nx[0] + 180, 360), nx[3]];
  M.ccall("swe_houses_ex", "number", ["number", "number", "number", "number", "number", "number", "number"],
    [jd, FLG_SIDEREAL, lat, lon, "W".charCodeAt(0), buf.cusps, buf.ascmc]);
  const asc = mod(F64(buf.ascmc, 10)[0], 360), lagna = Math.floor(asc / 30);

  // --- panchanga
  const sun = pos.Sun[0], moon = pos.Moon[0], elong = mod(moon - sun, 360);
  const tithiI = Math.floor(elong / 12), karanaI = Math.floor(elong / 6);
  const karana = karanaI === 0 ? "Kimstughna" : karanaI >= 57 ? ["Shakuni", "Chatushpada", "Naga"][karanaI - 57] : KARANA_MOVABLE[(karanaI - 1) % 7];
  const yogaI = Math.floor(mod(sun + moon, 360) / (360 / 27));
  const midUtc = localToUtc(y, mo, d, 0, 0, 0, zone), mu = new Date(midUtc);
  const jd0 = julday(mu.getUTCFullYear(), mu.getUTCMonth() + 1, mu.getUTCDate(), mu.getUTCHours() + mu.getUTCMinutes() / 60);
  let sunrise = null, sunset = null, varaMs = utcMs;
  try {
    const r = riseTrans(jd0, 1, lat, lon);
    if (r !== null) { sunrise = r; if (jd < r) varaMs = utcMs - 86400000; }
    sunset = riseTrans(jd0, 2, lat, lon);
  } catch { }
  const hms = jdv => { if (jdv === null) return null; const p = partsAt(msFromJd(jdv), zone); return `${pad(p.h)}:${pad(p.mi)}:${pad(p.s)}`; };
  const wd = partsAt(varaMs, zone).dow;
  let [ni, npada] = nakInfo(moon);
  const panchanga = {
    tithi: `${tithiI < 15 ? "Shukla" : "Krishna"} ${TITHI_NAMES[tithiI]}`, tithi_no: tithiI + 1,
    nakshatra: `${NAKSHATRAS[ni]} (pada ${npada})`, yoga: YOGA_NAMES[yogaI], karana,
    vara: VARA[wd], vara_lord: VARA_LORD[wd], sunrise: hms(sunrise), sunset: hms(sunset), moon_phase_deg: Math.round(elong * 100) / 100,
  };

  // --- planetary rows
  const moonBenefic = elong >= 84 && elong <= 276;
  const rows = {};
  for (const p of PLANETS) {
    const [lg, sp] = pos[p], s = Math.floor(lg / 30), [i, pada] = nakInfo(lg);
    const retro = (sp < 0 && p !== "Sun" && p !== "Moon") || p === "Rahu" || p === "Ketu";
    let combust = false;
    if (p in COMBUST_ORB) { const diff = Math.abs(mod(lg - sun + 180, 360) - 180); const orb = retro ? (COMBUST_ORB_RETRO[p] ?? COMBUST_ORB[p]) : COMBUST_ORB[p]; combust = diff <= orb; }
    rows[p] = { name: p, abbr: ABBR[p], lon: lg, sign: s, sign_name: SIGNS[s], deg: lg - s * 30, deg_str: dms(lg - s * 30), house: mod(s - lagna, 12) + 1,
      nakshatra: NAKSHATRAS[i], pada, nak_lord: VIM_ORDER[i % 9], speed: sp, retro, combust, dignity: dignity(p, lg), sign_lord: SIGN_LORD[s],
      navamsa: vargaSign(lg, 9) };
    rows[p].vargottama = rows[p].navamsa === s;
  }
  [ni, npada] = nakInfo(asc);
  const ascRow = { name: "Asc", abbr: "As", lon: asc, sign: lagna, sign_name: SIGNS[lagna], deg: asc - lagna * 30, deg_str: dms(asc - lagna * 30), house: 1,
    nakshatra: NAKSHATRAS[ni], pada: npada, nak_lord: VIM_ORDER[ni % 9], sign_lord: SIGN_LORD[lagna], navamsa: vargaSign(asc, 9), retro: false,
    combust: false, dignity: "", speed: 0 };
  ascRow.vargottama = ascRow.navamsa === lagna;

  // --- natural benefic / malefic
  const maleficSet = new Set(["Sun", "Mars", "Saturn", "Rahu", "Ketu"]), nature = {};
  for (const p of PLANETS) {
    if (maleficSet.has(p)) nature[p] = "malefic";
    else if (p === "Moon") nature[p] = moonBenefic ? "benefic" : "malefic";
    else if (p === "Mercury") {
      const mates = PLANETS.filter(q => q !== "Mercury" && rows[q].sign === rows.Mercury.sign);
      nature[p] = mates.some(q => maleficSet.has(q) || (q === "Moon" && !moonBenefic)) ? "malefic" : "benefic";
    } else nature[p] = "benefic";
  }

  // --- functional nature from lagna
  const owned = Object.fromEntries(PLANETS.map(p => [p, []]));
  for (let s = 0; s < 12; s++) owned[SIGN_LORD[s]].push(mod(s - lagna, 12) + 1);
  const functional = {};
  for (const p of PLANETS) {
    if (p === "Rahu" || p === "Ketu") { functional[p] = { label: `Acts as malefic (nodes); gives results of its dispositor ${rows[p].sign_lord}`, kind: "malefic", houses: [] }; continue; }
    const h = owned[p], tri = h.filter(x => x === 5 || x === 9), ken = h.filter(x => [4, 7, 10].includes(x)), dus = h.filter(x => [6, 8, 12].includes(x));
    let lab, kind;
    if (tri.length && ken.length) { lab = "Yogakaraka (kendra + trikona lord)"; kind = "benefic"; }
    else if (tri.length || h.includes(1)) { lab = "Functional benefic (lord of the Lagna or a trikona)"; kind = "benefic"; }
    else if (dus.length && !((p === "Sun" || p === "Moon") && dus.length === 1 && dus[0] === 8)) { lab = "Functional malefic (dusthana lord)"; kind = "malefic"; }
    else if (h.some(x => x === 3 || x === 11)) { lab = "Functional malefic (3rd/11th lord)"; kind = "malefic"; }
    else if (ken.length) { lab = "Neutral (kendra lord" + (nature[p] === "benefic" ? ", kendradhipati dosha)" : ")"); kind = "neutral"; }
    else { lab = h.includes(2) ? "Neutral (maraka/2nd lord)" : "Neutral"; kind = "neutral"; }
    functional[p] = { label: lab, kind, houses: h };
  }

  // --- aspects
  const aspects = [];
  for (const p of PLANETS) {
    const s = rows[p].sign;
    for (const k of ASPECT_HOUSES[p]) {
      const t = (s + k - 1) % 12;
      aspects.push({ from: p, type: `${k}th`, sign: t, sign_name: SIGNS[t], house: mod(t - lagna, 12) + 1,
        targets: PLANETS.filter(q => q !== p && rows[q].sign === t), nature: nature[p], functional: functional[p].kind, lagna_aspected: t === lagna });
    }
  }
  const conj = [];
  for (let s = 0; s < 12; s++) { const occ = PLANETS.filter(p => rows[p].sign === s); if (occ.length > 1) conj.push({ sign: s, house: mod(s - lagna, 12) + 1, planets: occ }); }

  // --- houses
  const houses = [];
  for (let h = 1; h <= 12; h++) {
    const s = (lagna + h - 1) % 12, recv = aspects.filter(a => a.sign === s);
    houses.push({ house: h, sign: s, sign_name: SIGNS[s], lord: SIGN_LORD[s], lord_house: rows[SIGN_LORD[s]].house,
      occupants: PLANETS.filter(p => rows[p].sign === s), aspected_by: recv.map(a => a.from),
      benefic_aspects: recv.filter(a => a.nature === "benefic").map(a => a.from), malefic_aspects: recv.filter(a => a.nature === "malefic").map(a => a.from) });
  }

  // --- divisional charts
  const charts = {};
  for (const [n, code, nm, sig] of VARGAS) {
    const pl = Object.fromEntries(PLANETS.map(p => [p, vargaSign(rows[p].lon, n)]));
    charts[code] = { n, code, name: nm, signifies: sig, lagna: vargaSign(asc, n), planets: pl,
      dig: Object.fromEntries(PLANETS.map(p => [p, signDignity(p, pl[p])])) };
  }

  // --- chara karakas (7 planet scheme); stable sort like Python's sorted()
  const seven = PLANETS.slice(0, 7).map((p, i) => [p, i]).sort((a, b) => (rows[b[0]].deg - rows[a[0]].deg) || (a[1] - b[1])).map(x => x[0]);
  const kn = ["Atmakaraka", "Amatyakaraka", "Bhratrikaraka", "Matrikaraka", "Putrakaraka", "Gnatikaraka", "Darakaraka"];
  const karakas = seven.map((p, i) => ({ role: kn[i], planet: p, deg: rows[p].deg_str }));

  return {
    meta: { name, date, time, lat, lon, tz: tzlabel, ayanamsa, ayanamsa_value: ayan, ayanamsa_str: dms(ayan), node, local: isoLocal(utcMs, zone), jd },
    panchanga, asc: ascRow, planets: PLANETS.map(p => rows[p]), nature, functional, aspects, conjunctions: conj, houses, charts,
    chart_order: VARGAS.map(v => v[1]), karakas, vimshottari: vimshottari(moon, jd, zone, ayanamsa), abbr: ABBR,
  };
}

// ---------------------------------------------------------------- dasha year
// "true": one dasha year = the Sun's true sidereal motion through 360° (saura year; 1° = one saura day).
// "365.25": a fixed year of 365.25 days.
let DASHA_YEAR = "true";
export function setDashaYear(m) { DASHA_YEAR = m === "365.25" ? "365.25" : "true"; clocks.clear(); }
export const dashaYear = () => DASHA_YEAR;
export const dashaYearLabel = () => DASHA_YEAR === "true" ? "true sidereal (Sun's 360°)" : "365.25 days";
const clocks = new Map(), tables = {};
// unwrapped sidereal longitude of the Sun every 10 days, shared by all charts (one table per ayanamsa, widened when needed)
function sunTable(ayan, jdA, jdB) {
  let T = tables[ayan];
  if (!T || jdA < T.J[0] || jdB > T.J[T.n - 1]) {
    const lo = Math.min(jdA, T ? T.J[0] : 2341972.5 /*1700*/), hi = Math.max(jdB, T ? T.J[T.n - 1] : 2542859.5 /*2250*/), step = 10, n = Math.ceil((hi - lo) / step) + 1;
    const J = new Float64Array(n), L = new Float64Array(n), fl = FLG_MOSEPH | FLG_SIDEREAL; setAyanamsa(ayan);
    let prev = null, off = 0;
    for (let i = 0; i < n; i++) { const jd = lo + i * step, l = calcUt(jd, 0, fl)[0]; if (prev !== null && l < prev - 180) off += 360; prev = l; J[i] = jd; L[i] = l + off; }
    T = tables[ayan] = { J, L, n, j0: lo, step };
  }
  return T;
}
// clock(birthJd).at(y) -> jd when y dasha years have passed since birth (y may be negative); .years(jd) is the inverse
export function dashaClock(birthJd, ayan = "lahiri") {
  const k = birthJd + "|" + ayan + "|" + DASHA_YEAR; if (clocks.has(k)) return clocks.get(k);
  let c;
  if (DASHA_YEAR !== "true") c = { at: y => birthJd + y * YEAR_DAYS, years: jd => (jd - birthJd) / YEAR_DAYS };
  else {
    const T = sunTable(ayan, birthJd - 25 * 365.26, birthJd + 155 * 365.26), { J, L, n, j0, step } = T;
    const q = (i, x) => { const x0 = J[i - 1], x1 = J[i], x2 = J[i + 1]; return L[i - 1] * (x - x1) * (x - x2) / ((x0 - x1) * (x0 - x2)) + L[i] * (x - x0) * (x - x2) / ((x1 - x0) * (x1 - x2)) + L[i + 1] * (x - x0) * (x - x1) / ((x2 - x0) * (x2 - x1)); };
    const lonAt = jd => q(Math.min(n - 2, Math.max(1, Math.round((jd - j0) / step))), jd);
    const b = lonAt(birthJd);
    const at = y => { const tgt = b + y * 360; let lo = 0, hi = n - 1;
      if (tgt <= L[0] || tgt >= L[n - 1]) return birthJd + y * 365.2564;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L[m] < tgt) lo = m; else hi = m; }
      let jd = J[lo] + (tgt - L[lo]) / (L[hi] - L[lo]) * step;
      for (let k = 0; k < 2; k++) jd += (tgt - lonAt(jd)) / ((lonAt(jd + 0.01) - lonAt(jd - 0.01)) / 0.02);
      return jd; };
    const years = jd => (jd <= J[0] || jd >= J[n - 1]) ? (jd - birthJd) / 365.2564 : (lonAt(jd) - b) / 360;
    c = { at, years };
  }
  clocks.set(k, c); if (clocks.size > 60) clocks.delete(clocks.keys().next().value);
  return c;
}

function vimshottari(moon, birthJd, zone, ayan) {
  const [ni, , frac] = nakInfo(moon), lord = VIM_ORDER[ni % 9], firstYears = VIM_YEARS[lord];
  const C = dashaClock(birthJd, ayan), ms = y => msFromJd(C.at(y));
  const rot = l => VIM_ORDER.slice(VIM_ORDER.indexOf(l)).concat(VIM_ORDER.slice(0, VIM_ORDER.indexOf(l)));
  const now = Date.now(), fmt = t => ymd(t, zone);
  // work in dasha years from birth; turn each boundary into a moment with the clock
  function subs(l0, y0, spanY, depth) {
    const out = []; let y = y0, t = ms(y0);
    for (const sl of rot(l0)) {
      const dur = spanY * VIM_YEARS[sl] / 120, ye = y + dur, e = ms(ye);
      const item = { lord: sl, start: fmt(t), end: fmt(e), t0: t, t1: e, y0: y, y: dur, current: t <= now && now < e };
      if (depth > 1) item.sub = subs(sl, y, dur, depth - 1);
      out.push(item); y = ye; t = e;
    }
    return out;
  }
  const mds = []; let y = -frac * firstYears, t = ms(y);
  for (const ml of rot(lord)) {
    const ye = y + VIM_YEARS[ml], e = ms(ye);
    mds.push({ lord: ml, start: fmt(t), end: fmt(e), t0: t, t1: e, y0: y, y: VIM_YEARS[ml], current: t <= now && now < e, sub: subs(ml, y, VIM_YEARS[ml], 2) });
    y = ye; t = e;
  }
  const bal = firstYears * (1 - frac);
  return { moon_nakshatra: NAKSHATRAS[ni], birth_lord: lord, balance_years: bal,
    balance_str: `${Math.trunc(bal)}y ${Math.trunc((bal % 1) * 12)}m ${Math.trunc((((bal % 1) * 12) % 1) * 30)}d`,
    year_days: DASHA_YEAR === "true" ? "true" : YEAR_DAYS, year_label: dashaYearLabel(), mahadashas: mds };
}

// ---------------------------------------------------------------- primitives for advanced features
export function zoneOf(tz, tzoffset = null) {
  if (tzoffset !== null && tzoffset !== undefined && tzoffset !== "") return { kind: "fixed", off: parseFloat(tzoffset) * 3600000 };
  return { kind: "iana", tz: tz || "UTC" };
}
export function localToJd(date, time, zone) {
  const [y, mo, d] = date.split("-").map(Number), p = String(time || "0:0:0").split(":").map(x => Math.trunc(parseFloat(x)));
  while (p.length < 3) p.push(0);
  const ms = localToUtc(y, mo, d, p[0], p[1], p[2], zone);
  return { jd: jdFromMs(ms), ms };
}
export const msToJd = jdFromMs, jdToMs = msFromJd;
export function localParts(ms, zone) { return partsAt(ms, zone); }
export function localDate(ms, zone) { return ymd(ms, zone); }
export function localTime(ms, zone) { const p = partsAt(ms, zone); return `${pad(p.h)}:${pad(p.mi)}:${pad(p.s)}`; }
export function setAyanamsa(key) { M.ccall("swe_set_sid_mode", "void", ["number", "number", "number"], [AYANAMSAS[key] ?? 1, 0, 0]); }
export function ayanamsaAt(jd, key = "lahiri") { setAyanamsa(key); return M.ccall("swe_get_ayanamsa_ut", "number", ["number"], [jd]); }
// sidereal longitudes and speeds of the nine grahas at jd
export function bodies(jd, key = "lahiri", node = "mean") {
  setAyanamsa(key);
  const fl = FLG_MOSEPH | FLG_SIDEREAL | FLG_SPEED, out = {};
  for (const [p, id] of Object.entries(SWE_ID)) { const x = calcUt(jd, id, fl); out[p] = { lon: x[0], speed: x[3], lat: x[1] }; }
  const nx = calcUt(jd, node === "true" ? 11 : 10, fl);
  out.Rahu = { lon: mod(nx[0], 360), speed: nx[3], lat: 0 };
  out.Ketu = { lon: mod(nx[0] + 180, 360), speed: nx[3], lat: 0 };
  return out;
}
// tropical declination of a body (for ayana bala)
export function declination(jd, p) {
  const x = M.ccall("swe_calc_ut", "number", ["number", "number", "number", "number", "number"], [jd, SWE_ID[p], FLG_MOSEPH | 2048 /*EQUATORIAL*/, buf.xx, buf.serr]);
  return F64(buf.xx, 6)[1];
}
// ascendant, MC and the 12 cusps (sidereal) for a house system: 'W' whole sign, 'P' Placidus
export function angles(jd, lat, lon, hsys = "W", key = "lahiri") {
  setAyanamsa(key);
  M.ccall("swe_houses_ex", "number", ["number", "number", "number", "number", "number", "number", "number"],
    [jd, FLG_SIDEREAL, lat, lon, hsys.charCodeAt(0), buf.cusps, buf.ascmc]);
  const c = Array.from(F64(buf.cusps, 13)).slice(1).map(v => mod(v, 360)), a = F64(buf.ascmc, 10);
  return { asc: mod(a[0], 360), mc: mod(a[1], 360), cusps: c };
}
// next sunrise and sunset after jd0 at a place
export function sunEvents(jd0, lat, lon) { return { rise: riseTrans(jd0, 1, lat, lon), set: riseTrans(jd0, 2, lat, lon) }; }
// Hindu sunrise as JHora defines it: centre of the disc, no refraction (Swiss Ephemeris SE_BIT_HINDU_RISING)
export function hinduSunrise(jd0, lat, lon) { return riseTrans(jd0, 1, lat, lon, 128 | 256 | 512); }
export { nakInfo, SIGN_LORD, VIM_ORDER, VIM_YEARS, NAKSHATRAS, PLANETS, EXALT, OWN, FRIENDS, dignity as dignityOf };
