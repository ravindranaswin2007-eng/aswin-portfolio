(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const menu = $('#main-menu');
  const toggle = $('#menu-toggle');
  const header = $('#masthead');
  const sections = all('main > section');
  const links = all('#main-menu a, .talk');
  const match = $('.match');
  const active = (link, id) => {
    if (link.hash === '#' + id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  };
  const closeMenu = () => {
    menu.classList.remove('expanded');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
  };
  toggle.addEventListener('click', () => {
    if (menu.classList.contains('expanded')) return closeMenu();
    menu.classList.add('expanded');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close menu');
  });
  document.addEventListener('click', e => {
    if (!toggle.contains(e.target)) closeMenu();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('expanded')) {
      closeMenu();
      toggle.focus();
    }
  });
  let current, pending;
  function scrollState(){
    pending = false;
    const atBottom = scrollY + innerHeight >= root.scrollHeight - 3;
    const id = atBottom ? 'contact' : sections.filter(s => s.getBoundingClientRect().top <= innerHeight * .45).pop()?.id || 'home';
    if (id !== current) {
      links.forEach(link => active(link, id));
      current = id;
    }
    header.classList.toggle('away', scrollY > 70);
    if (!reduced.matches && scrollY < innerHeight * 1.4) {
      match.style.setProperty('--sy', Math.max(0, scrollY * .2) + 'px');
    }
  }
  function onScroll(){
    if (!pending) {pending = true; requestAnimationFrame(scrollState);}
  }
  addEventListener('scroll',onScroll,{passive:true});
  addEventListener('resize',onScroll);
  scrollState();

  if ('IntersectionObserver' in window && !reduced.matches) {
    root.classList.add('has-motion');
    const reveal = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (e.isIntersecting) e.target.classList.add('shown');
        else e.target.classList.remove('shown');
      }
    }, {rootMargin:'0px 0px -6% 0px'});
    all('.reveal').forEach(a => reveal.observe(a));
  }

  const time = new Intl.DateTimeFormat('en-IN', {timeZone:'Asia/Kolkata', hour:'2-digit', minute:'2-digit', hour12:true});
  function clock(){
    const now = new Date();
    $('.local-time').textContent = time.format(now).toUpperCase();
    $('.local-time').dateTime = now.toISOString();
  }
  clock();
  setInterval(clock,15000);

  const projects = {
    finna:{
      name:'FINNA',
      summary:'A credit copilot for gig workers whose earnings come from more than one platform.',
      story:[
        'A delivery partner might have hundreds of payouts and no monthly payslip. How could they explain that income to a lender?',
        'With Team Insight X, I worked on FINNA (Finance Anna). Our prototype brings together platform activity and bank records that a worker chooses to share. It shows how earnings vary over time.',
        'I presented the idea at Sahamati SamvAAd 2026, where we won the Account Aggregator challenge. FINNA is a prototype and does not issue loans.'
      ],
      label:'Visit FINNA', url:'https://finnastudio.me'
    },
    reware:{
      name:'ReWare',
      summary:'A campus exchange for useful items, notes and past papers at RIT Chennai.',
      story:[
        'Why should every new class have to find the same notes all over again? Our team surveyed more than 170 students about resource sharing.',
        'We built ReWare to let students share study material and pass on things they no longer need. On the academic side, students can browse by department, semester and subject.',
        'ReWare won first place at Freshathon. The repository includes the marketplace, academic sharing and lost-and-found features.'
      ],
      label:'View on GitHub', url:'https://github.com/ravindranaswin2007-eng/reware'
    },
    lift:{
      name:'LiftPassport',
      summary:'A digital record for each elevator component, built for KONE Elevate ’26.',
      story:[
        'When an elevator reaches the end of its useful life, some of its parts may still be serviceable. LiftPassport gives each part an individual history.',
        'The demo combines inspection notes, repair logs and simulated sensor readings. A technician can see the evidence behind each proposed action.',
        'I used a simulated elevator to explore what could be reused, upgraded or replaced. Qualified engineers make any real safety decisions.'
      ],
      label:'View on GitHub', url:'https://github.com/ravindranaswin2007-eng/LiftPassport-KONE-Elevate-26-final-submission'
    },
    iff:{
      name:'Indian Financial Forum',
      summary:'A public website and editorial workspace for a community of finance professionals.',
      story:[
        'A visitor needs to find events and publications. The team behind the site needs to keep information up to date and follow up on enquiries.',
        'I worked on both sides of the Indian Financial Forum website, from the public pages to an admin console for handling submissions and publishing updates.'
      ],
      label:'View on GitHub', url:'https://github.com/ravindranaswin2007-eng/IFF-Main'
    }
  };
  const stage = $('#project-stage');
  const choices = all('[data-project]');
  const modal = $('#project-modal');
  function showProject(key){
    const data = projects[key];
    stage.dataset.active = key;
    choices.forEach(button => button.setAttribute('aria-pressed',String(key === button.dataset.project)));
    $('#project-title').textContent = data.name;
    $('#project-desc').textContent = data.summary;
    const info = $('.project-caption');
    info.classList.remove('changing');
    void info.offsetWidth;
    info.classList.add('changing');
  }
  choices.forEach((button,i) => {
    button.addEventListener('click', () => showProject(button.dataset.project));
    button.addEventListener('keydown', e => {
      const d = {ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];
      if (!d) return;
      e.preventDefault();
      const next = choices[(i + d + choices.length) % choices.length];
      next.focus();
      next.click();
    });
  });
  let swipe;
  stage.addEventListener('touchstart', e => {swipe=e.touches[0];},{passive:true});
  stage.addEventListener('touchend', e => {
    if (!swipe) return;
    const dx=e.changedTouches[0].clientX-swipe.clientX, dy=e.changedTouches[0].clientY-swipe.clientY;
    if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy)*1.5) {
      const i=choices.findIndex(btn=>btn.dataset.project===stage.dataset.active);
      choices[(i + (dx<0?1:-1) + choices.length) % choices.length].click();
    }
    swipe=null;
  },{passive:true});
  $('#open-project').addEventListener('click',() => {
    const data = projects[stage.dataset.active];
    $('#case-title').textContent = data.name;
    $('#case-body').replaceChildren(...data.story.map(t => Object.assign(document.createElement('p'),{textContent:t})));
    $('#case-link').textContent = data.label;
    $('#case-link').href = data.url;
    modal.showModal();
    modal.scrollTop = 0;
  });
  $('#close-project').onclick = () => modal.close();
  modal.addEventListener('click', e => {
    const r=modal.getBoundingClientRect();
    if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) modal.close();
  });
  all('details').forEach(item => item.addEventListener('toggle', () => {
    if(item.open) all('details').forEach(other => { if (item!==other) other.open=false; });
  }));
  let toast;
  $('#copy').onclick = async () => {
    const text = $('.mail-box a').textContent.trim();
    const note = $('#copied');
    try {
      await navigator.clipboard.writeText(text);
      note.textContent = 'Email copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents($('.mail-box a'));
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      let copied = false;
      try { copied = document.execCommand('copy'); } catch {}
      note.textContent = copied ? 'Email copied' : 'Email selected. Use Copy.';
      if(copied) window.getSelection().removeAllRanges();
    }
    clearTimeout(toast);
    toast = setTimeout(() => note.textContent='',2600);
  };

  // A small field of glints over the stands. Stop painting outside the hero.
  const dust = $('#dust');
  const ctx = dust.getContext('2d');
  const specks = Array.from({length:114}, () => [Math.random(),Math.random(),Math.random(),Math.random()]);
  let frame, last=0, inView=true, ax=0, ay=0, tx=0, ty=0;
  function resize(){
    const scale=Math.min(devicePixelRatio,1.6);
    dust.width=Math.round(dust.clientWidth*scale);
    dust.height=Math.round(dust.clientHeight*scale);
  }
  resize();
  function paint(t){
    frame=requestAnimationFrame(paint);
    if (t-last<32) return;
    last=t;
    const {width:w,height:h}=dust, scale=w/Math.max(1,dust.clientWidth);
    ctx.clearRect(0,0,w,h);
    for(const [x,y,s,v] of specks){
      const a=x*w+Math.sin(t*.00042+y*6)*17;
      const b=h*((y + 1 - t * (.000009 + s*.000024) % 1) % 1);
      ctx.globalAlpha=(.18+.45*s)*Math.sin(Math.PI*b/h)**2*(.7+.3*Math.sin(t*.002+v*7));
      ctx.fillStyle=v>.86?'#d1f783':'#a5ddff';
      ctx.beginPath();
      ctx.arc(a,b,(.42+s*1.18)*scale,0,2*Math.PI);
      ctx.fill();
    }
    if(Math.abs(ax-tx)>.02 || Math.abs(ay-ty)>.02){
      ax+=(tx-ax)*.12;ay+=(ty-ay)*.12;
      match.style.setProperty('--mx',ax+'px');
      match.style.setProperty('--my',ay+'px');
    }
  }
  function updateMotion(){
    cancelAnimationFrame(frame);
    if(!reduced.matches && inView && !document.hidden && $('#intro').hidden) frame=requestAnimationFrame(paint);
  }
  addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse' && inView){
      tx=(.5-e.clientX/innerWidth)*14;
      ty=(.5-e.clientY/innerHeight)*11;
    }
  },{passive:true});
  addEventListener('resize',resize);
  document.addEventListener('visibilitychange',updateMotion);
  reduced.addEventListener('change',updateMotion);
  document.addEventListener('inningschange',updateMotion);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => {inView=e.isIntersecting;updateMotion()}).observe(match);
  } else updateMotion();
})();
