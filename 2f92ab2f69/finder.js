// The finder owns only a temporary draft. The caller receives a size, not the measurements.
import { body, RANGE } from './size.js';
import { figure } from './figure.js';

const LB = 2.20462262185, IN = 2.54;
const within = (n, [a, b]) => Number.isFinite(n) && n >= a - .00001 && n <= b + .00001;
const clamp = (n, [a, b]) => Math.min(b, Math.max(a, n));
const round = (n, d = 0) => Number(n.toFixed(d));
const words = ['Size', 'Shape', 'Fit'];
const noteWords = {
  small: (sizes) => `Size ${sizes.at(-1)} is our largest and may still sit tight.`,
  stretch: () => 'The waistband stretches a good way here. Compare the waist in Size help first.',
  large: (sizes) => `Size ${sizes[0]} is our smallest and may still sit loose.`,
};
// How a measured part compares with the designed room, in cm. Up to NEAR is within what garments vary by; more than FAR is a lot.
const NEAR = { length: 2, around: 4 }, FAR = { length: 5, around: 10 };
const compared = (part, by) => {
  const kind = part === 'Length' ? 'length' : 'around', word = kind === 'length' ? (by < 0 ? 'shorter' : 'longer') : (by < 0 ? 'closer' : 'roomier');
  return Math.abs(by) <= NEAR[kind] ? 'As designed' : Math.abs(by) <= FAR[kind] ? 'A little ' + word : 'Much ' + word;
};
let serial = 0;
function make(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (typeof v === 'function') n.addEventListener(k, v);
    else if (k === 'class') n.className = v;
    else n.setAttribute(k, String(v));
  }
  n.append(...kids.filter((x) => x != null));
  return n;
}
const button = (label, fn, cls = '') => make('button', { type: 'button', class: cls, click: fn }, label);
const heading = (label) => make('h3', { tabindex: '-1', class: 'finder-step-title' }, label);

export function finder({ el, id, piece, sizes, load, save, forget, suggest, onPick, onForget }) {
  const uid = 'finder-title-' + (++serial);
  const title = make('h2', { id: uid }, 'Find my size');
  const close = button('Close', () => dismiss(), 'finder-close');
  const pane = make('div', { class: 'finder-stage' });
  const foot = make('div', { class: 'finder-footer' });
  const progress = make('ol', { class: 'finder-progress', 'aria-label': 'Progress' });
  const sheet = make('dialog', { class: 'finder', 'aria-labelledby': uid }, make('div', { class: 'finder-top' }, title, close), progress, pane, foot);
  let draft = null, step = 0, compare = null, busy = false, opener = null, edits = [], drawing = null, estimate = null, error = null, valid = true, spoken = null, announceTimer = null, previousEstimate = null, touched = new Set(), confirmed = false, pieceLabel = piece.name || 'This piece'; // 'cm' and 'kg' once the visitor set or confirmed them; until both are in, no size is shown
  const fresh = () => ({ v: 1, cut: id === 'baby' ? 'women' : 'men', cm: 170, kg: 70, chest: 0, stomach: 0, hips: 0, feel: 0, units: 'in' });
  const result = () => draft && suggest(id, draft, piece, sizes);
  function dye(color, ink, label) {
    if (label) pieceLabel = label;
    if (color && ink) { sheet.style.setProperty('--dye', color); sheet.style.setProperty('--on', ink); sheet.classList.add('finder-dyed'); }
    else { sheet.style.removeProperty('--dye'); sheet.style.removeProperty('--on'); sheet.classList.remove('finder-dyed'); }
  }
  function open() {
    if (sheet.open || busy) return;
    opener = document.activeElement;
    const saved = load();
    draft = saved ? { ...saved } : fresh();
    step = saved ? 3 : 0; touched = new Set(saved ? ['cm', 'kg'] : []); confirmed = false; compare = null;
    render(false);
    // Start in the translated position, then commit it before releasing the transition.
    // The backdrop is a separate top-layer pseudo-element; commit its opacity too.
    sheet.classList.add('finder-opening');
    sheet.showModal();
    if (typeof getComputedStyle === 'function') {
      getComputedStyle(sheet).transform;
      getComputedStyle(sheet, '::backdrop').opacity;
    }
    sheet.classList.remove('finder-opening');
    focusStep();
  }
  function scrub() {
    clearTimeout(announceTimer); announceTimer = null; previousEstimate = null; spoken = null;
    draft = null; compare = null; edits = []; drawing = estimate = error = null; confirmed = false;
    pane.replaceChildren(); foot.replaceChildren(); progress.replaceChildren();
  }
  function dismiss() {
    if (!sheet.open || busy) return;
    complete(() => {});
  }
  // A second tap still hits the modal rather than the newly revealed size or Add button.
  function complete(callback) {
    if (busy) return;
    busy = true; sheet.classList.add('finder-closing');
    pane.inert = true; foot.inert = true;
    close.disabled = true;
    // Keep the dialog modal during the close (even with reduced motion) so
    // a second tap cannot activate a control on the shop page underneath.
    clearTimeout(announceTimer); announceTimer = null;
    setTimeout(() => {
      if (sheet.open) sheet.close();
      scrub(); pane.inert = false; foot.inert = false;
      busy = false; close.disabled = false; sheet.classList.remove('finder-closing');
      if (opener?.isConnected) opener.focus({ preventScroll: true });
      if (sheet.isConnected) callback();
    }, 300);
  }
  sheet.addEventListener('cancel', (e) => { e.preventDefault(); dismiss(); });
  sheet.addEventListener('click', (e) => { if (e.target === sheet) dismiss(); });
  sheet.addEventListener('close', () => { if (!sheet.open && !busy) scrub(); });
  // The shop can replace a whole page during navigation; never retain numbers in the old modal.
  function focusStep() { pane.querySelector('.finder-step-title')?.focus({ preventScroll: true }); pane.scrollTop = 0; sheet.scrollTop = 0; }
  function move(n) {
    if (step === 0 && touched.size < 2 && check()) {
      if (!confirmed) { confirmed = true; error.textContent = 'Set your height and weight, or tap Next again if these are right.'; error.scrollIntoView?.({ block: 'nearest' }); return; }
      touched = new Set(['cm', 'kg']);
    }
    if (step === 0 && !check()) { confirmed = false; error.textContent = edits.map((e) => e.message()).filter(Boolean).join(' ') || 'Enter height and weight within the ranges shown.'; error.focus(); return; }
    step = n; compare = null; render(true);
  }
  function forgetNow() { if (busy) return; forget(); complete(() => onForget()); }
  function check() { return valid && edits.every((e) => e.read()); }
  function live() {
    if (!drawing || !estimate) return;
    const good = valid && within(draft.cm, RANGE.cm) && within(draft.kg, RANGE.kg);
    drawing.draw(good ? body(draft) : null, draft);
    const r = good && result();
    const asking = touched.size < 2; estimate.classList.toggle('finder-asking', asking);
    estimate.textContent = asking ? 'Set your height and weight' : r ? 'Size ' + r.size : '—';
    const next = asking ? '' : r ? String(r.size) : ''; // '': no size now, so the next one is announced
    if (previousEstimate !== next) {
      clearTimeout(announceTimer);
      if (previousEstimate !== null && next && spoken) announceTimer = setTimeout(() => { if (spoken) spoken.textContent = 'Estimated size ' + next; }, 450);
      previousEstimate = next;
    }
  }
  function group(label, values, key, change) {
    const set = make('fieldset', { class: 'finder-choice' }, make('legend', {}, label));
    const row = make('div', { class: 'finder-choices' });
    const buttons = values.map(([name, value]) => {
      const b = button(name, () => {
        draft[key] = value; confirmed = false;
        buttons.forEach((e, i) => e.setAttribute('aria-pressed', String(values[i][1] === value)));
        change?.();
      });
      b.setAttribute('aria-pressed', String(draft[key] === value));
      return b;
    });
    row.append(...buttons); set.append(row); return set;
  }
  function inputNumber(label, min, max, precision, changed, enter, initial) {
    const input = make('input', { type: 'number', inputmode: precision ? 'decimal' : 'numeric', min, max, step: precision ? '0.1' : '1', autocomplete: 'off', 'aria-label': label });
    // Use the live value property only; no attribute or hidden field receives a visitor's number.
    input.value = String(initial);
    input.addEventListener('input', changed);
    input.addEventListener('change', enter);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); enter(); } });
    return input;
  }
  function dimension(key) {
    const metric = draft.units === 'cm', height = key === 'cm', both = height && !metric;
    const bounds = RANGE[key], factor = metric ? 1 : height ? 1 / IN : LB;
    // At either edge, the outermost integer display stands for the supported metric boundary.
    const low = Math.round(bounds[0] * factor), high = Math.round(bounds[1] * factor);
    const unit = metric ? (height ? 'cm' : 'kg') : (height ? 'in' : 'lb');
    const measure = height ? 'Height' : 'Weight';
    const shown = () => clamp(Math.round(draft[key] * factor), [low, high]);
    const noteId = uid + '-' + key + '-range', errorId = uid + '-error';
    const row = make('div', { class: 'finder-dimension', role: 'group', 'aria-label': measure });
    const minus = button('−', () => set(shown() - 1), 'finder-nudge');
    const plus = button('+', () => set(shown() + 1), 'finder-nudge');
    minus.setAttribute('aria-label', 'Decrease ' + measure.toLowerCase());
    plus.setAttribute('aria-label', 'Increase ' + measure.toLowerCase());
    const slider = make('input', { class: 'finder-range', type: 'range', min: low, max: high, step: 1, 'aria-label': measure + ' in ' + (metric ? height ? 'centimetres' : 'kilograms' : height ? 'inches' : 'pounds') });
    const fields = make('div', { class: 'finder-numbers' });
    const readout = make('span', { class: 'finder-range-note', id: noteId });
    slider.setAttribute('aria-describedby', noteId);
    let inputs = [], good = true, fieldError = '';
    const sync = (fromText = false) => {
      const n = shown();
      slider.value = String(n);
      if (!fromText) { if (both) { inputs[0].value = String(Math.floor(n / 12)); inputs[1].value = String(n % 12); } else inputs[0].value = String(n); }
      inputs.forEach((e) => { e.removeAttribute('aria-invalid'); e.setAttribute('aria-describedby', noteId); });
      minus.disabled = n <= low; plus.disabled = n >= high;
      readout.textContent = both ? Math.floor(low / 12) + ' ft ' + low % 12 + ' in – ' + Math.floor(high / 12) + ' ft ' + high % 12 + ' in' : low + '–' + high + ' ' + unit;
    };
    function set(n, fromText = false) {
      touched.add(key); confirmed = false;
      if (!Number.isFinite(n)) return;
      n = clamp(Math.round(n), [low, high]);
      draft[key] = round(n === low ? bounds[0] : n === high ? bounds[1] : clamp(n / factor, bounds), 4); good = true; fieldError = '';
      sync(fromText); valid = edits.every((e) => e.good()); if (valid && error) error.textContent = '';
      live();
    }
    function read(update = true) {
      const values = inputs.map((e) => e.value.trim() === '' ? NaN : Number(e.value));
      const n = both ? values[0] * 12 + values[1] : values[0];
      let bad = [false, false];
      fieldError = '';
      if (both) {
        const fLo = Math.floor(low / 12), fHi = Math.floor(high / 12);
        if (!Number.isInteger(values[0]) || !within(values[0], [fLo, fHi])) { bad[0] = true; fieldError = `Enter feet from ${fLo} to ${fHi}.`; }
        if (!Number.isInteger(values[1]) || values[1] < 0 || values[1] > 11) { bad[1] = true; fieldError = fieldError ? `Enter feet from ${fLo} to ${fHi} and inches from 0 to 11.` : 'Enter inches from 0 to 11.'; }
        if (!bad[0] && !bad[1] && !within(n, [low, high])) { bad = [true, true]; fieldError = `Enter height from ${fLo} ft ${low % 12} in to ${fHi} ft ${high % 12} in.`; }
        good = !bad[0] && !bad[1];
      } else {
        good = Number.isInteger(values[0]) && within(values[0], [low, high]);
        if (!good) { bad[0] = true; fieldError = `Enter ${measure.toLowerCase()} from ${low} to ${high} ${unit}.`; }
      }
      inputs.forEach((e, i) => {
        if (bad[i]) { e.setAttribute('aria-invalid', 'true'); e.setAttribute('aria-describedby', `${noteId} ${errorId}`); }
        else { e.removeAttribute('aria-invalid'); e.setAttribute('aria-describedby', noteId); }
      });
      valid = good && edits.every((e) => e.good());
      if (good && update) set(n, true);
      else { if (update) confirmed = false; live(); }
      return good;
    }
    const addInput = (name, lo, hi, start) => {
      const n = inputNumber(name, lo, hi, false, () => read(), () => read(), start);
      n.setAttribute('aria-describedby', noteId);
      inputs.push(n);
      fields.append(make('label', {}, make('span', {}, name), n));
    };
    const n = shown();
    if (both) { addInput('Feet', Math.floor(low / 12), Math.floor(high / 12), Math.floor(n / 12)); addInput('Inches', 0, 11, n % 12); }
    else addInput(measure + ' (' + unit + ')', low, high, n);
    slider.addEventListener('input', () => set(Number(slider.value)));
    sync();
    row.append(make('div', { class: 'finder-measure-top' }, make('h4', {}, measure), readout), make('div', { class: 'finder-measure-controls' }, minus, slider, plus), fields);
    edits.push({ read: () => read(false), good: () => good, message: () => fieldError });
    return row;
  }
  function actions(...buttons) { foot.append(...buttons); }
  function nextButton(label, fn) { return button(label, fn, 'finder-primary'); }
  /** The figure and the size beside it, on every step in the same place; live() keeps both current. */
  function study() {
    drawing = figure(); estimate = make('p', { class: 'finder-estimate-value' });
    return make('div', { class: 'finder-study' }, drawing.node, make('div', { class: 'finder-estimate' }, make('p', { class: 'quiet' }, 'Estimated size'), estimate, make('p', { class: 'finder-piece' }, pieceLabel)));
  }
  function renderSize() {
    const toggle = button(draft.units === 'in' ? 'cm / kg' : 'ft / in / lb', () => {
      if (!check()) { error.textContent = edits.map((e) => e.message()).filter(Boolean).join(' ') || 'Enter height and weight within the ranges shown.'; error.focus(); return; }
      draft.units = draft.units === 'in' ? 'cm' : 'in'; render(false);
      pane.querySelector('.finder-units')?.focus({ preventScroll: true });
    }, 'finder-units');
    error = make('p', { id: uid + '-error', class: 'finder-error', role: 'status', tabindex: '-1' });
    pane.append(make('div', { class: 'finder-line' }, heading('Size'), toggle), study(),
      group('Cut', [['Womenswear', 'women'], ['Menswear', 'men']], 'cut', live),
      make('p', { class: 'finder-micro quiet' }, 'Only sets how we estimate. Every piece is for everyone.'),
      dimension('cm'), dimension('kg'), error, make('p', { class: 'finder-privacy quiet' }, 'Kept only on this device.'));
    live(); actions(nextButton('Next', () => move(1)));
  }
  function renderShape() {
    const isWomen = draft.cut === 'women';
    pane.append(heading('Shape'), make('p', { class: 'finder-intro quiet' }, 'Compared with others of your height and weight, do you usually need less or more room here?'), study(),
      group(isWomen ? 'Bust' : 'Chest', [['Less room', -1], ['As estimated', 0], ['More room', 1]], 'chest', live),
      group('Stomach', [['Less room', -1], ['As estimated', 0], ['More room', 1]], 'stomach', live),
      group('Hips', [['Less room', -1], ['As estimated', 0], ['More room', 1]], 'hips', live));
    live(); actions(button('Back', () => move(0), 'finder-back'), nextButton('Next', () => move(2)));
  }
  function renderFit() {
    pane.append(heading('Fit'), make('p', { class: 'finder-intro quiet' }, 'How do you want this piece to sit?'), study(),
      group('Fit preference', [['Close', -1], ['As designed', 0], ['Relaxed', 1]], 'feel', live),
      make('dl', { class: 'finder-fit-words' }, make('dt', {}, 'Close'), make('dd', {}, 'About one size down.'), make('dt', {}, 'As designed'), make('dd', {}, 'The room it was drawn with.'), make('dt', {}, 'Relaxed'), make('dd', {}, 'About one size up.')));
    live(); actions(button('Back', () => move(1), 'finder-back'), nextButton('Compare sizes', () => move(3)));
  }
  function renderResult() {
    const r = result();
    pane.append(heading(r ? 'We suggest' : 'Your size'));
    drawing = figure(); if (r) drawing.draw(body(draft), draft);
    if (!r) {
      pane.append(make('p', {}, 'No size estimate is available for this piece. Choose a size from the measurements.'));
      compare = compare || sizes[0];
    } else {
      pane.append(make('div', { class: 'finder-study' }, drawing.node, make('div', { class: 'finder-estimate' }, make('p', { class: 'finder-answer-number' }, 'Size ' + r.size), make('p', { class: 'finder-piece' }, pieceLabel), r.between ? make('p', { class: 'quiet' }, `Between ${r.between.join(' and ')}: ${r.between[0]} sits closer, ${r.between[1]} roomier`) : null)));
      if (r.note && noteWords[r.note]) pane.append(make('p', { class: 'finder-warning' }, noteWords[r.note](sizes)));
      compare = sizes.includes(compare) ? compare : r.size;
    }
    if (piece.small) pane.append(make('p', { class: 'finder-warning' }, 'Runs small.'));
    const strip = make('div', { class: 'finder-compare', role: 'group', 'aria-label': 'Compare garment sizes' });
    const details = make('div', { class: 'finder-details' });
    const pick = nextButton('Choose size ' + compare, () => {
      if (busy || !sizes.includes(compare)) return;
      save({ ...draft }); const size = compare; complete(() => onPick(size));
    });
    function showSize(size) {
      compare = size;
      for (const [i, e] of [...strip.children].entries()) e.setAttribute('aria-pressed', String(sizes[i] === size));
      details.replaceChildren(make('h4', {}, r && size !== r.size ? 'Viewing size ' + size : 'Size ' + size));
      const rows = r?.rows?.[size] || [];
      if (rows.length) {
        for (const row of rows) {
          if (![row.cm, row.at, row.by].every(Number.isFinite)) continue;
          const at = Math.min(1, Math.max(0, row.at));
          const long = row.part === 'Length', ends = long ? ['Short', 'Long'] : ['Snug', 'Roomy'];
          const track = make('div', { class: 'finder-meter', 'aria-hidden': 'true' }, make('span'));
          track.style.setProperty('--at', (at * 100) + '%');
          const measurement = draft.units === 'cm' ? round(row.cm, 1) + ' cm' : round(row.cm / IN, 1) + ' in';
          details.append(make('div', { class: 'finder-part' }, make('p', {}, row.part + ' · ' + measurement + (long ? '' : ' around'), make('small', {}, compared(row.part, row.by))), track, make('div', { class: 'finder-scale-key', 'aria-hidden': 'true' }, ...ends.map((e) => make('span', {}, e)))));
        }
        details.append(make('p', { class: 'finder-micro quiet' }, 'The mark in the middle is the room it is designed with. Numbers are the garment, not you.'));
      } else details.append(make('p', { class: 'quiet' }, 'No usable measurements for this size.'));
      pick.textContent = 'Choose size ' + size;
      if (spoken) spoken.textContent = 'Size ' + size + ' selected for comparison.';
    }
    for (const n of sizes) {
      const b = button(n, () => showSize(n));
      b.setAttribute('aria-label', 'Size ' + n + (n === r?.size ? ', suggested' : ''));
      if (n === r?.size) b.classList.add('finder-recommended');
      strip.append(b);
    }
    pane.append(strip, details, make('p', { class: 'finder-privacy quiet' }, `A guide, not a promise. Garments vary ${draft.units === 'cm' ? '1 to 3 cm' : '0.4 to 1.2 in'}.`));
    showSize(compare);
    actions(button('Edit', () => { step = 0; render(true); }, 'finder-back'), pick);
  }
  function render(focus) {
    pane.classList.remove('finder-step-in'); foot.classList.remove('finder-step-in');
    pane.replaceChildren(); foot.replaceChildren(); progress.replaceChildren();
    clearTimeout(announceTimer); announceTimer = null; previousEstimate = null;
    edits = []; valid = true; drawing = estimate = error = null;
    spoken = make('p', { class: 'unseen', role: 'status' });
    for (let i = 0; i < words.length; i++) {
      const item = make('li', {}, make('span', {}, words[i]));
      if (step > i) item.classList.add('finder-done');
      if (step === i) item.setAttribute('aria-current', 'step');
      progress.append(item);
    }
    if (step === 0) renderSize();
    else if (step === 1) renderShape();
    else if (step === 2) renderFit();
    else renderResult();
    if (load()) pane.append(button('Forget my numbers', forgetNow, 'finder-forget'));
    pane.append(spoken);
    if (focus) {
      // Only actual step changes fade; the first draw and the units toggle do not.
      // Flush the old animation before restarting it on the newly populated step.
      pane.getBoundingClientRect?.(); foot.getBoundingClientRect?.();
      pane.classList.add('finder-step-in'); foot.classList.add('finder-step-in');
      focusStep();
    }
  }
  return { sheet, open, dye };
}
