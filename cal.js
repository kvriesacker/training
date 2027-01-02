// Kalender: eigen afspraken en vakanties, Google Agenda (alleen lezen), sportclubs met sluitingsdagen.
// Laadt voor app.js; gebruikt window.TA pas bij het tekenen. Datums zijn overal 'jjjj-mm-dd'.
(function(){
const $=id=>document.getElementById(id),T=()=>window.TA,S=()=>window.TA.S,esc=v=>window.TA.esc(v),DAY=864e5;
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dt=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const num=s=>{const [y,m,d]=s.split('-').map(Number);return Date.UTC(y,m-1,d)/DAY};
const add=(s,n)=>{const d=dt(s);d.setDate(d.getDate()+n);return ymd(d)};
const wd=s=>(dt(s).getDay()+6)%7;
const D2=['ma','di','wo','do','vr','za','zo'],DL=['maandag','dinsdag','woensdag','donderdag','vrijdag','zaterdag','zondag'];
const ML=['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december'];
const sh=s=>`${D2[wd(s)]} ${dt(s).getDate()}/${dt(s).getMonth()+1}`;
const shY=s=>`${dt(s).getDate()} ${T().MON[dt(s).getMonth()]}${s.slice(0,4)!==ymd(new Date()).slice(0,4)?' '+s.slice(0,4):''}`;
const rng=(a,b)=>a===b?shY(a):`${shY(a)} – ${shY(b)}`;
const I={
 ban:'<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M6.2 6.2l11.6 11.6"/></svg>',
 club:'<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18M4.5 20V10.5L12 5l7.5 5.5V20M9.5 20v-5.5h5V20M8 11.5h.01M16 11.5h.01M12 10v.01"/></svg>',
 cal:'<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/></svg>',
 pen:'<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/></svg>'};
const GTAG='<em class="gtag">Google</em>';

// ---------- Feestdagen in België ----------
const HC={};
function holidays(y){if(HC[y])return HC[y];const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=(h+l-7*m+114)%31+1;
  const E=`${y}-${String(mo).padStart(2,'0')}-${String(da).padStart(2,'0')}`;
  return HC[y]={[y+'-01-01']:'Nieuwjaar',[add(E,1)]:'Paasmaandag',[y+'-05-01']:'Dag van de Arbeid',[add(E,39)]:'O.L.H.-Hemelvaart',[add(E,50)]:'Pinkstermaandag',[y+'-07-21']:'Nationale feestdag',[y+'-08-15']:'O.L.V.-Hemelvaart',[y+'-11-01']:'Allerheiligen',[y+'-11-11']:'Wapenstilstand',[y+'-12-25']:'Kerstmis'}}

// ---------- Wat is er op een dag ----------
// r: '' eenmalig, 'w' elke week, 'y' elk jaar; geeft [begin,einde] van de periode die op dag s valt
function hit(o,s){if(!o.r)return o.a<=s&&s<=o.b?[o.a,o.b]:null;const len=num(o.b)-num(o.a);if(s<o.a)return null;
  if(o.r==='w'){const k=(num(s)-num(o.a))%7;return k<=len?[add(s,-k),add(s,len-k)]:null}
  for(const y of [+s.slice(0,4),+s.slice(0,4)-1]){const a=y+o.a.slice(4),b=add(a,len);if(a<=s&&s<=b&&a>=o.a)return [a,b]}return null}
let G=null;const GK=()=>window.TS?.demo?'training-gcal-demo':'training-gcal';
function gdata(){if(G)return G;try{G=JSON.parse(localStorage.getItem(GK())||'null')}catch(e){}return G=G||{at:0,ev:[]}}
const AUTO=/vakantie|verlof|\breis\b|weekend|citytrip|afwezig|\bweg\b|cong[ée]|holiday|vacation|\btrip\b/i;
function gblock(e,c){const o=S().gc?.ov?.[e.i];if(o!==undefined)return !!o;if(c.m==='all')return !e.h;if(c.m==='info')return false;return !!e.o||!e.h&&(e.a!==e.b||AUTO.test(e.n))}
function events(s,f={}){const out=[];(S().cal||[]).forEach(e=>{const h=hit(e,s);if(h)out.push({src:'m',id:e.id,n:e.n,a:h[0],b:h[1],block:!!e.x,r:e.r})});
  const C={};(S().gc?.cals||[]).forEach(c=>{if(c.on)C[c.id]=c});gdata().ev.forEach(e=>{const c=C[e.c];if(c&&e.a<=s&&s<=e.b)out.push({src:'g',id:e.i,n:e.n||'(zonder titel)',a:e.a,b:e.b,h:e.h,e:e.e,block:gblock(e,c),cal:c.n})});
  return out.sort((a,b)=>b.block-a.block||(num(b.b)-num(b.a))-(num(a.b)-num(a.a))||(a.h||'').localeCompare(b.h||''))}
function closed(c,s){if(!c)return null;const X=c.ex||[];if(X.some(e=>e.o&&hit(e,s)))return null;const x=X.find(e=>!e.o&&hit(e,s));if(x){const h=hit(x,s);return {t:x.n||'gesloten',a:h[0],b:h[1]}}
  if(c.hol){const h=holidays(+s.slice(0,4))[s];if(h)return {t:h,a:s,b:s}}
  if((c.wk||[])[wd(s)])return {t:`altijd dicht op ${DL[wd(s)]}`,a:s,b:s,wk:1};return null}
const clubBy=id=>id?(S().clubs||[]).find(c=>c.id===id):null;
const clubOf=type=>clubBy(type.startsWith('gym')?S().gym?.club:T().actById(type.slice(2))?.club);
const typeOf=t=>t.g?'gym':'a:'+t.act;
// reden waarom dit soort training niet kan op dag s (leeg als het wel kan)
function why(type,s,onlyClub){if(!onlyClub){const b=events(s).find(e=>e.block);if(b)return b.n}const c=clubOf(type),x=closed(c,s);return x?`${c.n} ${x.wk?'is '+x.t:'is dicht'+(x.t&&x.t!=='gesloten'?': '+x.t:'')}`:''}
const weekly=(type,i)=>{const c=clubOf(type);return c&&(c.wk||[])[i]?`${c.n} is altijd dicht op ${DL[i]}`:''};
const block=s=>events(s).find(e=>e.block)||null;

// op de kalenderpagina: ook weken zonder trainingen tonen, tenzij er al een vakantie op die dag staat
function evP(s){const E=events(s),[w]=wkOf(s),x=w>=0&&S().weeks[w];if(!x?.off||E.some(e=>e.block))return E;const a=add(s,-wd(s));return [{src:'w',id:'w'+w,n:x.note||'Geen trainingen',a,b:add(a,6),block:true},...E]}
// ---------- Blokjes voor andere pagina's ----------
// meerdaagse afspraak met een uur: eerste dag het beginuur, laatste dag 'tot …'
const evH=(e,s)=>!e.h?'':e.a===e.b||s===e.a?`<b>${e.h}</b> `:s===e.b&&e.e?`<b>tot ${e.e}</b> `:'';
const evLine=(e,s)=>`<span class="calln${e.block?' blk':''}">${e.block?I.ban:`<i class="cdot"></i>`}<span>${evH(e,s)}${esc(e.n)}${e.a!==e.b&&s!==e.b?` <small>t.e.m. ${sh(e.b)}</small>`:''}</span>${e.src==='g'?GTAG:''}</span>`;
function banner(d,rest){const s=ymd(d),b0=rest&&block(s),E=events(s).filter(e=>!(b0&&e.src===b0.src&&e.id===b0.id));return E.length?`<div class="calbn${E.some(e=>e.block)?' blk':''}">${E.slice(0,5).map(e=>evLine(e,s)).join('')}${E.length>5?`<small>en nog ${E.length-5}</small>`:''}</div>`:''}
// Agenda van één dag, bovenaan op Vandaag: eerst de hele dagen, dan op uur
let agAll='';
function agenda(d){const s=ymd(d),now=new Date(),today=s===ymd(now),nm=now.getHours()*60+now.getMinutes(),mn=x=>{const [h,m]=x.split(':').map(Number);return h*60+m};
  const L=events(s).map(e=>{const first=s===e.a,last=s===e.b,multi=e.a!==e.b;let t='',u='',o=-1,end=1441;
    if(e.h&&!multi){t=e.h;u=e.e&&e.e!==e.h?e.e:'';o=mn(e.h);end=e.e?mn(e.e):o+30}else if(e.h&&first){t=e.h;u='';o=mn(e.h)}else if(e.h&&last&&e.e){t='tot';u=e.e;o=0;end=mn(e.e)}
    const sub=multi&&!last?`t.e.m. ${sh(e.b)}`:multi&&!e.h?'laatste dag':'';return {e,t,u,o,sub,past:today&&end<=nm,nu:today&&o>=0&&o<=nm&&nm<end&&!!e.h}}).sort((a,b)=>a.o-b.o||b.e.block-a.e.block||a.e.n.localeCompare(b.e.n));
  if(!L.length)return '';const all=agAll===s||L.length<=5,V=all?L:L.slice(0,4);let hd=false;
  return `<section class="agd" aria-label="Agenda"><div class="aghd"><b>${I.cal}Agenda</b><button type="button" data-agopen="${s}">Kalender<span aria-hidden="true">›</span></button></div>
    <ul>${V.map(x=>{const day=x.o<0&&!hd;if(x.o<0)hd=true;return `<li class="${x.e.block?'blk':''}${x.past?' past':''}${x.nu?' nu':''}"><span class="agt">${x.t?`${x.t==='tot'?'<small>tot</small>':`<b>${x.t}</b>`}${x.u?(x.t==='tot'?`<b>${x.u}</b>`:`<small>${x.u}</small>`):''}`:day?'<small>Hele dag</small>':''}</span><i class="agl" aria-hidden="true"></i><span class="agn"><b>${esc(x.e.n)}</b>${[x.e.block?'je kan dan niet trainen':'',x.sub,x.nu?'nu bezig':''].filter(Boolean).map((y,k)=>k?y:y[0].toUpperCase()+y.slice(1)).join(' · ').replace(/^(.+)$/,'<small>$1</small>')}</span>${x.e.src==='g'?'<em class="agg">Google</em>':''}</li>`}).join('')}</ul>
    ${!all||agAll===s&&L.length>5?`<button type="button" class="agm" data-agall="${s}">${all?'Minder tonen':`Nog ${L.length-4} tonen`}</button>`:''}</section>`}
// samenvatting van een week, voor de popup Week toevoegen
function weekSum(mon){const ds=[0,1,2,3,4,5,6].map(i=>add(ymd(mon),i)),B=[],seen=new Set(),inf=[];ds.forEach(s=>events(s).forEach(e=>{const k=e.src+e.id+e.a;if(seen.has(k))return;seen.add(k);if(e.block)B.push([e,ds.filter(x=>x>=e.a&&x<=e.b)]);else inf.push([e,s])}));
  const C=(S().clubs||[]).map(c=>[c,ds.filter(s=>{const x=closed(c,s);return x&&!x.wk})]).filter(x=>x[1].length);
  const days=ds.filter(s=>block(s)).length,sp=L=>L.length>1?`${sh(L[0])} – ${sh(L[L.length-1])}`:sh(L[0]);
  let h='';B.forEach(([e,L])=>h+=`<span class="calln blk">${I.ban}<span><b>${sp(L)}</b> ${esc(e.n)}</span>${e.src==='g'?GTAG:''}</span>`);
  C.forEach(([c,L])=>h+=`<span class="calln cl">${I.club}<span><b>${sp(L)}</b> ${esc(c.n)} dicht${closed(c,L[0]).t!=='gesloten'?': '+esc(closed(c,L[0]).t):''}</span></span>`);
  const X=inf.slice(0,4).map(([e,s])=>`<span class="calln"><i class="cdot"></i><span><b>${sh(s)}${e.h&&s===e.a?' '+e.h:''}</b> ${esc(e.n)}</span>${e.src==='g'?GTAG:''}</span>`).join('');
  return {html:(h||X)?`<div class="calbn${h?' blk':''}">${h}${X}${inf.length>4?`<small>en nog ${inf.length-4} in je kalender</small>`:''}</div>`:'',days,name:B[0]?.[0].n||''}}

// ---------- Pagina Kalender ----------
let cur=null,sel=null,show={t:1,g:1,c:1};try{Object.assign(show,JSON.parse(localStorage.getItem('training-calshow')||'{}'))}catch(e){}
const wkOf=s=>{const k=num(s)-num(S().start);return k<0?[-1,0]:[Math.floor(k/7),k%7]};
const tasks=s=>{const [w,i]=wkOf(s);return w>=0&&S().weeks[w]?T().tasksFor(w,i).map(t=>({t,w,i,done:T().isDone(t,w),skip:!!S().skip[`w${w}d${i}`]})):[]};
function render(){if(T().page()!=='kalender')return;const today=ymd(new Date());if(!sel)sel=today;if(!cur)cur=sel.slice(0,7)+'-01';
  const m=dt(cur);$('calTitle').textContent=`${ML[m.getMonth()]} ${m.getFullYear()}`;$('calNow').hidden=cur.slice(0,7)===today.slice(0,7);
  const gOn=(S().gc?.cals||[]).some(c=>c.on)&&gdata().ev.length;
  $('calShow').innerHTML=[['t','Trainingen'],...(gOn?[['g','Google']]:[]),...((S().clubs||[]).length?[['c','Sluitingsdagen']]:[])].map(([k,l])=>`<button type="button" class="chip" data-show="${k}" aria-pressed="${!!show[k]}">${l}</button>`).join('');
  let a=add(cur,-wd(cur)),h=`<div class="calhd" aria-hidden="true">${D2.map(d=>`<small>${d}</small>`).join('')}</div>`;const last=ymd(new Date(m.getFullYear(),m.getMonth()+1,0)),LN=innerWidth<700?2:3;
  while(a<=last){const ds=[0,1,2,3,4,5,6].map(i=>add(a,i)),z=ds[6];
    // balken: periodes die in deze week vallen
    const seg=[],seen=new Set();ds.forEach(s=>{evP(s).forEach(e=>{if(e.src==='g'&&!show.g)return;const k=e.src+e.id+e.a;if(seen.has(k))return;seen.add(k);seg.push({a:e.a<a?0:ds.indexOf(e.a),b:e.b>z?6:ds.indexOf(e.b),l:e.a>=a,r:e.b<=z,c:e.block?'blk':'inf',n:(e.h&&innerWidth>=700?e.h+' ':'')+e.n,g:e.src==='g',o:e.block?0:e.h?3:2})});
      if(show.c)(S().clubs||[]).forEach(c=>{const x=closed(c,s);if(!x||x.wk)return;const k='c'+c.id+x.a+x.t;if(seen.has(k))return;seen.add(k);seg.push({a:x.a<a?0:ds.indexOf(x.a),b:x.b>z?6:ds.indexOf(x.b),l:x.a>=a,r:x.b<=z,c:'cls',n:`${c.n} dicht`,o:1})})});
    seg.sort((p,q)=>p.o-q.o||(q.b-q.a)-(p.b-p.a)||p.a-q.a);const lanes=[],more=[0,0,0,0,0,0,0];
    seg.forEach(g=>{let L=0;while(lanes[L]&&lanes[L].some(q=>q.a<=g.b&&g.a<=q.b))L++;if(L>=LN){for(let i=g.a;i<=g.b;i++)more[i]++;return}(lanes[L]=lanes[L]||[]).push(g);g.L=L});
    const nL=Math.max(1,lanes.length);
    h+=`<div class="calw" style="--l:${nL}">`+ds.map((s,i)=>{const E=evP(s),b=E.some(e=>e.block),TS=show.t?tasks(s).filter(x=>!x.skip):[];
      return `<button type="button" class="cald${s.slice(0,7)!==cur.slice(0,7)?' out':''}${s===today?' now':''}${s===sel?' sel':''}${b?' blk':''}" style="grid-column:${i+1}" data-day="${s}" aria-pressed="${s===sel}" aria-label="${DL[i]} ${dt(s).getDate()} ${ML[dt(s).getMonth()]}${b?', je kan niet':''}${E.length?', '+esc(E.map(e=>e.n).join(', ')):''}${TS.length?', '+TS.length+' training'+(TS.length>1?'en':''):''}"><b>${dt(s).getDate()}</b></button>
        <span class="calic" style="grid-column:${i+1}" aria-hidden="true">${TS.slice(0,2).map(x=>`<em class="wic${x.t.g?' g':''}${x.done?' ok':''}${!x.done&&why(typeOf(x.t),s)?' bad':''}">${T().icSvg(x.t.g?'gym':T().actIc(T().actById(x.t.act)),13)}</em>`).join('')}${TS.length>2?`<em class="wmore">+${TS.length-2}</em>`:''}</span>${more[i]?`<span class="calmr" style="grid-column:${i+1}" aria-hidden="true">+${more[i]}</span>`:''}`}).join('')
      +seg.filter(g=>g.L!==undefined).map(g=>`<span class="calb ${g.c}${g.l?' l':''}${g.r?' r':''}" style="grid-column:${g.a+1}/${g.b+2};grid-row:${g.L+2}" aria-hidden="true">${g.g?'<i>G</i>':''}${esc(g.n)}</span>`).join('')+'</div>';
    a=add(a,7)}
  $('calGrid').innerHTML=h;
  $('calLeg').innerHTML=`<span><i class="blk"></i>Je kan niet</span><span><i class="inf"></i>Ter info</span>${(S().clubs||[]).length?'<span><i class="cls"></i>Sportclub dicht</span>':''}${gOn?'<span><i class="g">G</i>Uit Google</span>':''}`;
  drawDay();drawNext();drawG()}
function drawDay(){const s=sel,d=dt(s),E=evP(s),[w,i]=wkOf(s),TS=tasks(s),C=(S().clubs||[]).map(c=>[c,closed(c,s)]).filter(x=>x[1]);
  $('calDay').innerHTML=`<div class="caldh"><h3>${DL[wd(s)].replace(/^./,x=>x.toUpperCase())} ${d.getDate()} ${ML[d.getMonth()]}</h3><button type="button" class="addbtn" data-add="${s}" aria-label="Toevoegen op deze dag">+</button></div>
    ${E.map(e=>`<div class="calrw${e.block?' blk':''}"><span class="cri">${e.block?I.ban:I.cal}</span><span class="strm"><b>${esc(e.n)}</b><small>${[e.h?e.h+(e.e?' – '+e.e:''):'',e.a!==e.b?rng(e.a,e.b):'',e.r==='w'?'elke week':e.r==='y'?'elk jaar':'',e.src==='g'?esc(e.cal):'',e.src==='w'?'Week zonder trainingen':''].filter(Boolean).join(' · ')||'Hele dag'}</small></span>${e.src==='g'?GTAG:''}
      ${e.src==='g'?`<label class="calsw" title="Ik kan dan niet trainen"><input type="checkbox" data-gov="${esc(e.id)}" ${e.block?'checked':''}><span class="sw" aria-hidden="true"></span><small>kan niet</small></label>`:e.src==='w'?'':`<button type="button" class="setedit" data-ev="${esc(e.id)}" aria-label="${esc(e.n)} bewerken">${I.pen}</button>`}</div>`).join('')}
    ${C.map(([c,x])=>`<div class="calrw cls"><span class="cri">${I.club}</span><span class="strm"><b>${esc(c.n)} is dicht</b><small>${esc(x.t)}${x.a!==x.b?' · '+rng(x.a,x.b):''}</small></span></div>`).join('')}
    ${TS.map(x=>{const r=x.done?'':why(typeOf(x.t),s);return `<div class="calrw tr"><span class="wic2${x.t.g?' g':''}">${T().icSvg(x.t.g?'gym':T().actIc(T().actById(x.t.act)),20)}</span><span class="strm"><b>${esc(x.t.t)}</b><small class="${r?'tbad':''}">${x.done?'Gedaan':x.skip?'Overgeslagen':r?esc(r):esc([T().timeTxt(x.t,x.i),x.t.s].filter(Boolean).join(' · ')||'Gepland')}</small></span></div>`}).join('')}
    ${!E.length&&!C.length&&!TS.length?`<p class="stnote" style="margin:4px 0 0">Niets op deze dag.</p>`:''}
    ${w>=0?`<button type="button" class="linkb" data-goday="${s}">${S().weeks[w]?'Open deze dag':'Deze week is nog niet aangemaakt. Open de dag'}</button>`:''}`}
function drawNext(){const t=ymd(new Date()),seen=new Set(),L=[];for(let k=0;k<370&&L.length<6;k++){const s=add(t,k);evP(s).forEach(e=>{const id=e.src+e.id+e.a;if(!e.block||seen.has(id)||e.r==='w')return;seen.add(id);L.push({n:e.n,a:e.a,b:e.b,g:e.src==='g',ic:I.ban,c:'blk'})});
    (S().clubs||[]).forEach(c=>{const x=closed(c,s);if(!x||x.wk)return;const id='c'+c.id+x.a+x.t;if(seen.has(id))return;seen.add(id);L.push({n:`${c.n} dicht${x.t!=='gesloten'?': '+x.t:''}`,a:x.a,b:x.b,ic:I.club,c:'cls'})})}
  $('calNext').hidden=!L.length;$('calNextL').innerHTML=L.slice(0,6).map(x=>`<button type="button" class="calrw ${x.c}" data-jump="${x.a<t?t:x.a}"><span class="cri">${x.ic}</span><span class="strm"><b>${esc(x.n)}</b><small>${rng(x.a,x.b)}</small></span>${x.g?GTAG:''}<span class="stgo" aria-hidden="true">›</span></button>`).join('')}

// ---------- Afspraak, vakantie of sluitingsdag bewerken ----------
let ed=null;
function openEv(o){ed=o;const e=o.e,c=o.club;$('evTitle').textContent=c?(o.isNew?'Uitzondering toevoegen':'Uitzondering aanpassen'):o.isNew?'Toevoegen aan je kalender':'Aanpassen';
  $('evSub').textContent=c?c.n:'';$('evSub').hidden=!c;
  $('evBody').innerHTML=`${c?`<div class="seg3" role="group" aria-label="Soort">${[[0,'Gesloten'],[1,'Toch open']].map(([v,l])=>`<button type="button" data-o="${v}" aria-pressed="${+!!e.o===v}">${l}</button>`).join('')}</div>`:''}
    <label class="fl">${c?'Reden (optioneel)':'Naam'}<input type="text" id="evN" maxlength="80" value="${esc(e.n)}" placeholder="${c?'Bv. kerstvakantie, tornooi':'Bv. Vakantie Frankrijk'}"></label>
    ${c?'':`<div class="lgq evq">${['Vakantie','Weekend weg','Werk','Andere plannen'].map(n=>`<button type="button" class="chip" data-n="${n}">${n}</button>`).join('')}</div>`}
    <div class="evd"><label class="fl">Van<input type="date" id="evA" value="${e.a}"></label><label class="fl">Tot en met<input type="date" id="evB" value="${e.b}"></label></div>
    <p class="note" id="evLen"></p>
    ${c?'':`<label class="calsw big"><input type="checkbox" id="evX" ${e.x?'checked':''}><span class="sw" aria-hidden="true"></span><span><b>Ik kan dan niet trainen</b><small>De app waarschuwt je bij het plannen. Uit = enkel ter info.</small></span></label>`}
    <div class="logset"><span class="iclab">Herhalen</span><div class="seg3" role="group" aria-label="Herhalen">${[['','Nooit'],...(c?[]:[['w','Elke week']]),['y','Elk jaar']].map(([v,l])=>`<button type="button" data-r="${v}" aria-pressed="${(e.r||'')===v}">${l}</button>`).join('')}</div></div>
    ${o.isNew?'':'<button type="button" class="ib del" id="evDel" style="margin-top:18px">Verwijderen</button>'}`;
  $('evModal').hidden=false;document.body.classList.add('modal-open');evLen();if(o.isNew&&!c)setTimeout(()=>$('evN').focus(),30)}
function evLen(){const a=$('evA').value,b=$('evB').value;if(!a||!b)return;const n=num(b)-num(a)+1;$('evLen').textContent=n===1?`Eén dag: ${DL[wd(a)]}`:`${n} dagen: ${DL[wd(a)]} tot en met ${DL[wd(b)]}`}
function closeEv(){$('evModal').hidden=true;ed=null;if($('fsEd').hidden)document.body.classList.remove('modal-open')}
function wire(){
  const el=$('kal');
  $('agenda').addEventListener('click',e=>{const b=e.target.closest('[data-agopen],[data-agall]');if(!b)return;if(b.dataset.agall){agAll=agAll===b.dataset.agall?'':b.dataset.agall;$('agenda').innerHTML=agenda(dt(b.dataset.agall));return}sel=b.dataset.agopen;cur=sel.slice(0,7)+'-01';location.hash='#kalender'});
  el.addEventListener('click',e=>{const b=e.target.closest('[data-day],[data-show],[data-add],[data-ev],[data-goday],[data-jump],[data-g]');if(!b)return;const D=b.dataset;
    if(D.day){sel=D.day;if(sel.slice(0,7)!==cur.slice(0,7)){cur=sel.slice(0,7)+'-01'}render();return}
    if(D.show){show[D.show]=show[D.show]?0:1;try{localStorage.setItem('training-calshow',JSON.stringify(show))}catch(x){}render();return}
    if(D.add){newEv(D.add);return}
    if(D.ev){const x=S().cal.find(y=>y.id===D.ev);if(x)openEv({e:{...x},src:x});return}
    if(D.goday){T().goDay(dt(D.goday));return}
    if(D.jump){sel=D.jump;cur=sel.slice(0,7)+'-01';render();$('calTitle').scrollIntoView({block:'center'});return}
    if(D.g)gAct(D.g,b)});
  el.addEventListener('change',e=>{const t=e.target;if(t.dataset.gov){const gc=S().gc;gc.ov=gc.ov||{};gc.ov[t.dataset.gov]=t.checked?1:0;T().save();render();if(t.checked)T().askConf();return}
    if(t.dataset.gon){const c=S().gc.cals.find(x=>x.id===t.dataset.gon);if(!c)return;c.on=t.checked?1:0;T().save();if(c.on)gsync([c]);else render();return}
    if(t.dataset.gm){const c=S().gc.cals.find(x=>x.id===t.dataset.gm);if(c){c.m=t.value;T().save();render()}}});
  $('calPrev').addEventListener('click',()=>mv(-1));$('calNextM').addEventListener('click',()=>mv(1));
  $('calNow').addEventListener('click',()=>{sel=ymd(new Date());cur=sel.slice(0,7)+'-01';render()});
  $('calAdd').addEventListener('click',()=>newEv(sel));
  {let x0=0,y0=0;const g=$('calGrid');g.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
    g.addEventListener('touchend',e=>{const x=e.changedTouches[0].clientX-x0,y=e.changedTouches[0].clientY-y0;if(Math.abs(x)>60&&Math.abs(x)>Math.abs(y)*1.6){e.preventDefault();mv(x<0?1:-1)}})}
  $('evBody').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!ed)return;const press=(q,x)=>{$('evBody').querySelectorAll(q).forEach(y=>y.setAttribute('aria-pressed',y===x))};
    if(b.dataset.o!==undefined){ed.e.o=+b.dataset.o;press('[data-o]',b)}if(b.dataset.r!==undefined){ed.e.r=b.dataset.r;press('[data-r]',b)}
    if(b.dataset.n){$('evN').value=b.dataset.n}
    if(b.id==='evDel'){const o=ed;T().askConfirm({title:'Verwijderen?',body:`<p><b>${esc(o.src.n||'Deze uitzondering')}</b> (${rng(o.src.a,o.src.b)}) wordt verwijderd.</p>`,ok:'Verwijderen',danger:true},()=>{const L=o.club?o.club.ex:S().cal,j=L.indexOf(o.src);if(j>=0)L.splice(j,1);T().save();closeEv();o.club?T().renderEd():render()})}});
  $('evBody').addEventListener('change',e=>{if(e.target.id==='evA'&&$('evB').value<$('evA').value)$('evB').value=$('evA').value;if(e.target.id==='evB'&&$('evB').value&&$('evB').value<$('evA').value)$('evA').value=$('evB').value;evLen()});
  $('evOk').addEventListener('click',()=>{if(!ed)return;const o=ed,e=o.e,a=$('evA').value,b=$('evB').value;if(!a||!b){$('evLen').textContent='Kies een begin- en einddatum.';return}
    e.a=a;e.b=b;e.n=$('evN').value.trim();if(!o.club){e.x=$('evX').checked?1:0;if(!e.n)e.n=e.x?'Bezet':'Afspraak'}
    const L=o.club?(o.club.ex=o.club.ex||[]):S().cal;if(o.isNew)L.push({id:(o.club?'x':'e')+Date.now().toString(36),...e});else Object.assign(o.src,e);T().save();closeEv();
    if(o.club){T().renderEd()}else{sel=a;cur=a.slice(0,7)+'-01';render()}
    if(o.club?!e.o:e.x)T().askConf()});
  $('evCancel').addEventListener('click',closeEv);$('evClose').addEventListener('click',closeEv);$('evModal').addEventListener('click',e=>{if(e.target===$('evModal'))closeEv()});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('evModal').hidden&&$('cfModal').hidden)closeEv()})}
const mv=n=>{const m=dt(cur);cur=ymd(new Date(m.getFullYear(),m.getMonth()+n,1));const t=ymd(new Date());sel=t.slice(0,7)===cur.slice(0,7)?t:cur;render()};
const newEv=s=>openEv({isNew:1,e:{n:'',a:s,b:s,x:1,r:''}});

// ---------- Sportclubs ----------
const usedBy=c=>[...(S().gym?.club===c.id?['Fitness']:[]),...S().acts.filter(a=>a.club===c.id).map(a=>a.n)];
const clubInfo=c=>{const d=(c.wk||[]).map((v,i)=>v?D2[i]:'').filter(Boolean),n=(c.ex||[]).length;return [d.length?'dicht op '+d.join(', '):'',c.hol?'feestdagen':'',n?`${n} uitzondering${n>1?'en':''}`:''].filter(Boolean).join(' · ')||'Nog geen sluitingsdagen'};
function clubList(){$('admClubs').innerHTML=(S().clubs||[]).map(c=>`<div class="card tplc clubc"><button type="button" class="setopen" data-club="${esc(c.id)}" aria-label="${esc(c.n)} bewerken"><span class="acticon" aria-hidden="true">${I.club}</span><span class="setm"><b>${esc(c.n)}</b><small>${esc(clubInfo(c))}</small><span class="setnames">${esc(usedBy(c).join(' · ')||'Nog geen activiteiten')}</span></span><span class="setedit" aria-hidden="true">${I.pen}</span></button></div>`).join('')}
function clubEd(c){const id=esc(c.id),X=(c.ex||[]).slice().sort((a,b)=>a.a<b.a?-1:1),t=ymd(new Date()),old=X.filter(x=>!x.r&&x.b<t),now=X.filter(x=>!old.includes(x)),row=x=>`<button type="button" class="calrw ${x.o?'opn':'cls'}" data-cx="${esc(x.id)}"><span class="cri">${x.o?I.cal:I.ban}</span><span class="strm"><b>${esc(x.n||(x.o?'Toch open':'Gesloten'))}</b><small>${x.r==='y'?`${rng(x.a,x.b).replace(/ \d{4}/g,'')} · elk jaar`:rng(x.a,x.b)}${x.o?' · toch open':''}</small></span><span class="setedit" aria-hidden="true">${I.pen}</span></button>`;
  return `<div class="card"><label class="fl wide tplnmf">Naam<input type="text" id="clN" value="${esc(c.n)}"></label></div>
  <div class="card"><h3>Elke week dicht op</h3><div class="wkpk" role="group" aria-label="Elke week dicht op">${D2.map((d,i)=>`<button type="button" data-cw="${i}" aria-pressed="${!!(c.wk||[])[i]}" aria-label="${DL[i]}">${d}</button>`).join('')}</div>
    <label class="chk" style="margin-top:12px"><input type="checkbox" id="clH" ${c.hol?'checked':''}>Ook dicht op feestdagen</label><p class="note" style="margin:2px 0 0">De tien wettelijke feestdagen in België.</p></div>
  <div class="card"><h3>Uitzonderingen</h3><p class="note" style="margin:0 0 8px">Vakantiesluiting, een tornooi, of een dag dat de club toch open is.</p>${now.map(row).join('')}${old.length?`<details class="sttb"><summary>Voorbij (${old.length})</summary>${old.map(row).join('')}</details>`:''}<button type="button" class="restore addex" id="clAdd" style="margin-top:8px">+ Uitzondering</button></div>
  <div class="card"><h3>Activiteiten in deze club</h3><p class="note" style="margin:0 0 8px">Tik aan wat je hier doet. Dat kunnen er meerdere zijn.</p><div class="chips">${[['gym','Fitness',S().gym?.club],...S().acts.filter(a=>!a._new).map(a=>[a.id,a.n,a.club])].map(([k,n,v])=>`<button type="button" class="chip cla" data-ca="${esc(k)}" aria-pressed="${v===c.id}">${T().icSvg(k==='gym'?'gym':T().actIc(T().actById(k)),16)}${esc(n)}${v&&v!==c.id&&clubBy(v)?` <small>(${esc(clubBy(v).n)})</small>`:''}</button>`).join('')}</div></div>
  <div class="card">${c._new?'<button type="button" class="ib" data-a="cancelnew">Annuleren</button>':`<button type="button" class="ib del" id="clDel">Sportclub verwijderen</button>`}</div>`}
function clubEdWire(){const B=$('fsBody'),C=()=>T().edClub();
  B.addEventListener('click',e=>{const c=C();if(!c)return;const b=e.target.closest('button');if(!b)return;
    if(b.dataset.cw!==undefined){c.wk=c.wk||[0,0,0,0,0,0,0];c.wk[+b.dataset.cw]=c.wk[+b.dataset.cw]?0:1;T().save();T().renderEd()}
    if(b.id==='clAdd'){const t=ymd(new Date());openEv({club:c,isNew:1,e:{n:'',a:t,b:t,r:''}})}
    if(b.dataset.cx){const x=c.ex.find(y=>y.id===b.dataset.cx);if(x)openEv({club:c,e:{...x},src:x})}
    if(b.dataset.ca){const k=b.dataset.ca,o=k==='gym'?S().gym:T().actById(k);if(o.club===c.id)delete o.club;else o.club=c.id;T().save();T().renderEd()}
    if(b.id==='clDel'){const j=S().clubs.indexOf(c);S().trashClubs.unshift(Object.assign(JSON.parse(JSON.stringify(c)),{at:T().dm(new Date())}));S().clubs.splice(j,1);T().save();T().closeEd()}});
  B.addEventListener('change',e=>{const c=C();if(!c)return;if(e.target.id==='clN'){const v=e.target.value.trim();if(v)c.n=v;else e.target.value=c.n;$('fsTitle').textContent=c.n;T().save()}if(e.target.id==='clH'){c.hol=e.target.checked?1:0;T().save();T().askConf()}})}
const clubSel=(v,k)=>`<select data-clubfor="${esc(k)}" aria-label="Sportclub"><option value="">Geen sportclub</option>${(S().clubs||[]).filter(c=>!c._new).map(c=>`<option value="${esc(c.id)}" ${c.id===v?'selected':''}>${esc(c.n)}</option>`).join('')}<option value="__new">+ Nieuwe sportclub…</option></select>${v&&clubBy(v)?`<p class="note" style="margin:4px 0 0">${esc(clubInfo(clubBy(v)))}</p>`:''}`;

// ---------- Google Agenda (alleen lezen) ----------
const SC=['https://www.googleapis.com/auth/calendar.calendarlist.readonly','https://www.googleapis.com/auth/calendar.events.readonly'],API='https://www.googleapis.com/calendar/v3/';
let tok=null,tokT=0,A=null,auth=null,cfg,busy='',msg='',prep=null;
// vooraf laden, zodat het aanmeldvenster meteen na je tik opent (anders blokkeert Safari het)
function ready(){return prep=prep||(async()=>{cfg=(await import('./firebase-config.js')).default;if(!cfg)return;const P=await import('./vendor/firebase/firebase-app.js');A=await import('./vendor/firebase/firebase-auth.js');
  const app=P.initializeApp(cfg,'agenda');auth=A.initializeAuth(app,{persistence:A.inMemoryPersistence,popupRedirectResolver:A.browserPopupRedirectResolver})})().catch(()=>{prep=null})}
async function token(){if(tok&&Date.now()<tokT)return tok;if(!auth)await ready();if(!auth)throw {code:'offline'};const p=new A.GoogleAuthProvider();SC.forEach(x=>p.addScope(x));const h=S().gc?.mail;if(h)p.setCustomParameters({login_hint:h});
  const r=await A.signInWithPopup(auth,p),c=A.GoogleAuthProvider.credentialFromResult(r);if(r.user?.email){S().gc.mail=r.user.email}tok=c.accessToken;tokT=Date.now()+55*6e4;return tok}
async function api(path,q){const r=await fetch(API+path+'?'+new URLSearchParams(q),{headers:{Authorization:'Bearer '+tok}});if(r.ok)return r.json();let j={};try{j=await r.json()}catch(e){}const er=j.error||{};throw {status:r.status,why:er.errors?.[0]?.reason||er.status||'',msg:er.message||''}}
async function gcals(){const r=await api('users/me/calendarList',{maxResults:'250',fields:'items(id,summary,summaryOverride,primary)'}),old=S().gc.cals||[];
  S().gc.cals=(r.items||[]).map(c=>{const o=old.find(x=>x.id===c.id);return {id:c.id,n:c.summaryOverride||c.summary||c.id,on:o?o.on:c.primary?1:0,m:o?.m||'auto'}}).sort((a,b)=>b.on-a.on||a.n.localeCompare(b.n))}
async function gevents(L){const n=new Date(),t0=new Date(n.getFullYear(),n.getMonth()-1,1),t1=new Date(n.getFullYear()+1,n.getMonth()+1,1),d=gdata(),hm=x=>x.slice(11,16);
  for(const c of L){let pg='',E=[];do{const r=await api(`calendars/${encodeURIComponent(c.id)}/events`,{singleEvents:'true',orderBy:'startTime',maxResults:'2500',timeMin:t0.toISOString(),timeMax:t1.toISOString(),fields:'nextPageToken,items(id,summary,start,end,status,eventType)',...(pg?{pageToken:pg}:{})});
      (r.items||[]).forEach(e=>{if(e.status==='cancelled'||e.eventType==='workingLocation'||!e.start)return;const o={i:e.id,c:c.id,n:e.summary||''};if(e.start.date){o.a=e.start.date;o.b=add(e.end?.date||e.start.date,-1);if(o.b<o.a)o.b=o.a}else{const s=new Date(e.start.dateTime),z=new Date(e.end?.dateTime||s);const f=x=>String(x.getHours()).padStart(2,'0')+':'+String(x.getMinutes()).padStart(2,'0');o.a=ymd(s);o.b=ymd(new Date(Math.max(+s,+z-1)));o.h=f(s);o.e=f(z)}if(e.eventType==='outOfOffice')o.o=1;E.push(o)});pg=r.nextPageToken}while(pg&&E.length<5000);
    d.ev=d.ev.filter(x=>x.c!==c.id).concat(E)}
  const on=new Set(S().gc.cals.map(c=>c.id));d.ev=d.ev.filter(x=>on.has(x.c));d.at=Date.now();G=d;try{localStorage.setItem(GK(),JSON.stringify(d))}catch(e){msg='Je agenda is te groot om te bewaren op dit toestel. Zet enkele agenda’s uit.'}}
const PRJ=()=>cfg?.projectId||'';
function gerr(e){console.error(e);if(e.code==='offline')return 'Geen verbinding. Probeer het opnieuw als je online bent.';
  if(e.code==='auth/popup-closed-by-user'||e.code==='auth/cancelled-popup-request')return 'Het venster werd gesloten voor de koppeling klaar was. Zag je "Deze app is geblokkeerd"? Kijk dan bij Hulp bij koppelen.';
  if(e.code==='auth/popup-blocked')return 'Je browser blokkeerde het aanmeldvenster. Tik nog eens op de knop.';
  if(e.why==='accessNotConfigured'||/has not been used|is disabled/i.test(e.msg||''))return 'api';
  if(e.status===403)return 'Google gaf geen toegang tot je agenda. Koppel opnieuw en vink in het Google-venster beide vakjes aan.';
  if(e.status===401){tok=null;return 'Je toegang is verlopen. Tik op Vernieuwen.'}return 'Ophalen mislukte'+(e.code?` (${esc(e.code)})`:e.status?` (fout ${e.status})`:'')+'. Probeer het opnieuw.'}
async function gsync(L){if(busy)return;busy='Bezig met ophalen…';msg='';drawG();try{await CAL._token();if(!L||!(S().gc.cals||[]).length)await gcals();T().save();await gevents((L||S().gc.cals).filter(c=>c.on))}catch(e){msg=gerr(e)}busy='';T().save();render();if(!msg)T().askConf()}
function gAct(a){if(a==='sync')gsync();
  if(a==='off')T().askConfirm({title:'Google Agenda ontkoppelen?',body:'<p>De opgehaalde afspraken verdwijnen uit deze app. In Google Agenda verandert er niets.</p>',ok:'Ontkoppelen',danger:true},()=>{S().gc={cals:[],ov:{}};G={at:0,ev:[]};tok=null;try{localStorage.removeItem(GK())}catch(e){}msg='';T().save();render()})}
const ago=t=>{const m=Math.round((Date.now()-t)/6e4);return m<2?'zonet':m<60?`${m} minuten geleden`:m<1440?`om ${new Date(t).toLocaleTimeString('nl-BE',{hour:'2-digit',minute:'2-digit'})}`:`op ${shY(ymd(new Date(t)))}`};
function drawG(){const c=$('calG');if(!c)return;ready();const gc=S().gc||{},L=gc.cals||[],d=gdata(),open=c.querySelector('details.ghelp')?.open,help=`<details class="sttb ghelp" ${open||msg==='api'||/geblokkeerd/.test(msg)?'open':''}><summary>Hulp bij koppelen</summary><ol class="ghl"><li>Zet één keer de <a href="https://console.cloud.google.com/apis/library/calendar-json.googleapis.com?project=${esc(PRJ())}" target="_blank" rel="noopener">Google Calendar API</a> aan voor je project.</li><li>Zegt Google dat de app niet geverifieerd is? Kies Geavanceerd en ga verder. Het is je eigen app.</li><li>Zegt Google dat de app geblokkeerd is? Zet bij <a href="https://console.cloud.google.com/auth/audience?project=${esc(PRJ())}" target="_blank" rel="noopener">Doelgroep</a> de status op Testen en voeg je e-mailadres toe als testgebruiker.</li></ol></details>`;
  const m=msg==='api'?'De Google Calendar API staat nog niet aan voor je project. Zet ze aan via de link hieronder, wacht een minuut en probeer opnieuw.':msg;
  c.innerHTML=`<div class="sth"><h3>Google Agenda</h3>${L.length?GTAG:''}</div>${m?`<p class="stwarn" role="alert">${esc(m)}</p>`:''}
  ${!L.length?`<p class="note" style="margin:0 0 10px">Toon je afspraken en vakanties uit Google in deze kalender. De app leest alleen; ze verandert niets in je agenda.</p><button type="button" class="ib pri" data-g="sync" ${busy?'disabled':''}>${busy||'Koppelen met Google Agenda'}</button>`
   :`<p class="note" style="margin:0 0 8px">${busy||(d.at?`Laatst opgehaald ${ago(d.at)}.`:'Op dit toestel nog niet opgehaald.')}${!busy&&d.at&&Date.now()-d.at>DAY?' Tik op Vernieuwen voor de nieuwste afspraken.':''}</p>
    <div class="gcl">${L.map(x=>`<div class="gcr"><label class="calsw"><input type="checkbox" data-gon="${esc(x.id)}" ${x.on?'checked':''} ${busy?'disabled':''}><span class="sw" aria-hidden="true"></span><b>${esc(x.n)}</b></label>${x.on?`<select data-gm="${esc(x.id)}" aria-label="Wat betekenen afspraken uit ${esc(x.n)}?"><option value="auto" ${x.m==='auto'?'selected':''}>Enkel vakanties blokkeren</option><option value="all" ${x.m==='all'?'selected':''}>Alle hele dagen blokkeren</option><option value="info" ${x.m==='info'?'selected':''}>Enkel ter info</option></select>`:''}</div>`).join('')}</div>
    <div class="tplbtm" style="margin-top:12px"><button type="button" class="ib pri" data-g="sync" ${busy?'disabled':''}>Vernieuwen</button><button type="button" class="ib" data-g="off">Ontkoppelen</button></div>`}${help}`}

const CAL=window.CAL={render,events:d=>events(ymd(d)),block:d=>block(ymd(d)),why:(t,d)=>why(t,ymd(d)),whyClub:(t,d)=>why(t,ymd(d),1),weekly,banner,agenda,weekSum,clubList,clubEd,clubSel,clubBy,clubInfo,I,ymd,_token:token,
  init(){wire();clubEdWire()},select(d){sel=ymd(d);cur=sel.slice(0,7)+'-01'},holidays,closed,wipe(){try{localStorage.removeItem(GK())}catch(e){}}};
})();
