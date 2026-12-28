// A single gate for a piece and a suggestion in the bag. A size, never a profile,
// is handed to the existing shop callbacks.
import { finder } from './finder.js';
import { suggest } from './size.js';
import { load, save, forget } from './memory.js';
import { fit } from './fit.js';
import { SIZES } from './sizes.js';

const css = document.createElement('link');
css.rel = 'stylesheet'; css.href = new URL('finder.css', import.meta.url).href;
document.head.append(css);

const probe = { v: 1, cut: 'men', cm: 170, kg: 70, chest: 0, stomach: 0, hips: 0, feel: 0, units: 'in' };
const offers = new Map(), taken = new Map(); // sizes taken on this page: in the bag's offers, on the product pages
function gate({ el, id, piece, sizes, onPick, onForget }) {
  // With no usable chart, never require the finder as a condition of a sale.
  const guided = suggest(id, probe, piece, sizes) !== null;
  const recommendation = () => guided ? suggest(id, load(), piece, sizes) : null;
  const panel = guided ? finder({ el, id, piece, sizes, load, save, forget, suggest,
    onPick: (size) => { offers.clear(); taken.clear(); onPick(size); },
    onForget: () => { offers.clear(); taken.clear(); onForget(); } }) : null;
  const open = () => panel?.open();
  const fromButton = (e) => { e.currentTarget.focus({ preventScroll: true }); open(); };
  const choose = el('button.fit-choose', { type: 'button', 'aria-haspopup': 'dialog', onclick: fromButton }, 'Find my size');
  const edit = el('button.fit-edit.link', { type: 'button', 'aria-haspopup': 'dialog', onclick: fromButton }, 'Edit fit');
  const dye = (color, ink, label) => {
    panel?.dye(color, ink, label);
    if (color && ink) {
      choose.style.setProperty('--dye', color); choose.style.setProperty('--on', ink);
      choose.classList.add('dyed');
    }
  };
  return { guided, recommendation, choose, edit, open, dye, sheet: panel?.sheet ?? null };
}

/** Product: the radios never carry a hidden checked value. The gate and the row share their place. */
export function joinSize({ el, id, piece, sizes, radios, kept, bagSize, onChange }) {
  const inputs = [...radios.querySelectorAll('input[type=radio]')];
  const g = gate({ el, id, piece, sizes,
    onPick(size) { if (slot.closest('main')) { taken.set(id, size); render(size); onChange(); focus(); } },
    onForget() { if (slot.closest('main')) { render(); onChange(); focus(); } } });
  function render(preferred) {
    const rec = g.recommendation(), hidden = g.guided && !rec;
    g.choose.hidden = !hidden; g.edit.hidden = !g.guided || hidden;
    radios.hidden = radios.inert = hidden;
    const pick = hidden ? null : sizes.includes(preferred) ? preferred : rec?.size;
    for (const input of inputs) input.checked = input.value === pick;
  }
  const focus = () => (g.choose.hidden ? inputs.find((n) => n.checked) ?? inputs[0] : g.choose)?.focus({ preventScroll: true });
  // The checkout return only wins over the suggested size when numbers still exist.
  render(bagSize ?? kept ?? taken.get(id));
  radios.addEventListener('change', (e) => { taken.set(id, e.target.value); });
  const slot = el('div.fit-slot', {}, g.choose, radios);
  return { slot, edit: g.edit, sheet: g.sheet, dye: g.dye,
    chosen() {
      if (g.guided && !g.recommendation()) { render(); return null; }
      return radios.hidden ? null : inputs.find((n) => n.checked)?.value ?? null;
    },
    open() { if (g.guided) { g.open(); return true; } focus(); return false; } };
}

/** Keep size help available on both pages, even when some chart measurements are absent. */
export function sizeHelp(el, id, piece, sizes) {
  const chart = Object.fromEntries(Object.entries(piece.chart ?? {}).filter(([, values]) =>
    sizes.every((size) => typeof values?.[SIZES[size]] === 'number' && Number.isFinite(values[SIZES[size]]) && values[SIZES[size]] > 0)));
  let help;
  if (Object.keys(chart).length) {
    help = fit({ ...piece, chart }, el, id);
    // fit() was written for one product; a bag can have several independently named dialogs.
    help.sheet.querySelector('h2').id = `fit-help-${id}`;
    help.sheet.setAttribute('aria-labelledby', `fit-help-${id}`);
  } else {
    const sheet = el('dialog.fit', { 'aria-labelledby': `fit-help-${id}` });
    sheet.append(el('div', {}, el('div.fit-top', {}, el('h2', { id: `fit-help-${id}` }, 'Size help'),
      el('button.link', { type: 'button', onclick: () => sheet.close() }, 'Close')),
      el('p', {}, 'No measurements are available for this piece. All available sizes are shown.')));
    sheet.onclick = (e) => { if (e.target === sheet) sheet.close(); };
    help = { sheet, button: el('button.help', { type: 'button', 'aria-haspopup': 'dialog', onclick: () => sheet.showModal() }, 'Size help') };
  }
  help.button.onclick = () => { help.button.focus({ preventScroll: true }); help.sheet.showModal(); };
  return help;
}

/** An offer's numbers still mean Add. Taking a size from the finder selects it on the bag page, not in the bag. */
export function joinOffer({ el, id, piece, sizes, name, key, dye, ink, onAdd, onReady, sheets }) {
  const g = gate({ el, id, piece, sizes,
    onPick(size) { if (wrapper.closest('main')) { offers.set(key, size); onReady(size); } },
    onForget() { if (wrapper.closest('main')) onReady(null); } });
  if (dye || name) g.dye(dye, ink, name);
  const help = sizeHelp(el, id, piece, sizes);
  help.button.classList.add('fit-help');
  g.choose.setAttribute('aria-label', `Find my size for ${name}`);
  g.edit.setAttribute('aria-label', `Edit my size for ${name}`);
  help.button.setAttribute('aria-label', `Size help for ${name}`);
  g.choose.setAttribute('data-key', `${key}-fit`);
  const options = el('div.fit-options');
  function render() {
    const rec = g.recommendation(), hidden = g.guided && !rec;
    const selected = rec && (offers.get(key) ?? rec.size);
    g.choose.hidden = !hidden; g.edit.hidden = !g.guided || hidden;
    options.hidden = options.inert = hidden;
    options.replaceChildren(el('span.quiet', {}, 'Tap a size to add'), ...sizes.map((size) => {
      const button = el('button', { type: 'button', 'data-key': `${key}-fit-size-${size}`,
        'aria-label': `Add ${name}, size ${size} (${SIZES[size]})${selected === size ? ', selected' : ''}`,
        onclick: () => { if (g.guided && !g.recommendation()) { render(); g.choose.focus({ preventScroll: true }); g.open(); return; } onAdd(size); } }, size);
      if (selected === size) button.classList.add('fit-suggested');
      return button;
    }));
  }
  render();
  const wrapper = el('div.adds.fit-suggestions', { role: 'group', 'aria-label': `Add ${name}` },
    g.choose, options, g.edit, help.button);
  const own = [g.sheet, help.sheet].filter(Boolean);
  if (sheets) sheets.push(...own); else wrapper.append(...own); // sheets: the page places them outside its list, whose styles for buttons and rows would reach into them
  return wrapper;
}
