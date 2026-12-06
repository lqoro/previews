ScrollCraft.mount(document.body);
const hero = document.querySelector('.hero');
const scene = document.querySelector('.sweep');
const stage = scene.querySelector('[data-sc-stage]');
const slider = document.querySelector('#scrub');
const brush = document.querySelector('#brush');
const dust = document.querySelector('#unclean');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
function positionBrush(percent) {
  const x = 48 + 5.9 * percent;
  brush.setAttribute('transform', 'translate(' + x + ' 140)');
  dust.setAttribute('x', x);
  slider.value = percent;
}
function followScroll() {
  const y = window.scrollY;
  if (!reduced.matches) {
    const distance = Math.max(1, scene.offsetHeight - stage.offsetHeight);
    const progress = Math.max(0, Math.min(1, -scene.getBoundingClientRect().top / distance));
    positionBrush(Math.round(progress * 100));
    hero.style.setProperty('--pipe-shift', Math.min(32, y * .085) + 'px');
    hero.style.setProperty('--paper-shift', -Math.min(14, y * .035) + 'px');
    hero.style.setProperty('--shadow-shift', Math.min(22, y * .055) + 'px');
  }
  document.querySelector('.float').hidden = hero.getBoundingClientRect().bottom > 90 || document.querySelector('.close').getBoundingClientRect().top < innerHeight - 150;
}
let pending = false;
addEventListener('scroll', () => {
  if (pending) return;
  pending = true;
  requestAnimationFrame(() => { followScroll(); pending = false; });
}, { passive: true });
slider.addEventListener('input', () => positionBrush(Number(slider.value)));
const choices = [...document.querySelectorAll('.buttons button')];
const answers = [...document.querySelectorAll('.answer > div')];
function pick(key) {
  choices.forEach(button => button.setAttribute('aria-pressed', button.dataset.k === key));
  answers.forEach(answer => answer.hidden = answer.dataset.k !== key);
}
choices.forEach(button => button.addEventListener('click', () => pick(button.dataset.k)));
pick('ac');
positionBrush(reduced.matches ? 100 : 0);
followScroll();
if (!reduced.matches) {
  const enters = new IntersectionObserver(entries => {
    for (const item of entries) {
      if (item.isIntersecting) {
        item.target.classList.add('entrance');
        enters.unobserve(item.target);
      }
    }
  }, { threshold: .12 });
  document.querySelectorAll('.lead > *, .workbench h2, .mores h2, .quotelist figure, .picker-section h2, .faq dl > div').forEach(el => enters.observe(el));
}
