(()=>{
const scene=document.querySelector('.studio'),canvas=scene.querySelector('canvas'),img=scene.querySelector('img'),c=canvas.getContext('2d'),motion=matchMedia('(prefers-reduced-motion: reduce)')
let w,h,x=0,y=0,tx=0,ty=0,t=0,prev=0,visible=true
const sparks=Array.from({length:46},()=>[Math.random(),Math.random(),Math.random()])
new ResizeObserver(()=>{w=scene.clientWidth;h=scene.clientHeight;canvas.width=w;canvas.height=h}).observe(scene)
new IntersectionObserver(([e])=>visible=e.isIntersecting).observe(scene)
const hero=scene.closest('.hero')
hero.querySelector('.hero-meteors')?.remove()
// Upper panes in the original 1672 × 941 illustration. Leave the mullion opaque.
// Hanging leaflets, rooted in the canopy in illustration coordinates.
const sprigs=[
 [808,38,43,-.34,.2],[819,40,35,.19,.48],
 [875,5,53,.18,.9],[901,4,37,.34,1.15],
 [1112,14,45,.21,1.7],[1147,22,57,.08,2.1],[1162,22,43,-.29,2.35],
 [1194,46,36,.36,2.6],[793,117,39,-.25,.05]
]
function foliage(time){
 c.save()
 c.lineWidth=.85
 for(const [ax,ay,len,lean,phase] of sprigs){
  const wind=Math.sin(time*.94-phase)*.063+Math.sin(time*1.67-phase*.81)*.024
  c.save();c.translate(ax,ay);c.rotate(lean)
  for(let j=0;j<6;j++){
   const bend=wind*(.09+j*.041)+.008*Math.sin(time*2.3-phase-j*.45)
   c.rotate(bend)
   c.strokeStyle='rgba(108,103,186,.65)'
   c.beginPath();c.moveTo(0,0);c.lineTo(0,len/6);c.stroke()
   c.translate(0,len/6)
   const side=j%2?1:-1
   c.save();c.rotate(side*(.62+.12*Math.sin(phase+j)+wind*1.45))
   const l=(.30-j*.017)*len
   c.scale(l,l)
   c.fillStyle=['#463d97','#5143a4','#6151b5','#7362c9','#8375da','#9d8aed'][j]
   c.globalAlpha=.72
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-.35,.25,-.24,.74,0,1);c.bezierCurveTo(.28,.61,.33,.25,0,0);c.fill()
   c.fillStyle='rgba(185,192,255,.45)';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-.4,.45,0,1);c.fill()
   c.restore()
  }
  c.restore()
 }
 c.restore()
}
function windowMeteor(time){
 const p=(time%8)/1.55
 if(p>=1)return
 c.save()
 c.beginPath()
 c.moveTo(852,129);c.lineTo(1006,129);c.lineTo(963,279);c.lineTo(846,272);c.closePath()
 c.moveTo(757,154);c.lineTo(834,154);c.lineTo(827,272);c.lineTo(754,266);c.closePath()
 c.clip()
 const u=995-260*p,v=134+144*p,a=.87*Math.sin(p*Math.PI)
 const g=c.createLinearGradient(u,v,u+76,v-42)
 g.addColorStop(0,'#f1f6ff');g.addColorStop(1,'rgba(169,201,255,0)')
 c.strokeStyle=g;c.lineWidth=1.6;c.globalAlpha=a
 c.beginPath();c.moveTo(u,v);c.lineTo(u+76,v-42);c.stroke()
 glow(u,v,8,'#e1eeff',a)
 c.fillStyle='#fff';c.beginPath();c.arc(u,v,1.9,0,Math.PI*2);c.fill()
 c.restore()
}
hero.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const r=hero.getBoundingClientRect();tx=(.5-(e.clientX-r.left)/r.width)*14;ty=(.5-(e.clientY-r.top)/r.height)*10})
hero.addEventListener('pointerleave',()=>tx=ty=0)
function glow(a,b,r,color,alpha){
const g=c.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');c.globalAlpha=alpha;c.fillStyle=g;c.fillRect(a-r,b-r,2*r,2*r)
}
function frame(now){
requestAnimationFrame(frame)
const dt=Math.min(50,now-prev);prev=now
if(!w||!visible||document.hidden||motion.matches||document.documentElement.classList.contains('motion-paused'))return
t+=dt/1000;x+=(tx-x)*.045;y+=(ty-y)*.045
const z=1.025+.007*Math.sin(t*.55)
img.style.transform='translate('+x+'px,'+y+'px) scale('+z+')'
const s=Math.max(w/1672,h/941),ox=(w-1672*s)*(innerWidth<=800?.79:.64),oy=(h-941*s)/2
c.clearRect(0,0,w,h);c.save();c.translate(w/2+x,h/2+y);c.scale(z,z);c.translate(ox-w/2,oy-h/2);c.scale(s,s)
foliage(t)
windowMeteor(t)
glow(985,90,180,'#72bfff',.23+.12*Math.sin(t))
glow(1590,280,135,'#ffac52',.22+.07*Math.sin(t*2))
glow(846,563,116,'#fa9cff',.29+.15*Math.sin(2*t))
glow(908,745,93,'#ffba79',.3+.18*Math.cos(t*2))
for(const [a,b,d] of sparks){
const p=(a+t*(.09+.1*d))%1
const u=906-135*Math.sin(p*5.2)-p*180+(b-.5)*(22+p*155),v=746-435*p
const light=Math.sin(p*Math.PI)*(.55+.44*Math.sin(a*100+t*3))
glow(u,v,6+d*9,'#ff9c52',light*.8)
c.globalAlpha=light;c.fillStyle='#fff1c9';c.beginPath();c.arc(u,v,1+d*1.6,0,Math.PI*2);c.fill()
}
c.restore()
}
requestAnimationFrame(frame)
})()
