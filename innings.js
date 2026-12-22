// The film loads on request. A short frame sequence covers missing codecs or a stalled network.
(() => {
  'use strict';
  const intro=document.getElementById('intro');
  const video=document.getElementById('drive');
  const canvas=document.getElementById('pitch');
  const g=canvas.getContext('2d');
  const sound=document.getElementById('sound');
  const replay=document.getElementById('replay');
  const skip=document.getElementById('skip-intro');
  const clamp=v=>Math.max(0,Math.min(1,v));
  let timer, watchdog;
  sound.addEventListener('click', () => {
    video.muted=!video.muted;
    sound.setAttribute('aria-pressed',String(!video.muted));
    sound.title=video.muted?'Turn on stadium sound':'Mute stadium sound';
  });

  const film = intro.querySelector('.film');
  const bar = intro.querySelector('.duration');
  const lastImage = document.getElementById('ending');
  const plate = new Image();
  let raf=0,run=0;
  const change = () => document.dispatchEvent(new Event('inningschange'));
  // Hold the backlift, accelerate through contact, then settle the follow-through.
  const beats=[0,285,390,573,621,661,733,788,875];
  const impact=692, cut=1260, duration=2670;
  function size() {
    const pixelRatio = Math.min(devicePixelRatio,1.75);
    canvas.width = Math.round(canvas.clientWidth*pixelRatio);
    canvas.height = Math.round(canvas.clientHeight*pixelRatio);
  }

  function flight(t) {
    const dt=(t-impact)/1000;
    const bounce=-.139;
    if(dt>=0) return [51-1000*dt,292-815*dt+470*dt*dt];
    if(dt>bounce) return [51+780*dt,292-541*dt+700*dt*dt];
    const v=dt-bounce;
    return [51+780*bounce+865*v,381+438*v+700*v*v];
  }
  function ball(t) {
    const [x,y]=flight(t);
    const radius=6.7;
    g.save();
    // The short exposure trail follows the actual ball path on either side of impact.
    for(let i=7;i>=0;i--){
      const [u,v]=flight(t-i*1.18);
      g.globalAlpha = i===0 ? 1 : .035*(8-i);
      g.beginPath();g.arc(u,v,radius,0,2*Math.PI);
      g.fillStyle='#d4e4ff';g.fill();
    }
    g.translate(x,y);
    const leather = g.createRadialGradient(2,-3,1,0,0,7);
    leather.addColorStop(0,'#fff');leather.addColorStop(.6,'#e9e7dd');leather.addColorStop(1,'#7f899b');
    g.beginPath();g.arc(0,0,radius,0,2*Math.PI);
    g.fillStyle=leather;g.fill();g.clip();g.rotate(t*.024);
    for(const dx of [-1,1]){
      g.beginPath();g.moveTo(dx,-7);g.quadraticCurveTo(dx+4,0,dx,7);
      g.lineWidth=.7;g.strokeStyle='#974340';g.stroke();
    }
    g.restore();
  }
  function draw(t) {
    const w=canvas.width,h=canvas.height;
    const side=Math.min(w,h), left=w-side, top=(h-side)*.5;
    const i=beats.reduce((n,b,j)=>t>=b?j:n,0);
    const tile=plate.naturalWidth/3;
    g.setTransform(1,0,0,1,0,0);
    g.fillStyle='#030b19';g.fillRect(0,0,w,h);
    g.drawImage(plate,i%3*tile+2,Math.floor(i/3)*tile+2,tile-4,tile-4,left,top,side,side);
    const edge=g.createLinearGradient(left,top,left+(left>0 ? .22 : .04)*side,top);
    edge.addColorStop(0,'#030b19');edge.addColorStop(1,'#030b1900');
    g.fillStyle=edge;g.fillRect(left,top,side,side);
    if(top>0) {
      const feather=g.createLinearGradient(0,top,0,h-top);
      feather.addColorStop(0,'#030b19');feather.addColorStop(.08,'#030b1900');
      feather.addColorStop(.94,'#030b1900');feather.addColorStop(1,'#030b19');
      g.fillStyle=feather;g.fillRect(0,top,w,side);
    }
    g.save();
    g.translate(left,top);g.scale(side/418,side/418);
    if(t>100 && t<1140)ball(t);
    g.restore();
    if(left>0) {
      const shot=t>impact+126;
      const alpha=shot ? clamp((t-impact-126)/130) : 1-clamp((t-impact+75)/100);
      g.save();g.globalAlpha=alpha;
      g.translate(w*.055,h*.62);g.transform(1,0,-.13,1,0,0);
      g.font='700 '+h*(shot ? .334 : .202)+'px Barlow,sans-serif';
      g.fillStyle=shot?'#c0ff39':'#f4f9ff';
      g.fillText(shot?'SIX!':'ON STRIKE',0,0,w*.39);g.restore();
    }
  }
  function closeFilm() {
    run++;
    clearTimeout(timer);
    clearTimeout(watchdog);
    cancelAnimationFrame(raf);
    video.pause();
    if(intro.open)intro.close();
    film.classList.remove('finish','fallback','boundary');
    replay.removeAttribute('aria-busy');
    change();
  }
  intro.addEventListener('cancel',e=>{e.preventDefault();closeFilm()});
  intro.addEventListener('click',e=>{if(e.target===intro)closeFilm()});
  skip.addEventListener('click',closeFilm);
  addEventListener('resize',()=>{ if(intro.open && !canvas.hidden)size() });

  async function fallback(id){
    if(id!==run || !intro.open || video.hidden)return;
    clearTimeout(watchdog);
    cancelAnimationFrame(raf);
    video.hidden=true;
    video.pause();
    sound.hidden=true;
    film.classList.add('fallback');
    film.classList.remove('boundary');
    if(!plate.src)plate.src='assets/drive-sequence.webp';
    const ready=await Promise.allSettled([plate.decode(),lastImage.decode()]);
    if(id!==run)return;
    canvas.hidden=false;
    size();
    const hasSequence=ready[0].status==='fulfilled';
    let start;
    function tick(now) {
      if(id!==run)return;
      start??=now;
      const t=now-start;
      if(t>=duration){closeFilm();return;}
      if(hasSequence && t<cut)draw(t);
      if(!hasSequence || t>=cut)film.classList.add('finish');
      bar.style.transform='scaleX('+(t/duration)+')';
      raf=requestAnimationFrame(tick);
    }
    raf=requestAnimationFrame(tick);
  }

  function playback(){
    if(!intro.open || video.hidden)return;
    const progress=video.currentTime/(video.duration || 5.25);
    bar.style.transform='scaleX('+(progress*.84)+')';
    film.classList.toggle('boundary',video.currentTime>=3.12);
    raf=requestAnimationFrame(playback);
  }
  function loading(){
    if(!intro.open || video.hidden)return;
    const id=run;
    clearTimeout(watchdog);
    watchdog=setTimeout(()=>fallback(id),3800);
  }
  video.addEventListener('waiting',loading);
  video.addEventListener('playing',()=>clearTimeout(watchdog));
  video.addEventListener('error',()=>fallback(run));
  video.addEventListener('ended',()=>{
    if(!intro.open || video.hidden)return;
    clearTimeout(watchdog);
    cancelAnimationFrame(raf);
    film.classList.add('finish');
    const start=performance.now();
    const finish=now=>{
      const fraction=clamp((now-start)/1100);
      bar.style.transform='scaleX('+(.84+.16*fraction)+')';
      if(fraction<1)raf=requestAnimationFrame(finish);
    };
    raf=requestAnimationFrame(finish);
    timer=setTimeout(closeFilm,1100);
  });
  replay.addEventListener('click',()=>{
    if(intro.open)return;
    const id=++run;
    replay.setAttribute('aria-busy','true');
    lastImage.loading='eager';
    bar.style.transform='scaleX(0)';
    canvas.hidden=true;
    video.hidden=false;
    sound.hidden=false;
    intro.showModal();
    change();
    if(!video.canPlayType('video/mp4'))return fallback(id);
    if(video.currentTime)video.currentTime=0;
    loading();
    video.play().catch(()=>fallback(id));
    raf=requestAnimationFrame(playback);
  });
})();
