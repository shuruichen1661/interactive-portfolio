(() => {
 'use strict';
 const hero=document.querySelector('.hero');if(!hero)return;
 const layer=document.createElement('div');layer.className='hero-interactive-stars';layer.setAttribute('aria-hidden','true');hero.prepend(layer);
 const points=[[8,15],[24,8],[43,19],[54,35],[48,57],[58,75],[34,82],[17,69],[73,13],[86,29],[91,72],[69,91]];
 const stars=points.map(([x,y],i)=>{const el=document.createElement('i');el.className='hero-spark'+(i%4===0?' hero-spark-cross':'');el.style.left=x+'%';el.style.top=y+'%';layer.append(el);return {el,x,y,dx:0,dy:0,phase:i*1.7};});
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');let frame=0,visible=true,last=0,phase=0;
 const pointer={x:0,y:0,active:false};
 const paused=()=>!visible||document.hidden||reduced.matches||document.documentElement.classList.contains('motion-paused');
 function tick(now){frame=0;if(paused()){last=0;return;}const dt=Math.min(40,last?now-last:16);last=now;phase+=dt*.0004;
 const w=hero.clientWidth,h=hero.clientHeight,k=1-Math.exp(-dt/160);
 for(const s of stars){const dx=s.x*w/100-pointer.x,dy=s.y*h/100-pointer.y,d=Math.hypot(dx,dy);const f=pointer.active?Math.max(0,1-d/190)*23:0;
 const tx=pointer.active?(pointer.x/w-.5)*18+(d?dx/d*f:0):0,ty=pointer.active?(pointer.y/h-.5)*14+(d?dy/d*f:0):0;
 s.dx+=(tx-s.dx)*k;s.dy+=(ty-s.dy)*k;s.el.style.transform=`translate(${s.dx+Math.sin(phase+s.phase)*2}px,${s.dy+Math.cos(phase+s.phase)*3}px)`;s.el.style.opacity=String(.45+.22*(1+Math.sin(phase+s.phase))/2);}
 frame=requestAnimationFrame(tick);}
 function sync(){if(paused()){cancelAnimationFrame(frame);frame=0;last=0;}else if(!frame)frame=requestAnimationFrame(tick);}
 hero.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=hero.getBoundingClientRect();pointer.x=e.clientX-r.left;pointer.y=e.clientY-r.top;pointer.active=true;},{passive:true});
 hero.addEventListener('pointerleave',()=>pointer.active=false);
 window.addEventListener('blur',()=>pointer.active=false);
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();}).observe(hero);
 new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
 reduced.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);sync();
})();
