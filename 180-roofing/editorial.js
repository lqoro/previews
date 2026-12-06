ScrollCraft.mount(document.body);
const calendar = document.querySelector('.calendar');
const leaf = calendar.querySelector('.sunday');
const buttons = [...document.querySelectorAll('.daybuttons button')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const actions = document.querySelector('.actions');
const footer = document.querySelector('footer');
const floating = document.querySelector('.float');
let selected = null;
let frame = 0;

function paintCalendar(progress) {
  const monday = progress >= .7;
  calendar.style.setProperty('--turn', progress.toFixed(3));
  leaf.classList.toggle('turned', monday);
  calendar.querySelector('.monday .date').hidden = !monday;
  leaf.querySelector('.date').hidden = monday;
  buttons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === Number(monday))));
}

function render() {
  frame = 0;
  const story = document.querySelector('.feature');
  const travel = Math.max(1, story.offsetHeight - innerHeight);
  const progress = Math.max(0, Math.min(1, -story.getBoundingClientRect().top / travel));
  paintCalendar(selected ?? (reduced.matches ? 0 : progress));
  floating.hidden = actions.getBoundingClientRect().bottom > 0 || footer.getBoundingClientRect().top < innerHeight - 40;
}

buttons.forEach((button, index) => button.addEventListener('click', () => {
  selected = index;
  paintCalendar(selected);
}));
function schedule() {
  if (!frame) frame = requestAnimationFrame(render);
}
addEventListener('scroll', schedule, {passive:true});
addEventListener('resize', schedule);
reduced.addEventListener('change', schedule);
render();
if (!reduced.matches) {
  const observer = new IntersectionObserver(entries => {
    entries.filter(entry => entry.isIntersecting).forEach(entry => {
      entry.target.classList.add('enter');
      observer.unobserve(entry.target);
    });
  });
  document.querySelectorAll('.feature h2,.feature blockquote,.book,.index h2,.items,.questions dt,.close h2').forEach(el => observer.observe(el));
}
