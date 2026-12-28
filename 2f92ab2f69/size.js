// Estimates from the supplied survey measurements, not a fit guarantee.
export const RANGE = { cm: [142, 203], kg: [38, 160] };
// BEGIN GENERATED: make-size.py
const MODEL = {"men":{"chest":{"b":[4.945005413336241,-0.491740528820875,0.5084209417012127],"lo":-3.349869517953829,"hi":3.5087800614499223},"waist":{"b":[6.535510860350026,-0.9895552109603446,0.7129211600572334],"lo":-5.856822952407381,"hi":6.153024720505444},"hip":{"b":[4.187718857010172,-0.32491141489640674,0.47831904132576275],"lo":-3.726142487052864,"hi":4.12156314121635}},"women":{"chest":{"b":[5.2519048343174735,-0.5703808411399405,0.5232627129304381],"lo":-4.417491703019468,"hi":4.78017264145909},"waist":{"b":[6.309225985404815,-0.8987020180364437,0.6552305064486046],"lo":-6.526601146957828,"hi":6.98199080909032},"hip":{"b":[4.6596865880080784,-0.4363114207299163,0.5198411492801636],"lo":-4.5152722250965684,"hi":4.78549722181195}}};
const DESIGNED = {"hoodie":{"chest":38.69281209816852,"length":0.3629032258064516},"joggers":{"waist":-1.8721703259749773,"hip":32.226533812786585,"length":0.553763440860215},"straight":{"waist":-6.03365452139753,"hip":29.18110283282227,"length":0.6214249233912155},"wide":{"waist":-18.330189074434813,"hip":34.699010957367356,"length":0.6278755499685733},"ring":{"chest":30.789018673962133,"length":0.35861093651791326},"page":{"chest":72.96787413563486,"length":0.3891891891891892},"longq":{"chest":32.78901867396213,"length":0.40348837209302324},"corner":{"chest":30.789018673962133,"length":0.35861093651791326},"baby":{"chest":-12.965316417124953,"length":0.21714285714285714},"washed":{"waist":-1.9529124236862572,"hip":23.703818322804423,"length":0.5927887009708827}};
// END GENERATED
const SPAN = { around: 16, length: 8 }; // cm
const LETTER = { '1': 'S', '2': 'M', '3': 'L', '4': 'XL', '5': '2XL' };
const choice = (v) => v === -1 || v === 0 || v === 1;
const inRange = (n, [lo, hi]) => typeof n === 'number' && Number.isFinite(n) && n >= lo && n <= hi;
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const mean = (a) => a.reduce((sum, n) => sum + n, 0) / a.length;
const fields = ['v', 'cut', 'cm', 'kg', 'chest', 'stomach', 'hips', 'feel', 'units'];

export function body(me) {
  try {
    if (!me || typeof me !== 'object' || Array.isArray(me) || Reflect.ownKeys(me).length !== fields.length ||
      fields.some((key) => !Object.hasOwn(Object.getOwnPropertyDescriptor(me, key) ?? {}, 'value')) ||
      me.v !== 1 || (me.cut !== 'women' && me.cut !== 'men') ||
      !inRange(me.cm, RANGE.cm) || !inRange(me.kg, RANGE.kg) ||
      !choice(me.chest) || !choice(me.stomach) || !choice(me.hips) || !choice(me.feel) ||
      (me.units !== 'cm' && me.units !== 'in')) return null;
    const model = MODEL[me.cut];
    const estimate = (part, shape) => {
      const { b, lo, hi } = model[part];
      return Math.exp(b[0] + b[1] * Math.log(me.cm) + b[2] * Math.log(me.kg)) + (shape < 0 ? lo : shape > 0 ? hi : 0);
    };
    return { chest: estimate('chest', me.chest), waist: estimate('waist', me.stomach), hip: estimate('hip', me.hips) };
  } catch { return null; }
}

// Stay on the measured size line, continuing its end intervals for outliers.
function along(x, y, n) {
  let i = 0;
  while (i < x.length - 2 && n > x[i + 1]) i++;
  return y[i] + (n - x[i]) * (y[i + 1] - y[i]) / (x[i + 1] - x[i]);
}

export function suggest(id, me, piece, sizes) {
  const tape = body(me);
  if (!tape || typeof id !== 'string' || !Object.hasOwn(DESIGNED, id) || !piece?.chart || !Array.isArray(sizes)) return null;
  const labels = sizes.filter((s) => typeof s === 'string' && Object.hasOwn(LETTER, s) && (id !== 'baby' || s !== '5'));
  const numbers = [...new Set(labels)].map(Number).sort((a, b) => a - b);
  if (numbers.length < 2) return null;
  const designed = DESIGNED[id], lo = numbers[0], hi = numbers[numbers.length - 1];
  const parts = piece.legs ? ['Waist', 'Hip', 'Length'] : ['Chest', 'Length'];
  const lines = {};
  for (const part of parts) {
    const key = part.toLowerCase();
    const chart = piece.chart[part], base = designed[key];
    if (!chart || !Number.isFinite(base)) continue;
    const vals = numbers.map((n) => {
      const v = chart[LETTER[n]];
      return typeof v === 'number' && Number.isFinite(v) && v > 0 ? v * (part === 'Length' ? 1 : 2) : NaN;
    });
    // A line needs two real increasing samples. Interpolate positions on those
    // samples, not fabricated garment measurements for the missing cells.
    const ns = numbers.filter((n, i) => Number.isFinite(vals[i]));
    const measured = vals.filter(Number.isFinite);
    if (ns.length < 2 || measured.some((v, i) => i > 0 && v <= measured[i - 1])) continue;
    const target = part === 'Length' ? me.cm * base : tape[key] + base;
    const raw = along(measured, ns, target);
    lines[part] = { vals, ns, measured, target, raw, pos: part === 'Length' ? clamp(raw, lo, hi) : raw };
  }
  const scores = Object.entries(lines).filter(([p]) => id !== 'baby' || p === 'Chest');
  // Length alone cannot establish whether a garment goes round the body.
  const girths = Object.entries(lines).filter(([p]) => p !== 'Length');
  if (!scores.length || !girths.length) return null;
  // A suggested size needs every surviving girth measurement. With no
  // measurement at the largest size the limit cannot be judged: show all sizes.
  const candidates = numbers.filter((n, i) => girths.every(([,line]) => Number.isFinite(line.vals[i])));
  if (!candidates.length || candidates[candidates.length - 1] !== hi) return null;
  const raw = mean(scores.map(([, line]) => line.pos)) + me.feel;
  const rounded = Math.round(raw);
  let chosen = candidates.reduce((best, n) => Math.abs(n - rounded) <= Math.abs(best - rounded) ? n : best);
  const needed = (n) => {
    const i = numbers.indexOf(n);
    return {
      chest: !!lines.Chest && lines.Chest.vals[i] < tape.chest + (id === 'baby' ? -20 : 12),
      hip: !!lines.Hip && lines.Hip.vals[i] < tape.hip + 8,
      waist: !!lines.Waist && 1.3 * lines.Waist.vals[i] < tape.waist,
    };
  };
  for (const n of candidates) {
    if (n < chosen) continue;
    chosen = n;
    const { chest, hip, waist } = needed(chosen);
    if (!(chest || hip || waist)) break;
  }
  const largest = needed(hi);
  let note = largest.chest || largest.hip ? 'small' : largest.waist ? 'stretch' : null;
  const room = lines.Chest || lines.Hip;
  if (!note && room) {
    const wish = along(room.ns, room.measured, room.raw + me.feel);
    if (room.vals[0] - wish > 8) note = 'large';
  }
  let between = null;
  for (let i = 0; i < numbers.length - 1; i++) {
    const a = numbers[i], b = numbers[i + 1];
    if (b === a + 1 && Math.abs(raw - (a + b) / 2) <= 0.15 + 1e-10) between = [String(a), String(b)];
  }
  if (!between?.includes(String(chosen))) between = null; // moved up for room: the pair no longer says anything
  const rows = Object.fromEntries(numbers.map((n, i) => [String(n), Object.entries(lines).filter(([,line]) => Number.isFinite(line.vals[i])).map(([part, line]) => ({
    part, cm: line.vals[i],
    // by: cm more (+) or less (-) than the designed room; the line spans SPAN cm to either side. In cm, not in sizes: a size adds only 1.5 to 2 cm of length.
    by: line.vals[i] - line.target,
    at: clamp(0.5 + (line.vals[i] - line.target) / (2 * SPAN[part === 'Length' ? 'length' : 'around']), 0, 1)
  }))]));
  return { size: String(chosen), between, note, rows };
}
