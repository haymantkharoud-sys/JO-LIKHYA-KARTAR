// Jo Likhya Kartar — Ask: offline question answering over the open chart, the sky and the library.
// No AI service: questions are read with a vocabulary (English, Hindi, Punjabi in Roman letters), then answered
// by the app’s own calculations.
import * as E from "./engine.js";
import * as A from "./astro.js";

const __ord=n=>{n=+n;return n+(n%100>=11&&n%100<=13?"th":["th","st","nd","rd"][n%10]||"th")};
const PL = A.PL, SIGNS = A.SIGNS, SL = E.SIGN_LORD, NAKS = E.NAKSHATRAS, VIM = E.VIM_ORDER;
const mod = (a, n) => ((a % n) + n) % n, YD = 365.25, DAYMS = 86400000;
const ordn = A.ordn, countR = (a, b) => mod(b - a, 12) + 1;
const w180 = d => { d = mod(d, 360); return d > 180 ? d - 360 : d; };
const fd = ms => new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const fdj = jd => fd(E.jdToMs(jd));
const fm = ms => new Date(ms).toLocaleDateString("en-GB", { month: "short", year: "numeric" });
const fdt = ms => new Date(ms).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const span = (a, b) => { const d = Math.round(b - a); if (d < 45) return `${d} day${d === 1 ? "" : "s"}`; const m = Math.round(d / 30.44); if (m < 24) return `${m} months`; const y = d / YD; return `${y.toFixed(y < 10 ? 1 : 0)} years`; };
const deg = x => { const d = mod(x, 30); return `${Math.floor(d)}°${String(Math.floor((d % 1) * 60)).padStart(2, "0")}'`; };
const lonStr = x => `${SIGNS[Math.floor(mod(x, 360) / 30)]} ${deg(x)}`;
const list = a => a.length <= 1 ? (a[0] || "") : a.slice(0, -1).join(", ") + " and " + a.at(-1);

// ------------------------------------------------------------------ vocabulary
const PW = {
  Sun: ["sun", "surya", "suraj", "sooraj", "ravi", "surj"], Moon: ["moon", "chandra", "chand", "chandrama", "chander", "soma", "chandr"],
  Mars: ["mars", "mangal", "kuja", "bhaum", "angarak", "mangl"], Mercury: ["mercury", "budh", "budha", "buddh", "buddha", "merc", "budhh"],
  Jupiter: ["jupiter", "guru", "brihaspati", "brahaspati", "vrihaspati", "jupitar", "jup", "gurudev", "brihaspti"],
  Venus: ["venus", "shukra", "sukra", "shukr", "shukar", "ven"], Saturn: ["saturn", "shani", "sani", "shanidev", "sat", "satrun", "shanee", "shanni"],
  Rahu: ["rahu", "raahu", "rahoo"], Ketu: ["ketu", "kethu", "ketoo"],
};
const ABBR2 = { su: "Sun", mo: "Moon", ju: "Jupiter", ve: "Venus", sa: "Saturn", ma: "Mars", me: "Mercury", ra: "Rahu", ke: "Ketu" };
const SW = [["aries", "mesh", "mesha", "mekh"], ["taurus", "vrishabh", "vrishabha", "vrish", "vrishab", "brikh", "brish"], ["gemini", "mithun", "mithuna"],
  ["cancer", "kark", "karka", "karkat"], ["leo", "simha", "sinh", "simh"], ["virgo", "kanya"], ["libra", "tula"], ["scorpio", "vrishchik", "vrischik", "brishchik", "vrishchika", "vrischika"],
  ["sagittarius", "dhanu", "dhanus", "dhan"], ["capricorn", "makar", "makara"], ["aquarius", "kumbh", "kumbha"], ["pisces", "meen", "meena", "min"]];
const NW = NAKS.map(n => [n.toLowerCase().replace(/\s+/g, "")]);
[["aswini", "ashvini"], ["bharni"], ["kritika", "kirtika", "krithika"], ["rohni"], ["mrigshira", "mrigasira", "mrigsira", "mrigashirsha"], ["aadra", "arudra", "adra"],
 ["punarvasu", "punarvas"], ["pushy", "pushyami", "pukh"], ["aslesha", "ashlesa", "ashlekha"], ["maghaa"], ["purvaphalguni", "poorvaphalguni"], ["uttaraphalguni", "uttraphalguni"],
 ["hast"], ["chitraa"], ["swathi", "svati"], ["visakha", "vishaka"], ["anuradh"], ["jyeshta", "jyestha", "jeshtha", "jyeshth"], ["moola", "mool"],
 ["purvashadha", "poorvashadha", "purvaashadha"], ["uttarashadha", "uttrashadha", "uttaraashadha"], ["shravan", "sravana", "shrawan"], ["dhanishtha", "dhanista"],
 ["satabhisha", "shatbhisha", "shatabhishak"], ["purvabhadrapada", "poorvabhadrapada", "purvabhadra"], ["uttarabhadrapada", "uttrabhadrapada", "uttarabhadra"], ["revti"]]
  .forEach((v, i) => NW[i].push(...v));
const LORDNAMES = { lagnesh: 1, lagnesha: 1, dhanesh: 2, sahajesh: 3, parakramesh: 3, sukhesh: 4, sukhesha: 4, panchamesh: 5, panchmesh: 5, shashthesh: 6, rogesh: 6, shashtesh: 6,
  saptamesh: 7, saptmesh: 7, ashtamesh: 8, ashtmesh: 8, bhagyesh: 9, bhagyesha: 9, navamesh: 9, dashamesh: 10, karmesh: 10, dasmesh: 10, labhesh: 11, ekadashesh: 11, vyayesh: 12, dwadashesh: 12 };
const HOUSEWORDS = { pratham: 1, first: 1, dwitiya: 2, doosra: 2, dusra: 2, second: 2, tritiya: 3, teesra: 3, tisra: 3, third: 3, chaturth: 4, chautha: 4, fourth: 4, pancham: 5, panchwa: 5, fifth: 5,
  shashtham: 6, chhatha: 6, chatha: 6, sixth: 6, saptam: 7, saatwa: 7, satwa: 7, seventh: 7, ashtam: 8, aathwa: 8, athwa: 8, eighth: 8, navam: 9, nauwa: 9, ninth: 9,
  dasham: 10, daswa: 10, dasva: 10, tenth: 10, ekadash: 11, gyarahwa: 11, eleventh: 11, dwadash: 12, barahwa: 12, twelfth: 12 };
const VARGA = { d1: "D1", rasi: "D1", rashi_chart: "D1", d2: "D2", hora: "D2", d3: "D3", drekkana: "D3", drekana: "D3", d4: "D4", chaturthamsa: "D4", d7: "D7", saptamsa: "D7", saptamsha: "D7",
  d9: "D9", navamsa: "D9", navamsha: "D9", navansh: "D9", navamansh: "D9", navamansha: "D9", navamsh: "D9", d10: "D10", dasamsa: "D10", dashamsha: "D10", dashamsa: "D10", dasamsha: "D10", dashamansh: "D10",
  d12: "D12", dwadasamsa: "D12", d16: "D16", shodasamsa: "D16", d20: "D20", vimsamsa: "D20", d24: "D24", siddhamsa: "D24", chaturvimsamsa: "D24", d27: "D27", bhamsa: "D27",
  d30: "D30", trimsamsa: "D30", trimshamsha: "D30", d40: "D40", khavedamsa: "D40", d45: "D45", akshavedamsa: "D45", d60: "D60", shashtiamsa: "D60", shashtyamsa: "D60" };
const KARAKA = { atmakaraka: "Atmakaraka", ak: "Atmakaraka", amatyakaraka: "Amatyakaraka", amk: "Amatyakaraka", bhratrikaraka: "Bhratrikaraka", matrikaraka: "Matrikaraka",
  putrakaraka: "Putrakaraka", gnatikaraka: "Gnatikaraka", darakaraka: "Darakaraka", dk: "Darakaraka" };
// canonical keywords: [canonical, ...synonyms]
const KW = [
  ["when", "when", "kab", "kabb", "kdo", "kado", "date", "dates", "kitne", "timing", "time"], ["where", "where", "kahan", "kaha", "kithe", "placed", "placement", "position", "sthiti"],
  ["who", "who", "kaun", "kon", "kaunsa", "konsa", "kaunsi", "konsi", "which", "whom", "kis", "kisne", "kiski", "kiska", "kinke", "kinki", "kehra"],
  ["what", "what", "kya", "ki"], ["now", "now", "abhi", "abi", "currently", "current", "running", "chal", "chalu", "filhal", "present", "ongoing", "presently", "today", "aaj", "ajj"],
  ["over", "over", "upar", "uppar", "oopar", "conjunct", "conjunction", "conjuncts", "cross", "crosses", "crossing", "pass", "passes", "touch", "touches", "transits", "hits", "yuti"], ["transit", "transits"],
  ["enter", "enter", "enters", "entering", "into", "ingress", "aayega", "ayega", "aaega", "aayegi", "aaegi", "jayega", "jaayega", "jaega", "jaegi", "aaye", "ghusega", "pravesh", "moves", "move", "change", "changes", "goes", "come", "comes", "aunda", "jauga", "auga"],
  ["aspect", "aspect", "aspects", "aspecting", "drishti", "dekhega", "dekhta", "dekhti", "dekh", "nazar", "drishtis", "glance", "looks"],
  ["retro", "retro", "retrograde", "vakri", "vakr", "backward", "retrogression", "vakrata"], ["direct", "direct", "margi", "stationary", "station"],
  ["transit", "transit", "gochar", "gocher", "transiting", "sky", "currently"],
  ["dasha", "dasha", "dasa", "dsha", "period", "periods", "mahadasha", "mahadasa", "md", "antardasha", "antardasa", "antar", "ad", "bhukti", "pratyantar", "pratyantardasha", "pd", "vimshottari", "vimsottari"],
  ["maha", "mahadasha", "mahadasa", "md", "maha"], ["antar", "antardasha", "antardasa", "antar", "ad", "bhukti"], ["praty", "pratyantar", "pratyantardasha", "pd", "pratyantara"],
  ["yogini", "yogini"], ["chara", "chara", "jaimini dasha"], ["after", "after", "baad", "next", "agla", "agle", "agli", "following", "upcoming", "coming", "aane"], ["before", "before", "pehle", "previous", "pichla", "pichle", "last", "earlier", "past", "already", "beeta", "guzra"],
  ["left", "left", "remaining", "baaki", "baki", "bacha", "remain", "ends", "end", "khatam", "finish", "over_end"], ["start", "start", "starts", "begin", "begins", "shuru", "starting", "commence"],
  ["sadesati", "sadesati"], ["dhaiya", "dhaiya", "dhaiyya", "kantaka", "ashtama", "panoti"], ["lord", "lord", "swami", "maalik", "malik", "ishwar", "owner", "ruler", "rules", "adhipati"],
  ["house", "house", "houses", "bhav", "bhava", "bhaav", "ghar", "khana", "khaana", "sthan"], ["sign", "sign", "signs", "rashi", "raashi", "rasi", "zodiac"],
  ["lagna", "lagna", "lagan", "lgna", "ascendant", "asc", "rising", "lagana"], ["nakshatra", "nakshatra", "nakshatr", "nakshtra", "nachhatar", "nakhatra", "star", "constellation", "nakshatras"],
  ["pada", "pada", "charan", "quarter"], ["degree", "degree", "degrees", "ansh", "longitude"],
  ["strong", "strong", "strongest", "balwan", "majboot", "powerful", "best", "takatwar", "strength", "bal"], ["weak", "weak", "weakest", "kamzor", "kamjor", "afflicted", "worst"],
  ["shadbala", "shadbala", "shad", "rupa", "rupas"], ["bindu", "bindu", "bindus", "ashtakavarga", "sav", "bav", "sarvashtakavarga", "points"],
  ["exalted", "exalted", "exaltation", "uchch", "uchcha", "uchha", "uchh"], ["debilitated", "debilitated", "debilitation", "neech", "nich", "neecha"], ["combust", "combust", "combustion", "asta", "ast"],
  ["own", "own", "swagrahi", "swarashi", "swakshetra"], ["conjunct", "together", "saath", "sath", "conjoined", "with", "milke", "connection", "connected", "connect", "relation", "relationship", "sambandh"], ["exchange", "exchange", "parivartana", "parivartan", "exchanges"],
  ["yoga", "yoga", "yogas", "yog", "combination", "combinations", "raj", "raja", "dhana", "gajakesari", "gajakesri", "mahapurusha", "panch"], ["dosha", "dosha", "dosh", "doshas", "manglik", "mangalik", "kuja", "kaalsarp", "kalsarp", "pitra", "chandal", "grahan_dosh", "kemadruma"],
  ["benefic", "benefic", "shubh", "good", "achha", "acha", "favourable", "favorable", "helpful", "friendly"], ["malefic", "malefic", "bad", "paap", "papi", "bura", "unfavourable", "unfavorable", "harmful"],
  ["yogakaraka", "yogakaraka", "yogkarak", "yogakarak"], ["karaka", "karaka", "karak", "karakas", "chara_karaka"],
  ["varsha", "varshaphal", "varshphal", "varsh", "annual", "solar", "tajik", "tajika", "muntha", "yearly"], ["return", "return", "returns"],
  ["kp", "kp", "krishnamurti", "sublord", "sub", "significator", "significators", "cusp", "cusps", "ruling"], ["arudha", "arudha", "al", "upapada", "ul", "karakamsa", "karakamsha", "swamsa", "pada_lagna"],
  ["panchang", "panchang", "panchanga", "tithi", "thithi", "karana", "vara", "weekday"], ["rahukaal", "rahukaal"], ["choghadiya", "choghadiya", "chaughadiya", "chogadiya", "chogdiya", "choughadiya"],
  ["abhijit", "abhijit", "abhijeet"], ["sunrise", "sunrise", "suryoday", "suryodaya"], ["sunset", "sunset", "suryast", "suryasta"],
  ["purnima", "purnima", "poornima", "puranmashi", "pooranmashi", "fullmoon"], ["amavasya", "amavasya", "amavas", "amawas", "masya", "massya", "newmoon", "amavasa"], ["ekadashi", "ekadashi", "ekadasi", "gyaras", "ekadshi"],
  ["muhurta", "muhurta", "muhurat", "muhurt", "mahurat", "auspicious", "shubhdin", "shubhmuhurat", "gooddate", "bestdate", "goodday"],
  ["marriage", "marriage", "married", "marry", "wedding", "shaadi", "shadi", "vivah", "viah", "byah", "biyah", "vivaah", "spouse", "wife", "husband", "patni", "pati"],
  ["griha", "griha", "grihapravesh", "housewarming", "newhouse"], ["property", "property", "plot", "registry", "zameen", "land", "flat", "makaan"], ["vehicle", "vehicle", "car", "gaadi", "gadi", "bike", "scooter", "truck"],
  ["business", "business", "dukaan", "dukan", "shop", "opening", "udghatan", "startup", "venture", "company", "firm"], ["travel", "travel", "yatra", "journey", "trip"],
  ["govt", "government", "govt", "sarkari", "naukri", "job", "service", "promotion", "employment", "rajya"],
  ["milan", "milan", "milaan", "guna", "gun", "match", "matching", "compatibility", "compatible", "ashtakoot", "nadi", "bhakoot", "kundalimilan"],
  ["eclipse", "eclipse", "eclipses", "grahan", "grahn"], ["sensitive", "rectify", "rectification", "sensitive", "sensitivity", "accurate", "accuracy", "exact"],
  ["prashna", "prashna", "prasna", "horary"], ["library", "clients", "client", "people", "log", "logon", "logo", "members", "family", "friends", "charts", "everyone", "sab", "sabhi", "anyone", "library", "kis_kis"],
  ["list", "list", "all", "every", "saare", "sare", "saari", "sari", "sab", "sabhi"], ["howlong", "howlong", "duration", "stay", "stays", "kitnedin", "kabtak"],
  ["show", "show", "open", "dikhao", "dikha", "display", "go", "jao"], ["meaning", "meaning", "mean", "means", "result", "results", "effect", "effects", "phal", "matlab", "interpret", "interpretation", "predict", "prediction"],
  ["year", "year", "years", "saal", "sal", "varsh_y", "baras"], ["month", "month", "months", "mahina", "mahine", "maheena"], ["day", "day", "days", "din"], ["week", "week", "weeks", "hafta", "hafte"],
  ["age", "age", "umar", "umr", "aayu", "old"], ["birthday", "birthday", "janamdin", "janmdin"], ["happen", "happen", "happens", "hoga", "hogi", "hona", "events", "event"],
  ["health", "health", "sehat", "bimari", "disease"], ["career", "career", "kaam", "profession", "work"], ["children", "children", "child", "baby", "bachcha", "santan", "santaan", "son", "daughter"],
];
const KWMAP = new Map(); KW.forEach(([c, ...s]) => s.forEach(w => { if (!KWMAP.has(w)) KWMAP.set(w, new Set()); KWMAP.get(w).add(c); }));
const PWMAP = new Map(); Object.entries(PW).forEach(([p, ws]) => ws.forEach(w => PWMAP.set(w, p)));
const SWMAP = new Map(); SW.forEach((ws, i) => ws.forEach(w => SWMAP.set(w, i)));
const NWMAP = new Map(); NW.forEach((ws, i) => ws.forEach(w => NWMAP.set(w, i)));
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const FUZZY = [...PWMAP.keys(), ...SWMAP.keys(), ...NWMAP.keys(), ...KWMAP.keys(), ...Object.keys(LORDNAMES), ...Object.keys(VARGA), ...Object.keys(KARAKA)].filter(w => w.length >= 5);
function lev(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let p = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) { const c = [i]; let best = i;
    for (let j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); best = Math.min(best, c[j]); }
    if (best > max) return max + 1; p = c; }
  return p[b.length];
}
const fixCache = new Map();
const STOP = new Set(["chart", "charts", "there", "their", "these", "those", "which", "about", "would", "could", "should", "where", "think", "years", "during", "between", "someone", "person", "people", "others", "other",
  "happen", "start", "begin", "things", "today", "kundli", "kundali", "horoscope", "please", "tell", "show", "check", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth",
  "eleventh", "twelfth", "under", "since", "until", "after", "before", "every", "within", "having", "going", "coming", "being", "doing", "naam", "maine", "mujhe", "batao", "bataiye", "dasso", "dasdo", "kitna"]);
function fix(w) {
  if (w.length < 5 || STOP.has(w) || KWMAP.has(w) || PWMAP.has(w) || SWMAP.has(w) || NWMAP.has(w)) return w;
  if (fixCache.has(w)) return fixCache.get(w);
  const max = w.length >= 8 ? 2 : 1; let best = w, bd = max + 1;
  for (const v of FUZZY) { if (v[0] !== w[0]) continue; const d = lev(w, v, max); if (d < bd) { bd = d; best = v; if (d === 1 && max === 1) break; } }
  fixCache.set(w, best); return best;
}

// phrases folded to one token before splitting
const PHRASES = [
  [/\bsa+de+\s*-?\s*sa+a?ti\b|\bsadhe?\s*saa?ti\b|\bsaa?dhe?\s*saa?t(i|hi)\b|\b7\.5\s*(years?\s*)?(of\s*)?saturn\b|\bsade\s*shani\b/g, " sadesati "],
  [/\brahu\s*-?\s*ka+a?l(am)?\b|\brahukal\b/g, " rahukaal "], [/\bkaa?l\s*sa+rp(a)?\b/g, " kaalsarp "], [/\bgaja?\s*kesa?ri\b/g, " gajakesari "],
  [/\bgu?ru\s*chand(a)?l\b/g, " guru chandala "], [/\bnorth\s*node\b/g, " rahu "], [/\bsouth\s*node\b/g, " ketu "],
  [/\bfull\s*moon\b/g, " fullmoon "], [/\bnew\s*moon\b/g, " newmoon "], [/\bgriha?\s*pravesh\b|\bghar\s*pravesh\b|\bhouse\s*warming\b|\bnew\s*house\b|\bnaya\s*ghar\b/g, " grihapravesh "],
  [/\bsub\s*-?\s*lord\b/g, " sublord "], [/\bruling\s*planets?\b/g, " ruling "], [/\bsolar\s*return\b/g, " varshaphal "], [/\bvarsha?\s*phal\b/g, " varshaphal "],
  [/\bkundali\s*milan\b|\bgu?na\s*milan\b|\bkundli\s*milan\b/g, " kundalimilan "], [/\bhow\s*long\b|\bkitne\s*(din|time|samay|saal)\b|\bkab\s*tak\b/g, " howlong "],
  [/\bgood\s*(date|dates|day|days|time)\b|\bbest\s*(date|dates|day|days|time)\b|\bshubh\s*(din|muhurat|muhurt|samay|date)\b|\bachha\s*din\b/g, " gooddate "],
  [/\bnext\s*year\b|\bagle\s*saa?l\b|\baglay\s*saal\b|\bagle\s*varsh\b|\bnext\s*yr\b/g, " T_NEXTYEAR "], [/\bthis\s*year\b|\biss?\s*saa?l\b|\bis\s*varsh\b/g, " T_THISYEAR "],
  [/\blast\s*year\b|\bpichhle?\s*saa?l\b|\bpichle\s*saal\b/g, " T_LASTYEAR "], [/\bnext\s*month\b|\bagle\s*mah(i|ee)ne\b/g, " T_NEXTMONTH "], [/\bthis\s*month\b|\biss?\s*mah(i|ee)ne\b/g, " T_THISMONTH "],
  [/\bright\s*now\b|\bat\s*the\s*moment\b|\babhi\s*ke\s*time\b|\bin\s*present\b/g, " now "], [/\bthis\s*person'?s?\b|\bthis\s*chart'?s?\b|\bhis\b|\bher\b|\buska\b|\buski\b|\biska\b|\biski\b|\bmera\b|\bmeri\b|\bmere\b|\bmy\b|\bnatal\b|\bbirth\b|\bjanam\b|\bjanm\b|\bjanmak?\b/g, " NATAL "],
  [/\bchandra\s*lagna\b|\bfrom\s*(the\s*)?moon\b|\bchandra\s*se\b|\bmoon\s*se\b/g, " FROMMOON "], [/\bfrom\s*(the\s*)?lagna\b|\blagna\s*se\b|\bfrom\s*(the\s*)?ascendant\b/g, " FROMLAGNA "],
  [/\bplanets?\b|\bgrahas?\b|\bgrah\b/g, " graha "], [/\bwhat\s*about\b|\band\s*for\b|\bhow\s*about\b|\baur\b/g, " WHATABOUT "],
  [/\bafter\s*that\b|\buske\s*baad\b|\bthen\s*what\b|\band\s*then\b|\bthe\s*next\s*one\b|\bnext\s*one\b|\bfir\s*kya\b|\bphir\s*kya\b/g, " AFTERTHAT "],
  [/\bgovernment\s*job\b|\bgovt\.?\s*job\b|\bsarkari\s*naukri\b|\bsarkari\s*job\b|\bpublic\s*sector\b/g, " govt "], [/\bmoon\s*sign\b|\bchandra\s*rashi\b|\bjanam\s*rashi\b/g, " MOONSIGN "],
  [/\bsun\s*sign\b|\bsurya\s*rashi\b/g, " SUNSIGN "], [/\bbirth\s*time\b|\bjanam\s*samay\b|\btime\s*of\s*birth\b/g, " BIRTHTIME "], [/\bmakar\s*sankranti\b/g, " F_MAKAR "],
  [/\bdiwali\b|\bdeepawali\b|\bdeepavali\b/g, " F_DIWALI "], [/\bholi\b/g, " F_HOLI "], [/\brakhi\b|\braksha\s*bandhan\b/g, " F_RAKHI "], [/\bbaisakhi\b|\bvaisakhi\b/g, " F_BAISAKHI "], [/\blohri\b/g, " F_LOHRI "],
];

// ------------------------------------------------------------------ parse
function parse(q, ctx) {
  const raw = String(q).trim();
  let t = " " + raw.toLowerCase().replace(/[’']/g, "'").replace(/[?!,;]+/g, " ") + " ";
  // people from the library (longest names first), replaced by a marker
  const people = [];
  const names = (ctx.lib || []).map(x => ({ x, n: (x.name || "").toLowerCase().trim() })).filter(o => o.n.length >= 3).sort((a, b) => b.n.length - a.n.length);
  for (const o of names) { const re = new RegExp(`\\b${o.n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}('s)?\\b`, "g"); if (re.test(t)) { t = t.replace(re, ` PERSON${people.length} `); people.push(o.x); } }
  for (const o of names) { const first = o.n.split(/\s+/)[0]; if (first.length < 4 || people.includes(o.x)) continue;
    const re = new RegExp(`\\b${first}('s)?\\b`, "g"); if (re.test(t) && names.filter(z => z.n.split(/\s+/)[0] === first).length === 1) { t = t.replace(re, ` PERSON${people.length} `); people.push(o.x); } }
  // dates before tokenising
  const dates = []; const now = new Date();
  const mIdx = s => MONTHS.indexOf(s.slice(0, 3));
  t = t.replace(/\b(\d{1,2})\s*(st|nd|rd|th)?\s*(?:of\s*)?(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s*,?\s*(\d{4})\b/g, (m, d, _, mo, y) => { dates.push({ kind: "day", ms: Date.UTC(+y, mIdx(mo), +d, 6, 30) }); return ` DATE${dates.length - 1} `; });
  t = t.replace(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s*(\d{1,2})(st|nd|rd|th)?\s*,\s*(\d{4})\b/g, (m, mo, d, _, y) => { dates.push({ kind: "day", ms: Date.UTC(+y, mIdx(mo), +d, 6, 30) }); return ` DATE${dates.length - 1} `; });
  t = t.replace(/\b(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4}|\d{2})\b/g, (m, d, mo, y) => { y = +y < 100 ? 2000 + +y : +y; dates.push({ kind: "day", ms: Date.UTC(y, +mo - 1, +d, 6, 30) }); return ` DATE${dates.length - 1} `; });
  t = t.replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g, (m, y, mo, d) => { dates.push({ kind: "day", ms: Date.UTC(+y, +mo - 1, +d, 6, 30) }); return ` DATE${dates.length - 1} `; });
  t = t.replace(/\b(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec)\s*,?\s*(\d{4})\b/g, (m, mo, y) => { dates.push({ kind: "month", ms: Date.UTC(+y, mIdx(mo), 1), end: Date.UTC(+y, mIdx(mo) + 1, 1) }); return ` DATE${dates.length - 1} `; });
  t = t.replace(/\b(?:at|in)?\s*(?:the\s*)?age\s*(?:of\s*)?(\d{1,3})\b|\b(\d{1,3})\s*(?:years?\s*old|saa?l\s*(?:ki|ka|ke)\s*(?:umr|umar|age))\b/g, (m, a, b) => { dates.push({ kind: "age", age: +(a || b) }); return ` DATE${dates.length - 1} `; });
  t = t.replace(/\b(next|agle|coming)\s*(\d{1,2})\s*(years?|months?|days?|weeks?|saa?l|mahine|din|hafte)\b/g, (m, _, n, u) => { const k = /^(y|s)/.test(u) ? 365.25 : /^m/.test(u) ? 30.44 : /^w|^h/.test(u) ? 7 : 1; dates.push({ kind: "range", ms: Date.now(), end: Date.now() + n * k * DAYMS }); return ` DATE${dates.length - 1} `; });
  t = t.replace(/\b(before|by|until|till|tak)\s*(\d{4})\b/g, (m, w, y) => { dates.push({ kind: "range", ms: Date.now(), end: Date.UTC(+y, w === "by" || w === "before" ? 0 : 11, w === "by" || w === "before" ? 1 : 31) }); return ` DATE${dates.length - 1} `; });
  t = t.replace(/\b(after|since|baad)\s*(\d{4})\b/g, (m, w, y) => { dates.push({ kind: "range", ms: Date.UTC(+y + (w === "since" ? 0 : 1), 0, 1), end: Date.UTC(+y + 15, 0, 1) }); return ` DATE${dates.length - 1} `; });
  t = t.replace(/\b(19\d{2}|20\d{2}|21\d{2})\b/g, (m, y) => { dates.push({ kind: "year", ms: Date.UTC(+y, 0, 1), end: Date.UTC(+y + 1, 0, 1), y: +y }); return ` DATE${dates.length - 1} `; });
  for (const [re, rep] of PHRASES) t = t.replace(re, rep);
  // houses and lords with numbers
  const houses = [], lords = [];
  t = t.replace(/\b(?:lord\s*of\s*(?:the\s*)?|swami\s*of\s*)(\d{1,2})(?:st|nd|rd|th)?\s*(?:house|bhav|bhava|ghar)?\b/g, (m, h) => { lords.push(+h); return ` LORD${lords.length - 1} `; });
  t = t.replace(/\b(\d{1,2})(?:st|nd|rd|th|va|vaan|wa|wan|ve|we)?\s*(?:house\s*|bhav\s*|ghar\s*)?(?:lord|swami|maalik|malik|ishwar|ruler|adhipati|lords)\b/g, (m, h) => { lords.push(+h); return ` LORD${lords.length - 1} `; });
  t = t.replace(/\b(?:house|bhav|bhava|ghar|bhaav|khana)\s*(?:no\.?|number)?\s*(\d{1,2})\b/g, (m, h) => { houses.push(+h); return ` HOUSE${houses.length - 1} `; });
  t = t.replace(/\b(\d{1,2})(?:st|nd|rd|th|va|vaan|wa|wan|ve|we|ve)?\s*(?:house|houses|bhav|bhava|bhaav|ghar|khana|khaane|sthan)\b/g, (m, h) => { houses.push(+h); return ` HOUSE${houses.length - 1} `; });
  t = t.replace(/\b(\d{1,2})(?:st|nd|rd|th)\b/g, (m, h) => { if (+h >= 1 && +h <= 12) { houses.push(+h); return ` NTH${houses.length - 1} `; } return m; });
  for (const [w, h] of Object.entries(HOUSEWORDS)) t = t.replace(new RegExp(`\\b${w}\\s+(house|bhav|bhava|ghar)\\b`, "g"), () => { houses.push(h); return ` HOUSE${houses.length - 1} `; })
    .replace(new RegExp(`\\b${w}\\s+(lord|swami)\\b`, "g"), () => { lords.push(h); return ` LORD${lords.length - 1} `; });
  for (const [w, h] of Object.entries(LORDNAMES)) t = t.replace(new RegExp(`\\b${w}\\b`, "g"), () => { lords.push(h); return ` LORD${lords.length - 1} `; });
  // tokens
  const origWords = raw.split(/[^A-Za-z0-9]+/).filter(Boolean);
  const toks = t.split(/[^A-Za-z0-9_]+/).filter(Boolean).map(w => /^[A-Z]/.test(w) ? w : fix(w));
  const S = { raw, toks, kw: new Set(), planets: [], signs: [], naks: [], houses: [], lords: [], vargas: [], karakas: [], dates: [], people: [], natal: false, fromMoon: false, fromLagna: false, flags: new Set(), nums: [] };
  toks.forEach((w, i) => {
    let m;
    if ((m = /^PERSON(\d+)$/.exec(w))) S.people.push(people[+m[1]]);
    else if ((m = /^DATE(\d+)$/.exec(w))) S.dates.push(dates[+m[1]]);
    else if ((m = /^HOUSE(\d+)$/.exec(w))) S.houses.push({ h: houses[+m[1]], i });
    else if ((m = /^NTH(\d+)$/.exec(w))) S.houses.push({ h: houses[+m[1]], i, nth: true });
    else if ((m = /^LORD(\d+)$/.exec(w))) S.lords.push({ h: lords[+m[1]], i });
    else if (w === "NATAL") { S.natal = true; S.flags.add("NATAL@" + i); }
    else if (w === "FROMMOON") S.fromMoon = true; else if (w === "FROMLAGNA") S.fromLagna = true;
    else if (/^(T_|F_|MOONSIGN|SUNSIGN|BIRTHTIME|WHATABOUT|AFTERTHAT)/.test(w)) S.flags.add(w);
    else if (PWMAP.has(w)) S.planets.push({ p: PWMAP.get(w), i, natal: /NATAL/.test(toks[i - 1] || "") || /NATAL/.test(toks[i - 2] || "") });
    else if (ABBR2[w.toLowerCase()] && origWords.some(o => o === w[0].toUpperCase() + w.slice(1).toLowerCase() || o === w.toUpperCase()) && !["me", "ke", "ma", "ra", "sa"].includes(w)) S.planets.push({ p: ABBR2[w], i });
    else if (SWMAP.has(w) && !(w === "min" || w === "dhan")) S.signs.push({ s: SWMAP.get(w), i });
    else if (NWMAP.has(w)) S.naks.push({ n: NWMAP.get(w), i });
    else if (VARGA[w]) S.vargas.push(VARGA[w]);
    else if (KARAKA[w]) S.karakas.push(KARAKA[w]);
    else if (/^\d+$/.test(w)) S.nums.push(+w);
    if (KWMAP.has(w)) KWMAP.get(w).forEach(c => S.kw.add(c));
  });
  // multi-word nakshatras ("purva phalguni")
  const joined = toks.join("");
  if (!S.naks.length) NW.forEach((ws, i) => { if (ws.some(x => x.length >= 6 && joined.includes(x))) S.naks.push({ n: i, i: 99 }); });
  if (/\bsingh\s+(rashi|lagna|sign|lagan)\b/.test(t)) S.signs.push({ s: 4, i: 99 });
  if (/\bdhan\s+(rashi|lagna|sign|lagan)\b/.test(t)) S.signs.push({ s: 8, i: 99 });
  // "my rashi" / "meri rashi" = Moon sign
  toks.forEach((w, i) => { if ((w === "rashi" || w === "raashi" || w === "rasi") && /NATAL/.test(toks[i - 1] || "") && !S.signs.some(s => Math.abs(s.i - i) <= 1)) S.flags.add("MOONSIGN"); });
  return S;
}

// ------------------------------------------------------------------ sky helpers
const STEP = { Moon: 0.25, Sun: 1, Mercury: 0.5, Venus: 0.75, Mars: 1.5, Jupiter: 3, Saturn: 5, Rahu: 5, Ketu: 5 };
const lonAt = (D, jd, p) => E.bodies(jd, D.meta.ayanamsa, D.meta.node)[p];
function findRoots(f, jd0, jd1, step, maxN = 40) {    // f returns signed angle diff (wrap180); roots where it crosses 0 smoothly
  const out = []; let a = jd0, fa = f(a);
  while (a < jd1 && out.length < maxN) {
    const b = Math.min(a + step, jd1), fb = f(b);
    if (fa === 0) out.push(a);
    else if (Math.sign(fa) !== Math.sign(fb) && Math.abs(fa) < 90 && Math.abs(fb) < 90) {
      let lo = a, hi = b, flo = fa; for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2, fm = f(mid); if (Math.sign(fm) === Math.sign(flo)) { lo = mid; flo = fm; } else hi = mid; }
      out.push((lo + hi) / 2);
    }
    a = b; fa = fb;
  }
  return out;
}
const exactPasses = (D, p, target, jd0, jd1, maxN = 12) => findRoots(jd => w180(lonAt(D, jd, p).lon - target), jd0, jd1, STEP[p], maxN).map(jd => ({ jd, retro: lonAt(D, jd, p).speed < 0 }));
function signSpans(D, p, signs, jd0, jd1, maxN = 30) {
  const st = STEP[p], sg = jd => Math.floor(lonAt(D, jd, p).lon / 30), out = []; let a = jd0, sa = sg(a), cur = signs.includes(sa) ? { sign: sa, jd0: a } : null;
  while (a < jd1 && out.length < maxN) {
    const b = Math.min(a + st, jd1), sb = sg(b);
    if (sb !== sa) {
      let lo = a, hi = b; for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2; if (sg(mid) === sa) lo = mid; else hi = mid; }
      if (cur) { cur.jd1 = hi; out.push(cur); cur = null; }
      if (signs.includes(sb)) cur = { sign: sb, jd0: hi };
      sa = sb;
    }
    a = b;
  }
  if (cur) { cur.jd1 = null; out.push(cur); }
  return out;
}
function stations(D, p, jd0, jd1, maxN = 8) {
  const f = jd => lonAt(D, jd, p).speed, out = []; let a = jd0, fa = f(a);
  while (a < jd1 && out.length < maxN) { const b = Math.min(a + 1, jd1), fb = f(b);
    if (Math.sign(fa) !== Math.sign(fb)) { let lo = a, hi = b; for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2; if (Math.sign(f(mid)) === Math.sign(fa)) lo = mid; else hi = mid; } out.push({ jd: hi, to: fb < 0 ? "retrograde" : "direct" }); }
    a = b; fa = fb; }
  return out;
}
const elong = (D, jd) => { const B = E.bodies(jd, D.meta.ayanamsa, D.meta.node); return mod(B.Moon.lon - B.Sun.lon, 360); };
const phaseTimes = (D, target, jd0, jd1, maxN = 12) => findRoots(jd => w180(elong(D, jd) - target), jd0, jd1, 1, maxN);
function eclipses(D, jd0, jd1) {
  const out = [];
  for (const [kind, tg] of [["Solar", 0], ["Lunar", 180]]) for (const jd of phaseTimes(D, tg, jd0, jd1, 60)) {
    const B = E.bodies(jd, D.meta.ayanamsa, D.meta.node), lat = Math.abs(B.Moon.lat ?? 0);
    if (lat < (kind === "Solar" ? 1.55 : 1.05)) out.push({ kind, jd, lon: kind === "Solar" ? B.Sun.lon : B.Moon.lon, lat });
  }
  return out.sort((a, b) => a.jd - b.jd);
}

// ------------------------------------------------------------------ chart helpers
const R = (D, p) => D.planets.find(r => r.name === p);
const lordOf = (D, h, ref) => SL[mod(ref + h - 1, 12)];
const refSign = (D, S) => S.fromMoon ? R(D, "Moon").sign : D.asc.sign;
const refName = S => S.fromMoon ? "the Moon" : "the Lagna";
function dashaAt(D, ms) {
  const md = D.vimshottari.mahadashas.find(m => new Date(m.start) <= ms && ms < new Date(m.end));
  const ad = md && md.sub.find(a => new Date(a.start) <= ms && ms < new Date(a.end));
  const pd = ad && ad.sub && ad.sub.find(a => new Date(a.start) <= ms && ms < new Date(a.end));
  const sd = pd ? A.vimChildren(D, pd).find(x => x.t0 <= ms && ms < x.t1) : null;
  return { md, ad, pd, sd, str: md ? `${md.lord}${ad ? " – " + ad.lord : ""}${pd ? " – " + pd.lord : ""}${sd ? " – " + sd.lord : ""}` : "outside the dasha table" };
}
const nowJd = () => E.msToJd(Date.now());
const ageAt = (D, ms) => (ms - E.jdToMs(D.meta.jd)) / (YD * DAYMS);
function rangeOf(D, S, defYears = 12) {
  const d = S.dates[0], n = Date.now();
  if (S.flags.has("T_NEXTYEAR")) { const y = new Date().getFullYear() + 1; return { a: Date.UTC(y, 0, 1), b: Date.UTC(y + 1, 0, 1), label: `in ${y}` }; }
  if (S.flags.has("T_THISYEAR")) { const y = new Date().getFullYear(); return { a: n, b: Date.UTC(y + 1, 0, 1), label: `in the rest of ${y}` }; }
  if (S.flags.has("T_NEXTMONTH")) { const t = new Date(); return { a: Date.UTC(t.getFullYear(), t.getMonth() + 1, 1), b: Date.UTC(t.getFullYear(), t.getMonth() + 2, 1), label: "next month" }; }
  if (S.flags.has("T_THISMONTH")) { const t = new Date(); return { a: n, b: Date.UTC(t.getFullYear(), t.getMonth() + 1, 1), label: "this month" }; }
  if (S.flags.has("T_LASTYEAR")) { const y = new Date().getFullYear() - 1; return { a: Date.UTC(y, 0, 1), b: Date.UTC(y + 1, 0, 1), label: `in ${y}` }; }
  if (d) {
    if (d.kind === "year") return { a: d.ms, b: d.end, label: `in ${d.y}` };
    if (d.kind === "month" || d.kind === "range") return { a: d.ms, b: d.end, label: d.follow ? "after that" : d.kind === "month" ? `in ${fm(d.ms)}` : `between ${fd(d.ms)} and ${fd(d.end)}` };
    if (d.kind === "age") { const ms = E.jdToMs(D.meta.jd) + d.age * YD * DAYMS; return { a: ms, b: ms + YD * DAYMS, label: `at age ${d.age}` }; }
    if (d.kind === "day") return { a: d.ms, b: d.ms + DAYMS, label: `on ${fd(d.ms)}` };
  }
  if (S.kw.has("before") && !S.kw.has("after")) return { a: E.jdToMs(D.meta.jd), b: n, label: "so far in life", past: true };
  return { a: n, b: n + defYears * YD * DAYMS, label: "" };
}
function pointMs(D, S) {      // a single moment from the question, else now
  const d = S.dates[0];
  if (d?.kind === "day") return d.ms;
  if (d?.kind === "age") return E.jdToMs(D.meta.jd) + d.age * YD * DAYMS;
  if (d?.kind === "year" || d?.kind === "month") return d.ms + (d.end - d.ms) / 2;
  if (S.flags.has("T_NEXTYEAR")) return Date.UTC(new Date().getFullYear() + 1, 6, 1);
  const f = festival(D, S); if (f) return f.ms;
  return Date.now();
}
function festival(D, S) {
  const y = S.dates.find(d => d.kind === "year")?.y || new Date().getFullYear(), jd0 = E.msToJd(Date.UTC(y, 0, 1)), jd1 = jd0 + 366;
  const sunIn = (sign) => { const r = findRoots(jd => w180(lonAt(D, jd, "Sun").lon - sign * 30), jd0, jd1, 2, 2)[0]; return r && { ms: E.jdToMs(r) }; };
  const moonNak = jd => Math.floor(lonAt(D, jd, "Moon").lon / (360 / 27));
  if (S.flags.has("F_MAKAR")) { const r = sunIn(9); return r && { ...r, name: `Makar Sankranti ${y}` }; }
  if (S.flags.has("F_BAISAKHI")) { const r = sunIn(0); return r && { ...r, name: `Baisakhi ${y}` }; }
  if (S.flags.has("F_LOHRI")) return { ms: Date.UTC(y, 0, 13, 12), name: `Lohri ${y}` };
  if (S.flags.has("F_DIWALI")) { const j = phaseTimes(D, 0, jd0, jd1, 14).find(j => Math.floor(lonAt(D, j, "Sun").lon / 30) === 6); return j && { ms: E.jdToMs(j), name: `Diwali ${y} (Kartika Amavasya)` }; }
  if (S.flags.has("F_HOLI")) { const j = phaseTimes(D, 180, jd0, jd1, 14).find(j => [10, 11, 12].includes(moonNak(j))); return j && { ms: E.jdToMs(j), name: `Holi ${y} (Phalguna Purnima)` }; }
  if (S.flags.has("F_RAKHI")) { const j = phaseTimes(D, 180, jd0, jd1, 14).find(j => [21, 22].includes(moonNak(j))); return j && { ms: E.jdToMs(j), name: `Raksha Bandhan ${y} (Shravana Purnima)` }; }
  return null;
}
// a natal point named in the question
function natalPoints(D, S, skipFirstPlanet) {
  const pts = [], ref = refSign(D, S);
  S.planets.forEach((x, k) => { if (skipFirstPlanet && k === 0) return; const r = R(D, x.p); pts.push({ label: `natal ${x.p}`, lon: r.lon, sign: r.sign, p: x.p, i: x.i }); });
  if (S.kw.has("lagna") && !S.lords.length) pts.push({ label: "the Lagna", lon: D.asc.lon ?? D.asc.sign * 30 + D.asc.deg, sign: D.asc.sign, i: 50 });
  S.lords.forEach(l => { const p = lordOf(D, l.h, ref), r = R(D, p); pts.push({ label: `the ${ordn(l.h)} lord (${p})`, lon: r.lon, sign: r.sign, p, i: l.i }); });
  S.karakas.forEach(k => { const c = D.karakas.find(x => x.role === k); if (c) { const r = R(D, c.planet); pts.push({ label: `the ${k} (${c.planet})`, lon: r.lon, sign: r.sign, p: c.planet, i: 60 }); } });
  if (S.flags.has("MOONSIGN")) { const m = R(D, "Moon"); pts.push({ label: `the Moon sign (${SIGNS[m.sign]})`, sign: m.sign, i: 70 }); }
  if (S.flags.has("SUNSIGN")) { const m = R(D, "Sun"); pts.push({ label: `the Sun sign (${SIGNS[m.sign]})`, sign: m.sign, i: 70 }); }
  S.houses.filter(h => !h.nth || S.kw.has("house") || S.fromMoon || S.fromLagna).forEach(h => { const s = mod(ref + h.h - 1, 12); pts.push({ label: `the ${ordn(h.h)} house from ${refName(S)} (${SIGNS[s]})`, sign: s, house: h.h, i: h.i }); });
  S.signs.forEach(s => pts.push({ label: SIGNS[s.s], sign: s.s, i: s.i, isSign: true }));
  S.naks.forEach(n => pts.push({ label: `${NAKS[n.n]} nakshatra`, nak: n.n, i: n.i }));
  if (S.kw.has("arudha")) { const al = A.jaimini(D).arudhas[0].sign; pts.push({ label: `the Arudha Lagna (${SIGNS[al]})`, sign: al, i: 80 }); }
  return pts.sort((a, b) => a.i - b.i);
}

// ------------------------------------------------------------------ answers
const out = (title, body = "", calc = "", extra = {}) => ({ title, body, calc, ...extra });
const ul = rows => `<ul class="ansl">${rows.map(r => `<li>${r}</li>`).join("")}</ul>`;
const pill = s => `<span class="chip">${s}</span>`;

function ansTransitOver(D, S, ctx) {
  const mover = S.planets[0].p, pts = natalPoints(D, S, true), tgt = pts[0];
  if (!tgt) return null;
  const rg = rangeOf(D, S, mover === "Moon" ? 0.25 : mover === "Sun" ? 1.5 : ["Mercury", "Venus", "Mars"].includes(mover) ? 4 : 30), j0 = E.msToJd(rg.a), j1 = E.msToJd(rg.b);
  const rows = [];
  if (tgt.sign != null) {
    const sp = signSpans(D, mover, [tgt.sign], j0, j1, 12);
    sp.forEach(s => rows.push({ jd: s.jd0, html: `<b>${mover} in ${SIGNS[s.sign]}</b> <span class="mut">${fdj(s.jd0)} – ${s.jd1 ? fdj(s.jd1) : "beyond the range"}${s.jd1 ? " · " + span(s.jd0, s.jd1) : ""}</span>` }));
  }
  let exact = [];
  if (tgt.lon != null) exact = exactPasses(D, mover, tgt.lon, j0, j1, 12);
  exact.forEach(x => rows.push({ jd: x.jd, html: `<b>Exact on ${tgt.label.replace(/^the /, "")} (${lonStr(tgt.lon)})</b> <span class="mut">${fdj(x.jd)}${x.retro ? " · retrograde pass" : ""}</span>` }));
  if (tgt.nak != null) {
    const a = tgt.nak * 360 / 27; findRoots(jd => w180(lonAt(D, jd, mover).lon - a), j0, j1, STEP[mover], 8).forEach(jd => rows.push({ jd, html: `<b>${mover} enters ${NAKS[tgt.nak]}</b> <span class="mut">${fdj(jd)}</span>` }));
  }
  rows.sort((a, b) => a.jd - b.jd);
  if (!rows.length) return out(`${mover} does not reach ${tgt.label} ${rg.label || "in the next years searched"}.`, "", `Searched ${fd(rg.a)} to ${fd(rg.b)}.`);
  const first = rows[0], dsh = dashaAt(D, E.jdToMs(first.jd));
  const title = `${mover} next reaches ${tgt.label} on ${fdj(first.jd)}${rg.label ? " (" + rg.label + ")" : ""}.`;
  const body = ul(rows.slice(0, 10).map(r => `${r.html} <span class="mut">· dasha ${dashaAt(D, E.jdToMs(r.jd)).str}</span>`));
  return out(title, body, `Transiting ${mover} by sign and by exact degree against ${tgt.label}${tgt.lon != null ? " at " + lonStr(tgt.lon) : ""}. Dasha at the first contact: ${dsh.str}.`, { hl: tgt.p || mover, cursor: (() => { const sp = tgt.sign != null ? signSpans(D, mover, [tgt.sign], first.jd - 1, first.jd + 40 * YD, 1)[0] : null; return sp && sp.jd1 ? sp.jd1 + 1 : first.jd + 1; })() });
}
function ansIngress(D, S) {
  const p = S.planets[0].p, pts = natalPoints(D, S, true).filter(x => x.sign != null), rg = rangeOf(D, S, ["Moon"].includes(p) ? 0.2 : ["Sun", "Mercury", "Venus", "Mars"].includes(p) ? 3 : 35);
  if (!pts.length) return null;
  const tg = pts[0], sp = signSpans(D, p, [tg.sign], E.msToJd(S.cursor || rg.a), E.msToJd(rg.b), 10);
  if (!sp.length) return out(`${p} does not enter ${tg.label} ${rg.label || "in the years searched"}.`);
  const nowIn = sp[0].jd0 <= E.msToJd(Date.now()) + 0.5 && !S.cursor;
  const title = nowIn ? `${p} is in ${tg.label} now, until ${sp[0].jd1 ? fdj(sp[0].jd1) : "beyond the range"}.` : `${p} enters ${tg.label} on ${fdj(sp[0].jd0)}${sp[0].jd1 ? ` and stays until ${fdj(sp[0].jd1)} (${span(sp[0].jd0, sp[0].jd1)})` : ""}.`;
  const body = ul(sp.map(s => `<b>${fdj(s.jd0)} – ${s.jd1 ? fdj(s.jd1) : "…"}</b> <span class="mut">${s.jd1 ? span(s.jd0, s.jd1) + " · " : ""}${s.jd1 && s.jd1 - s.jd0 < 120 && ["Jupiter", "Saturn", "Mars"].includes(p) ? "short retrograde visit · " : ""}dasha ${dashaAt(D, E.jdToMs(s.jd0)).str}</span>`));
  const hh = tg.sign != null ? countR(D.asc.sign, tg.sign) : null, hm = countR(R(D, "Moon").sign, tg.sign);
  return out(title, body, `${SIGNS[tg.sign]} is the ${__ord(hh)} house from the Lagna and ${hm} from the Moon.`, { cursor: sp[0].jd1 || sp[0].jd0 + 1 });
}
function ansTransitAspect(D, S) {
  const p = S.planets[0].p, pts = natalPoints(D, S, true), tg = pts[0]; if (!tg || tg.sign == null) return null;
  const asp = { Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10], Rahu: [5, 7, 9], Ketu: [5, 7, 9] }[p] || [7];
  const from = asp.map(a => mod(tg.sign - (a - 1), 12)), rg = rangeOf(D, S, 20);
  const sp = signSpans(D, p, from, E.msToJd(rg.a), E.msToJd(rg.b), 14);
  if (!sp.length) return out(`${p} does not aspect ${tg.label} ${rg.label || "in the years searched"}.`);
  const title = `${p} next aspects ${tg.label} from ${fdj(sp[0].jd0)} (from ${SIGNS[sp[0].sign]}, its ${ordn(countR(sp[0].sign, tg.sign))} aspect).`;
  return out(title, ul(sp.map(s => `<b>${fdj(s.jd0)} – ${s.jd1 ? fdj(s.jd1) : "…"}</b> <span class="mut">from ${SIGNS[s.sign]} · ${ordn(countR(s.sign, tg.sign))} aspect · dasha ${dashaAt(D, E.jdToMs(s.jd0)).str}</span>`)), `Sign-based graha drishti of ${p}: ${asp.map(ordn).join(", ")}.`, { hl: tg.p });
}
function ansWhereTransit(D, S) {
  const tg = S.planets.length === 1 ? natalPoints(D, S, true).find(x => x.sign != null) : null;
  if (tg) { const p = S.planets[0].p, ms0 = pointMs(D, S), s0 = Math.floor(lonAt(D, E.msToJd(ms0), p).lon / 30), when = Math.abs(ms0 - Date.now()) < 36e5 ? "now" : "on " + fd(ms0);
    if (s0 === tg.sign) { const sp = signSpans(D, p, [tg.sign], E.msToJd(ms0) - 3 * YD, E.msToJd(ms0) + 3 * YD, 6).find(x => x.jd0 <= E.msToJd(ms0) && (!x.jd1 || x.jd1 > E.msToJd(ms0)));
      return out(`Yes — ${p} is in ${tg.label} ${when}${sp ? `, from ${fdj(sp.jd0)} until ${sp.jd1 ? fdj(sp.jd1) : "beyond the range"}` : ""}.`, "", `Dasha ${when}: ${dashaAt(D, ms0).str}.`, { hl: p }); }
    const nx = signSpans(D, p, [tg.sign], E.msToJd(ms0), E.msToJd(ms0) + 35 * YD, 1)[0];
    return out(`No — ${p} is in ${SIGNS[s0]} ${when}${nx ? `; it reaches ${tg.label} on ${fdj(nx.jd0)}` : ""}.`, "", `${SIGNS[s0]} is the ${__ord(countR(D.asc.sign, s0))} house from the Lagna and ${countR(R(D, "Moon").sign, s0)} from the Moon.`, { hl: p }); }
  return skyOn(D, S);
}
const SKY = { meta: { ayanamsa: "lahiri", node: "mean", jd: 2451545 } };
function skyOn(D, S) {
  const X = D || SKY, ms = pointMs(X, S), jd = E.msToJd(ms), B = E.bodies(jd, X.meta.ayanamsa, X.meta.node), now = Date.now();
  const tense = Math.abs(ms - now) < 36e5 * 12 ? "is" : ms < now ? "was" : "will be", ps = S.planets.length ? S.planets.map(x => x.p) : PL;
  const nak = l => { const n = Math.floor(l / (360 / 27)); return `${NAKS[n]} ${Math.floor((l % (360 / 27)) / (360 / 108)) + 1}`; };
  const rel = s => D ? ` · ${__ord(countR(D.asc.sign, s))} house from Lagna, ${countR(R(D, "Moon").sign, s)} from Moon` : "";
  const retro = p => B[p].speed < 0 && !["Rahu", "Ketu"].includes(p);
  const span = p => { if (p === "Moon") return ""; const s = Math.floor(B[p].lon / 30), st = STEP[p] * 2, f = j => Math.floor(lonAt(X, j, p).lon / 30);
    let a = jd; while (f(a - st) === s && jd - a < 3 * YD) a -= st; let b = jd; while (f(b + st) === s && b - jd < 3 * YD) b += st;
    const bis = (lo, hi, inside) => { for (let i = 0; i < 25; i++) { const m = (lo + hi) / 2; if ((f(m) === s) === inside) lo = m; else hi = m; } return (lo + hi) / 2; };
    return ` (in ${SIGNS[s]} ${fdj(bis(a, a - st, true))} – ${fdj(bis(b, b + st, true))})`; };
  const rows = ps.map(p => { const s = Math.floor(B[p].lon / 30); return `<b>${p}</b> ${lonStr(B[p].lon)}${retro(p) ? " R" : ""} <span class="mut">· ${nak(B[p].lon)}${rel(s)}</span>`; });
  const f = D ? festival(D, S) : null, when = f ? f.name : tense === "is" && Math.abs(ms - now) < 36e5 ? "now" : `on ${fd(ms)}`;
  const one = ps.length === 1 ? (() => { const p = ps[0], s = Math.floor(B[p].lon / 30);
    return `${p} ${tense} in ${SIGNS[s]} ${deg(B[p].lon)}${retro(p) ? " (retrograde)" : ""} ${when}, in ${nak(B[p].lon)}${span(p)}${D ? `; ${__ord(countR(D.asc.sign, s))} house from the Lagna, ${countR(R(D, "Moon").sign, s)} from the Moon` : ""}.`; })()
    : `Where the grahas ${tense === "was" ? "were" : tense === "will be" ? "will be" : "are"} ${when}${D ? ", against this chart" : ""}.`;
  const md = D && E.jdToMs(D.meta.jd) <= ms ? dashaAt(D, ms) : null;
  return out(one, ps.length > 1 ? ul(rows) : "", `Sidereal (Lahiri), mean node.${md && md.md ? ` Dasha then: ${md.str}.` : ""}`);
}
function ansRetro(D, S) {
  const p = (S.planets[0] || { p: "Mercury" }).p; if (["Sun", "Moon", "Rahu", "Ketu"].includes(p)) return out(`${p} ${["Rahu", "Ketu"].includes(p) ? "always moves backward (the nodes are always retrograde in mean motion)" : "is never retrograde"}.`);
  const jd = nowJd(), sp = lonAt(D, jd, p).speed, rg = rangeOf(D, S, 6), st = stations(D, p, E.msToJd(Math.max(rg.a, Date.now() - 1e3)), E.msToJd(rg.b), 10);
  const natal = R(D, p).retro;
  const rows = []; for (let i = 0; i < st.length; i++) if (st[i].to === "retrograde") rows.push(`<b>${fdj(st[i].jd)} – ${st[i + 1] ? fdj(st[i + 1].jd) : "…"}</b> <span class="mut">retrograde from ${lonStr(lonAt(D, st[i].jd, p).lon)}${st[i + 1] ? " to " + lonStr(lonAt(D, st[i + 1].jd, p).lon) : ""}</span>`);
  const nxt = st.find(x => x.to === "retrograde"), dir = st.find(x => x.to === "direct");
  const title = sp < 0 ? `${p} is retrograde now, turning direct on ${dir ? fdj(dir.jd) : "a date beyond the range"}.` : `${p} is direct now; next retrograde ${nxt ? "from " + fdj(nxt.jd) : "not within the range"}.`;
  return out(title, ul(rows), `In the birth chart ${p} is ${natal ? "retrograde" : "direct"}.`);
}
function ansReturn(D, S) {
  const p = (S.planets[0] || { p: "Saturn" }).p, r = R(D, p), passes = exactPasses(D, p, r.lon, E.msToJd(E.jdToMs(D.meta.jd) + 200 * DAYMS), D.meta.jd + 100 * YD, 30);
  const now = nowJd(), next = passes.find(x => x.jd > now);
  return out(`${p} returns to its natal ${lonStr(r.lon)} ${next ? "next on " + fdj(next.jd) : "no more times in a 100-year span"}.`,
    ul(passes.map(x => `<b>${fdj(x.jd)}</b> <span class="mut">age ${ageAt(D, E.jdToMs(x.jd)).toFixed(1)}${x.retro ? " · retrograde pass" : ""}${x.jd < now ? " · past" : ""}</span>`)), "Exact return of the planet to its birth longitude.", { hl: p });
}
function ansStay(D, S) {
  const p = S.planets[0].p, tg = natalPoints(D, S, true).find(x => x.sign != null), jd = nowJd();
  const s = tg ? tg.sign : Math.floor(lonAt(D, jd, p).lon / 30), sp = signSpans(D, p, [s], jd - 2 * YD * (p === "Saturn" ? 2 : 1), jd + 35 * YD, 6).filter(x => !x.jd1 || x.jd1 > jd);
  if (!sp.length) return null;
  return out(`${p} is in ${SIGNS[s]} ${sp[0].jd0 <= jd ? "now" : "from " + fdj(sp[0].jd0)} until ${sp[0].jd1 ? fdj(sp[0].jd1) : "beyond the range"}${sp[0].jd1 ? ` (${span(Math.max(sp[0].jd0, sp[0].jd0), sp[0].jd1)} in all)` : ""}.`,
    ul(sp.map(x => `<b>${fdj(x.jd0)} – ${x.jd1 ? fdj(x.jd1) : "…"}</b> <span class="mut">${x.jd1 ? span(x.jd0, x.jd1) : ""}</span>`)));
}
function ansSadeSati(D, S) {
  const b = D.meta.jd, segs = A.ingresses(D, "Saturn", b - 3 * YD, b + 100 * YD).segs, SS = A.sadeSati(D, segs), now = nowJd();
  const cur = SS.phases.find(x => x.jd0 <= now && now < x.jd1), spell = SS.spells.find(x => x.jd1 > now);
  const wantDhaiya = S.kw.has("dhaiya");
  if (wantDhaiya) { const ph = SS.phases.filter(x => !x.kind.startsWith("Sade") && x.jd1 > now).slice(0, 6);
    return out(cur && !cur.kind.startsWith("Sade") ? `${cur.kind} is running until ${fdj(cur.jd1)}.` : `Next Dhaiya: ${ph[0] ? `${ph[0].kind} from ${fdj(ph[0].jd0)} to ${fdj(ph[0].jd1)}` : "none ahead"}.`, ul(ph.map(x => `<b>${x.kind}</b> <span class="mut">${fdj(x.jd0)} – ${fdj(x.jd1)}</span>`))); }
  const life = SS.spells.filter(x => x.jd1 > b);
  const title = cur && cur.kind.startsWith("Sade") ? `Sade Sati is running now (${cur.kind.split("· ")[1]} phase), ending ${fdj(SS.spells.find(x => x.jd0 <= now && now < x.jd1)?.jd1 || cur.jd1)}.`
    : spell ? `Next Sade Sati: ${fdj(spell.jd0)} to ${fdj(spell.jd1)}.` : "No more Sade Sati in the life span searched.";
  const phases = SS.phases.filter(x => x.kind.startsWith("Sade") && x.jd1 > now).slice(0, 3);
  return out(title, (phases.length ? `<p class="mut">Phases</p>` + ul(phases.map(x => `<b>${x.kind.split("· ")[1]}</b> <span class="mut">${fdj(x.jd0)} – ${fdj(x.jd1)} · Saturn in ${SIGNS[x.sign]}</span>`)) : "")
    + `<p class="mut">Every Sade Sati in this life</p>` + ul(life.map(x => `<b>${fdj(x.jd0)} – ${fdj(x.jd1)}</b> <span class="mut">age ${Math.max(0, ageAt(D, E.jdToMs(x.jd0))).toFixed(0)}–${ageAt(D, E.jdToMs(x.jd1)).toFixed(0)}${x.jd1 < now ? " · past" : x.jd0 <= now ? " · now" : ""}</span>`)),
    `Saturn in the 12th, 1st and 2nd from the natal Moon (${SIGNS[R(D, "Moon").sign]}).`, { hl: "Saturn" });
}
function ansEclipse(D, S) {
  const rg = rangeOf(D, S, 6), ec = eclipses(D, E.msToJd(rg.a), E.msToJd(rg.b)), pts = natalPoints(D, S, false);
  const tgts = pts.length ? pts : [...PL.map(p => ({ label: `natal ${p}`, lon: R(D, p).lon, sign: R(D, p).sign })), { label: "the Lagna", lon: D.asc.lon ?? D.asc.sign * 30 + D.asc.deg, sign: D.asc.sign }];
  const rows = ec.map(e => { const hits = tgts.filter(t => t.lon != null ? Math.abs(w180(e.lon - t.lon)) <= 5 : t.sign === Math.floor(e.lon / 30)).map(t => t.label);
    return { e, hits, html: `<b>${e.kind} eclipse · ${fdj(e.jd)}</b> <span class="mut">${lonStr(e.lon)} · ${__ord(countR(D.asc.sign, Math.floor(e.lon / 30)))} house${hits.length ? " · on " + list(hits) : ""}</span>` }; });
  const on = rows.filter(r => r.hits.length);
  const title = pts.length ? (on.length ? `Next eclipse on ${pts[0].label}: ${on[0].e.kind.toLowerCase()} eclipse, ${fdj(on[0].e.jd)}.` : `No eclipse falls on ${pts[0].label} ${rg.label || "in the years searched"}.`) : (rows.length ? `Next eclipse: ${rows[0].e.kind.toLowerCase()}, ${fdj(rows[0].e.jd)}.` : "No eclipses in the range.");
  return out(title, ul((pts.length ? on : rows).slice(0, 12).map(r => r.html)), "Eclipses found from new and full moons close to the nodes; 'on' means within 5° of a natal point.");
}
// ---- dashas
function ansDasha(D, S) {
  const ms = pointMs(D, S), at = dashaAt(D, ms), now = Date.now(), M = D.vimshottari.mahadashas;
  const isNow = Math.abs(ms - now) < 1e3 * 3600, sys = S.kw.has("yogini") ? "yogini" : S.kw.has("chara") ? "chara" : "vim";
  if (sys !== "vim") {
    const Y = (sys === "yogini" ? A.yogini(D) : A.chara(D)).periods, nm = x => x.name ? `${x.name} (${x.lord})` : `${SIGNS[x.sign]}${x.lord ? " (" + x.lord + ")" : ""}`;
    const cur = Y.find(x => x.t0 <= ms && ms < x.t1), sub = cur?.sub?.find(x => x.t0 <= ms && ms < x.t1), i = Y.indexOf(cur);
    return out(cur ? `${sys === "yogini" ? "Yogini" : "Chara"} dasha ${isNow ? "now" : "on " + fd(ms)}: ${nm(cur)}${sub ? " › " + nm(sub) : ""}, until ${fd(cur.t1)}.` : `That date is outside the ${sys} table.`,
      cur ? ul(Y.slice(i, i + 5).map(x => `<b>${nm(x)}</b> <span class="mut">${fd(x.t0)} – ${fd(x.t1)}</span>`)) : "", "", { go: sys });
  }
  // a named lord: when does its period start?
  const p = S.planets[0]?.p, lvlA = S.kw.has("antar"), lvlP = S.kw.has("praty");
  if (p && (S.kw.has("when") || S.kw.has("start") || S.kw.has("after") || S.kw.has("left") || S.kw.has("howlong"))) {
    const rows = [];
    if (!lvlA && !lvlP) M.filter(m => m.lord === p).forEach(m => rows.push({ a: new Date(m.start), b: new Date(m.end), t: `${p} mahadasha` }));
    if (lvlA || !rows.some(r => r.b > now)) M.forEach(m => m.sub.forEach(a => { if (a.lord === p) rows.push({ a: new Date(a.start), b: new Date(a.end), t: `${m.lord} – ${p} antardasha` }); }));
    if (lvlP) { const md = at.md, ad = at.ad; M.forEach(m => m.sub.forEach(a => (a.sub || []).forEach(x => { if (x.lord === p && new Date(x.end) > now && new Date(x.start) < now + 4 * YD * DAYMS) rows.push({ a: new Date(x.start), b: new Date(x.end), t: `${m.lord} – ${a.lord} – ${p}` }); }))); }
    rows.sort((x, y) => x.a - y.a); const fut = rows.filter(r => r.b > now), cur = fut.find(r => r.a <= now), nx = fut.find(r => r.a > now);
    const title = cur ? `${cur.t} is running now, until ${fd(cur.b)}${nx ? `; the next ${p} period is ${nx.t} from ${fd(nx.a)}` : ""}.` : nx ? `${nx.t} starts on ${fd(nx.a)} and runs to ${fd(nx.b)}.` : `No more ${p} periods in the dasha table.`;
    return out(title, ul(fut.slice(0, 8).map(r => `<b>${r.t}</b> <span class="mut">${fd(r.a)} – ${fd(r.b)} · age ${ageAt(D, +r.a).toFixed(0)}${r.a <= now ? " · running" : ""}</span>`)), "", { hl: p });
  }
  if (p && (S.kw.has("meaning") || /\b(mean|means|meaning|result|effect|phal)\b/i.test(S.raw))) {
    const m = M.find(x => x.lord === p && new Date(x.end) > now) || M.find(x => x.lord === p);
    return out(`${p} ${lvlA ? "antardasha" : "mahadasha"}${m ? `: ${fd(new Date(m.start))} – ${fd(new Date(m.end))}` : ""}.`, dashaMeaning(D, p), "Houses it rules and occupies in D1, D9 and D10, with its dignity and nature.", { hl: p });
  }
  // what comes after / remaining
  if (S.kw.has("after") || S.flags.has("AFTERTHAT")) {
    const i = M.indexOf(at.md), ads = at.md.sub, j = ads.indexOf(at.ad), nAD = ads[j + 1] || M[i + 1]?.sub[0], nMD = M[i + 1];
    return out(`After ${at.ad?.lord} antardasha (ends ${fd(new Date(at.ad.end))}) comes ${nAD ? (ads[j + 1] ? `${at.md.lord} – ${nAD.lord}` : `${M[i + 1].lord} – ${nAD.lord}`) : "the end of the table"}, from ${nAD ? fd(new Date(nAD.start)) : ""}.`,
      ul([...(ads.slice(j + 1, j + 5).map(a => `<b>${at.md.lord} – ${a.lord}</b> <span class="mut">${fd(new Date(a.start))} – ${fd(new Date(a.end))}</span>`)), nMD ? `<b>${nMD.lord} mahadasha</b> <span class="mut">${fd(new Date(nMD.start))} – ${fd(new Date(nMD.end))}</span>` : ""].filter(Boolean)));
  }
  if (S.kw.has("left")) return out(`${at.md.lord} mahadasha ends on ${fd(new Date(at.md.end))}: ${span(E.msToJd(now), E.msToJd(+new Date(at.md.end)))} left. ${at.ad.lord} antardasha ends on ${fd(new Date(at.ad.end))}.`);
  const md = at.md; if (!md) return out("That date is outside the dasha table.");
  const meaning = dashaMeaning(D, md.lord, at.ad?.lord);
  return out(`${isNow ? "Running now" : (festival(D, S)?.name || "On " + fd(ms))}: ${at.str}.`,
    ul([`<b>${md.lord} mahadasha</b> <span class="mut">${fd(new Date(md.start))} – ${fd(new Date(md.end))}</span>`, at.ad ? `<b>${at.ad.lord} antardasha</b> <span class="mut">${fd(new Date(at.ad.start))} – ${fd(new Date(at.ad.end))}</span>` : "", at.pd ? `<b>${at.pd.lord} pratyantar</b> <span class="mut">${fd(new Date(at.pd.start))} – ${fd(new Date(at.pd.end))}</span>` : "", at.sd ? `<b>${at.sd.lord} sookshma</b> <span class="mut">${fd(at.sd.t0)} – ${fd(at.sd.t1)}</span>` : ""].filter(Boolean)) + meaning,
    `Vimshottari from the Moon in ${D.vimshottari.moon_nakshatra}.`, { hl: md.lord, go: "vim" });
}
function housesOf(D, code, p) {          // houses a graha rules and occupies in a varga, counted from that varga’s lagna
  const c = D.charts[code], lag = c.lagna, at = c.planets[p], owner = ["Rahu", "Ketu"].includes(p) ? SL[at] : p;
  const own = []; for (let s = 0; s < 12; s++) if (SL[s] === owner) own.push(countR(lag, s));
  return { in: countR(lag, at), own };
}
const HSIG = ["", "self, body, overall life", "wealth, family, speech", "courage, siblings, effort", "home, mother, property, vehicles", "children, intellect, past merit", "enemies, illness, service, debts",
  "spouse, partnerships, public", "longevity, sudden events, inheritance", "fortune, father, dharma, guru", "career, status, action", "gains, network, elder siblings", "losses, expenses, foreign lands, moksha"];
function dashaMeaning(D, md, ad) {
  if (!md) return "";
  const line = (p, code) => { const h = housesOf(D, code, p); return `${code}: in ${ordn(h.in)}${h.own.length ? `, rules ${h.own.map(ordn).join(" & ")}` : ""}`; };
  const one = p => { const r = R(D, p), h = housesOf(D, "D1", p), f = D.functional[p]; const topics = [...new Set([h.in, ...h.own])].map(x => HSIG[x]).join("; ");
    return `<div class="ansm"><b>${p}</b> <span class="mut">${["D1", "D9", "D10"].map(c => line(p, c)).join(" · ")}</span><br><span class="mut">${r.dignity} in ${r.sign_name}, ${D.nature[p]}, ${f?.label || ""}. Brings up: ${topics}.</span></div>`; };
  return one(md) + (ad && ad !== md ? one(ad) : "");
}
// ---- natal
function ansPlanet(D, S) {
  const p = S.planets[0].p, r = R(D, p), code = S.vargas[0];
  const tg = /^\s*(is|are|kya|does)\b/i.test(S.raw) && !code ? natalPoints(D, S, true).find(x => x.sign != null || x.nak != null) : null;
  if (tg) { const yes = tg.nak != null ? NAKS.indexOf(r.nakshatra) === tg.nak : r.sign === tg.sign;
    return out(`${yes ? "Yes" : "No"} — natal ${p} is in ${r.sign_name} (the ${ordn(r.house)} house), ${r.nakshatra} pada ${r.pada}.`, "", tg.sign != null && !yes ? `${tg.label} is ${SIGNS[tg.sign]}.` : "", { hl: p }); }
  if (code && code !== "D1") {
    const c = D.charts[code], s = c.planets[p], h = countR(c.lagna, s), vg = s === r.sign;
    return out(`In ${code} (${c.name}) ${p} is in ${SIGNS[s]}, the ${ordn(h)} house from that chart’s lagna (${SIGNS[c.lagna]}).`, vg && code === "D9" ? `<p>${p} is vargottama (same sign in D1 and D9).</p>` : "", `${c.name}: ${c.signifies}.`, { hl: p, go: "vargas" });
  }
  const h = housesOf(D, "D1", p), f = D.functional[p], asp = D.aspects.filter(a => a.from === p).map(a => `${a.type} → ${__ord(a.house)} house (${a.sign_name})${a.targets?.length ? " on " + a.targets.join(", ") : ""}`);
  const conj = D.planets.filter(x => x.sign === r.sign && x.name !== p).map(x => x.name), d9 = D.charts.D9.planets[p], d10 = D.charts.D10.planets[p];
  const flags = [r.retro && "retrograde", r.combust && "combust", r.vargottama && "vargottama"].filter(Boolean);
  return out(`${p} is in ${r.sign_name} ${r.deg_str}, the ${ordn(r.house)} house, in ${r.nakshatra} pada ${r.pada}.`,
    ul([`<b>Dignity</b> ${r.dignity}${flags.length ? " · " + flags.join(", ") : ""}`, `<b>Nature</b> ${D.nature[p]} · ${f?.label || ""}`, `<b>Rules</b> ${h.own.length ? h.own.map(ordn).join(" and ") + " house" : "no house (node; acts through " + SL[r.sign] + ")"}`,
      `<b>Nakshatra lord</b> ${r.nak_lord} · sign lord ${r.sign_lord}`, `<b>With</b> ${conj.length ? list(conj) : "no other graha"}`, `<b>Aspects</b> ${asp.length ? asp.join("; ") : "none"}`,
      `<b>D9</b> ${SIGNS[d9]} (${__ord(countR(D.charts.D9.lagna, d9))} house) · <b>D10</b> ${SIGNS[d10]} (${__ord(countR(D.charts.D10.lagna, d10))} house)`]), "", { hl: p });
}
function ansLord(D, S) {
  const l = S.lords[0], ref = refSign(D, S), s = mod(ref + l.h - 1, 12), p = SL[s], r = R(D, p), h = countR(ref, r.sign);
  if (S.vargas[0] && S.vargas[0] !== "D1") { const c = D.charts[S.vargas[0]], s2 = mod(c.lagna + l.h - 1, 12), p2 = SL[s2], at = c.planets[p2];
    return out(`In ${S.vargas[0]} the ${ordn(l.h)} house is ${SIGNS[s2]}; its lord ${p2} sits in ${SIGNS[at]}, the ${ordn(countR(c.lagna, at))} house of ${S.vargas[0]}.`, "", "", { hl: p2 }); }
  return out(`The ${ordn(l.h)} lord from ${refName(S)} is ${p} (${SIGNS[s]} is the ${ordn(l.h)}), placed in the ${ordn(h)} house in ${r.sign_name} ${r.deg_str}.`,
    ul([`<b>Dignity</b> ${r.dignity}${r.retro ? ", retrograde" : ""}${r.combust ? ", combust" : ""}`, `<b>${ordn(l.h)} house topics</b> ${HSIG[l.h]}`, `<b>Placed in</b> the ${ordn(h)}: ${HSIG[h]}`,
      `<b>Nakshatra</b> ${r.nakshatra} ${r.pada} (lord ${r.nak_lord})`, `<b>With</b> ${list(D.planets.filter(x => x.sign === r.sign && x.name !== p).map(x => x.name)) || "no other graha"}`,
      `<b>Dasha</b> ${(() => { const m = D.vimshottari.mahadashas.find(m => m.lord === p && new Date(m.end) > Date.now()); return m ? `${p} mahadasha ${fd(new Date(m.start))} – ${fd(new Date(m.end))}` : "no future mahadasha in the table"; })()}`]), "", { hl: p });
}
function ansHouse(D, S) {
  const code = S.vargas[0];
  if (code && code !== "D1") { const c = D.charts[code], hh = S.houses[0].h, s = mod(c.lagna + hh - 1, 12), lord = SL[s], occ = PL.filter(p => c.planets[p] === s);
    return out(`In ${code} (${c.name}) the ${ordn(hh)} house is ${SIGNS[s]}: lord ${lord} in the ${ordn(countR(c.lagna, c.planets[lord]))}; ${occ.length ? "occupied by " + list(occ) : "no grahas in it"}.`, "", c.signifies, { hl: lord, go: "vargas" }); }
  const hh = S.houses[0].h, ref = refSign(D, S), s = mod(ref + hh - 1, 12), lord = SL[s], lr = R(D, lord);
  const occ = D.planets.filter(x => x.sign === s).map(x => x.name), asp = D.aspects.filter(a => a.sign === s).map(a => `${a.from} (${a.type})`);
  const H = !S.fromMoon ? D.houses.find(x => x.house === hh) : null;
  const sav = (() => { try { return A.ashtakavarga(D).sav[s]; } catch { return null; } })();
  return out(`The ${ordn(hh)} house from ${refName(S)} is ${SIGNS[s]}: lord ${lord} in the ${ordn(countR(ref, lr.sign))}; ${occ.length ? "occupied by " + list(occ) : "no grahas in it"}.`,
    ul([`<b>Signifies</b> ${HSIG[hh]}`, `<b>Lord</b> ${lord} in ${lr.sign_name} ${lr.deg_str} (${lr.dignity})`, `<b>Occupants</b> ${occ.length ? list(occ) : "none"}`,
      `<b>Aspected by</b> ${asp.length ? asp.join(", ") : "no graha"}${H ? ` · benefic: ${H.benefic_aspects.join(", ") || "none"}, malefic: ${H.malefic_aspects.join(", ") || "none"}` : ""}`, sav != null ? `<b>Ashtakavarga</b> ${sav} bindus${sav >= 28 ? " (strong)" : sav < 25 ? " (weak)" : ""}` : ""].filter(Boolean)), "", { hl: lord });
}
function ansWhoAspects(D, S) {
  const pts = natalPoints(D, S, false), tg = pts[0]; if (!tg || tg.sign == null) return null;
  const by = D.aspects.filter(a => a.sign === tg.sign).map(a => `${a.from} <span class="mut">(${a.type}, from ${__ord(R(D, a.from).house)} house)</span>`);
  return out(by.length ? `${list(D.aspects.filter(a => a.sign === tg.sign).map(a => a.from))} aspect${by.length === 1 ? "s" : ""} ${tg.label}.` : `No graha aspects ${tg.label}.`, by.length ? ul(by) : "", "Graha drishti by sign, special aspects included.");
}
function ansWhatAspects(D, S) {
  const p = S.planets[0].p, a = D.aspects.filter(x => x.from === p);
  return out(`${p} aspects ${list(a.map(x => `the ${ordn(x.house)} house (${x.sign_name})`))}.`, ul(a.map(x => `<b>${x.type} aspect</b> ${__ord(x.house)} house, ${x.sign_name}${x.targets?.length ? " · on " + list(x.targets) : ""}${x.lagna_aspected ? " · aspects the Lagna" : ""}`)), "", { hl: p });
}
function ansLists(D, S) {
  const pick = (f, label) => { const xs = D.planets.filter(f); return out(xs.length ? `${label}: ${list(xs.map(x => x.name))}.` : `No grahas are ${label.toLowerCase()}.`, ul(xs.map(x => `<b>${x.name}</b> ${x.sign_name} ${x.deg_str} · ${__ord(x.house)} house`))); };
  if (S.kw.has("exalted")) return pick(x => x.dignity === "Exalted", "Exalted");
  if (S.kw.has("debilitated")) return pick(x => x.dignity === "Debilitated", "Debilitated");
  if (S.kw.has("combust")) return pick(x => x.combust, "Combust");
  if (S.kw.has("retro")) return pick(x => x.retro && !["Rahu", "Ketu"].includes(x.name), "Retrograde");
  if (S.kw.has("own")) return pick(x => ["Own sign", "Moolatrikona"].includes(x.dignity), "In own sign or moolatrikona");
  if (S.kw.has("exchange")) { const ex = []; for (let i = 0; i < 9; i++) for (let j = i + 1; j < 9; j++) { const a = D.planets[i], b = D.planets[j]; if (SL[a.sign] === b.name && SL[b.sign] === a.name) ex.push(`${a.name} ↔ ${b.name} (${a.sign_name} / ${b.sign_name})`); }
    return out(ex.length ? `Sign exchange: ${ex.join("; ")}.` : "No sign exchange (parivartana) in this chart."); }
  return null;
}
function ansConj(D, S) {
  const p = S.planets[0].p, r = R(D, p), w = D.planets.filter(x => x.sign === r.sign && x.name !== p);
  if (S.planets[1]) { const q = S.planets[1].p, c = A.connections(D, p, q); return out(c.length ? `${p} and ${q} are connected: ${c.join(", ")}.` : `${p} and ${q} have no direct connection in D1.`, "", "Same sign, aspect, trine, exchange or one in the other’s sign.", { hl: p }); }
  return out(w.length ? `${p} is with ${list(w.map(x => x.name))} in ${r.sign_name}.` : `${p} has no other graha in ${r.sign_name}.`, ul(w.map(x => `<b>${x.name}</b> ${x.deg_str} · ${Math.abs(x.lon - r.lon).toFixed(1)}° apart`)), "", { hl: p });
}
function ansBasics(D, S) {
  const m = R(D, "Moon"), s = R(D, "Sun");
  if (S.flags.has("MOONSIGN") || (S.kw.has("sign") && S.planets[0]?.p === "Moon")) return out(`The Moon sign (rashi) is ${m.sign_name}, in ${m.nakshatra} pada ${m.pada}.`);
  if (S.flags.has("SUNSIGN")) return out(`The Sun sign (sidereal) is ${s.sign_name}.`);
  if (S.kw.has("nakshatra")) return out(`Janma nakshatra: ${m.nakshatra} pada ${m.pada} (lord ${m.nak_lord}).`, ul(D.planets.map(x => `<b>${x.name}</b> ${x.nakshatra} ${x.pada} <span class="mut">· lord ${x.nak_lord}</span>`)), "", { go: "naks" });
  const L = SL[D.asc.sign], lr = R(D, L);
  return out(`Lagna is ${D.asc.sign_name} ${D.asc.deg_str}; its lord ${L} is in the ${ordn(lr.house)} house in ${lr.sign_name}.`, ul([`<b>Moon</b> ${m.sign_name} · ${m.nakshatra} ${m.pada}`, `<b>Sun</b> ${s.sign_name}`, `<b>Lagna nakshatra</b> ${NAKS[Math.floor((D.asc.lon ?? D.asc.sign * 30 + D.asc.deg) / (360 / 27))]}`]));
}
function ansNature(D, S) {
  if (S.kw.has("yogakaraka")) { const y = PL.filter(p => /Yogakaraka/.test(D.functional[p]?.label || "")); return out(y.length ? `${list(y)} ${y.length > 1 ? "are" : "is"} the Yogakaraka for ${D.asc.sign_name} Lagna.` : `There is no Yogakaraka for ${D.asc.sign_name} Lagna.`); }
  const p = S.planets[0]?.p; if (!p) { const g = PL.filter(x => D.functional[x]?.kind === "benefic"), b = PL.filter(x => D.functional[x]?.kind === "malefic");
    return out(`For ${D.asc.sign_name} Lagna: functional benefics ${list(g) || "none"}; malefics ${list(b) || "none"}.`, ul(PL.map(x => `<b>${x}</b> ${D.functional[x]?.label} <span class="mut">· naturally ${D.nature[x]}</span>`))); }
  return out(`${p} is naturally ${D.nature[p]}; for ${D.asc.sign_name} Lagna it is ${D.functional[p]?.label}.`, "", "", { hl: p });
}
function ansKaraka(D, S) {
  const k = S.karakas[0]; if (k) { const c = D.karakas.find(x => x.role === k); return out(`The ${k} is ${c.planet} (${c.deg}).`, "", "Chara karakas, 7-planet scheme.", { hl: c.planet }); }
  return out(`Atmakaraka ${D.karakas[0].planet}, Amatyakaraka ${D.karakas[1].planet}, Darakaraka ${D.karakas.at(-1).planet}.`, ul(D.karakas.map(c => `<b>${c.role}</b> ${c.planet} <span class="mut">${c.deg}</span>`)));
}
function ansLagnaVarga(D, S) {
  const code = S.vargas[0], c = D.charts[code];
  return out(`The ${code} (${c.name}) lagna is ${SIGNS[c.lagna]}, lord ${SL[c.lagna]} in ${SIGNS[c.planets[SL[c.lagna]]]}.`, ul(PL.map(p => `<b>${p}</b> ${SIGNS[c.planets[p]]} <span class="mut">· ${__ord(countR(c.lagna, c.planets[p]))} house</span>`)), c.signifies, { go: "vargas" });
}
function ansVargottama(D) { const V = A.vargottamaCheck(D);
  return out(V.length ? `Vargottama: ${list(V.map(v => `${v.p} (${v.sav} bindus, ${v.ok ? "gives its results" : "below 25, no use"})`))}.` : "No graha is vargottama.", "", "Your rule: a vargottama graha works only when its sign has at least 25 Sarvashtakavarga bindus.", { go: "tech" }); }
function ansBB(D, S) {
  const T = A.bbTransits(D, 40), B = T.B, now = Date.now(), want = S.planets.map(x => x.p).filter(p => ["Jupiter", "Saturn", "Rahu", "Ketu"].includes(p));
  const ps = T.passes.filter(x => (S.kw.has("before") ? x.ms < now : x.ms >= now) && (!want.length || want.includes(x.p)));
  const show = S.kw.has("before") ? ps.reverse() : ps, n = show[0];
  return out(`Bhrigu Bindu: ${SIGNS[B.sign]} ${deg(B.lon)}, ${B.nak} ${B.pada}, ${__ord(B.house)} house.${n ? ` ${S.kw.has("before") ? "Last" : "Next"} pass: ${n.p} on ${fd(n.ms)} (${n.dasha}).` : ""}`,
    ul(show.slice(0, 8).map(x => `<b>${x.p}</b> ${fd(x.ms)} <span class="mut">· age ${Math.floor(x.age)} · ${x.dasha}</span>`)), "Midpoint of the arc from Rahu forward to the Moon, mean node.", { go: "tech" });
}
// ---- yogas, strength, others
function ansYogas(D, S, ctx) {
  const Y = ctx.yogas ? ctx.yogas() : []; const q = S.raw.toLowerCase();
  if (/manglik|kuja|mangal\s*dosh/.test(q)) { const m = Y.find(y => /Manglik/.test(y.name)); return out(m ? `${m.name}. ${m.why}` : "Not Manglik by the rules used here (Mars in 1, 2, 4, 7, 8 or 12 from Lagna or Moon, with cancellations).", "", "", { go: "yogas" }); }
  const ns = s2 => s2.toLowerCase().replace(/[^a-z]/g, ""), qn = ns(q.replace(/\b(yoga|yog|dosha|dosh|is|there|any|in|this|chart|kya|hai)\b/gi, ""));
  const named = Y.filter(y => { const n = ns(y.name.replace(/\b(yoga|dosha)\b/gi, "")); return n.length > 3 && (qn.includes(n) || n.includes(qn) && qn.length > 4); });
  if (named.length) return out(named.map(y => `${y.name}: present.`).join(" "), ul(named.map(y => `<b>${y.name}</b> <span class="mut">${y.why}</span>`)), "", { go: "yogas" });
  const rest = q.replace(/\b(is|there|any|in|this|chart|kya|hai|the|a|does|do|have|has|he|she|person|yoga|yogas|yog|dosha|doshas|dosh|present|which|what|list|all|kaun|se|koi|me|mein)\b/g, " ").replace(/[^a-z ]/g, "").trim();
  if (rest.length > 3 && !/which|what|kaun|list|all/.test(q)) return out(`No ${rest.replace(/\b\w/g, c => c.toUpperCase())} ${/dosh/.test(q) || /sarp|manglik|chandal|kemadruma|grahan|pitra/.test(rest) ? "dosha" : "yoga"} found in this chart.`, "", "Checked against the yoga rules in the Yogas page.", { go: "yogas" });
  const dos = Y.filter(y => y.cat === "Doshas"), good = Y.filter(y => y.cat !== "Doshas");
  return out(`${good.length} yoga${good.length === 1 ? "" : "s"} and ${dos.length} dosha${dos.length === 1 ? "" : "s"} found.`, ul(Y.map(y => `<b>${y.name}</b> <span class="mut">${y.why}</span>`)), "", { go: "yogas" });
}
function ansStrength(D, S) {
  const SB = A.shadbala(D), sorted = [...SB.planets].sort((a, b) => b.ratio - a.ratio);
  if (S.houses.length || (S.kw.has("house") && !S.planets.length)) { const hs = [...SB.houses].sort((a, b) => b.rupas - a.rupas); return out(`Strongest house: the ${ordn(hs[0].h)} (${hs[0].rupas.toFixed(2)} rupas); weakest: the ${ordn(hs.at(-1).h)}.`, ul(hs.map(h => `<b>${__ord(h.h)} house</b> ${SIGNS[h.sign]} <span class="mut">${h.rupas.toFixed(2)} rupas</span>`)), "Bhava Bala.", { go: "strength" }); }
  const p = S.planets[0]?.p, x = p && SB.planets.find(y => y.p === p);
  if (x) return out(`${p}: ${x.rupas.toFixed(2)} rupas, ${(x.ratio * 100).toFixed(0)}% of the ${x.required} required — ${x.ratio >= 1 ? "strong enough" : "below the minimum"}.`, ul(["sthana", "dig", "kala", "cheshta", "naisargika", "drik"].map(k => `<b>${k[0].toUpperCase() + k.slice(1)}</b> ${x[k].toFixed(1)} virupas`)), "Shadbala (B.V. Raman).", { hl: p, go: "strength" });
  const weak = S.kw.has("weak") && !S.kw.has("strong");
  return out(weak ? `Weakest graha: ${sorted.at(-1).p} (${(sorted.at(-1).ratio * 100).toFixed(0)}% of required).` : `Strongest graha: ${sorted[0].p} (${sorted[0].rupas.toFixed(2)} rupas, ${(sorted[0].ratio * 100).toFixed(0)}% of required).`,
    ul(sorted.map(y => `<b>${y.p}</b> ${y.rupas.toFixed(2)} rupas <span class="mut">· ${(y.ratio * 100).toFixed(0)}% of ${y.required}</span>`)), "Shadbala (B.V. Raman).", { go: "strength" });
}
function ansBindus(D, S) {
  const AV = A.ashtakavarga(D), pts = natalPoints(D, S, !!S.planets.length && S.kw.has("transit"));
  let tg = pts.find(x => x.sign != null);
  if (!tg && S.planets[0] && (S.kw.has("transit") || S.dates.length || S.flags.has("T_NEXTYEAR"))) { const p = S.planets[0].p, ms = pointMs(D, S), s = Math.floor(lonAt(D, E.msToJd(ms), p).lon / 30); tg = { label: `${SIGNS[s]} (where ${p} transits ${S.dates.length || S.flags.size ? "then" : "now"})`, sign: s, p }; }
  if (tg) { const bav = S.planets[0] && AV.bav[S.planets[0].p] ? AV.bav[S.planets[0].p][tg.sign] : null;
    return out(`${tg.label}: ${AV.sav[tg.sign]} bindus in Sarvashtakavarga${bav != null ? `, ${bav} in ${S.planets[0].p}’s own table` : ""}${AV.sav[tg.sign] >= 28 ? " — strong" : AV.sav[tg.sign] < 25 ? " — weak" : ""}.`, "", "28 or more is strong, under 25 weak; a transiting graha with 4+ of its own bindus gives good results.", { go: "ashtaka" }); }
  return out(`Sarvashtakavarga by house: ${AV.sav.map((v, s) => `${countR(D.asc.sign, s)}: ${v}`).sort((a, b) => parseInt(a) - parseInt(b)).join(" · ")}.`, "", "", { go: "ashtaka" });
}
function ansVarsha(D, S) {
  const d = S.dates[0], now = Date.now(), b = E.jdToMs(D.meta.jd);
  let age = d?.kind === "age" ? d.age : d?.kind === "year" ? d.y - new Date(b).getUTCFullYear() : Math.floor(ageAt(D, now));
  if (S.flags.has("T_NEXTYEAR") || (S.kw.has("after") && !d)) age += 1;
  const V = A.varshaphal(D, age);
  return out(`Varshaphal for age ${age} starts ${fdt(V.ms)}: Varsha Lagna ${V.V.asc.sign_name}, year lord ${V.yearLord.p}, Muntha in ${SIGNS[V.muntha]} (${__ord(V.munthaHouse)} house).`,
    V.mudda ? ul(V.mudda.slice(0, 9).map(m => `<b>${m.lord}</b> <span class="mut">${fd(m.t0)} – ${fd(m.t1)}${m.current ? " · running" : ""}</span>`)) : "", `Year lord: ${V.yearLord.why}. Mudda dasha below.`, { go: "varsha" });
}
function ansKP(D, S, ctx) {
  const K = A.kp(D, ctx.kpNow ? ctx.kpNow() : null), Ru = K.ruling;
  if (/ruling/.test(S.raw.toLowerCase()) && Ru) { const set = [...new Set([Ru.lagnaSign, Ru.lagnaStar, Ru.lagnaSub, Ru.moonSign, Ru.moonStar, Ru.moonSub, Ru.day].filter(Boolean))];
    return out(`Ruling planets now: ${list(set)}.`, ul([`<b>Lagna</b> sign ${Ru.lagnaSign} · star ${Ru.lagnaStar} · sub ${Ru.lagnaSub}`, `<b>Moon</b> sign ${Ru.moonSign} · star ${Ru.moonStar} · sub ${Ru.moonSub}`, Ru.day ? `<b>Day lord</b> ${Ru.day}` : ""].filter(Boolean)), `At ${ctx.home().label}.`, { go: "kp" }); }
  const h = S.houses[0]?.h || S.nums.find(n => n >= 1 && n <= 12);
  if (h) { const c = K.cusps[h - 1]; return out(`Cusp ${h} (${lonStr(c.lon)}): sign lord ${c.signLord}, star lord ${c.star}, sub lord ${c.sub}.`, "", "Placidus cusps, KP ayanamsa.", { go: "kp" }); }
  const p = S.planets[0]?.p; if (p) { const x = K.planets.find(y => y.p === p), hs = K.sig.filter(c => [c.l1, c.l2, c.l3, c.l4].some(l => l.includes(p))).map(c => c.h);
    return out(`${p}: in KP ${__ord(x.house)} house, star lord ${x.star}, sub lord ${x.sub}; signifies houses ${hs.join(", ") || "none"}.`, "", "Significators at four levels: in the star of occupants, occupant, in the star of the owner, owner.", { go: "kp", hl: p }); }
  return out("KP cusps and significators are in Analysis › KP.", "", "", { go: "kp" });
}
function ansJaimini(D, S) {
  const J = A.jaimini(D), q = S.raw.toLowerCase(), al = J.arudhas[0], ulp = J.arudhas[11];
  if (/upapada|\bul\b/.test(q)) return out(`Upapada (UL) is ${SIGNS[ulp.sign]}, ${__ord(ulp.house)} house from the Lagna; its lord is ${ulp.lord}.`, "", "", { go: "jaimini" });
  if (/karakamsa|karakamsha|swamsa/.test(q)) return out(`Karakamsa is ${SIGNS[J.karakamsa]} (the Atmakaraka ${J.AK}’s navamsa sign), ${__ord(J.karakamsaHouse)} house from the Lagna.`, "", "", { go: "jaimini" });
  return out(`Arudha Lagna (AL) is ${SIGNS[al.sign]}, ${__ord(al.house)} house from the Lagna.`, ul(J.arudhas.map(a => `<b>${a.short}</b> ${SIGNS[a.sign]} <span class="mut">· ${__ord(a.house)} house</span>`)), "", { go: "jaimini" });
}
// ---- panchang & muhurta
function ansPanchang(D, S, ctx) {
  const place = ctx.home(), ms = pointMs(D, S), key = D?.meta.ayanamsa || "lahiri", date = new Date(ms + 5.5 * 3600e3).toISOString().slice(0, 10);
  const P = A.panchang(date, place, key, true); if (!P) return null;
  const q = S.kw, nowJ = nowJd();
  if (q.has("rahukaal")) return out(`Rahu Kaal on ${fd(ms)} at ${place.label}: ${P.rahu.s}–${P.rahu.e}${P.rahu.start <= nowJ && nowJ < P.rahu.end ? " (running now)" : ""}.`, ul([`<b>Yamaganda</b> ${P.yama.s}–${P.yama.e}`, `<b>Gulika Kaal</b> ${P.gulika.s}–${P.gulika.e}`]), "", { go: "today" });
  if (q.has("choghadiya")) { const c = P.chog.find(x => x.start <= nowJ && nowJ < x.end); return out(c ? `Now: ${c.name} choghadiya (${A.CHOG_GOOD[c.name]}) until ${c.e}.` : `Choghadiya for ${fd(ms)}.`, ul(P.chog.map(x => `<b>${x.s}–${x.e}</b> ${x.name} <span class="mut">${A.CHOG_GOOD[x.name]}</span>`)), "", { go: "today" }); }
  if (q.has("abhijit")) return out(P.abhijit ? `Abhijit muhurta on ${fd(ms)}: ${P.abhijit.s}–${P.abhijit.e}.` : "No Abhijit muhurta on Wednesdays.", "", "", { go: "today" });
  if (q.has("sunrise") || q.has("sunset")) return out(`Sunrise ${P.sunrise}, sunset ${P.sunset} at ${place.label} on ${fd(ms)}.`);
  return out(`${fd(ms)}: ${P.tithi.name} (until ${P.tithi.ends}), ${P.nakshatra.name} (until ${P.nakshatra.ends}), ${P.vara}.`,
    ul([`<b>Yoga</b> ${P.yoga.name} until ${P.yoga.ends}`, `<b>Karana</b> ${P.karana.name}`, `<b>Sunrise · sunset</b> ${P.sunrise} · ${P.sunset}`, `<b>Rahu Kaal</b> ${P.rahu.s}–${P.rahu.e}`, P.abhijit ? `<b>Abhijit</b> ${P.abhijit.s}–${P.abhijit.e}` : ""].filter(Boolean)), `At ${place.label}.`, { go: "today" });
}
function ansPhase(D, S) {
  const rg = rangeOf(D, S, 1), j0 = E.msToJd(rg.a), j1 = E.msToJd(rg.b), DD = D;
  if (S.kw.has("ekadashi")) { const r = [...phaseTimes(DD, 120, j0, j1, 12).map(j => ({ j, k: "Shukla Ekadashi" })), ...phaseTimes(DD, 300, j0, j1, 12).map(j => ({ j, k: "Krishna Ekadashi" }))].sort((a, b) => a.j - b.j);
    return out(`Next Ekadashi: ${r[0].k}, starting ${fdt(E.jdToMs(r[0].j))}.`, ul(r.slice(0, 8).map(x => `<b>${x.k}</b> <span class="mut">begins ${fdt(E.jdToMs(x.j))}</span>`)), "Tithi start times (Moon 120° / 300° from the Sun)."); }
  const tg = S.kw.has("purnima") ? 180 : 0, nm = tg ? "Purnima (full moon)" : "Amavasya (new moon)", r = phaseTimes(DD, tg, j0, j1, 14);
  return out(`Next ${nm}: ${fdt(E.jdToMs(r[0]))}.`, ul(r.slice(0, 8).map(j => `<b>${fdt(E.jdToMs(j))}</b> <span class="mut">Moon in ${NAKS[Math.floor(lonAt(DD, j, "Moon").lon / (360 / 27))]} · ${SIGNS[Math.floor(lonAt(DD, j, "Moon").lon / 30)]}</span>`)));
}
function ansMuhurta(D, S, ctx) {
  const ev = S.kw.has("marriage") ? "marriage" : S.kw.has("griha") ? "griha" : S.kw.has("property") ? "property" : S.kw.has("vehicle") ? "vehicle" : S.kw.has("business") ? "business" : "general";
  const place = ctx.home(), rg = rangeOf(D || {}, S, 0.25), from = new Date(Math.max(rg.a, Date.now()) + 5.5 * 3600e3).toISOString().slice(0, 10), days = Math.min(180, Math.max(14, Math.round((rg.b - Math.max(rg.a, Date.now())) / DAYMS)));
  const per = D ? { nak: NAKS.indexOf(R(D, "Moon").nakshatra), moonSign: R(D, "Moon").sign } : null;
  const res = A.muhurta(ev, place, from, days, per, D?.meta.ayanamsa || "lahiri").filter(r => r.ok && r.score >= 2).sort((a, b) => b.score - a.score || a.date.localeCompare(b.date)).slice(0, 8).sort((a, b) => a.date.localeCompare(b.date));
  return out(res.length ? `Best dates for ${A.MUHURTA[ev].label.toLowerCase()}${D ? " for this person" : ""}: ${list(res.slice(0, 3).map(r => fd(new Date(r.date + "T06:00:00"))))}.` : `No clean dates for ${A.MUHURTA[ev].label.toLowerCase()} in the next ${days} days.`,
    ul(res.map(r => `<b>${fd(new Date(r.date + "T06:00:00"))}</b> ${r.P.vara.slice(0, 3)} <span class="mut">· ${r.why.join(", ")}${r.window ? " · " + r.window : ""}</span>`)), `At ${place.label}, ${days} days searched${D ? ", with Tara and Chandra bala" : ""}.`, { go: "muhurta" });
}
// ---- techniques
function ansPP(D) {
  const P = A.pranapada(D); if (!P) return out("Pranapada needs a sunrise at the birth place.");
  const ok = P.moonRule.ok, w = P.windows.find(x => !(x.s0 <= 0 && x.s1 >= 0)), sec = w ? (w.s0 > 0 ? `${w.s0}–${w.s1} s later` : `${-w.s1}–${-w.s0} s earlier`) : "";
  return out(`Pranapada is in ${SIGNS[P.sign]} ${Math.floor(P.deg)}° (${__ord(P.house)} house), ${SIGNS[P.d9]} in the Navamsa: ${ordn(P.moonRule.from)} from the Navamsa Moon, so the birth time ${ok ? "passes" : "does not pass"} the Pranapada check.`,
    ul([`<b>From the Moon (D9)</b> ${ordn(P.moonRule.from)} ${P.moonRule.ok ? "✓" : "✗"}`, `<b>From the Navamsa Lagna</b> ${ordn(P.navLagnaRule.from)} ${P.navLagnaRule.ok ? "✓" : "✗"}`, `<b>From the Lagna (D1)</b> ${ordn(P.rasiRule.from)} ${P.rasiRule.ok ? "✓" : "✗"}`,
      !ok && w ? `<b>Nearest passing time</b> ${sec}` : ""].filter(Boolean)), "Needs the 1st, 5th, 7th or 9th. Sunrise taken as JHora does: centre of the disc, no refraction.");
}
function ansKala(D, S, ctx) {
  const K = A.kalachakra(D, ctx.kcm ? ctx.kcm() : "full"), now = Date.now(), m = K.periods.find(p => p.current), a = m && m.sub.find(x => x.current);
  const nx = K.periods.find(p => p.t0 > now), gs = K.periods.filter(p => p.gati && p.t0 > now).slice(0, 3);
  return out(m ? `Kalachakra: ${SIGNS[m.sign]} dasha (${m.lord}) ${fd(m.t0)} – ${fd(m.t1)}${a ? `, ${SIGNS[a.sign]} antardasha till ${fd(a.t1)}` : ""}.` : "Kalachakra dasha.",
    ul([`<b>Moon</b> ${K.nakshatra} pada ${K.pada} · ${K.group} · paramayus ${K.paramayus}`, `<b>Deha</b> ${SIGNS[K.deha]}${K.dehaGrahas.length ? " (" + list(K.dehaGrahas) + ")" : ""} · <b>Jeeva</b> ${SIGNS[K.jeeva]}${K.jeevaGrahas.length ? " (" + list(K.jeevaGrahas) + ")" : ""}`,
      nx ? `<b>Next</b> ${SIGNS[nx.sign]} from ${fd(nx.t0)}${nx.gati ? " · " + nx.gati + " gati" : ""}` : "", gs.length ? `<b>Gatis ahead</b> ${gs.map(g => `${SIGNS[g.sign]} ${g.gati} (${fd(g.t0)})`).join(", ")}` : ""].filter(Boolean)),
    K.method === "first" ? "First dasha method (B.V. Raman)." : "Full cycle method (BPHS, Santhanam, JHora).", { go: "kala" });
}
const RAJRE = /\braa?ja?\s*-?\s*yoga?\b|\brajyoga\b|\b(first|second|1st|2nd)\s+grade\b/i;
function ansRaj(D, S) {
  const R = A.rajYoga(D), sec = /second|2nd/i.test(S.raw) && !/first|1st/i.test(S.raw), fst = /first|1st/i.test(S.raw) && !/second|2nd/i.test(S.raw);
  const F = R.first, P = R.f5.parts, nm = ["10th house exchange", "9th and 10th lords exalted", "own lords in 9th and 10th", "one lord in 9th/10th, other exalted"];
  const fHits = F.map((x, i) => x.ok ? `${i + 1} (${nm[i]}): ${x.why}` : null).filter(Boolean);
  if (R.f5.ok) fHits.push(`5 (${["a", "b", "c", "d"].filter(k => P[k].ok).join(", ")}): ${R.f5.gate.ok ? R.f5.gate.why + "; " : ""}${["a", "b", "c", "d"].filter(k => P[k].ok).map(k => P[k].why).join("; ")}`);
  const sHits = R.second.map((x, i) => x.ok ? `${i + 1}: ${x.why}` : null).filter(Boolean);
  const title = sec ? `Second grade rajyoga is ${R.secondOk ? "present" : "not present"}.` : fst ? `First grade raj yoga is ${R.firstOk ? "present" : "not present"}.`
    : `First grade raj yoga: ${R.firstOk ? "present" : "not present"}. Second grade rajyoga: ${R.secondOk ? "present" : "not present"}.`;
  const items = [...(!sec ? (fHits.length ? fHits.map(h => `<b>First grade</b> rule ${h}`) : ["<b>First grade</b> <span class=\"mut\">no rule holds</span>"]) : []),
    ...(!fst ? (sHits.length ? sHits.map(h => `<b>Second grade</b> rule ${h}`) : ["<b>Second grade</b> <span class=\"mut\">no rule holds</span>"]) : [])];
  return out(title, ul(items), `D1 from the Lagna · 9th lord ${R.L9}, 10th lord ${R.L10}. Full checklist on My techniques.`, { go: "tech" });
}
function ansGovt(D) {
  const G = A.govtJob(D), on = G.filter(g => g.yoga), now = Date.now();
  const nxt = on.length ? on[0].timing.find(t => new Date(t.end) > now) : null;
  return out(on.length ? `Government job technique is present from the ${list(on.map(g => g.from))}${nxt ? `; it activates in ${nxt.level === "Mahadasha" ? nxt.md + " mahadasha" : nxt.md + " – " + nxt.ad} (${fd(new Date(nxt.start))} – ${fd(new Date(nxt.end))})` : ""}.` : "Government job technique is not present from the Lagna or the Moon.",
    ul(G.map(g => `<b>From the ${g.from}</b> ${g.yoga ? "present" : "not present"} <span class="mut">· A ${g.A.ok ? "✓" : "✗"} · B ${g.B.ok ? "✓" : "✗"} · D ${g.D.ok ? "✓" : "✗"} · 4th lord ${g.L4}</span>`)), "Your technique: 4th lord with Jupiter, or 4th and 9th lords connected with Jupiter on them; timing by the 4th lord’s periods.", { go: "tech" });
}
function ansMarriage(D, S, ctx) {
  const sex = ctx.sex ? ctx.sex() : "";
  if (!sex) return out("Is this a male or a female chart? Set it in Analysis › My techniques (or Edit birth details), then ask again.", "", "The marriage technique uses Venus for a man’s chart and Mars for a woman's.", { go: "tech" });
  const M = A.marriageWindows(D, sex), now = Date.now(), rg = rangeOf(D, S, 60);
  const ws = M.windows.filter(w => w.end > Math.max(now, rg.a) && w.start < rg.b), past = S.kw.has("before") ? M.windows.filter(w => w.end < now) : [];
  const show = past.length ? past.reverse() : ws, strong = show.find(w => w.strong);
  const d = w => `${fd(w.start)} – ${fd(w.end)}`, sup = w => w.strong ? `stronger: ${w.periods.join(", ")} antardasha` : w.mdSupport.length ? `${w.mdSupport.join(", ")} mahadasha support` : "Jupiter transit only";
  const mo = (show.flatMap(w => w.months.filter(m => m.end > now)))[0], best = show.flatMap(w => w.months.filter(m => m.best && m.end > now))[0];
  const title = !show.length ? "No marriage window in the range searched." : `${past.length ? "Most recent" : "Next"} marriage window: ${d(show[0])} (Jupiter in ${SIGNS[show[0].jSign]}, ${show[0].rel}; ${sup(show[0])}).${strong && strong !== show[0] ? ` Next stronger window: ${d(strong)} (${strong.periods.join(", ")} antardasha).` : ""}${!past.length && mo ? ` Next ${M.sub} period: ${d(mo)}${mo.best ? " (best)" : ""}.` : ""}${!past.length && best && best !== mo ? ` Best dates: ${M.sub} in ${SIGNS[best.sign]}, ${d(best)}.` : ""}`;
  return out(title, ul(show.slice(0, 10).map(w => `<b>${d(w)}</b> <span class="mut">age ${ageAt(D, w.start).toFixed(0)} · Jupiter in ${SIGNS[w.jSign]} (${w.rel}) · ${sup(w)}</span>${w.months.length ? `<br><span class="small">${w.months.map(m => `${M.sub} in ${SIGNS[m.sign]} ${fd(m.start)} – ${fd(m.end)}${m.best ? " <b>· best</b>" : ""}`).join("; ")}</span>` : ""}`)),
    M.sex === "F" ? `Your technique (female): Jupiter in the 5th, 9th or 7th from natal Mars (${SIGNS[M.mars]}); inside it, Mars in the 5th, 9th or 7th from natal Jupiter (${SIGNS[M.jupiter]}). Stronger with an antardasha of the 7th lord ${M.L7}${M.in7.length ? " or of " + list(M.in7) : ""}.`
      : `Your technique (male): Jupiter over natal Venus (${SIGNS[M.venus]}) or in the 5th, 9th or 7th from it; inside it, Venus in the 5th, 9th or 7th from natal Jupiter (${SIGNS[M.jupiter]}). Stronger with an antardasha of the 7th lord ${M.L7}${M.in7.length ? " or of " + list(M.in7) : ""}.`, { go: "tech" });
}
// ---- bhavat bhavam, chart from a house, Jaimini aspects
const MOV = [0, 3, 6, 9], FIX = [1, 4, 7, 10], DUA = [2, 5, 8, 11];
const jAsp = s => MOV.includes(s) ? FIX.filter(f => f !== (s + 1) % 12) : FIX.includes(s) ? MOV.filter(m => m !== (s + 11) % 12) : DUA.filter(d => d !== s);
function ansFrom(D, S) {
  const q = S.raw.toLowerCase(); let from = null, label = "";
  if (/karakam?sh?a/.test(q)) { from = "kl"; label = "the Karakamsa"; } else if (/arudha|\bal\b/.test(q)) { from = "al"; label = "the Arudha Lagna"; }
  else if (S.houses.length) { const h = S.houses[0].h; from = h === 1 ? "lagna" : "h" + h; label = `the ${ordn(h)} house`; }
  else if (S.fromMoon || S.planets[0]?.p === "Moon" || /chandra/.test(q)) { from = "moon"; label = "the Moon"; } else if (S.planets[0]?.p === "Sun") { from = "sun"; label = "the Sun"; }
  if (!from) return out("Which house should be house 1? e.g. “chart from the 4th house” or “chart from Karakamsa”.");
  const sg = from === "kl" ? D.charts.D9.planets[D.karakas[0].planet] : from === "al" ? A.jaimini(D).arudhas[0].sign : from === "moon" ? R(D, "Moon").sign : from === "sun" ? R(D, "Sun").sign : mod(D.asc.sign + (+from.slice(1) || 1) - 1, 12);
  const occ = n => list(D.planets.filter(r => r.sign === mod(sg + n - 1, 12)).map(r => r.name));
  return out(`From ${label} (${SIGNS[sg]}): its lord ${SL[sg]} is in the ${ordn(countR(sg, R(D, SL[sg]).sign))} from it${occ(1) ? `; ${occ(1)} in it` : ""}.`,
    ul([1, 4, 7, 10, 5, 9].map(n => `<b>${ordn(n)} from it</b> ${SIGNS[mod(sg + n - 1, 12)]} <span class="mut">· lord ${SL[mod(sg + n - 1, 12)]}${occ(n) ? " · " + occ(n) : ""}</span>`)), "D9 and D10 stay from their own lagna.", { from });
}
function ansJaimini2(D, S) {
  const pts = natalPoints(D, S, false), p = S.planets[0]?.p, s0 = p ? R(D, p).sign : pts[0]?.sign ?? D.asc.sign, nm = p ? p : pts[0]?.label || "the Lagna";
  const t = jAsp(s0), on = D.planets.filter(r => t.includes(r.sign) && r.name !== p).map(r => r.name);
  return out(`By Jaimini rashi drishti, ${nm} (${SIGNS[s0]}) aspects ${list(t.map(x => SIGNS[x]))}${on.length ? `, so it aspects ${list(on)}` : ""}.`, "",
    "Movable signs aspect the fixed signs except the next one, fixed signs the movable signs except the previous one, dual signs the other duals (Upadesa Sutra 1.1.2-3).", { from: "kl" });
}
// ---- library
async function ansLibrary(D, S, ctx) {
  const L = ctx.lib || []; if (!L.length) return out("The library is empty.");
  const now = Date.now(), rg = rangeOf(D || { meta: { jd: nowJd() } }, S, 1), q = S.raw.toLowerCase();
  const tagWords = [...new Set(L.flatMap(x => x.tags || []))].filter(t => q.includes(t.toLowerCase()));
  const pool = tagWords.length ? L.filter(x => (x.tags || []).some(t => tagWords.includes(t))) : L;
  const res = [];
  for (const x of pool) {
    let C; try { C = await ctx.chartOf(x); } catch { continue; }
    let hit = null;
    if (S.kw.has("sadesati")) { const SS = A.sadeSati(C, A.ingresses(C, "Saturn", E.msToJd(rg.a) - 900, E.msToJd(rg.b)).segs); const ph = SS.phases.find(p => p.kind.startsWith("Sade") && p.jd1 > E.msToJd(rg.a) && p.jd0 < E.msToJd(rg.b)); if (ph) hit = `${ph.kind} ${fdj(Math.max(ph.jd0, E.msToJd(rg.a)))} – ${fdj(ph.jd1)}`; }
    else if (S.kw.has("dhaiya")) { const SS = A.sadeSati(C, A.ingresses(C, "Saturn", E.msToJd(rg.a) - 900, E.msToJd(rg.b)).segs); const ph = SS.phases.find(p => !p.kind.startsWith("Sade") && p.jd1 > E.msToJd(rg.a) && p.jd0 < E.msToJd(rg.b)); if (ph) hit = `${ph.kind} ${fdj(ph.jd0)} – ${fdj(ph.jd1)}`; }
    else if (S.planets.length >= 2 || (S.planets.length === 1 && (S.flags.has("MOONSIGN") || S.kw.has("lagna") || S.lords.length))) {
      const mv = S.planets[0].p, pts = natalPoints(C, S, true), t = pts[0];
      if (t && t.sign != null) { const sp = signSpans(C, mv, [t.sign], E.msToJd(rg.a), E.msToJd(rg.b), 2); if (sp.length) hit = `${mv} in ${SIGNS[t.sign]} (${t.label}) from ${fdj(Math.max(sp[0].jd0, E.msToJd(rg.a)))}`; }
    }
    else if (S.kw.has("dasha") || S.kw.has("start")) { const want = S.planets[0]?.p, md = C.vimshottari.mahadashas.find(m => new Date(m.start) >= rg.a && new Date(m.start) < rg.b && (!want || m.lord === want)); const ad = !md && want ? C.vimshottari.mahadashas.flatMap(m => m.sub.map(a => ({ ...a, md: m.lord }))).find(a => a.lord === want && new Date(a.start) >= rg.a && new Date(a.start) < rg.b) : null;
      if (md) hit = `${md.lord} mahadasha from ${fd(new Date(md.start))}`; else if (ad) hit = `${ad.md} – ${ad.lord} from ${fd(new Date(ad.start))}`; }
    else if (RAJRE.test(S.raw)) { const R = A.rajYoga(C), sec = /second|2nd/i.test(S.raw) && !/first|1st/i.test(S.raw), fst = /first|1st/i.test(S.raw) && !/second|2nd/i.test(S.raw);
      const g = [fst || !sec ? (R.firstOk ? "first grade" : null) : null, sec || !fst ? (R.secondOk ? "second grade" : null) : null].filter(Boolean); if (g.length) hit = g.join(" and "); }
    else if (S.kw.has("govt")) { const g = A.govtJob(C).filter(z => z.yoga); if (g.length) hit = `from the ${list(g.map(z => z.from))}`; }
    else if (S.kw.has("marriage")) { if (!x.sex) continue; const w = A.marriageWindows(C, x.sex).windows.find(w => w.end > rg.a && w.start < rg.b); if (w) hit = `${fd(w.start)} – ${fd(w.end)}`; }
    else {
      const conds = [];
      if (S.signs.length) { const s = S.signs[0].s; conds.push(S.kw.has("lagna") ? C.asc.sign === s : S.planets[0] ? R(C, S.planets[0].p).sign === s : R(C, "Moon").sign === s); }
      if (S.naks.length) conds.push((S.planets[0] ? R(C, S.planets[0].p) : R(C, "Moon")).nakshatra === NAKS[S.naks[0].n]);
      if (S.planets.length === 1 && S.houses.length) conds.push(R(C, S.planets[0].p).house === S.houses[0].h);
      if (S.planets.length === 1 && S.kw.has("exalted")) conds.push(R(C, S.planets[0].p).dignity === "Exalted");
      if (S.planets.length === 1 && S.kw.has("debilitated")) conds.push(R(C, S.planets[0].p).dignity === "Debilitated");
      if (S.planets.length === 1 && S.kw.has("retro")) conds.push(R(C, S.planets[0].p).retro);
      if (S.kw.has("yoga") || S.kw.has("dosha")) { const Y = ctx.yogasFor ? ctx.yogasFor(C) : []; const word = (q.match(/(\w{4,})\s*(yoga|yog|dosha|dosh)/) || [])[1]; conds.push(Y.some(y => word ? y.name.toLowerCase().includes(fix(word)) : true)); }
      if (conds.length && conds.every(Boolean)) hit = `${C.asc.sign_name} Lagna · Moon ${R(C, "Moon").sign_name}`;
    }
    if (hit) res.push({ x, hit });
  }
  return out(res.length ? `${res.length} of ${pool.length} ${tagWords.length ? tagWords.join("/") + " " : ""}chart${pool.length === 1 ? "" : "s"}: ${list(res.slice(0, 6).map(r => r.x.name))}${res.length > 6 ? "…" : ""}.` : `None of the ${pool.length} charts match${rg.label ? " " + rg.label : ""}.`,
    ul(res.map(r => `<b data-open="${esc(r.x.id)}" class="alink">${esc(r.x.name)}</b> <span class="mut">${r.hit}</span>`)), rg.label ? `Range: ${rg.label}.` : "");
}
async function ansMilan(D, S, ctx) {
  const ps = S.people.length >= 2 ? S.people.slice(0, 2) : S.people.length === 1 && ctx.current ? [ctx.current, S.people[0]] : null;
  if (!ps) return out("Name two people from the library, e.g. “match Aman and Simran”.", "", "", { go: "milan" });
  const [a, b] = await Promise.all(ps.map(x => ctx.chartOf(x))), r = ctx.milan(a, b);
  return out(`${ps[0].name} and ${ps[1].name}: ${r.total} / 36 gunas.`, ul(r.K.map(k => `<b>${k.k}</b> ${k.p} / ${k.max}`)), "Ashtakoot, the first person taken as the groom.", { go: "milan" });
}
async function ansCompare(D, S, ctx) {
  const other = S.people.find(x => x.id !== ctx.current?.id); if (!other) return null;
  const C = await ctx.chartOf(other), p = S.planets[0]?.p || "Saturn", r = R(D, p);
  return out(`${D.meta.name || "This person"}’s ${p} (${r.sign_name}) falls in ${other.name}’s ${ordn(countR(C.asc.sign, r.sign))} house from the Lagna and ${ordn(countR(R(C, "Moon").sign, r.sign))} from the Moon.`,
    ul(PL.map(q => { const s = R(D, q).sign; return `<b>${q}</b> ${SIGNS[s]} <span class="mut">→ ${other.name}’s ${__ord(countR(C.asc.sign, s))} house</span>`; })), "Open the chart overlay for the full picture.", { hl: p });
}
// ---- a date: what happens
function ansOnDate(D, S) {
  if (pointMs(D, S) < E.jdToMs(D.meta.jd)) return skyOn(D, { ...S, planets: [] });
  const ms = pointMs(D, S), jd = E.msToJd(ms), B = E.bodies(jd, D.meta.ayanamsa, D.meta.node), at = dashaAt(D, ms), mo = R(D, "Moon").sign, f = festival(D, S);
  const slow = ["Saturn", "Jupiter", "Rahu", "Ketu"].map(p => { const s = Math.floor(B[p].lon / 30); return `<b>${p}</b> in ${SIGNS[s]} <span class="mut">· ${__ord(countR(D.asc.sign, s))} house from Lagna, ${countR(mo, s)} from Moon</span>`; });
  const satRel = countR(mo, Math.floor(B.Saturn.lon / 30)), ss = [12, 1, 2].includes(satRel) ? "Sade Sati" : satRel === 4 ? "Kantaka Shani" : satRel === 8 ? "Ashtama Shani" : "";
  return out(`${f ? f.name : fd(ms)}: dasha ${at.str}${ss ? ", " + ss : ""}, age ${ageAt(D, ms).toFixed(1)}.`, ul(slow) + dashaMeaning(D, at.md?.lord, at.ad?.lord), "");
}

// ------------------------------------------------------------------ router
const FREE_INTENTS = new Set(["panchang", "phase", "muhurta", "library", "milan", "help"]);
export async function answer(q, ctx) {
  const D = ctx.D, last = ctx.last || null;
  let S = parse(q, ctx);
  // follow-ups: "what about Rahu?", "and the next one?", "in the D9?"
  const GENERIC = new Set(["when", "what", "who", "where", "now", "after", "before", "list", "year", "month", "day", "week", "show", "house", "sign", "lord", "conjunct", "start", "left"]);
  const topical = [...S.kw].some(k => !GENERIC.has(k)) || S.people.length || [...S.flags].some(f => /^F_/.test(f));
  const asking = /\b(what|when|who|whom|where|which|how|is|are|does|do|will|can|kya|kab|kaun|kon|kahan|kaha|kitne|kis|kehra|kithe|kidan)\b/i.test(S.raw);
  const kinds = [S.planets.length, S.vargas.length, S.houses.length, S.lords.length, S.signs.length, S.dates.length].filter(Boolean).length;
  const special = /pra+n[ae]?\s*-?\s*pada|ka+la?\s*-?\s*chakra|kalchakra|raa?ja?\s*-?\s*yoga|rajyoga|grade\b|bh?rigu\s*bindu|vargott?ama|chart\s+(from|se)\b|\bjaimini\b|rashi\s*drishti|\bdiary\b|karakam/i.test(S.raw);
  const follow = !special && last && (S.flags.has("WHATABOUT") || S.flags.has("AFTERTHAT") || (!asking && !topical && S.toks.length <= 4 && kinds <= 1 && S.planets.length <= 1));
  if (follow) {
    const P = last.S;
    if (S.flags.has("AFTERTHAT") || (S.toks.length <= 4 && S.kw.has("after") && !S.planets.length)) S = { ...P, cursor: last.cursor ? E.jdToMs(last.cursor) : null, dates: last.cursor ? [{ kind: "range", ms: E.jdToMs(last.cursor), end: E.jdToMs(last.cursor) + 40 * YD * DAYMS, follow: true }] : P.dates, kw: new Set(P.kw), flags: new Set([...P.flags].filter(f => f !== "T_NEXTYEAR")) };
    else {
      const merged = { ...P, kw: new Set(P.kw), flags: new Set(P.flags), dates: P.dates.filter(d => !d.follow), cursor: null };
      if (S.planets.length) { const ps = [...P.planets]; if (ps.length) ps[0] = S.planets[0]; else ps.push(S.planets[0]); merged.planets = ps; }
      if (S.vargas.length) merged.vargas = S.vargas; if (S.houses.length) merged.houses = S.houses; if (S.lords.length) merged.lords = S.lords; if (S.signs.length) merged.signs = S.signs;
      if (S.dates.length) merged.dates = S.dates; if (S.fromMoon) { merged.fromMoon = true; merged.fromLagna = false; } if (S.fromLagna) { merged.fromLagna = true; merged.fromMoon = false; }
      if (S.people.length) merged.people = S.people; S.flags.forEach(f => merged.flags.add(f)); S.kw.forEach(k => merged.kw.add(k));
      merged.raw = P.raw + " · " + S.raw; S = merged;
    }
  }
  const k = S.kw, has = x => k.has(x), F = S.flags;
  const needD = (fn, intent) => !D ? out("Open a chart first, then ask about it.", "", "", { intent }) : fn();
  let r = null, intent = "";
  const go = async (name, fn) => { intent = name; return await fn(); };
  try {
    const whoHas = /\b(who|which|kis|kaun|kin|kinki|kiski)\b(?:(?!\b(planets?|grahas?|graha|house|houses|sign|signs|lord)\b).)*?\b(has|have|hain|having|got|gets|get|starts?|begins?|under)\b/i.test(S.raw.replace(/\b(clients?|people|charts|family|friends)\b/gi, ""));
    const thisChart = /\b(this|is|iss|iske|iski|isme|mere|meri|my)\s+(chart|kundli|kundali|person|horoscope)\b/i.test(S.raw) || S.natal;
    const wantsList = !thisChart && ((has("library") && (has("who") || has("list"))) || (whoHas && !/\b(aspects?|rules?|lord)\b/i.test(S.raw) && !S.lords.length));
    if (wantsList) r = await go("library", () => ansLibrary(D, S, ctx));
    else if (has("milan") || (S.people.length >= 2 && /\b(match|milan|compatib|gun)/i.test(S.raw))) r = await go("milan", () => ansMilan(D, S, ctx));
    else if (S.people.length && D && /\b(compare|overlay|in\s+\w+'?s?\s+chart|on\s+\w+'?s?\s+chart|falls?)\b/i.test(S.raw)) r = await go("compare", () => ansCompare(D, S, ctx));
    else if (D && /\b(chart|kundli|kundali|lagna)\s+(from|se)\b|\bfrom\s+(the\s+)?(\d+\w*\s+house|karakamsa|karakamsha|arudha|moon|sun)\b.*\b(chart|view|show)\b|\b(show|view|open)\b.*\bfrom\b/i.test(S.raw)) r = await go("from", () => ansFrom(D, S));
    else if (D && /\bjaimini\b.*\baspect|\brashi\s*drishti\b/i.test(S.raw)) r = await go("jaspect", () => ansJaimini2(D, S));
    else if (D && /\bbh?rigu\s*bindu|\bbb\b/i.test(S.raw)) r = await go("bb", () => ansBB(D, S));
    else if (D && /\b(diary|nadi|bhrigu|year by year|saal dar saal)\b/i.test(S.raw)) r = await go("diary", () => { const J = A.jupiterDiary(D, Math.ceil(ageAt(D, Date.now())) + 15, ctx.sex ? ctx.sex() : "M"), now = Date.now(), up = J.filter(x => x.end > now).slice(0, 6);
      return out(`Jupiter now in ${SIGNS[up[0].sign]} (${__ord(up[0].house)} house)${up[0].over.length ? ", over natal " + list(up[0].over) : ""}${up[0].asp.length ? "; aspecting " + list(up[0].asp.map(a => a.p)) : ""}.`,
        ul(up.map(x => `<b>${fd(x.start)} – ${fd(x.end)}</b> ${SIGNS[x.sign]} <span class="mut">· ${__ord(x.house)} house${x.over.length ? " · over " + list(x.over) : ""}${x.asp.length ? " · aspects " + list(x.asp.map(a => `${a.p} (${ordn(a.k)})`)) : ""}${x.marriage ? " · marriage transit" : ""}</span>`)), "", { go: "diary" }); });
    else if (/\bpra+n[ae]?\s*-?\s*pada\b|\bpranpad\b/i.test(S.raw)) r = await go("pp", () => needD(() => ansPP(D), "pp"));
    else if (/\bka+la?\s*-?\s*chakra\b|\bkalchakra\b|\bkcd\b/i.test(S.raw)) r = await go("kala", () => needD(() => ansKala(D, S, ctx), "kala"));
    else if (RAJRE.test(S.raw)) r = await go("raj", () => needD(() => ansRaj(D, S), "raj"));
    else if (has("govt")) r = await go("govt", () => needD(() => ansGovt(D), "govt"));
    else if (has("abhijit") || has("rahukaal") || has("choghadiya")) r = await go("panchang", () => ansPanchang(D, S, ctx));
    else if (has("muhurta") || (has("gooddate")) || ((has("griha") || has("vehicle") || has("business") || has("property")) && (has("when") || has("benefic")))) r = await go("muhurta", () => ansMuhurta(D, S, ctx));
    else if (has("marriage") && !has("milan")) r = await go("marriage", () => needD(() => ansMarriage(D, S, ctx), "marriage"));
    else if (has("rahukaal") || has("choghadiya") || has("abhijit") || has("sunrise") || has("sunset") || (has("panchang") && !S.planets.length)) r = await go("panchang", () => ansPanchang(D, S, ctx));
    else if (has("purnima") || has("amavasya") || has("ekadashi")) r = await go("phase", () => ansPhase(D || { meta: { ayanamsa: "lahiri", node: "mean" } }, S));
    else if ((S.dates.length || festival(SKY, S)) && (S.planets.length || /\b(planets?|grahas?|sky|where|kahan|kaha|kithe|position|positions)\b/i.test(S.raw)) && !has("when") && (!D || S.planets.length !== 1 || !natalPoints(D, S, true).some(x => x.sign != null))) r = await go("sky", () => skyOn(D, S));
    else if (!D && S.planets.length && /\b(where|kahan|kaha|kithe|position|now|abhi)\b/i.test(S.raw)) r = await go("sky", () => skyOn(D, S));
    else if (!D) r = out("Open a chart first — or ask about the Panchang, Muhurta, the sky on any date, or your library.");
    else if (has("sadesati") || has("dhaiya")) r = await go("sadesati", () => ansSadeSati(D, S));
    else if (has("eclipse")) r = await go("eclipse", () => ansEclipse(D, S));
    else if (has("sensitive") || F.has("BIRTHTIME")) { intent = "sensitive"; const T = A.sensitivity(D).lagna, f = x => x >= 60 ? `${(x / 60).toFixed(1)} h` : `${x.toFixed(x < 10 ? 1 : 0)} min`;
      r = out(`The D1 Lagna holds from ${f(T.D1.before)} earlier to ${f(T.D1.after)} later; the D9 lagna from ${f(T.D9.before)} earlier to ${f(T.D9.after)} later.`, ul(["D1", "D9", "D10", "D60"].map(c => `<b>${c}</b> ${f(T[c].before)} earlier · ${f(T[c].after)} later`)), "Use the Birth time slider on the Chart room to see each change.", { go: "overview" }); }
    else if (has("varsha")) r = await go("varsha", () => ansVarsha(D, S));
    else if (has("return") && S.planets.length) r = await go("return", () => ansReturn(D, S));
    else if (has("kp")) r = await go("kp", () => ansKP(D, S, ctx));
    else if (has("arudha")) r = await go("jaimini", () => ansJaimini(D, S));
    else if (has("bindu")) r = await go("bindu", () => ansBindus(D, S));
    else if (has("shadbala") || ((has("strong") || has("weak")) && !has("library"))) r = await go("strength", () => ansStrength(D, S));
    else if (has("yoga") || has("dosha")) r = await go("yogas", () => ansYogas(D, S, ctx));
    else if (has("yogakaraka") || ((has("benefic") || has("malefic")) && !has("when"))) r = await go("nature", () => ansNature(D, S));
    else if (S.planets[0] && has("retro") && (has("when") || has("now") || has("after") || S.dates.length)) r = await go("retro", () => ansRetro(D, S));
    else if (has("dasha") || has("yogini") || has("chara") || (S.planets[0] && (has("maha") || has("antar")))) r = await go("dasha", () => ansDasha(D, S));
    else if (S.planets[0] && has("howlong")) r = await go("stay", () => ansStay(D, S));
    else if (S.planets[0] && has("aspect") && (has("when") || has("transit") || has("after") || S.dates.length || F.has("T_NEXTYEAR"))) r = await go("taspect", () => ansTransitAspect(D, S));
    else if (S.planets.length === 1 && /^\s*(is|are|kya)\b/i.test(S.raw) && !has("when") && (has("transit") || has("now")) && natalPoints(D, S, true).some(x => x.sign != null)) r = await go("where", () => ansWhereTransit(D, S));
    else if (S.planets[0] && (has("when") || has("transit") || has("enter") || has("over") || has("after")) && natalPoints(D, S, true).length && !(has("where") && !has("when"))) {
      const pts = natalPoints(D, S, true), t = pts[0];
      r = (t.lon != null || t.nak != null || has("over")) && !t.isSign && !t.house ? await go("over", () => ansTransitOver(D, S)) : await go("ingress", () => ansIngress(D, S));
    }
    else if (S.planets[0] && (has("transit") || (has("now") && has("where")) || ((has("where")) && (S.dates.length || F.has("T_NEXTYEAR") || festival(D, S))))) r = await go("where", () => ansWhereTransit(D, S));
    else if (has("transit") || (has("now") && /\b(sky|planets|graha)\b/i.test(S.raw))) r = await go("where", () => ansWhereTransit(D, S));
    else if (has("karaka") || S.karakas.length) r = await go("karaka", () => ansKaraka(D, S));
    else if ((has("exalted") || has("debilitated") || has("combust") || has("own") || has("exchange") || has("retro")) && !S.planets.length) r = await go("lists", () => ansLists(D, S));
    else if (/vargott?ama/i.test(S.raw)) { intent = "vargottama"; r = ansVargottama(D); }
    else if (S.vargas.length && !S.planets.length && !S.lords.length && !S.houses.length) r = await go("varga", () => ansLagnaVarga(D, S));
    else if (has("aspect") && (has("who") || S.houses.length || S.lords.length) && !(S.planets.length === 1 && !has("who") && !S.houses.length)) r = await go("whoaspects", () => ansWhoAspects(D, S));
    else if (S.planets[0] && has("aspect")) r = await go("whataspects", () => ansWhatAspects(D, S));
    else if (S.planets[0] && (has("conjunct") || /\b(connect|connected|connection|relation|sambandh|yuti|conjunct|together)\b/i.test(S.raw) || (S.planets.length >= 2 && /\b(is|are|kya)\b.*\b(with|saath|sath)\b/i.test(S.raw)))) r = await go("conj", () => ansConj(D, S));
    else if (S.planets.length >= 2) { intent = "planets"; const rs = S.planets.slice(0, 4).map(x => ansPlanet(D, { ...S, planets: [x] })); r = out(rs.map(x => x.title).join(" "), rs.map(x => x.body).join(""), "", { hl: S.planets[0].p }); }
    else if (S.lords.length) r = await go("lord", () => ansLord(D, S));
    else if (S.houses.length && !S.planets.length) r = await go("house", () => ansHouse(D, S));
    else if (S.planets[0]) r = await go("planet", () => ansPlanet(D, S));
    else if (F.has("MOONSIGN") || F.has("SUNSIGN") || has("lagna") || has("nakshatra")) r = await go("basics", () => ansBasics(D, S));
    else if (S.dates.length || F.has("T_NEXTYEAR") || festival(D, S) || has("happen")) r = await go("ondate", () => ansOnDate(D, S));
    else if (has("panchang")) r = await go("panchang", () => ansPanchang(D, S, ctx));
  } catch (e) { console.error(e); r = out("I couldn't work that one out.", `<p class="mut">${esc(e.message)}</p>`); }
  if (!r) r = out("I didn't understand that question.", "", "", { suggest: suggest(q) });
  r.intent = intent; r.S = S;
  return r;
}

// ------------------------------------------------------------------ catalogue for help and suggestions
export const CATALOGUE = [
  ["Transits", ["Where was Rahu on 20 December 1993?", "Where were all planets on 26 Jan 1950?", "When will Jupiter transit over natal Saturn?", "When does Saturn enter Pisces?", "When will Saturn enter my 8th house?", "Shani meri rashi mein kab aayega?", "When will Rahu cross the 7th lord?",
    "When will Jupiter aspect natal Venus?", "Where is Jupiter now?", "What transits are active in June 2027?", "Where is Saturn on 15 Aug 2028?", "How long does Saturn stay in Aquarius?", "When is Saturn return?",
    "When will Sun cross natal Moon?", "When does Jupiter enter Rohini?", "Guru shani ke upar kab aayega?"]],
  ["Retrograde & eclipses", ["Is Mercury retrograde now?", "When is Mars next retrograde?", "Next eclipse on my Moon", "Eclipses in 2027"]],
  ["Sade Sati", ["Is Sade Sati running?", "When does Sade Sati start?", "List every Sade Sati in life", "When is the next Dhaiya?"]],
  ["Dashas", ["Kalachakra dasha", "Which dasha is running now?", "Which dasha runs in March 2029?", "Dasha at age 30", "When does Venus mahadasha start?", "When does Venus antardasha begin?", "What comes after this antardasha?",
    "How long is left in the mahadasha?", "What does the Saturn mahadasha mean?", "Yogini dasha now", "Chara dasha now", "What happens in Diwali 2027?"]],
  ["Birth chart", ["Where is Mars?", "Who is the 7th lord?", "Where is the 10th lord from the Moon?", "What is in the 10th house?", "Who aspects the 7th house?", "What does Jupiter aspect?",
    "Which planets are exalted?", "Which planets are debilitated?", "Retrograde planets", "Is Venus with Saturn?", "Any sign exchange?", "What is my Lagna?", "Moon sign and nakshatra", "Who is the Yogakaraka?",
    "Is Venus benefic for this Lagna?", "Who is the Atmakaraka?", "Lagnesh kahan hai?", "Saptamesh kaun hai?"]],
  ["Jaimini", ["Chart from the 4th house", "Chart from Karakamsa", "Jaimini aspects of Saturn"]],
  ["Divisional charts", ["Where is Venus in D9?", "What is the D10 lagna?", "Which planets are vargottama?", "10th lord in D10"]],
  ["Yogas & strength", ["Which yogas are in this chart?", "Is there Gajakesari yoga?", "Is this person Manglik?", "Kaal Sarp dosha?", "Strongest planet", "Weakest planet", "Shadbala of Mercury",
    "Strongest house", "Bindus in the 10th house", "Bindus where Jupiter transits next year"]],
  ["Birth time", ["Is my Pranapada right?"]], ["My techniques", ["Raj yoga?", "First grade raj yoga", "Who has second grade rajyoga?", "Jupiter diary", "Bhrigu Bindu", "When will Saturn cross my Bhrigu Bindu?", "Vargottama planets", "Government job yoga?", "When will he get married?", "Shaadi kab hogi?", "Past marriage windows"]],
  ["Varshaphal, KP, Jaimini", ["Varshaphal for 2027", "Varshaphal at age 33", "Sub lord of the 7th cusp", "Ruling planets now", "Arudha Lagna", "Upapada", "Karakamsa"]],
  ["Panchang & Muhurta", ["Today’s panchang", "Rahu Kaal today", "Choghadiya now", "Abhijit muhurta", "Panchang for 26 Jan 2027", "Next Purnima", "Next Amavasya", "Next Ekadashi",
    "Good dates for marriage in the next 3 months", "Griha pravesh muhurat", "Best date to buy a car", "Business opening date"]],
  ["Library", ["Which clients have Sade Sati next year?", "Who has Jupiter over their Moon this month?", "Who starts a new mahadasha next year?", "Who has Leo Lagna?", "Who has Moon in Rohini?",
    "Who has government job yoga?", "Match Aman and Simran", "Where does this Saturn fall in Aman’s chart?"]],
  ["Birth time", ["How sensitive is the birth time?"]],
];
export function suggest(q) {
  const w = new Set(String(q).toLowerCase().split(/[^a-z0-9]+/).filter(x => x.length > 2).map(fix));
  const all = CATALOGUE.flatMap(([, xs]) => xs);
  return all.map(s => ({ s, n: s.toLowerCase().split(/[^a-z0-9]+/).map(fix).filter(x => w.has(x)).length })).filter(x => x.n).sort((a, b) => b.n - a.n).slice(0, 5).map(x => x.s);
}
export { parse };
