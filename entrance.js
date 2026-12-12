(() => {
'use strict';
const hero=document.querySelector('.hero'), target=hero?.querySelector('.hero-art img');
if(!target) return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)'), root=document.documentElement;
const key='portfolio-forest-studio-v3';
const replay=document.createElement('button');
replay.type='button'; replay.className='entrance-replay';
const label=()=>replay.textContent=root.lang.startsWith('en')?'Replay opening ↗':'重播开场 ↗';
label();new MutationObserver(label).observe(root,{attributes:true,attributeFilter:['lang']});
hero.querySelector('.hero-art').append(replay);

let closeCurrent=null;
function open(){
 if(closeCurrent)closeCurrent();
 window.scrollTo({top:0,behavior:'instant'});
 const en=root.lang.startsWith('en');
 const previous=document.activeElement, oldOverflow=document.body.style.overflow;
 const overlay=document.createElement('section');
 overlay.className='portal-intro';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-labelledby','portal-title');
 overlay.innerHTML=`<video class="forest-film" poster="studio.png" autoplay muted loop playsinline preload="auto" aria-hidden="true" src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260624_052448_43259007-b7c4-4269-90bd-e3ab14e80075.mp4"></video><div class="forest-shade"></div><div class="forest-bloom"></div><div class="portal-top">SHURUI CHEN <span>SELECTED WORKS</span></div><button type="button" class="portal-skip">${en?'Skip intro ↗':'跳过，进入首页 ↗'}</button><div class="forest-copy"><p class="portal-caption">ANIMATION / IP DESIGN / INTERACTIVE MEDIA</p><h2 id="portal-title" class="portal-heading"><span class="title-my">My</span><span class="title-portfolio">Portfolio</span></h2><p class="forest-name">陈舒瑞 <span>SHURUI CHEN</span></p><button type="button" class="portal-enter">${en?'Explore my portfolio':'进入作品集'} <span>↗</span></button></div><p class="portal-note">SELECTED WORKS · ANIMATION & IP DESIGN</p><p class="forest-status" role="status">${en?'Loading forest scene…':'森林场景加载中…'}</p>`;
 const film=overlay.querySelector('video'),status=overlay.querySelector('.forest-status');
 film.muted=true;
 const ready=()=>{status.hidden=true;if(reduced.matches)film.pause();};
 film.addEventListener('loadeddata',ready,{once:true});
 film.addEventListener('error',()=>{status.textContent=en?'Scene unavailable offline. You can still enter.':'森林视频暂未加载，请联网重播；也可直接进入首页。';});
 film.play().catch(()=>{status.textContent=en?'Video playback unavailable. Enter to continue.':'视频暂无法自动播放，可直接进入首页。';});

 const blocked=[...document.body.children].filter(e=>!['SCRIPT','STYLE'].includes(e.tagName)).map(e=>[e,e.inert]);
 blocked.forEach(([e])=>e.inert=true);
 document.body.append(overlay);document.body.style.overflow='hidden';
 const enter=overlay.querySelector('.portal-enter'),skip=overlay.querySelector('.portal-skip');
 let traveler=null, animations=[],timer=null,ending=false,closed=false;
 function close(){
  if(closed)return;closed=true;clearTimeout(timer);animations.forEach(a=>a.cancel());traveler?.remove();film.pause();film.removeAttribute('src');film.load();overlay.remove();
  blocked.forEach(([e,v])=>e.inert=v);document.body.style.overflow=oldOverflow;
  document.removeEventListener('keydown',keys);reduced.removeEventListener('change',close);
  try{sessionStorage.setItem(key,'1')}catch(_){}
  if(previous?.isConnected && previous!==document.body)previous.focus({preventScroll:true});
  else{hero.setAttribute('tabindex','-1');hero.focus({preventScroll:true});}
  closeCurrent=null;
 }
 closeCurrent=close;
 function anim(el,frames,duration,delay=0){animations.push(el.animate(frames,{duration,delay,fill:'both',easing:'cubic-bezier(.65,0,.25,1)'}));}
 function go(){
  if(ending)return;ending=true;
  if(reduced.matches||root.classList.contains('motion-paused')||!Element.prototype.animate){close();return;}
  overlay.querySelectorAll('.forest-copy,.portal-note,.portal-top').forEach(e=>anim(e,[{opacity:1},{opacity:0,transform:'translateY(-16px)'}],350));
  anim(film,[{transform:'scale(1.02)',filter:'brightness(.85)'},{transform:'scale(1.65)',filter:'brightness(1.15) blur(5px)'}],1550);
  anim(overlay.querySelector('.forest-bloom'),[{opacity:0},{opacity:.8,offset:.55},{opacity:0}],1550);
  anim(overlay,[{opacity:1},{opacity:0}],750,850);
  anim(hero.querySelector('.hero-copy'),[{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],650,950);

  target.parentElement.animate([{transform:'scale(1.095)'},{transform:'scale(1)'}],{duration:1900,delay:820,easing:'ease-out'});timer=setTimeout(close,1750);
 }
 function keys(e){if(e.key==='Escape'){e.preventDefault();close();}if(e.key==='Tab'){e.preventDefault();(document.activeElement===enter?skip:enter).focus();}}
 enter.addEventListener('click',go);skip.addEventListener('click',close);document.addEventListener('keydown',keys);reduced.addEventListener('change',close);enter.focus({preventScroll:true});
}
replay.addEventListener('click',open);
let seen=false;try{seen=sessionStorage.getItem(key)==='1'}catch(_){}
if(!seen&&!location.hash&&scrollY<100)open();
})();
