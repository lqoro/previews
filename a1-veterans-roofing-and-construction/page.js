document.documentElement.classList.add('js');
const call=document.querySelector('.float'),reduced=matchMedia('(prefers-reduced-motion: reduce)'),zones=[...document.querySelectorAll('.nofloat')];
function upd(){const past=document.querySelector('.hero .actions').getBoundingClientRect().bottom<=0;call.hidden=!past||zones.some(e=>{const r=e.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0})}
addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);upd();
const els=[...document.querySelectorAll('.rv')];
if(reduced.matches||!('IntersectionObserver' in window)){els.forEach(e=>e.classList.add('arrived'))}else{const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('arrived');o.unobserve(e.target)}}),{threshold:.2});els.forEach(e=>o.observe(e))}
