
{
const DAYS=['Maandag','Dinsdag','Woensdag','Donderdag','Vrijdag','Zaterdag','Zondag'];
const MON=['jan','feb','mrt','apr','mei','jun','jul','aug','sep','okt','nov','dec'];


// ---------- Standaardinhoud voor nieuwe gebruikers ----------
const DEF_LIB=[
 ['Pec deck flys',3,20,'Borst',''],
 ['Chest press',3,20,'Borst','','hoofd recht, armen volledig op schouderhoogte'],
 ['Vertical row',3,20,'Rug',''],
 ['Lat machine',3,20,'Rug',''],
 ['Triceps press',3,20,'Triceps',''],
 ['Shoulder press',3,20,'Schouders',''],
 ['Cable biceps curl (onder)',3,20,'Biceps',''],
 ['Abdo (Total Abdo)',3,20,'Buik','','nek mooi recht'],
 ['Leg extension (rechts-links)',3,20,'Quadriceps',''],
 ['Standing leg curl',3,20,'Hamstrings, billen',''],
 ['Standing glutes',3,20,'Billen, hamstrings',''],
 ['Rotary torso',3,20,'Buik (schuin)','','hendel onder de stoel om te draaien; nek mooi recht'],
 ['Vertical traction',3,20,'Rug','','in U-vorm vastnemen, onder de schouders starten']
].map((m,id)=>({id,n:m[0],sets:m[1],reps:m[2],mg:m[3],kg:m[4],tip:m[5]||'',step:5}));
const DEF_SETS=[
 {id:'short',name:'Fitness kort',ex:[1,2,3,5,4,7]},
 {id:'long',name:'Fitness lang',ex:[0,1,2,3,4,5,6,7,8,9]}
];
const DEF_ACTS=[
 {id:'run',n:'Lopen',s:'rustig praattempo',rs:'kort en rustig',d:''},
 {id:'bike',n:'Fietsen',s:'rustig tot middel tempo',rs:'kort en rustig',d:'Slecht weer? Fiets binnen op een fiets of crosstrainer.'},
 {id:'spin',n:'Spinningles',s:'volg de les',rs:'weerstand lager, rustiger tempo',d:''},
 {id:'bad',n:'Badminton',s:'60–90 min',rs:'',d:''},
 {id:'swim',n:'Zwemmen',s:'op eigen tempo',rs:'',d:''},
 {id:'walk',n:'Wandeling of mobiliteit',s:'licht, herstel',rs:'',d:''},
 {id:'cardio',n:'Cardio in de fitness',s:'10 min: loopband, fiets, roeier of crosstrainer',rs:'',d:''},
 {id:'coreA',n:'Buik A thuis',s:'2–3 rondes · ca. 15 min',rs:'2 rondes',d:'Dead bug · 10 per kant, langzaam\nReverse crunch · 12 herhalingen\nSide plank · 30 sec per kant\nBird dog · 10 per kant\nHollow hold · 20–30 sec\nRust 45 sec tussen de rondes.'},
 {id:'coreB',n:'Buik B thuis',s:'2–3 rondes · ca. 15 min',rs:'2 rondes',d:'Bicycle crunch · 20 totaal\nPlank met shoulder taps · 20 totaal\nGlute bridge · 15 herhalingen\nLeg raises (liggend) · 10–12 herhalingen\nMountain climbers · 30 sec\nSuperman hold · 20 sec\nRust 45 sec tussen de rondes.'}
];
const emptyDays=()=>[[],[],[],[],[],[],[]];
const defTpls=()=>[{id:'normaal',name:'Normale week',rw:false,days:emptyDays()},{id:'herstel',name:'Herstelweek',rw:true,days:emptyDays()}];
const clone=o=>JSON.parse(JSON.stringify(o));
const isRw=w=>{const wk=S.weeks?.[w];return !!(wk&&wk.rw)};
const nl2=t=>esc(t).replace(/\n/g,'<br>');
const note=t=>t?`<details><summary>Uitleg</summary><p style="margin:6px 0">${nl2(t)}</p></details>`:'';
function mondayOf(d){const x=new Date(d);x.setHours(0,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return x}
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');

const $=id=>document.getElementById(id);
// Testmodus: een aparte kopie met testgegevens; je eigen gegevens (werkmodus) staan in 'training-v1' en blijven onaangeroerd
const demo=(()=>{try{return localStorage.getItem('training-demo-on')==='1'&&!!JSON.parse(localStorage.getItem('training-demo')||'null')}catch(e){return false}})();
const KEY=demo?'training-demo':'training-v1';
let S={checks:{},kg:{},skip:{},showHidden:false,week:null,start:ymd(mondayOf(new Date()))};
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s)S=Object.assign(S,s)}catch(e){}
const fix=()=>{
  S.kg=S.kg||{};S.rate=S.rate||{};S.rmTasks=S.rmTasks||{};S.skipPlan=S.skipPlan||{};S.addEx=S.addEx||{};S.xs=S.xs||{};S.ps=S.ps||{};S.tmo=S.tmo||{};S.skip=S.skip||{};S.extra=S.extra||{};S.rm=S.rm||{};S.nx=S.nx||1;
  if(!Array.isArray(S.lib))S.lib=clone(DEF_LIB);
  S.lib.forEach(m=>{if(m.step===undefined||m.step==='')m.step=5;if(!Array.isArray(m.pm)&&window.MF){const g=MF.guess(m.n);m.pm=g.pm;m.sm=g.sm}});S.rated=S.rated||{};S.hist=S.hist||{};S.log=S.log||{};S.nm=S.nm||{a:{},e:{}};
  if(!Array.isArray(S.cal))S.cal=[];if(!Array.isArray(S.clubs))S.clubs=[];S.trashClubs=S.trashClubs||[];S.gym=S.gym||{};S.gc=S.gc||{cals:[],ov:{}};S.cfok=S.cfok||{};
  if(!Array.isArray(S.sets))S.sets=clone(DEF_SETS);
  if(!Array.isArray(S.acts))S.acts=clone(DEF_ACTS);
  if(!Array.isArray(S.tpls)||!S.tpls.length)S.tpls=defTpls();
  if(!Array.isArray(S.weeks))S.weeks=[];
  S.trash=S.trash||[];S.trashSets=S.trashSets||[];S.trashTpls=S.trashTpls||[];S.trashActs=S.trashActs||[];
  S.nu=S.nu||100;S.nl=Math.max(S.nl||0,...S.lib.map(x=>x.id+1),20);
};fix();
function restoreEx(item){
  const m=Object.assign({},item);delete m.idx;delete m.was;delete m.at;
  if(!S.lib.some(x=>x.id===m.id))S.lib.splice(Math.min(item.idx??S.lib.length,S.lib.length),0,m);
  (item.was||[]).forEach(w=>{const st=S.sets.find(x=>x.id===w.set);if(st&&!st.ex.includes(m.id))st.ex.splice(Math.min(w.pos,st.ex.length),0,m.id)});
  S.trash=S.trash.filter(x=>x.id!==m.id);
}
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const save=()=>{try{recHist(true)}catch(e){}S._t=Date.now();store();window.TS?.push?.()};
// Brug voor sync.js (Firebase): lezen, vervangen en markeren zonder lokale logica te dupliceren
window.TS={demo,get:()=>S,push:null,onSettings:null,
  replace(d,t){S=Object.assign({checks:{},kg:{},skip:{},showHidden:false,week:null,start:ymd(mondayOf(new Date()))},d);S._t=t;S._synced=t;fix();try{recHist(false)}catch(e){}store();applyTheme();render()},
  mark(t){S._synced=t;store()}};
const snap=()=>{save();if(document.querySelector('[data-page=weken].on'))updReset()};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const LB=id=>S.lib.find(x=>x.id===id);
const OV=(t,e)=>t?.ov?.[e]||{};
// Standaardgewicht: eigen gewicht in de set, anders het startgewicht van de oefening, anders 10 kg
const defKg=(t,e)=>{const o=OV(t,e).kg;if(o!==undefined&&o!=='')return o;const k=LB(e)?.kg;return k!==undefined&&k!==''&&k!==null?k:10};
const baseSets=(e,t)=>+OV(t,e).sets||+LB(e)?.sets||3;
// extra sets die je tijdens een training toevoegt, per training en oefening
// Per set een eigen gewicht en aantal herhalingen: [[kg,herhalingen],…]. S.ps[training][oefening]: lijst, of 0 = bewust alle sets gelijk.
// Standaard per set staat als `ps` in de set (ov) of bij de oefening.
const numOr=(v,d)=>{const n=parseFloat(String(v??'').replace(',','.'));return isFinite(n)?n:d};
const repsOf=(t,e)=>String(OV(t,e).reps||LB(e)?.reps||'');
const defPs=(t,e)=>{const o=OV(t,e);if(Array.isArray(o.ps))return o.ps;const k=o.kg!==undefined&&o.kg!=='',m=LB(e)?.ps;return k||!Array.isArray(m)?null:m};
function psOf(t,e){const v=S.ps?.[t?.key]?.[e];if(v===0)return null;if(Array.isArray(v))return v;const k=S.kg[t?.key]?.[e];if((k!==undefined&&k!=='')||S.hist?.[t?.key]?.x?.[e])return null;return defPs(t||{},e)}
const psAt=(P,k)=>P[Math.min(k,P.length-1)]||[0,''];
const psFill=(P,n)=>Array.from({length:n},(_,k)=>psAt(P,k).slice());
// de standaard per set vastleggen bij deze training zodra je begint, zodat latere wijzigingen ze niet veranderen
function psOwn(t,e){const P=psOf(t,e);if(P&&!Array.isArray(S.ps[t.key]?.[e]))(S.ps[t.key]=S.ps[t.key]||{})[e]=clone(P)}
const same=L=>L.every(x=>x===L[0]),kgN=v=>String(v).replace('.',',');
const psKg=P=>{const k=P.map(q=>kgN(q[0]));return (same(k)?k[0]:k.join(' · '))+' kg'};
const psTxt=P=>{const r=P.map(q=>String(q[1]));return same(r)?`${psKg(P)} · ${P.length} × ${r[0]}`:P.map(q=>`${kgN(q[0])}\u00a0kg\u00a0×\u00a0${q[1]}`).join(' · ')};
const xsOf=(e,t)=>+(t?.key&&S.xs?.[t.key]?.[e])||0;
const planSets=(w,e,t)=>isRw(w)?Math.min(2,baseSets(e,t)):baseSets(e,t);
const setsFor=(w,e,t)=>planSets(w,e,t)+xsOf(e,t);
const setById=id=>S.sets.find(x=>x.id===id);
const fitName=n=>/^fitness/i.test(n)?n:'Fitness: '+n;
const libIds=()=>S.lib.map(x=>x.id);
const actById=id=>S.acts.find(x=>x.id===id);

function typeName(type){
  if(type==='gym'||type==='gym:all')return 'Alle toestellen';
  if(type.startsWith('gym:'))return setById(type.slice(4))?.name||'(verwijderde set)';
  if(type.startsWith('a:'))return actById(type.slice(2))?.n||'(verwijderde activiteit)';
  return type;
}
function typeOptions(){
  return [['gym:all','Fitness: alle toestellen'],...S.sets.map(x=>['gym:'+x.id,fitName(x.name)]),...S.acts.map(a=>['a:'+a.id,a.n])];
}
function build(type,w){
  const gs=isRw(w)?'Herstelweek: 2 sets per toestel, zelfde gewicht':'';
  if(type==='gym'||type==='gym:all')return {g:1,ex:libIds(),ov:{},t:'Fitness: alle toestellen',s:gs};
  if(type.startsWith('gym:')){const st=setById(type.slice(4));if(!st)return null;return {g:1,set:st.id,ex:st.ex.slice(),ov:st.ov||{},t:fitName(st.name),s:gs}}
  if(!type.startsWith('a:'))return null;
  const A=actById(type.slice(2));if(!A)return null;
  return {t:A.n,s:isRw(w)&&A.rs?A.rs:A.s,d:note(A.d),act:A.id};
}
function tasksFor(w,i){
  const dk=`w${w}d${i}`,out=[];
  (S.weeks[w]?.days[i]||[]).forEach(it=>{const b=build(it.type,w);if(!b)return;
    out.push(Object.assign(b,{o:it.o,u:it.u,tid:'t'+it.u,id:`${dk}t${it.u}`,key:b.g?(it.legacy?dk:`${dk}u${it.u}`):dk}))});
  (S.extra[dk]||[]).forEach(x=>{const b=build(x.type,w);if(!b)return;
    out.push(Object.assign(b,{extra:1,n:x.n,tid:'x'+x.n,id:`${dk}x${x.n}`,key:`${dk}x${x.n}`}))});
  // Activiteiten met een schema over weken: doel tonen en ontbrekende dagen automatisch toevoegen
  if(S.weeks[w])S.acts.forEach(a=>{const v=planVal(a,w,i);if(v==null||v<=0)return;const tg=planTxt(a,w,i,v);
    const ex=out.filter(t=>t.act===a.id);
    if(ex.length)ex.forEach(t=>t.s=tg+(t.s?' · '+t.s:''));
    else if(!(S.skipPlan[dk]||[]).includes(a.id))out.push({t:a.n,s:tg+((isRw(w)&&a.rs?a.rs:a.s)?' · '+(isRw(w)&&a.rs?a.rs:a.s):''),d:note(a.d),act:a.id,pl:1,tid:'p'+a.id,id:`${dk}p${a.id}`,key:dk})});
  return out;
}
// ---------- Schema over weken ----------
function planRw(w){if(S.weeks[w])return isRw(w);const n=rwN();if(!n)return false;const L=lastRw(S.weeks.length);return w>L&&(w-L)%n===0}
function planVal(a,w,i,noOv){const P=a.plan;if(!P||!P.on)return null;const sl=P.slots?.[i],z=S.z||0;if(!sl||w<z)return null;
  const o=noOv?undefined:P.ov?.[(w-z)+'-'+i];if(o!==undefined&&o!=='')return +o;if(w-z>=(+P.weeks||12)&&w>=S.weeks.length)return null;
  let k=0;for(let x=z;x<w;x++)if(!planRw(x))k++;
  let v=(+sl.start||0)+(+sl.step||0)*k;if(+sl.max)v=Math.min(v,+sl.max);if(planRw(w))v=v*(P.rw===undefined||P.rw===''?70:+P.rw)/100;
  const r=P.unit==='min'?1:.5;return Math.max(0,Math.round(v/r)*r)}
const planTxt=(a,w,i,v)=>`${String(v).replace('.',',')} ${a.plan.unit||'km'}`+(a.plan.notes?.[w-(S.z||0)]?` · ${a.plan.notes[w-(S.z||0)]}`:'');
const exOf=t=>[...(t.ex||[]),...(S.addEx?.[t.key]||[]).filter(e=>!(t.ex||[]).includes(e))].filter(e=>LB(e)&&!(S.rm[t.key]||[]).includes(e));
const sid=(key,e,k)=>`${key}g${e}s${k}`;
// Geschiedenis: per training en oefening [gewicht, herhalingen, aantal sets], zodat latere wijzigingen aan sets of standaardgewichten oude trainingen niet veranderen
function recHist(live){const H=S.hist=S.hist||{},C={},now=Date.now();
  for(const id in S.checks){const m=/^(w(\d+)d(\d+)(?:[ux]\d+)?)g(\d+)s\d+$/.exec(id);if(!m)continue;const c=C[m[1]]=C[m[1]]||{w:+m[2],d:+m[3],x:{}};c.x[m[4]]=(c.x[m[4]]||0)+1}
  for(const k in H)if(!C[k])delete H[k];
  for(const k in C){const c=C[k],h=H[k]=H[k]||{x:{}};let t,ch=false;const T=()=>t===undefined?(t=tasksFor(c.w,c.d).find(x=>x.g&&x.key===k)||null):t;
    if(!h.n&&T())h.n=T().t;
    for(const e in h.x)if(!c.x[e])delete h.x[e];
    for(const e in c.x){let P=S.ps[k]?.[e];if(P===undefined&&!h.x[e]&&T())P=psOf(T(),+e);
      if(Array.isArray(P)&&P.length){const L=psFill(P,c.x[e]).map(q=>[+q[0]||0,String(q[1]??'')]),v=[Math.max(...L.map(q=>q[0])),L[0][1],L.length];if(!same(L.map(String)))v.push(L);if(JSON.stringify(v)!==JSON.stringify(h.x[e])){h.x[e]=v;ch=true;if(LB(+e))S.nm.e[e]=LB(+e).n}continue}
      if(P===0&&h.x[e]?.length>3){h.x[e]=null}
      const own=S.kg[k]?.[e],has=own!==undefined&&own!=='';
      if(!h.x[e]){h.x[e]=[+(has?own:defKg(T()||{},+e))||0,String(OV(T()||{},+e).reps||LB(+e)?.reps||''),c.x[e]];ch=true;if(LB(+e))S.nm.e[e]=LB(+e).n}
      else{if(has)h.x[e][0]=+own||0;if(h.x[e][2]!==c.x[e]){h.x[e][2]=c.x[e];ch=true}}}
    if(live&&ch&&ymd(dayDate(c.w,c.d))===ymd(new Date())){if(!h.a)h.a=now;h.b=now}}}
function gymCount(t,w){let c=0,n=0;exOf(t).forEach(e=>{for(let k=0;k<setsFor(w,e,t);k++){n++;if(S.checks[sid(t.key,e,k)])c++}});return [c,n]}
const isDone=(t,w)=>t.g?(([a,b])=>b>0&&a===b)(gymCount(t,w)):!!S.checks[t.id];
const ord=k=>{const m=/^w(\d+)d(\d+)(?:([xu])(\d+))?$/.exec(k);return m?((+m[1])*7+(+m[2]))*1e6+(m[3]==='u'?+m[4]:m[3]==='x'?5e5+(+m[4]):0):-1};
function prevKg(key,e,t){let best=null,bo=-1;const o=ord(key);for(const k in S.kg){const v=S.kg[k]?.[e],ok=ord(k);if(v!==undefined&&v!==''&&ok<o&&ok>bo){bo=ok;best=v}}const o2=OV(t,e).kg,d=o2!==undefined&&o2!==''?o2:LB(e)?.kg;return best??(d===''||d==null?null:d)}
const RT={e:['Eenvoudig','probeer een stap zwaarder'],m:['Middelmatig','hou dit gewicht'],z:['Zwaar','hou dit gewicht of neem een stap lichter']};
// gewicht per set dat je in een vorige training echt gebruikte
const pastKg=(k,e)=>{const x=S.hist?.[k]?.x?.[e];if(x)return x[3]?x[3].map(q=>+q[0]||0):[+x[0]||0];const P=S.ps?.[k]?.[e];if(Array.isArray(P)&&P.length)return P.map(q=>numOr(q[0],0));const g=S.kg[k]?.[e];return g!==undefined&&g!==''?[numOr(g,0)]:null};
// same = hoe het de laatste keer ging met precies het gewicht dat nu klaarstaat (enkel dan tonen we iets)
function rateRef(t,e,w){const o=ord(t.key),n=planSets(w,e,t),P=psOf(t,e),own=S.kg[t.key]?.[e],base=numOr(own!==undefined&&own!==''?own:defKg(t,e),0),now=Array.from({length:n},(_,k)=>P?numOr(psAt(P,k)[0],0):base);let same=null,so=-1;
  for(const k in S.rate){const v=S.rate[k]?.[e],ok=ord(k);if(!v||ok>=o)continue;const L=pastKg(k,e);
    if(ok>so&&L&&now.every((x,i)=>x===L[Math.min(i,L.length-1)])&&(P||L.every(x=>x===L[0]))){so=ok;same=[v,psKg(L.map(x=>[x]))]}}
  return {same}}
function prevRate(key,e){let best=null,bo=-1;const o=ord(key);for(const k in S.rate){const v=S.rate[k]?.[e],ok=ord(k);if(v&&ok<o&&ok>bo){bo=ok;const P=S.ps[k]?.[e];best=[v,S.kg[k]?.[e],Array.isArray(P)&&P.length?psKg(P):'']}}return best}

function gymHTML(t,w){
  const sess=t.key;
  return exOf(t).map(e=>{const m=LB(e);
    const n=setsFor(w,e,t), cur=S.kg[sess]?.[e], pv=prevKg(sess,e,t), reps=OV(t,e).reps||m.reps;
    let boxes='';for(let k=0;k<n;k++){const id=sid(sess,e,k);boxes+=`<label class="sb"><input type="checkbox" class="set" id="${id}" ${S.checks[id]?'checked':''} aria-label="${esc(m.n)} set ${k+1}"><span>${k+1}</span></label>`}
    const has=pv!=null&&pv!=='';
    const kg=`<span class="kg"><input type="number" inputmode="decimal" step="0.5" min="0" class="kgin" id="kg-${sess}-${e}" data-s="${sess}" data-e="${e}" value="${esc(cur!==undefined&&cur!==''?cur:defKg(t,e))}" aria-label="Gewicht ${esc(m.n)} in kg"><em>kg</em></span>`;
    const pr=prevRate(sess,e), r=S.rate[sess]?.[e];
    const last=pr?`<div class="last">Vorige keer${pr[1]?' ('+esc(pr[1])+' kg)':''}: <i class="${pr[0]}">${RT[pr[0]][0]}</i> · ${RT[pr[0]][1]}</div>`:'';
    const rate=`<div class="rate" role="group" aria-label="Hoe ging ${esc(m.n)}?">${Object.keys(RT).map(v=>`<button type="button" data-s="${sess}" data-e="${e}" data-v="${v}" aria-pressed="${r===v}">${RT[v][0]}</button>`).join('')}</div>`;
    const fig=window.MF&&(m.pm||[]).length?`<button type="button" class="mfig" data-mf="${e}" aria-label="Spieren van ${esc(m.n)} bekijken">${MF.svg(m.pm,m.sm,{gap:8})}</button>`:'';
    return `<div class="ex"><div class="exh">${fig}<b>${esc(m.n)}<button type="button" class="rmex" data-key="${sess}" data-e="${e}" aria-label="${esc(m.n)} verwijderen">Verwijder</button></b><small>${n} x ${esc(reps)}${planSets(w,e,t)<baseSets(e,t)?` (herstelweek, normaal ${baseSets(e,t)})`:''} · ${esc(m.mg)}</small>${m.tip&&S.showTips?`<small class="tip">Tip: ${esc(m.tip)}</small>`:''}${last}</div><div class="exc"><div class="sbs" style="--n:${n}">${boxes}</div>${kg}</div>${rate}</div>`;
  }).join('')+((S.rm[sess]||[]).length?`<button type="button" class="restore" data-key="${sess}">Verwijderde toestellen terugzetten (${S.rm[sess].length})</button>`:'')
    +(S.lib.some(m=>!exOf(t).includes(m.id))?`<button type="button" class="restore addex" data-key="${sess}">+ Oefeningen toevoegen</button>`:'');
}

function parseD(s){const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)}
function rawWeek(){
  const st=parseD(S.start), t=new Date(); t.setHours(0,0,0,0);
  const diff=Math.floor((t-st)/864e5);
  return diff>=0?Math.floor(diff/7):-1;
}
function curWeek(){const c=rawWeek();return c<(S.weeks?.length||0)?c:-1}
const dm=d=>String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0');
const wkRange=w=>dm(dayDate(w,0))+' – '+dm(dayDate(w,6));
function dayDate(w,i){const d=parseD(S.start);d.setDate(d.getDate()+w*7+i);return d}
const curW=()=>{const n=S.weeks.length;if(!n)return -1;let w=S.week??rawWeek();if(w<0)w=0;return Math.min(w,n-1)};

function weekUsed(w){const p=`w${w}d`,has=o=>Object.keys(o).some(k=>k.startsWith(p)&&Object.keys(o[k]||{}).length);
  return Object.keys(S.checks).some(k=>k.startsWith(p))||Object.keys(S.skip).some(k=>k.startsWith(p))||has(S.kg)||has(S.rate)}
let rwArm=false,pickOpen=false,pickAt=null,delArm=false;
const rwN=()=>S.rwEvery===undefined?4:+S.rwEvery;
const tplNormal=()=>tplById(S.tplNormal)||S.tpls.find(t=>!t.rw)||S.tpls[0];
const tplRecov=()=>tplById(S.tplRecov)||S.tpls.find(t=>t.rw)||null;
function lastRw(before){for(let w=before-1;w>=0;w--)if(isRw(w))return w;return -1}
function suggestRw(nw){const n=rwN();if(!n||!tplRecov())return false;return nw-lastRw(nw)-1>=n-1}
function nextRwWeek(){const n=rwN();if(!n||!tplRecov())return -1;return Math.max(S.weeks.length,lastRw(S.weeks.length)+n)}
function suggestTpl(nw){return suggestRw(nw)?tplRecov():tplNormal()}
let pickSel=null;
function renderPick(){const M=$('wkModal'),nw=pickAt??S.weeks.length;$('wkPick').hidden=true;$('addWeek')?.setAttribute('aria-expanded',pickOpen);
  if(!pickOpen){if(!M.hidden){M.hidden=true;if($('fsEd').hidden&&!wo)document.body.classList.remove('modal-open')}pickSel=null;return}
  const sg=suggestTpl(nw),sr=suggestRw(nw);if(pickSel!=='__off'&&!tplById(pickSel))pickSel=sg?.id||S.tpls[0]?.id;
  $('wkmTitle').textContent=pickAt!=null?`Week ${nw+1} aanmaken`:'Week toevoegen';
  $('wkmSub').textContent=`Week ${nw+1} · ${dm(dayDate(nw,0))} – ${dm(dayDate(nw,6))}. Tik op de weekindeling die deze week krijgt.`;
  const wd=[0,1,2,3,4,5,6].map(i=>dayDate(nw,i)),ws=CAL.weekSum(wd[0]),off=ws.days>=5,cf=T=>T.days.flatMap((L,i)=>T.rest?.[i]?[]:L.map(it=>({i,it,y:CAL.why(it.type.startsWith('gym')?'gym':it.type,wd[i]),c:!CAL.block(wd[i])})).filter(x=>x.y));
  $('wkmCal').innerHTML=ws.html;const any=S.tpls.some(T=>cf(T).length);$('wkmDrop').hidden=!any;$('wkmDropC').checked=!!S.dropc;
  $('wkmSug').hidden=!sr||off;$('wkmSug').textContent=sr?`Voorstel: een herstelweek. ${lastRw(nw)<0?'Je had nog geen herstelweek':'Je laatste herstelweek was week '+(lastRw(nw)+1)+' ('+wkRange(lastRw(nw))+')'}; je herstelt om de ${rwN()} weken.`:'';
  const OFFH=`<div class="card tplc wkopt wkoff${off?' sg':''}"><span class="offart" aria-hidden="true">${OFF_ART}</span>
      <span class="setm"><b>Geen trainingen${off?' <em class="sgb">voorgesteld</em>':''}</b><small>Vakantie, verlof of even helemaal rust. Telt mee als herstelweek.</small>
        <input type="text" id="wkOffNote" maxlength="60" value="${off?esc(ws.name.slice(0,60)):''}" placeholder="Tekst (optioneel), bv. Skivakantie" aria-label="Tekst voor deze week (optioneel)"></span>
      <button type="button" class="setedit" data-t="__off" aria-label="Week zonder trainingen aanmaken">${PLUS}</button></div>`;
  $('wkmList').innerHTML=(off?OFFH:'')+[sg,...S.tpls.filter(t=>t!==sg)].filter(Boolean).map(T=>{const X=cf(T),nB=X.filter(x=>!x.c).length,nC=[...new Set(X.filter(x=>x.c).map(x=>`${typeName(x.it.type)} op ${DAYS[x.i].slice(0,2).toLowerCase()}: ${x.y}`))],nTr=T.days.reduce((a,L,i)=>a+(T.rest?.[i]?0:L.length),0),nR=(T.rest||[]).filter(Boolean).length;
    return `<button type="button" class="card tplc wkopt${T===sg&&!off?' sg':''}" data-t="${esc(T.id)}" aria-label="Week aanmaken met ${esc(T.name)}">
      <span class="setm"><b>${esc(T.name)}${T.rw?' <em class="rwb">herstelweek</em>':''}${T===sg&&!off?' <em class="sgb">voorgesteld</em>':''}</b><small>${nTr} training${nTr===1?'':'en'}${nR?' · '+nR+' rustdag'+(nR===1?'':'en'):''}</small>${tplStrip(T,wd)}${nB?`<small class="tbad">${CAL.I.ban}${nB===1?'Eén training valt':nB+' trainingen vallen'} op een dag dat je niet kan</small>`:''}${nC.map(x=>`<small class="tbad">${CAL.I.ban}${esc(x)}</small>`).join('')}</span>
      <span class="setedit" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></span></button>`}).join('')
    +(off?'':OFFH);
  if(M.hidden){M.hidden=false;document.body.classList.add('modal-open');setTimeout(()=>$('wkmList').querySelector('button')?.focus(),30)}}
function weekStats(w){
  let n=0,c=0; for(let i=0;i<7;i++)tasksFor(w,i).forEach(t=>{const d=isDone(t,w);if((t.o||t.extra)&&!d)return;n++;if(d)c++});
  return [c,n];
}
function dayDone(w,i){const T=tasksFor(w,i),req=T.filter(t=>!t.o);return req.length?req.every(t=>isDone(t,w)):T.some(t=>isDone(t,w))}
function isHidden(w,i){const t=new Date();t.setHours(0,0,0,0);return !!S.skip[`w${w}d${i}`]||(dayDate(w,i)<t&&dayDone(w,i))}
let openAdd=null;
const PLAY_IC='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>',STOP_IC='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2.5" fill="currentColor"/></svg>',PAUSE_IC='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8.5 6v12M15.5 6v12" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>',TICK_IC='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// uitleg met regels 'naam · details' wordt een lijstje oefeningen
const actParts=a=>{const L=String(a?.d||'').split('\n').map(x=>x.trim()).filter(Boolean);return L.length>1&&L.filter(x=>x.includes('·')).length>=L.length/2?L.map(x=>{const k=x.indexOf('·');return k<0?[x,'']:[x.slice(0,k).trim(),x.slice(k+1).trim()]}):[]};
const CLOCK='<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><circle cx="12" cy="12" r="8.2" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// Vaste uren per weekdag: a.tm = {0..6: ['20:00','22:00']}. S.tmo[taak] = ander uur voor één keer, of 0 = geen uur
function timeOf(a,i,id){const o=id?S.tmo[id]:undefined;if(o===0)return null;if(Array.isArray(o)&&o[0])return o;const v=a?.tm?.[i];return Array.isArray(v)&&v[0]?v:null}
const tmTxt=v=>v[1]?`${v[0]} – ${v[1]}`:v[0];
const tmN=x=>{const [h,m]=x.split(':').map(Number);return h*60+m},tmMin=v=>v&&v[1]?(tmN(v[1])-tmN(v[0])+1440)%1440:0;
// afspraak uit de kalender die op hetzelfde moment valt (dezelfde activiteit in je agenda telt niet mee)
function tmClash(t,w,i){const a=actById(t.act),v=timeOf(a,i,t.id);if(!v)return '';const s=tmN(v[0]),e=s+(tmMin(v)||60),n=t.t.toLowerCase();
  const x=CAL.events(dayDate(w,i)).find(y=>{if(!y.h||y.a!==y.b||y.block)return false;const m=y.n.toLowerCase();if(m.includes(n)||n.includes(m))return false;const p=tmN(y.h),q=y.e?tmN(y.e):p+30;return p<e&&Math.max(q,p+1)>s});return x?`Valt samen met ${x.n} (${x.h}${x.e?' – '+x.e:''})`:''}
// gedaan: groen vinkje voor de naam in plaats van doorstrepen
const DCHK='<span class="dchk" role="img" aria-label="Gedaan"><svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
// wat een fitnesstraining opleverde: verplaatste kg en duur (als je ze tijdens het trainen aftikte)
function gymRes(t){const h=S.hist[t.key];if(!h)return '';const rn=r=>{const x=String(r||'');if(/sec|min|"|”/i.test(x))return 0;const m=x.match(/\d+(?:[.,]\d+)?/g);if(!m)return 0;const v=m.slice(0,2).map(y=>+y.replace(',','.'));return /\d\s*[-–]\s*\d/.test(x)&&v.length>1?(v[0]+v[1])/2:v[0]};
  let v=0;for(const e in h.x){const x=h.x[e];if(!x||(S.rm[t.key]||[]).includes(+e))continue;v+=x[3]?x[3].reduce((a,q)=>a+q[0]*rn(q[1]),0):x[0]*rn(x[1])*x[2]}
  const d=h.a&&h.b?(h.b-h.a)/1000:0;return [v?`<b>${nf(v,0)}\u00a0kg</b> verplaatst`:'',d>=300&&d<=10800?`<b>${fDur(d).replace(/ /g,'\u00a0')}</b>`:''].filter(Boolean).join(' · ')}
const taskBad=(t,w,i)=>{if(tStarted(t,w))return '';const y=CAL.whyClub(tType(t),dayDate(w,i));return y?`<small class="tbad">${CAL.I.ban}${esc(y)}</small>`:''};
function taskHTML(t,w,i){
  const rm=t.pl?`<button type="button" class="rmtask rmpl" data-act="${esc(t.act)}" aria-label="${esc(t.t)} verwijderen">×</button>`:t.extra?`<button type="button" class="rmtask" data-dk="w${w}d${i}" data-n="${t.n}" aria-label="${esc(t.t)} verwijderen">×</button>`:`<button type="button" class="rmtask rmplan" data-u="${t.u}" aria-label="${esc(t.t)} uit deze week verwijderen">×</button>`;
  const tag=t.pl?'<span class="opt" style="color:var(--blue)">schema</span>':t.extra?'<span class="opt" style="color:var(--blue)">toegevoegd</span>':t.o?'<span class="opt">optioneel</span>':'';
  if(t.g){const [a,b]=gymCount(t,w),ex=exOf(t),p=b?Math.round(a/b*100):0;
    const pm=new Set(),sm=new Set();ex.forEach(e=>{const m=LB(e);(m.pm||[]).forEach(k=>pm.add(k));(m.sm||[]).forEach(k=>sm.add(k))});pm.forEach(k=>sm.delete(k));
    const fig=window.MF&&pm.size?`<div class="gfig" aria-hidden="true">${MF.svg([...pm],[...sm],{crop:false,gap:8})}</div>`:'';
    return `<div class="task gym${b&&a===b?' done':''}" data-tid="${t.tid}">
    <div class="row ghead"><div class="gh"><b>${b&&a===b?DCHK:''}${esc(t.t)}${tag}</b><small><span class="cnt">${a}/${b} sets</span>${t.s?' · '+esc(t.s):''} · ${ex.length} oefeningen</small>${taskBad(t,w,i)}</div>${rm}</div>
    <div class="gsum">${fig}<div class="gmid">${b&&a===b&&gymRes(t)?`<p class="gres">${gymRes(t)}</p>`:''}<p class="gnames">${ex.map(e=>esc(LB(e).n)).join(' · ')||'Nog geen oefeningen'}</p><div class="gprog" aria-hidden="true"><i style="width:${p}%"></i></div></div></div>
    ${ex.length?`<button type="button" class="wostart${a?' cont':''}" data-tid="${t.tid}">${b&&a===b?'':PLAY_IC}${b&&a===b?'Training bekijken':a?'Verder gaan':'Start training'}</button>`:''}
    ${!ex.length?`<div class="glinks">${(S.rm[t.key]||[]).length?`<button type="button" class="restore" data-key="${t.key}">Verwijderde oefeningen terugzetten (${S.rm[t.key].length})</button>`:''}<button type="button" class="restore addex" data-key="${t.key}">+ Oefeningen toevoegen</button></div>`:''}
    </div>`}
  // activiteit: zelfde opbouw als fitness, met een timer en een knop om meteen af te vinken
  const on=!!S.checks[t.id],a=actById(t.act),P=prevLog(t.act,t.id),run=S.run?.id===t.id,club=CAL.clubBy(a?.club),parts=actParts(a),tv=timeOf(a,i,t.id),clash=on?'':tmClash(t,w,i);
  const inf=parts.length?`<p class="gnames">${parts.filter(x=>x[1]).map(x=>esc(x[0])).join(' · ')}</p>`:'',pv=P?`<p class="aprev"><span>Vorige keer</span><b>${esc(logText(a,P)||'gedaan')}</b></p>`:'',cl=club&&!taskBad(t,w,i)?`<p class="aclub">${CAL.I.club}${esc(club.n)}</p>`:'';
  return `<div class="task gym actt${on?' done':''}${run?' run':''}" data-tid="${t.tid}">
    <div class="row ghead"><div class="gh"><b>${on?DCHK:''}${esc(t.t)}${tag}</b>${tv?`<button type="button" class="atime" data-actdo="time" aria-label="Uur aanpassen: ${esc(tmTxt(tv))}">${CLOCK}${esc(tmTxt(tv))}</button>`:''}${t.s?`<small>${esc(t.s)}</small>`:''}${!tv&&a?.tm&&!on?'<button type="button" class="linkb atadd" data-actdo="time">+ Uur</button>':''}${taskBad(t,w,i)}${clash?`<small class="tbad">${CAL.I.ban}${esc(clash)}</small>`:''}</div>${rm}</div>
    <div class="gsum"><div class="gfig" aria-hidden="true"><span class="actpic">${icSvg(actIc(a),38)}</span></div><div class="gmid">${on?(logLine(t)||'<p class="adone">Gedaan</p>')+'<button type="button" class="linkb auntick" data-actdo="untick">Toch niet gedaan</button>':inf+pv+cl||'<p class="gnames">Start de timer, of vink meteen af als je klaar bent.</p>'}</div></div>
    ${!parts.length&&t.d&&!on?t.d:''}
    ${on&&!run?'':`<div class="abtns">${run?`<button type="button" class="wostart live" data-actdo="open"><i class="rec${S.run.t0?'':' off'}"></i><span data-runclock>${fClock(runSec())}</span><small>${S.run.t0?'Bezig':'Pauze'}</small></button><button type="button" class="wostart stop" data-actdo="stop">${STOP_IC}Stop</button>`
      :`<button type="button" class="wostart" data-actdo="start">${PLAY_IC}Start</button><button type="button" class="wostart tick" data-actdo="tick">${TICK_IC}Afvinken</button>`}</div>`}</div>`;
}
function logLine(t){const a=actById(t.act),L=S.log[t.id],m=logMode(a);if(!L&&m==='none')return '';
  return L?`<button type="button" class="logline" data-log="${esc(t.tid)}" aria-label="Gegevens van ${esc(t.t)} aanpassen"><b>${esc(logText(a,L)||'Opmerking')}</b>${L.note?`<small>${esc(L.note)}</small>`:''}<span aria-hidden="true">${PEN}</span></button>`
    :`<button type="button" class="logline empty" data-log="${esc(t.tid)}">+ ${m==='dist'?'Afstand en tijd':'Tijd'} ingeven</button>`}
const dayTasks=(w,i)=>tasksFor(w,i).filter(t=>!t.o);
const dayAllDone=(w,i)=>{const T=dayTasks(w,i);return T.length>0&&T.every(t=>isDone(t,w))};
function cleanRates(){let ch=false;for(const key in S.rate){const m=/^w(\d+)d(\d+)/.exec(key);if(!m){continue}const w=+m[1],d=+m[2];
  const t=S.weeks[w]?tasksFor(w,d).find(x=>x.g&&x.key===key):null;const R0=S.rate[key]||{};
  for(const e in R0){let ok=false;if(t&&exOf(t).includes(+e)){const n=planSets(w,+e,t);ok=n>0;for(let k=0;k<n;k++)if(!S.checks[sid(key,+e,k)])ok=false}
    if(!ok){delete R0[e];ch=true}}
  if(!Object.keys(R0).length){delete S.rate[key];ch=true}}return ch}
function setDayAll(w,i,on){dayTasks(w,i).forEach(t=>{
  if(t.g)exOf(t).forEach(ex=>{if(on)psOwn(t,ex);for(let k=0;k<setsFor(w,ex,t);k++){const id=sid(t.key,ex,k);if(on)S.checks[id]=1;else delete S.checks[id]}});
  else{if(on)S.checks[t.id]=1;else delete S.checks[t.id]}})}
const openG=new Set();
// Pagina Weken: alleen bekijken, compact. Tikken opent de dag op Vandaag.
function weekDayRow(w,i){const today=new Date();today.setHours(0,0,0,0);const d=dayDate(w,i),isT=+d===+today,k=`w${w}d${i}`,sk=!!S.skip[k],T=tasksFor(w,i),dn=!sk&&T.length&&dayDone(w,i),past=d<today;
  const items=T.map(t=>{const done=isDone(t,w);let st='';
    if(t.g){const [a,b]=gymCount(t,w);st=done?'':a?`${a}/${b} sets`:`${exOf(t).length} oef.`}
    else if(done&&S.log[t.id]){const L=S.log[t.id],ac=actById(t.act);st=L.km?fDist(ac,L.km):L.s?fDur(L.s):''}
    else if(t.act){const v=timeOf(actById(t.act),i,t.id);if(v)st=esc(tmTxt(v).replace(/ – /,'–'))}
    const ic=t.g?icSvg('gym',16):t.act?icSvg(actIc(actById(t.act)),16):'';
    const bad=done||past?'':CAL.whyClub(tType(t),d);
    return `<span class="wdt${done?' ok':''}${t.o?' isopt':''}${bad?' bad':''}" ${bad?`title="${esc(bad)}"`:''}><span class="wdi">${done?'<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>':ic}</span><span class="wdn">${esc(t.t)}</span>${bad?'<small class="tbad">club dicht</small>':st?`<small>${st}</small>`:''}${t.o?'<small>optioneel</small>':''}</span>`}).join('');
  const blk=CAL.block(d);
  const lab=`${DAYS[i]} ${d.getDate()} ${MON[d.getMonth()]}`;
  return `<button type="button" class="wday${isT?' today':''}${sk?' skipped':''}${dn?' done':''}${past&&!dn&&!sk&&T.length?' missed':''}" data-go="${Math.round((d-today)/864e5)}" aria-label="${esc(lab)} openen op Vandaag">
    <span class="wdd"><b>${esc(DAYS[i].slice(0,2))}</b><small>${d.getDate()} ${esc(MON[d.getMonth()])}</small></span>
    <span class="wdl">${sk?'<span class="tag sk">Overgeslagen</span>':''}${isT?'<span class="tag">Vandaag</span>':''}${blk?`<span class="tag cant">${CAL.I.ban}${esc(blk.n)}</span>`:''}${T.length?items:`<span class="wdrest">${MOON_ICON}Rustdag</span>`}</span>
    <span class="wdc" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button>`}
// ---------- Trainingen die niet kunnen (vakantie, bezet of sportclub dicht) ----------
const tType=t=>t.g?'gym':'a:'+t.act;
const tStarted=(t,w)=>t.g?gymCount(t,w)[0]>0:!!S.checks[t.id];
function conflicts(w){const out=[],t0=new Date();t0.setHours(0,0,0,0);if(!S.weeks[w]||S.weeks[w].off)return out;
  for(let i=0;i<7;i++){const d=dayDate(w,i);if(d<t0||S.skip[`w${w}d${i}`])continue;tasksFor(w,i).forEach(t=>{if(tStarted(t,w)||S.cfok[t.id])return;const y=CAL.why(tType(t),d);if(y)out.push({w,i,t,why:y})})}return out}
function dropConf(L){L.forEach(({w,i,t})=>{const k=`w${w}d${i}`,R0=S.rmTasks[k]=S.rmTasks[k]||[];
  if(t.pl){(S.skipPlan[k]=S.skipPlan[k]||[]).push(t.act);R0.push({kind:'pl',id:t.act})}
  else if(t.extra){const A=S.extra[k]||[],x=A.findIndex(y=>y.n===t.n);if(x>=0)R0.push({kind:'extra',idx:x,it:A.splice(x,1)[0]})}
  else{const A=S.weeks[w].days[i],x=A.findIndex(y=>y.u===t.u);if(x>=0)R0.push({kind:'plan',idx:x,it:A.splice(x,1)[0]})}
  if(!R0.length)delete S.rmTasks[k]});save()}
const confList=L=>`<ul class="cfl">${L.slice(0,8).map(c=>{const d=dayDate(c.w,c.i);return `<li><b>${DAYS[c.i].slice(0,2)} ${d.getDate()}/${d.getMonth()+1} ${esc(c.t.t)}</b> <small>${esc(c.why)}</small></li>`}).join('')}${L.length>8?`<li>en nog ${L.length-8}</li>`:''}</ul>`;
// na een nieuwe vakantie of sluitingsdag: geplande trainingen laten vallen?
function askConf(){let L=[];S.weeks.forEach((x,w)=>L=L.concat(conflicts(w)));if(!L.length)return;
  askConfirm({title:L.length===1?'Eén training valt op een dag dat het niet kan':`${L.length} trainingen vallen op een dag dat het niet kan`,body:`${confList(L)}<p>Weglaten kan altijd ongedaan gemaakt worden: op de dag zelf kun je ze terugzetten.</p>`,ok:'Weglaten',no:'Laten staan'},()=>{dropConf(L);render()},()=>{L.forEach(c=>S.cfok[c.t.id]=1);save();render()})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-cf]');if(!b)return;const w=curW(),L=conflicts(w);if(b.dataset.cf==='drop')dropConf(L);else{L.forEach(c=>S.cfok[c.t.id]=1);save()}render()});
// ---------- Popup: training toevoegen aan een dag ----------
let taK=null;
function figOf(ids){const pm=new Set(),sm=new Set();ids.forEach(e=>{const m=LB(e);if(!m)return;(m.pm||[]).forEach(k=>pm.add(k));(m.sm||[]).forEach(k=>sm.add(k))});pm.forEach(k=>sm.delete(k));return window.MF&&pm.size?MF.svg([...pm],[...sm],{crop:false,gap:6}):''}
function openTa(k){taK=k;const m=/^w(\d+)d(\d+)$/.exec(k),w=+m[1],i=+m[2],d=dayDate(w,i);
  $('taSub').textContent=`${DAYS[i]} ${d.getDate()} ${MON[d.getMonth()]}. Tik op wat je wilt toevoegen.`;
  const gb=CAL.whyClub('gym',d),bn=CAL.banner(d),bad=y=>y?`<small class="tbad">${CAL.I.ban}${esc(y)}</small>`:'';
  const sets=[{id:'all',name:'Alle toestellen',ex:libIds()},...S.sets.map(st=>({id:st.id,name:st.name,ex:st.ex.filter(LB)}))];
  $('taList').innerHTML=`${bn}<h4 class="tah">Fitness</h4>${sets.map(st=>`<button type="button" class="card taopt" data-type="gym:${esc(st.id)}"><span class="setfig sm" aria-hidden="true">${figOf(st.ex)}</span><span class="setm"><b>${esc(st.id==='all'?'Fitness: alle toestellen':fitName(st.name))}</b><small>${st.ex.length} oefening${st.ex.length===1?'':'en'}</small>${bad(gb)}<span class="setnames">${st.ex.slice(0,6).map(e=>esc(LB(e).n)).join(' · ')}${st.ex.length>6?' …':''}</span></span><span class="setedit" aria-hidden="true">${PLUS}</span></button>`).join('')}
    <h4 class="tah">Activiteiten</h4>${S.acts.map(a=>`<button type="button" class="card taopt" data-type="a:${esc(a.id)}"><span class="acticon" aria-hidden="true">${icSvg(actIc(a),26)}</span><span class="setm"><b>${esc(a.n)}</b>${timeOf(a,i)?`<small class="tmi">${CLOCK}${esc(tmTxt(timeOf(a,i)))}</small>`:''}${a.s?`<small>${esc(a.s)}</small>`:''}${bad(CAL.whyClub('a:'+a.id,d))}</span><span class="setedit" aria-hidden="true">${PLUS}</span></button>`).join('')||'<p class="note">Nog geen activiteiten.</p>'}`;
  $('taModal').hidden=false;document.body.classList.add('modal-open');$('taList').scrollTop=0;setTimeout(()=>$('taList').querySelector('button')?.focus(),30)}
function closeTa(){$('taModal').hidden=true;taK=null;if($('fsEd').hidden&&!wo)document.body.classList.remove('modal-open')}
const PLUS='<svg viewBox="0 0 24 24" width="20" height="20"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
function dayCard(w,i,focus){
    const today=new Date();today.setHours(0,0,0,0);const opts=typeOptions(),T=tasksFor(w,i);const d=dayDate(w,i), isT=+d===+today, k=`w${w}d${i}`, sk=!!S.skip[k], dn=!sk&&dayDone(w,i), op=openAdd===k;
    return `<article class="day${isT?' today':''}${sk?' skipped':''}" data-w="${w}" data-i="${i}" ${isT&&!focus?'id="vandaag"':''}>
      <h3>${focus?(T.length?'Je training':CAL.block(d)?'Vrij':'Rustdag'):DAYS[i]+` <span>${d.getDate()} ${MON[d.getMonth()]}</span>`}<button type="button" class="addbtn" data-k="${k}" aria-expanded="${op}" aria-label="Training toevoegen op ${DAYS[i]}">+</button></h3>${isT&&!focus?'<span class="tag">Vandaag</span> ':''}${sk?'<span class="tag sk">Overgeslagen</span>':dn&&!focus?'<span class="tag ok">Afgewerkt</span>':''}
      ${op?`<div class="picker"><b>Training toevoegen</b><div>${opts.map(([id,n])=>`<button type="button" data-k="${k}" data-type="${esc(id)}">${esc(n)}</button>`).join('')}</div></div>`:''}
      ${T.length?T.map(t=>taskHTML(t,w,i)).join(''):(focus?restHTML(d,w):`<div class="restmini wk">${REST_MINI}<span><b>Rustdag</b><small>${esc(REST2[(d.getDate()+d.getMonth())%REST2.length])}</small></span></div>`)}
      ${(S.rmTasks[k]||[]).length&&!sk?`<button type="button" class="restore restask">Verwijderde trainingen terugzetten (${S.rmTasks[k].length})</button>`:''}
      ${(T.length&&!(focus&&dn))||sk?`<button type="button" class="skip" data-k="${k}">${sk?'Toch niet overgeslagen':'Dag overslaan'}</button>`:''}
    </article>`;
}
let wkSeen=null;
function renderSchema(){
  const cw=curWeek(), w=curW();
  const nw=S.weeks.length, rw=rawWeek();
  $('weeks').innerHTML=S.weeks.map((x,i)=>{if(!x)return `<button type="button" data-w="${i}" aria-pressed="${i===w}" class="wkb gap${i===cw?' now':''}">${wkRange(i)}<small>Week ${i+1} · niet aangemaakt</small></button>`;const [c,n]=weekStats(i);return `<button type="button" data-w="${i}" aria-pressed="${i===w}" class="wkb${i===cw?' now':''}${isRw(i)?' isrw':''}">${wkRange(i)}<small>Week ${i+1} · ${c}/${n}</small>${x.off?`<span class="rwb offb">${esc(x.note||'Verlof')}</span>`:isRw(i)?'<span class="rwb">Herstelweek</span>':''}</button>`}).join('')
    +`<button type="button" class="wkb addwk" id="addWeek">+ Week<small>${dm(dayDate(nw,0))} – ${dm(dayDate(nw,6))}</small></button>`;
  {const el=$('weeks'),a=el.querySelector('[aria-pressed=true]'),id=w+'/'+nw;if(a&&el.offsetWidth&&wkSeen!==id){wkSeen=id;const r=a.getBoundingClientRect(),q=el.getBoundingClientRect();if(r.left<q.left||r.right>q.right)el.scrollLeft+=r.left-q.left-(q.width-r.width)/2}}
  const miss=(rw>=nw||(rw>=0&&!S.weeks[rw]&&w!==rw))?`<div class="card miss"><b>De huidige week (${wkRange(rw)}) is nog niet aangemaakt.</b><p class="note" style="margin:4px 0 0">Voeg weken toe met "+ Week"; je kiest dan welke weekindeling de nieuwe week krijgt.</p></div>`:'';
  $('miss').innerHTML=miss;
  $('rwTog').hidden=w<0;
  $('resetWeek').hidden=w<0;$('delWeek').hidden=w<0;document.querySelector('.prog').hidden=w<0;$('miss').hidden=w<0;
  if(w<0){$('bar').style.width='0%';$('pct').textContent='';$('wkLabel').textContent='Nog geen weken';$('wkTitle').textContent='Nog geen weken';$('wkAccent').textContent='Tik op "+ Week" om je eerste week te maken.';$('days').innerHTML='';$('hidbar').hidden=true;renderGymRef();return}
  const empty=!S.weeks[w];$('delWeek').hidden=empty;$('resetWeek').hidden=empty;
  if(empty){$('rwTog').hidden=true;$('bar').style.width='0%';$('pct').textContent='';$('wkLabel').textContent=wkRange(w);$('wkTitle').textContent=`Week · ${wkRange(w)}`;$('wkAccent').textContent='Deze week is niet aangemaakt.';$('hidbar').hidden=true;$('resetWeekNote').hidden=true;
    $('days').innerHTML=`<div class="day" style="grid-column:1/-1"><p style="margin:0 0 10px">Deze week bestaat nog niet of werd verwijderd.</p><button type="button" class="mkwk" id="makeWeek">Deze week aanmaken</button></div>`;renderGymRef();return}
  const [c,n]=weekStats(w), p=n?Math.round(c/n*100):0;
  $('bar').style.width=p+'%'; $('pct').textContent=p+'%';
  $('wkLabel').textContent='Voortgang';
  $('wkTitle').textContent=`Week · ${wkRange(w)}${S.weeks[w].off?'':isRw(w)?' · herstelweek':''}`; $('wkAccent').textContent=S.weeks[w].off?'':[tplById(S.weeks[w].tpl)?'Indeling: '+tplById(S.weeks[w].tpl).name:'',isRw(w)?'lichtere week':''].filter(Boolean).join(' · ');
  const today=new Date(); today.setHours(0,0,0,0);
  $('hidbar').hidden=true;let nh=0;
  $('toggleHidden').textContent=S.showHidden?`Afgewerkte en overgeslagen dagen verbergen (${nh})`:`Verborgen dagen tonen (${nh})`;
  const opts=typeOptions();
  let html='';
  for(let i=0;i<7;i++){
    html+=weekDayRow(w,i);
  }
  if(S.weeks[w].off)html=`<div class="offcard"><span class="offart" aria-hidden="true">${OFF_ART}</span><div><b>Geen trainingen deze week</b><label class="offlab">Tekst<input type="text" id="offNote" maxlength="60" value="${esc(S.weeks[w].note||'')}" placeholder="Bv. Skivakantie"></label><small>Telt mee als herstelweek. Zin in beweging? Voeg iets toe op een dag.</small></div></div>`+html;
  else if(![0,1,2,3,4,5,6].some(i=>tasksFor(w,i).length))html=`<div class="day hint" style="grid-column:1/-1"><b>Deze week is nog leeg.</b><p style="margin:6px 0 0">Voeg trainingen toe met de + bij een dag, of stel eerst je <a href="#weekindeling">weekindeling</a> in en bouw de week daarna opnieuw op.</p></div>`+html;
  {const C=conflicts(w);if(C.length)html=`<div class="cfbn"><b>${C.length===1?'Eén training valt':C.length+' trainingen vallen'} op een dag dat het niet kan</b>${confList(C)}<div class="cfb"><button type="button" class="ib pri" data-cf="drop">Weglaten</button><button type="button" class="ib" data-cf="keep">Laten staan</button></div></div>`+html}
  $('days').innerHTML=html;
  updReset();
  $('rwTog').hidden=!!S.weeks[w].off;const isr=isRw(w);$('rwChk').checked=isr;$('rwTog').classList.toggle('on',isr);$('rwTxt').textContent=isr?'Staat aan: 2 sets per toestel en lichtere activiteiten.':'2 sets per toestel en lichtere activiteiten.';
  renderGymRef();
}
$('taList').addEventListener('click',e=>{const b=e.target.closest('[data-type]');if(!b||!taK)return;const k=taK;{const n=S.nx++;(S.extra[k]=S.extra[k]||[]).push({n,type:b.dataset.type});S.cfok[k+'x'+n]=1}openAdd=null;save();closeTa();render()});
$('taClose').addEventListener('click',closeTa);$('taCancel').addEventListener('click',closeTa);
$('taModal').addEventListener('click',e=>{if(e.target===$('taModal'))closeTa()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('taModal').hidden)closeTa()});

// ---------- Uitleg onder paginatitels: standaard verborgen, tonen met het info-icoon ----------
const INFO_ICON='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 11v6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="7.6" r="1.4" fill="currentColor"/></svg>';
function infoToggle(h,p,id){if(!h||!p||h.querySelector('.infob'))return;p.id=p.id||id;p.hidden=true;p.classList.add('infotxt');
  const wrap=document.createElement('div');wrap.className='titlerow';h.parentNode.insertBefore(wrap,h);wrap.appendChild(h);
  const b=document.createElement('button');b.type='button';b.className='infob';b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls',p.id);b.setAttribute('aria-label','Uitleg tonen');b.title='Uitleg';b.innerHTML=INFO_ICON;
  b.addEventListener('click',()=>{p.hidden=!p.hidden;b.setAttribute('aria-expanded',!p.hidden);b.setAttribute('aria-label',p.hidden?'Uitleg tonen':'Uitleg verbergen')});wrap.appendChild(b)}
document.querySelectorAll('section.adm').forEach((sec,k)=>{const h=sec.querySelector(':scope>h2'),p=h&&h.nextElementSibling;if(p&&p.tagName==='P')infoToggle(h,p,'info'+k)});
document.querySelectorAll('.sech').forEach((h,k)=>infoToggle(h,h.nextElementSibling,'infos'+k));

// ---------- Verwijderde items: knop + popup (terugzetten of definitief verwijderen) ----------
const TRASH_ICON='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const TR={
 act:{arr:()=>S.trashActs,set:v=>S.trashActs=v,t:'Verwijderde activiteiten',one:'activiteit',rest:id=>`[data-a=arest][data-act="${id}"]`,box:'actTrash',key:'id',pic:a=>`<span class="acticon" aria-hidden="true">${icSvg(actIc(a),24)}</span>`,nm:a=>a.n,re:()=>renderActsAdmin()},
 lib:{arr:()=>S.trash,set:v=>S.trash=v,t:'Verwijderde oefeningen',one:'oefening',rest:id=>`[data-a=lrest][data-l="${id}"]`,box:'libTrash',key:'id',pic:m=>`<span class="setfig sm" aria-hidden="true">${window.MF&&(m.pm||[]).length?MF.svg(m.pm,m.sm,{gap:6}):''}</span>`,nm:m=>m.n,re:()=>renderLibAdmin()},
 set:{arr:()=>S.trashSets,set:v=>S.trashSets=v,t:'Verwijderde sets',one:'set',rest:id=>`[data-a=srest][data-set="${id}"]`,box:'setTrash',key:'id',pic:st=>`<span class="setfig sm" aria-hidden="true">${figOf(st.ex||[])}</span>`,nm:st=>st.name,re:()=>renderSetsAdmin()},
 tpl:{arr:()=>S.trashTpls,set:v=>S.trashTpls=v,t:'Verwijderde weekindelingen',one:'weekindeling',rest:id=>`[data-a=trest][data-t="${id}"]`,box:'tplTrash',key:'id',pic:T=>`<span class="trwk">${tplStrip(T)}</span>`,nm:T=>T.name,re:()=>renderWeekAdmin()}};
TR.club={arr:()=>S.trashClubs,set:v=>S.trashClubs=v,t:'Verwijderde sportclubs',one:'sportclub',key:'id',pic:c=>`<span class="acticon" aria-hidden="true">${CAL.I.club}</span>`,nm:c=>c.n,restore:c=>{const o=clone(c);delete o.at;S.clubs.push(o)},re:()=>renderActsAdmin(),perm:'Activiteiten in deze club blijven bestaan.'};
let trK=null,trDay=null;
// verwijderde trainingen van één dag
function rtRestore(w,i,r){const k=`w${w}d${i}`;S.cfok[k+(r.kind==='pl'?'p'+r.id:r.kind==='plan'?'t'+r.it.u:'x'+r.it.n)]=1;if(r.kind==='pl'){S.skipPlan[k]=(S.skipPlan[k]||[]).filter(x=>x!==r.id);return}
  const L=r.kind==='plan'?S.weeks[w].days[i]:(S.extra[k]=S.extra[k]||[]);const id=r.kind==='plan'?'u':'n';if(!L.some(x=>x[id]===r.it[id]))L.splice(Math.min(r.idx,L.length),0,r.it)}
const rtType=r=>r.kind==='pl'?'a:'+r.id:r.it?.type||'';
TR.day={arr:()=>S.rmTasks[trDay?.k]||[],set:v=>{if(v.length)S.rmTasks[trDay.k]=v;else delete S.rmTasks[trDay.k]},t:'Verwijderde trainingen',one:'training',key:'_k',
  nm:r=>{const ty=rtType(r);return ty.startsWith('gym')?fitName(typeName(ty)):actById(ty.slice(2))?.n||typeName(ty)},
  pic:r=>{const ty=rtType(r);if(ty.startsWith('gym')){const id=ty.slice(4),ids=id==='all'?libIds():(setById(id)?.ex||[]);return `<span class="setfig sm" aria-hidden="true">${figOf(ids)}</span>`}return `<span class="acticon" aria-hidden="true">${icSvg(actIc(actById(ty.slice(2))),24)}</span>`},
  sub:r=>r.kind==='pl'?'Uit je schema over weken':r.kind==='plan'?'Uit je weekindeling':'Zelf toegevoegd',
  restore:r=>rtRestore(trDay.w,trDay.i,r),re:()=>render(),perm:'Deze training komt niet meer terug op deze dag.'};
function openDayTrash(w,i){const k=`w${w}d${i}`;trDay={w,i,k};(S.rmTasks[k]||[]).forEach((r,j)=>r._k='r'+j);openTr('day');
  const d=dayDate(w,i);$('trTitle').textContent='Verwijderde trainingen';$('trSub').textContent=`${DAYS[i]} ${d.getDate()} ${MON[d.getMonth()]}. Zet terug wat je wilt, of verwijder het definitief.`}
function updTrBtn(k){const b=$(k+'TrashBtn');if(!b)return;const n=TR[k].arr().length;b.hidden=!n;b.innerHTML=`${TRASH_ICON}${esc(TR[k].t)} (${n})`;if(trK===k)drawTr()}
function openTr(k){trK=k;$('trTitle').textContent=TR[k].t;$('trSub').textContent='Zet iets terug, of verwijder het definitief.';drawTr();$('trModal').hidden=false;document.body.classList.add('modal-open');$('trClose').focus()}
function drawTr(){const D=TR[trK],L=D.arr();if(!L.length){closeTr();return}
  $('trList').innerHTML=L.map(x=>`<div class="card taopt tropt"><span class="trpic">${D.pic(x)}</span><span class="setm"><b>${esc(D.nm(x))}</b><small>${D.sub?esc(D.sub(x)):x.at?'Verwijderd op '+esc(x.at):'Verwijderd'}</small></span>
    <span class="trb"><button type="button" class="ib pri" data-tr="rest" data-id="${esc(x[D.key])}">Terugzetten</button><button type="button" class="ib del trdel" data-tr="del" data-id="${esc(x[D.key])}" aria-label="${esc(D.nm(x))} definitief verwijderen" title="Definitief verwijderen">${TRASH_ICON}</button></span></div>`).join('')}
function closeTr(){$('trModal').hidden=true;trK=null;if($('fsEd').hidden&&!wo&&$('cfModal').hidden)document.body.classList.remove('modal-open')}
$('trList').addEventListener('click',e=>{const b=e.target.closest('[data-tr]');if(!b||!trK)return;const D=TR[trK],id=b.dataset.id,k=trK;
  const x=D.arr().find(y=>String(y[D.key])===id);
  if(b.dataset.tr==='rest'){if(D.restore){if(!x)return;D.restore(x);D.set(D.arr().filter(y=>y!==x));save();D.re();if(D.arr().length)drawTr();else closeTr();return}D.re();const o=$(D.box).querySelector(D.rest(id));if(o)o.click();updTrBtn(k);return}
  if(!x)return;
  askConfirm({title:'Definitief verwijderen?',body:`<p><b>${esc(D.nm(x))}</b> wordt definitief verwijderd en kan daarna niet meer teruggezet worden.</p><p>${D.perm||'Weken die al gemaakt zijn, blijven zoals ze zijn.'}</p>`,ok:'Definitief verwijderen',danger:true},
    ()=>{D.set(D.arr().filter(y=>y!==x));save();D.re();updTrBtn(k);if(trK){drawTr();document.body.classList.add('modal-open')}})});
$('trClose').addEventListener('click',closeTr);$('trDone').addEventListener('click',closeTr);
$('trModal').addEventListener('click',e=>{if(e.target===$('trModal'))closeTr()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('trModal').hidden&&$('cfModal').hidden)closeTr()});
['act','lib','set','tpl','club'].forEach(k=>$(k+'TrashBtn').addEventListener('click',()=>openTr(k)));
// ---------- Gegevens na een activiteit: afstand, tijd, hartslag, opmerking ----------
let lgc=null;
function prevLog(act,key){const o=x=>{const m=/^w(\d+)d(\d+)/.exec(x);return m?m[1]*7+ +m[2]:-1};let best=null,bo=-1;
  for(const k in S.log){if(k===key||!S.checks[k])continue;const L=S.log[k];if(L.a===act&&o(k)<=o(key)&&o(k)>bo){bo=o(k);best=L}}return best}
function openLog(w,i,tid,fresh){const t=findT(w,i,tid);if(!t||!t.act)return;const a=actById(t.act),L=S.log[t.id],P=prevLog(t.act,t.id),K=logK(a),d=dayDate(w,i);
  const goal=planVal(a,w,i),gu=a.plan?.unit||'km';lgc={w,i,tid,id:t.id,act:t.act,fresh:!!fresh&&!L,hr:!!L?.hr||(!L&&!!P?.hr),note:!!L?.note,dist:logMode(a)==='dist'||!!L?.km};
  const km=L&&(fresh!=='stop'||L.km)?L.km:goal&&gu==='km'?goal:null,sec=L?L.s:goal&&gu==='min'?goal*60:logMode(a)==='time'&&tmMin(timeOf(a,i,t.id))?tmMin(timeOf(a,i,t.id))*60:null,u=v=>K.u==='m'?Math.round(v*1000):Math.round(v*100)/100;
  $('lgTitle').innerHTML=`<span class="acticon">${icSvg(actIc(a),22)}</span>${esc(a.n)}`;
  $('lgSub').textContent=`${DAYS[i]} ${d.getDate()} ${MON[d.getMonth()]}${goal?' · doel '+String(goal).replace('.',',')+' '+gu:''}`;
  const H=sec?Math.floor(sec/3600):'',M=sec?Math.floor(sec%3600/60):'',X=sec?Math.round(sec%60):'';
  $('lgBody').innerHTML=`${lgc.dist?`<div class="lgf"><span class="lgl" id="lgkl">Afstand</span><div class="wo-kg lgkg"><button type="button" data-st="-1" aria-label="Minder">−</button><label><input type="text" inputmode="decimal" id="lgKm" autocomplete="off" value="${km?String(u(km)).replace('.',','):''}" placeholder="${P?.km?String(u(P.km)).replace('.',','):K.u==='m'?'0':'0,0'}" aria-labelledby="lgkl"><span>${K.u}</span></label><button type="button" data-st="1" aria-label="Meer">+</button></div></div>`:''}
    <div class="lgf"><span class="lgl">Tijd</span><div class="lgt">
      <label><input type="text" inputmode="numeric" maxlength="2" id="lgH" value="${H||''}" placeholder="0"><small>uur</small></label><i>:</i>
      <label><input type="text" inputmode="numeric" maxlength="3" id="lgM" value="${sec?String(M).padStart(2,'0'):''}" placeholder="00"><small>min</small></label>${lgc.dist?`<i>:</i>
      <label><input type="text" inputmode="numeric" maxlength="2" id="lgS" value="${sec?String(X).padStart(2,'0'):''}" placeholder="00"><small>sec</small></label>`:''}</div>
      ${lgc.dist?'':`<div class="lgq">${[30,45,60,75,90,120].map(m=>`<button type="button" class="chip" data-min="${m}">${m<60?m+' min':fDur(m*60)}</button>`).join('')}</div>`}</div>
    <div class="lgres" id="lgRes" aria-live="polite"></div>
    ${P?`<p class="lgprev">Vorige keer: ${esc(logText(a,P))}</p>`:''}
    <div class="lgopt"><div id="lgHrW" ${lgc.hr?'':'hidden'}><label class="fl">Gemiddelde hartslag<span class="iu"><input type="text" inputmode="numeric" maxlength="3" id="lgHr" value="${L?.hr||''}" placeholder="${P?.hr||'bv. 145'}"><em>bpm</em></span></label></div>
      <div id="lgNoW" ${lgc.note?'':'hidden'}><label class="fl">Opmerking<input type="text" id="lgNo" maxlength="120" value="${esc(L?.note||'')}" placeholder="Bv. tegenwind, zware benen"></label></div>
      <div class="lgq">${lgc.hr?'':'<button type="button" class="chip more" data-opt="hr">+ Hartslag</button>'}${lgc.note?'':'<button type="button" class="chip more" data-opt="note">+ Opmerking</button>'}</div></div>`;
  $('lgSkip').textContent=fresh==='stop'?'Sluiten':lgc.fresh?'Overslaan':'Annuleren';$('logModal').hidden=false;document.body.classList.add('modal-open');drawLog()}
const lnum=id=>{const e=$(id);if(!e)return 0;const v=parseFloat(String(e.value).replace(',','.'));return isFinite(v)&&v>0?v:0};
function readLog(){const a=actById(lgc.act),K=logK(a),o={a:lgc.act},k=lnum('lgKm'),s=lnum('lgH')*3600+lnum('lgM')*60+lnum('lgS'),h=lnum('lgHr'),n=($('lgNo')?.value||'').trim();
  if(k)o.km=K.u==='m'?k/1000:k;if(s)o.s=Math.round(s);if(h&&lgc.hr)o.hr=Math.round(h);if(n&&lgc.note)o.note=n;return o}
function drawLog(){const a=actById(lgc.act),o=readLog(),K=logK(a),P=prevLog(lgc.act,lgc.id);let h='';
  if(o.km&&o.s){const p=fPace(a,o.km,o.s),v=o.km/(o.s/3600),max={run:24,walk:9,hike:9,bike:60,swim:7,row:22}[actIc(a)]||60;h=`<b>${p}</b>`+(K.p==='km'?`<span>${nf(v,1)} km/u</span>`:'');
    if(v>max)h+=`<em>Dat is wel heel snel. Kloppen de afstand en de tijd?</em>`;
    else if(P?.km&&P.s){const df=P.s/P.km-o.s/o.km;if(K.p==='km'&&Math.abs(df)>=1)h+=`<span class="${df>0?'up':''}">${fClock(Math.abs(df))} /km ${df>0?'sneller':'trager'} dan vorige keer</span>`}}
  $('lgRes').innerHTML=h;$('lgRes').hidden=!h;$('lgOk').disabled=!(o.km||o.s||o.hr||o.note)&&!S.log[lgc.id];
  document.querySelectorAll('#lgBody [data-min]').forEach(b=>b.setAttribute('aria-pressed',!!o.s&&+b.dataset.min*60===o.s))}
function closeLog(){$('logModal').hidden=true;lgc=null;if($('fsEd').hidden&&!wo)document.body.classList.remove('modal-open');render()}
$('lgBody').addEventListener('input',e=>{const t=e.target;if(!t.matches('input'))return;if(['lgH','lgM','lgS','lgHr'].includes(t.id))t.value=t.value.replace(/\D/g,'');
  drawLog()});
$('lgBody').addEventListener('focusin',e=>{if(e.target.matches('input[inputmode]'))setTimeout(()=>e.target.select?.(),0)});
$('lgBody').addEventListener('keydown',e=>{if(e.key!=='Enter')return;e.preventDefault();const L=[...$('lgBody').querySelectorAll('input')].filter(x=>x.offsetParent),j=L.indexOf(e.target);if(j>=0&&j<L.length-1)L[j+1].focus();else $('lgOk').click()});
$('lgBody').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!lgc)return;const K=logK(actById(lgc.act));
  if(b.dataset.st){const i=$('lgKm'),c=lnum('lgKm')||parseFloat(String(i.placeholder).replace(',','.'))||0,v=Math.max(0,Math.round((c+ +b.dataset.st*K.st)*100)/100);i.value=v?String(v).replace('.',','):'';drawLog()}
  if(b.dataset.min){const m=+b.dataset.min;$('lgH').value=m>=60?Math.floor(m/60):'';$('lgM').value=String(m%60).padStart(2,'0');drawLog()}
  if(b.dataset.opt){lgc[b.dataset.opt]=true;const w=$(b.dataset.opt==='hr'?'lgHrW':'lgNoW');w.hidden=false;w.querySelector('input').focus();b.remove()}});
$('lgOk').addEventListener('click',()=>{if(!lgc)return;const o=readLog(),a=actById(lgc.act);if(o.km||o.s||o.hr||o.note){S.log[lgc.id]=o;S.checks[lgc.id]=1;S.nm.a[lgc.act]=[a.n,actIc(a)]}else delete S.log[lgc.id];save();closeLog()});
$('lgSkip').addEventListener('click',closeLog);$('lgClose').addEventListener('click',closeLog);
$('logModal').addEventListener('click',e=>{if(e.target===$('logModal'))closeLog()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('logModal').hidden)closeLog()});
// ---------- Bevestigen ----------
let cfFn=null,cfNo=null;
function askConfirm(o,fn,no){cfFn=fn;cfNo=no||null;$('cfTitle').textContent=o.title;$('cfBody').innerHTML=o.body;const b=$('cfOk');b.textContent=o.ok||'Bevestigen';$('cfCancel').textContent=o.no||'Annuleren';b.classList.toggle('dng',!!o.danger);$('cfModal').hidden=false;document.body.classList.add('modal-open');$('cfCancel').focus()}
function closeCf(){$('cfModal').hidden=true;cfFn=cfNo=null;if($('fsEd').hidden&&$('wkModal').hidden&&!wo)document.body.classList.remove('modal-open')}
$('cfOk').addEventListener('click',()=>{const f=cfFn;closeCf();f&&f()});
$('cfCancel').addEventListener('click',()=>{const f=cfNo;closeCf();f&&f()});
$('cfModal').addEventListener('click',e=>{if(e.target===$('cfModal'))closeCf()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('cfModal').hidden)closeCf()});
function updReset(){const w=curW();if(w<0||!S.weeks[w])return;
  {const u=weekUsed(w),db=$('delWeek');if(u)delArm=false;db.disabled=u;$('delWeekTxt').textContent='Week verwijderen';db.title=u?'Al gestart: verwijderen kan niet meer':'Verwijder deze week volledig'}
  const used=weekUsed(w),rb=$('resetWeek');if(used)rwArm=false;rb.disabled=used;$('resetWeekTxt').textContent='Week opnieuw opbouwen';rb.title=used?'Al gestart: opnieuw opbouwen kan niet meer':'Zet deze week terug naar je weekindeling';
  $('resetWeekNote').textContent=used?'Opnieuw opbouwen of verwijderen kan niet meer: je bent al met deze week bezig.':'';
  $('resetWeekNote').hidden=!$('resetWeekNote').textContent;
}
function renderGymRef(){if(!$('gym'))return;
  $('gym').innerHTML=S.sets.map(st=>{const ex=st.ex.filter(LB),pm=new Set(),sm=new Set();ex.forEach(e=>{const m=LB(e);(m.pm||[]).forEach(k=>pm.add(k));(m.sm||[]).forEach(k=>sm.add(k))});pm.forEach(k=>sm.delete(k));
    return `<details class="gref"><summary><span class="setfig sm" aria-hidden="true">${window.MF&&pm.size?MF.svg([...pm],[...sm],{crop:false,gap:6}):''}</span><span class="setm"><b>${esc(st.name)}</b><small>${ex.length} oefeningen</small></span><span class="grc" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span></summary>
      <ul class="grl">${ex.map(id=>{const m=LB(id),o=st.ov?.[id]||{},kg=o.kg!==undefined&&o.kg!==''?o.kg:m.kg;return `<li><b>${esc(m.n)}</b><span>${defPs({ov:st.ov},id)?esc(psTxt(psFill(defPs({ov:st.ov},id),+(o.sets||m.sets)||3))):`${esc(o.sets||m.sets)} × ${esc(o.reps||m.reps)}${kg!==''&&kg!=null?' · '+esc(fk(kg)):''}`}</span><small>${esc(window.MF&&(m.pm||[]).length?MF.names(m.pm).join(', '):m.mg||'')}</small></li>`}).join('')}</ul></details>`}).join('');
}

// ---------- Beheer ----------
const OPT_ICON='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-dasharray="3.2 2.6"/><path d="M10 10a2 2 0 1 1 2.6 1.9c-.4.2-.6.5-.6.9v.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="16" r="1.1" fill="currentColor"/></svg>';
const DRAG_ICON='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><g fill="currentColor"><circle cx="9" cy="6" r="1.7"/><circle cx="15" cy="6" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="18" r="1.7"/><circle cx="15" cy="18" r="1.7"/></g></svg>';
// Slepen met muis of vinger: houd het handvat vast en sleep de rij naar zijn nieuwe plaats
function enableDrag(container,rowSel,group,onMove){
  container.addEventListener('pointerdown',e=>{
    const h=e.target.closest('.dh');if(!h||e.button>0)return;const row=h.closest(rowSel);if(!row)return;
    const rows=[...container.querySelectorAll(rowSel)].filter(r=>group(r)===group(row));if(rows.length<2)return;
    e.preventDefault();h.setPointerCapture?.(e.pointerId);
    const from=rows.indexOf(row),y0=e.clientY,mids=rows.map(r=>{const b=r.getBoundingClientRect();return b.top+b.height/2});
    let to=from;row.classList.add('dragging');
    const move=ev=>{const dy=ev.clientY-y0;row.style.transform=`translateY(${dy}px)`;const y=ev.clientY;
      to=mids.filter((m,k)=>k!==from&&m<y).length;to=Math.max(0,Math.min(rows.length-1,to));
      const hgt=row.getBoundingClientRect().height+1;
      rows.forEach((r,k)=>{if(r===row)return;let s=0;if(from<to&&k>from&&k<=to)s=-hgt;if(from>to&&k<from&&k>=to)s=hgt;r.style.transform=s?`translateY(${s}px)`:''})};
    const up=()=>{h.removeEventListener('pointermove',move);h.removeEventListener('pointerup',up);h.removeEventListener('pointercancel',up);
      rows.forEach(r=>{r.style.transform='';r.classList.remove('dragging')});if(to!==from)onMove(row,from,to)};
    h.addEventListener('pointermove',move);h.addEventListener('pointerup',up);h.addEventListener('pointercancel',up)});
  container.addEventListener('keydown',e=>{const h=e.target.closest('.dh');if(!h||!['ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();
    const row=h.closest(rowSel),rows=[...container.querySelectorAll(rowSel)].filter(r=>group(r)===group(row)),from=rows.indexOf(row),to=from+(e.key==='ArrowUp'?-1:1);
    if(to<0||to>=rows.length)return;onMove(row,from,to);container.querySelectorAll(rowSel).forEach(r=>{if(group(r)===group(row)&&+r.dataset.j===to)r.querySelector('.dh')?.focus()})});
}
const moveTo=(a,from,to)=>{const [x]=a.splice(from,1);a.splice(to,0,x)};
// ---------- Icoontjes voor activiteiten (eigen tekeningen, 24×24, lijnstijl) ----------
const AI={
 run:['Lopen','<circle cx="14.5" cy="4.5" r="2"/><path d="M13.5 8 11 13.5l3.5 2.5-1 5M11 13.5 8 16.5H5M7.5 10.5 10.5 8h3l2.5 3 2.5.5"/>'],
 walk:['Wandelen','<circle cx="12.5" cy="4.5" r="2"/><path d="M12 8l-1.5 6 2.5 2.5.8 4.5M10.5 14 8 20.5M10.8 9 8 12.5M12.3 8.6l2.7 3 2.5.6"/>'],
 bike:['Fietsen','<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l3.5-7h6L18 16M9.5 9 12 16H6M15.5 9l-1-2.5H12.5M8 6.5h3"/>'],
 spin:['Spinning','<circle cx="16.5" cy="14" r="4"/><path d="M5 21h14M9 21l2.5-9.5M8.5 11.5h5M11.5 11.5l5 2.5M15 7h3l1.2 3"/>'],
 badminton:['Badminton','<circle cx="12" cy="18.5" r="2.5"/><path d="M10 17 6.5 5.5M14 17l3.5-11.5M12 16V4.5M6.5 5.5c3.5-1.8 7.5-1.8 11 0M8.3 11c2.4-.8 5-.8 7.4 0"/>'],
 tennis:['Tennis of padel','<circle cx="12" cy="12" r="8.5"/><path d="M5.5 6.5c3 2.8 3 8.2 0 11M18.5 6.5c-3 2.8-3 8.2 0 11"/>'],
 swim:['Zwemmen','<circle cx="17" cy="7.5" r="2"/><path d="M4 13l5-4 3.5 2.5 3-1.2M2.5 17c1.6 1.2 3.4 1.2 5 0s3.4-1.2 5 0 3.4 1.2 5 0 3.4-1.2 5 0M2.5 21c1.6 1.2 3.4 1.2 5 0s3.4-1.2 5 0 3.4 1.2 5 0 3.4-1.2 5 0"/>'],
 hike:['Wandelen in de bergen','<path d="M2.5 20 9 9l4 6.5 2.5-3.5 6 8z"/><path d="M7.2 12.2 9 13.5l1.6-1.5"/>'],
 stretch:['Mobiliteit of stretchen','<circle cx="12" cy="4.5" r="2"/><path d="M12 8v6.5M6.5 3.5 12 9l5.5-5.5M12 14.5 8 21M12 14.5l4 6.5"/>'],
 yoga:['Yoga of pilates','<circle cx="12" cy="4.5" r="2"/><path d="M12 8v5.5M5.5 11l6.5 2.5 6.5-2.5M4.5 19c2.5-3 4.8-4.2 7.5-4.2s5 1.2 7.5 4.2M8 19h8"/>'],
 core:['Oefeningen thuis','<circle cx="5" cy="10" r="2"/><path d="M7 11.5l12.5 3M9.5 12l-1 4.5M19.5 14.5v3M3 20h18"/>'],
 cardio:['Cardio','<path d="M12 20s-7-4.3-8.8-8.8A4.6 4.6 0 0 1 12 7.5a4.6 4.6 0 0 1 8.8 3.7C19 15.7 12 20 12 20z"/><path d="M5 12.5h3.2l1.8-2.8 2.2 5 1.8-2.2H19"/>'],
 gym:['Kracht','<path d="M6.5 7.5v9M17.5 7.5v9M3.5 10v4M20.5 10v4M6.5 12h11"/>'],
 football:['Voetbal','<circle cx="12" cy="12" r="8.5"/><path d="M12 8.2l3.2 2.3-1.2 3.8h-4l-1.2-3.8zM12 8.2V3.5M15.2 10.5l4.3-1.6M14 14.3l2.7 3.9M10 14.3l-2.7 3.9M8.8 10.5 4.5 8.9"/>'],
 row:['Roeien','<path d="M2.5 16.5h19l-2 3.5h-15z"/><circle cx="11" cy="6" r="2"/><path d="M11 8.5l-.8 5.5M10.5 11l6-1.8M16.5 9.2l4.5-3.7"/>'],
 other:['Andere','<path d="M12 3c1 3.8 5.5 5.3 5.5 10.2a5.5 5.5 0 0 1-11 0c0-2.8 1.8-4 2.2-6 .9 1 1.7 1.9 2.6 2.2.3-2-.3-4.3.7-6.4z"/>']
};
const AI_RE=[[/spin/i,'spin'],[/badminton/i,'badminton'],[/tennis|padel|squash|pingpong|tafeltennis/i,'tennis'],[/zwem|swim/i,'swim'],[/berg|hike|hiking|trek/i,'hike'],[/wandel|walk|stap/i,'walk'],[/loop|lopen|run|jog/i,'run'],[/fiets|bike|wielren|mtb|cycl/i,'bike'],
 [/mobili|stretch|rek/i,'stretch'],[/yoga|pilates/i,'yoga'],[/thuis|core|buik|plank|abs/i,'core'],[/cardio|hiit|interval/i,'cardio'],[/roei|row/i,'row'],[/voetbal|football|soccer|futsal/i,'football'],[/fitness|kracht|gym|gewicht/i,'gym']];
const actIc=a=>a&&AI[a.ic]?a.ic:(AI_RE.find(([re])=>re.test(a?.n||''))||[0,'other'])[1];
// Gegevens na afloop: afstand en tijd, enkel tijd, of niets (per activiteit aan te passen)
const LOGK={run:{d:1,u:'km',p:'km',st:.5},walk:{d:1,u:'km',p:'km',st:.5},hike:{d:1,u:'km',p:'km',st:1},bike:{d:1,u:'km',p:'kmu',st:1},swim:{d:1,u:'m',p:'100',st:50},row:{d:1,u:'m',p:'500',st:250}};
const logK=a=>LOGK[actIc(a)]||{u:'km',p:'km',st:.5};
const logMode=a=>!a?'none':a.lg||(LOGK[actIc(a)]?'dist':['core','stretch'].includes(actIc(a))?'none':'time');
const nf=(v,d=1)=>(Math.round(v*10**d)/10**d).toLocaleString('nl-BE',{maximumFractionDigits:d});
const fDist=(a,km)=>logK(a).u==='m'?nf(km*1000,0)+' m':nf(km,2)+' km';
const fClock=s=>{s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return h?`${h}:${String(m).padStart(2,'0')}:${String(x).padStart(2,'0')}`:`${m}:${String(x).padStart(2,'0')}`};
const fDur=s=>{const m=Math.round(s/60);return m<60?m+' min':Math.floor(m/60)+' u'+(m%60?' '+String(m%60).padStart(2,'0'):'')};
const fPace=(a,km,s)=>{if(!km||!s)return '';const p=logK(a).p;return p==='kmu'?nf(km/(s/3600),1)+' km/u':p==='100'?fClock(s/(km*10))+' /100 m':p==='500'?fClock(s/(km*2))+' /500 m':fClock(s/km)+' /km'};
const logText=(a,L)=>[L.km?fDist(a,L.km):'',L.s?(L.km?fClock(L.s):fDur(L.s)):'',fPace(a,L.km,L.s),L.hr?L.hr+' bpm':''].filter(Boolean).map(x=>x.replace(/ /g,'\u00a0')).join(' · ');
const icSvg=(k,sz=22)=>`<svg class="aic" viewBox="0 0 24 24" width="${sz}" height="${sz}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${(AI[k]||AI.other)[1]}</svg>`;
const OFF_ART='<svg viewBox="0 0 64 64" width="56" height="56"><circle cx="46" cy="16" r="8" fill="#ffb400"/><path d="M4 56c10-6 22-6 32 0s22 6 28 0v8H4z" fill="var(--blue)" opacity=".25"/><path d="M22 54c1-12 2-22 6-31" fill="none" stroke="#8a5a2b" stroke-width="3" stroke-linecap="round"/><path d="M28 23c-6-5-14-5-19-1 6 0 11 1 15 4M28 23c-2-7-8-11-14-11 4 3 8 6 10 11M28 23c5-5 12-6 17-3-5 1-10 3-13 6M28 23c2-6 7-9 12-9-3 3-6 6-8 10" fill="#2f9e5b"/><rect x="38" y="40" width="16" height="12" rx="2" fill="var(--or)"/><path d="M43 40v-3h6v3" fill="none" stroke="var(--or)" stroke-width="2"/><path d="M42 44v6M50 44v6" stroke="#fff" stroke-width="1.6" opacity=".7"/></svg>';
const MOON_ICON='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" fill="currentColor"/></svg>';
const REST_MINI='<svg viewBox="0 0 120 56" width="96" height="45" aria-hidden="true"><circle cx="92" cy="18" r="11" fill="#ffb400"/><circle cx="97" cy="14" r="10" fill="var(--card)"/><path d="M0 56 Q30 30 60 44 T120 38 V56Z" fill="var(--blue)" opacity=".2"/><path d="M0 56 Q36 40 72 49 T120 47 V56Z" fill="var(--blue)" opacity=".38"/><text x="28" y="24" font-size="14" font-weight="800" fill="var(--blue)" opacity=".7">z</text><text x="39" y="15" font-size="10" font-weight="800" fill="var(--blue)" opacity=".5">z</text></svg>';
const tplDays=T=>T.days.map((L,i)=>T.rest?.[i]?[]:clone(L));
const mv=(a,i,d)=>{const j=i+d;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]]};
const tplById=id=>S.tpls.find(x=>x.id===id);
const tplA=()=>tplById(S.tplSel)||S.tpls[0];
const allTplDays=()=>S.tpls.flatMap(t=>t.days.map((L,d)=>({t,L,d})));
const tplEdit={};
const tplHasContent=T=>T.days.some(L=>L.length)||(T.rest||[]).some(Boolean);
const isEditing=T=>tplEdit[T.id]??!tplHasContent(T);
function tplStrip(T,wd){return `<span class="wkstrip" aria-hidden="true">${DAYS.map((dn,i)=>{const L=T.days[i],rd=!!T.rest?.[i],bk=wd&&CAL.block(wd[i]),bad=it=>wd&&CAL.why(it.type.startsWith('gym')?'gym':it.type,wd[i]);
  return `<span class="wkd${rd?' rd':L.length?' on':''}${bk?' blk':''}"><i>${esc(dn.slice(0,2))}${wd?`<u>${wd[i].getDate()}</u>`:''}</i><span>${rd?MOON_ICON:L.length?L.slice(0,2).map(it=>`<em class="wic${it.o?' o':''}${it.type.startsWith('gym')?' g':''}${bad(it)?' bad':''}" title="${esc(typeName(it.type))}">${icSvg(it.type.startsWith('gym')?'gym':actIc(actById(it.type.slice(2))),14)}</em>`).join('')+(L.length>2?`<em class="wmore">+${L.length-2}</em>`:''):''}</span></span>`}).join('')}</span>`}
function renderWeekAdmin(){
  $('tplList').innerHTML=S.tpls.map(T=>{const nTr=T.days.reduce((a,L,i)=>a+(T.rest?.[i]?0:L.length),0),nR=(T.rest||[]).filter(Boolean).length;
    return `<div class="card tplc"><button type="button" class="setopen" data-a="tedit" data-t="${esc(T.id)}" aria-label="${esc(T.name)} bewerken">
      <span class="setm"><b>${esc(T.name)}${T.rw?' <em class="rwb">herstelweek</em>':''}</b><small>${nTr} training${nTr===1?'':'en'}${nR?' · '+nR+' rustdag'+(nR===1?'':'en'):''}</small>${tplStrip(T)}</span>
      <span class="setedit" aria-hidden="true">${PEN}</span></button></div>`}).join('');
  $('tplTrashCard').hidden=true;updTrBtn('tpl');
  $('tplTrash').innerHTML=S.trashTpls.map(t=>`<div class="it"><b>${esc(t.name)}</b><span class="note">${t.at?'verwijderd op '+esc(t.at):''}</span><button type="button" class="ib pri" data-a="trest" data-t="${esc(t.id)}">Terugzetten</button></div>`).join('');
  if(edK?.type==='tpl')renderTplEd()}
function renderTplEd(){const T=tplById(edK.id);if(!T)return closeEd();S.tplSel=T.id;const sc=$('fsEd').querySelector('.fs-body').scrollTop;$('fsTitle').textContent=T.name;const opts=typeOptions();
  const daysH=DAYS.map((dn,i)=>{const L=T.days[i],rd=!!T.rest?.[i];return `<div class="card${rd?' restday':''}"><div class="dayhd"><h3>${dn}</h3><button type="button" class="ib rtog" data-a="rest" data-d="${i}" aria-pressed="${rd}" aria-label="Rustdag" title="Rustdag aan/uit">${MOON_ICON}</button></div>
    ${rd?`<div class="restmini">${REST_MINI}<span><b>Rustdag</b>${L.length?`<small>${L.length} training${L.length>1?'en':''} verborgen; tik op de maan om ze terug te tonen</small>`:'<small>Geen trainingen gepland</small>'}</span></div>`:`${L.length?L.map((it,j)=>`<div class="it wi" data-d="${i}" data-j="${j}"><button type="button" class="dh" aria-label="Verslepen" title="Verslepen">${DRAG_ICON}</button><span class="wn"><b>${esc(typeName(it.type))}</b>${it.type.startsWith('a:')&&timeOf(actById(it.type.slice(2)),i)?`<small class="tmi">${CLOCK}${esc(tmTxt(timeOf(actById(it.type.slice(2)),i)))}</small>`:''}${it.o?'<small>optioneel</small>':''}${CAL.weekly(it.type,i)?`<small class="tbad">${CAL.I.ban}${esc(CAL.weekly(it.type,i))}</small>`:''}</span>
      <span class="wb"><button type="button" class="ib opt" data-a="opt" data-d="${i}" data-j="${j}" aria-pressed="${!!it.o}" aria-label="Optioneel" title="Optioneel aan/uit">${OPT_ICON}</button>
      <button type="button" class="ib del" data-a="del" data-d="${i}" data-j="${j}" aria-label="Verwijderen">×</button></span></div>`).join(''):'<p class="note" style="margin:0">Nog geen trainingen. Voeg er toe of tik op de maan als dit een rustdag is.</p>'}
    <div class="addrow"><select id="addType${i}" aria-label="Training kiezen voor ${dn}">${opts.map(([id,n])=>`<option value="${esc(id)}">${esc(n)}</option>`).join('')}</select><button type="button" class="ib pri" data-a="add" data-d="${i}">Toevoegen</button></div>`}</div>`}).join('');

  $('fsBody').innerHTML=`<div class="card"><label class="fl wide tplnmf">Naam<input type="text" id="tplName" value="${esc(T.name)}"></label>
    <label class="chk" style="margin-top:10px"><input type="checkbox" id="tplRw" ${T.rw?'checked':''}>Herstelweek (2 sets per toestel, herstelbeschrijving bij activiteiten)</label></div>
    <div class="tpldays">${daysH}</div>
    <div class="card"><div class="tplbtm">${T._new?'<button type="button" class="ib" data-a="cancelnew">Annuleren</button>':`<button type="button" class="ib" data-a="tdup">Kopie maken</button>`}${T._new?'':`<button type="button" class="ib del" data-a="tdel" ${S.tpls.length<2?'disabled':''}>${S.tpls.length<2?'Laatste indeling kan niet weg':'Indeling verwijderen'}</button>`}</div>
    <p class="note" style="margin:8px 0 0">Verwijderde indelingen kun je terugzetten. Bestaande weken veranderen niet.</p></div>`;
  $('fsEd').querySelector('.fs-body').scrollTop=sc}
function renderLibAdmin(){
  const L=S.lib;
  $('libTrashCard').hidden=true;updTrBtn('lib');
  $('libTrash').innerHTML=S.trash.map(m=>`<div class="it"><b>${esc(m.n)}</b><span class="note">${esc(m.mg)}${m.at?' · verwijderd op '+esc(m.at):''}${m.was?.length?' · zat in '+m.was.map(w=>esc(setById(w.set)?.name||'')).filter(Boolean).join(', '):''}</span><button type="button" class="ib pri" data-a="lrest" data-l="${m.id}">Terugzetten</button></div>`).join('');
  $('admLib').innerHTML=L.map((m,j)=>`<div class="card exc" data-j="${j}"><button type="button" class="dh" aria-label="${esc(m.n)} verslepen" title="Verslepen">${DRAG_ICON}</button>
    <button type="button" class="setopen" data-a="ledit" data-l="${m.id}" aria-label="${esc(m.n)} bewerken">
      <span class="setfig sm" aria-hidden="true">${window.MF&&((m.pm||[]).length||(m.sm||[]).length)?MF.svg(m.pm,m.sm,{gap:6}):''}</span>
      <span class="setm"><b>${esc(m.n)}</b><small>${m.ps?esc(psTxt(psFill(m.ps,+m.sets||3))):`${esc(m.sets)} × ${esc(m.reps)} · ${m.kg!==''&&m.kg!=null?esc(fk(m.kg)):'10 kg'}`} · stap ${esc(String(m.step||5).replace('.',','))}</small>${window.MF&&(m.pm||[]).length?`<span class="setnames">${esc(MF.names(m.pm).join(', '))}</span>`:m.mg?`<span class="setnames">${esc(m.mg)}</span>`:''}</span>
      <span class="setedit" aria-hidden="true">${PEN}</span></button></div>`).join('');
  if(edK?.type==='ex')renderExEd();
}
function renderExEd(){const m=LB(edK.id);if(!m)return closeEd();const sc=$('fsEd').querySelector('.fs-body').scrollTop;$('fsTitle').textContent=m.n;
  const pm=m.pm||[],sm=(m.sm||[]).filter(k=>!pm.includes(k)),inSets=S.sets.filter(st=>st.ex.includes(m.id));
  $('fsBody').innerHTML=`<div class="sefig">${window.MF&&(pm.length||sm.length)?MF.svg(pm,sm,{crop:false,labels:true,gap:16}):''}<div class="mleg">${pm.length?`<span><i class="pr"></i>Hoofdspier: ${esc(MF.names(pm).join(', '))}</span>`:''}${sm.length?`<span><i class="se"></i>Helpt mee: ${esc(MF.names(sm).join(', '))}</span>`:''}${!pm.length&&!sm.length?'<span>Nog geen spieren gekozen.</span>':''}</div>
    <div class="secta"><button type="button" class="ib" data-mf="${m.id}" data-edit="1">Spieren aanpassen</button></div></div>
  <div class="card fform">
    <label class="fl wide">Naam<input type="text" id="lib-${m.id}-n" data-l="${m.id}" data-f="n" value="${esc(m.n)}"></label>
    <label class="fl">Sets<input type="number" min="1" step="1" inputmode="numeric" id="lib-${m.id}-sets" data-l="${m.id}" data-f="sets" value="${esc(m.sets)}"></label>
    <label class="fl">Herhalingen<input type="text" id="lib-${m.id}-reps" data-l="${m.id}" data-f="reps" value="${esc(m.reps)}" ${m.ps?'disabled':''}></label>
    <label class="fl">Startgewicht (kg)<input type="number" min="0" step="0.5" inputmode="decimal" id="lib-${m.id}-kg" data-l="${m.id}" data-f="kg" value="${esc(m.kg)}" placeholder="10" ${m.ps?'disabled':''}></label>${m.ps?`<div class="wide">${psLine(psFill(m.ps,+m.sets||3),`data-l="${m.id}"`)}</div>`:''}
    <label class="fl">Stap per keer (kg)<input type="number" min="0.5" step="0.5" inputmode="decimal" id="lib-${m.id}-step" data-l="${m.id}" data-f="step" value="${esc(m.step)}"></label>
    <label class="fl wide">Spiergroep (korte tekst)<input type="text" id="lib-${m.id}-mg" data-l="${m.id}" data-f="mg" value="${esc(m.mg)}" placeholder="Bv. borst"></label>
    <label class="fl wide">Tip<textarea id="lib-${m.id}-tip" data-l="${m.id}" data-f="tip" rows="2" placeholder="Tip of instelling (optioneel)">${esc(m.tip)}</textarea></label>
  </div>
  <p class="note">${inSets.length?'Zit in: '+inSets.map(st=>esc(st.name)).join(', '):'Zit nog in geen enkele set.'}</p>
  <div class="card">${m._new?'<button type="button" class="ib" data-a="cancelnew">Annuleren</button>':`<button type="button" class="ib del" data-a="ldel" data-l="${m.id}">Oefening verwijderen</button>`}</div>`;
  $('fsEd').querySelector('.fs-body').scrollTop=sc}
let confirmDel=null;
function renderSetsAdmin(){
  $('setTrashCard').hidden=true;updTrBtn('set');
  $('setTrash').innerHTML=S.trashSets.map(st=>`<div class="it"><b>${esc(st.name)}</b><span class="note">${st.ex.length} oefeningen${st.at?' · verwijderd op '+esc(st.at):''}</span><button type="button" class="ib pri" data-a="srest" data-set="${esc(st.id)}">Terugzetten</button></div>`).join('');
  $('admSets').innerHTML=S.sets.map(st=>{const used=allTplDays().some(({L})=>L.some(it=>it.type==='gym:'+st.id)),ex=st.ex.filter(LB);
    const pm=new Set(),sm=new Set();ex.forEach(e=>{const m=LB(e);(m.pm||[]).forEach(k=>pm.add(k));(m.sm||[]).forEach(k=>sm.add(k))});pm.forEach(k=>sm.delete(k));
    return `<div class="card setc" data-set="${esc(st.id)}"><button type="button" class="dh" aria-label="${esc(st.name)} verslepen" title="Verslepen">${DRAG_ICON}</button>
      <button type="button" class="setopen" data-a="sedit" data-set="${esc(st.id)}" aria-label="${esc(st.name)} bewerken">
        <span class="setfig" aria-hidden="true">${window.MF&&pm.size?MF.svg([...pm],[...sm],{crop:false,gap:6}):''}</span>
        <span class="setm"><b>${esc(st.name)}</b><small>${ex.length} oefening${ex.length===1?'':'en'}${used?' · in je weekindeling':''}</small><span class="setnames">${ex.map(e=>esc(LB(e).n)).join(' · ')||'Nog geen oefeningen'}</span></span>
        <span class="setedit" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/></svg></span>
      </button></div>`}).join('');
  renderSetEd()}
let edK=null,setEdId=null;const infoOpen={};
document.addEventListener('click',e=>{const b=e.target.closest('.infob[data-info]');if(!b)return;const k=b.dataset.info;infoOpen[k]=!infoOpen[k];const p=document.getElementById(b.getAttribute('aria-controls'));if(p)p.hidden=!infoOpen[k];b.setAttribute('aria-expanded',!!infoOpen[k]);b.setAttribute('aria-label','Uitleg '+(infoOpen[k]?'verbergen':'tonen'))});
const PEN='<svg viewBox="0 0 24 24" width="20" height="20"><path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/></svg>';
function openEd(type,id,back){edK={type,id,back};setEdId=type==='set'?id:null;$('fsEd').hidden=false;document.body.classList.add('modal-open','wo-open');renderEd();$('fsEd').querySelector('.fs-body').scrollTop=0;$('fsClose').focus()}
function edObj(){if(!edK)return null;const{type,id}=edK;return type==='set'?setById(id):type==='ex'?LB(id):type==='act'?actById(id):type==='tpl'?tplById(id):type==='club'?CAL.clubBy(id):null}
function edArr(t){return t==='set'?S.sets:t==='ex'?S.lib:t==='act'?S.acts:t==='club'?S.clubs:S.tpls}
function cancelNew(){const o=edObj();if(o&&o._new){const A=edArr(edK.type),i=A.indexOf(o);if(i>=0)A.splice(i,1);if(edK.type==='ex')S.sets.forEach(st=>st.ex=st.ex.filter(x=>x!==o.id));if(edK.type==='tpl'){S.days=S.tpls[0].days;S.tplSel=null}if(edK.type==='club'){[S.gym,...S.acts].forEach(a=>{if(a.club===o.id)delete a.club})}save()}closeEd()}
function closeEd(nb){if($('fsEd').hidden)return;{const o=edObj();if(o&&o._new){delete o._new;save()}}const t=edK?.type,bk=edK?.back,wasC=t==='club';edK=null;setEdId=null;$('fsEd').hidden=true;$('fsBody').innerHTML='';document.body.classList.remove('modal-open','wo-open');
  if(t==='set')renderSetsAdmin();if(t==='ex')renderLibAdmin();if(t==='act')renderActsAdmin();if(t==='tpl')renderWeekAdmin();if(t==='gym'||t==='club')renderActsAdmin();if(bk&&!nb)openEd(bk.type,bk.id,bk.back);else if(wasC)askConf()}
function focusName(){const i=$('fsBody').querySelector('input[type=text]');if(i){i.focus();i.select()}}
function renderEd(){if(!edK)return;{const o=edObj();$('fsCancel').hidden=!(o&&o._new);$('fsClose').lastChild.textContent='Klaar'}if(edK.type==='tpl')renderTplEd();if(edK.type==='set')renderSetEd();if(edK.type==='ex')renderExEd();if(edK.type==='act')renderActEd();if(edK.type==='gym')renderGymEd();if(edK.type==='club'){const c=CAL.clubBy(edK.id);if(!c){closeEd();return}const B=$('fsEd').querySelector('.fs-body'),sc=B.scrollTop;$('fsTitle').textContent=c.n;$('fsBody').innerHTML=CAL.clubEd(c);B.scrollTop=sc}}
const closeSetEd=closeEd;
const psLine=(P,at)=>`<p class="psl"><span><b>Per set</b> ${esc(psTxt(P))}</span><button type="button" class="linkb" data-psx ${at}>Alle sets gelijk</button></p>`;
$('fsBody').addEventListener('click',e=>{const b=e.target.closest('[data-psx]');if(!b)return;const id=+b.dataset.l;if(b.dataset.set){const st=setById(b.dataset.set),o=st?.ov?.[id];if(o){delete o.ps;if(!Object.keys(o).length)delete st.ov[id]}}else delete LB(id).ps;save();renderEd()});
function renderSetEd(){if(!setEdId)return;const sc=$('fsEd').querySelector('.fs-body').scrollTop;
  const st=setById(setEdId);if(!st){if(setEdId)closeSetEd();return}
  {const used=allTplDays().some(({L})=>L.some(it=>it.type==='gym:'+st.id)),ex=st.ex.filter(LB),ov=st.ov||{},rest=S.lib.filter(m=>!st.ex.includes(m.id));$('fsTitle').textContent=st.name;const pm=new Set(),sm=new Set();ex.forEach(e=>{const m=LB(e);(m.pm||[]).forEach(k=>pm.add(k));(m.sm||[]).forEach(k=>sm.add(k))});pm.forEach(k=>sm.delete(k));
  $('fsBody').innerHTML=`${window.MF&&pm.size?`<div class="sefig">${MF.svg([...pm],[...sm],{crop:false,labels:true,gap:16})}<div class="mleg"><span><i class="pr"></i>${esc(MF.names([...pm]).join(', '))}</span>${sm.size?`<span><i class="se"></i>${esc(MF.names([...sm]).join(', '))}</span>`:''}</div></div>`:''}<div class="card">
    <div class="addrow" style="margin:0 0 8px"><input type="text" id="set-${esc(st.id)}-name" data-set="${esc(st.id)}" value="${esc(st.name)}" aria-label="Naam van de set" style="flex:1;font-weight:700"></div>
    ${used?`<p class="note" style="margin:0 0 6px">Gebruikt in je weekindeling.</p>`:''}
    <div class="titlerow sm"><b class="seh">Oefeningen</b><button type="button" class="infob" data-info="setov" aria-expanded="${!!infoOpen.setov}" aria-controls="setovTxt" aria-label="Uitleg ${infoOpen.setov?'verbergen':'tonen'}" title="Uitleg">${INFO_ICON}</button></div>
    <p class="note infotxt" id="setovTxt" ${infoOpen.setov?'':'hidden'} style="margin:0 0 6px">Sets, herhalingen en kg hier invullen als ze in deze set anders zijn dan op de pagina Oefeningen; leeg laten = standaard.</p>
    ${ex.map((id,j)=>{const m=LB(id),o=ov[id]||{};return `<div class="it sr" data-set="${esc(st.id)}" data-j="${j}"><button type="button" class="dh" aria-label="${esc(m.n)} verslepen" title="Verslepen">${DRAG_ICON}</button><b>${esc(m.n)}</b>
      <label class="m">Sets<input type="number" min="1" step="1" id="ov-${esc(st.id)}-${id}-sets" data-set="${esc(st.id)}" data-l="${id}" data-o="sets" value="${esc(o.sets)}" placeholder="${esc(m.sets)}"></label>
      <label class="m">Herh.<input type="text" id="ov-${esc(st.id)}-${id}-reps" data-set="${esc(st.id)}" data-l="${id}" data-o="reps" value="${esc(o.reps)}" placeholder="${o.ps?'–':esc(m.reps)}" ${o.ps?'disabled':''}></label>
      <label class="m">Kg<input type="number" min="0" step="0.5" inputmode="decimal" id="ov-${esc(st.id)}-${id}-kg" data-set="${esc(st.id)}" data-l="${id}" data-o="kg" value="${o.ps?'':esc(o.kg)}" placeholder="${o.ps?'–':esc(m.kg)||'10'}" ${o.ps?'disabled':''}></label>
      <span class="acts"><button type="button" class="ib del" data-a="srm" data-set="${esc(st.id)}" data-l="${id}" aria-label="${esc(m.n)} uit set halen">×</button></span>${o.ps?psLine(psFill(o.ps,+(o.sets||m.sets)||3),`data-set="${esc(st.id)}" data-l="${id}"`):''}</div>`}).join('')||'<p class="note" style="margin:0">Nog geen oefeningen.</p>'}
    <div class="seadd">${rest.length?`<div class="addrow"><select id="setadd-${esc(st.id)}" aria-label="Oefening toevoegen aan ${esc(st.name)}">${rest.map(m=>`<option value="${m.id}">${esc(m.n)}</option>`).join('')}</select><button type="button" class="ib pri" data-a="sadd" data-set="${esc(st.id)}">Toevoegen</button></div>`:''}</div><button type="button" class="musbtn" data-a="sbld" data-set="${esc(st.id)}"><span class="music" aria-hidden="true">${window.MF?MF.svg(['borst','quadriceps'],['schouders','buik'],{crop:false,gap:4}):''}</span><span class="musx"><b>Kies op spier</b><small>Duid spieren aan en krijg voorstellen van oefeningen</small></span><span class="musar" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button>
    <p class="note" style="margin:6px 0 0">${ex.length} oefeningen, in deze volgorde in je training</p></div>
    <div class="card">${st._new?'<button type="button" class="ib" data-a="cancelnew">Annuleren</button>':`<button type="button" class="ib del" data-a="sdel" data-set="${esc(st.id)}">Set verwijderen</button>`}</div>`}
  $('fsEd').querySelector('.fs-body').scrollTop=sc
}
const THEMES=[['ocean','Oceaan'],['forest','Bos'],['berry','Framboos']],MODES=[['light','Licht'],['dark','Donker'],['auto','Automatisch']];
// S.theme = kleur, S.mode = licht, donker of automatisch (volgt je toestel)
function fixTheme(){if(!MODES.some(m=>m[0]===S.mode))S.mode={light:'light',dark:'dark',night:'dark',black:'dark',ocean:'light',forest:'light',berry:'light'}[S.theme]||'auto';if(!THEMES.some(t=>t[0]===S.theme))S.theme='ocean'}
function applyTheme(){useSex();fixTheme();const r=document.documentElement.dataset;r.theme=S.theme;r.scheme=S.mode;
  (window.requestAnimationFrame||setTimeout)(()=>{const c=getComputedStyle(document.querySelector('header.top')).backgroundColor;document.querySelector('meta[name=theme-color]')?.setAttribute('content',c)})}
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',()=>{if(S.mode==='auto')applyTheme()});
// voorbeeldje per thema: in automatisch de helft licht en de helft donker
function renderThemes(){const P=S.mode==='auto'?['light','dark']:[S.mode];
  $('themes').innerHTML=THEMES.map(([id,n])=>`<button type="button" class="th thc" role="radio" aria-checked="${id===S.theme}" data-th="${id}"><span class="thp" data-theme="${id}" aria-hidden="true">${P.map(m=>`<span style="color-scheme:${m}"><i></i><em></em><u></u></span>`).join('')}</span><b>${n}</b></button>`).join('');
  $('modes').innerHTML=MODES.map(([id,n])=>`<button type="button" data-md="${id}" aria-pressed="${id===S.mode}">${n}</button>`).join('');$('modeHint').hidden=S.mode!=='auto'}
// Man of vrouw: bepaalt de spierfiguur. Niets gekozen = man
const useSex=()=>{if(window.MF)MF.sex=S.sex==='f'?'f':'m'};
function renderSex(){const c=$('sexPick');if(!c||!window.MF)return;c.innerHTML=[['m','Man'],['f','Vrouw']].map(([k,n])=>{MF.sex=k;return `<button type="button" class="th sx" role="radio" aria-checked="${S.sex===k}" data-sex="${k}"><span aria-hidden="true">${MF.svg(['borst','schouders','quadriceps'],['buik','biceps'],{crop:false})}</span><b>${n}</b></button>`}).join('');useSex()}
$('sexPick').addEventListener('click',e=>{const b=e.target.closest('[data-sex]');if(!b)return;if(S.sex===b.dataset.sex)delete S.sex;else S.sex=b.dataset.sex;save();useSex();render();$('sexPick').querySelector(`[data-sex="${b.dataset.sex}"]`)?.focus()});
function renderSettings(){
  window.TS.onSettings?.();
  renderThemes();
  renderSex();
  $('start').value=S.start;$('showTips').checked=!!S.showTips;$('showAg').checked=!S.hideAg;
  $('rwEvery').value=rwN();
  const opt=sel=>S.tpls.map(t=>`<option value="${esc(t.id)}" ${t===sel?'selected':''}>${esc(t.name)}</option>`).join('');
  $('tplNormal').innerHTML=opt(tplNormal());
  $('tplRecov').innerHTML=(tplRecov()?'':'<option value="" selected>Geen herstelindeling</option>')+opt(tplRecov());
  const nw=S.weeks.length,L=lastRw(nw),nx=nextRwWeek();
  $('rwInfo').textContent=!rwN()?'Er worden geen herstelweken voorgesteld.':!tplRecov()?'Kies of maak een indeling voor de herstelweek.':
    (L<0?'Je hebt nog geen herstelweek gehad. ':'Laatste herstelweek: week '+(L+1)+' ('+wkRange(L)+'). ')+'Volgende voorgestelde herstelweek: week '+(nx+1)+' ('+wkRange(nx)+').';
}
const pages=['vandaag','weken','kalender','statistieken','weekindeling','activiteiten','oefeningen','sets','instellingen'];
const PAGE_NAMES={vandaag:'',weken:'Weken',kalender:'Kalender',statistieken:'Statistieken',weekindeling:'Weekindelingen',activiteiten:'Activiteiten',oefeningen:'Oefeningen',sets:'Sets',instellingen:'Instellingen'};
function page(){const h=location.hash.slice(1);if(h==='schema')return 'weken';return pages.includes(h)?h:'vandaag'}
function render(){
  const pg=page();
  document.querySelectorAll('[data-page]').forEach(x=>x.classList.toggle('on',x.dataset.page===pg));
  document.querySelectorAll('#menu a').forEach(a=>{if(a.dataset.p===pg)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  $('topPage').textContent=PAGE_NAMES[pg]||'';
  if(pg==='vandaag')renderToday();
  if(pg==='weken')renderSchema();
  if(pg==='statistieken')window.STATS?.render();
  if(pg==='kalender')CAL.render();
  tickRun();
  if(pg==='weekindeling')renderWeekAdmin();
  if(pg==='oefeningen')renderLibAdmin();
  if(pg==='sets')renderSetsAdmin();
  if(pg==='instellingen')renderSettings();
  if(pg==='activiteiten')renderActsAdmin();
  
}
addEventListener('hashchange',()=>{openAdd=null;confirmDel=null;render();if(page()==='weken'&&pickOpen)renderPick();scrollTo(0,0)});

// ---------- Schema-acties ----------
const onDays=(t,f)=>[$('days'),$('today')].forEach(el=>el.addEventListener(t,f));
const ctx=el=>{const a=el.closest('.day');return a?[+a.dataset.w,+a.dataset.i]:[curW(),0]};
const findT=(w,i,tid)=>tasksFor(w,i).find(t=>t.tid===tid);
$('weeks').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.id==='addWeek'){pickOpen=true;pickAt=null;renderPick();return}else S.week=+b.dataset.w;pickOpen=false;renderPick();
  openAdd=null;rwArm=false;delArm=false;save();render();const a=document.querySelector('#weeks [aria-pressed=true]');if(a&&a.scrollIntoView)a.scrollIntoView({inline:'nearest',block:'nearest'})});
onDays('change',e=>{if(e.target.type!=='checkbox')return;
  const [w,i]=ctx(e.target), el=e.target.closest('.task'),gt=el.classList.contains('gym')?findT(w,i,el.dataset.tid):null,was=gt?isDone(gt,w):false;
  if(e.target.checked)S.checks[e.target.id]=1;else delete S.checks[e.target.id];snap();
  if(!gt&&e.target.checked){const t=findT(w,i,el.dataset.tid);if(t?.act){S.nm.a[t.act]=[t.t,actIc(actById(t.act))];if(logMode(actById(t.act))!=='none')setTimeout(()=>openLog(w,i,t.tid,true),220)}}
  if(gt&&!was&&isDone(gt,w))setTimeout(()=>openRate(w,i,gt.tid),250);
  if(page()==='vandaag'||(isHidden(w,i)&&!S.showHidden)){render();return}
  if(el.classList.contains('gym')){const [a,b]=gymCount(findT(w,i,el.dataset.tid),w);el.querySelector('.cnt').textContent=`${a}/${b} sets`;el.classList.toggle('done',b>0&&a===b)}
  else el.classList.toggle('done',e.target.checked);
  const [c,n]=weekStats(w), p=n?Math.round(c/n*100):0;
  $('bar').style.width=p+'%';$('pct').textContent=p+'%';
  const b=document.querySelector(`#weeks [data-w="${w}"] small`); if(b)b.textContent=`${c}/${n}`;
});
const setKg=(s,e,v)=>{S.kg[s]=S.kg[s]||{};if(v==='')delete S.kg[s][e];else S.kg[s][e]=v;snap()};
onDays('input',e=>{const t=e.target;if(!t.classList.contains('kgin'))return;setKg(t.dataset.s,+t.dataset.e,t.value)});
onDays('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.classList.contains('prev')){if(b.disabled)return;const [w,i]=ctx(b),t=findT(w,i,b.closest('.task').dataset.tid),s=b.dataset.s,ex=+b.dataset.e,v=prevKg(s,ex,t),inp=$(`kg-${s}-${ex}`);if(inp){inp.value=v;setKg(s,ex,String(v))}return}
  if(b.classList.contains('skip')){const k=b.dataset.k;if(S.skip[k])delete S.skip[k];else S.skip[k]=1;save();render();return}
  if(b.classList.contains('wostart')&&!b.dataset.actdo){const [w,i]=ctx(b);demoGuard(()=>openWo(w,i,b.dataset.tid));return}
  if(b.classList.contains('gtog')){const k=b.dataset.key,op=!openG.has(k);if(op)openG.add(k);else openG.delete(k);b.setAttribute('aria-expanded',op);b.closest('.task').querySelector('.gymex').hidden=!op;return}
  if(b.classList.contains('tiptog')){S.showTips=!S.showTips;save();render();return}
  if(b.classList.contains('dayall')){const [w,i]=ctx(b),on=!dayAllDone(w,i),g=dayTasks(w,i).find(t=>t.g&&!isDone(t,w));setDayAll(w,i,on);cleanRates();save();render();if(on&&g)setTimeout(()=>openRate(w,i,g.tid),250);return}
  if(b.closest('.rate')){const s=b.dataset.s,ex=+b.dataset.e,v=b.dataset.v;S.rate[s]=S.rate[s]||{};
    if(S.rate[s][ex]===v)delete S.rate[s][ex];else S.rate[s][ex]=v;snap();
    b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',S.rate[s][ex]===x.dataset.v));return}
  if(b.classList.contains('addbtn')){openTa(b.dataset.k);return}
  if(b.dataset.type){const k=b.dataset.k;(S.extra[k]=S.extra[k]||[]).push({n:S.nx++,type:b.dataset.type});openAdd=null;save();render();return}
  if(b.classList.contains('rmpl')){const [w,i]=ctx(b),k=`w${w}d${i}`,id=b.dataset.act;(S.skipPlan[k]=S.skipPlan[k]||[]).push(id);(S.rmTasks[k]=S.rmTasks[k]||[]).push({kind:'pl',id});save();render();return}
  if(b.classList.contains('rmplan')){const [w,i]=ctx(b),u=+b.dataset.u,L=S.weeks[w].days[i],idx=L.findIndex(x=>x.u===u);if(idx<0)return;
    (S.rmTasks[`w${w}d${i}`]=S.rmTasks[`w${w}d${i}`]||[]).push({kind:'plan',idx,it:L[idx]});L.splice(idx,1);save();render();return}
  if(b.classList.contains('rmtask')){const k=b.dataset.dk,n=+b.dataset.n,L=S.extra[k]||[],idx=L.findIndex(x=>x.n===n);if(idx<0)return;
    (S.rmTasks[k]=S.rmTasks[k]||[]).push({kind:'extra',idx,it:L[idx]});L.splice(idx,1);save();render();return}
  if(b.dataset.log){const [w,i]=ctx(b);openLog(w,i,b.dataset.log);return}
  if(b.classList.contains('restask')){const [w,i]=ctx(b);openDayTrash(w,i);return}
  if(b.classList.contains('rmex')){e.preventDefault();const k=b.dataset.key,ex=+b.dataset.e;(S.rm[k]=S.rm[k]||[]).push(ex);save();render();return}
  if(b.classList.contains('addex')){const [w,i]=ctx(b);openExModal(w,i,b.closest('.task').dataset.tid);return}
  if(b.classList.contains('restore')){delete S.rm[b.dataset.key];save();render();return}
});
$('wkmList').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='wkOffNote'){pickSel='__off';$('wkmOk').click()}});
$('wkmList').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;pickSel=b.dataset.t;$('wkmOk').click()});
function closePick(){pickOpen=false;pickAt=null;renderPick()}
$('wkmCancel').addEventListener('click',closePick);$('wkmClose').addEventListener('click',closePick);
$('wkModal').addEventListener('click',e=>{if(e.target===$('wkModal'))closePick()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('wkModal').hidden)closePick()});
$('wkmOk').addEventListener('click',()=>{const at=pickAt??S.weeks.length;if(pickSel==='__off'){const nt=($('wkOffNote')?.value||'').trim();S.weeks[at]={days:[[],[],[],[],[],[],[]],rw:true,off:1};if(nt)S.weeks[at].note=nt}else{const t=tplById(pickSel);if(!t)return;S.weeks[at]={days:tplDays(t),rw:!!t.rw,tpl:t.id};S.dropc=$('wkmDropC').checked?1:0;if(S.dropc&&!$('wkmDrop').hidden)dropConf(conflicts(at))}
  {}S.week=at;openAdd=null;rwArm=false;save();
  closePick();render();const a=document.querySelector('#weeks [aria-pressed=true]');if(a&&a.scrollIntoView)a.scrollIntoView({inline:'nearest',block:'nearest'})});
onDays('click',e=>{if(e.target.id!=='makeWeek')return;pickAt=curW();pickOpen=true;renderPick()});
$('delWeek').addEventListener('click',()=>{const w=curW();if(w<0||!S.weeks[w]||weekUsed(w))return;
  if(!delArm){askConfirm({title:'Week verwijderen?',body:`<p>Week ${w+1} (${esc(wkRange(w))}) wordt volledig verwijderd, met alle trainingen die je erin zette.</p><p>Dit kan alleen omdat je nog niets in deze week hebt gedaan. Je kunt de week later opnieuw aanmaken met een weekindeling.</p>`,ok:'Week verwijderen',danger:true},()=>{delArm=true;$('delWeek').click()});return}
  delArm=false;const p=`w${w}d`;for(const o of [S.extra,S.rm,S.skip,S.rmTasks,S.addEx,S.xs,S.ps,S.tmo,S.skipPlan,S.log,S.cfok])Object.keys(o).forEach(k=>{if(k.startsWith(p))delete o[k]});
  S.weeks[w]=null;while(S.weeks.length&&!S.weeks[S.weeks.length-1])S.weeks.pop();
  S.week=S.weeks.length?Math.min(w,S.weeks.length-1):null;openAdd=null;save();render()});
$('resetWeek').addEventListener('click',()=>{const w=curW();if(w<0||!S.weeks[w]||weekUsed(w))return;
  if(!rwArm){const T=tplById(S.weeks[w].tpl)||S.tpls[0];askConfirm({title:'Week opnieuw opbouwen?',body:`<p>Week ${w+1} (${esc(wkRange(w))}) wordt teruggezet naar je weekindeling <b>${esc(T.name)}</b>, met de sets zoals ze nu zijn.</p><p>Trainingen en oefeningen die je in deze week zelf toevoegde of weghaalde, vervallen. Handig als je je weekindeling of sets hebt aangepast.</p>`,ok:'Opnieuw opbouwen'},()=>{rwArm=true;$('resetWeek').click()});return}
  rwArm=false;const p=`w${w}d`,T=tplById(S.weeks[w].tpl)||S.tpls[0];S.weeks[w].days=tplDays(T);S.weeks[w].rw=!!T.rw;S.weeks[w].tpl=T.id;
  for(const o of [S.extra,S.rm,S.rmTasks,S.addEx,S.xs,S.ps,S.tmo,S.skipPlan,S.log,S.cfok])Object.keys(o).forEach(k=>{if(k.startsWith(p))delete o[k]});
  openAdd=null;save();render()});
document.addEventListener('change',e=>{if(e.target.id!=='offNote')return;const w=curW();if(w<0||!S.weeks[w])return;const v=e.target.value.trim();if(v)S.weeks[w].note=v;else delete S.weeks[w].note;save();render()});
$('rwChk').addEventListener('change',e=>{const w=curW();if(w<0)return;S.weeks[w].rw=e.target.checked;save();render()});
$('toggleHidden').addEventListener('click',()=>{S.showHidden=!S.showHidden;save();render()});
$('start').addEventListener('change',e=>{if(e.target.value){S.start=e.target.value;S.week=null;save();render()}});
onDays('keydown',e=>{if(e.key==='Enter'&&e.target.classList.contains('kgin'))e.target.blur()});

// ---------- Beheer-acties ----------
$('themes').addEventListener('click',e=>{const b=e.target.closest('[data-th]');if(!b)return;S.theme=b.dataset.th;save();applyTheme();renderThemes();$('themes').querySelector(`[data-th="${S.theme}"]`)?.focus()});
$('modes').addEventListener('click',e=>{const b=e.target.closest('[data-md]');if(!b)return;S.mode=b.dataset.md;save();applyTheme();renderThemes();$('modes').querySelector(`[data-md="${S.mode}"]`)?.focus()});
$('showAg').addEventListener('change',e=>{if(e.target.checked)delete S.hideAg;else S.hideAg=1;save()});
$('showTips').addEventListener('change',e=>{S.showTips=e.target.checked;save()});
$('rwEvery').addEventListener('change',e=>{let v=parseInt(e.target.value);if(isNaN(v)||v<0)v=0;if(v>12)v=12;S.rwEvery=v;save();renderSettings()});
$('tplNormal').addEventListener('change',e=>{S.tplNormal=e.target.value;save();renderSettings()});
$('tplRecov').addEventListener('change',e=>{S.tplRecov=e.target.value;const t=tplById(e.target.value);if(t)t.rw=true;save();renderSettings()});
$('tplList').addEventListener('click',e=>{const b=e.target.closest('[data-a=tedit]');if(b)openEd('tpl',b.dataset.t)});
$('newTplBtn').addEventListener('click',()=>{const n={id:'t'+Date.now().toString(36),name:'Nieuwe indeling',rw:false,rest:[],days:[[],[],[],[],[],[],[]]};n._new=1;S.tpls.push(n);save();renderWeekAdmin();openEd('tpl',n.id);focusName()});
$('fsBody').addEventListener('change',e=>{if(edK?.type!=='tpl')return;const T=tplById(edK.id);if(!T)return;
  if(e.target.id==='tplName'){const v=e.target.value.trim();if(v)T.name=v;else e.target.value=T.name;$('fsTitle').textContent=T.name;save();renderWeekAdmin()}
  if(e.target.id==='tplRw'){T.rw=e.target.checked;save();renderWeekAdmin()}});
$('tplTrash').addEventListener('click',e=>{const b=e.target.closest('button[data-a=trest]');if(!b)return;const t=S.trashTpls.find(x=>x.id===b.dataset.t);if(!t)return;
  const n=clone(t);delete n.idx;delete n.at;S.tpls.splice(Math.min(t.idx??S.tpls.length,S.tpls.length),0,n);S.trashTpls=S.trashTpls.filter(x=>x!==t);S.days=S.tpls[0].days;S.tplSel=n.id;save();renderWeekAdmin()});
$('fsBody').addEventListener('click',e=>{if(edK?.type!=='tpl')return;const b=e.target.closest('button[data-a]');if(!b)return;const T=tplById(edK.id);if(!T)return;
  if(b.dataset.a==='tdup'){const n={id:'t'+Date.now().toString(36),name:T.name+' (kopie)',rw:!!T.rw,rest:clone(T.rest||[]),days:clone(T.days).map(L=>L.map(it=>Object.assign(it,{u:S.nu++,legacy:undefined})))};n._new=1;S.tpls.push(n);save();renderWeekAdmin();openEd('tpl',n.id);focusName();return}
  if(b.dataset.a==='tdel'){if(S.tpls.length<2)return;const idx=S.tpls.indexOf(T);S.trashTpls.unshift(Object.assign(clone(T),{idx,at:dm(new Date())}));S.tpls.splice(idx,1);S.days=S.tpls[0].days;S.tplSel=null;save();closeEd();renderWeekAdmin();return}
  const i=+b.dataset.d,j=+b.dataset.j,L=T.days[i];if(!L)return;
  if(b.dataset.a==='up')mv(L,j,-1);
  if(b.dataset.a==='down')mv(L,j,1);
  if(b.dataset.a==='del')L.splice(j,1);
  if(b.dataset.a==='rest'){T.rest=T.rest||[];T.rest[i]=!T.rest[i]}
  if(b.dataset.a==='opt'){if(L[j].o)delete L[j].o;else L[j].o=1}
  if(b.dataset.a==='add'){const v=$('addType'+i).value;L.push({u:S.nu++,type:v})}
  save();renderWeekAdmin()});
$('fsBody').addEventListener('change',e=>{if(edK?.type!=='ex')return;const t=e.target;if(!t.dataset.f)return;const m=LB(+t.dataset.l);if(!m)return;
  let v=t.value;if(t.dataset.f==='sets')v=Math.max(1,parseInt(v)||1);if(t.dataset.f==='n'&&!v.trim()){t.value=m.n;return}
  m[t.dataset.f]=v;if(t.dataset.f==='n')$('fsTitle').textContent=v;if(t.dataset.f==='n'&&window.MF&&!(m.pm||[]).length&&!(m.sm||[]).length){const g=MF.guess(v);m.pm=g.pm;m.sm=g.sm;snap();renderLibAdmin();return}snap()});
$('fsBody').addEventListener('click',e=>{if(edK?.type!=='ex')return;const b=e.target.closest('button[data-a]');if(!b)return;
  if(b.dataset.a==='lup')mv(S.lib,+b.dataset.j,-1);
  if(b.dataset.a==='ldown')mv(S.lib,+b.dataset.j,1);
  if(b.dataset.a==='ldel'){const id=+b.dataset.l,idx=S.lib.findIndex(x=>x.id===id);if(idx<0)return;
    const was=S.sets.flatMap(st=>{const pos=st.ex.indexOf(id);return pos>=0?[{set:st.id,pos}]:[]});
    S.trash.unshift(Object.assign(clone(S.lib[idx]),{idx,was,at:dm(new Date())}));S.lib.splice(idx,1);S.sets.forEach(st=>st.ex=st.ex.filter(x=>x!==id));save();closeEd();renderLibAdmin();return}
  save();renderLibAdmin()});
$('libTrash').addEventListener('click',e=>{const b=e.target.closest('button[data-a=lrest]');if(!b)return;const it=S.trash.find(x=>x.id===+b.dataset.l);if(it)restoreEx(it);save();renderLibAdmin()});
$('newExBtn').addEventListener('click',()=>{S.lib.push({id:S.nl++,n:'Nieuwe oefening',sets:3,reps:'12',mg:'',kg:'',step:5,pm:[],sm:[],_new:1});save();renderLibAdmin();
  openEd('ex',S.lib[S.lib.length-1].id);focusName()});
$('fsBody').addEventListener('change',e=>{if(edK?.type!=='set')return;const t=e.target,st=setById(t.dataset.set);if(!st)return;
  if(t.dataset.o){const id=+t.dataset.l;st.ov=st.ov||{};const o=st.ov[id]=st.ov[id]||{};if(t.value==='')delete o[t.dataset.o];else o[t.dataset.o]=t.dataset.o==='sets'?Math.max(1,parseInt(t.value)||1):t.value;if(!Object.keys(o).length)delete st.ov[id];snap();return}
  if(t.id===`set-${st.id}-name`){const v=t.value.trim();if(v)st.name=v;else t.value=st.name;save();$('fsTitle').textContent=st.name}});
$('admSets').addEventListener('click',e=>{const b=e.target.closest('[data-a=sedit]');if(b)openEd('set',b.dataset.set)});
$('admLib').addEventListener('click',e=>{const b=e.target.closest('[data-a=ledit]');if(b)openEd('ex',+b.dataset.l)});
$('admActs').addEventListener('click',e=>{const b=e.target.closest('[data-a=aedit]');if(b)openEd('act',b.dataset.act)});
$('fsClose').addEventListener('click',()=>closeEd());
$('fsCancel').addEventListener('click',()=>cancelNew());
document.getElementById('fsBody').addEventListener('click',e=>{if(e.target.closest('[data-a=cancelnew]')){e.stopImmediatePropagation();cancelNew()}},true);
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('fsEd').hidden&&$('bldModal').hidden&&$('musModal').hidden&&$('cfModal').hidden){const o=edObj();if(o&&o._new)cancelNew();else closeEd()}});
$('fsBody').addEventListener('click',e=>{if(edK?.type!=='set')return;const b=e.target.closest('button[data-a]');if(!b)return;const id=b.dataset.set,st=setById(id);if(!st)return;const a=b.dataset.a;
  if(a==='sbld'){openBld('setadd',{set:id});return}
  if(a==='sdel'){const idx=S.sets.indexOf(st),days=[];
    allTplDays().forEach(({t,L,d})=>{for(let j=L.length-1;j>=0;j--)if(L[j].type==='gym:'+id){days.push({tp:t.id,d,j,it:L[j]});L.splice(j,1)}});
    S.trashSets.unshift(Object.assign(clone(st),{idx,days:days.reverse(),at:dm(new Date())}));S.sets.splice(idx,1);save();closeSetEd();renderSetsAdmin();return}
  st.ex=st.ex.filter(LB);
  if(a==='sup')mv(st.ex,+b.dataset.j,-1);
  if(a==='sdown')mv(st.ex,+b.dataset.j,1);
  if(a==='srm')st.ex=st.ex.filter(x=>x!==+b.dataset.l);
  if(a==='sadd'){const v=+$('setadd-'+id).value;if(!st.ex.includes(v))st.ex.push(v)}
  save();renderSetsAdmin()});
$('setTrash').addEventListener('click',e=>{const b=e.target.closest('button[data-a=srest]');if(!b)return;const t=S.trashSets.find(x=>x.id===b.dataset.set);if(!t)return;
  const st=clone(t);delete st.idx;delete st.days;delete st.at;S.sets.splice(Math.min(t.idx??S.sets.length,S.sets.length),0,st);
  (t.days||[]).forEach(x=>{const L=(tplById(x.tp)||S.tpls[0]).days[x.d];if(!L.some(y=>y.u===x.it.u))L.splice(Math.min(x.j,L.length),0,x.it)});
  S.trashSets=S.trashSets.filter(x=>x!==t);save();renderSetsAdmin()});
enableDrag($('fsBody'),'.wi',r=>r.dataset.d,(row,from,to)=>{const T=edK?.type==='tpl'&&tplById(edK.id);if(!T)return;moveTo(T.days[+row.dataset.d],from,to);save();renderWeekAdmin()});
enableDrag($('admLib'),'.exc',()=>1,(row,from,to)=>{moveTo(S.lib,from,to);save();renderLibAdmin()});
enableDrag($('admActs'),'.actc',()=>1,(row,from,to)=>{moveTo(S.acts,from,to);save();renderActsAdmin()});
enableDrag($('admSets'),'.setc',()=>1,(row,from,to)=>{moveTo(S.sets,from,to);save();renderSetsAdmin()});
enableDrag($('fsBody'),'.sr',r=>r.dataset.set,(row,from,to)=>{const st=setById(row.dataset.set);if(!st)return;st.ex=st.ex.filter(LB);moveTo(st.ex,from,to);save();renderSetsAdmin()});
$('newSetBtn').addEventListener('click',()=>{const n='Nieuwe set';
  const sid2='s'+Date.now().toString(36);S.sets.push({id:sid2,name:n,ex:[],_new:1});save();renderSetsAdmin();openEd('set',sid2);focusName()});
let rc=0;$('resetCfg').addEventListener('click',e=>{if(!rc){askConfirm({title:'Standaard herstellen?',body:'<p>Je oefeningen, sets en activiteiten worden teruggezet naar de standaardlijst. Wat je zelf toevoegde of aanpaste, gaat verloren.</p><p>Je weekindelingen, weken, vinkjes en gewichten blijven bewaard.</p>',ok:'Standaard herstellen',danger:true},()=>{rc=1;e.target.click()});return}
  rc=0;S.lib=clone(DEF_LIB);S.sets=clone(DEF_SETS);S.acts=clone(DEF_ACTS);S.tplSel=null;save();e.target.textContent='Hersteld';setTimeout(()=>e.target.textContent='Standaard herstellen',1500);renderSetsAdmin()});


// ---------- Activiteiten ----------
const actOpen=new Set(),DS=['Ma','Di','Wo','Do','Vr','Za','Zo'];
function planEditor(a){const P=a.plan,id=esc(a.id),days=Object.keys(P.slots||{}).map(Number).sort();
  const z=S.z||0,nW=Math.max(+P.weeks||12,S.weeks.length-z),u=P.unit||'km';
  let h=`<div class="plan">
    <div class="prow"><label class="m">Eenheid<select data-act="${id}" data-p="unit"><option value="km" ${u==='km'?'selected':''}>km</option><option value="min" ${u==='min'?'selected':''}>minuten</option></select></label>
      <label class="m">Herstelweek<span class="iu"><input type="number" min="0" max="100" step="5" data-act="${id}" data-p="rw" value="${esc(P.rw??70)}"><em>%</em></span></label>
      <label class="m">Aantal weken<input type="number" min="1" max="52" step="1" data-act="${id}" data-p="weeks" value="${esc(P.weeks||12)}"></label></div>
    <div class="pdays" role="group" aria-label="Dagen">${DS.map((d,i)=>`<button type="button" class="pday" data-a="pday" data-act="${id}" data-i="${i}" aria-pressed="${!!P.slots?.[i]}">${d}</button>`).join('')}</div>`;
  if(!days.length)return h+`<p class="note" style="margin:8px 0 0">Kies op welke dagen je deze activiteit doet.</p></div>`;
  h+=days.map(i=>{const sl=P.slots[i];return `<div class="prow slot"><b>${DAYS[i]}</b>
      <label class="m">Start<span class="iu"><input type="number" min="0" step="0.5" inputmode="decimal" data-act="${id}" data-slot="${i}" data-k="start" value="${esc(sl.start)}"><em>${u}</em></span></label>
      <label class="m">Per week +<span class="iu"><input type="number" step="0.5" inputmode="decimal" data-act="${id}" data-slot="${i}" data-k="step" value="${esc(sl.step)}"><em>${u}</em></span></label>
      <label class="m">Maximum<span class="iu"><input type="number" min="0" step="0.5" inputmode="decimal" data-act="${id}" data-slot="${i}" data-k="max" value="${esc(sl.max)}" placeholder="–"><em>${u}</em></span></label></div>`}).join('');
  h+=`<p class="note" style="margin:10px 0 4px">Per week: grijze getallen komen uit de formule. Vul een vak in om die week zelf te bepalen; maak het leeg om terug de formule te volgen.</p>
    <div class="scroll"><table class="ptab"><thead><tr><th>Week</th>${days.map(i=>`<th>${DS[i]}</th>`).join('')}<th></th></tr></thead><tbody>`;
  for(let w=0;w<nW;w++){const rw=planRw(w+z),nt=P.notes?.[w],op=actOpen.has(a.id+':n'+w);
    h+=`<tr class="${rw?'rw':''}"><td><b>${w+1}</b> <small>${dm(dayDate(w+z,0))}${rw?' · herstel':''}</small></td>${days.map(i=>{const o=P.ov?.[w+'-'+i],has=o!==undefined&&o!=='';
      const calc=planVal(a,w+z,i,true);
      return `<td><input type="number" min="0" step="0.5" inputmode="decimal" class="${has?'ov':''}" data-act="${id}" data-ov="${w}-${i}" value="${has?esc(o):''}" placeholder="${calc??''}" aria-label="Week ${w+1} ${DAYS[i]}"></td>`}).join('')}
      <td><button type="button" class="ib pnb${nt?' on':''}" data-a="pnote" data-act="${id}" data-w="${w}" aria-label="Notitie week ${w+1}" title="Notitie">✎</button></td></tr>`;
    if(nt||op)h+=`<tr class="pnote"><td colspan="${days.length+2}"><input type="text" data-act="${id}" data-note="${w}" value="${esc(nt||'')}" placeholder="Notitie voor week ${w+1}, bv. tempoloop of wedstrijd"></td></tr>`}
  return h+`</tbody></table></div></div>`}
function renderActEd(){const a=actById(edK.id);if(!a)return closeEd();const sc=$('fsEd').querySelector('.fs-body').scrollTop;$('fsTitle').textContent=a.n;
  const F=[['s','Beschrijving','Bv. rustig praattempo','input'],['rs','Herstelweek-variant','Bv. kort en rustig','input'],['d','Uitleg','Oefeningen, tempo, tips…','textarea']];
  const id=esc(a.id),shown=F.filter(f=>a[f[0]]||actOpen.has(a.id+':'+f[0])),hidden=F.filter(f=>!shown.includes(f));
  $('fsBody').innerHTML=`<div class="card act">
    <label class="fl">Naam<input type="text" id="act-${id}-n" data-act="${id}" data-f="n" value="${esc(a.n)}" style="font-weight:700"></label>
    <div class="icpick"><span class="iclab">Icoon${a.ic?'':' <small>(automatisch gekozen op naam)</small>'}</span><div class="icgrid" role="radiogroup" aria-label="Icoon">${Object.keys(AI).map(k=>`<button type="button" class="icb" role="radio" data-a="aic" data-act="${id}" data-ic="${k}" aria-checked="${actIc(a)===k}" title="${AI[k][0]}" aria-label="${AI[k][0]}">${icSvg(k,24)}</button>`).join('')}</div>
      ${a.ic?`<button type="button" class="linkb" data-a="aic" data-act="${id}" data-ic="">Weer automatisch kiezen</button>`:''}</div>
    <div class="logset"><span class="iclab">Gegevens na afloop${a.lg?'':' <small>(automatisch)</small>'}</span><div class="seg3" role="group" aria-label="Gegevens na afloop">${[['dist','Afstand en tijd'],['time','Enkel tijd'],['none','Niets']].map(([v,l])=>`<button type="button" data-a="alg" data-act="${id}" data-v="${v}" aria-pressed="${logMode(a)===v}">${l}</button>`).join('')}</div></div>
    ${shown.map(f=>`<div class="flw"><button type="button" class="ib rmf" data-a="rmf" data-act="${id}" data-f2="${f[0]}" aria-label="${f[1]} verwijderen" title="Veld verwijderen">×</button><label class="fl">${f[1]}${f[3]==='textarea'?`<textarea id="act-${id}-${f[0]}" data-act="${id}" data-f="${f[0]}" rows="3" placeholder="${f[2]}">${esc(a[f[0]])}</textarea>`:`<input type="text" id="act-${id}-${f[0]}" data-act="${id}" data-f="${f[0]}" value="${esc(a[f[0]])}" placeholder="${f[2]}">`}</label></div>`).join('')}
    ${a.club||actOpen.has(a.id+':club')?`<div class="flw"><button type="button" class="ib rmf" data-a="rmf" data-act="${id}" data-f2="club" aria-label="Sportclub verwijderen" title="Veld verwijderen">×</button><label class="fl">Sportclub</label>${CAL.clubSel(a.club,a.id)}</div>`:''}
    ${a.tm||actOpen.has(a.id+':tm')?tmEditor(a):''}
    <div class="addf">${a.tm||actOpen.has(a.id+':tm')?'':`<button type="button" class="chip" data-a="addf" data-act="${id}" data-f2="tm">+ Vaste uren</button>`}${a.club||actOpen.has(a.id+':club')?'':`<button type="button" class="chip" data-a="addf" data-act="${id}" data-f2="club">+ Sportclub</button>`}${hidden.map(f=>`<button type="button" class="chip" data-a="addf" data-act="${id}" data-f2="${f[0]}">+ ${f[1]}</button>`).join('')}
      <label class="chk planchk"><input type="checkbox" data-act="${id}" data-p="on" ${a.plan?.on?'checked':''}>Schema over weken</label></div>
    ${a.plan?.on?planEditor(a):''}
  </div>
  <div class="card">${a._new?'<button type="button" class="ib" data-a="cancelnew">Annuleren</button>':`<button type="button" class="ib del" data-a="adel" data-act="${id}">Activiteit verwijderen</button>`}</div>`;
  $('fsEd').querySelector('.fs-body').scrollTop=sc}
// vaste uren: dagen aanduiden, per dag een begin- en einduur
function tmEditor(a){const T=a.tm||{},id=esc(a.id);return `<div class="flw"><button type="button" class="ib rmf" data-a="rmf" data-act="${id}" data-f2="tm" aria-label="Vaste uren verwijderen" title="Veld verwijderen">×</button><span class="iclab">Vaste uren</span>
  <div class="wkpk tmd" role="group" aria-label="Dagen met een vast uur">${DAYS.map((d,i)=>`<button type="button" data-tmd="${i}" aria-pressed="${!!T[i]}" aria-label="${d}">${d.slice(0,2).toLowerCase()}</button>`).join('')}</div>
  ${DAYS.map((d,i)=>T[i]?`<div class="tmr"><b>${d}</b><input type="time" data-tmi="${i}" data-k="0" value="${esc(T[i][0]||'')}" aria-label="${d}, van"><span aria-hidden="true">–</span><input type="time" data-tmi="${i}" data-k="1" value="${esc(T[i][1]||'')}" aria-label="${d}, tot"><small>${T[i][0]&&tmMin(T[i])?fDur(tmMin(T[i])*60):''}</small></div>`:'').join('')||'<p class="note" style="margin:8px 0 0">Tik op de dagen waarop dit op een vast uur is.</p>'}</div>`}
const tmList=a=>DAYS.map((d,i)=>timeOf(a,i)?`${d.slice(0,2).toLowerCase()}\u00a0${tmTxt(timeOf(a,i)).replace(' – ','\u2060–\u2060')}`:'').filter(Boolean).join(' · ');
$('fsBody').addEventListener('click',e=>{const b=e.target.closest('[data-tmd]');if(!b||edK?.type!=='act')return;const a=actById(edK.id),i=b.dataset.tmd;a.tm=a.tm||{};
  if(a.tm[i])delete a.tm[i];else{const o=Object.values(a.tm).find(v=>v?.[0]);a.tm[i]=o?o.slice():['20:00','21:00']}actOpen.add(a.id+':tm');save();renderEd()});
$('fsBody').addEventListener('change',e=>{const t=e.target;if(t.dataset.tmi===undefined||edK?.type!=='act')return;const a=actById(edK.id),v=a.tm[t.dataset.tmi];v[+t.dataset.k]=t.value;save();
  // niet hertekenen: op iPhone zou de tijdkiezer dan sluiten
  const q=t.closest('.tmr').querySelector('small');q.textContent=v[0]&&tmMin(v)?fDur(tmMin(v)*60):''});
// Fitness is een bijzondere activiteit: met sets en oefeningen
function renderGymEd(){const B=$('fsEd').querySelector('.fs-body'),sc=B.scrollTop;$('fsTitle').textContent='Fitness';
  $('fsBody').innerHTML=`<div class="card"><h3>Sportclub</h3>${CAL.clubSel(S.gym.club,'gym')}</div>
  <div class="card"><h3>Sets</h3><div class="strows">${S.sets.filter(x=>!x._new).map(st=>{const ex=st.ex.filter(LB);return `<button type="button" class="strow" data-gset="${esc(st.id)}"><span class="setfig sm" aria-hidden="true">${figOf(ex)}</span><span class="strm"><b>${esc(st.name)}</b><small>${ex.length} oefening${ex.length===1?'':'en'}</small></span><span class="setedit" aria-hidden="true">${PEN}</span></button>`}).join('')||'<p class="note">Nog geen sets.</p>'}</div>
    <button type="button" class="restore addex" data-gset="__new" style="margin-top:10px">+ Nieuwe set</button></div>
  <div class="card"><h3>Oefeningen</h3><p class="note" style="margin:0 0 10px">${S.lib.length} toestellen en oefeningen, met gewicht, stappen en spieren.</p><div class="tplbtm"><button type="button" class="ib pri" data-gpage="oefeningen">Oefeningen beheren</button><button type="button" class="ib" data-gpage="sets">Sets ordenen</button></div></div>`;B.scrollTop=sc}
$('fsBody').addEventListener('click',e=>{if(edK?.type!=='gym')return;const b=e.target.closest('[data-gset],[data-gpage]');if(!b)return;if(b.dataset.gpage){closeEd();location.hash='#'+b.dataset.gpage;return}
  const back={type:'gym',id:0};if(b.dataset.gset==='__new'){const id='s'+Date.now().toString(36);S.sets.push({id,name:'Nieuwe set',ex:[],_new:1});save();openEd('set',id,back);focusName()}else openEd('set',b.dataset.gset,back)});
// sportclub kiezen bij een activiteit of fitness
$('fsBody').addEventListener('change',e=>{const k=e.target.dataset.clubfor;if(!k)return;e.stopImmediatePropagation();const o=k==='gym'?S.gym:actById(k);if(!o)return;
  if(e.target.value==='__new'){const id='c'+Date.now().toString(36);S.clubs.push({id,n:'Nieuwe sportclub',wk:[0,0,0,0,0,0,0],hol:0,ex:[],_new:1});o.club=id;save();openEd('club',id,{type:edK.type,id:edK.id,back:edK.back});focusName();return}
  if(e.target.value)o.club=e.target.value;else delete o.club;save();renderEd();askConf()},true);
function newClub(){const id='c'+Date.now().toString(36);S.clubs.push({id,n:'Nieuwe sportclub',wk:[0,0,0,0,0,0,0],hol:0,ex:[],_new:1});save();openEd('club',id);focusName()}
$('newClubBtn').addEventListener('click',newClub);
$('admClubs').addEventListener('click',e=>{const b=e.target.closest('[data-club]');if(b)openEd('club',b.dataset.club)});
$('admGym').addEventListener('click',e=>{if(e.target.closest('button'))openEd('gym',0)});
function renderActsAdmin(){
  {const ids=libIds(),c=CAL.clubBy(S.gym.club);$('admGym').innerHTML=`<div class="card tplc gymc"><button type="button" class="setopen" aria-label="Fitness bewerken"><span class="acticon g" aria-hidden="true">${icSvg('gym',26)}</span><span class="setm"><b>Fitness</b><small>${S.sets.length} set${S.sets.length===1?'':'s'} · ${ids.length} oefeningen</small>${c?`<span class="setnames clb">${CAL.I.club}${esc(c.n)}</span>`:''}</span><span class="setedit" aria-hidden="true">${PEN}</span></button></div>`}
  CAL.clubList();updTrBtn('club');
  const F=[['s','Beschrijving','Bv. rustig praattempo','input'],['rs','Herstelweek-variant','Bv. kort en rustig','input'],['d','Uitleg','Oefeningen, tempo, tips…','textarea']];
  $('admActs').innerHTML=S.acts.map((a,j)=>`<div class="card actc" data-j="${j}"><button type="button" class="dh" aria-label="${esc(a.n)} verslepen" title="Verslepen">${DRAG_ICON}</button>
    <button type="button" class="setopen" data-a="aedit" data-act="${esc(a.id)}" aria-label="${esc(a.n)} bewerken">
      <span class="acticon" aria-hidden="true">${icSvg(actIc(a),26)}</span>
      <span class="setm"><b>${esc(a.n)}</b>${a.s?`<small>${esc(a.s)}</small>`:''}${tmList(a)?`<span class="setnames clb">${CLOCK}${esc(tmList(a))}</span>`:''}${a.plan?.on?`<span class="setnames">Schema over ${esc(a.plan.weeks||12)} weken</span>`:''}${CAL.clubBy(a.club)?`<span class="setnames clb">${CAL.I.club}${esc(CAL.clubBy(a.club).n)}</span>`:''}</span>
      <span class="setedit" aria-hidden="true">${PEN}</span></button></div>`).join('');
  if(edK?.type==='act')renderActEd();
  $('actTrashCard').hidden=true;updTrBtn('act');
  $('actTrash').innerHTML=S.trashActs.map(a=>`<div class="it"><b>${esc(a.n)}</b><span class="note">${a.at?'verwijderd op '+esc(a.at):''}</span><button type="button" class="ib pri" data-a="arest" data-act="${esc(a.id)}">Terugzetten</button></div>`).join('');
}
$('fsBody').addEventListener('change',e=>{if(edK?.type!=='act')return;const t=e.target,a=actById(t.dataset.act);if(!a)return;
  if(t.dataset.p||t.dataset.slot!==undefined||t.dataset.ov||t.dataset.note!==undefined){a.plan=a.plan||{on:false,unit:'km',rw:70,weeks:12,slots:{},ov:{},notes:{}};const P=a.plan;P.slots=P.slots||{};P.ov=P.ov||{};P.notes=P.notes||{};
    if(t.dataset.p==='on')P.on=t.checked;
    else if(t.dataset.p)P[t.dataset.p]=t.value;
    else if(t.dataset.slot!==undefined){(P.slots[t.dataset.slot]=P.slots[t.dataset.slot]||{})[t.dataset.k]=t.value}
    else if(t.dataset.ov){if(t.value==='')delete P.ov[t.dataset.ov];else P.ov[t.dataset.ov]=t.value}
    else{if(t.value.trim())P.notes[t.dataset.note]=t.value.trim();else delete P.notes[t.dataset.note]}
    save();if(!t.dataset.ov&&t.dataset.note===undefined)renderActsAdmin();else if(t.dataset.ov)t.classList.toggle('ov',t.value!=='');return}
  if(!t.dataset.f)return;
  if(t.dataset.f==='n'&&!t.value.trim()){t.value=a.n;return}a[t.dataset.f]=t.dataset.f==='n'?t.value.trim():t.value;if(t.dataset.f==='n'){$('fsTitle').textContent=a.n;save();renderActsAdmin();return}save()});
$('fsBody').addEventListener('click',e=>{if(edK?.type!=='act')return;const b=e.target.closest('button[data-a]');if(!b)return;
  if(b.dataset.a==='alg'){const a=actById(b.dataset.act);if(a){a.lg=b.dataset.v;save();renderActsAdmin()}return}
  if(b.dataset.a==='aic'){const a=actById(b.dataset.act);if(a){if(b.dataset.ic)a.ic=b.dataset.ic;else delete a.ic;save();renderActsAdmin()}return}
  if(b.dataset.a==='rmf'){const a=actById(b.dataset.act);if(a){a[b.dataset.f2]='';actOpen.delete(a.id+':'+b.dataset.f2);save();renderActsAdmin()}return}
  if(b.dataset.a==='addf'){actOpen.add(b.dataset.act+':'+b.dataset.f2);renderActsAdmin();$(`act-${b.dataset.act}-${b.dataset.f2}`)?.focus();return}
  if(b.dataset.a==='pday'){const a=actById(b.dataset.act),P=a.plan,i=b.dataset.i;if(P.slots[i])delete P.slots[i];else{const prev=Object.values(P.slots)[0];P.slots[i]={start:prev?.start??(P.unit==='min'?30:5),step:prev?.step??(P.unit==='min'?5:0.5),max:prev?.max??''}}save();renderActsAdmin();return}
  if(b.dataset.a==='pnote'){const k=b.dataset.act+':n'+b.dataset.w;if(actOpen.has(k))actOpen.delete(k);else actOpen.add(k);renderActsAdmin();document.querySelector(`[data-act="${b.dataset.act}"][data-note="${b.dataset.w}"]`)?.focus();return}
  if(b.dataset.a==='aup')mv(S.acts,+b.dataset.j,-1);
  if(b.dataset.a==='adown')mv(S.acts,+b.dataset.j,1);
  if(b.dataset.a==='adel'){const idx=S.acts.findIndex(x=>x.id===b.dataset.act);if(idx<0)return;S.trashActs.unshift(Object.assign(clone(S.acts[idx]),{idx,at:dm(new Date())}));S.acts.splice(idx,1);save();closeEd();renderActsAdmin();return}
  save();renderActsAdmin()});
$('actTrash').addEventListener('click',e=>{const b=e.target.closest('button[data-a=arest]');if(!b)return;const t=S.trashActs.find(x=>x.id===b.dataset.act);if(!t)return;
  const a=clone(t);delete a.idx;delete a.at;S.acts.splice(Math.min(t.idx??S.acts.length,S.acts.length),0,a);S.trashActs=S.trashActs.filter(x=>x!==t);save();renderActsAdmin()});
$('newActBtn').addEventListener('click',()=>{const id='a'+Date.now().toString(36);S.acts.push({id,n:'Nieuwe activiteit',s:'',rs:'',d:'',_new:1});save();renderActsAdmin();openEd('act',id);focusName()});

// ---------- Back-up ----------
$('expBtn').addEventListener('click',()=>{
  const blob=new Blob([JSON.stringify(S,null,1)],{type:'application/json'});const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download=`training-backup-${ymd(new Date())}.json`;document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);$('bkMsg').textContent='Back-up gedownload.'});
$('impFile').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;
  try{const d=JSON.parse(await f.text());if(!d||typeof d!=='object'||!d.lib)throw 0;
    S=Object.assign({checks:{},kg:{},skip:{},showHidden:false,week:null,start:ymd(mondayOf(new Date()))},d);fix();save();$('bkMsg').textContent='Back-up teruggezet.';render()}
  catch(err){$('bkMsg').textContent='Dit bestand is geen geldige back-up.'}
  e.target.value=''});
let wipe=0;$('wipeBtn').addEventListener('click',e=>{if(!wipe){askConfirm({title:'Alles wissen?',body:'<p>Alle weken, instellingen, vinkjes en gewichten op dit toestel worden gewist. Dit kan niet ongedaan gemaakt worden.</p><p>Maak eerst een back-up als je twijfelt.</p>',ok:'Alles wissen',danger:true},()=>{wipe=1;e.target.click()});return}
  try{localStorage.removeItem(KEY);CAL.wipe();['training-demo','training-gcal-demo'].forEach(k=>localStorage.removeItem(k))}catch(err){}location.hash='';location.reload()});

if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost')){
  // Nieuwe versie: zoeken bij openen en terugkomen in de app, en automatisch herladen zodra ze klaar is
  const hadCtl=!!navigator.serviceWorker.controller;let reloaded=false;
  addEventListener('load',()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(reg=>{
    const chk=()=>reg.update().catch(()=>{});chk();document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')chk()});setInterval(chk,30*60*1000)}).catch(()=>{}));
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!hadCtl||reloaded)return;
    const busy=wo||!$('fsEd').hidden||[...document.querySelectorAll('.modal')].some(m=>!m.hidden)||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||'');
    if(busy){const once=()=>{if(!reloaded&&document.visibilityState==='hidden'){reloaded=true;location.reload()}};document.addEventListener('visibilitychange',once);return}
    reloaded=true;location.reload()});
}

new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document.body,{childList:true,subtree:true});
// ---------- Vandaag ----------
let dayOff=0;
document.addEventListener('click',e=>{const b=e.target.closest('.wday[data-go]');if(!b)return;dayOff=+b.dataset.go;openAdd=null;location.hash='#vandaag';render()});
const REST2=['Je spieren worden vandaag sterker.','Herstellen hoort er ook bij.','Niets gepland, geniet ervan!','Een wandeling mag, moeten hoeft niet.'];
const REST=['Rustdag. Je spieren worden vandaag sterker.','Rustdag: herstellen hoort er ook bij.','Vandaag niets gepland. Geniet ervan!','Rustdag. Een wandeling mag, moeten hoeft niet.'];
function restHTML(d,w){const wk=S.weeks[w];if(wk&&wk.off)return `<div class="rest offrest"><span class="offart big" aria-hidden="true">${OFF_ART}</span><b>${esc(wk.note||'Vakantie of verlof')}</b><span class="note">Geen trainingen deze week. Geniet ervan! Toch zin? Voeg iets toe met de +.</span></div>`;const bk=CAL.block(d);if(bk)return `<div class="rest offrest"><span class="offart big" aria-hidden="true">${OFF_ART}</span><b>${esc(bk.n)}</b><span class="note">Geen training gepland. Toch zin? Voeg iets toe met de +.</span></div>`;const msg=REST[(d.getDate()+d.getMonth())%REST.length];
  return `<div class="rest"><svg viewBox="0 0 200 120" width="200" height="120" aria-hidden="true"><circle cx="150" cy="38" r="22" fill="#ffb400"/><circle cx="160" cy="30" r="20" fill="var(--card)"/><path d="M0 120 Q50 70 100 96 T200 84 V120Z" fill="var(--blue)" opacity=".18"/><path d="M0 120 Q60 88 120 104 T200 100 V120Z" fill="var(--blue)" opacity=".35"/><text x="42" y="44" font-size="22" font-weight="800" fill="var(--blue)" opacity=".7">z</text><text x="60" y="30" font-size="16" font-weight="800" fill="var(--blue)" opacity=".5">z</text><text x="74" y="18" font-size="12" font-weight="800" fill="var(--blue)" opacity=".35">z</text></svg><b>${esc(msg)}</b><span class="note">Toch zin? Voeg iets toe met de +.</span></div>`}
function renderToday(){
  const t0=new Date();t0.setHours(0,0,0,0);const d=new Date(t0);d.setDate(d.getDate()+dayOff);
  const diff=Math.round((d-parseD(S.start))/864e5),w=diff>=0?Math.floor(diff/7):-1,i=(d.getDay()+6)%7;
  $('tdWhen').textContent=dayOff===0?'Vandaag':dayOff===-1?'Gisteren':dayOff===1?'Morgen':(dayOff<0?'Voorbije dag':'Komende dag');
  $('tdDate').textContent=`${DAYS[i]} ${d.getDate()} ${MON[d.getMonth()]}`;
  $('tdBack').hidden=dayOff===0;$('agenda').innerHTML=S.hideAg?'':CAL.agenda(d);
  const ok=w>=0&&!!S.weeks[w];
  $('tdWeek').textContent=!ok?'':S.weeks[w]?.off?(S.weeks[w].note||'Verlof'):isRw(w)?'Herstelweek':'';
  const pr=$('tdProg');pr.hidden=!ok;if(ok){const [c,n]=weekStats(w);pr.firstChild.style.width=(n?Math.round(c/n*100):0)+'%';pr.title=`${c}/${n} trainingen deze week`}
  if(!ok){
    $('today').innerHTML=`<div class="day tdempty"><b>${w<0?'Deze dag ligt voor je startdatum.':'Deze week is nog niet aangemaakt.'}</b>${w>=0?`<p style="margin:6px 0 12px">Kies een weekindeling voor ${wkRange(w)}.</p><button type="button" class="mkwk" id="mkToday" data-w="${w}">Week aanmaken</button>`:`<p class="note" style="margin:6px 0 0">Pas je startdatum aan bij Instellingen.</p>`}</div>`;return}
  const T=tasksFor(w,i),done=T.length&&!S.skip[`w${w}d${i}`]&&dayDone(w,i);
  $('today').innerHTML=(done?`<div class="alldone"><svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="var(--ok)"/><path d="M7 12.5l3 3 7-7" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg><b>Alles gedaan${dayOff===0?' voor vandaag':''}. Goed bezig!</b></div>`:'')+dayCard(w,i,true);
}
// Wisselen van dag met een vloeiende schuifbeweging (vinger volgt, daarna in- en uitschuiven)
const RM=matchMedia('(prefers-reduced-motion: reduce)');
function slideTo(d,fromX){const el=$('tdSlide');if(RM.matches){dayOff+=d;openAdd=null;render();return}
  const W=el.offsetWidth||window.innerWidth;el.style.transition='transform .16s ease-in,opacity .16s ease-in';
  el.style.transform=`translateX(${d>0?-W:W}px)`;el.style.opacity='0';
  setTimeout(()=>{dayOff+=d;openAdd=null;render();el.style.transition='none';el.style.transform=`translateX(${d>0?W*.35:-W*.35}px)`;el.style.opacity='0';
    void el.offsetWidth;el.style.transition='transform .22s cubic-bezier(.2,.8,.2,1),opacity .22s ease-out';el.style.transform='';el.style.opacity='';
    setTimeout(()=>{el.style.transition=''},260)},160)}
const shiftDay=d=>slideTo(d);
$('tdPrev').addEventListener('click',()=>shiftDay(-1));
$('tdNext').addEventListener('click',()=>shiftDay(1));
{let sx=0,sy=0,st=0,mode=null;const main=document.querySelector('main.today'),el=$('tdSlide');
  main.addEventListener('touchstart',e=>{mode=e.touches.length===1&&!e.target.closest('input,textarea,select,.dh,.modal')?'?':null;const t=e.touches[0];sx=t.clientX;sy=t.clientY;st=Date.now()},{passive:true});
  main.addEventListener('touchmove',e=>{if(!mode)return;const t=e.touches[0],dx=t.clientX-sx,dy=t.clientY-sy;
    if(mode==='?'){if(Math.abs(dx)<10&&Math.abs(dy)<10)return;mode=Math.abs(dx)>Math.abs(dy)*1.2?'h':null;if(mode!=='h')return;el.style.transition='none'}
    e.preventDefault();el.style.transform=`translateX(${dx}px)`;el.style.opacity=String(Math.max(.35,1-Math.abs(dx)/500))},{passive:false});
  const end=e=>{if(mode!=='h'){mode=null;return}mode=null;const t=e.changedTouches[0],dx=t.clientX-sx,v=Math.abs(dx)/Math.max(1,Date.now()-st);
    if(Math.abs(dx)>70||(Math.abs(dx)>30&&v>.5))slideTo(dx<0?1:-1);
    else{el.style.transition='transform .2s ease-out,opacity .2s ease-out';el.style.transform='';el.style.opacity='';setTimeout(()=>{el.style.transition=''},220)}};
  main.addEventListener('touchend',end,{passive:true});main.addEventListener('touchcancel',end,{passive:true});}
$('tdBack').addEventListener('click',()=>{dayOff=0;openAdd=null;render()});
$('today').addEventListener('click',e=>{if(e.target.id!=='mkToday')return;const w=+e.target.dataset.w;S.week=w;pickAt=w<S.weeks.length||!S.weeks[w]?w:null;pickOpen=true;location.hash='#weken'});
addEventListener('visibilitychange',()=>{if(!document.hidden&&page()==='vandaag')render()});

// ---------- Menu ----------
const menu=$('menu'),mb=$('menuBtn');
const setMenu=o=>{menu.hidden=!o;mb.setAttribute('aria-expanded',o)};
mb.addEventListener('click',e=>{e.stopPropagation();setMenu(menu.hidden)});
menu.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
document.addEventListener('click',e=>{const a=e.target.closest('a[href="#vandaag"]');if(!a)return;dayOff=0;openAdd=null;if(page()==='vandaag'){e.preventDefault();if(location.hash!=='#vandaag')history.replaceState(null,'','#vandaag');render();scrollTo(0,0)}});
document.addEventListener('click',e=>{if(!menu.hidden&&!menu.contains(e.target))setMenu(false)});
addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});

// ---------- Oefeningen toevoegen aan een training ----------
let exCtx=null;
function openExModal(w,i,tid){const t=findT(w,i,tid);if(!t)return;exCtx={w,i,tid};
  const have=exOf(t),list=S.lib.filter(m=>!have.includes(m.id));
  $('exModalList').innerHTML=list.map(m=>`<label class="chk exopt"><input type="checkbox" value="${m.id}"><span><b>${esc(m.n)}</b><small>${esc(m.sets)} x ${esc(m.reps)}${m.mg?' · '+esc(m.mg):''}</small></span></label>`).join('');
  $('exModalAdd').disabled=true;$('exModalAdd').textContent='Toevoegen';
  $('exModal').hidden=false;document.body.classList.add('modal-open');$('exModalClose').focus()}
function closeExModal(){$('exModal').hidden=true;if(!wo)document.body.classList.remove('modal-open');exCtx=null;if(wo)renderWo(true)}
$('exModalList').addEventListener('change',()=>{const n=$('exModalList').querySelectorAll('input:checked').length;$('exModalAdd').disabled=!n;$('exModalAdd').textContent=n?`Toevoegen (${n})`:'Toevoegen'});
$('exModalAdd').addEventListener('click',()=>{if(!exCtx)return;const {w,i,tid}=exCtx,t=findT(w,i,tid);if(!t)return closeExModal();
  const ids=[...$('exModalList').querySelectorAll('input:checked')].map(x=>+x.value),k=t.key;
  ids.forEach(id=>{if((S.rm[k]||[]).includes(id)){S.rm[k]=S.rm[k].filter(x=>x!==id);if(!S.rm[k].length)delete S.rm[k]}
    else if(!(t.ex||[]).includes(id)){(S.addEx[k]=S.addEx[k]||[]);if(!S.addEx[k].includes(id))S.addEx[k].push(id)}});
  openG.add(k);closeExModal();save();render()});
$('exModalClose').addEventListener('click',closeExModal);$('exModalCancel').addEventListener('click',closeExModal);
$('exModal').addEventListener('click',e=>{if(e.target===$('exModal'))closeExModal()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('exModal').hidden)closeExModal()});

// ---------- Na een fitnesstraining: hoe ging het? ----------
let rtCtx=null;
const usedKg=(t,e)=>{const v=S.kg[t.key]?.[e];return v!==undefined&&v!==''?+v:+defKg(t,e)};
const stepOf=e=>+LB(e)?.step||5;
const newKg=(t,e,r)=>{const k=usedKg(t,e);if(k===null||!r||r==='m')return k;return Math.max(0,k+(r==='e'?1:-1)*stepOf(e))};
// gewichten per set na de training: gebruikt, nieuw en standaard
const shift=(P,t,e,r)=>P.map(q=>[Math.max(0,Math.round((numOr(q[0],0)+(r==='e'?1:r==='z'?-1:0)*stepOf(e))*100)/100),q[1]]);
function psUse(t,e,w){const P=psOf(t,e);if(!P)return null;const L=psFill(P,planSets(w,e,t));return same(L.map(q=>numOr(q[0],0)))&&L.every(q=>String(q[1])===repsOf(t,e))?null:L}
const kgUse=(t,e,w)=>{const P=psOf(t,e);return P?numOr(psAt(P,0)[0],0):usedKg(t,e)};
// verandert de standaard als je deze training als standaard zet?
function stdCh(t,e,w){const r=effRate(t,e),P=psUse(t,e,w),d=defPs(t,e);if(P)return !d||shift(P,t,e,r).some((q,k)=>numOr(psAt(d,k)[0],0)!==q[0]||String(psAt(d,k)[1])!==String(q[1]));
  return !!d||newKgOf(kgUse(t,e,w),e,r)!==+defKg(t,e)}
const newKgOf=(k,e,r)=>!r||r==='m'?k:Math.max(0,k+(r==='e'?1:-1)*stepOf(e));
const effRate=(t,e)=>S.rate[t.key]?.[e]||'m';
const fk=v=>v===null||v===undefined||v===''?'–':String(v).replace('.',',')+' kg';
function openRate(w,i,tid){const t=findT(w,i,tid);if(!t||!isDone(t,w))return;rtCtx={w,i,tid};
  // niets aangeduid: middelmatig, maar enkel als je dit gewicht al eens gebruikte; anders blijft het leeg
  const R1=S.rate[t.key]=S.rate[t.key]||{};exOf(t).forEach(e=>{if(!R1[e]&&rateRef(t,e,w).same)R1[e]='m'});if(!Object.keys(R1).length)delete S.rate[t.key];save();drawRate();
  $('rateModal').hidden=false;document.body.classList.add('modal-open');$('rateClose').focus()}
function drawRate(){const {w,i,tid}=rtCtx,t=findT(w,i,tid),R0=S.rate[t.key]||{};
  $('rateTitle').textContent=`${t.t}: hoe ging het?`;
  const pm=new Set(),sm=new Set();exOf(t).forEach(e=>{const m=LB(e);(m.pm||[]).forEach(k=>pm.add(k));(m.sm||[]).forEach(k=>sm.add(k))});pm.forEach(k=>sm.delete(k));
  $('rateFig').innerHTML=window.MF&&pm.size?`${MF.svg([...pm],[...sm],{crop:false,labels:true,title:'Getrainde spieren'})}<div class="mleg"><span><i class="pr"></i>${esc(MF.names([...pm]).join(', '))}</span>${sm.size?`<span><i class="se"></i>${esc(MF.names([...sm]).join(', '))}</span>`:''}</div>`:'';
  $('rateList').innerHTML=exOf(t).map(e=>{const m=LB(e),r=R0[e],pv=rateRef(t,e,w).same?.[0],k=kgUse(t,e,w),nk=newKgOf(k,e,effRate(t,e)),P=psUse(t,e,w),P2=P&&shift(P,t,e,effRate(t,e));
    return `<div class="rrow"><div class="rn"><b>${esc(m.n)}</b><small>${P?esc(psTxt(P))+(psKg(P2)!==psKg(P)?` → <strong>${esc(psKg(P2))}</strong>`:''):fk(k)+(nk!==k?` → <strong>${fk(nk)}</strong>`:'')}</small></div>
      <div class="rate" role="group" aria-label="Hoe ging ${esc(m.n)}?">${Object.keys(RT).map(v=>`<button type="button" data-e="${e}" data-v="${v}" aria-pressed="${r===v}"${!r&&pv===v?' class="was"':''}>${RT[v][0]}</button>`).join('')}</div></div>`}).join('');
  // vergelijken met het huidige standaardgewicht (ook als je tijdens de training het gewicht aanpaste)
  const ch=exOf(t).filter(e=>stdCh(t,e,w)).length;
  $('rateSum').textContent=(ch?`${ch} oefening${ch>1?'en':''} krijg${ch>1?'en':'t'} een nieuw standaardgewicht. `:'De standaardgewichten blijven zoals ze zijn. ')+'Eenvoudig gaat een stap omhoog, zwaar een stap omlaag.';
  $('rateApply').disabled=false}
function closeRate(){$('rateModal').hidden=true;document.body.classList.remove('modal-open');rtCtx=null;render()}
$('rateList').addEventListener('click',e=>{const b=e.target.closest('button[data-v]');if(!b||!rtCtx)return;const t=findT(rtCtx.w,rtCtx.i,rtCtx.tid),ex=+b.dataset.e;
  S.rate[t.key]=S.rate[t.key]||{};S.rate[t.key][ex]=b.dataset.v;save();drawRate()});
$('rateApply').addEventListener('click',()=>{if(!rtCtx)return;const {w,i,tid}=rtCtx,t=findT(w,i,tid),o=ord(t.key),fut=$('rateFuture').checked;
  const futT=(e,fn)=>{if(fut)S.weeks.forEach((wk,ww)=>{if(!wk)return;for(let d=0;d<7;d++)tasksFor(ww,d).forEach(tt=>{if(!tt.g||ord(tt.key)<=o||!exOf(tt).includes(e))return;if(Object.keys(S.checks).some(c=>c.startsWith(tt.key+'g')))return;fn(tt)})})};
  exOf(t).forEach(e=>{if(!stdCh(t,e,w))return;const own=t.set&&(t.ex||[]).includes(e)?setById(t.set):null,P=psUse(t,e,w),nk=newKgOf(kgUse(t,e,w),e,effRate(t,e));
    if(P){const N=shift(P,t,e,effRate(t,e)),d=defPs(t,e),L=d&&d.length>N.length?[...N,...clone(d.slice(N.length))]:N;
      if(own){own.ov=own.ov||{};(own.ov[e]=own.ov[e]||{}).ps=L}else LB(e).ps=L;
      futT(e,tt=>{if(own&&tt.set!==own.id)return;if(S.kg[tt.key])delete S.kg[tt.key][e];if(S.ps[tt.key])delete S.ps[tt.key][e]});return}
    if(own?.ov?.[e]?.ps){delete own.ov[e].ps;if(!Object.keys(own.ov[e]).length)delete own.ov[e]}else if(!own||defPs(t,e))delete LB(e).ps;
    // nieuw standaardgewicht: in de set als die een eigen gewicht heeft, anders bij de oefening
    const st=S.sets.find(x=>x.ov&&x.ov===t.ov&&x.ov[e]&&x.ov[e].kg!==undefined&&x.ov[e].kg!=='');
    if(st)st.ov[e].kg=String(nk);else LB(e).kg=String(nk);
    futT(e,tt=>{(S.kg[tt.key]=S.kg[tt.key]||{})[e]=String(nk);if(S.ps[tt.key])delete S.ps[tt.key][e]});
  });
  save();closeRate()});
$('rateClose').addEventListener('click',closeRate);$('rateSkip').addEventListener('click',closeRate);
$('rateModal').addEventListener('click',e=>{if(e.target===$('rateModal'))closeRate()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('rateModal').hidden)closeRate()});

// ---------- Activiteit met timer: starten, pauzeren en stoppen ----------
// S.run = {w,i,tid,id,act,t0 (start van dit stuk, 0 = pauze), acc (ms van vorige stukken)}
const runT=()=>{const r=S.run;if(!r)return null;const t=S.weeks[r.w]?findT(r.w,r.i,r.tid):null;return t&&t.id===r.id&&t.act?t:null};
function runSec(){const r=S.run;return r?Math.max(0,Math.round((r.acc+(r.t0?Date.now()-r.t0:0))/1000)):0}
let runTick=null,arOpen=false;
function setTick(id,act,on){if(on){S.checks[id]=1;const a=actById(act);if(a)S.nm.a[act]=[a.n,actIc(a)]}else delete S.checks[id];save()}
function runStart(w,i,tid){const t=findT(w,i,tid);if(!t?.act)return;if(S.run&&S.run.id!==t.id&&runT()){const n=runT().t;
    askConfirm({title:`${n} loopt nog`,body:`<p>De timer van ${esc(n)} staat op ${fClock(runSec())}. Stop die eerst voor je iets anders start.</p>`,ok:'Naar '+n},()=>openRun());return}
  if(S.run?.id!==t.id)S.run={w,i,tid,id:t.id,act:t.act,t0:Date.now(),acc:0};save();render();openRun()}
function runPause(){const r=S.run;if(!r)return;if(r.t0){r.acc+=Date.now()-r.t0;r.t0=0}else r.t0=Date.now();save();render();drawRun()}
function runWipe(){delete S.run;save();closeRun();render()}
function runStop(){const r=S.run,t=runT(),sec=runSec();if(!t){runWipe();return}
  if(r.t0){r.acc+=Date.now()-r.t0;r.t0=0;save()}
  if(sec<60){askConfirm({title:'Al klaar?',body:`<p>De timer liep maar ${sec} seconde${sec===1?'':'n'}.</p>`,ok:'Toch afvinken',no:'Timer wissen'},()=>{delete S.run;setTick(t.id,t.act,true);closeRun();render();if(logMode(actById(t.act))!=='none')openLog(r.w,r.i,r.tid,true)},runWipe);drawRun();render();return}
  delete S.run;S.log[t.id]={...(S.log[t.id]||{}),a:t.act,s:sec};setTick(t.id,t.act,true);closeRun();render();openLog(r.w,r.i,r.tid,'stop')}
function openRun(){if(!runT())return;arOpen=true;$('arun').hidden=false;document.body.classList.add('modal-open','wo-open');drawRun();$('arun').querySelector('.wo-x').focus()}
function closeRun(){if(!arOpen)return;arOpen=false;$('arun').hidden=true;$('arun').innerHTML='';document.body.classList.remove('modal-open','wo-open')}
// de ring loopt vol tot je doel in tijd, of anders tot je tijd van vorige keer
function runGoal(t){const r=S.run,a=actById(t.act),g=planVal(a,r.w,r.i),P=prevLog(t.act,t.id);return g&&a.plan?.unit==='min'?g*60:tmMin(timeOf(a,r.i,t.id))*60||P?.s||0}
function drawRun(){if(!arOpen)return;const r=S.run,t=runT();if(!t){closeRun();return}const a=actById(t.act),d=dayDate(r.w,r.i),P=prevLog(t.act,t.id),parts=actParts(a),goal=planVal(a,r.w,r.i),club=CAL.clubBy(a.club);
  $('arun').innerHTML=`<div class="wo-top"><button type="button" class="wo-x" data-ar="close" aria-label="Scherm sluiten, de timer loopt door"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <div class="wo-title"><small>${DAYS[r.i]} ${d.getDate()} ${MON[d.getMonth()]}</small><b><span>${esc(t.t)}</span></b></div><span></span></div>
    ${demo?'<p class="wo-test">Testmodus: dit telt niet mee</p>':''}
    <div class="ar-body"><div class="ar-in"><div class="ar-ring${r.t0?' on':''}"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="92" class="bg"/><circle cx="100" cy="100" r="92" class="fg" id="arFg" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90 100 100)"/></svg><span class="ar-ic">${icSvg(actIc(a),58)}</span><b class="ar-t" data-runclock role="timer">${fClock(runSec())}</b><small>${r.t0?'Bezig':'Gepauzeerd'}</small></div>
      <div class="ar-inf">${timeOf(a,r.i,t.id)?`<p><span>Uur</span><b>${esc(tmTxt(timeOf(a,r.i,t.id)))}</b></p>`:''}${goal&&a.plan?.unit!=='min'||goal?`<p><span>Doel</span><b>${esc(String(goal).replace('.',','))} ${esc(a.plan.unit||'km')}</b></p>`:''}${P?`<p><span>Vorige keer</span><b>${esc(logText(a,P)||'gedaan')}</b></p>`:''}${club?`<p><span>Sportclub</span><b>${esc(club.n)}</b></p>`:''}</div>
      ${parts.length?`<ol class="ar-list">${parts.filter(x=>x[1]).map(x=>`<li><b>${esc(x[0])}</b><small>${esc(x[1])}</small></li>`).join('')}</ol>${parts.filter(x=>!x[1]).map(x=>`<p class="ar-note">${esc(x[0])}</p>`).join('')}`:a.d?`<p class="ar-note">${nl2(a.d)}</p>`:''}
      <button type="button" class="wo-rm" data-ar="wipe">Stoppen zonder te bewaren</button></div></div>
    <div class="ar-bot"><button type="button" class="wostart tick" data-ar="pause">${r.t0?PAUSE_IC+'Pauze':PLAY_IC+'Verder'}</button><button type="button" class="wostart stop" data-ar="stop">${STOP_IC}Stop</button></div>`;
  tickRun()}
function tickRun(){const t=S.run?runT():null,pill=$('runPill');if(S.run&&!t&&S.weeks.length){delete S.run;save()}
  if(t){const c=fClock(runSec());document.querySelectorAll('[data-runclock]').forEach(x=>{if(x.textContent!==c)x.textContent=c});const f=$('arFg');if(f){const g=runGoal(t),p=g?Math.min(100,runSec()/g*100):0;f.setAttribute('stroke-dasharray',`${p} 100`);f.style.opacity=p?1:0}}
  const here=t&&page()==='vandaag'&&document.querySelector(`#today .actt.run`);pill.hidden=!t||arOpen||!!here||!!wo;
  if(!pill.hidden){const k=t.id+!!S.run.t0;if(pill.dataset.k!==k){pill.dataset.k=k;pill.innerHTML=`${icSvg(actIc(actById(t.act)),20)}<b>${esc(t.t)}</b><span data-runclock>${fClock(runSec())}</span>${S.run.t0?'':'<small>pauze</small>'}`}}
  const on=!!S.run?.t0;if(on&&!runTick)runTick=setInterval(tickRun,1000);if(!on&&runTick){clearInterval(runTick);runTick=null}}
$('arun').addEventListener('click',e=>{const b=e.target.closest('[data-ar]');if(!b)return;const a=b.dataset.ar;if(a==='close'){closeRun();render()}if(a==='pause')runPause();if(a==='stop')runStop();
  if(a==='wipe')askConfirm({title:'Stoppen zonder te bewaren?',body:`<p>De timer (${fClock(runSec())}) wordt gewist en de activiteit blijft open staan.</p>`,ok:'Timer wissen',danger:true},runWipe)});
$('runPill').addEventListener('click',openRun);
addEventListener('keydown',e=>{if(e.key==='Escape'&&arOpen&&$('cfModal').hidden&&$('logModal').hidden){closeRun();render()}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tickRun()});
onDays('click',e=>{const b=e.target.closest('[data-actdo]');if(!b)return;const [w,i]=ctx(b),tid=b.closest('.task').dataset.tid,t=findT(w,i,tid),a=b.dataset.actdo;if(!t)return;
  if(a==='start')demoGuard(()=>runStart(w,i,tid));if(a==='open')openRun();if(a==='stop')runStop();
  if(a==='time')openTm(w,i,tid);
  if(a==='untick'){setTick(t.id,t.act,false);render()}
  if(a==='tick'){setTick(t.id,t.act,true);render();if(logMode(actById(t.act))!=='none')setTimeout(()=>openLog(w,i,tid,true),150)}});
// ---------- Uur van een activiteit op één dag ----------
let tmc=null;const DLOW=DAYS.map(d=>d.toLowerCase());
function openTm(w,i,tid){const t=findT(w,i,tid),a=actById(t?.act);if(!a)return;const v=timeOf(a,i,t.id)||['',''],fix=!!a.tm?.[i],d=dayDate(w,i);tmc={w,i,id:t.id,act:a.id,every:!fix};
  $('tmTitle').textContent='Uur van '+a.n;$('tmSub').textContent=`${DAYS[i]} ${d.getDate()} ${MON[d.getMonth()]}`;
  $('tmBody').innerHTML=`<div class="evd"><label class="fl">Van<input type="time" id="tmA" value="${esc(v[0])}"></label><label class="fl">Tot<input type="time" id="tmB" value="${esc(v[1]||'')}"></label></div><p class="note" id="tmLen"></p>
    <div class="seg3" role="group" aria-label="Geldt voor">${[[0,'Enkel deze keer'],[1,`Elke ${DLOW[i]}`]].map(([k,l])=>`<button type="button" data-ev="${k}" aria-pressed="${+tmc.every===k}">${l}</button>`).join('')}</div>
    ${timeOf(a,i,t.id)?'<button type="button" class="linkb" data-tmno style="margin-top:14px">Geen uur</button>':''}`;
  $('tmModal').hidden=false;document.body.classList.add('modal-open');tmLen()}
function tmLen(){const a=$('tmA').value,b=$('tmB').value,m=a&&b?tmMin([a,b]):0;$('tmLen').textContent=m?fDur(m*60):'';$('tmOk').disabled=!a}
function closeTm(){$('tmModal').hidden=true;tmc=null;document.body.classList.remove('modal-open')}
function saveTm(v){if(!tmc)return;const a=actById(tmc.act);if(tmc.every){a.tm=a.tm||{};if(v)a.tm[tmc.i]=v;else delete a.tm[tmc.i];delete S.tmo[tmc.id]}else S.tmo[tmc.id]=v||0;save();closeTm();render()}
$('tmBody').addEventListener('input',tmLen);
$('tmBody').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!tmc)return;if(b.dataset.ev!==undefined){tmc.every=b.dataset.ev==='1';$('tmBody').querySelectorAll('[data-ev]').forEach(x=>x.setAttribute('aria-pressed',x===b))}if(b.dataset.tmno!==undefined)saveTm(null)});
$('tmOk').addEventListener('click',()=>{const a=$('tmA').value,b=$('tmB').value;if(a)saveTm(b?[a,b]:[a])});
$('tmCancel').addEventListener('click',closeTm);$('tmClose').addEventListener('click',closeTm);$('tmModal').addEventListener('click',e=>{if(e.target===$('tmModal'))closeTm()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('tmModal').hidden)closeTm()});
// ---------- Focusmodus: één oefening per scherm ----------
let wo=null,woRestT=null;
const woT=()=>wo&&findT(wo.w,wo.i,wo.tid);
const woKgT=(t,e)=>{const P=psOf(t,e);return P?psKg(psFill(P,setsFor(wo.w,e,t))):fk(woKg(t,e))};
const woKg=(t,e)=>{const c=S.kg[t.key]?.[e];return c!==undefined&&c!==''?c:defKg(t,e)};
const exSetsDone=(t,e)=>{let c=0;const n=setsFor(wo.w,e,t);for(let k=0;k<n;k++)if(S.checks[sid(t.key,e,k)])c++;return [c,n]};
const rateOk=(t,e)=>exSetsDone(t,e)[0]>=planSets(wo.w,e,t);
// extra sets die je niet deed, tellen niet mee als je de training sluit
function dropXs(t){const X=S.xs[t.key];if(!X)return;let ch=false;for(const e in X){const p=planSets(wo.w,+e,t);let d=0;for(let k=p;k<p+X[e];k++)if(S.checks[sid(t.key,+e,k)])d=k-p+1;if(d!==X[e]){ch=true;if(d)X[e]=d;else delete X[e]}}if(!Object.keys(X).length){delete S.xs[t.key];ch=true}if(ch)save()}
function nextOpen(t,j){const ex=exOf(t),n=ex.length;for(let d=1;d<n;d++){const k=(j+d)%n,[c,m]=exSetsDone(t,ex[k]);if(c<m)return k}return -1}
function firstOpen(t){const ex=exOf(t);const j=ex.findIndex(e=>{const [c,n]=exSetsDone(t,e);return c<n});return j<0?0:j}
function openWo(w,i,tid){if(cleanRates())save();wo={w,i,tid,j:0,was:false};const t=woT();if(!t){wo=null;return}wo.j=firstOpen(t);wo.was=isDone(t,w);
  $('wo').hidden=false;$('wo').classList.add('pills');document.body.classList.add('modal-open','wo-open');renderWo();$('wo').querySelector('.wo-x').focus()}
function closeWo(fin){if(!wo)return;const {w,i,tid,was}=wo,t=woT();if(t)dropXs(t);stopRest();wo=null;$('wo').hidden=true;$('wo').innerHTML='';document.body.classList.remove('modal-open','wo-open');render();
  if(t&&!was&&isDone(t,w))setTimeout(()=>openRate(w,i,tid),200)}
function rateHTML(t,e){const ok=rateOk(t,e),r=ok?S.rate[t.key]?.[e]:undefined,{same}=rateRef(t,e,wo.w),low=v=>RT[v][0].toLowerCase(),
    txt=r?'Aangeduid: '+low(r):same?esc(`Vorige keer met ${same[1]}: ${low(same[0])}.`):'';
  return `<div class="wo-rate${ok?' on':''}"><p>${ok?'Hoe ging het?':'Duid na je laatste set aan hoe het ging'}</p><div class="rate" role="group" aria-label="Hoe ging ${esc(LB(e).n)}?">${Object.keys(RT).map(v=>`<button type="button" data-wo="rate" data-e="${e}" data-v="${v}" ${ok?'':'disabled'} aria-pressed="${r===v}"${!r&&same?.[0]===v?' class="was"':''}>${RT[v][0]}</button>`).join('')}</div>
    ${txt?`<p class="wo-last">${txt}</p>`:''}</div>`}
// gewicht gewijzigd: de lichte kleur van vorige keer meteen aanpassen
function updRate(e){const el=$('wo').querySelector(`.wo-s[data-j="${exOf(woT()).indexOf(e)}"] .wo-rate`);if(el)el.outerHTML=rateHTML(woT(),e)}
const pl2=n=>n+(n===1?' set':' sets');
function slideHTML(t,e,j){const m=LB(e),[c,n]=exSetsDone(t,e),reps=OV(t,e).reps||m.reps,pn=planSets(wo.w,e,t),x=n-pn,ok=c>=pn,PS=psOf(t,e);
  const pm=m.pm||[],sm=(m.sm||[]).filter(k=>!pm.includes(k));
  // vakje met − en + voor gewicht (f=0) of herhalingen (f=1) van één set
  const fld=(k,f,v,l)=>`<div class="psf" role="group" aria-label="${l} set ${k+1}"><button type="button" data-wo="psm" data-e="${e}" data-k="${k}" data-f="${f}" aria-label="Minder">−</button><input type="${f?'text':'number'}" inputmode="${f?'numeric':'decimal'}" ${f?'':'step="0.5" min="0"'} class="wo-psin" data-e="${e}" data-k="${k}" data-f="${f}" value="${esc(v)}" aria-label="${l} set ${k+1}"><button type="button" data-wo="psp" data-e="${e}" data-k="${k}" data-f="${f}" aria-label="Meer">+</button></div>`;
  let sets='';for(let k=0;k<n;k++){const on=!!S.checks[sid(t.key,e,k)],lock=!on&&k>0&&!S.checks[sid(t.key,e,k-1)],q=PS&&psAt(PS,k);
    const b=`<button type="button" class="wo-set${on?' on':''}${k>=pn?' xtra':''}" data-wo="set" data-e="${e}" data-k="${k}" aria-pressed="${on}" ${lock?'disabled':''} aria-label="${k>=pn?'Extra set':'Set'} ${k+1}${on?', gedaan':lock?', eerst set '+k:''}"><span>${on?'<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>':k+1}</span>${PS?'':`<small>${k>=pn?'extra':esc(reps)+' herh.'}</small>`}</button>`;
    sets+=PS?`<div class="psr">${b}${fld(k,0,q[0],'Gewicht')}${fld(k,1,q[1],'Herhalingen')}</div>`:b}
  return `<section class="wo-s" data-j="${j}" aria-label="${esc(m.n)}" ${j===wo.j?'':'aria-hidden="true"'}><div class="wo-in">
    ${window.MF&&(pm.length||sm.length)?`<button type="button" class="wo-fig" data-mf="${e}" aria-label="Spieren van ${esc(m.n)} groter bekijken">${MF.svg(pm,sm,{gap:10})}</button><div class="mleg">${pm.length?`<span><i class="pr"></i>${esc(MF.names(pm).join(', '))}</span>`:''}${sm.length?`<span><i class="se"></i>${esc(MF.names(sm).join(', '))}</span>`:''}</div>`:''}
    <p class="wo-n">Oefening ${j+1} van ${exOf(t).length}</p>
    <h2>${esc(m.n)}</h2>
    <p class="wo-meta">${PS?pl2(pn):`${pn} × ${esc(reps)}`}${x?` + ${x} extra`:''}${pn<baseSets(e,t)?' · herstelweek':''}${m.mg?' · '+esc(m.mg):''}</p>
    ${m.tip?`<p class="wo-tip"><b>Tip</b> ${esc(m.tip)}</p>`:''}
    ${PS?`<div class="pst"><div class="psh" aria-hidden="true"><span>Set</span><span>Kg</span><span>Herhalingen</span></div>${sets}</div>`:`<div class="wo-kg" role="group" aria-label="Gewicht">
      <button type="button" data-wo="kgm" data-e="${e}" aria-label="${esc(String(m.step||5)).replace('.',',')} kg minder">−</button>
      <label><input type="number" inputmode="decimal" step="0.5" min="0" class="wo-kgin" data-e="${e}" value="${esc(woKg(t,e))}" aria-label="Gewicht ${esc(m.n)} in kg"><span>kg</span></label>
      <button type="button" data-wo="kgp" data-e="${e}" aria-label="${esc(String(m.step||5)).replace('.',',')} kg meer">+</button>
    </div>
    <div class="wo-sets" style="--n:${n<6?n:Math.ceil(n/2)}">${sets}</div>`}
    <div class="wo-xs">${x<6?`<button type="button" data-wo="xadd" data-e="${e}">+ Extra set</button>`:''}<button type="button" data-wo="pst" data-e="${e}">${PS?'Alle sets gelijk':'Per set instellen'}</button><button type="button" data-wo="all" data-e="${e}" ${c===n?'disabled':''} aria-label="${c===n?'Alle sets zijn afgevinkt':'Alle sets van '+esc(m.n)+' afvinken'}">Alles afvinken</button>${x&&c<n?`<button type="button" data-wo="xrm" data-e="${e}">Extra set weghalen</button>`:''}</div>
    ${rateHTML(t,e)}
    <button type="button" class="wo-rm" data-wo="rm" data-e="${e}">Vandaag overslaan</button>
  </div></section>`}
// ---------- Lijst bovenaan: wisselen van oefening en zien welke lichaamsdelen klaar zijn ----------
const REG=[['benen','Benen',['quadriceps','hamstrings','billen','abductoren','adductoren','kuiten','scheen']],['borst','Borst',['borst']],['rug','Rug',['rug','bovenrug','onderrug','nek']],['schouders','Schouders',['schouders','achterschouders']],['armen','Armen',['biceps','triceps','onderarmen']],['buik','Buik',['buik','schuin']]];
// telt op de hoofdspieren; een oefening kan bij meer dan één lichaamsdeel horen
const regOf=e=>{const pm=LB(e)?.pm||[],r=REG.filter(x=>x[2].some(k=>pm.includes(k))).map(x=>x[0]);return r.length?r:['rest']};
const regN=k=>REG.find(x=>x[0]===k)?.[1]||'Andere';
function woListHTML(t){const ex=exOf(t),I=ex.map((e,j)=>{const [c,n]=exSetsDone(t,e);return {e,j,c,n,ok:c===n,r:regOf(e)}});
  const G=[...REG.map(x=>[x[0],x[1]]),['rest','Andere']].map(([k,n])=>{const L=I.filter(x=>x.r.includes(k));return {k,n,t:L.length,d:L.filter(x=>x.ok).length}}).filter(g=>g.t);
  if(wo.reg&&!G.some(g=>g.k===wo.reg))wo.reg=null;const a=G.find(g=>g.k===wo.reg),V=a?I.filter(x=>x.r.includes(a.k)):I;
  return `<div class="wo-lt"><b class="wo-lh">Oefeningen</b>${G.length>1||G[0]?.k!=='rest'?`<div class="wo-rgs" role="group" aria-label="Lichaamsdelen">${G.map(g=>`<button type="button" class="wo-rg${g.d===g.t?' done':g.d?' part':''}" data-wo="reg" data-r="${g.k}" style="--rc:var(--r-${g.k})" aria-pressed="${g.k===wo.reg}" aria-label="${g.n}, ${g.d} van ${g.t} klaar"><i class="rdot"></i>${g.n}<span>${g.d===g.t?'✓':`${g.d}/${g.t}`}</span></button>`).join('')}</div>`:''}
    ${a?`<p class="wo-rs${a.d===a.t?' ok':''}" role="status">${a.n}: ${a.d===a.t?'alles afgewerkt':`nog ${a.t-a.d} van ${a.t} te doen`}</p>`:''}</div>
    ${V.map(x=>{const m=LB(x.e);return `<button type="button" data-wo="go" data-j="${x.j}" class="wo-lr${x.j===wo.j?' cur':''}${x.ok?' done':''}"><span class="wo-li">${x.ok?'✓':x.j+1}</span><span class="wo-lf" aria-hidden="true">${window.MF&&(m.pm||[]).length?MF.svg(m.pm,[],{gap:6}):''}</span><span class="wo-lx"><b>${esc(m.n)}</b><small>${x.c}/${x.n} sets · ${esc(woKgT(t,x.e))}</small></span><span class="rdots" role="img" aria-label="${x.r.map(regN).join(' en ')}" title="${x.r.map(regN).join(' en ')}">${x.r.map(k=>`<i class="rdot" style="--rc:var(--r-${k})"></i>`).join('')}</span></button>`}).join('')}
    ${a?`<button type="button" class="wo-add" data-wo="reg" data-r="${a.k}">Alle oefeningen tonen</button>`:`${S.lib.some(m=>!ex.includes(m.id))?'<button type="button" class="wo-add" data-wo="add">+ Oefeningen toevoegen</button>':''}${(S.rm[t.key]||[]).length?`<button type="button" class="wo-add" data-wo="rmback">Verwijderde oefeningen terugzetten (${S.rm[t.key].length})</button>`:''}`}`}
function woList(on){const L=$('wo').querySelector('.wo-list');if(!L)return;L.hidden=!on;if(on){wo.reg=null;const B=L.querySelector('.wo-lbox');B.innerHTML=woListHTML(woT());const c=B.querySelector('.cur');if(c&&c.offsetTop+c.offsetHeight>B.clientHeight)B.scrollTop=c.offsetTop-B.clientHeight/2}$('wo').querySelector('.wo-title')?.setAttribute('aria-expanded',!!on)}
function renderWo(keep){const t=woT();if(!t)return closeWo();const ex=exOf(t),el=$('wo');if(!ex.length)return closeWo();wo.j=Math.max(0,Math.min(wo.j,ex.length-1));
  const sc=keep?[...el.querySelectorAll('.wo-s')].map(x=>x.scrollTop):[];const listOpen=el.querySelector('.wo-list')&&!el.querySelector('.wo-list').hidden,lsc=listOpen?el.querySelector('.wo-lbox').scrollTop:0;
  const [a,b]=gymCount(t,wo.w),all=b&&a===b,nx=nextOpen(t,wo.j),last=nx<0,cur=LB(ex[wo.j]);
  el.innerHTML=`<div class="wo-top">
      <button type="button" class="wo-x" data-wo="close" aria-label="Training sluiten"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>
      <button type="button" class="wo-title" data-wo="list" aria-expanded="${!!listOpen}"><small>${esc(t.t)} · ${a}/${b} sets</small><b><span>${esc(cur.n)}</span><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></b></button>
      <span class="wo-pct" aria-hidden="true">${b?Math.round(a/b*100):0}%</span>
    </div>
    ${demo?'<p class="wo-test">Testmodus: dit telt niet mee</p>':''}<div class="wo-seg" role="tablist" aria-label="Oefeningen">${ex.map((e,j)=>{const [c,n]=exSetsDone(t,e);return `<button type="button" role="tab" data-wo="go" data-j="${j}" aria-selected="${j===wo.j}" aria-label="${esc(LB(e).n)}, ${c} van ${n} sets" class="${c===n?'done':c?'part':''}"><i style="--p:${n?c/n*100:0}%"></i><b>${c===n?'✓':j+1}</b></button>`}).join('')}</div>
    <div class="wo-view"><div class="wo-track" style="transform:translateX(${-wo.j*100}%)">${ex.map((e,j)=>slideHTML(t,e,j)).join('')}</div></div>
    <div class="wo-bot">
      <button type="button" class="wo-nav" data-wo="prev" ${wo.j?'':'disabled'} aria-label="Vorige oefening"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <div class="wo-rest" id="woRest" hidden></div>
      <button type="button" class="wo-next${all||last?' fin':''}" data-wo="${last||all?'fin':'next'}">${last||all?(all?'Training afronden':'Afsluiten'):'Volgende'}<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">${last||all?'<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>':'<path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'}</svg></button>
    </div>
    <div class="wo-list" ${listOpen?'':'hidden'}><div class="wo-lbox">${listOpen?woListHTML(t):''}</div></div>`;
  if(listOpen)el.querySelector('.wo-lbox').scrollTop=lsc;
  {const sg=el.querySelector('.wo-seg'),cb=sg?.querySelector('[aria-selected=true]');if(cb&&sg.scrollWidth>sg.clientWidth)sg.scrollLeft=cb.offsetLeft-sg.clientWidth/2+cb.offsetWidth/2}
  {const v=el.querySelector('.wo-view');if(v)v.scrollLeft=0}
  if(keep)el.querySelectorAll('.wo-s').forEach((x,k)=>{if(sc[k])x.scrollTop=sc[k]});
  drawRest()}
let woAnim=null;
function woGo(j,anim=true){const t=woT(),n=exOf(t).length;j=Math.max(0,Math.min(n-1,j));if(j===wo.j&&anim){snapBack();return}wo.j=j;clearTimeout(woAnim);
  const tr=$('wo').querySelector('.wo-track');if(anim&&tr&&!RM.matches){tr.style.transition='transform .28s cubic-bezier(.2,.8,.2,1)';tr.style.transform=`translateX(${-j*100}%)`;updWoBars();woAnim=setTimeout(()=>{woAnim=null;if(wo)renderWo(true)},290)}else renderWo(true)}
// bovenbalk en knoppen meteen bijwerken tijdens het schuiven, zodat een volgende tik op de juiste oefening werkt
function updWoBars(){const t=woT(),el=$('wo'),ex=exOf(t);el.querySelectorAll('.wo-seg [data-j]').forEach(x=>x.setAttribute('aria-selected',+x.dataset.j===wo.j));
  const nm=el.querySelector('.wo-title b span');if(nm)nm.textContent=LB(ex[wo.j]).n;const pv=el.querySelector('[data-wo=prev]');if(pv)pv.disabled=!wo.j;
  const nb=el.querySelector('.wo-next');if(nb){const all=isDone(t,wo.w),last=nextOpen(t,wo.j)<0;nb.dataset.wo=last||all?'fin':'next';nb.classList.toggle('fin',last||all);nb.firstChild.textContent=last||all?(all?'Training afronden':'Afsluiten'):'Volgende'}}
function snapBack(){const tr=$('wo').querySelector('.wo-track');if(!tr)return;tr.style.transition='transform .22s ease';tr.style.transform=`translateX(${-wo.j*100}%)`}
function startRest(){stopRest();const sec=+S.restSec||60;wo.rest=Date.now()+sec*1000;woRestT=setInterval(drawRest,250);drawRest()}
function stopRest(){if(woRestT)clearInterval(woRestT);woRestT=null;if(wo)wo.rest=null;drawRest()}
function drawRest(){const el=$('woRest');if(!el)return;if(!wo||!wo.rest){el.hidden=true;return}const left=Math.ceil((wo.rest-Date.now())/1000);
  if(left<=0){el.hidden=false;el.className='wo-rest go';el.innerHTML='Volgende set!';if(woRestT){clearInterval(woRestT);woRestT=null;try{navigator.vibrate?.([120,80,120])}catch(_){}setTimeout(()=>{if(wo&&!woRestT){wo.rest=null;drawRest()}},2500)}return}
  el.hidden=false;el.className='wo-rest';el.innerHTML=`<button type="button" data-wo="rest" aria-label="Rust overslaan"><span class="rl">Rust</span><b>${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}</b></button>`}
let woTapAt=0,woTapXY=[0,0];
// naast de lijst tikken sluit ze
$('wo').addEventListener('click',e=>{if(wo&&e.target.classList.contains('wo-list'))woList(false)});
$('wo').addEventListener('click',e=>{const b=e.target.closest('[data-wo]');if(!b||!wo)return;if(Date.now()-woTapAt<700&&Math.hypot(e.clientX-woTapXY[0],e.clientY-woTapXY[1])<30){e.preventDefault();return}woAct(b)});
function woAct(b){if(!wo||b.disabled)return;const t=woT(),a=b.dataset.wo,ex=+b.dataset.e;
  if(a==='close')return closeWo();
  if(a==='fin')return closeWo(true);
  if(a==='next'){const k=nextOpen(t,wo.j);return woGo(k<0?wo.j+1:k)}
  if(a==='prev')return woGo(wo.j-1);
  if(a==='reg'){wo.reg=wo.reg===b.dataset.r?null:b.dataset.r;const B=$('wo').querySelector('.wo-lbox'),r=wo.reg;B.innerHTML=woListHTML(t);B.scrollTop=0;B.querySelector(`.wo-rg[data-r="${r||b.dataset.r}"]`)?.focus({preventScroll:true});return}
  if(a==='go'){woList(false);return woGo(+b.dataset.j,false)}
  if(a==='list')return woList($('wo').querySelector('.wo-list').hidden);
  if(a==='add'){openExModal(wo.w,wo.i,wo.tid);return}
  if(a==='rest')return stopRest();
  if(a==='rmback'){delete S.rm[t.key];save();renderWo(true);return}
  if(a==='all'){psOwn(t,ex);for(let k=0;k<setsFor(wo.w,ex,t);k++)S.checks[sid(t.key,ex,k)]=1;snap();if(isDone(t,wo.w))stopRest();else startRest();renderWo(true);return}
  if(a==='pst'){const P=psOf(t,ex),K=S.ps[t.key]=S.ps[t.key]||{};wo.bak=wo.bak||{};
    if(P){wo.bak[ex]=clone(P);K[ex]=0;S.kg[t.key]=S.kg[t.key]||{};S.kg[t.key][ex]=String(psAt(P,0)[0])}
    else{const k=numOr(woKg(t,ex),0),o=wo.bak[ex];K[ex]=o&&numOr(o[0][0],0)===k?o:Array.from({length:setsFor(wo.w,ex,t)},()=>[k,repsOf(t,ex)])}snap();renderWo(true);return}
  if(a==='psm'||a==='psp'){const f=+b.dataset.f,q=psCell(t,ex,+b.dataset.k),st=f?1:+LB(ex).step||5;q[f]=Math.max(f?1:0,Math.round((numOr(q[f],0)+(a==='psp'?st:-st))*100)/100);if(f)q[1]=String(q[1]);snap();const inp=b.parentNode.querySelector('input');if(inp)inp.value=q[f];if(!f)updRate(ex);return}
  if(a==='set'){if(b.disabled)return;psOwn(t,ex);const k0=+b.dataset.k,id=sid(t.key,ex,k0),on=!S.checks[id],n0=setsFor(wo.w,ex,t);
    if(on){for(let k=0;k<=k0;k++)S.checks[sid(t.key,ex,k)]=1}else{for(let k=k0;k<n0;k++)delete S.checks[sid(t.key,ex,k)];if(S.rate[t.key]&&!rateOk(t,ex))delete S.rate[t.key][ex]}snap();
    const [c,n]=exSetsDone(t,ex);if(on&&!isDone(t,wo.w))startRest();else if(!on||isDone(t,wo.w))stopRest();renderWo(true);
    return}
  if(a==='xadd'||a==='xrm'){const X=S.xs[t.key]=S.xs[t.key]||{};X[ex]=(X[ex]||0)+(a==='xadd'?1:-1);if(!(X[ex]>0))delete X[ex];if(!Object.keys(X).length)delete S.xs[t.key];snap();renderWo(true);return}
  if(a==='rate'){if(!rateOk(t,ex))return;S.rate[t.key]=S.rate[t.key]||{};const v=b.dataset.v;if(S.rate[t.key][ex]===v)delete S.rate[t.key][ex];else S.rate[t.key][ex]=v;snap();renderWo(true);
    return}
  if(a==='kgm'||a==='kgp'){const st=+LB(ex).step||5,v=Math.max(0,Math.round(((parseFloat(String(woKg(t,ex)).replace(',','.'))||0)+(a==='kgp'?st:-st))*100)/100);setKg(t.key,ex,String(v));
    const inp=b.parentNode.querySelector('input');if(inp)inp.value=v;updRate(ex);return}
  if(a==='rm'){(S.rm[t.key]=S.rm[t.key]||[]).push(ex);save();renderWo();return}
}
// één vakje (gewicht of herhalingen) van één set; maakt de lijst lang genoeg
function psCell(t,e,k){psOwn(t,e);const K=S.ps[t.key],P=K[e];while(P.length<=k)P.push(psAt(P,P.length).slice());return P[k]}
$('wo').addEventListener('change',e=>{const i=e.target;if(!wo||!i.classList.contains('wo-psin'))return;const f=+i.dataset.f,q=psCell(woT(),+i.dataset.e,+i.dataset.k);if(f){const v=i.value.trim();if(v)q[1]=v}else q[0]=Math.max(0,numOr(i.value,numOr(q[0],0)));i.value=q[f];snap();if(!f)updRate(+i.dataset.e)});
$('wo').addEventListener('focusin',e=>{if(e.target.classList.contains('wo-psin'))setTimeout(()=>e.target.select?.(),0)});
$('wo').addEventListener('change',e=>{const t=e.target;if(!t.classList.contains('wo-kgin')||!wo)return;setKg(woT().key,+t.dataset.e,t.value.replace(',','.'));updRate(+t.dataset.e)});
$('wo').addEventListener('keydown',e=>{if(e.key==='Enter'&&/wo-(kg|ps)in/.test(e.target.className))e.target.blur()});
addEventListener('keydown',e=>{if(!wo||!$('musModal').hidden||!$('exModal').hidden||/INPUT|TEXTAREA/.test(document.activeElement?.tagName))return;
  if(e.key==='Escape'){const L=$('wo').querySelector('.wo-list');if(L&&!L.hidden){woList(false);return}closeWo()}
  if(e.key==='ArrowRight')woGo(wo.j+1);if(e.key==='ArrowLeft')woGo(wo.j-1)});
{let x0=0,y0=0,dx=0,lock=null,t0=0,sw=false,tb=null,mv=0;const V=()=>$('wo').querySelector('.wo-view');
  // iOS laat soms een 'click' vallen (kleine vingerbeweging, nascrollen, scherm net herbouwd): knoppen reageren daarom op het loslaten
  $('wo').addEventListener('touchstart',e=>{if(!wo||e.touches.length>1){tb=null;return}x0=e.touches[0].clientX;y0=e.touches[0].clientY;dx=0;mv=0;lock=null;t0=Date.now();
    tb=e.target.closest('[data-wo],[data-mf]');if(tb&&(tb.disabled||tb.tagName==='INPUT'))tb=null;
    sw=!!e.target.closest('.wo-view');if(sw){const tr=$('wo').querySelector('.wo-track');if(tr)tr.style.transition='none'}},{passive:true});
  $('wo').addEventListener('touchmove',e=>{if(!wo)return;const x=e.touches[0].clientX-x0,y=e.touches[0].clientY-y0;mv=Math.max(mv,Math.hypot(x,y));
    if(!sw||lock===false)return;
    if(lock===null){if(Math.abs(x)<14&&Math.abs(y)<10)return;lock=Math.abs(x)>=14&&Math.abs(x)>Math.abs(y)*1.3;if(!lock)return}
    e.preventDefault();const n=exOf(woT()).length,edge=(wo.j===0&&x>0)||(wo.j===n-1&&x<0);dx=edge?x*.3:x;
    const tr=$('wo').querySelector('.wo-track'),W=V().clientWidth;tr.style.transform=`translateX(${-wo.j*W+dx}px)`},{passive:false});
  $('wo').addEventListener('touchend',e=>{if(!wo)return;
    if(lock){lock=null;const W=V().clientWidth,v=Math.abs(dx)/Math.max(1,Date.now()-t0);if(Math.abs(dx)>W*.22||(v>.5&&Math.abs(dx)>30))woGo(wo.j+(dx<0?1:-1));else snapBack();dx=0;tb=null;return}
    lock=null;const b=tb;tb=null;if(!b||mv>12||Date.now()-t0>800||!b.isConnected)return;
    e.preventDefault();woTapAt=Date.now();woTapXY=[e.changedTouches[0].clientX,e.changedTouches[0].clientY];if(b.dataset.wo)woAct(b);else openMus(+b.dataset.mf,!!b.dataset.edit)},{passive:false});
  $('wo').addEventListener('touchcancel',()=>{tb=null;if(lock){lock=null;snapBack()}});
}

// ---------- Set samenstellen op spieren ----------
let bld=null;
const lc=x=>String(x||'').trim().toLowerCase();
function bldCands(){const sel=bld.sel,have=bld.have||[],out=[];
  const score=(pm,sm)=>sel.reduce((a,g)=>a+((pm||[]).includes(g)?3:(sm||[]).includes(g)?1:0),0);
  S.lib.forEach(m=>{if(have.includes(m.id))return;const sc=score(m.pm,m.sm);if(sc)out.push({k:'l'+m.id,n:m.n,pm:m.pm||[],sm:m.sm||[],sc,lib:true})});
  const names=new Set(S.lib.map(m=>lc(m.n)));
  MF.CAT.forEach((c,i)=>{if(names.has(lc(c.n)))return;const sc=score(c.pm,c.sm);if(sc)out.push({k:'c'+i,n:c.n,pm:c.pm,sm:c.sm,sc,lib:false})});
  return out.sort((a,b)=>b.sc-a.sc||(b.lib-a.lib)||a.n.localeCompare(b.n))}
function bldAuto(){const C=bldCands(),pick=new Set();
  bld.sel.forEach(g=>{const cov=[...pick].some(k=>{const c=C.find(x=>x.k===k);return c&&c.pm.includes(g)});if(cov)return;
    const best=C.filter(c=>!pick.has(c.k)&&c.pm.includes(g)).sort((a,b)=>(b.lib-a.lib)||b.sc-a.sc)[0]||C.find(c=>!pick.has(c.k)&&c.sm.includes(g));if(best)pick.add(best.k)});
  bld.pick=pick}
function bldName(){const n=MF.names(bld.sel);if(!n.length)return '';const a=n.length>3?[...n.slice(0,3),'meer']:n;const t=a.length>1?a.slice(0,-1).join(', ')+' en '+a[a.length-1]:a[0];return t.charAt(0).toUpperCase()+t.slice(1).toLowerCase()}
function openBld(mode,ctx){const t=ctx&&ctx.tid!==undefined?findT(ctx.w,ctx.i,ctx.tid):null,ss=mode==='setadd'?setById(ctx.set):null;bld={mode,ctx,sel:[],pick:new Set(),name:'',nameSet:false,have:t?exOf(t):ss?ss.ex.slice():[]};
  $('bldTitle').textContent=mode==='set'?'Set samenstellen':'Oefeningen kiezen op spier';$('bldModal').hidden=false;document.body.classList.add('modal-open');drawBld();$('bldClose').focus()}
function closeBld(){$('bldModal').hidden=true;bld=null;if(!wo&&$('exModal').hidden&&$('fsEd').hidden)document.body.classList.remove('modal-open');if(wo)renderWo(true)}
function drawBld(keepScroll){const b=$('bldBody'),st=b.scrollTop,sel=bld.sel,C=bldCands();
  $('bldFig').innerHTML=MF.svg(sel,[],{crop:false,both:true,pick:true,labels:true,gap:18,title:'Tik op een spier om ze aan of uit te zetten'});
  $('bldChips').innerHTML=(bld.all?MF.groups:MF.groups.filter(g=>sel.includes(g.k))).map(g=>`<button type="button" class="chip" data-g="${g.k}" aria-pressed="${sel.includes(g.k)}">${esc(g.n)}${!bld.all?' <span aria-hidden="true">×</span>':''}</button>`).join('')
    +`<button type="button" class="chip more" data-all="1" aria-expanded="${!!bld.all}">${bld.all?'Lijst verbergen':'Alle spiergroepen'}</button>`;
  if(!sel.length){$('bldSug').innerHTML='<p class="bldempty">Nog geen spieren gekozen.</p>';$('bldOk').disabled=true;$('bldOk').textContent=bld.mode==='set'?'Set maken':'Toevoegen';return}
  const chosen=C.filter(c=>bld.pick.has(c.k)),cov=new Set();chosen.forEach(c=>{c.pm.forEach(g=>cov.add(g));c.sm.forEach(g=>cov.add(g))});const miss=sel.filter(g=>!cov.has(g));
  if(!bld.nameSet)bld.name=bldName();
  $('bldSug').innerHTML=`<h4 class="bldh">Voorgestelde oefeningen</h4>
    <p class="bldcov ${miss.length?'miss':'ok'}">${chosen.length?(miss.length?'Nog niet aan bod: '+esc(MF.names(miss).join(', ')):'Alle gekozen spieren komen aan bod.'):'Vink oefeningen aan.'}</p>
    <div class="bldlist">${[...C.filter(c=>bld.pick.has(c.k)),...C.filter(c=>!bld.pick.has(c.k))].map(c=>{const hit=sel.filter(g=>c.pm.includes(g)),hs=sel.filter(g=>!c.pm.includes(g)&&c.sm.includes(g));return `<label class="bldit${bld.pick.has(c.k)?' on':''}"><input type="checkbox" data-k="${c.k}" ${bld.pick.has(c.k)?'checked':''}>
      <span class="bldt"><b>${esc(c.n)}${c.lib?'':' <em class="new">nieuw</em>'}</b><small>${hit.length?'Hoofd: '+esc(MF.names(hit).join(', ')):''}${hit.length&&hs.length?' · ':''}${hs.length?'helpt: '+esc(MF.names(hs).join(', ')):''}</small></span>
      <span class="bldmini" aria-hidden="true">${MF.svg(c.pm,c.sm,{gap:6})}</span></label>`}).join('')||'<p class="note">Geen oefeningen gevonden voor deze spieren.</p>'}</div>
    ${C.some(c=>!c.lib&&bld.pick.has(c.k))?'<p class="note" style="margin:6px 0 0">Oefeningen met "nieuw" komen ook bij je oefeningen, met 3 × 12 en zonder startgewicht.</p>':''}
    ${bld.mode==='set'?`<label class="bldname"><span>Naam van de set</span><input type="text" id="bldName" value="${esc(bld.name)}"></label>`:''}`;
  const n=bld.pick.size;$('bldOk').disabled=!n;$('bldOk').textContent=bld.mode==='set'?(n?`Set maken (${n})`:'Set maken'):(n?`Toevoegen (${n})`:'Toevoegen');
  if(keepScroll)b.scrollTop=st}
function bldToggle(g){const i=bld.sel.indexOf(g);if(i<0)bld.sel.push(g);else bld.sel.splice(i,1);bldAuto();drawBld(true)}
$('bldFig').addEventListener('click',e=>{const p=e.target.closest('[data-g]');if(p&&bld)bldToggle(p.dataset.g)});
$('bldChips').addEventListener('click',e=>{if(!bld)return;if(e.target.closest('[data-all]')){bld.all=!bld.all;drawBld(true);return}const p=e.target.closest('[data-g]');if(p)bldToggle(p.dataset.g)});
$('bldSug').addEventListener('change',e=>{if(!bld)return;const t=e.target;if(t.id==='bldName'){bld.name=t.value;bld.nameSet=!!t.value.trim();return}
  if(t.dataset.k){if(t.checked)bld.pick.add(t.dataset.k);else bld.pick.delete(t.dataset.k);drawBld(true)}});
$('bldSug').addEventListener('input',e=>{if(bld&&e.target.id==='bldName'){bld.name=e.target.value;bld.nameSet=!!e.target.value.trim()}});
$('bldOk').addEventListener('click',()=>{if(!bld||!bld.pick.size)return;const C=bldCands(),ids=[];
  C.filter(c=>bld.pick.has(c.k)).forEach(c=>{if(c.lib){ids.push(+c.k.slice(1));return}const x=MF.CAT[+c.k.slice(1)],id=S.nl++;
    S.lib.push({id,n:x.n,sets:3,reps:'12',mg:MF.names(x.pm).join(', '),kg:'',tip:x.tip||'',step:x.pm.some(g=>['biceps','triceps','schouders','onderarmen','achterschouders'].includes(g))?2.5:5,pm:x.pm.slice(),sm:x.sm.slice()});ids.push(id)});
  if(bld.mode==='set'){const name=(bld.name||'').trim()||bldName()||'Nieuwe set',id='s'+Date.now().toString(36);S.sets.push({id,name,ex:ids,ov:{}});save();closeBld();renderSetsAdmin();renderLibAdmin?.();
    setTimeout(()=>{const el=$(`set-${id}-name`);if(el){el.closest('.card').scrollIntoView({block:'start',behavior:'smooth'});el.closest('.card').classList.add('flash')}},60);return}
  if(bld.mode==='setadd'){const st=setById(bld.ctx.set);if(st)ids.forEach(id=>{if(!st.ex.includes(id))st.ex.push(id)});save();closeBld();renderSetsAdmin();renderLibAdmin?.();return}
  const {w,i,tid}=bld.ctx,t=findT(w,i,tid);if(t){const k=t.key;ids.forEach(id=>{if((S.rm[k]||[]).includes(id)){S.rm[k]=S.rm[k].filter(x=>x!==id);if(!S.rm[k].length)delete S.rm[k]}
    else if(!(t.ex||[]).includes(id)){(S.addEx[k]=S.addEx[k]||[]);if(!S.addEx[k].includes(id))S.addEx[k].push(id)}})}
  save();closeBld();render()});
$('bldClose').addEventListener('click',closeBld);$('bldCancel').addEventListener('click',closeBld);
$('bldModal').addEventListener('click',e=>{if(e.target===$('bldModal'))closeBld()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('bldModal').hidden)closeBld()});
$('bldOpen')?.addEventListener('click',()=>openBld('set'));
$('exModalMus').addEventListener('click',()=>{if(!exCtx)return;const c=exCtx;closeExModal();document.body.classList.add('modal-open');openBld('add',c)});

// ---------- Spieren per oefening ----------
let mfCtx=null;
function openMus(id,edit){const m=LB(id);if(!m||!window.MF)return;mfCtx={id,edit:!!edit};drawMus();$('musModal').hidden=false;document.body.classList.add('modal-open');$('musClose').focus()}
function drawMus(){const m=LB(mfCtx.id),pm=m.pm||[],sm=(m.sm||[]).filter(k=>!pm.includes(k));
  $('musTitle').textContent=m.n;
  $('musFig').innerHTML=pm.length||sm.length?MF.svg(pm,sm,{labels:true,title:'Spieren van '+m.n}):'<p class="note">Nog geen spieren gekozen.</p>';
  $('musLeg').innerHTML=(pm.length?`<span><i class="pr"></i>Hoofdspier: ${esc(MF.names(pm).join(', '))}</span>`:'')+(sm.length?`<span><i class="se"></i>Helpt mee: ${esc(MF.names(sm).join(', '))}</span>`:'');
  $('musFig').classList.toggle('ed',mfCtx.edit);$('musEdit').hidden=!mfCtx.edit;$('musEditBtn').hidden=mfCtx.edit;$('musAuto').hidden=!mfCtx.edit;
  if(mfCtx.edit)$('musEdit').innerHTML=MF.groups.map(g=>{const v=pm.includes(g.k)?'p':sm.includes(g.k)?'s':'';
    return `<div class="mrow"><span>${esc(g.n)}</span><div class="seg" role="group" aria-label="${esc(g.n)}">${[['','Niet'],['p','Hoofd'],['s','Helpt']].map(([x,l])=>`<button type="button" data-g="${g.k}" data-v="${x}" aria-pressed="${v===x}" class="${x}">${l}</button>`).join('')}</div></div>`}).join('')}
function closeMus(){$('musModal').hidden=true;if(!wo&&$('fsEd').hidden)document.body.classList.remove('modal-open');mfCtx=null;render();if(wo)renderWo(true)}
$('musEdit').addEventListener('click',e=>{const b=e.target.closest('button[data-g]');if(!b||!mfCtx)return;const m=LB(mfCtx.id),k=b.dataset.g;
  m.pm=(m.pm||[]).filter(x=>x!==k);m.sm=(m.sm||[]).filter(x=>x!==k);if(b.dataset.v==='p')m.pm.push(k);if(b.dataset.v==='s')m.sm.push(k);save();drawMus()});
$('musEditBtn').addEventListener('click',()=>{if(mfCtx){mfCtx.edit=true;drawMus()}});
$('musAuto').addEventListener('click',()=>{if(!mfCtx)return;const m=LB(mfCtx.id),g=MF.guess(m.n);m.pm=g.pm;m.sm=g.sm;save();drawMus()});
$('musClose').addEventListener('click',closeMus);$('musDone').addEventListener('click',closeMus);
$('musModal').addEventListener('click',e=>{if(e.target===$('musModal'))closeMus()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('musModal').hidden)closeMus()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-mf]');if(!b)return;e.preventDefault();openMus(+b.dataset.mf,!!b.dataset.edit)});

// Brug voor stats.js
window.TA={get S(){return S},dayDate,LB,actById,actIc,icSvg,AI,setById,esc,RT,DAYS,MON,ymd,dm,mondayOf,parseD,openLog,page,planVal,isRw,PEN,nf,fDist,fDur,fClock,fPace,logK,logMode,logText,tasksFor,timeTxt:(t,i)=>{const v=t.act&&timeOf(actById(t.act),i,t.id);return v?tmTxt(v):''},save,askConfirm,askConf,isDone,renderEd,closeEd,edClub:()=>edK?.type==='club'?CAL.clubBy(edK.id):null,
  goDay(d){d=new Date(d);d.setHours(0,0,0,0);const t=new Date();t.setHours(0,0,0,0);dayOff=Math.round((d-t)/864e5);openAdd=null;location.hash='#vandaag';render()}};
CAL.init();
// ---------- Werkmodus en testmodus ----------
document.body.classList.toggle('demo',demo);$('demoBar').hidden=!demo;
const LS=localStorage,loadDemo=()=>window.DEMO?Promise.resolve():new Promise((ok,no)=>{const x=document.createElement('script');x.src='demo.js';x.onload=ok;x.onerror=no;document.head.append(x)});
if(demo)loadDemo().catch(()=>{});
function renderMode(msg){$('modePick').querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.mode==='test')===demo));$('modeNew').hidden=!demo;
  $('modeMsg').textContent=msg||(demo?'Je werkt met testgegevens: 2,5 jaar verzonnen trainingen en een kopie van je eigen weken. Dit komt niet bij je eigen gegevens of in je account, tenzij je het meeneemt.':'Je werkt met je eigen trainingen. In testmodus kun je alles uitproberen met testgegevens. Wisselen wist niets.')}
renderMode();
async function toTest(){if(demo)return;
  try{let ok=false;try{ok=!!JSON.parse(LS.getItem('training-demo')||'null')}catch(e){}
    if(!ok){renderMode('Testgegevens maken…');await loadDemo();const D=window.DEMO(S,{mondayOf,parseD,ymd,actIc});D._t=Date.now();LS.setItem('training-demo',JSON.stringify(D));const g=LS.getItem('training-gcal');if(g)LS.setItem('training-gcal-demo',g)}
    LS.setItem('training-demo-on','1');location.reload()}
  catch(e){console.error(e);['training-demo','training-gcal-demo','training-demo-on'].forEach(k=>LS.removeItem(k));renderMode(navigator.onLine?'Testgegevens maken lukte niet. Er is niets gewijzigd.':'Je bent offline. Probeer het opnieuw als je verbinding hebt.')}}
// terug naar je eigen gegevens; wat je in testmodus afvinkte op je eigen weken kun je meenemen
async function demoFresh(){try{await loadDemo();const W=JSON.parse(LS.getItem('training-v1')||'null');return W?[W,window.DEMOX.fresh(S,W,tasksFor)]:[null,[]]}catch(e){console.error(e);return [null,[]]}}
const freshList=L=>`<ul class="cfl">${L.slice(0,8).map(x=>{const d=dayDate(x.w,x.d);return `<li><b>${DAYS[x.d]} ${d.getDate()} ${MON[d.getMonth()]}</b> ${esc(x.n)}${x.sets?` <small>${x.sets} set${x.sets===1?'':'s'}</small>`:''}</li>`}).join('')}${L.length>8?`<li>en nog ${L.length-8}</li>`:''}</ul>`;
async function toWork(){if(!demo)return;const go=()=>{store();LS.removeItem('training-demo-on');location.reload()},[W,L]=await demoFresh();if(!L.length)return go();
  askConfirm({title:'Meenemen naar werkmodus?',body:`<p>Dit vinkte je af in testmodus:</p>${freshList(L)}<p>Was dit een echte training? Neem ze dan mee, zodat ze bij je eigen gegevens staat.</p>`,ok:'Meenemen',no:'Niet meenemen'},
    ()=>{window.DEMOX.take(S,W,L);S.seen=S.seen||{};L.forEach(x=>S.seen[x.k]=x.c);W._t=Date.now();LS.setItem('training-v1',JSON.stringify(W));go()},()=>{S.seen=S.seen||{};L.forEach(x=>S.seen[x.k]=x.c);go()})}
$('modePick').addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(b)b.dataset.mode==='test'?toTest():toWork()});
$('demoOffBtn').addEventListener('click',toWork);
$('modeNew').addEventListener('click',async()=>{const [,L]=await demoFresh();askConfirm({title:'Testgegevens opnieuw maken?',body:`<p>Alles wat je in testmodus aanpaste of afvinkte, verdwijnt. Je eigen gegevens veranderen niet.</p>${L.length?`<p><b>Let op:</b> dit staat enkel in testmodus. Was het een echte training, ga dan eerst naar werkmodus en neem ze mee.</p>${freshList(L)}`:''}`,ok:'Opnieuw maken',danger:true},
  ()=>{['training-demo','training-gcal-demo','training-demo-on'].forEach(k=>LS.removeItem(k));LS.setItem('training-demo-new','1');location.reload()})});
if(!demo&&LS.getItem('training-demo-new')){LS.removeItem('training-demo-new');toTest()}
// een training starten in testmodus: één keer per bezoek waarschuwen
let demoOk=false;function demoGuard(fn){if(!demo||demoOk)return fn();askConfirm({title:'Je bent in testmodus',body:'<p>Wat je nu afvinkt, komt niet bij je eigen trainingen. Ga je echt trainen? Kies dan werkmodus.</p>',ok:'Naar werkmodus',no:'Toch testen'},toWork,()=>{demoOk=true;fn()})}
import('./sync.js').catch(()=>{});
const start=()=>{try{const h0=JSON.stringify(S.hist);recHist(false);if(JSON.stringify(S.hist)!==h0)store();let ch=false;['sets','lib','acts','tpls','clubs'].forEach(k=>{const n=S[k].length;S[k]=S[k].filter(o=>!o._new);if(S[k].length!==n)ch=true});if(!S.tpls.length)S.tpls=defTpls();if(ch)S.days=S.tpls[0].days;if(cleanRates()||ch)save()}catch(_){}applyTheme();render();const t=$('vandaag');if(page()==='weken'&&t&&curWeek()===(S.week??curWeek()))t.scrollIntoView({block:'nearest'})};
start();
}

