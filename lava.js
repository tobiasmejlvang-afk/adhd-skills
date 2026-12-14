(() => {
 'use strict';
 // The rock faces are Voronoi polygons. Adjacent edges share the same break points.
 function field(w,h) {
   let seed=315;
   const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   const count=w>1.3*h?12:9,rows=Math.round(count*h/w),unit=w/count;
   const seeds=[];
   for(let j=0;j<rows;j++)for(let i=0;i<count;i++)seeds.push([(i+.1+rand()*.78)*unit,(j+.1+rand()*.78)*h/rows]);
   return seeds.map(([x,y])=>{
     let poly=[[-3,-3],[w+3,-3],[w+3,h+3],[-3,h+3]];
     for(const [a,b] of seeds){
       const dx=a-x,dy=b-y;
       if(dx===0&&dy===0||Math.hypot(dx,dy)>unit*3.1)continue;
       const side=p=>(p[0]-(x+a)*.5)*dx+(p[1]-(y+b)*.5)*dy;
       const q=[];
       for(let i=0;i<poly.length;i++){
         const u=poly[i],v=poly[(i+1)%poly.length],r=side(u),s=side(v);
         if(r<=0)q.push(u);
         if((r>0)!==(s>0))q.push([u[0]+(v[0]-u[0])*r/(r-s),u[1]+(v[1]-u[1])*r/(r-s)]);
       }
       poly=q;
     }
     const path=new Path2D();
     poly.forEach(([a,b],i)=>{
       const [p,q]=poly[(i+1)%poly.length];
       if(i===0)path.moveTo(a-x,b-y);
       const jitter=.098*Math.sin((a+p)*.63+(q+b)*.23)*Math.sign(p-a||q-b);
       path.lineTo((a+p)/2+(b-q)*jitter-x,(b+q)/2+(p-a)*jitter-y);path.lineTo(p-x,q-y);
     });
     path.closePath();
     return {x,y,path,unit,tone:rand()*15|0,angle:rand()*1.5-.75,heat:0};
   });
 }
 window.createLava=(host,api)=>{
   const c=document.createElement('canvas'),ctx=c.getContext('2d',{alpha:false});
   c.className='stone-ground';c.tabIndex=0;c.setAttribute('role','application');
   c.setAttribute('aria-label','Lavasten. Brug piletasterne og mellemrum til at varme stenene.');
   host.append(c);
   let w=0,h=0,stones=[],embers=[],raf=0,prev=0,dead=false;
   const hold=new Map(),cursor={x:.5,y:.5};
   function resize(){
     const d=Math.min(devicePixelRatio,2);
     if(dead||!c.clientWidth||!c.clientHeight)return;
     const oldW=w,oldH=h;
     w=c.clientWidth;h=c.clientHeight;c.width=Math.round(w*d);c.height=Math.round(h*d);
     ctx.setTransform(d,0,0,d,0,0);
     const old=stones;
     stones=field(w,h);
     if(!old.length)initial();
     else {
       // Preserve both a cold reset and the warm path on a change of orientation.
       for(const s of stones) {
         let nearest=Infinity;
         for(const p of old){
           const distance=(s.x/w-p.x/oldW)**2+(s.y/h-p.y/oldH)**2;
           if(distance<nearest){nearest=distance;s.heat=p.heat;s.touched=p.touched}
         }
       }
       for(const e of embers){e.x*=w/oldW;e.y*=h/oldH}
     }
     request();
   }
   function initial(){
     for(const s of stones){
       const u=s.x/w,v=s.y/h;
       s.heat=Math.max(0,1.04-Math.abs(v-(.48+.17*Math.sin(7*u)))*4.8-Math.abs(u-.5)*.8);
     }
   }
   function heat(x,y,radius){
     let fresh=false;
     for(const s of stones){
       const f=Math.max(0,1.45-Math.hypot(s.x-x,s.y-y)/(s.unit*radius));
       if(f>.8&&s.heat<.35)fresh=true;
       s.heat=Math.min(1,Math.max(f,s.heat));
     }
     if(fresh)api.feedback('lava',Math.max(0,Math.min(7,Math.floor(x/w*8))),Math.min(1,radius*.55));
   }
   function request(){if(!dead&&!raf)raf=requestAnimationFrame(draw)}
   function draw(now){
     raf=0;if(dead||!w||!h||document.hidden)return;
     const dt=prev?Math.min(.09,(now-prev)/1000):1/60;prev=now;
     let running=[...hold.values()].some(p=>now-p.start<940);
     for(const {x,y,start} of hold.values())heat(x*w,y*h,1.05+Math.min(1,(now-start)/930)*1.5);
     ctx.fillStyle='#140b07';ctx.fillRect(0,0,w,h);
     for(const s of stones){
       const t=s.heat;
       if(t<.001)continue;
       const radius=s.unit*.98;
       const glare=ctx.createRadialGradient(s.x,s.y,0,s.x,s.y,radius);
       glare.addColorStop(0,'#fff6b0');glare.addColorStop(.59,'#ffb20e');glare.addColorStop(.86,'#fc4805');glare.addColorStop(1,'#ff470000');
       ctx.globalAlpha=Math.min(1,t*1.5);ctx.fillStyle=glare;ctx.fillRect(s.x-radius,s.y-radius,2*radius,2*radius);
     }
     ctx.globalAlpha=1;
     const decay=[.31,.91,0][api.variant];
     for(const s of stones){
       const {x,y,path,angle,unit,tone,heat:t}=s;
       const scale=.973-.116*t+(api.reduced()?0:.013*t*Math.sin(now*.004+x));
       ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
       const h=unit*.53;
       const g=ctx.createLinearGradient(-h*angle,-h,h*angle,h);
       const base=37+tone;
       const color=val=>'rgb('+Math.round(val+t*44)+','+Math.round(val+t*4)+','+(val+3)+')';
       g.addColorStop(0,color(base+18));g.addColorStop(.28,color(base+4));g.addColorStop(1,color(base-20));
       ctx.fillStyle=g;ctx.fill(path);
       ctx.clip(path);ctx.lineJoin='round';
       const rim=ctx.createLinearGradient(-h*.2,-h,h*.5,h);
       rim.addColorStop(0,'rgba(255,235,215,'+(.35+.38*t)+')');rim.addColorStop(.53,'rgba(255,105,24,'+(.032+.6*t)+')');rim.addColorStop(1,'rgba(2,1,1,.76)');
       ctx.lineWidth=Math.max(3,unit*.1);ctx.strokeStyle=rim;ctx.stroke(path);
       if(t>.02){
         ctx.strokeStyle='rgba(255,88,0,'+t*.89+')';ctx.lineWidth=2+2*t;ctx.shadowColor='#ff5a00';ctx.shadowBlur=10*t;ctx.stroke(path);
       }
       ctx.restore();
       if(t>0&&decay&&(hold.size||s.touched)){
         s.touched=true;s.heat=Math.max(0,s.heat-dt*decay);running=true;
       }
     }
     if(api.reduced())embers=[];
     for(const e of embers){
       e.vy+=dt*50;e.y+=e.vy*dt;e.x+=e.vx*dt;e.life-=dt;
       if(e.life<=0)continue;
       ctx.globalAlpha=Math.min(1,e.life*2);
       ctx.beginPath();ctx.arc(e.x,e.y,e.r,0,7);ctx.fillStyle='#ffc162';ctx.shadowColor='#ff6c00';ctx.shadowBlur=6;ctx.fill();
       ctx.globalAlpha=1;ctx.shadowBlur=0;running=true;
     }
     embers=embers.filter(e=>e.life>0);
     if(c.matches(':focus-visible')){
       ctx.beginPath();ctx.arc(w*cursor.x,h*cursor.y,13,0,7);ctx.lineWidth=2;ctx.strokeStyle='#fff7e2';ctx.stroke();
     }
     if(running)request();else prev=0;
   }
   function move(e,down){
     if(dead||!w||!h)return;
     const r=c.getBoundingClientRect(),unit=n=>Math.min(1,Math.max(0,n)),x=unit((e.clientX-r.left-c.clientLeft)/w),y=unit((e.clientY-r.top-c.clientTop)/h);
     const p=hold.get(e.pointerId);
     if(!down&&!p)return;
     if(p){
       const n=Math.min(40,Math.ceil(Math.hypot((x-p.x)*w,(y-p.y)*h)/16));
       for(let i=0;i<n;i++)heat((p.x+(x-p.x)*i/n)*w,(p.y+(y-p.y)*i/n)*h,1);
     }
     if(!api.reduced()&&embers.length<30&&(down||Math.random()>.45))for(let k=0;k<(down?6:1);k++){
       embers.push({x:x*w,y:y*h,vx:(Math.random()-.5)*68,vy:-40-Math.random()*53,r:.7+Math.random()*1.25,life:.27+Math.random()*.54});
     }
     hold.set(e.pointerId,{x,y,start:p&&Math.abs(x-p.x)+Math.abs(y-p.y)<.008?p.start:performance.now()});
     heat(x*w,y*h,1.1);for(const s of stones)s.touched=true;request();
   }
   c.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();c.setPointerCapture(e.pointerId);move(e,true)};
   c.onpointermove=e=>move(e,false);
   c.onlostpointercapture=c.onpointerup=c.onpointercancel=e=>hold.delete(e.pointerId);
   c.onfocus=request;c.onblur=()=>{hold.delete(-1);request()};
   c.onkeydown=e=>{
     if(!['ArrowLeft','ArrowUp','ArrowDown','ArrowRight',' ','Enter'].includes(e.key))return;e.preventDefault();
     cursor.x=Math.min(.98,Math.max(.02,cursor.x+((e.key==='ArrowRight')-(e.key==='ArrowLeft'))*.073));
     cursor.y=Math.min(.98,Math.max(.02,cursor.y+((e.key==='ArrowDown')-(e.key==='ArrowUp'))*.1));
     if(e.key===' '||e.key==='Enter'||hold.has(-1)){
       hold.set(-1,{...cursor,start:hold.get(-1)?.start||performance.now()});heat(cursor.x*w,cursor.y*h,1.4);
       for(const s of stones)s.touched=true;
     }
     request();
   };
   c.onkeyup=e=>{if(e.key===' '||e.key==='Enter')hold.delete(-1)};
   const clear=()=>{hold.clear();prev=0;if(!document.hidden)request()};
   document.addEventListener('visibilitychange',clear);
   window.addEventListener('blur',clear);
   const observer=new ResizeObserver(resize);observer.observe(c);resize();
   return {paint:request,reset(){embers=[];hold.clear();stones.forEach(s=>s.heat=0);request()},destroy(){dead=true;document.removeEventListener('visibilitychange',clear);window.removeEventListener('blur',clear);observer.disconnect();cancelAnimationFrame(raf);hold.clear();c.onfocus=c.onblur=null}};
 };
})();
