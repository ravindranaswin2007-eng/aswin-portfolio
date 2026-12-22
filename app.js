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
        if (e.isIntersecting) reveal.unobserve(e.target);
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

  // These figures are the simulated example in the FINNA pitch.
  const bankDeposits = 7600;
  const matched = 5600;
  const money = amount => '₹' + amount.toLocaleString('en-IN');
  const ledger = $('.ledger'), matchPayouts = $('#match-payouts');
  ledger.style.setProperty('--matched', (100 * matched / bankDeposits) + '%');
  function reconcile(done) {
    ledger.classList.toggle('matched', done);
    matchPayouts.setAttribute('aria-pressed', String(done));
    matchPayouts.textContent = done ? 'Reset example' : 'Match platform payouts';
    const box = $('#match-result');
    box.replaceChildren();
    if (!done) {
      box.textContent = 'How much of this came from gig work?';
      return;
    }
    for (const [amount, caption] of [[matched,'Matched to payouts'],[bankDeposits-matched,'Needs review']]) {
      const result = document.createElement('span');
      result.textContent = caption;
      const num = document.createElement('b');
      num.textContent = money(amount);
      result.prepend(num);
      box.append(result);
    }
  }
  matchPayouts.onclick = () => reconcile(!ledger.classList.contains('matched'));
  const projects = {
    finna:{
      name:'FINNA',
      summary:'I mapped how a worker could share bank records and verify which deposits came from gig platforms.',
      story:[
        ['The problem','A delivery partner might work across several apps. A bank statement shows the deposits, but which transfers actually came from work?'],
        ['My contribution','I led Team Insight X, mapped the consent flow for sharing bank records and presented our credit copilot at Sahamati SamvAAd.'],
        ['A product decision','In our simulated example, ₹5,600 of ₹7,600 in deposits matches platform payouts. We leave ₹2,000 for review because the source is unclear. Counting it as earnings could overstate the worker’s income.'],
        ['Outcome','We won the ₹1 lakh team prize in the 2026 Account Aggregator challenge. Real-world matching accuracy and worker usability still need testing.']
      ],
      label:'Visit FINNA',url:'https://finnastudio.me'
    },
    reware:{
      name:'ReWare',
      summary:'I used 170+ survey responses to help shape a campus exchange and designed a score for contributions.',
      story:[
        ['The problem','RIT students had to search old messages to find a past paper or ask around for a used calculator.'],
        ['My contribution','I used feedback from over 170 survey respondents to shape the prototype and designed a score to recognise students who contribute resources.'],
        ['A product decision','We gave different jobs different paths. A second-hand textbook belongs in a listing, a past paper in a subject library and a missing calculator in lost and found.'],
        ['Outcome','Our team won Freshathon. The survey measured student needs. The next step would be to track how many requests actually get fulfilled.']
      ],
      label:'View on GitHub',url:'https://github.com/ravindranaswin2007-eng/reware'
    },
    lift:{
      name:'LiftPassport',
      summary:'I explored how engineers could review individual elevator parts before replacing an entire system.',
      story:[
        ['The problem','An elevator may reach the end of its working life while individual components still have value.'],
        ['My contribution','For KONE Elevate 2026, I used a simulated elevator to explore how repair records, inspections and sensor readings could inform decisions about individual parts.'],
        ['A product decision','The prototype shows the evidence behind each suggestion. Engineers are responsible for checking compatibility and safety.'],
        ['Demo result','In the simulated example, three components are candidates for reuse, one for modernisation and two for replacement.']
      ],
      label:'View on GitHub',url:'https://github.com/ravindranaswin2007-eng/LiftPassport-KONE-Elevate-26-final-submission'
    },
    iff:{
      name:'Indian Financial Forum',
      summary:'I turned organiser feedback into requirements for a registration form and an admin review console.',
      story:[
        ['The problem','Visitors needed a way to register, and the forum team needed a reliable way to follow up on submissions.'],
        ['My contribution','I gathered feedback from the organisers, translated it into requirements and helped build and deploy the website on Vercel.'],
        ['A product decision','We designed the public form and the private review screen together. The organiser’s next step shaped the information a visitor was asked to provide.'],
        ['Outcome','Organisers can review submissions in one place. The published code includes the registration flow and the admin console.']
      ],
      label:'View on GitHub',url:'https://github.com/ravindranaswin2007-eng/IFF-Main'
    }
  };
  const stage = $('#project-stage');
  const choices = all('[data-project]');
  const modal = $('#project-modal');
  function showProject(key){
    const data = projects[key];
    if (stage.dataset.active!==key) reconcile(false);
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
  function openCaseStudy(key){
    const data = projects[key];
    $('#case-title').textContent = data.name;
    $('#case-body').replaceChildren(...data.story.flatMap(([heading,paragraph])=>[
      Object.assign(document.createElement('h3'),{textContent:heading}),
      Object.assign(document.createElement('p'),{textContent:paragraph})
    ]));
    $('#case-link').textContent = data.label;
    $('#case-link').href = data.url;
    modal.showModal();
    $('#close-project').focus({preventScroll:true});
    modal.scrollTop = 0;
  }
  $('#open-project').addEventListener('click',()=>openCaseStudy(stage.dataset.active));
  $('.mindset-case').addEventListener('click',()=>openCaseStudy('finna'));
  $('#close-project').onclick = () => modal.close();
  modal.addEventListener('click', e => {
    const r=modal.getBoundingClientRect();
    if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) modal.close();
  });
  links.forEach(el => el.addEventListener('click', () => {
    const target = document.getElementById(el.hash.slice(1));
    target?.querySelectorAll('.reveal').forEach(block => block.classList.add('shown'));
  }));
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
  const specks = Array.from({length:62}, () => [Math.random(),Math.random(),Math.random(),Math.random()]);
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
    if(!reduced.matches && inView && !document.hidden) frame=requestAnimationFrame(paint);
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
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => {inView=e.isIntersecting;updateMotion()}).observe(match);
  } else updateMotion();
})();
