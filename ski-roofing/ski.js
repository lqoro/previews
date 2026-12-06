(function(){
  var doc=document.documentElement;
  doc.classList.add('js');
  var reduced=matchMedia('(prefers-reduced-motion: reduce)');
  if(window.ScrollCraft) window.ScrollCraft.mount(document);
  var act=document.querySelector('.course-act');
  var roof=act.querySelector('.roof');
  var courses=[].slice.call(roof.querySelectorAll('.courses > .course'));
  var steps=[].slice.call(act.querySelectorAll('.cue'));
  var hero=document.querySelector('.hero');
  var close=document.querySelector('.close');
  var floatBtn=document.querySelector('.float');
  function clamp(v){return Math.max(0,Math.min(1,v));}
  function setRoof(p){
    var n=courses.length, span=.74, start=.03;
    courses.forEach(function(c,i){
      var q=clamp(((p-start)/span)*n-i);
      c.style.setProperty('--q',q.toFixed(3));
    });
    roof.style.setProperty('--ridge',clamp((p-.74)/.1).toFixed(3));
    roof.style.setProperty('--paper',clamp((p-.64)/.2).toFixed(3));
    var s=p<.33?0:(p<.66?1:2);
    steps.forEach(function(li,i){li.classList.toggle('on',i===s);});
  }
  function update(){
    var r=act.getBoundingClientRect();
    var dist=Math.max(1,act.offsetHeight-innerHeight);
    var p=reduced.matches?1:clamp(-r.top/dist);
    setRoof(p);
    var heroGone=hero.getBoundingClientRect().bottom<90;
    var closeIn=close.getBoundingClientRect().top<innerHeight-80;
    floatBtn.hidden=!heroGone||closeIn;
  }
  window.addEventListener('scroll',update,{passive:true});
  window.addEventListener('resize',update);
  reduced.addEventListener&&reduced.addEventListener('change',update);
  update();
  if(!reduced.matches&&'IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.remove('waiting');io.unobserve(e.target);}});},{rootMargin:'0px 0px -6% 0px'});
    [].forEach.call(document.querySelectorAll('.rv'),function(el){
      if(el.getBoundingClientRect().top>innerHeight){el.classList.add('waiting');io.observe(el);}
    });
  }
})();
