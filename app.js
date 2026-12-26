const KEY='hei-v2';
const fresh=()=>({rate:8,apps:[
{n:'Air conditioner',i:'❄️',w:1500,h:6,d:7},{n:'Refrigerator',i:'🧊',w:60,h:24,d:7},{n:'Geyser',i:'🚿',w:2000,h:.75,d:7},
{n:'3 ceiling fans',i:'🌀',w:210,h:10,d:7},{n:'Washing machine',i:'🧺',w:500,h:'',d:3}],
reads:[{date:'2026-12-12',v:1200},{date:'2026-12-19',v:1302}],notes:[]});
let D=fresh();try{D=JSON.parse(localStorage.getItem(KEY))||D}catch(e){}
let S='login',sel=0,msg='',fam=false;
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ok=a=>a.h!=='',kwh=a=>a.w*a.h*a.d/1000,total=()=>D.apps.filter(ok).reduce((s,a)=>s+kwh(a),0);
const val=id=>document.getElementById(id).value.trim();
const btn=(t,c,k='')=>`<button class="${k}" onclick="${c}">${t}</button>`;
const card=(t,c='')=>`<div class="card ${c}">${t}</div>`;
const field=(id,l,type,v='')=>`<label>${l}<input id="${id}" type="${type}" step="any" value="${esc(v)}"></label>`;
function go(s,i){S=s;if(i!==undefined)sel=i;msg='';draw();scrollTo(0,0)}
function fail(t){msg=t;document.getElementById('err').textContent=t}
function saveApp(i){const a={n:val('n'),w:+val('w'),h:val('h')===''?'':+val('h'),d:+val('d')};
 if(!a.n)return fail('Enter an appliance name.');
 if(!(a.w>0&&a.w<=10000))return fail('Watts must be between 1 and 10000.');
 if(a.h!==''&&!(a.h>=0&&a.h<=24))return fail('Hours per day must be 0 to 24.');
 if(val('d')===''||!(a.d>=0&&a.d<=7))return fail('Days per week must be 0 to 7.');
 if(i<0)D.apps.push({i:'🔌',...a});else Object.assign(D.apps[i],a);keep();go('apps')}
function removeApp(i){D.apps.splice(i,1);keep();go('apps')}
function addRead(){const date=val('rd'),v=+val('rv'),last=D.reads[D.reads.length-1];
 if(!date||val('rv')===''||v<0)return fail('Enter a date and a reading.');
 if(last&&date<=last.date)return fail('The date must be after '+last.date+'.');
 if(last&&v<last.v)return fail('A meter reading cannot go down. Check the number (last: '+last.v+').');
 D.reads.push({date,v});keep();go('meter')}
function note(){const t=val('nt');if(!t)return fail('Write a note first.');D.notes.push((fam?'Family member: ':'Bill payer: ')+t);keep();go('family')}
function meterUse(){const r=D.reads;if(r.length<2)return null;const a=r[r.length-2],b=r[r.length-1];return{u:b.v-a.v,days:Math.round((new Date(b.date)-new Date(a.date))/864e5)}}
const logo='<svg width="38" height="38" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="13" fill="#10a66e"/><path d="M8 24 24 10l16 14v15H8z" fill="#fff"/><path d="M27 17 17 30h7l-3 10 11-15h-7z" fill="#ffb020"/></svg>';
const hero='<svg class="hero" viewBox="0 0 900 170" role="img" aria-label="Sunny home with solar panels"><rect width="900" height="170" fill="#d8f1ff"/><circle cx="800" cy="45" r="27" fill="#ffc43d"/><path d="M0 135q220-40 450-5t450-10v50H0z" fill="#9fe0a8"/><path d="M325 75 430 18l105 57z" fill="#ff6b57"/><rect x="345" y="73" width="170" height="80" fill="#fff4d6"/><path d="M375 64l45-27 25 14-45 27z" fill="#31579b"/><rect x="452" y="96" width="36" height="57" fill="#a66b45"/><rect x="370" y="94" width="40" height="32" fill="#69c3ff"/><g font-size="46"><text x="70" y="125">💡</text><text x="180" y="130">🌳</text><text x="600" y="128">📺</text><text x="700" y="130">🧺</text></g></svg>';
function draw(){let x='';
if(S==='login'){document.getElementById('app').innerHTML=`<main style="max-width:520px;margin:auto">${hero}<div class="brand">${logo} Home Energy Insight</div><h1>Know where your units go</h1>${card(field('em','Email','email','riya@example.com')+field('pw','Password','password','demo123')+'<small>Demo sign-in. Nothing is checked or sent.</small><p>'+btn('Log in',"go('home')",'p')+'</p>')}</main>`;return}
const t=total(),miss=D.apps.filter(a=>!ok(a)).length,m=meterUse();
if(S==='home'){x=hero+`<h1>This week at home</h1><div class="grid">${card(`Estimated use<div class="big">${t.toFixed(1)} units</div><span class="tag">Estimate</span>`,'g')}${card(`Estimated cost<div class="big">₹${Math.round(t*D.rate)}</div>at ₹${D.rate} per unit (sample)`,'y')}${card(m?`Meter readings<div class="big">${m.u.toFixed(1)} units</div>over ${m.days} days`:'Meter readings<p>Add two readings.</p>','b')}${card(`Missing details<div class="big">${miss}</div>appliance(s) left out`,'r')}</div>`;
 const col=['#1479b8','#f59e0b','#8b5cf6','#ef6351','#10a66e'];
 x+=card('<h2>Where the estimated units go</h2>'+(t?D.apps.map((a,i)=>[a,i]).filter(([a])=>ok(a)).sort((p,q)=>kwh(q[0])-kwh(p[0])).map(([a,i])=>`<div onclick="go('why',${i})">${a.i} ${esc(a.n)}: <b>${kwh(a).toFixed(1)}</b> units<div class="bar" style="width:${kwh(a)/t*100}%;background:${col[i%5]}"></div></div>`).join('')+'<small>Tap a bar to see the calculation.</small>':'<p>No data yet. Add appliance hours.</p>'));
 if(miss)x+=card('<b>Not enough information</b> for some appliances. '+btn('Update details',"go('apps')"),'y')}
if(S==='apps'){x='<h1>Appliances</h1><p>Leave hours blank if you do not know.</p><div class="card"><table><tr><th>Appliance</th><th>Watts</th><th>Hours/day</th><th>Days</th><th>Units/week</th><th></th></tr>'+D.apps.map((a,i)=>`<tr><td>${a.i} ${esc(a.n)}</td><td>${a.w}</td><td>${ok(a)?a.h:'?'}</td><td>${a.d}</td><td>${ok(a)?kwh(a).toFixed(1):'Not enough information'}</td><td>${btn('Edit',`go('edit',${i})`)} ${btn('Why?',`go('why',${i})`)}</td></tr>`).join('')+'</table></div>'+btn('+ Add appliance',"go('edit',-1)",'p')+' '+btn('Connect smart meter',"go('nometer')")}
if(S==='edit'){const a=D.apps[sel]||{n:'',w:'',h:'',d:7};x=`<h1>${sel<0?'Add':'Edit'} appliance</h1>`+card(field('n','Name','text',a.n)+field('w','Power in watts (check the label)','number',a.w)+field('h','Hours per day','number',a.h)+field('d','Days per week','number',a.d)+`<p id="err" class="err" role="alert"></p>${btn('Save',`saveApp(${sel})`,'p')} ${btn('Cancel',"go('apps')")} ${sel<0?'':btn('Remove',`removeApp(${sel})`)}`)}
if(S==='why'){const a=D.apps[sel];x=`<h1>${a.i} ${esc(a.n)}</h1>`+card(ok(a)?`<div class="big">${kwh(a).toFixed(1)} units a week</div><span class="tag">Estimate, not measured</span><p>${a.w} W × ${a.h} hours × ${a.d} days ÷ 1000</p><small>Based on the details entered. Real use varies with model, settings and weather.</small>`:'<b>Not enough information.</b> Add hours per day to get an estimate.','b')+btn('Change details',`go('edit',${sel})`,'p')+' '+btn('Back',"go('home')")}
if(S==='nometer')x='<h1>Smart meter unavailable</h1>'+card('No approved meter-data source is connected. Nothing was read. You can type meter readings yourself.','y')+btn('Enter readings',"go('meter')",'p')+' '+btn('Back',"go('apps')");
if(S==='meter'){x='<h1>Meter readings</h1>'+card(`<div class="grid">${field('rd','Date','date')}${field('rv','Reading (kWh)','number')}</div><p id="err" class="err" role="alert"></p>${btn('Add reading','addRead()','p')}`)+card('<table><tr><th>Date</th><th>Reading</th></tr>'+D.reads.map(r=>`<tr><td>${r.date}</td><td>${r.v}</td></tr>`).join('')+'</table>'+(m?`<p><b>${m.u.toFixed(1)} units</b> used in the last ${m.days} days, from your readings. This is a whole-home figure.</p>`:''),'b')}
if(S==='family'){const top=D.apps.filter(ok).sort((a,b)=>kwh(b)-kwh(a))[0];x=`<h1>Family view</h1>${btn('Bill payer',"fam=false;draw()",fam?'':'on')} ${btn('Family member',"fam=true;draw()",fam?'on':'')}<p>${fam?'You can read the summary and add a note.':'Review with your family, then check one routine.'}</p>`+card(top?`Largest estimated use: <b>${esc(top.n)}</b>, ${kwh(top).toFixed(1)} of ${t.toFixed(1)} units <span class="tag">Estimate</span>`:'No estimate yet.','g')+card(field('nt','Note for the family','text')+`<p id="err" class="err" role="alert"></p>${btn('Add note','note()','p')}<ul>${D.notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul><small>Saved only in this browser. Nothing is sent.</small>`)}
const nav=fam?[['family','👨‍👩‍👧 Family']]:[['home','🏠 Overview'],['apps','🔌 Appliances'],['meter','📟 Meter'],['family','👨‍👩‍👧 Family']];
document.getElementById('app').innerHTML=`<div class="shell"><aside><div class="brand">${logo}<span>Home Energy Insight</span></div>${nav.map(([s,n])=>btn(n,`go('${s}')`,S===s?'on':'')).join('')}${btn('↺ Reset demo',"D=fresh();keep();fam=false;go('home')")}${btn('Log out',"fam=false;go('login')")}</aside><main>${x}</main></div>`}
draw();
