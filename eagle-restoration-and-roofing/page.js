document.documentElement.classList.add('js');
const call=document.querySelector('.float'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const hideOver=[...document.querySelectorAll('.points,.faq,.close')];
function upd(){const past=document.querySelector('.sub .actions').getBoundingClientRect().bottom<=0;call.hidden=!past||hideOver.some(e=>{const r=e.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0})}
addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);upd();
const room=document.querySelector('.room');function par(){if(reduced.matches)return;const y=Math.min(scrollY,600);room.style.transform='translateY('+(-y*.12)+'px)'}addEventListener('scroll',par,{passive:true});
document.querySelectorAll('.points h2,.faq dl>div').forEach(e=>e.classList.add('rv'));
const els=[...document.querySelectorAll('.rv,.points ul')];
if(reduced.matches||!('IntersectionObserver' in window)){els.forEach(e=>e.classList.add('arrived'))}else{const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('arrived');o.unobserve(e.target)}}),{threshold:.25});els.forEach(e=>o.observe(e))}
