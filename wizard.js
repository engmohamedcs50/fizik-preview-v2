/* ================= DATA ================= */
const BRANCHES = [
{ id:'sheraton', name:'فرع الشيراتون', area:'شيراتون المطار · النزهة · القاهرة', icon:'🏥',
days:[0,1,2,3,4,6], phone:'01029900121',
map:'https://maps.google.com/?q=Fizik+Sheraton+87+Almosheer+Ahmed+Ismail' },
{ id:'tagamoa', name:'فرع القاهرة الجديدة', area:'Sun City · التجمع الأول · القاهرة', icon:'🌿',
days:[0,1,2,3,4,6], phone:'01040030777',
map:'https://maps.google.com/?q=Fizik+New+Cairo+Sun+City' },
{ id:'zayed', name:'فرع الشيخ زايد', area:'ويست سكوير مول · بيفرلي هيلز · الجيزة', icon:'⭐',
days:[0,1,2,3,4,6], phone:'01029900106',
map:'https://maps.google.com/?q=Fizik+Sheikh+Zayed+West+Square' },
{ id:'nasr', name:'فرع مدينة نصر', area:'101 ش مصطفى النحاس · عيادات النسيم', icon:'🩺',
days:[0,1,2,3,4,6], phone:'01552291929',
map:'https://maps.google.com/?q=101+Mostafa+El+Nahaas+Nasr+City' },
{ id:'manial', name:'فرع المنيل', area:'9 ش سعيد ذو الفقار · المنيل', icon:'💚',
days:[0,1,2,3,4,6], phone:'01145103537',
map:'https://maps.google.com/?q=Fizik+Manial+Saeed+Zou+Al+Fekar' },
{ id:'mansoura', name:'فرع المنصورة', area:'برج الشواف 2 · خلف الاستاد', icon:'🏙️',
days:[0,1,2,3,4,6], phone:'01098757776',
map:'https://maps.google.com/?q=Fizik+Mansoura+Shawaf+Tower' },
{ id:'zagazig', name:'فرع الزقازيق', area:'برج يثرب · 1 ش القومية · الشرقية', icon:'📍',
days:[0,1,2,3,4,6], phone:'01040640646',
map:'https://maps.google.com/?q=Fizik+Zagazig' },
{ id:'air-defense', name:'فرع دار الدفاع الجوي', area:'شارع النزهة · مدينة نصر · القاهرة', icon:'🛡️',
days:[0,1,2,3,4,6], phone:'',
map:'https://maps.google.com/?q=دار+الدفاع+الجوي+شارع+النزهة+مدينة+نصر+Fizik' },
];
const SERVICES = [
{ id:'first',  name:'كشف وتقييم حركي أول', desc:'تقييم شامل + خطة علاج', dur:'60 دقيقة' },
{ id:'session',name:'جلسة علاج طبيعي',     desc:'جلسة فردية مع معالج',   dur:'45 دقيقة' },
{ id:'sports', name:'تأهيل رياضي',          desc:'استشفاء وإعادة تأهيل',  dur:'60 دقيقة' },
{ id:'follow', name:'جلسة متابعة',          desc:'متابعة التقدم والقياس', dur:'30 دقيقة' },
];
const INSURERS = ['بدون تأمين','بوبا مصر','ميد كير','مصر للتأمين','التأمين الصحي','أخرى'];
const SLOT_HOURS = [11,12,13,14,16,17,18,19,20];
const DAY_NAMES = ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
/* ================= STATE ================= */
const S = { step:1, branch:null, service:null, date:null, time:null, name:'', phone:'', email:'', reason:'', ins:null, notes:'', ref:null };
/* ================= RENDER: BRANCHES ================= */
function renderBranches(){
const g = document.getElementById('wz-branchGrid');
g.innerHTML = BRANCHES.map(b => `
<div class="b-card ${S.branch===b.id?'sel':''}" onclick="pickBranch('${b.id}')" id="bc-${b.id}">
<div class="chk">✓</div>
<div class="b-head">
<div class="b-ic">${b.icon}</div>
<div><div class="nm">${b.name}</div><div class="ar">${b.area}</div></div>
</div>
<div class="days">${DAY_NAMES.map((d,i)=>`<span class="day ${b.days.includes(i)?'on':''}">${d.slice(0,4)}</span>`).join('')}</div>
<div class="b-links">
<a href="${b.map}" target="_blank" rel="noopener" onclick="event.stopPropagation()">📍 افتح الخريطة</a>
${b.phone?`<a href="tel:${b.phone}" onclick="event.stopPropagation()">📞 ${b.phone}</a>`:`<a href="tel:01093000050" onclick="event.stopPropagation()">📞 الخط الموحد</a>`}
</div>
</div>`).join('');
}
function pickBranch(id){ S.branch = id; S.date=null; S.time=null; renderBranches(); updateSummary('wz-sumBranch', BRANCHES.find(b=>b.id===id).name); try{ if(!window.__wzStarted){ window.__wzStarted=true; (window.fizikTrack||function(){})('booking_started',{form_id:'bookingForm',branch_slug:WZ_SLUG[id]||undefined}); } }catch(e){} }
/* ================= RENDER: SERVICES ================= */
function renderServices(){
document.getElementById('wz-srvGrid').innerHTML = SERVICES.map(s=>`
<div class="srv ${S.service===s.id?'sel':''}" onclick="pickService('${s.id}')">
<div class="t">${s.name}</div><div class="d">${s.desc}</div><div class="dur">⏱ ${s.dur}</div>
</div>`).join('');
}
function pickService(id){ S.service=id; renderServices(); updateSummary('wz-sumService', SERVICES.find(s=>s.id===id).name); }
/* ================= RENDER: DATES ================= */
function renderDates(){
const b = BRANCHES.find(x=>x.id===S.branch) || BRANCHES[0];
const strip = document.getElementById('wz-dateStrip');
let html='';
const today=new Date();
for(let i=0;i<14;i++){
const d=new Date(today); d.setDate(today.getDate()+i);
const open=b.days.includes(d.getDay());
const key=d.toISOString().slice(0,10);
html+=`<div class="dchip ${open?'':'off'} ${S.date===key?'sel':''} ${i===0?'today':''}" ${open?`onclick="pickDate('${key}')"`:''}>
<div class="dn">${DAY_NAMES[d.getDay()]}</div>
<div class="dd">${d.getDate()}</div>
<div class="dm">${i===0?'اليوم':MONTHS[d.getMonth()].slice(0,6)}</div>
</div>`;
}
strip.innerHTML=html;
document.getElementById('wz-branchEcho').textContent=b.name;
}
function pickDate(key){ S.date=key; S.time=null; renderDates(); renderSlots();
const d=new Date(key+'T12:00:00');
updateSummary('wz-sumDate', `${DAY_NAMES[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`);
}
/* ================= RENDER: SLOTS ================= */
function renderSlots(){
const w=document.getElementById('wz-slotWrap');
if(!S.date){ w.innerHTML='<p class="pane-sub">اختار التاريخ الأول وسأوريك الأوقات المتاحة ⏳</p>'; return; }
const mk = (title, hours) => `
<div class="shift"><i></i> ${title}</div>
<div class="slots">${hours.map(h=>{
const lbl=(h>12?h-12:h)+':00 '+(h>=12?'م':'ص');
const key=h+':00';
return `<div class="slot ${S.time===key?'sel':''}" onclick="pickTime('${key}')">${lbl}</div>`;
}).join('')}</div>`;
w.innerHTML = mk('الفترة الصباحية', SLOT_HOURS.filter(h=>h<15)) + mk('الفترة المسائية', SLOT_HOURS.filter(h=>h>=15));
}
function pickTime(t){ S.time=t; renderSlots(); updateSummary('wz-sumTime', fmtTime(t)); }
function fmtTime(t){ const h=parseInt(t); return (h>12?h-12:h)+':00 '+(h>=12?'م':'ص'); }
/* ================= INSURANCE ================= */
function renderIns(){
document.getElementById('wz-insGrid').innerHTML = INSURERS.map(i=>`
<div class="ins ${S.ins===i?'sel':''}" onclick="pickIns('${i}')">${i}</div>`).join('');
}
function pickIns(i){ S.ins=i; renderIns(); updateSummary('wz-sumIns', i); renderReview();}
/* ================= SUMMARY ================= */
function updateSummary(id, val){
const el=document.getElementById(id);
el.textContent=val; el.classList.remove('empty','pop');
void el.offsetWidth; el.classList.add('bkPop');
}
function syncDetails(){
S.name=document.getElementById('wz-fName').value.trim();
S.phone=document.getElementById('wz-fPhone').value.trim();
S.email=document.getElementById('wz-fEmail').value.trim();
S.reason=document.getElementById('wz-fReason').value.trim();
S.notes=document.getElementById('wz-fNotes').value.trim();
if(S.name) updateSummary('wz-sumName', S.name);
}
/* ================= STEPS ================= */
function goStep(n){
if(n>S.step && !validate(S.step)) return;
syncDetails();
S.step=n;
for(let i=1;i<=4;i++){
const p=document.getElementById('wz-pane'+i);
p.style.display = i===n?'block':'none';
if(i===n){ p.style.animation='none'; void p.offsetWidth; p.style.animation=''; }
}
document.getElementById('wz-paneDone').style.display='none';
document.querySelectorAll('#wz-stepper li').forEach(li=>{
const s=+li.dataset.s;
li.classList.toggle('active', s===n);
li.classList.toggle('done', s<n);
li.querySelector('.n').textContent = s<n?'✓':s;
});
document.getElementById('wz-pbar').style.width=((n-1)/3*100)+'%';
if(n===2){ renderServices(); renderDates(); renderSlots(); }
if(n===4){ renderIns(); renderReview(); }
/* no page scroll — motion stays inside the form */
}
function validate(n){
clearErrors();
if(n===1 && !S.branch){ shake('wz-branchGrid'); toastMsg('اختار الفرع الأول'); return false; }
if(n===2){
if(!S.service){ shake('wz-srvGrid'); return false; }
if(!S.date){ shake('wz-dateStrip'); return false; }
if(!S.time){ shake('wz-slotWrap'); return false; }
}
if(n===3){
let ok=true;
if(document.getElementById('wz-fName').value.trim().length<3){ showErr('wz-fName','wz-errName'); ok=false; }
if(!/^01[0125][0-9]{8}$/.test(document.getElementById('wz-fPhone').value.replace(/\s/g,''))){ showErr('wz-fPhone','wz-errPhone'); ok=false; }
return ok;
}
return true;
}
function clearErrors(){
['wz-fName','wz-fPhone'].forEach(id=>document.getElementById(id).classList.remove('err'));
['wz-errName','wz-errPhone','wz-errConsent'].forEach(id=>document.getElementById(id).classList.remove('show'));
document.getElementById('wz-consentBox').classList.remove('err');
}
function showErr(field,msg){ document.getElementById(field).classList.add('err'); document.getElementById(msg).classList.add('show'); }
function shake(id){ const el=document.getElementById(id); el.style.animation='none'; void el.offsetWidth; el.style.animation='shake .4s'; }
const st=document.createElement('style'); st.textContent='@keyframes bkShake{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-9px)}40%,80%{transform:translateX(9px)}}'; document.head.appendChild(st);
function toastMsg(t){ const d=document.createElement('div'); d.textContent=t;
d.style.cssText='position:fixed;bottom:22px;right:22px;background:#18274e;color:#fff;padding:13px 20px;border-radius:13px;font-weight:800;z-index:9999;box-shadow:0 14px 30px rgba(0,0,0,.3);animation:bkFade .3s';
document.body.appendChild(d); setTimeout(()=>d.remove(),2200); }
/* ================= REVIEW ================= */
function renderReview(){
const b=BRANCHES.find(x=>x.id===S.branch), s=SERVICES.find(x=>x.id===S.service);
const d=S.date?new Date(S.date+'T12:00:00'):null;
const html = `
<div class="r"><span class="k">الفرع</span><span class="v">${b?b.name:'—'}</span></div>
<div class="r"><span class="k">الخدمة</span><span class="v">${s?s.name+' ('+s.dur+')':'—'}</span></div>
<div class="r"><span class="k">الموعد</span><span class="v">${d?DAY_NAMES[d.getDay()]+' '+d.getDate()+' '+MONTHS[d.getMonth()]+' — '+fmtTime(S.time):'—'}</span></div>
<div class="r"><span class="k">الاسم</span><span class="v">${S.name||'—'}</span></div>
<div class="r"><span class="k">الموبايل</span><span class="v" dir="ltr">${S.phone||'—'}</span></div>
<div class="r"><span class="k">التأمين</span><span class="v">${S.ins||'—'}</span></div>
${S.reason?`<div class="r"><span class="k">سبب الزيارة</span><span class="v">${S.reason}</span></div>`:''}
`;
document.getElementById('wz-reviewBox').innerHTML = html;
const dr=document.getElementById('wz-doneReview'); if(dr) dr.innerHTML = html;
}
/* ================= SUBMIT ================= */
/* ===== REAL BOOKING PIPELINE — same EF + tracking as the original form ===== */
const FIZIK_API='https://gcbtbthaxbcupqgbjppi.supabase.co/functions/v1/booking';
const MAIN_WA='201093000050';
const WZ_SLUG={sheraton:'sheraton',tagamoa:'new-cairo',zayed:'sheikh-zayed',nasr:'nasr-city',manial:'manial',mansoura:'mansoura',zagazig:'zagazig','air-defense':'air-defense'};
const WZ_SVC={first:'physiotherapy',session:'physiotherapy',sports:'sports-rehabilitation',follow:'physiotherapy'};
window.fizikWzSlugs=WZ_SLUG;
const wzUuid=()=>(crypto&&crypto.randomUUID)?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c==='x'?r:(r&3|8)).toString(16)});
const wzSid=()=>{let v=sessionStorage.getItem('fizik_sid');if(!v){v=wzUuid();sessionStorage.setItem('fizik_sid',v)}return v};
let wzIdemKey=null;
function wzPeriod(){const h=parseInt(S.time,10)||0;return h<13?'صباحًا':h<19?'ظهرًا':'مساءً'}
function wzNote(){
const svc=SERVICES.find(x=>x.id===S.service);
const bits=[fmtTime(S.time), svc?svc.name:''];
if(S.ins && S.ins!=='بدون تأمين') bits.push('تأمين '+S.ins);
if(S.reason) bits.push(S.reason);
if(S.notes) bits.push(S.notes);
let n=bits.filter(Boolean).join(' · ');
if(n.length>160) n=n.slice(0,157)+'...';
return n;
}
function wzWaText(ref){
const b=BRANCHES.find(x=>x.id===S.branch), svc=SERVICES.find(x=>x.id===S.service);
return 'طلب موعد مبدئي - فيزيك\nالاسم: '+S.name+'\nرقم التواصل: '+S.phone+
(S.email?'\nالبريد: '+S.email:'')+
'\nالفرع: '+(b?b.name+' - '+b.area:'')+
'\nالخدمة: '+(svc?svc.name+' ('+svc.dur+')':'')+
'\nالتاريخ: '+S.date+'\nالوقت: '+fmtTime(S.time)+
(S.ins&&S.ins!=='بدون تأمين'?'\nالتأمين: '+S.ins:'')+
(S.reason?'\nسبب الزيارة: '+S.reason:'')+
(S.notes?'\nملاحظات: '+S.notes:'')+
(ref?'\nرقم الطلب: '+ref:'')+
'\nأرجو التواصل لتأكيد التوافر.';
}
function wzShowError(msg){
const e=document.getElementById('wz-errConsent');
e.textContent=msg; e.style.display='block';
}
async function submitBooking(){
syncDetails();
const errBox=document.getElementById('wz-errConsent');
errBox.style.display='none';
if(!document.getElementById('wz-fConsent').checked){
wzShowError('لازم توافق على مشاركة البيانات عشان نكمل');
document.getElementById('wz-consentBox').classList.add('err');
return;
}
if(!S.branch||!S.service||!S.date||!S.time){ wzShowError('اكمل بيانات الحجز الأول (الفرع والخدمة والميعاد).'); return; }
const btn=document.querySelector('#wz-pane4 .btn-green');
const btnHtml=btn?btn.innerHTML:'';
if(btn){btn.disabled=true;btn.innerHTML='جارٍ الإرسال...'}
let ref=null;
try{
const res=await fetch(FIZIK_API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
full_name:S.name, phone:S.phone,
branch_slug:WZ_SLUG[S.branch]||'', service_slug:WZ_SVC[S.service]||'',
preferred_date:S.date, preferred_period:wzPeriod(), note:wzNote(),
consent:true, website:'', session_id:wzSid(),
idempotency_key:(wzIdemKey=wzIdemKey||wzUuid())
})});
const j=await res.json();
if(res.ok&&j.ok){ ref=j.request_reference||null; wzIdemKey=null; }
else{
if(btn){btn.disabled=false;btn.innerHTML=btnHtml}
wzShowError((j&&j.message)||'حصلت مشكلة. جرب تاني.');
return;
}
}catch(err){
if(btn){btn.disabled=false;btn.innerHTML=btnHtml}
wzShowError('مفيش اتصال دلوقتي — اتأكد من الشبكة وجرّب تاني.');
return;
}
S.ref = ref || '—';
const b=BRANCHES.find(x=>x.id===S.branch);
for(let i=1;i<=4;i++) document.getElementById('wz-pane'+i).style.display='none';
document.getElementById('wz-paneDone').style.display='block';
document.getElementById('wz-doneBranch').textContent=b.name;
document.getElementById('wz-doneRef').textContent=S.ref;
renderReview();
document.getElementById('wz-pbar').style.width='100%';
document.querySelectorAll('#wz-stepper li').forEach(li=>{ li.classList.remove('active'); li.classList.add('done'); li.querySelector('.n').textContent='✓'; });
/* WhatsApp — general business number (per-branch routing comes later) */
try{
const wa='https://wa.me/'+MAIN_WA+'?text='+encodeURIComponent(wzWaText(ref));
const a=document.querySelector('#wz-paneDone .btns a[href*="wa.me"]');
if(a){a.href=wa; try{window.open(wa,'_blank','noopener')}catch(e){}}
}catch(e){}
burstConfetti();
}
function resetAll(){
Object.assign(S,{step:1,branch:null,service:null,date:null,time:null,name:'',phone:'',email:'',reason:'',ins:null,notes:'',ref:null});
['wz-fName','wz-fPhone','wz-fEmail','wz-fReason','wz-fNotes'].forEach(id=>document.getElementById(id).value='');
document.getElementById('wz-fConsent').checked=false;
document.getElementById('wz-errConsent').style.display='none';
['wz-sumBranch','wz-sumService','wz-sumDate','wz-sumTime','wz-sumName','wz-sumIns'].forEach((id,i)=>{
const el=document.getElementById(id); el.textContent=['لم يُختر بعد','—','—','—','—','—'][i]; el.classList.add('empty');
});
renderBranches(); renderServices(); goStep(1);
}
/* ================= ICS ================= */
function downloadICS(){
if(!S.date||!S.time) return;
const b=BRANCHES.find(x=>x.id===S.branch), s=SERVICES.find(x=>x.id===S.service);
const [h]=S.time.split(':');
const dt=new Date(S.date+'T'+String(h).padStart(2,'0')+':00:00');
const end=new Date(dt.getTime()+ (parseInt(s.dur)||45)*60000);
const f=x=>x.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Fizik//Booking//AR','BEGIN:VEVENT',
'UID:'+S.ref+'@fizik','DTSTAMP:'+f(new Date()),'DTSTART:'+f(dt),'DTEND:'+f(end),
'SUMMARY:'+s.name+' — '+b.name,'LOCATION:'+b.area,'DESCRIPTION:رقم الحجز '+S.ref+' — مركز فيزيك للعلاج الطبيعي',
'END:VEVENT','END:VCALENDAR'].join('\r\n');
const a=document.createElement('a');
a.href=URL.createObjectURL(new Blob([ics],{type:'text/calendar'}));
a.download=S.ref+'.ics'; a.click();
}
/* ================= CONFETTI (tiny, no CDN) ================= */
function burstConfetti(){
const c=document.getElementById('wz-confetti'), x=c.getContext('2d');
c.width=innerWidth; c.height=innerHeight;
const colors=['#1fae6a','#263d73','#c99a3f','#7ee2a8','#ffffff'];
const parts=Array.from({length:140},()=>({
x:innerWidth/2+(Math.random()-.5)*260, y:innerHeight*.28, vx:(Math.random()-.5)*11, vy:Math.random()*-10-3,
s:Math.random()*8+4, c:colors[Math.floor(Math.random()*colors.length)], r:Math.random()*Math.PI, vr:(Math.random()-.5)*.3
}));
let t=0;
(function loop(){
x.clearRect(0,0,c.width,c.height);
parts.forEach(p=>{ p.x+=p.vx; p.y+=p.vy; p.vy+=.32; p.r+=p.vr;
x.save(); x.translate(p.x,p.y); x.rotate(p.r); x.fillStyle=p.c;
x.fillRect(-p.s/2,-p.s/2,p.s,p.s*.62); x.restore(); });
if(++t<170) requestAnimationFrame(loop); else x.clearRect(0,0,c.width,c.height);
})();
}
/* ================= LIVE INPUT BINDING ================= */
['wz-fName','wz-fPhone'].forEach(id=>{
document.getElementById(id).addEventListener('input',()=>{
if(id==='fName' && document.getElementById(id).value.trim().length>1) updateSummary('wz-sumName', document.getElementById(id).value.trim());
});
});
/* ================= INIT ================= */
renderBranches(); renderServices(); renderDates(); renderSlots(); goStep(1);