const $=s=>document.querySelector(s);
const original='<!doctype html>'+document.documentElement.outerHTML;
const seed=JSON.parse($('#seed').textContent);
const viewer=seed.viewer;
const key='portfolio-particles-v1'+(location.protocol==='file:'?location.pathname:'');
const h=s=>String(s??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const btn=(label,action,accent=false)=>'<button type="button" data-do="'+action+'" class="btn '+(accent?'accent':'')+'">'+label+'</button>';
const groups=[
 ['Introduction',['name','Your name','Your name',32],['intro','Short introduction','What are you curious about?',85]],
 ['About me',['about','About me','Your course, interests and what you like working on.',570],['goal','Internship interests','Which roles or problems interest you?',240]],
 ['Projects',['p1','First project','Project name',65],['d1','Your contribution','What problem did the team tackle? What did you do, and what changed?',680],['link1','Demo or case study','https://',400,'url'],['p2','Second project','Project name',65],['d2','Your contribution','Describe your role and one result.',680],['link2','Demo or case study','https://',400,'url']],
 ['Education',['degree','Degree and year','Your programme and current year',96],['college','Institute','Your college or university',100],['courses','Relevant coursework','Two or three subjects that connect to the role.',240]],
 ['Skills',['skill','Skills in practice','Name a skill and explain where you used it.',470],['tools','Tools','List the tools you can demonstrate.',220]],
 ['Milestones',['milestone','Achievement or experience','Name the event, date, team outcome and your specific role.',450],['proof','Supporting link','https://',400,'url'],['lesson','What you learned','One thing you would do differently next time.',340]],
 ['Contact',['email','Email','Your professional email address',120,'email'],['social','LinkedIn','https://',400,'url'],['resume','Résumé link','https://',400,'url'],['other','Another profile or portfolio','https://',400,'url']]
]
let values=seed.values;
if(!viewer){try{const saved=JSON.parse(localStorage.getItem(key));if(saved&&typeof saved==='object')values=saved}catch{}}
document.body.classList.toggle('viewer',viewer)
const panel=$('#panel'),inside=$('#inner');
const has=i=>groups[i].slice(1).some(([id])=>values[id]);
let scene,selected=0,timer,editForm,dirty=false,volatile=false;
function toast(s){clearTimeout(timer);$('#toast').textContent=s;timer=setTimeout(()=>$('#toast').textContent='',3400)}
function intro(){
 const map=document.body.classList.contains('map')
 $('.welcome h1').innerHTML=map?'My <em>mind map.</em>':values.name||!viewer?'Hello, I’m <em>'+h(values.name||'Your Name')+'.</em>':'My <em>portfolio.</em>'
 $('#intro').textContent=map?'Select a star to open a section.':values.intro||''
 $('.welcome').classList.toggle('filled',!!(map||values.intro||values.name?.length>16))
 let fit=$('.welcome h1');fit.style.fontSize='';
 let font=parseFloat(getComputedStyle(fit).fontSize)
 while(fit.getBoundingClientRect().height>font*1.6&&font>21){font-=2;fit.style.fontSize=font+'px'}
}
function redraw(){
 intro()
 document.title=(values.name||'Portfolio')+' · Portrait & mind map'
 $('#network').innerHTML=groups.slice(1).map(([name],i)=>'<button class="node" data-do="read'+(i+1)+'" aria-haspopup="dialog" '+(viewer&&!has(i+1)?'hidden':'')+'><i class="core"></i>'+name+'</button>').join('')
 scene?.wires()
}
for(let i=0;i<13;i++){
 let t=i*2*Math.PI/13;
 for(let k=0;k<4;k++){
  let r=5+k*4.4,a=t+.063*k*k
  $('#mark').insertAdjacentHTML('beforeend','<circle cx="'+(22+r*Math.cos(a))+'" cy="'+(22+r*Math.sin(a))+'" r="'+(.96+k*.16)+'"/>')
 }
}
redraw()
scene=startScene($('#portrait'),$('#sky'),$('#glow'),$('#links'),$('#stage'))
new MutationObserver(intro).observe(document.body,{attributeFilter:['class']})
addEventListener('resize',intro)
document.fonts.ready.then(()=>{intro();scene.wires()})
$('#home').onclick=()=>scene.set(false)
function show(kicker,title,content){
 $('#kicker').textContent=kicker
 inside.innerHTML='<h2 id="panelTitle">'+h(title)+'</h2>'+content
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
 $('#closePanel').focus({preventScroll:true})
}
function field(item,empty=true){
 const [id,title,example,count,type]=item,val=values[id]
 if(!val&&!empty)return ''
 let text=h(val)
 if(type==='url'&&val&&/^https?:\/\//i.test(val))text='<a target="_blank" rel="noopener noreferrer" href="'+h(val)+'">Open '+h(title.toLowerCase())+'</a>'
 if(type==='email'&&val)text='<a href="mailto:'+h(val)+'">'+text+'</a>'
 return '<div class="field"><h3>'+h(title)+'</h3>'+(val?'<p>'+text+'</p>':'<p class="placeholder">'+h(example)+'</p>')+'</div>'
}
function read(i){
 let title=groups[i][0]
 let data=groups[i].slice(1).map(item=>field(item,!viewer&&!has(i))).join('')
 show('Portfolio',title,'<div class="fields">'+data+'</div><div class="buttons">'+(!viewer?btn(icon('pencil')+'Edit section','edit'+i,true):'')+btn('All sections','index')+'</div>')
}
function index(){
 show('Menu','Portfolio index','<div class="index">'+groups.slice(1).map(([title],i)=>viewer&&!has(i+1)?'':'<button data-do="read'+(i+1)+'">'+title+(!viewer&&!has(i+1)?'<small>Empty</small>':'')+'</button>').join('')+'</div><div class="buttons">'+btn('Portrait','portrait')+btn('Mind map','map')+(!viewer?btn('Key planner','plan')+btn('Edit template','edit0',true):'')+'</div>')
}
const tips=[
 ['Introduction','Use your name and a single sentence on the problem you want to work on. Mention the internship roles you’re looking for in About me.'],
 ['Projects','Lead with one strong project. Explain the problem, your own part, a result and a link. Label simulated figures and give teammates credit. Add a second project if it shows a different skill.'],
 ['Education and skills','Add your degree, college and current year. Pick two relevant subjects. Pair each skill with something you made, tested or presented.'],
 ['Milestones','One competition, campus role or field visit is enough. State the outcome accurately and add one takeaway. Use public evidence only.'],
 ['Contact','Use a professional email, LinkedIn and a one-page résumé. Test any links in a signed-out browser before sharing.'],
 ['Leave out','Skip agency services, pricing, client logos, testimonials, skill percentages and unsupported impact claims. Avoid student IDs, private documents and home addresses.']
]
function plan(){
 show('For a second-year B.Tech student','Key planner','<p>Start with your introduction, one project and an easy way to reach you. Fill the other sections as you collect evidence.</p><div class="fields">'+tips.map(([a,b])=>'<div class="field"><h3>'+a+'</h3><p>'+b+'</p></div>').join('')+'</div><div class="buttons">'+btn('Edit template','edit0',true)+btn('Download checklist','checklist')+btn('Save blank template','blank')+'</div>')
}
function saveForm(){
 if(!editForm||!editForm.isConnected||!dirty)return true
 if(!editForm.reportValidity())return false
 for(const [key,value] of new FormData(editForm))values[key]=String(value).trim()
 try{localStorage.setItem(key,JSON.stringify(values));volatile=false}catch{volatile=true}
 dirty=false;redraw();return true
}
function editor(i){
 if(viewer)return
 selected=i
 show('Private editor','Edit template','<p class="note">Changes save in this browser when you switch sections or close the editor. Download a backup to move your draft between devices.</p><div class="tabs">'+groups.map(([title],idx)=>'<button data-do="edit'+idx+'" aria-pressed="'+(i===idx)+'">'+title+'</button>').join('')+'</div><form id="editForm">'+groups[i].slice(1).map(([id,label,hint,limit,type])=>{
  let props=' maxlength="'+limit+'" name="'+id+'" placeholder="'+h(hint)+'"'
  let control=limit>140&&!type?'<textarea rows="4"'+props+'>'+h(values[id])+'</textarea>':'<input type="'+(type||'text')+'"'+props+(type==='url'?' pattern="https?://.+" title="Start the link with https:// or http://"':'')+' value="'+h(values[id])+'">'
  return '<label>'+label+control+'</label>'
 }).join('')+'<div class="buttons"><button type="submit" class="btn accent">Save &amp; preview</button>'+btn('Key planner','plan')+'</div></form><div class="fields"><div class="field"><h3>Take your draft with you</h3><p class="note">A backup contains your text and links. The standalone HTML includes your portrait and filled sections. It hides editing controls and empty sections.</p><div class="buttons">'+btn('Save backup','backup')+btn('Load backup','import')+btn(icon('save')+'Download HTML','export')+'</div><input hidden type="file" id="importFile" accept="application/json,.json"><p class="note" role="status" id="io"></p></div></div>')
 editForm=$('#editForm')
 editForm.oninput=()=>dirty=true
 editForm.onsubmit=e=>{e.preventDefault();if(saveForm()){panel.close();toast(volatile?'Saved for this session only. Download a backup.':'Draft saved in this browser.')}}
 $('#importFile').onchange=async e=>{
   if(!e.target.files.length)return
   try{
    const data=JSON.parse(await e.target.files[0].text())
    if(data.format!=='portfolio-draft-1'||!data.values||typeof data.values!=='object')throw Error()
    let restored={}
    for(let g of groups)for(let [id,, ,limit,type] of g.slice(1)){
      let val=data.values[id]??''
      if(typeof val!=='string'||val.length>limit||(type==='url'&&val&&!/^https?:\/\//i.test(val)))throw Error()
      restored[id]=val
    }
    if(Object.values(values).some(Boolean)&&!confirm('Replace the current text with this backup?'))return
    values=restored;try{localStorage.setItem(key,JSON.stringify(values));volatile=false}catch{volatile=true}
    redraw();editor(0);$('#io').textContent='Draft loaded.'
   }catch{$('#io').textContent='Choose a valid portfolio backup file.'}
 }
}
function download(name,content,type){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([content],{type}))
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),15000)
}
function exportPage(){
 if(!values.name||!has(2)||!has(6)){$('#io').textContent='Before sharing, fill in your name, a project and a contact method. Use Save backup for an unfinished draft.';return}
 const data=JSON.stringify({values,viewer:true}).replaceAll('<','\\u003c')
 const res=original.replace(/(<script type="application\/json" id="seed">).*?(<\/script>)/s,(_,a,b)=>a+data+b)
 download('Portfolio.html',res,'text/html')
}
function closePanel(){if(!saveForm())return;panel.close();if(volatile)toast('Storage is unavailable. Download a backup.')}
$('#closePanel').onclick=closePanel
panel.oncancel=e=>{e.preventDefault();closePanel()}
panel.onclick=e=>{if(e.target===panel)closePanel()}
$('#planner').onclick=plan;$('#menu').onclick=index;$('#edit').onclick=()=>editor(selected)
document.addEventListener('click',e=>{
 let cmd=e.target.closest('[data-do]')?.dataset.do;if(!cmd||!saveForm())return;
 let i=Number(cmd.at(-1))
 if(cmd.startsWith('read'))return read(i)
 if(cmd.startsWith('edit')&&!viewer)return editor(i)
 if(cmd==='index')return index()
 if(cmd==='portrait'||cmd==='map'){closePanel();scene.set(cmd==='map');return}
 if(cmd.startsWith('ask'))return ask(groups[i][0],i)
 if(viewer)return
 if(cmd==='plan')plan()
 if(cmd==='backup')download('Portfolio-draft.json',JSON.stringify({format:'portfolio-draft-1',values},null,2),'application/json')
 if(cmd==='import')$('#importFile').click()
 if(cmd==='export')exportPage()
 if(cmd==='blank')download('Portfolio-template.html',original,'text/html')
 if(cmd==='checklist')download('Portfolio-checklist.txt','STUDENT PORTFOLIO\n\n'+tips.map(([a,b])=>'[ ] '+a+'\n'+b).join('\n\n'),'text/plain')
})
const topics=[null,/about|who|yourself|interest|intern|role|career|goal|name|introduc/i,/project|work|build|prototype|demo|made|creat/i,/educat|school|college|university|course|study|degree|year|student/i,/skill|tool|language|software|technology/i,/milestone|win|award|achievement|competition|experience|prize/i,/contact|email|linkedin|reach|connect|hire|github|resume|résumé|cv/i]
function ask(q,match=0){
 const section=match||topics.findLastIndex(t=>t&&t.test(q))
 let body='<p class="note">'+(viewer?'Answers come from this portfolio.':'Template preview · This search uses your saved sections. No AI service is connected.')+'</p>'
 if(section>0&&has(section)){
   body+='<div class="fields">'+groups[section].slice(1).map(item=>field(item,false)).join('')+'</div>'
 }else if(section>0){
   body+='<p>'+'The '+h(groups[section][0])+' section is empty.</p>'+(!viewer?'<div class="buttons">'+btn('Fill this section','edit'+section,true)+'</div>':'')
 }else body+='<p>'+(q?'Choose a topic below to explore the portfolio.':'Choose a topic or enter a question.')+'</p>'
 body+='<div class="tags">'+groups.slice(1).map(([title],i)=>viewer&&!has(i+1)?'':btn(title,'ask'+(i+1))).join('')+'</div><form class="dialogAsk"><input aria-label="Ask a question" placeholder="Ask another question..." maxlength="240" required><button class="btn accent" aria-label="Ask">'+icon('send')+'</button></form>'
 show('Portfolio Q&A',q||'Ask me anything',body)
 $('.dialogAsk').onsubmit=e=>{e.preventDefault();ask($('.dialogAsk input').value.trim())}
}
$('#ask').onsubmit=e=>{e.preventDefault();ask($('#question').value.trim());$('#question').value=''}
const Recognizer=window.SpeechRecognition||window.webkitSpeechRecognition
let speech
$('#speak').onclick=()=>{
 if(!Recognizer){toast('Voice input is unavailable here. Type a question instead.');$('#question').focus();return}
 if(speech){speech.stop();return}
 try{
  speech=new Recognizer();speech.lang='en-IN';speech.continuous=false
  speech.onstart=()=>{$('#speak').classList.add('listening');$('#question').placeholder='Listening…'}
  speech.onresult=e=>{$('#question').value=e.results[0][0].transcript;$('#question').focus()}
  speech.onerror=()=>toast('No speech captured. Try typing your question.')
  speech.onend=()=>{$('#speak').classList.remove('listening');$('#question').placeholder='Ask me anything...';speech=null}
  speech.start()
 }catch{speech=null;toast('Voice input is unavailable. Type a question instead.')}
}
let audio,gain
$('#sound').onclick=async()=>{
 let on=$('#sound').getAttribute('aria-pressed')!=='true'
 try{
  if(!audio){
   audio=new (window.AudioContext||window.webkitAudioContext)();gain=audio.createGain();gain.gain.value=0;gain.connect(audio.destination)
   for(let [i,freq] of [110,164.81,220,277.18,329.63,440.45,554.36].entries()){
    const osc=audio.createOscillator(),amp=audio.createGain(),lfo=audio.createOscillator(),depth=audio.createGain();
    amp.gain.value=.065/(1+i*.28);lfo.frequency.value=.057+i*.021;depth.gain.value=amp.gain.value*.85;
    lfo.connect(depth).connect(amp.gain);lfo.start();osc.frequency.value=freq;osc.connect(amp).connect(gain);osc.start()
   }
  }
  await audio.resume();gain.gain.setTargetAtTime(on?.38:0,audio.currentTime,.24)
  $('#sound').setAttribute('aria-pressed',String(on));$('#sound span').textContent=on?'Sound on':'Sound off'
 }catch{toast('Audio is unavailable in this browser.')}
}
