'use strict';
window.createWallpaper=(desktop,canvas)=>{
  const ctx=canvas.getContext('2d'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const labels={torus:['FIG. 01 — TORUS','x = (R + r cos v) cos u'],fractal:['FIG. 02 — JULIA SET','z[n+1] = z[n]² + c(t)'],signals:['FIG. 03 — SIGNAL FIELD','f(t) = Σ a[n] sin(nωt + φ)'],particles:['FIG. 04 — PARTICLE FIELD','order / noise']};
  let type='torus',motion=false,frame=0,last=0,phase=0,w=1,h=1,rgb='77,105,64',pointerFrame=0;
  let pointerX=0,pointerY=0;
  const mesh=[];
  for(let ui=0;ui<100;ui++)for(let vi=0;vi<44;vi++){
    const u=ui*Math.PI*2/100,v=vi*Math.PI*2/44;
    mesh.push([(1.02+.43*Math.cos(v))*Math.cos(u),(1.02+.43*Math.cos(v))*Math.sin(u),.43*Math.sin(v)]);
  }
  const particles=Array.from({length:85},(_,i)=>({x:((i*73.37)%101)/101,y:((i*41.13)%103)/103,a:i*2.39996}))
    .flatMap(p=>[p,{x:1-p.x,y:1-p.y,a:p.a+Math.PI}]);
  // A Julia set has a fixed viewing plane but a changing complex parameter.
  // Staying on the cardioid boundary keeps its branching structure connected.
  const julia=[];
  for(let y=0;y<68;y++)for(let x=0;x<100;x++)julia.push([x/99*3.2-1.6,y/67*2.4-1.2,x/99-.5,y/67-.5]);
  function drawJulia(scale,cx,cy,t){
    const angle=2.2+Math.sin(t*.95)*.8;
    const cr=Math.cos(angle)*.5-Math.cos(2*angle)*.25;
    const ci=Math.sin(angle)*.5-Math.sin(2*angle)*.25;
    const limit=Math.round(33+10*Math.sin(t*.87+.7));
    const shades=Array.from({length:limit+1},(_,n)=>`rgba(${rgb},${n===limit?.42:Math.min(.76,.14+n*.022)})`);
    for(const [x,y,px,py] of julia){
      let zr=x,zi=y,n=0;
      while(zr*zr+zi*zi<4&&n<limit){const next=zr*zr-zi*zi+cr;zi=2*zr*zi+ci;zr=next;n++;}
      if(n<4)continue;
      ctx.fillStyle=shades[n];
      ctx.fillText(n===limit?':':n>15?'+':'.',cx+px*scale*2.9,cy+py*scale*2.15);
    }
  }
  function draw(){
    ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);ctx.clearRect(0,0,w,h);
    const scale=Math.min(w*.245,h*.42),cx=w/2,cy=innerHeight/2-desktop.getBoundingClientRect().top,t=phase*.0001;
    ctx.font='9px monospace';ctx.textAlign='center';ctx.lineWidth=1;
    if(type==='torus'){
      const ax=.85+Math.sin(t*.9)*.12,ay=.3+t*1.4,ca=Math.cos(ax),sa=Math.sin(ax),cb=Math.cos(ay),sb=Math.sin(ay);
      // Fixed-size mesh, four depth buckets; no per-frame sorting or allocations.
      for(let band=0;band<4;band++){
        ctx.fillStyle=`rgba(${rgb},${.08+band*.105})`;
        for(const [x,y,z] of mesh){const yy=y*ca-z*sa,zz=y*sa+z*ca,xx=x*cb+zz*sb,depth=(-x*sb+zz*cb+1.6)/3.2;if(Math.min(3,Math.floor(depth*4))!==band)continue;ctx.fillText(band===3?'+':band===2?':':'.',cx+xx*scale,cy+yy*scale);}
      }
    }else if(type==='fractal'){
      drawJulia(scale,cx,cy,t);
    }else if(type==='signals'){
      for(let row=0;row<18;row++){
        ctx.strokeStyle=`rgba(${rgb},${.13+row%4*.035})`;ctx.beginPath();
        for(let i=0;i<=150;i++){const x=i/150;const envelope=Math.sin(x*Math.PI)**2;const y=cy+(row-8.5)*scale*.08+Math.sin(x*19+t*6+row*.19)*Math.cos(x*5-t*2)*scale*.32*envelope;i?ctx.lineTo(cx+(x-.5)*scale*3,y):ctx.moveTo(cx+(x-.5)*scale*3,y);}ctx.stroke();
      }
    }else{
      for(let i=0;i<particles.length;i++){
        const p=particles[i],x=cx+(p.x-.5)*scale*3+Math.sin(t*9+p.a)*22,y=cy+(p.y-.5)*scale*2.2+Math.cos(t*7+p.a)*18;
        const pair=Math.floor(i/2),size=pair%7===0?4:2.5;
        ctx.fillStyle=`rgba(${rgb},${.4+pair%5*.075})`;ctx.fillRect(x-size/2,y-size/2,size,size);
        if(pair%4===0){const q=particles[(i+18)%particles.length];ctx.strokeStyle=`rgba(${rgb},.16)`;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(cx+(q.x-.5)*scale*3+Math.sin(t*9+q.a)*22,cy+(q.y-.5)*scale*2.2+Math.cos(t*7+q.a)*18);ctx.stroke();}
      }
    }
  }
  function tick(time){frame=0;if(!motion||document.hidden)return;if(!last||time-last>=(type==='fractal'?150:90)){phase+=last?Math.min(time-last,200):0;last=time;draw();}frame=requestAnimationFrame(tick);}
  function schedule(){if(motion&&!document.hidden&&!frame)frame=requestAnimationFrame(tick);}
  function refresh(){rgb=getComputedStyle(document.documentElement).getPropertyValue('--art').trim();draw();}
  function setMotion(value){motion=!!value;document.documentElement.classList.toggle('wallpaper-static',!motion);last=0;if(!motion&&frame){cancelAnimationFrame(frame);frame=0;}schedule();}
  function setType(value){type=Object.hasOwn(labels,value)?value:'torus';const caption=document.querySelector('.wallpaper-caption');if(caption){[...caption.children].forEach((node,i)=>node.textContent=labels[type][i]);}canvas.dataset.background=type;draw();}
  // Move the canvas itself so cursor response stays cheap, including when animation is paused.
  function parallax(){pointerFrame=0;canvas.style.transform=`translate3d(${pointerX.toFixed(2)}px,${pointerY.toFixed(2)}px,0) rotate(${(pointerX*.025).toFixed(2)}deg)`;}
  document.addEventListener('pointermove',event=>{
    if(event.pointerType==='touch')return;
    const amount=reduced.matches?2:20;
    pointerX=Math.max(-1,Math.min(1,event.clientX/innerWidth*2-1))*amount;
    pointerY=Math.max(-1,Math.min(1,event.clientY/innerHeight*2-1))*amount*.7;
    if(!pointerFrame&&!document.hidden)pointerFrame=requestAnimationFrame(parallax);
  },{passive:true});
  document.documentElement.addEventListener('pointerleave',()=>{pointerX=pointerY=0;if(!pointerFrame)pointerFrame=requestAnimationFrame(parallax);});
  document.addEventListener('visibilitychange',()=>{document.documentElement.classList.toggle('page-hidden',document.hidden);if(document.hidden){if(frame)cancelAnimationFrame(frame);frame=0;last=0;}else schedule();});
  new ResizeObserver(()=>{w=desktop.clientWidth;h=desktop.clientHeight;canvas.width=Math.min(w,1600);canvas.height=Math.min(h,1000);canvas.style.transformOrigin=`${w/2}px ${innerHeight/2-desktop.getBoundingClientRect().top}px`;refresh();}).observe(desktop);
  return {refresh,setMotion,setType};
};
