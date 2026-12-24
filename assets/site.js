/* Dock mobile : visible seulement une fois le CTA du hero hors écran. */
(function(){
  var dock = document.querySelector('.dock');
  var heroCta = document.querySelector('.hero-actions');
  var contact = document.querySelector('#contact,.site-footer');
  var heroVisible = true, contactVisible = false;
  if (!dock || !heroCta || !('IntersectionObserver' in window)) return;
  var mq = matchMedia('(max-width:980px)');
  var observer = new IntersectionObserver(function(entries){
    if(entries[0].target===heroCta) heroVisible=entries[0].isIntersecting; else contactVisible=entries[0].isIntersecting;
    dock.classList.toggle('is-visible', mq.matches && !heroVisible && !contactVisible);
  }, {threshold: 0});
  function sync(){
    if (!mq.matches) {
      dock.classList.remove('is-visible');
      observer.disconnect();
      return;
    }
    observer.observe(heroCta); if(contact) observer.observe(contact);
  }
  mq.addEventListener('change', sync);
  sync();
})();

/* Menu Contacter, sans dépendance. */
(function(){
var btn=document.getElementById('cbtn');
var menu=document.getElementById('cmenu');
if(btn&&menu){
  var items=[].slice.call(menu.querySelectorAll('[role=menuitem]'));
  var open=function(on, keyboard, last){
    btn.setAttribute('aria-expanded',String(on));
    menu.hidden=!on;
    if(on&&keyboard)items[last?items.length-1:0].focus();
  };
  btn.addEventListener('click',function(e){
    e.stopPropagation();
    if(menu.hidden)open(true,e.detail===0);
    else open(false);
  });
  btn.addEventListener('keydown',function(e){
    if(e.key==='ArrowDown'||e.key==='ArrowUp'||e.key==='Enter'||e.key===' '){
      e.preventDefault();open(true,true,e.key==='ArrowUp');
    }else if(e.key==='Escape'&&!menu.hidden){
      e.preventDefault();open(false);
    }else if(e.key==='Tab'&&!menu.hidden){open(false);}
  });
  menu.addEventListener('keydown',function(e){
    var i=items.indexOf(document.activeElement);
    if(e.key==='Escape'){e.preventDefault();open(false);btn.focus()}
    else if(e.key==='ArrowDown'){e.preventDefault();items[(i+1)%items.length].focus()}
    else if(e.key==='ArrowUp'){e.preventDefault();items[(i-1+items.length)%items.length].focus()}
    else if(e.key==='Home'){e.preventDefault();items[0].focus()}
    else if(e.key==='End'){e.preventDefault();items[items.length-1].focus()}
    else if(e.key==='Tab'){open(false);}
  });
  document.addEventListener('click',function(e){
    if(!menu.hidden&&!menu.contains(e.target)&&e.target!==btn)open(false);
  });
}
})();
const detailButtons=[...document.querySelectorAll('[data-detail]')];
const detailPanels=[...document.querySelectorAll('.mobile-offer-panel')];
function showDetail(key){
  for(const b of detailButtons)b.setAttribute('aria-expanded',String(b.dataset.detail===key));
  for(const panel of detailPanels)panel.hidden=panel.id!=='detail-'+key;
}
for(const b of detailButtons)b.addEventListener('click',()=>{
  const open=b.getAttribute('aria-expanded')==='true';showDetail(open?'':b.dataset.detail);
  if(!open)document.getElementById('detail-'+b.dataset.detail).scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
});
for(const b of document.querySelectorAll('[data-close-detail]'))b.addEventListener('click',()=>{showDetail('');const trigger=detailButtons.find(el=>el.dataset.detail===b.dataset.closeDetail);trigger?.focus();trigger?.scrollIntoView({block:'nearest'})});
matchMedia('(max-width:767px)').addEventListener('change',()=>showDetail(''));
const items=[...document.querySelectorAll('.scene')];
const links=[...document.querySelectorAll('.rail a,#menu a:not([data-request])')];
const observer=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
    const active='#'+entry.target.id;
    for(const link of links){
      if(link.hash===active)link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
    document.body.dataset.scene=entry.target.id;
  }
},{rootMargin:'-25% 0px -45% 0px'});
items.forEach(section=>observer.observe(section));

// V6: progressive motion; content remains visible without JavaScript.
(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches) return;
  if ('IntersectionObserver' in window) {
    let initial = true;
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        reveal.unobserve(entry.target);
        // Animate only on arrival below the initial viewport, not on first paint.
        if (!initial && !motion.matches) entry.target.classList.add('mj-revealed');
      }
      initial = false;
    }, {threshold: 0});
    document.querySelectorAll('main > section:not(#accueil):not(#offres):not(#avis), #offres .wrap > h2, #offres .radarcard, #offres .card, #avis header, #avis .review-card, #creation .case-study').forEach(el => reveal.observe(el));
    motion.addEventListener('change', e => { if (e.matches) reveal.disconnect(); });
  }
  // Native details animation on modern browsers; lightweight fallback otherwise.
  if (CSS.supports('interpolate-size: allow-keywords') && CSS.supports('selector(details::details-content)') || !Element.prototype.animate) return;
  const running = new Map();
  document.querySelectorAll('main details > summary').forEach(summary => {
    const details = summary.parentElement;
    summary.addEventListener('click', e => {
      if (motion.matches) return;
      e.preventDefault();
      const prev = running.get(details);
      const opening = prev ? !prev.opening : !details.open;
      if (prev) { prev.animation?.cancel(); prev.fade.forEach(a => a.cancel()); }
      // Mesures avant toute écriture, pour ne pas forcer un reflow synchrone.
      const start = details.getBoundingClientRect().height;
      const closed = summary.getBoundingClientRect().height + details.offsetHeight - details.clientHeight;
      details.style.height = start + 'px';
      details.style.overflow = 'clip';
      details.open = true;
      const token = {};
      running.set(details,{animation:null,fade:[],opening,token});
      requestAnimationFrame(() => {
        if (running.get(details)?.token !== token) return;
        const end = opening ? details.scrollHeight + details.offsetHeight - details.clientHeight : closed;
        details.classList.add('mj-details-moving');
        const opts = {duration:240,easing:'ease-out'};
        const animation = details.animate([{height:start+'px'},{height:end+'px'}], opts);
        const fade = [...details.children].filter(el => el !== summary).map(el => el.animate([{opacity:opening?0:1},{opacity:opening?1:0}],opts));
        running.set(details,{animation,fade,opening,token});
        const finish = () => {
          if (running.get(details)?.animation !== animation) return;
          details.style.height = '';
          details.style.overflow = '';
          details.open = opening;
          details.classList.remove('mj-details-moving');
          running.delete(details);
        };
        animation.onfinish = finish;
        animation.oncancel = () => {
          if (running.get(details)?.animation !== animation) return;
          details.style.height = '';
          details.style.overflow = '';
        };
      });
    });
  });
  motion.addEventListener('change', e => {
    if (!e.matches) return;
    for (const [details, state] of running) {
      state.animation?.cancel(); state.fade.forEach(a => a.cancel());
      details.style.height = '';
      details.style.overflow = '';
      details.open = state.opening; details.classList.remove('mj-details-moving');
    }
    running.clear();
  });
})();
