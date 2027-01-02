// Statistieken: algemeen, fitness (per oefening en per training) en per activiteit.
// Leest alleen; de gegevens komen uit S.hist (fitness), S.checks en S.log (activiteiten). Grafieken zijn eigen SVG, dus offline en in de kleuren van je thema.
(function(){
const T=window.TA,$=id=>document.getElementById(id),esc=T.esc,nf=T.nf,DAY=864e5;
const PER=[['4w','4 weken',4],['3m','3 maanden',13],['1j','Jaar',52],['all','Alles',0]];
let st={p:'4w',v:'all',set:'',mus:'',met:{},more:false};
try{const o=JSON.parse(localStorage.getItem('training-stats')||'null');if(o)st=Object.assign(st,{p:o.p||'4w',met:o.met||{}})}catch(e){}
const keep=()=>{try{localStorage.setItem('training-stats',JSON.stringify({p:st.p,met:st.met}))}catch(e){}};
const day0=d=>{const x=new Date(d);x.setHours(0,0,0,0);return x};
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const dLong=d=>`${T.DAYS[(d.getDay()+6)%7].slice(0,2)} ${d.getDate()} ${T.MON[d.getMonth()]}`;
const dYear=d=>`${d.getDate()} ${T.MON[d.getMonth()]}${d.getFullYear()!==new Date().getFullYear()?' '+d.getFullYear():''}`;
const sum=(L,f)=>L.reduce((a,x)=>a+(f(x)||0),0);
const kg=v=>v>=10000?nf(v/1000,1)+' ton':nf(v,0)+' kg';
const kg1=v=>nf(v,2)+' kg';
const pl=(n,a,b)=>`${n} ${n===1?a:b}`;

// ---------- Gegevens ----------
// herhalingen als getal; "10-12" telt als 11, seconden tellen niet als herhaling
function repsN(r){const s=String(r||'');if(/sec|min|"|”/i.test(s))return 0;const m=s.match(/\d+(?:[.,]\d+)?/g);if(!m)return 0;const n=m.slice(0,2).map(x=>+x.replace(',','.'));return /\d\s*[-–]\s*\d/.test(s)&&n.length>1?(n[0]+n[1])/2:n[0]}
function slotType(w,d,k,id){const S=T.S,dk=`w${w}d${d}`;if(S.skip[dk]||!S.weeks[w])return null;
  if(k==='x')return (S.extra[dk]||[]).find(x=>String(x.n)===id)?.type||null;
  if(k==='p')return (S.skipPlan[dk]||[]).includes(id)?null:'a:'+id;
  const L=S.weeks[w].days?.[d]||[];return (k?L.find(x=>String(x.u)===id):L.find(x=>x.legacy))?.type||null}
function sessions(){const S=T.S,out=[];
  for(const key in S.hist||{}){const m=/^w(\d+)d(\d+)(?:([ux])(\d+))?$/.exec(key);if(!m)continue;const ty=slotType(+m[1],+m[2],m[3],m[4]);if(!ty||!ty.startsWith('gym'))continue;
    const h=S.hist[key],rm=S.rm[key]||[],ex=[];for(const e in h.x){if(rm.includes(+e))continue;if(!h.x[e])continue;const [k,r,n,L]=h.x[e],rp=repsN(r);ex.push({e:+e,kg:k,r,n,rp,vol:L?sum(L,q=>q[0]*repsN(q[1])):k*rp*n,det:L?L.map(q=>`${nf(q[0],2)}\u00a0kg\u00a0×\u00a0${q[1]}`).join(' · '):`${n} × ${r}`,rate:S.rate[key]?.[e]})}
    if(!ex.length)continue;const du=h.a&&h.b?(h.b-h.a)/1000:0;
    out.push({g:1,key,d:T.dayDate(+m[1],+m[2]),w:+m[1],n:h.n||'Fitness',set:ty.slice(4)||'all',ex,sets:sum(ex,x=>x.n),vol:sum(ex,x=>x.vol),s:du>=300&&du<=10800?du:0})}
  for(const id in S.checks){const m=/^w(\d+)d(\d+)([txp])(.+)$/.exec(id);if(!m||/g\d+s\d+$/.test(id))continue;const ty=slotType(+m[1],+m[2],m[3],m[4]);if(!ty||!ty.startsWith('a:'))continue;
    const act=ty.slice(2),L=S.log[id]||{},a=actOf(act);out.push({act,key:id,tid:m[3]+m[4],d:T.dayDate(+m[1],+m[2]),w:+m[1],i:+m[2],n:a.n,km:L.km||0,s:L.s||0,hr:L.hr||0,note:L.note||'',goal:T.actById(act)?T.planVal(T.actById(act),+m[1],+m[2]):0})}
  return out.sort((a,b)=>a.d-b.d||(a.key<b.key?-1:1))}
// verwijderde activiteiten en oefeningen houden hun naam
function actOf(id){const S=T.S;return T.actById(id)||S.trashActs.find(x=>x.id===id)||(S.nm?.a[id]?{id,n:S.nm.a[id][0],ic:S.nm.a[id][1]}:{id,n:'Verwijderde activiteit'})}
function exOf(id){const S=T.S;return T.LB(id)||S.trash.find(x=>x.id===id)||{id,n:S.nm?.e[id]||'Verwijderde oefening',pm:[],sm:[]}}

// ---------- Periode ----------
function range(all){const today=day0(new Date()),n=PER.find(x=>x[0]===st.p)[2];
  if(n){const from=addD(T.mondayOf(today),-(n-1)*7);return {from,to:addD(today,1),n,pf:addD(from,-n*7),pt:addD(today,1-n*7)}}
  const from=T.mondayOf(all.length?all[0].d:today);return {from,to:addD(today,1),n:Math.max(1,Math.round((T.mondayOf(today)-from)/DAY/7)+1),pf:null,pt:null}}
const inR=(L,a,b)=>L.filter(x=>x.d>=a&&x.d<b);
// balken per week, of per maand bij langere periodes
function bins(R){const out=[];if(R.n<=14){for(let k=0;k<R.n;k++){const a=addD(R.from,k*7),b=addD(a,7);out.push({a,b,l:`${a.getDate()}/${a.getMonth()+1}`,t:`Week ${T.dm(a)} – ${T.dm(addD(a,6))}`})}return out}
  let a=new Date(R.from.getFullYear(),R.from.getMonth(),1);while(a<R.to){const b=new Date(a.getFullYear(),a.getMonth()+1,1);out.push({a,b,l:T.MON[a.getMonth()],t:`${T.MON[a.getMonth()]} ${a.getFullYear()}`});a=b}return out}
const perWord=R=>R.n<=14?'week':'maand';

// ---------- Tooltip ----------
let tips=[];const tipReg=(title,rows)=>{tips.push([title,rows]);return tips.length-1};
function showTip(i,el,x,y){const t=$('stTip')||document.body.appendChild(Object.assign(document.createElement('div'),{id:'stTip',className:'sttip'}));const D=tips[i];if(!D)return;
  t.replaceChildren();t.setAttribute('role','status');const h=document.createElement('small');h.textContent=D[0];t.appendChild(h);
  D[1].forEach(([v,l,c])=>{const r=document.createElement('div');if(c){const k=document.createElement('i');k.style.background=c;r.appendChild(k)}const b=document.createElement('b');b.textContent=v;r.appendChild(b);if(l){const s=document.createElement('span');s.textContent=l;r.appendChild(s)}t.appendChild(r)});
  t.hidden=false;const b=el.getBoundingClientRect(),cx=x??b.left+b.width/2,top=y??b.top,w=t.offsetWidth,hh=t.offsetHeight;
  t.style.left=Math.max(8,Math.min(innerWidth-w-8,cx-w/2))+'px';t.style.top=(top-hh-10<8?(y??b.bottom)+14:top-hh-10)+'px'}
function hideTip(){const t=$('stTip');if(t)t.hidden=true;document.querySelectorAll('#stBody .hot').forEach(x=>x.classList.remove('hot'))}

// ---------- Grafieken ----------
function ticks(lo,hi,n,int){const sp=(hi-lo)||1,raw=sp/n,p=10**Math.floor(Math.log10(raw));let s=[1,2,2.5,5,10].map(x=>x*p).find(x=>x>=raw-1e-9);if(int)s=Math.max(1,Math.round(s));
  const a=Math.floor(lo/s+1e-9)*s,out=[];for(let v=a;v<hi+s-1e-9;v+=s)out.push(Math.round(v*1e6)/1e6);return out}
const W=()=>Math.max(260,($('stBody').clientWidth||360)-(innerWidth<640?28:36));
// staafdiagram; series gestapeld
function bars(B,series,fmt,o={}){const w=o.w||W(),h=o.h||176,tot=B.map(b=>sum(series,s=>s.f(b))),mx=Math.max(...tot,0);if(!mx)return '';
  const tk=ticks(0,mx,3,o.int),top=tk[tk.length-1],lab=tk.map(v=>o.ax?o.ax(v):fmt(v)),padL=Math.max(...lab.map(l=>l.length))*6.4+10,pt=18,pb=22,ih=h-pt-pb,iw=w-padL-4,bw=iw/B.length,cw=Math.min(24,bw*.62),y=v=>pt+ih-v/top*ih;
  const ev=Math.max(1,Math.ceil(B.length*36/iw)),mi=tot.indexOf(mx),li=tot.length-1-[...tot].reverse().findIndex(v=>v>0);
  let g=tk.map((v,i)=>`<line class="gr${v?'':' b'}" x1="${padL}" x2="${w}" y1="${y(v)}" y2="${y(v)}"/><text class="ax" x="${padL-7}" y="${y(v)+4}" text-anchor="end">${esc(lab[i])}</text>`).join('');
  B.forEach((b,i)=>{const cx=padL+bw*i+bw/2,x=cx-cw/2;let base=0,m='';const vs=series.map(s=>s.f(b)),last=vs.reduce((a,v,j)=>v>0?j:a,-1);
    vs.forEach((v,j)=>{if(!(v>0))return;let y1=y(base+v),y0=y(base)-(base?2:0);base+=v;if(y0-y1<1)y1=y0-1;const r=j===last?Math.min(4,cw/2,y0-y1):0;
      m+=`<path fill="${series[j].c}" d="M${x} ${y0}V${y1+r}${r?`Q${x} ${y1} ${x+r} ${y1}H${x+cw-r}Q${x+cw} ${y1} ${x+cw} ${y1+r}`:`H${x+cw}`}V${y0}Z"/>`});
    const ti=tipReg(b.t,[...(series.length>1?series.map((s,j)=>[fmt(vs[j]),s.n,s.c]).filter((r,j)=>vs[j]>0):[[fmt(tot[i]),series[0].n]]),...(series.length>1?[[fmt(tot[i]),'samen']]:[]),...(b.x||[])]);
    g+=`<g class="mk" data-tip="${ti}" tabindex="0" role="img" aria-label="${esc(b.t)}: ${esc(fmt(tot[i]))}"><rect class="hit" x="${padL+bw*i}" y="${pt-14}" width="${bw}" height="${ih+14}"/>${m}</g>`;
    if(tot[i]&&(i===mi||i===li)&&(i===li||Math.abs(i-li)*bw>44))g+=`<text class="vl" x="${Math.min(cx,w-16)}" y="${y(tot[i])-6}" text-anchor="middle">${esc(o.cap?o.cap(tot[i]):fmt(tot[i]))}</text>`;
    if((B.length-1-i)%ev===0)g+=`<text class="ax" x="${cx}" y="${h-5}" text-anchor="middle">${esc(b.l)}</text>`});
  return `<svg class="stc" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="group" aria-label="${esc(o.label||'')}">${g}</svg>`}
// lijn door de tijd; inv = lager is beter (tempo), dus snel staat bovenaan
let lines=[];
function line(P,fmt,o={}){const w=o.w||W(),h=o.h||186;if(!P.length)return '';const ys=P.map(p=>p.y);let lo=Math.min(...ys),hi=Math.max(...ys);const pad=(hi-lo)*.12||Math.max(Math.abs(hi)*.08,o.min||1);lo=Math.max(0,lo-pad);hi+=pad;
  let tk=o.step?(()=>{const ss=o.step,s=ss.find(x=>(hi-lo)/x<=4)||ss[ss.length-1],a=Math.floor(lo/s)*s,r=[];for(let v=a;v<hi+s-.001;v+=s)r.push(v);return r})():ticks(lo,hi,3);lo=tk[0];hi=tk[tk.length-1];
  const lab=tk.map(v=>o.ax?o.ax(v):fmt(v)),padL=Math.max(...lab.map(l=>l.length))*6.4+10,pt=18,pb=22,ih=h-pt-pb,x0=+P[0].x,x1=+P[P.length-1].x,pr=18,iw=w-padL-pr,X=v=>x1===x0?padL+iw/2:padL+6+(v-x0)/(x1-x0)*(iw-6),Y=v=>{const f=(v-lo)/((hi-lo)||1);return pt+(o.inv?f:1-f)*ih};
  const c=o.c||'var(--blue)',pts=P.map(p=>[X(+p.x),Y(p.y)]);let g=tk.map((v,i)=>`<line class="gr" x1="${padL}" x2="${w}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="${padL-7}" y="${Y(v)+4}" text-anchor="end">${esc(lab[i])}</text>`).join('');
  if(P.length>1)g+=`<path class="ln" stroke="${c}" d="M${pts.map(p=>p.map(v=>Math.round(v*10)/10).join(' ')).join('L')}"/>`;
  const many=P.length>26;pts.forEach((p,i)=>{if(!many||i===P.length-1)g+=`<circle class="dt" fill="${c}" cx="${p[0]}" cy="${p[1]}" r="${i===P.length-1?5:4}"/>`});
  const l=pts[pts.length-1],lx=Math.min(l[0],w-22),prv=pts[pts.length-2],up=l[1]-10>12&&!(prv&&prv[1]<l[1]-3&&l[0]-prv[0]<40&&l[1]+22<pt+ih);g+=`<text class="vl" x="${lx}" y="${up?l[1]-11:l[1]+20}" text-anchor="middle">${esc(fmt(P[P.length-1].y))}</text>`;
  const bi=ys.indexOf(o.inv?Math.min(...ys):Math.max(...ys));if(P.length>2&&ys[bi]!==ys[ys.length-1]&&Math.abs(pts[bi][0]-l[0])>(pts[bi][1]<l[1]-24?0:60))g+=`<text class="vl" x="${Math.max(padL+14,pts[bi][0])}" y="${pts[bi][1]-11}" text-anchor="middle">${esc(fmt(P[bi].y))}</text>`;
  let px=-99;P.forEach((p,i)=>{if(i&&i<P.length-1&&l[0]-pts[i][0]<48)return;if(pts[i][0]-px<52)return;px=pts[i][0];g+=`<text class="ax" x="${Math.max(padL+10,Math.min(w-20,pts[i][0]))}" y="${h-5}" text-anchor="middle">${p.x.getDate()} ${T.MON[p.x.getMonth()]}</text>`});
  const id=lines.push({pts,tips:P.map(p=>tipReg(p.t,p.r)),pt,ih})-1;
  g+=`<line class="cr" x1="0" x2="0" y1="${pt}" y2="${pt+ih}" visibility="hidden"/><circle class="dt cd" r="6" fill="${c}" visibility="hidden"/>`;
  return `<svg class="stc lc" data-line="${id}" tabindex="0" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc((o.label||'')+': '+P.map(p=>p.t+' '+fmt(p.y)).slice(-8).join(', '))}"><rect class="hit" x="0" y="0" width="${w}" height="${h}"/>${g}</svg>`}
function spark(ys,c,inv){if(ys.length<2)return '<span class="spk"></span>';const lo=Math.min(...ys),hi=Math.max(...ys),f=v=>hi===lo?.5:(v-lo)/(hi-lo),P=ys.map((v,i)=>[3+i/(ys.length-1)*56,4+(inv?f(v):1-f(v))*18]);
  return `<svg class="spk" viewBox="0 0 64 26" width="64" height="26" aria-hidden="true"><path d="M${P.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L')}"/><circle cx="${P[P.length-1][0]}" cy="${P[P.length-1][1]}" r="3.2" fill="${c}"/></svg>`}
const legend=S=>`<div class="stlg">${S.map(s=>`<span><i style="background:${s.c}"></i>${esc(s.n)}</span>`).join('')}</div>`;
const table=(head,rows)=>rows.length?`<details class="sttb"><summary>Cijfers</summary><div class="scroll"><table><thead><tr>${head.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`:'';
const card=(t,body,extra='')=>`<section class="card stcard"><div class="sth"><h3>${t}</h3>${extra}</div>${body}</section>`;
const seg=(name,opts,cur)=>`<div class="seg3" role="group" aria-label="${esc(name)}">${opts.map(([v,l])=>`<button type="button" data-${name}="${esc(v)}" aria-pressed="${v===cur}">${esc(l)}</button>`).join('')}</div>`;
function tile(l,v,o={}){let d='';if(o.prev!=null&&o.cur!=null&&(o.prev||o.cur)){const x=o.cur-o.prev,z=Math.abs(x)<(o.eps||.001);d=`<span class="std${z?'':(o.inv?x<0:x>0)?' up':''}">${z?'gelijk':(x>0?'▲ ':'▼ ')+(o.df||o.f)(Math.abs(x))}</span>`}
  return `<div class="stt"><small>${l}</small><b>${v}</b>${d}${o.sub?`<em>${o.sub}</em>`:''}</div>`}
const prevNote=(R,P)=>P?`<p class="stcmp">▲ en ▼ vergelijken met de ${R.n===4?'4 weken':R.n===13?'3 maanden':'12 maanden'} ervoor.</p>`:'';

// ---------- Weetjes ----------
function kgFun(v){const L=[[120000,'blauwe vinvis','blauwe vinvissen'],[12000,'bus','bussen'],[5000,'olifant','olifanten'],[1500,'auto','auto’s'],[300,'piano','piano’s'],[70,'wasmachine','wasmachines']];const x=L.find(y=>v>=y[0]*1.5)||L.find(y=>v>=y[0]);if(!x)return '';const n=Math.round(v/x[0]);return `zoveel als ${pl(n,x[1],x[2])}`}
function kmFun(v){const n=v/42.195;return n>=1?`${nf(n,1)} marathon${n>=1.05?'s':''}`:n>=.25?`${Math.round(n*100)}% van een marathon`:''}
function streak(all){const has=new Set(all.map(x=>+T.mondayOf(x.d))),S=T.S;let m=T.mondayOf(new Date()),n=0,first=true;const s0=T.mondayOf(T.parseD(S.start));
  for(let k=0;k<600;k++){const w=Math.round((m-s0)/DAY/7),off=S.weeks[w]?.off;if(has.has(+m))n++;else if(!off&&!first)break;first=false;m=addD(m,-7);if(m<s0)break}return n}

// ---------- Overzicht ----------
function vAll(all,R,L,P){const B=bins(R),G=L.filter(x=>x.g),A=L.filter(x=>!x.g),pr=P.length?P:null;
  const vol=sum(G,x=>x.vol),km=sum(A,x=>x.km),sec=sum(L,x=>x.s),sk=streak(all);
  let h=prevNote(R,pr)+`<div class="sttl">${tile('Trainingen',L.length,{cur:L.length,prev:pr?pr.length:null,f:v=>nf(v,0),sub:sk>1?`${sk} weken op rij actief`:''})}
    ${tile('Tijd in beweging',sec?T.fDur(sec):'–',{cur:sec,prev:pr?sum(pr,x=>x.s):null,eps:60,f:T.fDur,sub:sec?'':'Geef je tijd in na een training'})}
    ${tile('Kg verplaatst',vol?kg(vol):'–',{cur:vol,prev:pr?sum(pr,x=>x.vol||0):null,f:kg,sub:kgFun(vol)})}
    ${tile('Afstand',km?nf(km,1)+' km':'–',{cur:km,prev:pr?sum(pr,x=>x.km||0):null,f:v=>nf(v,1)+' km',sub:km?kmFun(km):''})}</div>`;
  h+=card('Je kalender',R.n<=5?cal(R,L):heat(R,L));
  const se=[{n:'Fitness',c:'var(--or)',f:b=>inR(G,b.a,b.b).length},{n:'Activiteiten',c:'var(--blue)',f:b=>inR(A,b.a,b.b).length}].filter(s=>B.some(b=>s.f(b)));
  if(B.length>1)h+=card(`Trainingen per ${perWord(R)}`,(se.length>1?legend(se):'')+bars(B,se,v=>nf(v,0),{int:1,label:'Trainingen per '+perWord(R)})+table([R.n<=14?'Week':'Maand',...se.map(s=>s.n)],B.map(b=>[b.t.replace('Week ',''),...se.map(s=>nf(s.f(b),0))]).reverse()));
  // verdeling
  const M={};L.forEach(x=>{const k=x.g?'gym':'a:'+x.act;(M[k]=M[k]||{k,n:0,s:0,x}).n++;M[k].s+=x.s});const V=Object.values(M).sort((a,b)=>b.n-a.n),mx=V[0]?.n||1;
  h+=card('Wat deed je?',`<div class="strows">${V.map(v=>{const g=v.k==='gym',a=g?null:actOf(v.x.act);return `<button type="button" class="strow" data-view="${esc(v.k)}"><span class="wic2${g?' g':''}" aria-hidden="true">${T.icSvg(g?'gym':T.actIc(a),20)}</span><span class="strm"><span class="strt"><b>${g?'Fitness':esc(a.n)}</b><span>${v.n}×${v.s?' · '+T.fDur(v.s):''}</span></span><span class="stbar"><i style="width:${v.n/mx*100}%;background:${g?'var(--or)':'var(--blue)'}"></i></span></span><span class="stgo" aria-hidden="true">›</span></button>`}).join('')}</div>`);
  const rc=records(all,L);if(rc.length)h+=card(st.p==='all'?'Je records':'Beste van deze periode',`<div class="strec">${rc.map(r=>`<button type="button" data-view="${esc(r.v)}"><span class="stmed${r.best?' gold':''}" aria-hidden="true">${CUP}</span><span><small>${esc(r.l)}</small><b>${esc(r.t)}</b><em>${esc(r.s)}${r.best&&st.p!=='all'?' · beste ooit':''}</em></span></button>`).join('')}</div>`);
  return h}
const CUP='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4h10v5a5 5 0 0 1-10 0zM7 5H4v2a3 3 0 0 0 3 3M17 5h3v2a3 3 0 0 1-3 3M12 14v4M8.5 20h7"/></svg>';
function records(all,L){const out=[],best=(X,f,lo)=>X.reduce((a,x)=>{const v=f(x);return v>0&&(a===null||(lo?v<f(a):v>f(a)))?x:a},null),add=(l,f,tx,v,X=L,Y=all,lo)=>{const x=best(X,f,lo);if(!x)return;const y=best(Y,f,lo);out.push({l,t:tx(x),s:dYear(x.d),v:typeof v==='function'?v(x):v,best:Math.abs(f(x)-f(y))<1e-6})};
  const E=X=>X.filter(x=>x.g).flatMap(s=>s.ex.map(e=>Object.assign({d:s.d},e)));
  add('Zwaarste gewicht',x=>x.kg,x=>`${kg1(x.kg)} · ${exOf(x.e).n}`,x=>'ex:'+x.e,E(L),E(all));
  add('Meeste kg in één training',x=>x.g?x.vol:0,x=>kg(x.vol),x=>'s:'+x.key);
  const by={};L.filter(x=>x.km).forEach(x=>by[x.act]=(by[x.act]||0)+1);
  Object.keys(by).sort((a,b)=>by[b]-by[a]).slice(0,2).forEach(id=>{const a=actOf(id),X=L.filter(x=>x.act===id),Y=all.filter(x=>x.act===id);add('Verste: '+a.n,x=>x.km,x=>T.fDist(a,x.km),'a:'+id,X,Y);add('Snelste: '+a.n,x=>x.km&&x.s?x.s/x.km:0,x=>T.fPace(a,x.km,x.s),'a:'+id,X,Y,true)});
  return out.slice(0,6)}
const tipList=X=>X.map(x=>[x.g?x.n:x.n,x.g?kg(x.vol):[x.km?T.fDist(actOf(x.act),x.km):'',x.s?T.fDur(x.s):''].filter(Boolean).join(' · '),x.g?'var(--or)':'var(--blue)']);
function offAt(d){const S=T.S,w=Math.round((T.mondayOf(d)-T.mondayOf(T.parseD(S.start)))/DAY/7);return S.weeks[w]?.off?(S.weeks[w].note||'Verlof'):window.CAL?.block(d)?.n||''}
function cal(R,L){const today=+day0(new Date());let h=`<div class="stcal">${T.DAYS.map(d=>`<small>${d.slice(0,2)}</small>`).join('')}`;
  for(let k=0;k<R.n*7;k++){const d=addD(R.from,k),X=L.filter(x=>+x.d===+d),f=+d>today,of=offAt(d),ti=f?-1:tipReg(dLong(d),X.length?tipList(X):[[of||'Geen training','']]);
    h+=`<button type="button" class="stday${X.length?' on':''}${+d===today?' now':''}${of?' off':''}" ${f?'disabled':`data-tip="${ti}"`} aria-label="${dLong(d)}: ${X.length?esc(X.map(x=>x.n).join(', ')):of||'geen training'}"><span>${d.getDate()}</span><span class="stic">${X.slice(0,2).map(x=>`<em class="wic${x.g?' g':''}">${T.icSvg(x.g?'gym':T.actIc(actOf(x.act)),15)}</em>`).join('')}${X.length>2?`<em class="wmore">+${X.length-2}</em>`:''}</span></button>`}
  return h+'</div>'}
function heat(R,L){const n=R.n,C=Math.max(13,Math.min(22,Math.floor((W()-24)/n)-3)),g=3,w=24+n*(C+g),h=18+7*(C+g),today=+day0(new Date()),M={};L.forEach(x=>(M[+x.d]=M[+x.d]||[]).push(x));let s='',lm=-1,lx=-99;
  ['ma','wo','vr','zo'].forEach((t,i)=>s+=`<text class="ax" x="0" y="${18+i*2*(C+g)+C*.72}">${t}</text>`);
  for(let k=0;k<n;k++){const m=addD(R.from,k*7),x=24+k*(C+g);if(m.getMonth()!==lm&&x-lx>30){lm=m.getMonth();lx=x;s+=`<text class="ax" x="${x}" y="11">${T.MON[lm]}</text>`}
    for(let i=0;i<7;i++){const d=addD(m,i);if(+d>today)break;const X=M[+d]||[],of=offAt(d),q=Math.min(3,X.length);s+=`<rect class="hc${of&&!q?' off':''}" data-q="${q}" data-tip="${tipReg(dLong(d),X.length?tipList(X):[[of||'Geen training','']])}" x="${x}" y="${18+i*(C+g)}" width="${C}" height="${C}" rx="4"><title>${dLong(d)}: ${X.length||'geen'} training${X.length===1?'':'en'}</title></rect>`}}
  return `<div class="scroll stheat"><svg class="stc" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="Kalender met trainingen per dag">${s}</svg></div><div class="sthl"><span>Trainingen per dag</span>${[0,1,2,3].map(q=>`<span class="hl"><i class="hq" data-q="${q}"></i>${q===3?'3+':q}</span>`).join('')}</div>`}

// ---------- Fitness ----------
function musSets(G){const M={};G.forEach(s=>s.ex.forEach(x=>{const m=exOf(x.e);(m.pm||[]).forEach(k=>M[k]=(M[k]||0)+x.n);(m.sm||[]).forEach(k=>{if(!(m.pm||[]).includes(k))M[k]=(M[k]||0)+x.n*.5})}));return M}
function vGym(all,R,L,P){let G=L.filter(x=>x.g),PG=P.filter(x=>x.g);const ids=[...new Map(all.filter(x=>x.g).map(x=>[x.set,x.n])).entries()];if(st.set&&!ids.some(x=>x[0]===st.set))st.set='';
  if(st.set){G=G.filter(x=>x.set===st.set);PG=PG.filter(x=>x.set===st.set)}const pr=PG.length?PG:null,B=bins(R);
  let h=ids.length>1?`<div class="stsub"><label>Set <select data-set1="1"><option value="">Alle sets</option>${ids.map(([k,n])=>`<option value="${esc(k)}" ${k===st.set?'selected':''}>${esc(T.setById(k)?.name||n)}</option>`).join('')}</select></label></div>`:'';
  if(!G.length)return h+empty('Nog geen fitness in deze periode','Start een fitnesstraining op Vandaag en vink je sets af.');
  const vol=sum(G,x=>x.vol),D=G.filter(x=>x.s),sets=sum(G,x=>x.sets);
  h+=prevNote(R,pr)+`<div class="sttl">${tile('Trainingen',G.length,{cur:G.length,prev:pr?pr.length:null,f:v=>nf(v,0)})}${tile('Kg verplaatst',kg(vol),{cur:vol,prev:pr?sum(pr,x=>x.vol):null,f:kg,sub:kgFun(vol)})}${tile('Sets',nf(sets,0),{cur:sets,prev:pr?sum(pr,x=>x.sets):null,f:v=>nf(v,0)})}${D.length?tile('Gemiddelde duur',T.fDur(sum(D,x=>x.s)/D.length)):tile('Kg per training',kg(vol/G.length),{cur:vol/G.length,prev:pr?sum(pr,x=>x.vol)/pr.length:null,f:kg})}</div>`;
  if(B.length>1)h+=card(`Kg verplaatst per ${perWord(R)}`,bars(B,[{n:'verplaatst',c:'var(--or)',f:b=>sum(inR(G,b.a,b.b),x=>x.vol)}],v=>nf(v,0)+' kg',{ax:v=>v>=10000?nf(v/1000,0)+'k':nf(v,0),cap:v=>v>=10000?nf(v/1000,1)+'k':nf(v,0),label:'Kg verplaatst per '+perWord(R)})+table([R.n<=14?'Week':'Maand','Kg','Trainingen'],B.map(b=>[b.t.replace('Week ',''),nf(sum(inR(G,b.a,b.b),x=>x.vol),0),inR(G,b.a,b.b).length]).reverse()));
  // spieren
  const M=musSets(G),mx=Math.max(...Object.values(M),1),H={};for(const k in M)H[k]=.22+.78*M[k]/mx;const rows=Object.entries(M).sort((a,b)=>b[1]-a[1]),MG=window.MF.groups,nm=k=>MG.find(g=>g.k===k)?.n||k,zero=MG.filter(g=>!M[g.k]&&g.k!=='nek'&&g.k!=='scheen');
  if(st.mus&&!M[st.mus]&&!MG.some(g=>g.k===st.mus))st.mus='';
  h+=card('Getrainde spieren',`<div class="stmus"><div class="stfig" id="stFig">${window.MF.svg([],[],{crop:false,both:true,pick:true,labels:true,gap:14,heat:H,title:'Hoe roder, hoe meer sets. Tik op een spier om je oefeningen te filteren.'})}</div>
    <div class="strows mini">${(st.more?rows:rows.slice(0,6)).map(([k,v])=>`<button type="button" class="strow" data-mus="${k}" aria-pressed="${st.mus===k}"><span class="strm"><span class="strt"><b>${esc(nm(k))}</b><span>${nf(v,1)} sets</span></span><span class="stbar"><i style="width:${v/mx*100}%;background:#d63b2f"></i></span></span></button>`).join('')}${rows.length>6?`<button type="button" class="linkb" data-more="1">${st.more?'Minder tonen':`Alle ${rows.length} spiergroepen`}</button>`:''}</div></div>
    ${zero.length&&!st.set?`<p class="stnote">Niet aan bod gekomen: ${esc(zero.map(g=>g.n.toLowerCase()).join(', '))}.</p>`:''}`);
  // oefeningen
  const E={};G.forEach(s=>s.ex.forEach(x=>(E[x.e]=E[x.e]||[]).push(Object.assign({d:s.d},x))));let X=Object.entries(E).map(([e,l])=>({e:+e,m:exOf(+e),l}));if(st.mus)X=X.filter(x=>(x.m.pm||[]).includes(st.mus)||(x.m.sm||[]).includes(st.mus));X.sort((a,b)=>b.l.length-a.l.length||a.m.n.localeCompare(b.m.n));
  h+=`<div id="stEx">`+card('Oefeningen',(st.mus?`<button type="button" class="chip stclr" data-mus="${st.mus}" aria-pressed="true">${esc(nm(st.mus))} <span aria-hidden="true">×</span></button>`:'')+(X.length?`<div class="strows">${X.map(x=>{const a=x.l[0].kg,z=x.l[x.l.length-1].kg,d=Math.round((z-a)*100)/100;return `<button type="button" class="strow ex" data-view="ex:${x.e}"><span class="setfig sm" aria-hidden="true">${(x.m.pm||[]).length?window.MF.svg(x.m.pm,x.m.sm,{gap:6}):''}</span><span class="strm"><b>${esc(x.m.n)}</b><small>${x.l.length}× gedaan</small></span>${spark(x.l.map(y=>y.kg),'var(--or)')}<span class="stkg"><b>${kg1(z)}</b><small class="${d>0?'up':''}">${d?(d>0?'▲ ':'▼ ')+kg1(Math.abs(d)):'gelijk'}</small></span></button>`}).join('')}</div>`:'<p class="stnote">Geen oefeningen voor deze spier in deze periode.</p>'))+'</div>';
  h+=sessList(G.slice().reverse());return h}
function sessList(G){const A=st.allS?G:G.slice(0,5);return card('Trainingen',`<div class="strows">${A.map(s=>`<button type="button" class="strow" data-view="s:${s.key}"><span class="stdt"><b>${s.d.getDate()}</b><small>${T.MON[s.d.getMonth()]}</small></span><span class="strm"><b>${esc(s.n)}</b><small>${[pl(s.ex.length,'oefening','oefeningen'),pl(s.sets,'set','sets'),s.s?T.fDur(s.s):''].filter(Boolean).join(' · ')}</small></span><span class="stkg"><b>${kg(s.vol)}</b></span><span class="stgo" aria-hidden="true">›</span></button>`).join('')}</div>${G.length>5?`<button type="button" class="linkb" data-alls="1">${st.allS?'Minder tonen':`Alle ${G.length} trainingen`}</button>`:''}`)}
const rt=r=>r?`<span class="strt2 ${r}">${T.RT[r][0]}</span>`:'';
// één oefening
function vEx(all,R,L,id){const m=exOf(id),get=Y=>Y.filter(x=>x.g).flatMap(s=>s.ex.filter(x=>x.e===id).map(x=>Object.assign({d:s.d,key:s.key,sn:s.n},x))),X=get(L),A=get(all);
  let h=back('gym','Fitness')+`<div class="sthd"><span class="setfig" aria-hidden="true">${(m.pm||[]).length?window.MF.svg(m.pm,m.sm,{gap:8}):''}</span><div><h3>${esc(m.n)}</h3><small>${esc(window.MF.names(m.pm||[]).join(', '))}</small></div></div>`;
  if(!X.length)return h+empty('Niet gedaan in deze periode',A.length?`Laatst gedaan op ${dYear(A[A.length-1].d)}. Kies een langere periode.`:'');
  const a=X[0],z=X[X.length-1],mx=X.reduce((p,x)=>x.kg>p.kg?x:p),vol=sum(X,x=>x.vol),met=st.met.ex||'kg',d=z.kg-a.kg;
  h+=`<div class="sttl">${tile('Nu',kg1(z.kg),{sub:esc(z.det)})}${tile('Vooruitgang',d?(d>0?'+':'−')+kg1(Math.abs(d)):'–',{sub:X.length>1?`sinds ${dYear(a.d)}`:'vanaf je tweede keer'})}${tile('Zwaarste',kg1(mx.kg),{sub:dYear(mx.d)})}${tile('Kg verplaatst',kg(vol),{sub:`in ${pl(X.length,'training','trainingen')}`})}</div>`;
  const row=x=>[[kg1(x.kg),x.det],...(x.vol?[[kg(x.vol),'verplaatst']]:[]),...(x.rate?[[T.RT[x.rate][0],'']]:[])];
  h+=card('Verloop',seg('mex',[['kg','Gewicht'],['vol','Kg verplaatst']],met)+line(X.map(x=>({x:x.d,y:met==='kg'?x.kg:x.vol,t:dLong(x.d),r:row(x)})),met==='kg'?kg1:v=>nf(v,0)+' kg',{c:'var(--or)',ax:v=>nf(v,1),min:5,label:m.n})+(X.length<2?'<p class="stnote">Na je volgende training zie je hier een lijn.</p>':''));
  const V=X.slice().reverse();
  return h+card('Per training',`<div class="strows">${V.slice(0,st.allS?1e4:8).map((x,i)=>{const Y=V;const p=Y[i+1],q=p?x.kg-p.kg:0;return `<button type="button" class="strow" data-view="s:${x.key}"><span class="stdt"><b>${x.d.getDate()}</b><small>${T.MON[x.d.getMonth()]}</small></span><span class="strm"><b>${kg1(x.kg)}${q?` <small class="${q>0?'up':''}">${q>0?'▲':'▼'} ${kg1(Math.abs(q))}</small>`:''}</b><small>${esc(x.det)} · ${kg(x.vol)}</small></span>${rt(x.rate)}<span class="stgo" aria-hidden="true">›</span></button>`}).join('')}</div>${V.length>8?`<button type="button" class="linkb" data-alls="1">${st.allS?'Minder tonen':`Alle ${V.length} keer`}</button>`:''}`)}
// één training
function vSess(all,key){const s=all.find(x=>x.key===key);if(!s)return back('gym','Fitness')+empty('Deze training is er niet meer','');const G=all.filter(x=>x.g&&x.d<s.d),pv=e=>{for(let i=G.length-1;i>=0;i--){const x=G[i].ex.find(y=>y.e===e);if(x)return x}return null};
  const P=all.filter(x=>x.g&&x.set===s.set&&x.d<s.d).pop();
  return back(st.from||'gym',st.from?.startsWith('ex:')?exOf(+st.from.slice(3)).n:'Fitness')+`<div class="sthd"><span class="wic2 g big" aria-hidden="true">${T.icSvg('gym',26)}</span><div><h3>${esc(s.n)}</h3><small>${T.DAYS[(s.d.getDay()+6)%7]} ${dYear(s.d)}</small></div></div>
  <div class="sttl">${tile('Kg verplaatst',kg(s.vol),P?{cur:s.vol,prev:P.vol,f:kg,sub:'t.o.v. vorige keer'}:{sub:kgFun(s.vol)})}${tile('Sets',s.sets,{sub:pl(s.ex.length,'oefening','oefeningen')})}${s.s?tile('Duur',T.fDur(s.s)):''}</div>`
  +card('Oefeningen',`<div class="strows">${s.ex.map(x=>{const m=exOf(x.e),p=pv(x.e),q=p?Math.round((x.kg-p.kg)*100)/100:0;return `<button type="button" class="strow ex" data-view="ex:${x.e}"><span class="setfig sm" aria-hidden="true">${(m.pm||[]).length?window.MF.svg(m.pm,m.sm,{gap:6}):''}</span><span class="strm"><b>${esc(m.n)}</b><small>${esc(x.det)} ${rt(x.rate)}</small></span><span class="stkg"><b>${kg1(x.kg)}</b><small class="${q>0?'up':''}">${p?q?(q>0?'▲ ':'▼ ')+kg1(Math.abs(q)):'gelijk':'eerste keer'}</small></span></button>`}).join('')}</div>`)}
const back=(v,l)=>`<button type="button" class="stback" data-view="${esc(v)}"><span aria-hidden="true">‹</span> ${esc(l)}</button>`;

// ---------- Activiteit ----------
function vAct(all,R,L,P,id){const a=actOf(id),X=L.filter(x=>x.act===id),PX=P.filter(x=>x.act===id),pr=PX.length?PX:null,K=T.logK(a),dist=X.some(x=>x.km)||T.logMode(a)==='dist',B=bins(R),km=sum(X,x=>x.km),sec=sum(X,x=>x.s);
  if(!X.length)return empty(`Geen ${esc(a.n.toLowerCase())} in deze periode`,'Kies een langere periode of vink de activiteit af op Vandaag.');
  const C=X.filter(x=>x.km&&x.s),ck=sum(C,x=>x.km),cs=sum(C,x=>x.s),PC=(pr||[]).filter(x=>x.km&&x.s),pk=sum(PC,x=>x.km),ps=sum(PC,x=>x.s),sp=K.p==='kmu',pv=(k,s)=>sp?k/(s/3600):s/k,fp=v=>sp?nf(v,1)+' km/u':K.p==='100'?T.fClock(v/10)+' /100 m':K.p==='500'?T.fClock(v/2)+' /500 m':T.fClock(v)+' /km',H=X.filter(x=>x.hr),ts=X.filter(x=>x.s);
  let h=prevNote(R,pr)+`<div class="sttl">${tile('Keer',X.length,{cur:X.length,prev:pr?pr.length:null,f:v=>nf(v,0)})}${dist?tile('Afstand',km?T.fDist(a,km):'–',{cur:km,prev:pr?sum(pr,x=>x.km):null,f:v=>T.fDist(a,v),sub:X.some(x=>x.km)?`gem. ${T.fDist(a,km/X.filter(x=>x.km).length)}`:''}):''}${tile('Tijd',sec?T.fDur(sec):'–',{cur:sec,prev:pr?sum(pr,x=>x.s):null,eps:60,f:T.fDur,sub:ts.length?`gem. ${T.fDur(sec/ts.length)}`:''})}${dist?tile(sp?'Gemiddelde snelheid':'Gemiddeld tempo',C.length?fp(pv(ck,cs)):'–',C.length&&PC.length?{cur:pv(ck,cs),prev:pv(pk,ps),inv:!sp,eps:sp?.05:1,f:v=>sp?nf(v,1)+' km/u':T.fClock(v),sub:H.length?`gem. ${nf(sum(H,x=>x.hr)/H.length,0)} bpm`:''}:{sub:H.length?`gem. ${nf(sum(H,x=>x.hr)/H.length,0)} bpm`:''}):H.length?tile('Hartslag',nf(sum(H,x=>x.hr)/H.length,0)+' bpm',{sub:'gemiddeld'}):''}</div>`;
  const miss=X.filter(x=>!x.km&&!x.s);if(miss.length&&T.logMode(a)!=='none')h+=`<p class="stwarn">${miss.length===X.length?`Nog geen ${dist?'afstand en tijd':'tijd'} ingegeven.`:`Bij ${pl(miss.length,'keer','keer')} ontbreken de gegevens.`} Vul ze onderaan aan, dan tellen ze mee.</p>`;
  const opts=[...(km?[['km','Afstand']]:[]),...(C.length?[['p',sp?'Snelheid':'Tempo']]:[]),...(sec?[['s','Tijd']]:[]),...(H.length>1?[['hr','Hartslag']]:[])];
  if(opts.length){let met=st.met[id]||opts[0][0];if(!opts.some(o=>o[0]===met))met=opts[0][0];const tr=x=>[...(x.km?[[T.fDist(a,x.km),'']]:[]),...(x.s?[[T.fClock(x.s),'']]:[]),...(x.km&&x.s?[[T.fPace(a,x.km,x.s),'']]:[]),...(x.hr?[[x.hr+' bpm','']]:[])],lp=(Y,y)=>Y.map(x=>({x:x.d,y:y(x),t:dLong(x.d),r:tr(x)}));let c='',t='',u=K.u==='m'?1000:1,fd=v=>K.u==='m'?nf(v,0)+' m':nf(v,1)+' km';
    const per=(f,fmt,o)=>B.length>1?bars(B,[{n:'',c:'var(--blue)',f:b=>sum(inR(X,b.a,b.b),f)}],fmt,o):'';
    if(met==='km'){c=per(x=>x.km*u,fd,{ax:v=>nf(v,1),cap:v=>nf(v,1),label:'Afstand'});t=`${K.u==='m'?'Meter':'Kilometer'} per ${perWord(R)}`}
    if(met==='s'){c=per(x=>x.s/60,v=>T.fDur(v*60),{ax:v=>nf(v,0),cap:v=>nf(v,0),label:'Tijd'});t=`Minuten per ${perWord(R)}`}
    if(met==='p'){c=line(lp(C,x=>pv(x.km,x.s)),v=>sp?nf(v,1)+' km/u':T.fClock(K.p==='100'?v/10:K.p==='500'?v/2:v),{inv:!sp,ax:v=>sp?nf(v,1):T.fClock(K.p==='100'?v/10:K.p==='500'?v/2:v),step:sp?null:[10,15,30,60,120,300,600],min:sp?2:20,label:'Tempo'});t=sp?'Snelheid per keer, in km/u':`Tempo per keer, in min ${K.p==='100'?'/100 m':K.p==='500'?'/500 m':'/km'}. Hoger is sneller.`}
    if(met==='hr'){c=line(lp(H,x=>x.hr),v=>nf(v,0)+' bpm',{ax:v=>nf(v,0),min:8,label:'Hartslag'});t='Gemiddelde hartslag per keer'}
    h+=card('Verloop',(opts.length>1?seg('mact',opts,met):'')+`<p class="stcap">${t}</p>`+c+(['km','s'].includes(met)?table([R.n<=14?'Week':'Maand','Keer',...(dist?['Afstand']:[]),'Tijd'],B.map(b=>{const Y=inR(X,b.a,b.b);return [b.t.replace('Week ',''),Y.length,...(dist?[T.fDist(a,sum(Y,x=>x.km))]:[]),sum(Y,x=>x.s)?T.fDur(sum(Y,x=>x.s)):'–']}).reverse()):''))}
  // records
  const rc=[],add=(l,Y,f,tx,lo)=>{const Z=Y.filter(x=>f(x)>0);if(!Z.length)return;const x=Z.reduce((p,q)=>(lo?f(q)<f(p):f(q)>f(p))?q:p),W0=all.filter(q=>q.act===id&&f(q)>0).reduce((p,q)=>(lo?f(q)<f(p):f(q)>f(p))?q:p);rc.push({l,t:tx(x),s:dYear(x.d),best:x.key===W0.key})};
  if(dist){add('Verste',X,x=>x.km,x=>T.fDist(a,x.km));add('Snelste',X,x=>x.km&&x.s?x.s/x.km:0,x=>T.fPace(a,x.km,x.s),true);if(K.p==='km')[5,10].forEach(n=>add(`Snelste over ${n} km of meer`,X,x=>x.km>=n&&x.s?x.s/x.km:0,x=>T.fPace(a,x.km,x.s),true))}
  add('Langste',X,x=>x.s,x=>T.fDur(x.s));
  if(rc.length>1&&X.length>1)h+=card(st.p==='all'?'Je records':'Beste van deze periode',`<div class="strec">${rc.map(r=>`<div><span class="stmed${r.best?' gold':''}" aria-hidden="true">${CUP}</span><span><small>${esc(r.l)}</small><b>${esc(r.t)}</b><em>${esc(r.s)}${r.best&&st.p!=='all'?' · beste ooit':''}</em></span></div>`).join('')}</div>`);
  const Y=X.slice().reverse(),Z=st.allS?Y:Y.slice(0,8);
  return h+card('Per keer',`<div class="strows">${Z.map(x=>{const tx=x.km||x.s||x.hr,can=!!T.actById(id),gu=a.plan?.unit||'km',dn=x.goal?(gu==='km'?x.km:x.s/60)>=x.goal:false;return `<button type="button" class="strow" ${can?`data-edit="${x.w}|${x.i}|${esc(x.tid)}"`:'disabled'}><span class="stdt"><b>${x.d.getDate()}</b><small>${T.MON[x.d.getMonth()]}</small></span><span class="strm">${tx?`<b>${esc([x.km?T.fDist(a,x.km):'',x.s?(x.km?T.fClock(x.s):T.fDur(x.s)):''].filter(Boolean).join(' in '))||x.hr+' bpm'}</b><small>${esc([T.fPace(a,x.km,x.s),x.hr&&(x.km||x.s)?x.hr+' bpm':'',x.goal?`doel ${nf(x.goal,1)} ${gu}${dn?' ✓':''}`:'',x.note].filter(Boolean).join(' · '))}</small>`:`<b class="mutb">Gedaan</b><small class="bl">+ Gegevens ingeven</small>`}</span>${can?`<span class="stgo pen" aria-hidden="true">${T.PEN}</span>`:''}</button>`}).join('')}</div>${Y.length>8?`<button type="button" class="linkb" data-alls="1">${st.allS?'Minder tonen':`Alle ${Y.length} keer`}</button>`:''}`)}
const empty=(t,s)=>`<div class="card stempty"><svg viewBox="0 0 120 70" width="150" height="88" aria-hidden="true"><path d="M8 62h104" stroke="var(--line)" stroke-width="2" stroke-linecap="round"/><rect x="18" y="44" width="14" height="18" rx="3" fill="var(--blue)" opacity=".25"/><rect x="40" y="34" width="14" height="28" rx="3" fill="var(--blue)" opacity=".45"/><rect x="62" y="40" width="14" height="22" rx="3" fill="var(--or)" opacity=".55"/><rect x="84" y="18" width="14" height="44" rx="3" fill="var(--or)"/><path d="M16 32 44 20 68 26 96 6" fill="none" stroke="var(--blue)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg><b>${t}</b>${s?`<p>${s}</p>`:''}</div>`;

// ---------- Pagina ----------
function render(){if(T.page()!=='statistieken')return;tips=[];lines=[];hideTip();const all=sessions(),R=range(all),L=inR(all,R.from,R.to),P=R.pf&&all.length&&T.mondayOf(all[0].d)<=R.pf?inR(all,R.pf,R.pt):[];
  const cnt={};all.forEach(x=>{if(!x.g)cnt[x.act]=(cnt[x.act]||0)+1});const acts=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]),hasG=all.some(x=>x.g);
  if(!/^(all|gym|ex:\d+|s:.+|a:.+)$/.test(st.v)||st.v.startsWith('a:')&&!cnt[st.v.slice(2)]||st.v!=='all'&&!all.length)st.v='all';
  const top=/^(ex|s):/.test(st.v)?'gym':st.v,sx=$('stFilters').querySelector('.stviews')?.scrollLeft||0;
  $('stFilters').hidden=!all.length;
  $('stFilters').innerHTML=`<div class="seg3 per" role="group" aria-label="Periode">${PER.map(([k,l])=>`<button type="button" data-per="${k}" aria-pressed="${k===st.p}">${l}</button>`).join('')}</div>
    <div class="stviews scroll" role="group" aria-label="Onderdeel">${[['all','Overzicht',''],...(hasG?[['gym','Fitness','gym']]:[]),...acts.map(id=>['a:'+id,actOf(id).n,T.actIc(actOf(id))])].map(([k,l,ic])=>`<button type="button" class="stv" data-view="${esc(k)}" aria-pressed="${k===top}">${ic?T.icSvg(ic,18):''}${esc(l)}</button>`).join('')}</div>`;
  const vs=$('stFilters').querySelector('.stviews'),ac=vs.querySelector('[aria-pressed=true]');vs.scrollLeft=sx;if(ac&&(ac.offsetLeft<vs.scrollLeft||ac.offsetLeft+ac.offsetWidth>vs.scrollLeft+vs.clientWidth))vs.scrollLeft=ac.offsetLeft-(vs.clientWidth-ac.offsetWidth)/2;
  let h;if(!all.length)h=empty('Nog niets om te tonen','Vink op Vandaag een training af. Daarna zie je hier je trainingen, gewichten, afstanden en tijden.');
  else if(st.v==='gym')h=vGym(all,R,L,P);else if(st.v.startsWith('ex:'))h=vEx(all,R,L,+st.v.slice(3));else if(st.v.startsWith('s:'))h=vSess(all,st.v.slice(2));else if(st.v.startsWith('a:'))h=vAct(all,R,L,P,st.v.slice(2));
  else h=L.length?vAll(all,R,L,P):empty('Geen trainingen in deze periode','Kies een langere periode.');
  const open=[...document.querySelectorAll('#stBody details')].map(d=>d.open);$('stBody').innerHTML=h;if(render.v===st.v)[...document.querySelectorAll('#stBody details')].forEach((d,i)=>d.open=!!open[i]);render.v=st.v;
  const ht=document.querySelector('.stheat');if(ht)ht.scrollLeft=ht.scrollWidth}
const el=document.querySelector('[data-page=statistieken]');
el.addEventListener('click',e=>{const b=e.target.closest('[data-per],[data-view],[data-mex],[data-mact],[data-mus],[data-more],[data-alls],[data-edit]');
  if(!b){const p=e.target.closest('#stFig [data-g]');if(p){mus(p.dataset.g)}return}const D=b.dataset;
  if(D.per){st.p=D.per;keep();render();return}
  if(D.view){const sub=/^(ex|s):/.test(D.view);if(sub&&!/^s:/.test(st.v))st.from=st.v;if(!sub){st.allS=false;st.more=false;if(D.view!=='gym')st.mus=''}const y=scrollY,pv=st.v;if(!sub&&/^(ex|s):/.test(pv)&&D.view==='gym'){st.v=D.view;render();scrollTo(0,render.y||0);return}if(sub&&pv==='gym')render.y=y;st.v=D.view;render();scrollTo(0,0);return}
  if(D.mex){st.met.ex=D.mex;keep();render();return}
  if(D.mact){st.met[st.v.slice(2)]=D.mact;keep();render();return}
  if(D.mus){mus(D.mus);return}
  if(D.more){st.more=!st.more;render();return}
  if(D.alls){st.allS=!st.allS;render();return}
  if(D.edit){const [w,i,t]=D.edit.split('|');T.openLog(+w,+i,t)}});
function mus(k){st.mus=st.mus===k?'':k;render();if(st.mus)$('stEx')?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
el.addEventListener('change',e=>{if(e.target.dataset.set1){st.set=e.target.value;render()}});
// aanwijzen of aantikken toont de cijfers
const hover=(x,cx,cy)=>{const m=x.closest?.('#stBody [data-tip]');if(m){hideTip();m.classList.add('hot');showTip(+m.dataset.tip,m);return true}const s=x.closest?.('#stBody svg.lc');if(s){near(s,cx);return true}return false};
function near(s,cx,idx){const D=lines[+s.dataset.line];if(!D)return;const b=s.getBoundingClientRect(),k=b.width/s.viewBox.baseVal.width;let j=idx;if(j===undefined){const x=(cx-b.left)/k;j=D.pts.reduce((a,p,i)=>Math.abs(p[0]-x)<Math.abs(D.pts[a][0]-x)?i:a,0)}s.dataset.i=j;
  const p=D.pts[j],c=s.querySelector('.cr'),d=s.querySelector('.cd');c.setAttribute('x1',p[0]);c.setAttribute('x2',p[0]);d.setAttribute('cx',p[0]);d.setAttribute('cy',p[1]);c.setAttribute('visibility','visible');d.setAttribute('visibility','visible');showTip(D.tips[j],s,b.left+p[0]*k,b.top+p[1]*k)}
const unline=()=>document.querySelectorAll('#stBody .cr,#stBody .cd').forEach(x=>x.setAttribute('visibility','hidden'));
el.addEventListener('pointermove',e=>{if(e.pointerType==='touch'&&!e.target.closest('svg.lc'))return;if(!hover(e.target,e.clientX)&&e.pointerType!=='touch'){hideTip();unline()}});
el.addEventListener('pointerdown',e=>{if(!hover(e.target,e.clientX)){hideTip();unline()}});
el.addEventListener('pointerleave',()=>{hideTip();unline()});
el.addEventListener('focusin',e=>{if(!e.target.matches(':focus-visible'))return;const m=e.target.closest('[data-tip]');if(m)hover(m);else if(e.target.matches('svg.lc')){const D=lines[+e.target.dataset.line];near(e.target,0,D.pts.length-1)}});
el.addEventListener('focusout',()=>{hideTip();unline()});
el.addEventListener('keydown',e=>{const s=e.target.closest?.('svg.lc');if(!s||!/^Arrow(Left|Right)$/.test(e.key))return;e.preventDefault();const D=lines[+s.dataset.line];near(s,0,Math.max(0,Math.min(D.pts.length-1,(+s.dataset.i||0)+(e.key==='ArrowRight'?1:-1))))});
addEventListener('scroll',()=>{hideTip();unline()},{passive:true});
let rw=innerWidth,rz;addEventListener('resize',()=>{if(innerWidth===rw)return;rw=innerWidth;clearTimeout(rz);rz=setTimeout(render,150)});
addEventListener('hashchange',()=>{hideTip();if(T.page()==='statistieken'&&/^(ex|s):/.test(st.v)){st.v='gym';render()}});
window.STATS={render,sessions};render();
})();
