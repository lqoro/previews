const menu = document.querySelector('.menu');
const navigation = document.querySelector('#navigation');

function setMenu(open) {
  navigation.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
}

menu.hidden = false;
document.querySelector('header').classList.add('menu-ready');
menu.addEventListener('click', () => setMenu(!navigation.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!menu.contains(event.target) && !navigation.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});

const picker = document.querySelector('.trades');
const trades = picker.querySelectorAll('button');
const photos = document.querySelectorAll('.backdrop img');
const example = document.querySelector('.sample-hero');

function selectTrade(index) {
  trades.forEach((button, i) => {
    button.setAttribute('aria-pressed', String(i === index));
    photos[i].classList.toggle('active', i === index);
    photos[i].setAttribute('aria-hidden', String(i !== index));
  });
  example.querySelector('img').src = photos[index].src;
  example.querySelector('strong').textContent = trades[index].dataset.title;
}

trades.forEach((button, index) => {
  button.addEventListener('click', () => selectTrade(index));
});
picker.hidden = false;

document.querySelectorAll('.jobs a').forEach((link, index) => {
  link.href = '#example';
  link.addEventListener('click', () => {
    selectTrade(index);
    document.querySelector('#example').focus({preventScroll: true});
  });
});

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const entrances = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('enter');
      entrances.unobserve(entry.target);
    }
  });
  document.querySelectorAll('h2, .intro, li, dl > div, .split p, .foot-row, .jobs > div')
    .forEach(item => entrances.observe(item));
}
