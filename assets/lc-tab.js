/* Learners Cove: rounded sliding tab on the wing menus (preview, 25 Dec 2026)
   The tab sits on the menu item for the page you are on, with a colour strip under it.
   Pointing at another item slides the tab there (strip hidden); moving away slides it back.
   Tab and strip colours follow the page's programme (data-lc-prog on <html>), as on the home page tabs. */
document.addEventListener('DOMContentLoaded',function(){
 var ul=document.querySelector('nav.nav ul.menu,nav.sc-nav ul.sc-menu');if(!ul)return;
 var nav=ul.closest('nav');
 // fade the full-width menu bar to a light tint of its own colour; menu text takes the original colour
 var m=(getComputedStyle(nav).backgroundColor.match(/\d+(\.\d+)?/g)||[]).map(Number);
 if(m.length>=3&&!(m.length>3&&m[3]===0)){
  var tint=m.slice(0,3).map(function(c){return Math.round(c+(255-c)*.86)});
  nav.style.setProperty('--lc-bar','rgb('+tint.join(',')+')');
  nav.style.setProperty('--lc-ink','rgb('+m.slice(0,3).join(',')+')');
  nav.style.setProperty('--lc-ink-rgb',m.slice(0,3).join(' '));
  nav.classList.add('lc-faded');
 }
 var here=(location.pathname.split('/').pop()||'index.html').toLowerCase();
 var items=[].filter.call(ul.children,function(li){return li.tagName==='LI'});
 items.forEach(function(li){li.classList.add('lc-item')});
 function href(a){return ((a&&a.getAttribute('href'))||'').split('#')[0].toLowerCase()}
 var cur=items.filter(function(li){return li.classList.contains('cur')})[0]||
  items.filter(function(li){return href(li.querySelector(':scope>a'))===here})[0]||
  items.filter(function(li){return li.querySelector(':scope>button')&&here!=='index.html'&&[].some.call(li.querySelectorAll('a'),function(a){return href(a)===here})})[0]||null;
 ul.classList.add('lc-tabs');
 var s=document.createElement('li');s.className='lc-slide';s.setAttribute('aria-hidden','true');
 s.innerHTML='<span class="lc-strip"></span>';ul.insertBefore(s,ul.firstChild);
 var at=null;
 function place(li,anim){
  items.forEach(function(x){x.classList.toggle('lc-on',x===li)});
  if(!li){s.classList.remove('on','home');at=null;return}
  var gap=nav.getBoundingClientRect().bottom-ul.getBoundingClientRect().bottom;
  s.style.bottom=(-gap)+'px';
  s.style.width=li.offsetWidth+'px';s.style.transform='translateX('+li.offsetLeft+'px)';
  s.classList.add('on');s.classList.toggle('home',li===cur);
  if(anim&&at&&at!==li){s.classList.remove('go');void s.offsetWidth;s.classList.add('go')}
  at=li;
 }
 function first(li){ // first show: no slide-in from the left edge
  s.style.transition='none';place(li,false);void s.offsetWidth;s.style.transition='';
 }
 items.forEach(function(li){
  li.addEventListener('mouseenter',function(){if(!at)first(li);else place(li,true)});
  li.addEventListener('focusin',function(){if(!at)first(li);else place(li,true)});
 });
 ul.addEventListener('mouseleave',function(){if(!ul.contains(document.activeElement)||document.activeElement===document.body)place(cur,true)});
 ul.addEventListener('focusout',function(e){if(!ul.contains(e.relatedTarget))place(cur,true)});
 function reset(){if(cur)first(cur);else place(null)}
 addEventListener('resize',reset);
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(reset);
 reset();
});
