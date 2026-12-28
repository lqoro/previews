// The finder has one local record. Nothing here reads or writes the bag.
const KEY = 'lqc-fit', FIELDS = ['v', 'cut', 'cm', 'kg', 'chest', 'stomach', 'hips', 'feel', 'units'];
const between = (n, lo, hi) => typeof n === 'number' && Number.isFinite(n) && n >= lo && n <= hi;
const choice = (n) => n === -1 || n === 0 || n === 1;
function checked(me) {
  try {
    if (!me || typeof me !== 'object' || Array.isArray(me) || Object.keys(me).length !== FIELDS.length || !FIELDS.every((k) => Object.hasOwn(me, k))) return null;
    const { v, cut, cm, kg, chest, stomach, hips, feel, units } = me;
    if (v !== 1 || !['women', 'men'].includes(cut) || !between(cm, 142, 203) || !between(kg, 38, 160)
        || ![chest, stomach, hips, feel].every(choice) || !['in', 'cm'].includes(units)) return null;
    return { v, cut, cm, kg, chest, stomach, hips, feel, units };
  } catch { return null; }
}
let held = null, blocked = false; // if a write fails, stale storage must not override this page's answer
export function load() {
  if (blocked) return checked(held);
  let raw;
  try { raw = localStorage.getItem(KEY); } catch { blocked = true; return checked(held); }
  try { held = checked(JSON.parse(raw)); } catch { held = null; }
  return checked(held);
}
export function save(me) {
  held = checked(me);
  if (!held) { forget(); return; }
  try { localStorage.setItem(KEY, JSON.stringify(held)); blocked = false; } catch { blocked = true; }
}
export function forget() {
  held = null;
  try { localStorage.removeItem(KEY); blocked = false; } catch { blocked = true; }
}
