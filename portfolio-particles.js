/* Transparent particle layer, behind the existing portfolio content. */
(() => {
  'use strict';
  const host = document.querySelector('main');
  if (!host || host.querySelector('.portfolio-particles')) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'portfolio-particles';
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {position:'fixed', inset:'0', width:'100%', height:'100%', zIndex:'-1', pointerEvents:'none'});
  host.prepend(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) { canvas.remove(); return; }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let width=0, height=0, particles=[], frame=0, previous=0;
  const pointer={x:-1000,y:-1000}, drift={x:0,y:0};
  const paused=()=>document.hidden || reduced.matches || document.documentElement.classList.contains('motion-paused');
  function resize() {
    width=innerWidth; height=innerHeight;
    const ratio=Math.min(devicePixelRatio || 1,2);
    canvas.width=Math.round(width*ratio); canvas.height=Math.round(height*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    const count=Math.min(160,Math.max(45,Math.round(width*height/10500)));
    particles=Array.from({length:count},()=>({x:Math.random()*width,y:Math.random()*height,z:.3+Math.random()*.7,r:1.1+Math.random()*2.0,phase:Math.random()*Math.PI*2,ox:0,oy:0}));
    paint(0); sync();
  }
  function paint(dt) {
    ctx.clearRect(0,0,width,height);
    const active=pointer.x>=0;
    const ease=1-Math.exp(-dt/140);
    drift.x+=((active?(pointer.x/width-.5)*64:0)-drift.x)*ease;
    drift.y+=((active?(pointer.y/height-.5)*48:0)-drift.y)*ease;
    for(const p of particles) {
      p.phase+=dt*.00035;
      p.y-=dt*.009*p.z; p.x+=Math.sin(p.phase)*dt*.002;
      if(p.y < -10) p.y=height+10;
      if(p.x < -10) p.x=width+10;
      if(p.x > width+10) p.x=-10;
      const dx=p.x-pointer.x,dy=p.y-pointer.y,d=Math.hypot(dx,dy);
      const force=active?Math.max(0,1-d/200)*38:0;
      p.ox+=((d?dx/d*force:0)-p.ox)*ease;
      p.oy+=((d?dy/d*force:0)-p.oy)*ease;
      const x=p.x+p.ox+drift.x*p.z,y=p.y+p.oy+drift.y*p.z;
      ctx.globalAlpha=(.6+p.z*.35)*(.92+.08*Math.sin(p.phase));
      ctx.fillStyle=p.z>.65?'#ffffff':'#dfe5f2';
      ctx.beginPath();ctx.arc(x,y,p.r*(.6+p.z*.4),0,Math.PI*2);ctx.fill();
      if(p.z>.9){ctx.globalAlpha=.12;ctx.beginPath();ctx.arc(x,y,p.r*2.5,0,Math.PI*2);ctx.fill();}
    }
    ctx.globalAlpha=1;
  }
  function tick(time) {
    frame=0;
    if(paused()) { previous=0; return; }
    const dt=Math.min(40,previous?time-previous:16);previous=time;
    paint(dt);frame=requestAnimationFrame(tick);
  }
  function sync() {
    if(paused()){cancelAnimationFrame(frame);frame=0;previous=0;}
    else if(!frame)frame=requestAnimationFrame(tick);
  }
  document.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){pointer.x=e.clientX;pointer.y=e.clientY;}},{passive:true});
  const leave=()=>{pointer.x=-1000;pointer.y=-1000;};
  document.documentElement.addEventListener('pointerleave',leave);
  window.addEventListener('blur',leave);
  window.addEventListener('resize',resize,{passive:true});
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',sync);
  new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  resize();
})();
