'use strict';
/* reveal */
const ro=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');ro.unobserve(e.target)}}),{threshold:.08,rootMargin:'0px 0px -30px 0px'})
$$('.rv').forEach(el=>ro.observe(el))

/* counters */
const co=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting||e.target.dataset.done)return;e.target.dataset.done=1
  const t=+e.target.dataset.t,sfx=e.target.dataset.s||'',t0=performance.now(),d=reduced?1:780
  const tick=n=>{const k=clamp((n-t0)/d,0,1),v=Math.round(t*(1-Math.pow(1-k,3)));e.target.textContent=v.toLocaleString()+sfx;if(k<1)requestAnimationFrame(tick)};requestAnimationFrame(tick)}),{threshold:.6})
$$('#why .cnt').forEach(el=>co.observe(el))

function onVisible(el,cb,th=.2){new IntersectionObserver(es=>es.forEach(e=>cb(e.isIntersecting)),{threshold:th}).observe(el)}

/* demo videos: play only while visible */
/* ===== 0. BACKGROUND NEURAL FIELD ===== */
{
  const cv=$('#bgnet'),ctx=cv.getContext('2d');let W=0,H=0,nodes=[],pulses=[],mx=-1e4,my=-1e4,theme=0,tTheme=0,last=0
  const mobile=matchMedia('(max-width:768px)').matches,N=mobile?24:80,R=mobile?120:160
  function rs(){const d=Math.min(devicePixelRatio||1,1.5);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0)
    nodes=Array.from({length:N},()=>({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.25,vy:(Math.random()-.5)*.25,r:1.2+Math.random()*1.8,ph:Math.random()*6.28,act:0}))}
  addEventListener('resize',rs)
  rs();addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY},{passive:true})
  window.__bgTheme=v=>{tTheme=v}
  function frame(now){
    if(reduced)return;requestAnimationFrame(frame);if(document.hidden||now-last<65)return
    const dt=reduced?0:last?Math.min(.05,(now-last)/1000):0;last=now;theme+=(tTheme-theme)*.06
    ctx.clearRect(0,0,W,H)
    const L=[14,165,233],D=[125,211,252];const col=L.map((v,i)=>Math.round(v+(D[i]-v)*theme)).join(',')
    for(const n of nodes){n.x+=n.vx;n.y+=n.vy;if(n.x<-20)n.x=W+20;if(n.x>W+20)n.x=-20;if(n.y<-20)n.y=H+20;if(n.y>H+20)n.y=-20
      const dx=n.x-mx,dy=n.y-my,d2=dx*dx+dy*dy;if(d2<160*160){const d=Math.sqrt(d2+1),f=(1-d/160)*.9;n.vx+=dx/d*f*.05;n.vy+=dy/d*f*.05}
      n.vx*=.995;n.vy*=.995;n.act=Math.max(0,n.act-dt*1.2)}
    const edges=[]
    for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){const a=nodes[i],b=nodes[j],dx=a.x-b.x,dy=a.y-b.y,d=Math.sqrt(dx*dx+dy*dy);if(d<R){const k=1-d/R;edges.push([a,b])
      ctx.strokeStyle='rgba('+col+','+((.05+.16*k)*(1+(a.act+b.act)*1.5))+')';ctx.lineWidth=.8+k*.6;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}}
    if(edges.length&&Math.random()<.16){const e=edges[Math.floor(Math.random()*edges.length)];pulses.push({e,t:0,s:.9+Math.random()*.8})}
    for(const p of pulses){p.t+=dt*p.s;const [a,b]=p.e;const x=a.x+(b.x-a.x)*p.t,y=a.y+(b.y-a.y)*p.t
      const g=ctx.createRadialGradient(x,y,0,x,y,9);g.addColorStop(0,'rgba('+col+',.95)');g.addColorStop(1,'rgba('+col+',0)');ctx.fillStyle=g;ctx.fillRect(x-9,y-9,18,18)
      if(p.t>=1)b.act=1}
    pulses=pulses.filter(p=>p.t<1)
    for(const n of nodes){const tw=.6+.4*Math.sin(now*.0012+n.ph);const r=n.r*(1+n.act*1.6)
      if(n.act>0){const g=ctx.createRadialGradient(n.x,n.y,0,n.x,n.y,r*6);g.addColorStop(0,'rgba('+col+','+(.35*n.act)+')');g.addColorStop(1,'rgba('+col+',0)');ctx.fillStyle=g;ctx.fillRect(n.x-r*6,n.y-r*6,r*12,r*12)}
      ctx.fillStyle='rgba('+col+','+((.35+.4*tw)*.85)+')';ctx.beginPath();ctx.arc(n.x,n.y,r,0,6.3);ctx.fill()}
  }
  requestAnimationFrame(frame)
}

/* ===== 0b. 3D PARTICLE DIGITAL BRAIN + AGENTS ===== */
function brain3d(cv,o){
  const ctx=cv.getContext('2d');let W=0,H=0,S=1,last=0,run=false,yaw=0,mx=0,my=0,active=-1,t=0
  const dark=o.theme==='dark',mobile=matchMedia('(max-width:768px)').matches
  const N=o.n||(mobile?500:2000)
  function rs(){const d=Math.min(devicePixelRatio||1,1.5);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0);S=Math.min(W,H)*(o.scale||.27);last=0}
  addEventListener('resize',rs)
  const rnd=Math.random
  function dir(){let x,y,z,l;do{x=rnd()*2-1;y=rnd()*2-1;z=rnd()*2-1;l=x*x+y*y+z*z}while(l>1||l<1e-4);l=Math.sqrt(l);return[x/l,y/l,z/l]}
  function bp(){const r=rnd()
    if(r<.87){const[vx,vy,vz]=dir();const th=Math.atan2(vz,vx),ph=Math.asin(vy)
      let rad=1+.06*Math.sin(th*7+Math.sin(ph*4)*2)+.045*Math.sin(th*13+ph*9)+.03*Math.sin(th*3-ph*5);rad*=.82+.18*Math.pow(rnd(),.3)
      let x=vx*1.32*rad,y=vy*.98*rad,z=vz*1.12*rad;if(y<-.6)y=-.6-rnd()*.05;const sg=x>=0?1:-1;x=sg*(Math.abs(x)*.94+.05);return[x,y,z,x>=0?0:1]}
    if(r<.965){const[vx,vy,vz]=dir();return[vx*.5,-.55+vy*.28,-.7+vz*.4,2]}
    const tt=rnd(),a=rnd()*6.283,rr=.09+rnd()*.05;return[Math.cos(a)*rr,-.5-tt*.55,-.3-tt*.3+Math.sin(a)*rr,2]}
  const P=Array.from({length:N},bp)
  const links=[];for(let k=0;k<(mobile?120:260);k++){const a=P[Math.floor(rnd()*N)];let best=null,bd=1e9;for(let j=0;j<40;j++){const b=P[Math.floor(rnd()*N)];const d=(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2;if(d<bd&&d>.02){bd=d;best=b}}if(best)links.push([a,best])}
  const pulses=Array.from({length:mobile?40:90},()=>({a:P[Math.floor(rnd()*N)],b:P[Math.floor(rnd()*N)],t:rnd(),s:.25+rnd()*.5}))
  const rings=[];let ringT=0
  // agents: two orbs on a tilted orbit
  const agents=[{name:'REFLEX',c:[249,115,22],a0:0,fire:0},{name:'CORTEX',c:[56,189,248],a0:Math.PI,fire:0}]
  let fireT=1.2,fireI=0
  // data streams (left → brain)
  const SC=[[56,189,248],[167,139,250],[52,211,153]]
  const streams=SC.map((c,i)=>({c,parts:Array.from({length:mobile?18:34},()=>({t:rnd(),s:.16+rnd()*.14})),k:i}))
  const rot=(x,y,z)=>{const cy=Math.cos(yaw),sy=Math.sin(yaw);let X=x*cy+z*sy,Z=-x*sy+z*cy;const px=.22+my*.18,cx=Math.cos(px),sx=Math.sin(px);let Y=y*cx-Z*sx;Z=y*sx+Z*cx;return[X,Y,Z]}
  const proj=(x,y,z)=>{const f=3.4/(3.4-z);return[W*(o.cx||.5)+x*S*f+mx*8,H*(o.cy||.5)-y*S*f,f,z]}
  const api={setActive:k=>active=k,agentPos:[[0,0],[0,0]]}
  function frame(now){
    requestAnimationFrame(frame);if(!run||!W||document.hidden||now-last<32||(reduced&&last))return
    const dt=reduced?0:last?Math.min(.05,(now-last)/1000):0;last=now;t+=dt;yaw+=dt*.28
    ctx.clearRect(0,0,W,H)
    const CX=W*(o.cx||.5),CY=H*(o.cy||.5)
    // halo
    const g=ctx.createRadialGradient(CX,CY,S*.2,CX,CY,S*1.9);g.addColorStop(0,dark?'rgba(56,189,248,.22)':'rgba(56,189,248,.24)');g.addColorStop(1,'rgba(56,189,248,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
    // streams
    const surf=[[-1.25,.35,.2],[-1.3,-.05,.35],[-1.15,-.5,.1]]
    streams.forEach((st,i)=>{const boost=active===i?1:.45;const [c0,c1,c2]=st.c
      const sx=-W*.02,sy=H*(.16+i*.33);const[ex,ey]=proj(...rot(...surf[i]));const c1x=sx+(ex-sx)*.45,c1y=sy,c2x=sx+(ex-sx)*.7,c2y=ey
      ctx.strokeStyle=`rgba(${c0},${c1},${c2},${.12*boost})`;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(sx,sy);ctx.bezierCurveTo(c1x,c1y,c2x,c2y,ex,ey);ctx.stroke()
      for(const p of st.parts){p.t+=dt*p.s*(active===i?1.8:1);if(p.t>1)p.t-=1;const u=p.t,v=1-u
        const x=v*v*v*sx+3*v*v*u*c1x+3*v*u*u*c2x+u*u*u*ex,y=v*v*v*sy+3*v*v*u*c1y+3*v*u*u*c2y+u*u*u*ey
        const a=(.25+.75*u)*boost;ctx.fillStyle=`rgba(${c0},${c1},${c2},${a})`;ctx.beginPath();ctx.arc(x,y,1.4+u*1.6*boost,0,6.3);ctx.fill()}})
    // links
    ctx.lineWidth=.7
    for(const[a,b]of links){const A=rot(a[0],a[1],a[2]),B=rot(b[0],b[1],b[2]);const pa=proj(...A),pb=proj(...B);const dep=(A[2]+B[2])*.25+.5
      ctx.strokeStyle=dark?`rgba(125,211,252,${.08+.2*dep})`:`rgba(14,165,233,${.08+.22*dep})`;ctx.beginPath();ctx.moveTo(pa[0],pa[1]);ctx.lineTo(pb[0],pb[1]);ctx.stroke()}
    // points
    for(let i=0;i<N;i++){const p=P[i];const R=rot(p[0],p[1],p[2]);const[x,y,f,z]=proj(...R);const dep=(z+1.4)/2.8
      const sz=(p[3]===2?1.2:1.5)*f*(dark?1:1.3);const a=dark?.18+.75*dep:.12+.85*dep
      const col=p[3]===1?(dark?`rgba(167,139,250,${a})`:`rgba(99,102,241,${a})`):p[3]===2?(dark?`rgba(52,211,153,${a})`:`rgba(5,150,105,${a})`):(dark?`rgba(125,211,252,${a})`:`rgba(2,132,199,${a})`)
      ctx.fillStyle=col;ctx.fillRect(x-sz*.5,y-sz*.5,sz,sz)}
    // synapse pulses
    for(const u of pulses){u.t+=dt*u.s;if(u.t>=1){u.t=0;u.a=P[Math.floor(rnd()*N)];u.b=P[Math.floor(rnd()*N)]}const e=u.t*u.t*(3-2*u.t)
      const R=rot(u.a[0]+(u.b[0]-u.a[0])*e,u.a[1]+(u.b[1]-u.a[1])*e,u.a[2]+(u.b[2]-u.a[2])*e);const[x,y,f]=proj(...R)
      const gg=ctx.createRadialGradient(x,y,0,x,y,5*f);gg.addColorStop(0,'rgba(255,255,255,.95)');gg.addColorStop(.4,dark?'rgba(125,211,252,.7)':'rgba(56,189,248,.8)');gg.addColorStop(1,'rgba(56,189,248,0)');ctx.fillStyle=gg;ctx.fillRect(x-5*f,y-5*f,10*f,10*f)}
    // activation rings
    ringT+=dt;if(ringT>2.6){ringT=0;rings.push({t:0})}
    for(const r of rings){r.t+=dt*.55;const rr=S*(.6+r.t*1.6);ctx.strokeStyle=dark?`rgba(125,211,252,${.35*(1-r.t)})`:`rgba(14,165,233,${.35*(1-r.t)})`;ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(CX,CY+S*.1,rr,rr*.42,0,0,6.3);ctx.stroke()}
    for(let i=rings.length-1;i>=0;i--)if(rings[i].t>=1)rings.splice(i,1)
    // agents orbit
    fireT-=dt;if(fireT<0){fireT=2.4;agents[fireI].fire=1;fireI=1-fireI}
    const OR=mobile?1.45:1.95
    agents.forEach((ag,i)=>{const a=ag.a0+t*.35;const ox=Math.cos(a)*OR,oz=Math.sin(a)*OR,oy=.35+Math.sin(a*2)*.1
      const R=rot(ox,oy,oz);const[x,y,f,z]=proj(...R);const front=z>0;ag.fire=Math.max(0,ag.fire-dt*.9)
      const[c0,c1,c2]=ag.c
      // beam brain→agent
      if(ag.fire>0){const k=1-ag.fire;const bx=CX+(x-CX)*k,by=CY+(y-CY)*k;ctx.strokeStyle=`rgba(${c0},${c1},${c2},${.55*ag.fire})`;ctx.lineWidth=1.5;ctx.setLineDash([6,6]);ctx.beginPath();ctx.moveTo(CX,CY);ctx.lineTo(x,y);ctx.stroke();ctx.setLineDash([])
        const gb=ctx.createRadialGradient(bx,by,0,bx,by,10);gb.addColorStop(0,`rgba(255,255,255,.95)`);gb.addColorStop(.5,`rgba(${c0},${c1},${c2},.8)`);gb.addColorStop(1,`rgba(${c0},${c1},${c2},0)`);ctx.fillStyle=gb;ctx.fillRect(bx-10,by-10,20,20)}
      // orbit trail
      ctx.strokeStyle=`rgba(${c0},${c1},${c2},${front?.22:.1})`;ctx.lineWidth=1;ctx.beginPath();for(let k=0;k<=24;k++){const aa=a-k*.05;const Rr=rot(Math.cos(aa)*OR,.35+Math.sin(aa*2)*.1,Math.sin(aa)*OR);const pp=proj(...Rr);k?ctx.lineTo(pp[0],pp[1]):ctx.moveTo(pp[0],pp[1])}ctx.stroke()
      const r=(7+ag.fire*5)*f;const go=ctx.createRadialGradient(x,y,0,x,y,r*3.2);go.addColorStop(0,`rgba(${c0},${c1},${c2},${front?.55:.3})`);go.addColorStop(1,`rgba(${c0},${c1},${c2},0)`);ctx.fillStyle=go;ctx.fillRect(x-r*3.2,y-r*3.2,r*6.4,r*6.4)
      ctx.fillStyle=`rgba(${c0},${c1},${c2},${front?1:.6})`;ctx.beginPath();ctx.arc(x,y,r*.55,0,6.3);ctx.fill();ctx.fillStyle='rgba(255,255,255,.9)';ctx.beginPath();ctx.arc(x,y,r*.22,0,6.3);ctx.fill()
      api.agentPos[i]=[x,y,front,f]})
    o.onFrame&&o.onFrame(api)
  }
  requestAnimationFrame(frame)
  addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();mx=((e.clientX-r.left)/r.width-.5);my=((e.clientY-r.top)/r.height-.5)},{passive:true})
  onVisible(cv,v=>{run=v;if(!v)last=0;else rs()},.05)
  return api
}
{
  const bd=$('#brain-dark'), labels=[$('#bd-rf'),$('#bd-cx')]
  if(bd)window.__brainDark=brain3d(bd,{theme:'dark',cx:.52,cy:.5,scale:.3,onFrame:api=>{
    const W=bd.clientWidth
    const [first,second]=api.agentPos
    const overlap=Math.abs(first[0]-second[0])<144&&Math.abs(first[1]-second[1])<36
    labels.forEach((el,i)=>{
      const [x,y,front]=api.agentPos[i]
      el.style.left=clamp(x,74,W-74)+'px'
      el.style.top=clamp(y-26+(overlap&&i?40:0),17,bd.clientHeight-17)+'px'
      el.style.opacity=front?1:.62
    })
  }})
}

/* ===== 1. EPISODE MINER canvas ===== */
function miner(cv,opts={}){
  const ctx=cv.getContext('2d');let W=0,H=0
  function rs(){const d=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0);last=0}
  addEventListener('resize',rs)
  const SP=opts.speed||70,STEP=3
  let t=0,last=0,xGen=0,pts=[],evs=[],eps=[],spike=0,nextEv=1.5+Math.random()*1.5,n=1283,running=false
  const f=x=>{const s=x/60;return .28*Math.sin(s*1.1)+.12*Math.sin(s*3.7+1)+.08*Math.sin(s*7.3)}
  const labels=opts.labels||['확인','조치','결과']
  function gen(off){while(xGen<off+W+STEP){pts.push({x:xGen,y:f(xGen)+(Math.random()-.5)*.06+spike});xGen+=STEP;if(spike>0)spike=Math.max(0,spike-.09)}while(pts.length&&pts[0].x<off-20)pts.shift()}
  function frame(now){
    requestAnimationFrame(frame);if(!running||!W||document.hidden||(reduced&&last))return
    const dt=reduced?0:last?Math.min(.05,(now-last)/1000):0;last=now;t+=dt
    const off=t*SP;gen(off)
    if(t>nextEv){nextEv=t+(opts.every||4.5)+Math.random()*2.5;spike=1.05;n++;evs.push({x:xGen,id:n,st:0})}
    const mid=H*(opts.mid||.62),amp=H*(opts.amp||.16),band=.36*amp;ctx.lineWidth=1
    ctx.clearRect(0,0,W,H)
    ctx.fillStyle='rgba(56,189,248,.10)';ctx.fillRect(0,mid-band,W,band*2)
    ctx.strokeStyle='rgba(56,189,248,.35)';ctx.lineWidth=1;ctx.setLineDash([4,6]);ctx.beginPath();ctx.moveTo(0,mid-band);ctx.lineTo(W,mid-band);ctx.moveTo(0,mid+band);ctx.lineTo(W,mid+band);ctx.stroke();ctx.setLineDash([])
    ctx.font='600 9.5px JetBrains Mono';ctx.fillStyle='rgba(148,163,184,.8)';ctx.fillText('NORMAL BAND',8,mid-band-6)
    ctx.lineWidth=2;ctx.lineJoin='round'
    for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];const bad=Math.abs(b.y)>.36
      ctx.strokeStyle=bad?'#EF4444':'#38BDF8';ctx.beginPath();ctx.moveTo(a.x-off,mid-a.y*amp);ctx.lineTo(b.x-off,mid-b.y*amp);ctx.stroke()}
    const D=(opts.moments||[40,150,280]).map(d=>d*Math.min(1,W/640)),ML=labels
    const yAt=gx=>{const i=Math.round((gx-pts[0].x)/STEP);const q=pts[Math.max(0,Math.min(pts.length-1,i))];return q?mid-q.y*amp:mid}
    for(const e of evs){const x=e.x-off;if(x<-360)continue
      const yTop=mid-band-16
      // event marker + T+0 label
      ctx.strokeStyle='rgba(239,68,68,.55)';ctx.lineWidth=1;ctx.setLineDash([3,4]);ctx.beginPath();ctx.moveTo(x,yTop-10);ctx.lineTo(x,H-26);ctx.stroke();ctx.setLineDash([])
      ctx.fillStyle='#EF4444';ctx.beginPath();ctx.arc(x,yAt(e.x),5,0,6.3);ctx.fill();ctx.strokeStyle='rgba(239,68,68,.45)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,yAt(e.x),10+4*Math.sin(t*4),0,6.3);ctx.stroke()
      ctx.font='700 10px JetBrains Mono';ctx.fillStyle='#FCA5A5';ctx.fillText('EVENT · T+0',x+8,H-30)
      // timeline bar from event through the action moments
      const lastX=x+D[2],reach=Math.min(lastX,W-8)
      if(reach>x){ctx.strokeStyle='rgba(167,139,250,.6)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,H-18);ctx.lineTo(reach,H-18);ctx.stroke()}
      for(let i=0;i<3;i++){const mx=x+D[i];if(mx>W-4)break
        const my=yAt(e.x+D[i])
        ctx.strokeStyle='rgba(167,139,250,.55)';ctx.lineWidth=1;ctx.setLineDash([2,4]);ctx.beginPath();ctx.moveTo(mx,(opts.cardBottom||0)+i*10);ctx.lineTo(mx,H-18);ctx.stroke();ctx.setLineDash([])
        ctx.fillStyle='#A78BFA';ctx.beginPath();ctx.arc(mx,my,4,0,6.3);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(mx,my,1.6,0,6.3);ctx.fill()
        ctx.fillStyle='#A78BFA';ctx.beginPath();ctx.arc(mx,H-18,4.5,0,6.3);ctx.fill()
        ctx.font='700 10px Pretendard Variable, sans-serif';ctx.fillStyle='#DDD6FE';ctx.fillText(ML[i],mx-9,H-4)
        if(!e['c'+i]){e['c'+i]=1;opts.onChunk&&opts.onChunk(i,e)}}
      if(!e.st&&lastX<W*.55){e.st=1;eps.unshift({id:e.id,t0:t});if(eps.length>3)eps.pop();opts.onEpisode&&opts.onEpisode(e.id)}
      if(e.st){ctx.font='700 9.5px JetBrains Mono';ctx.fillStyle='#C4B5FD';ctx.fillText('CHUNK → EPISODE #'+e.id.toLocaleString(),x+D[2]+12,H-30)}}
    opts.onFrame&&opts.onFrame(evs,off,W,D)
    while(evs.length&&evs[0].x-off<-260)evs.shift()
    eps.forEach((p,i)=>{if(opts.noStack)return;const k=clamp((t-p.t0)/.5,0,1);const y=44+i*46,w=196,x=W-w-14+(1-k)*30
      ctx.globalAlpha=k*(1-i*.22);ctx.fillStyle='rgba(255,255,255,.96)';ctx.beginPath();ctx.roundRect(x,y,w,38,9);ctx.fill()
      ctx.fillStyle='#6366F1';ctx.beginPath();ctx.roundRect(x,y,4,38,2);ctx.fill()
      ctx.font='700 10px JetBrains Mono';ctx.fillStyle='#6366F1';ctx.fillText('EPISODE #'+p.id.toLocaleString(),x+14,y+15)
      ctx.font='600 11px Pretendard Variable, sans-serif';ctx.fillStyle='#0F172A';ctx.fillText('전문가 행동 · 조작 → 판단 → 조치 저장',x+14,y+30);ctx.globalAlpha=1})
  }
  requestAnimationFrame(frame)
  onVisible(cv,v=>{running=v;if(!v)last=0;else rs()})
}
{const mvs=$$('#mining .mv'),ep=$('#ep-card'),epId=$('#ep-id');let tm=0
  miner($('#miner2'),{speed:34,mid:.76,amp:.1,labels:['조작','판단','조치'],every:13,moments:[40,170,300],noStack:true,cardBottom:126,
    onChunk:(i,e)=>{const m=mvs[i];m.classList.add('show','on');const v=m.querySelector('video');v.currentTime=0;if(!reduced)v.play().catch(()=>{});setTimeout(()=>m.classList.remove('on'),2200)},
    onEpisode:id=>{epId.textContent='#'+id.toLocaleString();ep.classList.add('on');clearTimeout(tm);tm=setTimeout(()=>ep.classList.remove('on'),3200)},
    onFrame:(evs,off,W,D)=>{const e=evs[evs.length-1];if(!e){mvs.forEach(m=>m.classList.remove('show'));return}
      const x=e.x-off;mvs.forEach((m,i)=>{const mx=x+D[i];if(mx>W-4||mx<-90){m.classList.remove('show');return}m.style.left=mx+'px';m.style.top=(8+i*(W<640?6:10))+'px'})}})
  }

/* ===== brain layers auto-cycle ===== */
{const ls=$$('#layers .layer'),gs=['l0','l1','l2'].map(c=>$('.blab.'+c));let i=0,run=false
  const set=k=>{ls.forEach((l,j)=>l.classList.toggle('on',j===k));gs.forEach((g,j)=>g.classList.toggle('on',j===k));window.__brainDark&&window.__brainDark.setActive(k)}
  setInterval(()=>{if(!run||reduced)return;i=(i+1)%3;set(i)},2600)
  ls.forEach((l,j)=>l.addEventListener('mouseenter',()=>{i=j;set(j)}))
  onVisible($('#brain'),v=>run=v)}

/* ===== mining pipeline auto-step ===== */
{const st=$$('#pipe .st');let i=0,run=false
  setInterval(()=>{if(!run||reduced)return;i=(i+1)%st.length;st.forEach((s,j)=>s.classList.toggle('on',j===i))},1700)
  onVisible($('#mining'),v=>run=v)}
/* ===== 2. REFLEX LIVE ===== */
{
  const cv=$('#rf-cv'),ctx=cv.getContext('2d');let W=0,H=0
  function rs(){const d=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0)}
  addEventListener('resize',rs)
  /* tabs */
  $$('#rf-tabs button').forEach(b=>b.onclick=()=>{$$('#rf-tabs button').forEach(x=>x.classList.toggle('on',x===b));$$('#reflex-live .view').forEach(v=>v.classList.toggle('on',v.dataset.v===b.dataset.v));rs();const vid=$('#reflex-live video');if(b.dataset.v==='0'&&!reduced)vid.play().catch(()=>{});else vid.pause()})
  const CYC=150,SP=95
  let last=0,off=0,playing=true,cyc=1271,cycCur=cyc,bad=0,anomCyc=cyc+6,seqT=0,si=0,running=false
  const stEl=$('#rf-st'),stop=$('#rf-stop'),cycEl=$('#rf-cyc'),tqEl=$('#rf-tq'),badEl=$('#rf-bad'),histEl=$('#rf-hist'),steps=$$('#rf-steps .rf-step')
  for(let i=0;i<24;i++){const b=document.createElement('i');b.style.height=(30+Math.random()*40)+'%';histEl.appendChild(b)}
  const GUIDE=['6축 감속기 백래시 측정 (기준 0.12° 이하)','그리퍼 체결 토크 재확인 → 규정값 정렬','케이블 캐리어 간섭 여부 육안 점검','시운전 3사이클 후 정상 범주 복귀 확인']
  function wave(c,ph){
    const base=.15+.55*Math.exp(-Math.pow((ph-.32)/.09,2))+.35*Math.exp(-Math.pow((ph-.66)/.07,2))-.12*Math.exp(-Math.pow((ph-.5)/.05,2))
    const noise=Math.sin(ph*97+c*13)*.02
    const rip=c===anomCyc&&ph>.58&&ph<.8?.42*Math.sin((ph-.58)*90)*Math.exp(-(ph-.58)*6)+.3:0
    return base+noise+rip}
  function reset(){steps.forEach(s=>{s.classList.remove('on','done');const p=s.querySelector('p');p.innerHTML=p.dataset.idle});$('#rf-guide').innerHTML='';$('#rf-rep').textContent='';const pn=steps[0].parentNode;pn.scrollTo({top:0,behavior:'smooth'})}
  reset()
  const S=[
    [0.3,0,()=>`사이클 <em>#${anomCyc.toLocaleString()}</em> — 정상 범주 이탈 · TORQUE_R_6 <em>+38%</em> (밴드 ±0.35 초과)`],
    [1.8,1,()=>`핵심 원인: <em>6축 감속기 토크 리플 증가</em> (유사 이벤트 에피소드 3건 일치 91%)<br>우선 조치: 사이클 정지 → 6축 백래시 점검`],
    [3.6,2,()=>`이상 순간의 6축 토크를 그래프로 재현 — 정상 범위를 벗어난 토크 구간을 근거로 표시`],
    [5.8,3,()=>{$('#rf-guide').innerHTML=GUIDE.map(g=>'<li>'+g+'</li>').join('');return '원인에 맞는 점검 · 복구 절차 4단계 연결'}],
    [8.0,4,()=>{$('#rf-rep').textContent='현장 대응 보고서 R3-'+anomCyc+'.docx 자동 생성 — 원인 · 근거 신호 · 조치 이력 포함';return '분석 결과를 현장 대응 보고서로 자동 정리'}],
    [12.5,-1,null]]
  function frame(now){
    requestAnimationFrame(frame);if(!running||document.hidden||(reduced&&last))return
    const dt=reduced?0:last?Math.min(.05,(now-last)/1000):0;last=now
    if(playing){off+=dt*SP
      const c=cyc+Math.floor((off+W*.7)/CYC)
      if(c!==cycCur){cycCur=c;cycEl.textContent='#'+c.toLocaleString();const b=histEl.children[c%24];b.classList.toggle('bad',c===anomCyc);b.style.height=c===anomCyc?'100%':(30+Math.random()*40)+'%'
        if(c===anomCyc){playing=false;bad++;badEl.textContent=bad;stEl.textContent='경보 · 재생 정지 · 즉시 분석';stEl.classList.add('alert');stop.classList.add('on');seqT=0;si=0;reset()}}
      const ph=((off+W*.7)%CYC)/CYC;tqEl.textContent=wave(cycCur,ph).toFixed(2)
    }else{seqT+=dt
      while(si<S.length&&seqT>=S[si][0]){const [_,k,fn]=S[si];si++
        if(k<0){playing=true;stEl.textContent='복구 완료 · 판정 재개';stEl.classList.remove('alert');stop.classList.remove('on');steps.forEach(s=>s.classList.remove('on'));setTimeout(()=>steps[0].parentNode.scrollTo({top:0,behavior:'smooth'}),1500);anomCyc=cycCur+9+Math.floor(Math.random()*4);setTimeout(()=>{if(playing)stEl.textContent='판정 중 · 정상'},2500);break}
        steps.forEach((s,j)=>{s.classList.toggle('on',j===k);if(j<k)s.classList.add('done')});steps[k].querySelector('p').innerHTML=fn();const pn=steps[k].parentNode;requestAnimationFrame(()=>pn.scrollTo({top:Math.max(0,steps[k].offsetTop+steps[k].offsetHeight-pn.clientHeight+12),behavior:'smooth'}))}}
    if(W&&H)draw()
  }
  function draw(){
    const mid=H*.66,amp=H*.42,band=.35*amp*.9
    ctx.clearRect(0,0,W,H)
    ctx.strokeStyle='rgba(255,255,255,.05)';ctx.lineWidth=1;for(let y=20;y<H;y+=28){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
    const b0=mid-.15*amp-band,b1=mid-.15*amp+band
    ctx.fillStyle='rgba(56,189,248,.08)';ctx.fillRect(0,b0,W,b1-b0)
    ctx.strokeStyle='rgba(56,189,248,.3)';ctx.setLineDash([4,6]);ctx.beginPath();ctx.moveTo(0,b0);ctx.lineTo(W,b0);ctx.moveTo(0,b1);ctx.lineTo(W,b1);ctx.stroke();ctx.setLineDash([])
    const first=Math.floor(off/CYC)
    for(let c=first;c<=first+Math.ceil(W/CYC)+1;c++){const x=c*CYC-off;ctx.strokeStyle='rgba(255,255,255,.08)';ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();ctx.font='600 9.5px JetBrains Mono';ctx.fillStyle='rgba(148,163,184,.7)';ctx.fillText('#'+(cyc+c),x+6,H-8)}
    ctx.lineWidth=2;ctx.lineJoin='round'
    let px=null,py=null
    for(let x=0;x<=W;x+=2){const gx=x+off,c=cyc+Math.floor(gx/CYC),ph=(gx%CYC)/CYC,v=wave(c,ph),y=mid-v*amp
      const badPt=c===anomCyc&&v>.15+.35*.9
      if(px!==null){ctx.strokeStyle=badPt?'#EF4444':'#38BDF8';ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(x,y);ctx.stroke()}
      px=x;py=y}
    const jx=W*.7;ctx.strokeStyle=playing?'rgba(52,211,153,.8)':'rgba(239,68,68,.9)';ctx.lineWidth=1.5;ctx.setLineDash([6,4]);ctx.beginPath();ctx.moveTo(jx,0);ctx.lineTo(jx,H);ctx.stroke();ctx.setLineDash([])
    ctx.font='700 9.5px JetBrains Mono';ctx.fillStyle=playing?'#6EE7B7':'#FCA5A5';ctx.fillText(playing?'JUDGE':'STOP',jx+6,14)
    if(!playing){const ax=(anomCyc-cyc)*CYC-off+CYC*.58;ctx.fillStyle='rgba(239,68,68,.12)';ctx.fillRect(ax,0,CYC*.24,H);ctx.font='700 10px JetBrains Mono';ctx.fillStyle='#FCA5A5';ctx.fillText('ANOMALY · +38%',ax+4,30)}
  }
  requestAnimationFrame(frame)
  onVisible($('#reflex-live .original-demo'),v=>{running=v;if(!v)last=0;else rs()})
}

/* ===== 3. CORTEX LIVE ===== */
{
  const chat=$('#cx-chat'),bar=$('#cx-bar'),lt=$('#cx-lt'),lv=$('#cx-lv'),k3=$('#cx-k3'),st=$('#cx-st')
  const wait=ms=>new Promise(r=>setTimeout(r,reduced?0:ms))
  let running=false,loopId=0
  function el(html,cls){const d=document.createElement('div');d.className='msg '+cls;d.innerHTML=html;chat.appendChild(d);while(chat.children.length>6)chat.firstChild.remove();return d}
  async function typing(ms){const d=document.createElement('div');d.className='typing';d.innerHTML='<i></i><i></i><i></i>';chat.appendChild(d);await wait(ms);d.remove()}
  async function user(t){const d=el('','u');for(let i=1;i<=t.length;i++){d.textContent=t.slice(0,i);await wait(26)}await wait(500)}
  async function agent(html,ms=900){await typing(ms);return el('<span class="who">CORTEX</span>'+html,'a')}
  async function run(id){
    chat.innerHTML='';bar.style.width='0';lt.textContent='대기 중';lv.textContent='';st.textContent='ONLINE'
    await wait(600);if(id!==loopId)return
    await agent('<b>접속 확인 — 오늘의 생산 브리핑입니다.</b><br>확인할 위험 <em>3건</em>: R-102 납기 D-2 (달성률 76%), 라인 B 재공 +42%, CNC-07 사이클 편차 상승. 무엇부터 볼까요?',700)
    await wait(1600);if(id!==loopId)return
    await user('R-102 이번 주 계획 달성률 어때?')
    const m=await agent('계획 <em>1,200</em> 대비 실적 <em>913</em> — 달성률 <em>76.1%</em>입니다. 원본 MES 실적 테이블에서 계산한 값이며, 잔여 287개는 현재 속도로 <em>D+3</em> 완료 예상입니다.<br><span class="why" onclick="this.parentNode.classList.toggle(\'open\')">▸ 계산 근거</span><table><tr><td>계획 수량 (MPS 9/29~10/3)</td><td>1,200</td></tr><tr><td>실적 (MES 완료 보고, 10/1 09:00)</td><td>913</td></tr><tr><td>달성률 = 실적 ÷ 계획</td><td>76.1%</td></tr><tr><td>일평균 완료 속도 (최근 5일)</td><td>96.3/일</td></tr></table>')
    await wait(1300);if(id!==loopId)return;m.classList.add('open');await wait(2400);if(id!==loopId)return
    await user('CNC-07 편차는 설비 온도 때문이야?')
    await agent('설비 온도 데이터가 <em>연결되어 있지 않아</em> 추정하지 않습니다.<div class="req">⚠ 데이터 요청: CNC-07 스핀들 온도 로그 (최근 7일) — 연결되면 편차와의 상관을 계산해 드립니다.</div>',1100)
    await wait(2400);if(id!==loopId)return
    await user('라인 B 재공 증가는 2차 검사 대기 때문이야. 검사 인원을 먼저 봐줘.')
    st.textContent='LEARNING';lt.textContent='의견 반영 → 원인 분석 → 조치';bar.style.width='45%'
    await agent('의견을 반영했습니다. 재공 증가의 원인을 <em>2차 검사 대기</em>로 분류하고, 조치 후보를 <em>검사 인원 배치 조정</em>으로 갱신했습니다.<div class="ok">✓ 학습 완료 · 회귀 검증 12/12 통과 — 기존 판단 결과는 변하지 않았습니다</div>',1400)
    bar.style.width='100%';lt.textContent='회귀 검증 통과';lv.textContent='12 / 12 ✓';k3.textContent=String(218+(id%9))
    await wait(1400);if(id!==loopId)return
    await agent('이렇게 쌓인 경험이 <em>디지털 두뇌</em>로 자라납니다. 내일 브리핑에는 라인 B 검사 대기 지표를 함께 보여드릴게요.',700)
    st.textContent='ONLINE'
    await wait(6000);if(id!==loopId)return
    run(id)
  }
  onVisible($('#cortex-live .original-demo'),v=>{if(v&&!running&&!reduced){running=true;run(++loopId)}else if(v&&reduced){chat.innerHTML='<p>계획 1,200개 대비 실적 913개 · 달성률 76.1%. 온도 기록을 추가로 요청합니다.</p>'}else if(!v&&running){running=false;loopId++}})
}

/* ===== BENCHMARK ===== */
{
  const stage=$('#bn-stage'),tabs=$$('#bn-tabs button'),st=$('#bn-st'),ttl=$('#bn-ttl')
  let running=false,loopId=0,cur=0,paused=false
  const resumeQueue=new Set()
  const wait=(ms,paint)=>new Promise(done=>{
    if(reduced){paint?.(1);done();return}
    const id=loopId
    let previous=performance.now(),elapsed=0
    const tick=now=>{
      if(id!==loopId){done();return}
      if(paused){
        resumeQueue.add(()=>{previous=performance.now();requestAnimationFrame(tick)})
        return
      }
      elapsed+=Math.max(0,now-previous)
      previous=now
      paint?.(Math.min(1,elapsed/ms))
      if(elapsed>=ms)done()
      else requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })
  function wake(){
    resumeQueue.forEach(resume=>resume())
    resumeQueue.clear()
  }
  const add=(html,cls)=>{
    const follow=stage.scrollHeight-stage.clientHeight-stage.scrollTop<30
    const d=document.createElement('div')
    d.className=cls
    d.innerHTML=html
    stage.appendChild(d)
    while(stage.children.length>9)stage.firstChild.remove()
    if(follow)stage.scrollTop=stage.scrollHeight
    return d
  }
  const msg=(html,cls)=>add(html,'msg '+cls)
  async function typing(ms){const d=add('<i></i><i></i><i></i>','typing');await wait(ms);d.remove()}
  async function user(t,id){const d=msg('','u');for(let i=1;i<=t.length;i++){if(id!==loopId)return;d.textContent=t.slice(0,i);await wait(28)}await wait(450)}
  function count(el,to,ms,fmt){
    return wait(ms,p=>{el.textContent=fmt(to*(1-Math.pow(1-p,3)))})
  }
  const n0=v=>Math.round(v).toLocaleString('en-US')
  function prog(t,ms){const w=add('<div class="r"><span>'+t+'</span><span class="ck"></span></div><div class="pb"><i></i></div><div class="r"><span>⏱ <span class="rd tm">0</span><span class="ff">⏩ 시간 압축</span></span><span>토큰 <span class="rd tk">0</span></span></div>','bn-work');const bar=w.querySelector('.pb i');wait(ms,p=>{bar.style.width=p*100+'%'});return w}
  function setTab(k){cur=k;tabs.forEach((b,i)=>{b.setAttribute('aria-pressed',i===k);b.classList.toggle('on',i===k);const bar=b.querySelector('i');bar.style.transition='none';bar.style.width='0'})}
  function tabTimer(ms){const bar=tabs[cur].querySelector('i');wait(ms,p=>{bar.style.width=p*100+'%'})}
  const SCN=[
    async id=>{st.textContent='WAITING';ttl.textContent='① P사식 온톨로지 + 온프레미스 LLM';tabTimer(15500)
      add('대기 중 — 질문이 있어야 시작합니다','bn-note');await wait(1100);if(id!==loopId)return
      await user('10일치 작업이력에 생산 이슈가 있나요?',id);if(id!==loopId)return
      st.textContent='SCANNING';const w=prog('원본 행 처음부터 재탐색 · 청크 <b class="ch">0</b>/224',4200)
      await Promise.all([count(w.querySelector('.ch'),224,4200,n0),count(w.querySelector('.tm'),81,4200,v=>Math.round(v)+'분'),count(w.querySelector('.tk'),6520863,4200,n0)]);if(id!==loopId)return
      await typing(700);if(id!==loopId)return;msg('<span class="who">ONTOLOGY QA</span>가장 중요한 이슈는 <b>외단R가공(정삭) LOT …0115의 약 45시간 지연</b>입니다. 표준시간 <b>#VALUE!</b> 데이터 오류도 확인됩니다.','a')
      await wait(1300);if(id!==loopId)return;st.textContent='DONE';add('✕ 실제 이슈 3건 중 0건 · 최근 데이터만 봐도 0 / 3','bn-verdict bad');await wait(3600)},
    async id=>{st.textContent='WAITING';ttl.textContent='② A사 최상위 LLM + 온톨로지 · 외부 API';tabTimer(15000)
      add('<i>XLSX</i><span>작업이력_이슈발생일.xlsx · 8,583행 · 약 34만 토큰</span>','bn-file');await wait(900);if(id!==loopId)return
      add('⚠ 공장 작업이력 전체가 외부 서버로 전송됩니다','bn-warn');await wait(1100);if(id!==loopId)return
      await user('이 데이터에 생산 이슈가 있나요?',id);if(id!==loopId)return
      st.textContent='REASONING';const w=prog('추론 중 · 회당 약 $3.5',2800)
      await Promise.all([count(w.querySelector('.tm'),12,2800,v=>Math.round(v)+'분'),count(w.querySelector('.tk'),337000,2800,n0)]);if(id!==loopId)return
      await typing(600);if(id!==loopId)return;msg('<span class="who">LLM</span>있습니다. 가장 중요한 이슈는 <b>제품 B 폴리싱(정삭)의 대량·반복 재작업</b>입니다. 하루 40행 중 39행이 재작업이며…','a')
      await wait(1300);if(id!==loopId)return;st.textContent='DONE';add('△ 가장 큰 패턴만 지목 · 공정 중단·납기 위험 놓침 · 핵심 이슈 1순위 2 / 9','bn-verdict mid');await wait(3600)},
    async id=>{st.textContent='AUTO BRIEF';ttl.textContent='③ EXPAI Digital Brain · 온프레미스 35B-MoE';tabTimer(21000)
      add('07:30 자동 브리핑 · 10일치 60,189행 → 이벤트 3,048건 정리 완료 · 질문 없음','bn-note');await wait(900);if(id!==loopId)return
      add('<span class="tg" style="background:#DC2626">공정 중단</span><b>제품 C 기준홀 가공</b> — LOT …0013 Terminated<small>근거: 이벤트 EV-000007 · 원본 행 1665</small>','bn-al').style.borderLeftColor='#DC2626';await wait(700);if(id!==loopId)return
      add('<span class="tg" style="background:#EA580C">납기 위험</span><b>제품 A 세정</b> — 678분 체류 (정상 중앙값 30분)<small>근거: 이벤트 EV-000108 · 원본 행 3595</small>','bn-al').style.borderLeftColor='#EA580C';await wait(700);if(id!==loopId)return
      add('<span class="tg" style="background:#7C3AED">반복 재작업</span><b>제품 B 폴리싱(정삭)</b> CMP-03 — 재작업 127 LOT<small>과거 사례 연결 · 신뢰도 0.79</small>','bn-al').style.borderLeftColor='#7C3AED';await wait(1300);if(id!==loopId)return
      await user('반복 재작업 근거 보여줘',id);if(id!==loopId)return
      await typing(500);if(id!==loopId)return;add('<b>근거 — 제품 B 폴리싱(정삭) · Evidence Fusion 0.79</b><div><span>원본 행</span><span>행 2569 · 9/7 10:32→10:34 · CMP-03 · 재작업 Y</span></div><div><span>정상 범주</span><span>중앙값 56분 ~ p90 273분 · 재작업 47회 반복</span></div><div><span>과거 사례</span><span>EP-001 — 소재불량·셋팅미흡 → 정삭 반복 보정</span></div>','bn-ev')
      await wait(1100);if(id!==loopId)return;st.textContent='ON-PREMISE';add('✓ 묻기 전에 3 / 3 · 판단 16초 · 공장 밖 반출 0','bn-verdict good');await wait(7500)}]
  const bars=$$('#bn-bars .tr i')
  const pause=$('#bn-pause')
  async function run(id,k){
    while(id===loopId){
      setTab(k)
      stage.replaceChildren()
      await SCN[k](id)
      if(id!==loopId||reduced)return
      k=(k+1)%3
    }
  }
  function start(i){
    loopId++
    wake()
    running=true
    paused=false
    pause.textContent='일시정지'
    run(loopId,i)
  }
  tabs.forEach((b,i)=>b.onclick=()=>start(i))
  pause.onclick=()=>{
    paused=!paused
    pause.textContent=paused?'재생':'일시정지'
    if(!paused){if(running)wake();else start(cur)}
  }
  if(reduced){
    pause.hidden=true
    stage.textContent='탭을 선택하면 각 조건의 결과를 확인할 수 있습니다.'
  }
  onVisible($('#bench'),v=>{
    if(v){
      bars.forEach(b=>b.style.width=b.dataset.w+'%')
      if(!running&&!paused&&!reduced)start(0)
    }else if(running&&!paused){
      running=false
      loopId++
      wake()
    }
  })
}
