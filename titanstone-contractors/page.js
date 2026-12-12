const hero = document.querySelector('.hero');
const roof = document.querySelector('.roof');
const gutter = document.querySelector('.gutter');
const call = document.querySelector('.float');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
function updateEdge() {
  const progress = Math.max(0, Math.min(1, -hero.getBoundingClientRect().top / (hero.offsetHeight * 0.7)));
  roof.style.transform = reduced.matches ? '' : 'translateY(' + (progress * 10) + 'px)';
  gutter.style.transform = reduced.matches ? '' : 'translate(' + (progress * 9) + 'px,' + (-progress * 26) + 'px)';
  const n = document.querySelector('.notes').getBoundingClientRect();
  call.hidden = document.querySelector('.actions').getBoundingClientRect().bottom > 0 || (n.top < innerHeight && n.bottom > 0);
}
addEventListener('scroll', updateEdge, {passive:true});
addEventListener('resize', updateEdge);
reduced.addEventListener('change', updateEdge);
updateEdge();
if (!reduced.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('arrived');
      observer.unobserve(entry.target);
    }
  }, {threshold:0.18});
  document.querySelectorAll('.voices figure,.notes dl,.slot,.reviews h2').forEach(el=>observer.observe(el));
}
