// Original, keyframed two-link cricket swing. All dimensions are in pitch coordinates.
(() => {
  'use strict';
  const root=document.documentElement;
  const intro=document.getElementById('intro');
  const canvas=document.getElementById('pitch');
  const g=canvas.getContext('2d');
  const sound=document.getElementById('sound');
  const replay=document.getElementById('replay');
  const skip=document.getElementById('skip-intro');
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  const TAU=Math.PI*2, sin=Math.sin,cos=Math.cos,rad=Math.PI/180;
  const clamp=v=>Math.max(0,Math.min(1,v));
  const ease=u=>u*u*(3-2*u);
  const lerp=(a,b,t)=>a+(b-a)*t;
  const blue='#1043b6',light='#68d1ff',dark='#031435',green='#c0ff39';
  let audio, ambience, master;
  function initSound(){
    const AC=window.AudioContext||window.webkitAudioContext;
    audio=new AC();
    master=audio.createGain();
    master.gain.value=0;
    master.connect(audio.destination);
    const noise=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate);
    const samples=noise.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
    ambience=audio.createGain();
    ambience.gain.value=.065;
    ambience.connect(master);
    for (const [hz,q] of [[430,.7],[975,3],[1580,4]]){
      const src=audio.createBufferSource();
      const filter=audio.createBiquadFilter();
      filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=q;
      src.buffer=noise;src.loop=true;
      src.connect(filter).connect(ambience);
      src.start(0,Math.random()*3);
    }
    const lfo=audio.createOscillator(),depth=audio.createGain();
    lfo.frequency.value=.24;depth.gain.value=.012;
    lfo.connect(depth).connect(ambience.gain);lfo.start();
  }
  sound.onclick=async()=>{
    try {
      if(!audio)initSound();
      await audio.resume();
      const on=sound.getAttribute('aria-pressed')!=='true';
      master.gain.setTargetAtTime(on?.67:0,audio.currentTime,.09);
      sound.setAttribute('aria-pressed',String(on));
      sound.title=on?'Mute stadium sound':'Turn on stadium sound';
    } catch {
      sound.title='Audio unavailable on this device';
      sound.disabled=true;
    }
  };
  function crack(){
    if(!audio || sound.getAttribute('aria-pressed')!=='true')return;
    const now=audio.currentTime;
    for(const f of [190,525,1380,2020]){
      const tone=audio.createOscillator(),level=audio.createGain();
      tone.frequency.setValueAtTime(f,now);
      tone.frequency.exponentialRampToValueAtTime(f*.48,now+.09);
      level.gain.setValueAtTime(f<600?.24:.085,now);
      level.gain.exponentialRampToValueAtTime(.0001,now+.13);
      tone.connect(level).connect(master);
      tone.start(now);tone.stop(now+.14);
    }
    ambience.gain.setTargetAtTime(.37,now,.1);
    ambience.gain.setTargetAtTime(.065,now+.66,.55);
  }
  document.addEventListener('visibilitychange',()=>{
    if(!audio)return;
    if(document.hidden)audio.suspend();
    else if(sound.getAttribute('aria-pressed')==='true')audio.resume();
  });

  function path(d,fill,stroke,width=1){
    const p=new Path2D(d);
    if(fill){g.fillStyle=fill;g.fill(p);}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(p);}
  }
  function line(x1,y1,x2,y2,width,colour){
    g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);
    g.strokeStyle=colour;g.lineWidth=width;g.stroke();
  }
  function oval(x,y,rx,ry,colour){
    g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fillStyle=colour;g.fill();
  }
  function gradient(x,y,xx,yy,...colours){
    const fill=g.createLinearGradient(x,y,xx,yy);
    colours.forEach((c,i)=>fill.addColorStop(i/(colours.length-1),c));
    return fill;
  }
  function glow(x,y,r,c){
    const fill=g.createRadialGradient(x,y,0,x,y,r);
    fill.addColorStop(0,c);fill.addColorStop(1,'transparent');
    oval(x,y,r,r,fill);
  }
  // Time, hands, bat rotation, shoulder, hip, front ankle and helmet angle.
  const keys=[
    [0,81,317,43,83,246,111,349,54,8],
    [190,109,291,-10,80,249,114,351,54,10],
    [370,131,281,-66,79,251,118,352,48,12],
    [465,104,295,-16,78,251,113,351,29,10],
    [550,45,315,54,73,254,105,352,12,7],
    [640,-16,299,134,69,252,94,351,-2,0],
    [734,-29,233,202,66,243,89,347,-3,11],
    [855,18,169,267,75,229,84,337,-3,23],
    [1020,111,143,331,95,225,82,332,-3,30],
    [1190,137,151,353,104,226,80,334,-3,31],
    [1530,142,161,350,106,225,79,333,-3,30]
  ];
  function sample(t){
    let i=1;
    while(i<keys.length-1 && t>keys[i][0])i++;
    const a=keys[i-1],b=keys[i],prev=keys[Math.max(i-2,0)],next=keys[Math.min(i+1,keys.length-1)];
    const u=clamp((t-a[0])/(b[0]-a[0]));
    return a.map((v,j)=>lerp(v,b[j],ease(u))+.5*u*(1-u)*((b[j]-prev[j])*(1-u)-(next[j]-v)*u));
  }
  function limb(x,y,xx,yy,w,ww,fill,rim){
    const a=Math.atan2(yy-y,xx-x),dx=sin(a),dy=-cos(a);
    path('M'+(x+dx*w)+' '+(y+dy*w)+' L'+(xx+dx*ww)+' '+(yy+dy*ww)+' L'+(xx-dx*ww)+' '+(yy-dy*ww)+' L'+(x-dx*w)+' '+(y-dy*w)+'Z',fill);
    oval(x,y,w,w,fill);oval(xx,yy,ww,ww,fill);
    if(rim)line(x-dx*w,y-dy*w,xx-dx*ww,yy-dy*ww,2,rim);
  }
  function leg(x,y,kx,ky,foot,end,back){
    const fill=back?'#061b4a':'#113f9e';
    limb(x,y,kx,ky,26,19,fill,light);
    line(x+9,y+5,kx+8,ky,8,back?'#0b276a':'#092760');
    limb(kx,ky,foot,end,20,12,fill);
    g.save();g.translate(kx,ky);g.rotate(Math.atan2(kx-foot,end-ky));
    g.scale(1,Math.hypot(kx-foot,end-ky)/98);
    path('M-17 -15 Q-4 -23 17 -13 L18 7 13 91Q5 99 -13 94 L-19 10Z',gradient(-22,0,19,0,'#e2f7ff','#4475c5','#102859','#071531'),'#a5dbff',1.2);
    line(-16,6,12,5,3,'#8faadc');
    for(let n=-11;n<9;n+=6)line(n,14,n+2,83,2,'#c4e9ff91');
    line(5,24,16,25,6,'#03102b');line(5,65,13,65,5,'#03102b');
    g.restore();
    g.save();g.translate(foot,end);if(back)g.rotate((end-518)*.018);
    path('M-15 -4 L-28 5 Q-46 5 -44 16 L14 16 L14 -4 Z','#c5edff','#03132c',2);
    line(-43,14,13,14,4,'#184082');
    path('M-25 7 -8 8 6 1 -6 12 -26 11Z',blue);
    g.restore();
  }
  function arm(x,y,hx,hy,side){
    const dx=hx-x,dy=hy-y,d=Math.max(1,Math.hypot(dx,dy));
    const h=Math.sqrt(Math.max(15,56*56-d*d*.25))*side;
    const ex=(x+hx)*.5-dy/d*h,ey=(y+hy)*.5+dx/d*h;
    limb(x,y,ex,ey,16,11,'#562e2a','#efbc93');
    limb(ex,ey,hx,hy,12,8,gradient(ex,ey,hx,hy,'#95523b','#391e24'),'#ffce94');
    limb(x,y,lerp(x,ex,.61),lerp(y,ey,.61),19,16,blue,'#a0cfff');
    const px=lerp(x,ex,.65),py=lerp(y,ey,.65);
    const theta=Math.atan2(ey-y,ex-x);
    line(px-sin(theta)*15,py+cos(theta)*15,px+sin(theta)*15,py-cos(theta)*15,3,green);
    line(hx,hy,lerp(hx,ex,.29),lerp(hy,ey,.29),21,'#84a0c7');
  }
  function helmet(x,y,angle){
    g.save();g.translate(x,y);g.rotate(angle*rad);
    path('M13 8 20 38 -2 35 -6 26 -20 26 -26 15 -32 14 -25 -5 7 -17Z','#532d25','#d19265',1.4);
    path('M-28 -2 Q-31 -29 -3 -31 Q26 -31 28 -6 L27 13 9 21 0 18 -4 -1 -28 -1 -41 2 -41 -2Z',gradient(-25,-24,17,19,'#598dd7','#0e2b59','#020a19','#102951'),'#8ed4ff',2);
    path('M-20 -18 Q-9 -32 10 -26 L-2 -25Z','#e2fbff');
    oval(3,7,8,10,'#0f2545');
    path('M5 8 -37 7 -31 25 -21 31 -5 26 5 8 M-35 15 -1 15 M-31 21 -3 21 M-21 9 -17 29',null,'#9db7ce',1.8);
    g.restore();
  }
  function bat(x,y,a){
    g.save();g.translate(x,y);g.rotate(a*rad);
    line(-21,0,63,0,8,'#0a1625');line(-21,-3,62,-3,2,green);
    path('M40 -4 L48 -11 157 -11 Q163 -10 163 0 Q163 10 157 11 L48 11 40 4Z',gradient(0,-11,0,11,'#fffde5','#d8ae74','#fff2c8','#ab7136'),'#ffe8be',1.3);
    path('M48 -9 96 -9 81 3 48 6Z','#103267');
    path('M81 5 99 -9 106 -9 89 5Z',green);
    line(50,9,160,9,2,'#92612e');
    for(const offset of [-9,10]){
      oval(offset,0,12,14,'#0b2754');
      for(let j=-7;j<=7;j+=4.5)line(offset+j,-10,offset+j,4,4,'#f1fbff');
      line(offset-6,4,offset+5,9,5,'#9cc9fc');
    }
    g.restore();
  }
  function batter(t) {
    const [,x,y,a,sx,sy,hx,hy,foot,tilt]=sample(t);
    const stride=ease(clamp((t-330)/310));
    const turn=ease(clamp((t-560)/420));
    leg(hx+14,hy+2,163-turn*37,423,172,518-15*turn,true);
    leg(hx-17,hy+2,42-stride*32,424-turn*10,foot,518,false);
    arm(sx-16,sy,x-9*cos(a*rad),y-9*sin(a*rad),1);
    g.save();g.translate(hx,hy);g.rotate(Math.atan2(sx-hx,hy-sy));
    path('M-32 5 -32 -32 Q-45 -72 -33 -106 Q-25 -119 0 -118 Q26 -118 35 -102 L36 -84 27 -41 33 -1 Q8 9 -32 5Z',gradient(-39,0,35,0,'#247df9','#0b3bab','#02206a','#0b4bdd'),'#70bdff',1.6);
    path('M-28 -22 22 -32 -28 -15 M30 -42 7 -34 29 -37 M-31 -70 -15 -39 -34 -53','#051e63');
    line(-29,-2,30,-4,5,dark);
    g.font='700 35px Barlow, sans-serif';g.textAlign='center';g.fillStyle='#e7f6ff';g.fillText('06',-2,-50);
    g.restore();
    helmet(sx-18,sy-38,tilt);
    arm(sx+21,sy+1,x+8*cos(a*rad),y+8*sin(a*rad),-1);
    bat(x,y,a);
  }
  const impact=640;
  const contact={x:-16+137*cos(134*rad),y:299+137*sin(134*rad)};
  function position(t){
    if(t<impact){
      const bounce=t<366;
      const v=bounce?t/366:(t-366)/(impact-366);
      return {x:contact.x+(t-impact)*.963,y:(bounce?lerp(330,525,v):lerp(525,contact.y,v))-32*v*(1-v),r:8};
    }
    const u=(t-impact)/480;
    return {x:contact.x-u*392,y:contact.y-669*u+183*u*u,r:8+u*6};
  }
  function cricketBall(t){
    const {x,y,r}=position(t);
    for(let i=13;i>=1;i--){
      const prev=position(Math.max(t>impact?impact:0,t-i*6));
      line(prev.x,prev.y,x,y,r*.55,'#dcf8ff13');
    }
    glow(x,y,r*2.7,'#a3d8ffa8');oval(x,y,r,r,'#fffbea');
    g.save();g.translate(x,y);g.rotate(t*.024);
    path('M-1 -7 Q6 0 -1 7',null,'#d33b38',1.7);
    g.restore();
  }
  function draw(t){
    const W=canvas.width,H=canvas.height;
    const unit=Math.min(H/600,W/665);
    const origin=W*.545;
    const base=H*.9-534*unit;
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);
    g.setTransform(unit,0,0,unit,origin,base);
    g.lineCap='round';g.lineJoin='round';
    glow(90,270,301,'#1586f487');
    oval(100,536,226,8,'#00071985');
    for(let x=224;x<=256;x+=16)line(x,383,x,534,5.5,'#beebfe');
    line(222,380,258,380,3,green);
    if(t>525 && t<1130){
      const fade=1-clamp((t-802)/328);
      for(let i=0;i<16;i++){
        const [,x,y,a]=sample(t-i*6);
        const [,xx,yy,aa]=sample(t-i*6-6);
        line(x+155*cos(a*rad),y+155*sin(a*rad),xx+155*cos(aa*rad),yy+155*sin(aa*rad),(17-i)*.82,'rgba(192,255,57,'+(.57*fade*(1-i/16))+')');
      }
    }
    batter(t);
    if(t>impact){
      const u=clamp((t-impact)/460);
      g.globalAlpha=1-u;
      glow(contact.x,contact.y,126,'#fffec4');
      for(let i=0;i<36;i++){
        const x=cos(i*6.81)*(60+i%13*11),y=sin(i*6.81)*(60+i%11*13);
        line(contact.x+x*u,contact.y+y*u,contact.x+x*u*1.18,contact.y+y*u*1.18,2,i%2?green:'#fff');
      }
      g.globalAlpha=1;
    }
    cricketBall(t);
    if(t>853){
      const u=1-Math.pow(1-clamp((t-853)/338),4);
      const width=Math.min(W*.43,420*unit);
      g.setTransform(1,0,0,1,0,0);
      g.translate(origin-51*unit-width*.5-(1-u)*W*.3,H*(W<H?.32:.46));
      g.transform(1,0,-.21,1,0,0);g.globalAlpha=u;
      g.font='700 '+width*.96+'px Barlow, sans-serif';g.textBaseline='middle';g.textAlign='center';
      g.shadowColor='#061126';g.shadowBlur=22;
      g.fillStyle=green;g.fillText('SIX',0,0,width);
      g.shadowBlur=0;
      g.globalAlpha=1;
    }
  }

  let raf,timeout,done,explicit;
  function size(){
    const dpr=Math.min(devicePixelRatio,1.65);
    canvas.width=innerWidth*dpr;
    canvas.height=innerHeight*dpr;
  }
  function dispose(){
    intro.hidden=true;
    intro.classList.remove('leaving');
    document.dispatchEvent(new Event('inningschange'));
    if(explicit)replay.focus({preventScroll:true});
  }
  function finish(fast){
    cancelAnimationFrame(raf);
    clearTimeout(timeout);
    if(done) {dispose();return;}
    done=true;
    root.classList.remove('playing');
    document.querySelector('main').inert=false;
    document.querySelector('header').inert=false;
    document.getElementById('home').classList.add('opening');
    if(fast || reduce.matches)dispose();
    else {
      intro.classList.add('leaving');
      timeout=setTimeout(dispose,510);
    }
  }
  function start(fromButton=false){
    if(!intro.hidden)return;
    if(fromButton)window.scrollTo({top:0,behavior:"instant"});
    done=false;explicit=fromButton;
    intro.hidden=false;
    root.classList.add('playing');
    document.getElementById('home').classList.remove('opening');
    document.querySelector('main').inert=true;
    document.querySelector('header').inert=true;
    document.dispatchEvent(new Event('inningschange'));
    if(explicit)skip.focus({preventScroll:true});
    size();
    let startTime,hit=false;
    function tick(now){
      startTime??=now;
      const t=now-startTime;
      if(!hit && t>=impact){hit=true;crack();}
      draw(t);
      if(t<1440)raf=requestAnimationFrame(tick);
      else finish(false);
    }
    timeout=setTimeout(()=>finish(true),3200);
    raf=requestAnimationFrame(tick);
  }
  skip.onclick=()=>finish(true);
  replay.onclick=()=>start(true);
  addEventListener('resize',()=>{if(!intro.hidden)size()});
  document.addEventListener('keydown',e=>{
    if(!intro.hidden && e.key==='Escape')finish(true);
  });
  intro.addEventListener('wheel',()=>finish(true),{once:false,passive:true});
  let seen=false;
  try { seen=!!sessionStorage.getItem('aswin.six'); } catch {}
  if(!reduce.matches && !seen && (!location.hash||location.hash==='#home') && scrollY<20){
    try { sessionStorage.setItem('aswin.six','1'); } catch {}
    start();
  }
})();
