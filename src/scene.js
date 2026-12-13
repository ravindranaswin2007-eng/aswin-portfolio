function startScene(canvas,stars,nebula,links,stage){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const ctx=canvas.getContext('2d'), sky=stars.getContext('2d'), lines=links.getContext('2d'), haze=nebula.getContext('2d');
 const pose=new Int16Array(Uint8Array.from(atob('__POSE_DATA__'),s=>s.charCodeAt(0)).buffer)
 const n=pose.length/5,tau=2*Math.PI,{sin,cos,min,max,sqrt,pow}=Math;
 let poseScale,poseY;
 let seed=312490;const rnd=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 const clamp=x=>min(1,max(x,0)),ease=x=>x*x*(3-2*x);
 const arr=()=>new Float32Array(n),x=arr(),y=arr(),z=arr(),energy=arr(),violet=arr(),bx=arr(),by=arr(),bz=arr(),j=arr(),radius=arr(),ang=arr(),tone=arr();
 for(let i=0;i<n;i++){
  const baseIndex=i*5;
  x[i]=pose[baseIndex]/10;y[i]=pose[baseIndex+1]/10;z[i]=pose[baseIndex+2]/10;
  energy[i]=pose[baseIndex+3]/1000;violet[i]=pose[baseIndex+4]/1000;
  j[i]=rnd();radius[i]=108+rnd()*314;ang[i]=rnd()*tau;
  // Sample the two hemispheres over one curved surface. A warped cell
  // boundary cuts shallow grooves into each side of the particle cloud.
  const side=i%2?1:-1, u=rnd()*tau,b=rnd()*2-1,q=sqrt(1-b*b),p=q*sin(u),a=Math.abs(q*cos(u));
  let xx=side*(a*224+7)*(1+.10*b-.08*b*b),yy=b*259
  let xx1=xx+15*sin(yy*.037)+8*sin(yy*.071+xx*.038)+6*cos(xx*.063-yy*.062);
  let yy1=yy+11*cos(xx*.04+yy*.034)+6*sin(yy*.084-xx*.092);
  let nearest=1e7,next=1e7;
  for(let k=0;k<64;k++){
   let cx=69*((k%8)-3.5)+20*cos(k*331.42),cy=80*((k>>3)-3.5)+22*sin(k*423.5);
   let dist=(xx1-cx)**2+(yy1-cy)**2;
   if(dist<nearest){next=nearest;nearest=dist}else if(dist<next)next=dist
  }
  const d=min(.5*(sqrt(next)-sqrt(nearest)),a*165), groove=Math.exp(-d*d*.008),w=1-.105*groove-.018*rnd()
  bx[i]=xx*w+sin(yy*.04)*3.4;
  by[i]=yy*w-15;
  bz[i]=(p*183-34*Math.exp(-a*a*170))*w;
  tone[i]=(.065+(.53+.43*pow(cos(d*.078),2))*(1-.96*groove))*(.82+.22*p)*(.44+rnd()*.83)
 }
 let W,H,D,side,size,pixels,scale,py;
 const mid=()=>stage.getBoundingClientRect();
 const starsData=Array.from({length:2150},()=>[rnd(),rnd(),rnd(),rnd(),rnd()]);
 let target=0,progress=0,dx=0,dy=0,pointerX=0,pointerY=0,dragAngle=0,spin=0,held=false,px,py0,last=0,mode=true;
 function glow(c,a,b,r,rgb,strength){
  const g=c.createRadialGradient(a,b,0,a,b,r);
  g.addColorStop(0,'rgba('+rgb+','+strength+')');g.addColorStop(.2,'rgba('+rgb+','+strength*.39+')');g.addColorStop(1,'rgba('+rgb+',0)');
  c.fillStyle=g;c.fillRect(a-r,b-r,r*2,r*2)
 }
 function spark(c,a,b,r,tint){
   glow(c,a,b,r*6,'141,105,255',.25)
   c.fillStyle=tint;c.beginPath();c.moveTo(a,b-r*1.6);
   for(const [xx,yy] of [[1,0],[0,1.6],[-1,0],[0,-1.6]])c.quadraticCurveTo(a,b,a+xx*r,b+yy*r)
   c.fill()
 }
 function background(){
   seed=47283;sky.clearRect(0,0,W,H);
   const small=W<650;
   for(let i=0;i<(small?750:1930);i++){
    const [a,b,d,e,f]=starsData[i];let size=.4+d**6*1.45;
    sky.fillStyle='rgba('+(f>.75?'150,122,255':'218,212,255')+','+(.09+e**3*.66)+')'
    if(e>.93&&size>1.7) spark(sky,a*W,b*H,1.3+d,'#e0d7ff');
    else sky.fillRect(a*W,b*H,size,size)
   }
   const s=min(W/1.2,H),cx=W/2,cy=H*.41;
   sky.globalCompositeOperation='lighter'
   for(let k=0;k<3;k++){
    const sign=k%2?1:-1;
    for(let i=0;i<4600;i++){
     const t=rnd()*tau,rad=1+(rnd()-rnd())*(rnd()*.44+.04);
     const xx=cos(t)*s*(.55+k*.06)*rad,yy=sin(t)*s*(.14+k*.021)*rad;
     const a=.28*sign+(k==2?-.12:0);
     const sx=cx+cos(a)*xx-sin(a)*yy,sy=cy+sin(a)*xx+cos(a)*yy;
     sky.fillStyle='rgba(157,132,255,'+(.018+rnd()**4*.33)*clamp(1-Math.abs(rad-1)*3)+')'
     const d=.35+rnd()**2*1.1;sky.fillRect(sx,sy,d,d)
    }
   }
   sky.globalCompositeOperation='source-over'
 }
 function fitPose(){
   const box=mid(),wide=H<=550&&W>H,small=W<=760;
   // Fit the complete figure, including both shoes, above the welcome text.
   const center=H*(wide?.44:small?.361:.351);
   const top=box.top+box.height*.5;
   const available=side-2*Math.abs(top-center);
   const height=min(H*(wide?.445:small?.493:.566),available*.89,W*.99);
   poseScale=height*910/(side*932);
   poseY=(center-top)*910/side;
 }
 function wires(){
   fitPose();
   lines.clearRect(0,0,W,H);seed=32340;
   const list=Array.from(document.querySelectorAll('.node:not([hidden]) .core')).map(node=>{
    const r=node.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})
   let center=W/2;
   for(let [ox,oy] of list){
    let sign=ox<center?1:-1;
    let path=[[ox,oy],[ox+sign*W*.07,oy+(rnd()-.5)*H*.1],[center-sign*side*.26,H*.404+(oy-H*.404)*.53],[center-sign*side*.11,H*.404+(oy-H*.404)*.2]]
    let g=lines.createLinearGradient(ox,oy,center,H*.4)
    g.addColorStop(0,'rgba(180,163,255,.56)');g.addColorStop(1,'rgba(144,125,235,0)');
    lines.strokeStyle=g;lines.lineWidth=.8;lines.beginPath();lines.moveTo(ox,oy)
    for(let k=1;k<path.length;k++)lines.lineTo(...path[k]);lines.stroke()
    let [a,b]=path[1];spark(lines,a,b,2.7,'#cbb9ff')
    let ax=a+sign*W*.04,ay=b+(rnd()-.5)*H*.16;
    lines.beginPath();lines.moveTo(a,b);lines.lineTo(ax,ay);lines.lineTo(...path[2]);lines.strokeStyle='rgba(173,156,235,.15)';lines.stroke()
    glow(lines,ax,ay,6,'137,105,255',.26);lines.fillStyle='#b4a5d9';lines.fillRect(ax-1,ay-1,2,2)
   }
 }
 function resize(){
  W=innerWidth;H=window.innerHeight;D=min(2,devicePixelRatio||1);
  for(let c of [stars,links]){c.width=W*D;c.height=H*D;c.getContext('2d').setTransform(D,0,0,D,0,0)}
  side=mid().width;size= min(1480,max(820,Math.round(side*1.65)));canvas.width=canvas.height=size;
  nebula.width=nebula.height=200;
  pixels=ctx.createImageData(size,size);scale=size/910;py=size*.5;
  background();wires();last=0
 }
 function update(t){
  requestAnimationFrame(update)
  if(document.hidden||document.querySelector('dialog[open]')||t-last<30)return
  if(reduced.matches&&last&&progress===target&&spin===dragAngle)return
  const dt=last?min(65,t-last):16;
  last=t;
  let time=reduced.matches?0:t*.001;
  progress=reduced.matches?target:progress+Math.sign(target-progress)*min(Math.abs(target-progress),dt/1460);
  const f=ease(progress),inv=1-f,midway=sin(f*Math.PI);
  dx+=(pointerX-dx)*.068;dy+=(pointerY-dy)*.068;
  spin+=reduced.matches?dragAngle-spin:(dragAngle-spin)*.16;
  if(Math.abs(spin-dragAngle)<.0001)spin=dragAngle;
  let yaw=spin+dx*.15+sin(time*.72)*.04+f*(.12+.29*sin(time*.38)),pitch=dy*.09+cos(time*.73)*.018+f*.19;
  const cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch),c=pixels.data;
  c.fill(0)
  const w=size,offset=.5*w;let bright=scale*1.02;
  const breath=1+.006*sin(time*1.4);
  const yawPose=.063*dx+.032*sin(time*.61),pitchPose=.046*dy+.02*sin(time*.43);
  const base=poseScale*inv, origin=poseY*inv;
  const poseRadius=clamp(poseScale*.9)*.65+.443;

  for(let i=0;i<n;i++){
   const r=j[i],theta=ang[i]+time*.18+f*2.2;
   const q=sin(theta+time*.48),spread=midway*(.36+.34*r)*radius[i];
   const xx=bx[i]+q*1.2,yy=by[i]+cos(theta+time*.56)*1.2,zz=bz[i];
   const ax=xx*cy+zz*sy,az=zz*cy-xx*sy,ay=yy*cp-az*sp,depth=ay*sp+az*cp;
   const perspective=1+(depth-100)*.00027;
   // Each point travels between two fixed endpoints. There is no image
   // plane or separate layer fading in as the animation runs backwards.
   const loose=violet[i]>.81;
   const flutter=loose?2.6+8*r:.42+.5*r;
   const u=x[i]+(z[i]-18)*yawPose+flutter*q;
   const v=y[i]+(z[i]-18)*pitchPose+flutter*cos(theta+time*.58);
   const X=offset+scale*(base*u+ax*perspective*breath*f+cos(theta)*spread);
   const Y=py+scale*(base*v+origin+ay*perspective*breath*f+sin(theta)*spread);
   const a=X|0,b=Y|0;if(a<2||b<2||a>w-4||b>w-4)continue;
   const light=energy[i]*(.95+.14*sin(time*(.82+1.5*r)+ang[i]));
   let val=inv*light+f*tone[i]*(1+.27*sin(yy*.025-time*1.75))*(.93+q*.085);
   val*=clamp((w-b)*.018)*clamp(b*.018)*clamp(min(a,w-a)*.014)
   const l=val*1.18,blue=inv*(violet[i]+.07)+f*(.33+r*.3);
   const cr=clamp(.76+.34*l-blue*.42)*255,cg=clamp(.71+.43*l-blue*.5)*255,cb=255;
   const dim=1.1+(r>.967?.6:0),rad=bright*dim*(f+inv*poseRadius);
   const k=1/(rad*rad);
   for(let iy=b-2;iy<=b+2;iy++){
    let y2=(iy-Y)**2*k;
    if(y2>1.85)continue;
    for(let ix=a-2;ix<=a+2;ix++){
     let r2=y2+(ix-X)**2*k;if(r2>1.85)continue;
     let power=1.85-r2,alpha=power*power*l*123,idx=(iy*w+ix)*4
     if(alpha>c[idx+3]){c[idx]=cr;c[idx+1]=cg;c[idx+2]=cb;c[idx+3]=alpha}
    }
   }
  }
  ctx.putImageData(pixels,0,0)
  haze.clearRect(0,0,200,200);haze.drawImage(canvas,0,0,200,200)
  if(progress!==target||mode!==(target===0)){
    document.documentElement.style.setProperty('--map',f)
    mode=target===0
  }
 }
 function set(m){
   if(target===Number(m))return;
   target=m?1:0;dragAngle=0;document.body.classList.toggle('map',!!m)
   document.querySelector('#switch span').textContent=m?'Back to portrait':'Explore mind map'
   document.querySelector('#switch').setAttribute('aria-pressed',!!m)
   if(reduced.matches)last=0
 }
 stage.onpointerdown=e=>{if(e.button!==0)return;px=e.clientX;py0=dragAngle;held=true;stage.setPointerCapture(e.pointerId)}
 window.addEventListener('pointermove',e=>{
   if(!reduced.matches){pointerX=(e.clientX/W-.5)*2;pointerY=(e.clientY/H-.5)*2}
   if(held&&target)dragAngle=py0+(e.clientX-px)/side*6.28;
   else if(held&&Math.abs(e.clientX-px)>30){set(true);px=e.clientX;py0=0}
 })
 stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=()=>{held=false;if(!target)dragAngle=0}
 window.addEventListener('wheel',e=>{if(!document.querySelector('dialog[open]')&&!e.ctrlKey&&Math.abs(e.deltaY)>12)set(e.deltaY>0)},{passive:true})
 let ty=0;
 stage.ontouchstart=e=>ty=e.touches[0].clientY;
 stage.ontouchend=e=>{const dd=e.changedTouches[0].clientY-ty;if(Math.abs(dd)>50)set(dd<0)}
 document.querySelector('#switch').onclick=()=>set(!target)
 window.addEventListener('resize',resize);resize();requestAnimationFrame(update)
 return {set,wires}
}
