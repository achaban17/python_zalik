(function(){
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const TEACHER_PIN='2580', PASS=60;
const TEST_N=12, TEST_SEC=30, BUG_MIN=12, TOTAL_MIN=40;
const MS=1000, TOTAL=TOTAL_MIN*60*MS, BUGMS=BUG_MIN*60*MS;
const KEY='zalik_v1';
/* ---------- дані ---------- */
const KEYB='PUET-OK16-zalik-2026';
const D=(()=>{const b=atob(window.__D),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i)^KEYB.charCodeAt(i%KEYB.length);return JSON.parse(new TextDecoder().decode(u));})();
/* ---------- стан ---------- */
let S=null;
function load(){try{S=JSON.parse(localStorage.getItem(KEY));}catch(e){S=null;}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
function newState(){return {phase:'reg',seed:(Math.random()*2**31)|0,student:{},order:null,ticket:null,t0:null,test:null,bugs:null,prog:null,ac:{hidden:0,hiddenMs:0,blur:0,paste:0,copy:0,ctx:0},result:null};}
load(); if(!S||!S.phase) S=newState();
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function shuffled(a,seed){const r=rng(seed),x=a.slice();for(let i=x.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[x[i],x[j]]=[x[j],x[i]];}return x;}
const K=()=>(S.student&&S.student.indiv?D.KI:D.K)[S.ticket-1];
const formName=()=>S.student&&S.student.indiv?'Індивідуальна':'Стандартна';
/* ---------- тема ---------- */
const root=document.documentElement;
try{const t=localStorage.getItem('zalik_theme');if(t)root.dataset.theme=t;}catch(e){}
$('#themeBtn').onclick=()=>{const dark=root.dataset.theme?root.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;root.dataset.theme=dark?'light':'dark';try{localStorage.setItem('zalik_theme',root.dataset.theme);}catch(e){}};
/* ---------- фон ---------- */
(function(){const c=$('#bg'),x=c.getContext('2d');let W,H,P=[];function rs(){W=c.width=innerWidth;H=c.height=innerHeight;P=Array.from({length:Math.min(70,Math.floor(W*H/22000))},()=>({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.35,vy:(Math.random()-.5)*.35}));}
addEventListener('resize',rs);rs();const rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function fr(){x.clearRect(0,0,W,H);const dark=getComputedStyle(root).getPropertyValue('--bg').trim().startsWith('#0');const col=dark?'77,163,255':'11,107,203';
for(const p of P){if(!rm){p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1;}x.fillStyle=`rgba(${col},.55)`;x.beginPath();x.arc(p.x,p.y,1.8,0,7);x.fill();}
for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const d=Math.hypot(P[i].x-P[j].x,P[i].y-P[j].y);if(d<130){x.strokeStyle=`rgba(${col},${.22*(1-d/130)})`;x.beginPath();x.moveTo(P[i].x,P[i].y);x.lineTo(P[j].x,P[j].y);x.stroke();}}
if(!rm)requestAnimationFrame(fr);}fr();})();
/* ---------- підсвітка Python ---------- */
const KW=new Set('False None True and as assert break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'.split(' '));
const BI=new Set('print len range int str float list dict set tuple sum min max sorted open isinstance super type abs round enumerate zip map input bool'.split(' '));
function hl(code){return esc(code).replace(/(#[^\n]*)|("""[\s\S]*?"""|'[^'\n]*'|"[^"\n]*"|f&quot;[^\n]*)|\b(\d+\.?\d*)\b|\b([A-Za-z_]\w*)\b/g,(m,c,s,n,w)=>{if(c)return`<span class="c">${c}</span>`;if(s)return`<span class="s">${s}</span>`;if(n)return`<span class="n">${n}</span>`;if(w){if(KW.has(w))return`<span class="k">${w}</span>`;if(BI.has(w))return`<span class="b">${w}</span>`;}return m;}).replace(/&quot;([^\n&]*?)&quot;/g,'<span class="s">&quot;$1&quot;</span>');}
/* ---------- утиліти ---------- */
const fmt=ms=>{ms=Math.max(0,Math.ceil(ms/1000));return String(Math.floor(ms/60)).padStart(2,'0')+':'+String(ms%60).padStart(2,'0');};
const dt=ms=>new Date(ms).toLocaleString('uk-UA');
function modal(html,btns){return new Promise(res=>{const m=$('#modal');$('#modalBody').innerHTML=html+'<div class="row" id="mbtns"></div>';btns.forEach(([t,v,cls])=>{const b=document.createElement('button');b.className='btn '+(cls||'');b.textContent=t;b.onclick=()=>{m.classList.remove('on');res(v);};$('#mbtns').append(b);});m.classList.add('on');});}
function show(id){$$('.screen').forEach(e=>e.classList.toggle('on',e.id===id));scrollTo(0,0);}
/* ---------- Python worker ---------- */
let W=null,pyState='loading',pyWait=[];
function setPyStat(){const t={loading:'<b>завантаження…</b>',ready:'<b class="ok">готово ✓</b>',fail:'<b class="no">недоступне — код буде збережено для перевірки викладачем</b>'}[pyState];['#pyStat1','#pyStat2'].forEach(s=>{const e=$(s);if(e)e.innerHTML=t;});}
function spawn(){pyState='loading';setPyStat();try{W=new Worker('worker.js');}catch(e){pyState='fail';setPyStat();return;}
W.onmessage=e=>{const m=e.data;if(m.t==='ready'){pyState='ready';setPyStat();}else if(m.t==='fail'){pyState='fail';setPyStat();}else if(m.t==='result'){const f=pyWait.shift();if(f)f(m);}};
W.onerror=()=>{if(pyState==='loading'){pyState='fail';setPyStat();}};W.postMessage({t:'init'});}
function pyRun(code,calls,exp,limit){return new Promise(res=>{if(pyState!=='ready'){res({err:'Python не готовий'});return;}let done=false;const to=setTimeout(()=>{if(done)return;done=true;pyWait=[];try{W.terminate();}catch(e){}spawn();res({timeout:true});},limit||8000);pyWait.push(m=>{if(done)return;done=true;clearTimeout(to);res(m.err?{err:m.err}:m.data);});W.postMessage({t:'run',code,calls,exp});});}
/* ---------- антиспис ---------- */
let hidAt=0;
document.addEventListener('visibilitychange',()=>{if(!inExam())return;if(document.hidden){hidAt=Date.now();S.ac.hidden++;}else if(hidAt){S.ac.hiddenMs+=Date.now()-hidAt;hidAt=0;}save();});
addEventListener('blur',()=>{if(inExam()&&!document.hidden){S.ac.blur++;save();}});
document.addEventListener('paste',e=>{if(!inExam())return;e.preventDefault();S.ac.paste++;save();flash('Вставлення заборонено й зафіксовано');});
document.addEventListener('copy',e=>{if(!inExam())return;e.preventDefault();S.ac.copy++;save();});
document.addEventListener('cut',e=>{if(!inExam())return;e.preventDefault();S.ac.copy++;save();});
document.addEventListener('contextmenu',e=>{if(!inExam())return;e.preventDefault();S.ac.ctx++;save();});
const inExam=()=>['test','bugs','prog'].includes(S.phase);
function flash(t){const d=document.createElement('div');d.textContent=t;d.style.cssText='position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:var(--bad);color:#fff;padding:10px 18px;border-radius:10px;z-index:200;font-weight:600';document.body.append(d);setTimeout(()=>d.remove(),2500);}
/* ---------- РЕЄСТРАЦІЯ ---------- */
$('#regBtn').onclick=()=>{const n=$('#fio').value.trim().replace(/\s+/g,' '),g=$('#grp').value.trim();
if(n.split(' ').length<2||n.length<5)return $('#regErr').textContent='Введіть ПІБ повністю (щонайменше прізвище та ім’я).';
if(g.length<2)return $('#regErr').textContent='Введіть назву групи.';
if(!$('#agree').checked)return $('#regErr').textContent='Підтвердьте ознайомлення з правилами.';
S.student={name:n,group:g,indiv:document.querySelector('input[name=form]:checked').value==='indiv'};S.phase='pick';if(!S.order)S.order=shuffled([...Array(40).keys()].map(i=>i+1),S.seed);save();route();};
/* ---------- КВИТКИ ---------- */
function renderPick(){const g=$('#grid');g.innerHTML='';S.order.forEach((no,i)=>{const t=document.createElement('div');t.className='tk';t.innerHTML=`<div class="f back"></div><div class="f front"><span>Квиток</span><b>${no}</b></div>`;t.onclick=()=>pickTicket(i,no,t);g.append(t);});
if(S.ticket){const i=S.order.indexOf(S.ticket);const t=g.children[i];t.classList.add('flip');$$('#grid .tk').forEach(x=>{if(x!==t)x.classList.add('lock');});showBrief();}}
function pickTicket(i,no,el){if(S.ticket)return;S.ticket=no;S.phase='brief';save();$$('#grid .tk').forEach(x=>{if(x!==el)x.classList.add('lock');});el.classList.add('flip');$('#pickHint').textContent='Квиток обрано. Змінити його неможливо.';setTimeout(showBrief,1100);}
function showBrief(){$('#brief').style.display='block';$('#bigNo').textContent='№ '+S.ticket;$('#pickHint').textContent='Квиток обрано. Змінити його неможливо.';setPyStat();}
$('#startBtn').onclick=()=>{if(S.t0)return;S.t0=Date.now();S.phase='test';S.test={i:0,qStart:S.t0,ans:[]};save();route();};
/* ---------- ОСНОВНИЙ ЦИКЛ ---------- */
let tick=null;
function route(){setHdr();
if(S.phase==='reg'){show('s-reg');}
else if(S.phase==='pick'||S.phase==='brief'){show('s-pick');renderPick();}
else if(S.phase==='done'){show('s-done');renderDone();}
else{show('s-ex');renderStage(true);}
if(tick)clearInterval(tick);tick=setInterval(onTick,250);onTick();}
function setHdr(){const h=$('#hdrInfo');h.textContent=S.student&&S.student.name?`${S.student.name} · ${S.student.group}${S.student.indiv?' · індивід.':''}${S.ticket?' · квиток №'+S.ticket:''}`:'';$('#hdrTimer').style.display=inExam()?'':'none';}
function onTick(){if(!inExam())return;const now=Date.now(),left=S.t0+TOTAL-now;const T=$('#hdrTimer');T.textContent=fmt(left);T.className='timer'+(left<120000?' crit':left<300000?' warn':'');
if(left<=0){finish('time');return;}
if(S.phase==='test')tickTest(now);else if(S.phase==='bugs')tickBugs(now,left);else if(S.phase==='prog'){setStage(left,TOTAL);}}
function setStage(left,full){const e=$('#stTimer');if(e){e.textContent=fmt(left);e.style.color=left<60000?'var(--bad)':'';}}
function chips(){const p=S.phase;[['c1','test'],['c2','bugs'],['c3','prog']].forEach(([id,ph],i)=>{const o=['test','bugs','prog'];$('#'+id).className='chip '+(p===ph?'on':o.indexOf(p)>i?'done':'');});}
function renderStage(force){chips();if(S.phase==='test')renderTest();else if(S.phase==='bugs')renderBugs();else if(S.phase==='prog')renderProg();}
/* ---------- ТЕСТ ---------- */
let testSel=null,testDrawn=-1;
function qOf(i){return D.T[K().t[i]];}
function optsOf(i){const q=qOf(i);const all=[q.c,...q.w];return shuffled(all,S.seed+i*977+K().t[i]);}
function renderTest(){const i=S.test.i;if(i>=TEST_N){toBugs();return;}testDrawn=i;testSel=null;const q=qOf(i),o=optsOf(i);
$('#exBody').innerHTML=`<div class="topbar"><h2 style="margin:0">Питання ${i+1} з ${TEST_N}</h2><div class="sp"></div><span class="timer" id="qT">00:30</span></div>
<div class="bar" id="qBar"><i></i></div><div style="font-size:18px;font-weight:600">${esc(q.q)}</div>${q.code?`<pre class="code">${hl(q.code)}</pre>`:''}
<div class="opts">${o.map((t,k)=>`<button class="opt" data-k="${k}">${esc(t)}</button>`).join('')}</div>
<div class="row"><button class="btn pri" id="qNext">${i===TEST_N-1?'Завершити тест':'Далі →'}</button><span class="mut" style="align-self:center;font-size:13px">Якщо час вийде, буде зараховано вибраний варіант (якщо він є).</span></div>`;
$$('.opt').forEach(b=>b.onclick=()=>{$$('.opt').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');testSel=o[+b.dataset.k];});
$('#qNext').onclick=()=>submitQ(Date.now());}
function submitQ(now){const t=S.test;t.ans[t.i]=testSel;t.i++;t.qStart=now;save();if(t.i>=TEST_N)toBugs();else renderTest();}
function tickTest(now){const t=S.test;if(t.i>=TEST_N){toBugs();return;}
let guard=0;while(now>=t.qStart+TEST_SEC*MS&&t.i<TEST_N&&guard++<20){if(testDrawn!==t.i){t.ans[t.i]=null;}else t.ans[t.i]=testSel;t.i++;t.qStart+=TEST_SEC*MS;testSel=null;save();if(t.i<TEST_N){renderTest();}else{toBugs();return;}}
if(testDrawn!==t.i){renderTest();}
const left=t.qStart+TEST_SEC*MS-now,qT=$('#qT');if(qT){qT.textContent=fmt(left);const c=left<10000?'crit':left<20000?'warn':'';qT.className='timer '+c;const b=$('#qBar');b.className='bar '+c;b.firstElementChild.style.width=Math.max(0,left/(TEST_SEC*MS)*100)+'%';}
setStage(t.qStart+(TEST_N-t.i)*TEST_SEC*MS-now,0);}
function toBugs(){if(S.phase!=='test')return;S.phase='bugs';S.bugs={start:Date.now(),cur:0,picks:K().g.map(()=>({line:null,fix:null}))};save();renderStage();}
/* ---------- ПОМИЛКИ ---------- */
function bugOpts(i){const g=D.G[K().g[i]];return shuffled([g.fix,...g.wrong],S.seed+i*131+K().g[i]);}
function renderBugs(){const b=S.bugs,i=b.cur,g=D.G[K().g[i]],pk=b.picks[i],lines=g.code.split('\n');
$('#exBody').innerHTML=`<div class="tabs">${b.picks.map((p,k)=>`<button class="tab ${k===i?'on':''} ${p.line&&p.fix!=null?'ans':''}" data-k="${k}">Завдання ${k+1}</button>`).join('')}</div>
<div style="font-size:17px;font-weight:600">${esc(g.task)}</div>
<div class="mut" style="font-size:14px;margin:6px 0">Крок 1: клацніть на <b>рядок із помилкою</b>. Крок 2: оберіть правильне виправлення цього рядка.</div>
<pre class="code" style="padding:8px 6px">${lines.map((l,k)=>`<div class="ln ${pk.line===k+1?'pick':''}" data-l="${k+1}"><i>${k+1}</i><span>${hl(l)||' '}</span></div>`).join('')}</pre>
<div id="fixes">${pk.line?`<div style="font-weight:600">Рядок ${pk.line} — замінити на:</div><div class="opts">${bugOpts(i).map((t,k)=>`<button class="opt ${pk.fix===k?'sel':''}" data-k="${k}">${esc(t)}</button>`).join('')}</div>`:'<div class="mut">Спершу оберіть рядок.</div>'}</div>
<div class="row"><button class="btn" id="bPrev" ${i===0?'disabled':''}>← Назад</button><button class="btn" id="bNext" ${i===b.picks.length-1?'disabled':''}>Далі →</button><div class="sp"></div><button class="btn pri" id="bEnd">Завершити етап і перейти до програми</button></div>`;
$$('.tab').forEach(t=>t.onclick=()=>{b.cur=+t.dataset.k;save();renderBugs();});
$$('.ln').forEach(l=>l.onclick=()=>{pk.line=+l.dataset.l;pk.fix=null;save();renderBugs();});
$$('#fixes .opt').forEach(o=>o.onclick=()=>{pk.fix=+o.dataset.k;pk.fixText=bugOpts(i)[pk.fix];save();renderBugs();});
$('#bPrev').onclick=()=>{b.cur--;save();renderBugs();};$('#bNext').onclick=()=>{b.cur++;save();renderBugs();};
$('#bEnd').onclick=async()=>{const un=b.picks.filter(p=>!(p.line&&p.fix!=null)).length;const r=await modal(`<h3>Завершити етап?</h3><p>${un?`Без повної відповіді: <b>${un}</b> з ${b.picks.length}. `:''}Повернутись буде неможливо.</p>`,[['Продовжити роботу',false],['Завершити',true,'pri']]);if(r)toProg();};}
function tickBugs(now,left){const b=S.bugs,l=b.start+BUGMS-now;setStage(Math.min(l,left),BUGMS);if(l<=0)toProg();}
function toProg(){if(S.phase!=='bugs')return;S.phase='prog';S.bugs.end=Date.now();S.prog={start:Date.now(),code:D.P[K().p].sig+'\n    pass\n',runs:0};save();renderStage();}
/* ---------- ПРОГРАМА ---------- */
function renderProg(){const p=D.P[K().p];
$('#exBody').innerHTML=`<div class="split"><div><h2>${esc(p.title)}</h2><p>${esc(p.text)}</p>
<div class="mut" style="font-size:14px">Приклад виклику та очікуваний результат:</div><pre class="code">${esc(p.calls[0])}\n→ ${esc(p.exp[0])}</pre>
<div class="mut" style="font-size:13px">Перевіряється 5 прихованих викликів; бали — пропорційно кількості пройдених. Читання з клавіатури (input) недоступне — працюйте з параметрами функції. Python: <span class="pystat" id="pyStat2"></span></div></div>
<div><textarea class="ed" id="ed" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea>
<div class="row"><button class="btn" id="runBtn">▶ Запустити (приклади)</button><div class="sp"></div><button class="btn pri" id="subBtn">Здати роботу</button></div>
<div class="out" id="out">Натисніть «Запустити», щоб побачити вивід та результат прикладів.</div><div class="tests" id="tests"></div></div></div>`;
const ed=$('#ed');ed.value=S.prog.code;setPyStat();
ed.oninput=()=>{S.prog.code=ed.value;save();};
ed.onkeydown=e=>{if(e.key==='Tab'){e.preventDefault();const s=ed.selectionStart;ed.setRangeText('    ',s,ed.selectionEnd,'end');ed.oninput();}};
$('#runBtn').onclick=runExample;
$('#subBtn').onclick=async()=>{const r=await modal('<h3>Здати роботу?</h3><p>Після здачі змінити код буде неможливо. Залік завершиться.</p>',[['Ще попрацюю',false],['Здати і завершити',true,'pri']]);if(r)finish('submit');};}
async function runExample(){const p=D.P[K().p],b=$('#runBtn');b.disabled=true;$('#out').textContent='Виконується…';S.prog.runs++;save();
const r=await pyRun(S.prog.code,p.calls.slice(0,2),p.exp.slice(0,2),8000);b.disabled=false;
if(r.timeout){$('#out').textContent='⏱ Перевищено ліміт часу виконання (можливий нескінченний цикл).';return;}
if(r.err){$('#out').textContent=r.err;return;}
$('#out').textContent=(r.out||'(без виводу)')+(r.err?'\n'+r.err:'');
$('#tests').innerHTML=r.res.map((x,k)=>`<div class="${x.ok?'ok':'no'}">${x.ok?'✓':'✗'} ${esc(p.calls[k])} → ${esc(x.got)}${x.ok?'':' (очікувалось '+esc(p.exp[k])+')'}</div>`).join('');}
/* ---------- ЗАВЕРШЕННЯ ---------- */
let finishing=false;
async function finish(reason){if(finishing)return;finishing=true;clearInterval(tick);
const wasPhase=S.phase;
// дописати тест
if(S.test){while(S.test.i<TEST_N){S.test.ans[S.test.i]=(S.test.i===testDrawn&&wasPhase==='test')?testSel:null;S.test.i++;}}
if(S.phase==='test'&&!S.bugs)S.bugs={start:Date.now(),cur:0,picks:K().g.map(()=>({line:null,fix:null}))};
if(!S.prog)S.prog={start:Date.now(),code:'',runs:0};
$('#exBody').innerHTML='<h2>Формується звіт…</h2><p class="mut">Перевірка програми прихованими тестами.</p>';
S.phase='finishing';
const k=K(),res={reason,end:Date.now()};
// тест
res.test=k.t.map((qi,i)=>{const q=D.T[qi],a=S.test.ans[i];return {q:q.q,code:q.code,chosen:a==null?null:a,correct:q.c,ok:a===q.c};});
res.testScore=res.test.filter(x=>x.ok).length;
// помилки
res.bugs=k.g.map((gi,i)=>{const g=D.G[gi],p=(S.bugs&&S.bugs.picks[i])||{};const lineOk=p.line===g.ln;const fixOk=lineOk&&p.fixText===g.fix;return {task:g.task,code:g.code,line:p.line||null,fixText:p.fixText||null,rightLine:g.ln,rightFix:g.fix,lineOk,fixOk,fixAny:p.fixText===g.fix};});
res.bugScore=res.bugs.reduce((s,b)=>s+(b.lineOk?1:0)+(b.fixOk?1:0),0);
// програма
const pr=D.P[k.p];res.prog={title:pr.title,text:pr.text,code:S.prog.code,tests:[],passed:0,total:pr.calls.length,status:'ok'};
const clean=(S.prog.code||'').trim();
if(!clean||clean===pr.sig.trim()+'\n    pass'||clean===(pr.sig+'\n    pass').trim()){res.prog.status='empty';res.prog.tests=pr.calls.map((c,i)=>({call:c,exp:pr.exp[i],got:'—',ok:false}));}
else{
 if(pyState==='loading'){for(let i=0;i<30&&pyState==='loading';i++)await new Promise(r=>setTimeout(r,500));}
 const r=await pyRun(S.prog.code,pr.calls,pr.exp,15000);
 if(r.timeout){res.prog.status='timeout';res.prog.tests=pr.calls.map((c,i)=>({call:c,exp:pr.exp[i],got:'перевищено ліміт часу',ok:false}));}
 else if(r.err&&!r.res){res.prog.status='manual';res.prog.note=r.err;res.prog.tests=pr.calls.map((c,i)=>({call:c,exp:pr.exp[i],got:'не перевірено',ok:false}));}
 else{res.prog.err=r.err||null;res.prog.tests=pr.calls.map((c,i)=>({call:c,exp:pr.exp[i],got:r.res[i].got,ok:r.res[i].ok}));}
}
res.prog.passed=res.prog.tests.filter(t=>t.ok).length;
res.progScore=Math.round(20*res.prog.passed/res.prog.total*10)/10;
res.total=Math.round((res.testScore+res.bugScore+res.progScore)*10)/10;res.pct=Math.round(res.total/40*100);
res.grade=res.pct>=90?'Відмінно (A)':res.pct>=82?'Дуже добре (B)':res.pct>=74?'Добре (C)':res.pct>=64?'Задовільно (D)':res.pct>=PASS?'Достатньо (E)':'Не зараховано';res.passed=res.pct>=PASS;
res.start=S.t0;res.durationMs=Math.min(res.end,S.t0+TOTAL)-S.t0;
res.ac=Object.assign({},S.ac);
res.code=(function(){let h=2166136261;const s=JSON.stringify([S.student,S.ticket,res.testScore,res.bugScore,res.progScore,res.start,'puet-ok16']);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(16).toUpperCase().padStart(8,'0');})();
S.result=res;S.phase='done';save();finishing=false;route();}
/* ---------- ПІДСУМОК ---------- */
function renderDone(){const r=S.result;if(!r)return;
$('#doneBody').innerHTML=`<div style="text-align:center"><div class="mut">Залік завершено</div><div class="big">${r.total} / 40</div>
<div style="font-size:20px;font-weight:700">${r.pct}% · ${esc(r.grade)} <span class="badge ${r.passed?'ok':'no'}">${r.passed?'зараховано':'не зараховано'}</span></div></div>
<table class="res"><tr><th>Етап</th><th>Бали</th></tr>
<tr><td>1 · Тест</td><td>${r.testScore} / 12</td></tr><tr><td>2 · Знайди помилки</td><td>${r.bugScore} / 8</td></tr>
<tr><td>3 · Програма</td><td>${r.progScore} / 20 (тестів ${r.prog.passed} з ${r.prog.total})${r.prog.status==='manual'||r.prog.status==='timeout'?' — потребує перевірки викладачем':''}</td></tr></table>
<p class="mut">${esc(S.student.name)}, ${esc(S.student.group)} · форма: ${formName()} · квиток № ${S.ticket} · витрачено ${fmt(r.durationMs)} · код звіту <span class="mono">${r.code}</span></p>
<div class="row" style="justify-content:center"><button class="btn pri" id="pdfBtn">⬇ Завантажити PDF-звіт</button><button class="btn" id="txtBtn">Скопіювати текстовий звіт</button></div>
<div class="err" id="dlMsg" style="text-align:center"></div>
<details class="det"><summary>Розбір відповідей</summary>${detailsHtml(r)}</details>`;
$('#pdfBtn').onclick=downloadPdf;$('#txtBtn').onclick=copyText;}
function detailsHtml(r){let h='<h3>Тест</h3>'+r.test.map((t,i)=>`<div style="margin:8px 0"><b>${i+1}.</b> ${esc(t.q)}${t.code?`<pre class="code">${esc(t.code)}</pre>`:''}<div>Ваша відповідь: <span class="badge ${t.ok?'ok':'no'}">${esc(t.chosen==null?'— немає —':t.chosen)}</span>${t.ok?'':` · правильно: <b>${esc(t.correct)}</b>`}</div></div>`).join('');
h+='<h3>Знайди помилки</h3>'+r.bugs.map((b,i)=>`<div style="margin:8px 0"><b>${i+1}.</b> ${esc(b.task)}<pre class="code">${esc(b.code)}</pre><div>Рядок: ${b.line||'—'} ${b.lineOk?'✓':`✗ (правильно: ${b.rightLine})`} · виправлення: ${b.fixOk?'✓':'✗'}${b.fixOk?'':`<pre class="code">${esc(b.rightFix)}</pre>`}</div></div>`).join('');
h+=`<h3>Програма: ${esc(r.prog.title)}</h3><pre class="code">${esc(r.prog.code||'(порожньо)')}</pre><div class="tests">${r.prog.tests.map(t=>`<div class="${t.ok?'ok':'no'}">${t.ok?'✓':'✗'} ${esc(t.call)} → ${esc(t.got)}${t.ok?'':' (очікувалось '+esc(t.exp)+')'}</div>`).join('')}</div>`;return h;}
function textReport(){const r=S.result;return `ПРОТОКОЛ ЗАЛІКУ — Сучасні мови програмування\nПолтавський фаховий коледж\nСтудент: ${S.student.name}, група ${S.student.group}\nФорма навчання: ${formName()}\nКвиток № ${S.ticket}\nПочаток: ${dt(r.start)}, тривалість: ${fmt(r.durationMs)}\nТест: ${r.testScore}/12; Помилки: ${r.bugScore}/8; Програма: ${r.progScore}/20 (${r.prog.passed}/${r.prog.total} тестів)\nРазом: ${r.total}/40 (${r.pct}%) — ${r.grade}\nПеремикань вкладки: ${r.ac.hidden}; втрат фокусу: ${r.ac.blur}; спроб вставки: ${r.ac.paste}\nКод звіту: ${r.code}\n\nКод програми:\n${r.prog.code}`;}
async function copyText(){const m=$('#dlMsg');try{await navigator.clipboard.writeText(textReport());m.style.color='var(--ok)';m.textContent='Скопійовано.';}catch(e){m.style.color='var(--bad)';m.textContent='Не вдалося скопіювати — скористайтесь розбором нижче та зробіть скріншот.';}}
async function downloadPdf(){const m=$('#dlMsg');m.style.color='var(--mut)';m.textContent='Створення PDF…';
try{const buf=await buildPdf(S.result);const fn=`Zalik_${S.student.group}_${S.student.name.split(' ')[0]}_kvytok${S.ticket}.pdf`.replace(/[^\p{L}\p{N}.-]+/gu,'_');
let dl=null,inViewer=!!(window.claude&&window.claude.use);
if(inViewer){try{dl=await window.claude.use('downloads');}catch(e){dl=null;}}
if(dl){await dl.save({filename:fn,data:buf});}
else if(inViewer){m.style.color='var(--bad)';m.textContent='Завантаження файлів у цьому вікні недоступне. Відкрийте сторінку в браузері або скопіюйте текстовий звіт.';return;}
else{const url=URL.createObjectURL(new Blob([buf],{type:'application/pdf'}));const a=document.createElement('a');a.href=url;a.download=fn;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);}
m.style.color='var(--ok)';m.textContent='PDF сформовано: '+fn;}
catch(e){m.style.color='var(--bad)';m.textContent=(e&&e.code==='declined')?'Збереження скасовано.':'Не вдалося зберегти PDF'+(e&&e.message?': '+e.message:'')+'. Спробуйте ще раз або скопіюйте текстовий звіт.';}}
/* ---------- PDF ---------- */
function loadScript(src){return new Promise((res,rej)=>{if(window.jspdf)return res();const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('jsPDF'));document.head.append(s);});}
async function b64(url){return (await (await fetch(url)).text()).trim();}
async function logoData(){const im=new Image();im.src='logo.png';await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0);return c.toDataURL('image/png');}
async function buildPdf(r){await loadScript('lib/jspdf.umd.min.js');
const [fs,fb,fm,lg]=await Promise.all([b64('fonts/Sans.b64.txt'),b64('fonts/Bold.b64.txt'),b64('fonts/Mono.b64.txt'),logoData()]);
const {jsPDF}=window.jspdf,doc=new jsPDF({unit:'mm',format:'a4'});
doc.addFileToVFS('S.ttf',fs);doc.addFont('S.ttf','DV','normal');doc.addFileToVFS('B.ttf',fb);doc.addFont('B.ttf','DV','bold');doc.addFileToVFS('M.ttf',fm);doc.addFont('M.ttf','DVM','normal');
const PW=210,M=15,CW=PW-2*M;let y=M;
const page=()=>{doc.addPage();y=M;};
const need=h=>{if(y+h>285)page();};
function tx(t,o={}){const size=o.size||10,font=o.mono?'DVM':'DV';doc.setFont(font,o.bold?'bold':'normal');doc.setFontSize(size);if(o.color)doc.setTextColor(...o.color);else doc.setTextColor(30,40,55);
const w=o.w||CW,ind=o.ind||0,lines=doc.splitTextToSize(String(t),w-ind),lh=size*0.43+0.9;
for(const l of lines){need(lh);doc.text(l,M+ind,y+size*0.3);y+=lh;}y+=o.gap??1;}
function box(lines,mono){const size=8.5,lh=4;const ls=[];lines.forEach(l=>doc.splitTextToSize(l===''?' ':l,CW-6).forEach(x=>ls.push(x)));doc.setFont('DVM','normal');doc.setFontSize(size);
let i=0;while(i<ls.length){need(lh*2+4);const room=Math.floor((285-y-3)/lh);const chunk=ls.slice(i,i+Math.max(2,room));const h=chunk.length*lh+3;doc.setFillColor(240,244,250);doc.setDrawColor(210,219,232);doc.rect(M,y,CW,h,'FD');doc.setTextColor(25,35,50);chunk.forEach((l,k)=>doc.text(l,M+3,y+3.6+k*lh));y+=h+2;i+=chunk.length;}}
// шапка
doc.addImage(lg,'PNG',M,y,22,22);
doc.setFont('DV','bold');doc.setFontSize(16);doc.setTextColor(11,70,140);doc.text('ПРОТОКОЛ СКЛАДАННЯ ЗАЛІКУ',M+27,y+8);
doc.setFont('DV','normal');doc.setFontSize(10.5);doc.setTextColor(60,70,90);doc.text('Сучасні мови програмування (ОК16) · Python',M+27,y+14);doc.text('Полтавський фаховий коледж',M+27,y+19.5);y+=28;
doc.setDrawColor(11,107,203);doc.setLineWidth(.6);doc.line(M,y,PW-M,y);y+=5;
const kv=(k,v)=>{need(7);doc.setFont('DV','bold');doc.setFontSize(10.5);doc.setTextColor(60,70,90);doc.text(k,M,y+4);doc.setFont('DV','normal');doc.setTextColor(20,30,45);const ls=doc.splitTextToSize(String(v),CW-48);doc.text(ls,M+48,y+4);y+=Math.max(6.5,ls.length*5.2);};
kv('Студент:',S.student.name);kv('Група:',S.student.group);kv('Форма навчання:',formName()+(S.student.indiv?' (полегшені завдання, теми практичних 1–6)':''));kv('Квиток №:',S.ticket);kv('Початок:',dt(r.start));kv('Завершення:',dt(r.end)+(r.reason==='time'?' (вичерпано час)':''));kv('Витрачено часу:',fmt(r.durationMs)+' з 40:00');kv('Код звіту:',r.code);
y+=3;
// таблиця балів
const rows=[['Етап','Максимум','Отримано'],['1 · Тест (12 питань, 30 с на питання)','12',String(r.testScore)],['2 · Знайди помилки (4 завдання)','8',String(r.bugScore)],['3 · Програма ('+r.prog.passed+' з '+r.prog.total+' тестів)','20',String(r.progScore)],['РАЗОМ','40',String(r.total)]];
rows.forEach((row,i)=>{need(8);const h=7.5;if(i===0){doc.setFillColor(11,107,203);doc.rect(M,y,CW,h,'F');}else if(i===rows.length-1){doc.setFillColor(225,236,250);doc.rect(M,y,CW,h,'F');}else{doc.setDrawColor(210,219,232);doc.line(M,y+h,PW-M,y+h);}
doc.setFont('DV',i===0||i===rows.length-1?'bold':'normal');doc.setFontSize(10.5);doc.setTextColor(i===0?255:20,i===0?255:30,i===0?255:45);doc.text(row[0],M+2,y+5.2);doc.text(row[1],M+118,y+5.2);doc.text(row[2],M+148,y+5.2);y+=h;});
y+=5;doc.setFont('DV','bold');doc.setFontSize(14);doc.setTextColor(r.passed?15:200,r.passed?140:40,r.passed?80:40);doc.text(`Результат: ${r.pct}% — ${r.grade} — ${r.passed?'ЗАРАХОВАНО':'НЕ ЗАРАХОВАНО'}`,M,y+5);y+=11;
tx('Спостереження системи (довідково): перемикань вкладки — '+r.ac.hidden+' (загалом '+Math.round(r.ac.hiddenMs/1000)+' с поза вікном); втрат фокусу вікна — '+r.ac.blur+'; заблокованих спроб вставлення — '+r.ac.paste+'; спроб копіювання — '+r.ac.copy+'; виклик контекстного меню — '+r.ac.ctx+'. Ці дані мають довідковий характер і не є доказом порушення.',{size:8.5,color:[90,100,120]});
if(r.prog.status==='manual'||r.prog.status==='timeout')tx('⚠ Програму не вдалося перевірити автоматично — потрібна перевірка викладачем.',{size:10,bold:true,color:[200,100,0]});
// тест
page();tx('1. ТЕСТ',{size:14,bold:true,color:[11,70,140],gap:3});
r.test.forEach((t,i)=>{need(22);tx(`${i+1}. ${t.q}`,{size:10,bold:true,gap:1.5});if(t.code)box(t.code.split('\n'),true);
tx('Відповідь студента: '+(t.chosen==null?'— без відповіді —':t.chosen)+(t.ok?'   ✓ вірно':'   ✗ невірно'),{size:9.5,ind:3,color:t.ok?[15,140,80]:[200,40,40],mono:false,gap:.5});
if(!t.ok)tx('Правильна відповідь: '+t.correct,{size:9.5,ind:3,color:[40,60,90],gap:2.5});else y+=2;});
page();tx('2. ЗНАЙДИ ПОМИЛКИ',{size:14,bold:true,color:[11,70,140],gap:3});
r.bugs.forEach((b,i)=>{need(30);tx(`${i+1}. ${b.task}`,{size:10,bold:true,gap:1.5});box(b.code.split('\n').map((l,k)=>String(k+1).padStart(2)+' │ '+l),true);
tx(`Обраний рядок: ${b.line||'—'} ${b.lineOk?'✓':'✗ (хибний рядок — '+b.rightLine+')'}`,{size:9.5,ind:3,color:b.lineOk?[15,140,80]:[200,40,40],gap:.5});
tx('Обране виправлення: '+(b.fixText||'—')+(b.fixOk?'   ✓':'   ✗'),{size:9.5,ind:3,color:b.fixOk?[15,140,80]:[200,40,40],mono:true,gap:.5});
if(!b.fixOk)tx('Правильно: '+b.rightFix,{size:9.5,ind:3,color:[40,60,90],mono:true,gap:3});else y+=3;});
page();tx('3. ПРОГРАМА: '+r.prog.title,{size:14,bold:true,color:[11,70,140],gap:2});tx(r.prog.text,{size:10,gap:3});
tx('Код студента:',{size:10,bold:true});box((r.prog.code||'(порожньо)').split('\n'),true);
tx('Результати прихованих тестів:',{size:10,bold:true});
r.prog.tests.forEach(t=>tx((t.ok?'✓ ':'✗ ')+t.call+'  →  '+t.got+(t.ok?'':'   (очікувалось '+t.exp+')'),{size:8.5,mono:true,color:t.ok?[15,140,80]:[200,40,40],gap:.8}));
if(r.prog.err)tx('Помилка виконання: '+r.prog.err,{size:9,color:[200,40,40]});
const n=doc.getNumberOfPages();for(let p=1;p<=n;p++){doc.setPage(p);doc.setFont('DV','normal');doc.setFontSize(8);doc.setTextColor(120,130,150);doc.text(`${S.student.name}, ${S.student.group} · квиток ${S.ticket} · код ${r.code}`,M,291);doc.text(`${p} / ${n}`,PW-M,291,{align:'right'});}
return doc.output('arraybuffer');}
/* ---------- викладач ---------- */
$('#tchLink').onclick=async()=>{const m=$('#modal');$('#modalBody').innerHTML=`<h3>Панель викладача</h3><label for="pin">PIN</label><input type="text" id="pin" autocomplete="off"><div class="err" id="pinErr"></div><div id="tchBody"></div><div class="row"><button class="btn" id="tcClose">Закрити</button><button class="btn pri" id="tcOk">Увійти</button></div>`;m.classList.add('on');
$('#tcClose').onclick=()=>m.classList.remove('on');
$('#tcOk').onclick=()=>{if($('#pin').value!==TEACHER_PIN){$('#pinErr').textContent='Невірний PIN.';return;}$('#pinErr').textContent='';
const st=S.student&&S.student.name?`${esc(S.student.name)}, ${esc(S.student.group)}, квиток ${S.ticket||'—'}, етап: ${esc(S.phase)}`:'Сесія порожня';
$('#tchBody').innerHTML=`<p>${st}</p><button class="btn dng" id="rst">Скинути сесію на цьому пристрої</button>`;
$('#rst').onclick=()=>{try{localStorage.removeItem(KEY);}catch(e){}S=newState();m.classList.remove('on');if(tick)clearInterval(tick);route();};};};
/* ---------- старт ---------- */
spawn();
if(S.phase==='finishing'){S.phase='prog';}
route();
if(inExam()&&Date.now()>=S.t0+TOTAL)finish('time');
})();
