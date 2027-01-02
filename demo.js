// Testdata: maakt een kopie van je gegevens met ongeveer 2,5 jaar verzonnen trainingen ervoor.
// Je eigen gegevens worden hier nooit gewijzigd; de kopie staat apart in 'training-demo'.
// DEMOX zoekt wat je in testmodus op je eigen weken afvinkte en kan het meenemen naar je eigen gegevens.
window.DEMO=function(R,H){
  const N=130,DAY=864e5,S=JSON.parse(JSON.stringify(R));delete S.seen;delete S.run;let r=20270102;const rnd=()=>(r=(r*16807)%2147483647)/2147483647,pick=L=>L[Math.floor(rnd()*L.length)],rr=(a,b)=>a+rnd()*(b-a),r1=x=>Math.round(x*10)/10;
  // 1. eigen weken opschuiven, zodat er plaats is voor de testweken
  const sh=o=>{const n={};for(const k in o||{})n[k.replace(/^w(\d+)/,(_,w)=>'w'+(+w+N))]=o[k];return n};
  ['checks','kg','rate','log','extra','rm','skip','rmTasks','addEx','xs','ps','tmo','skipPlan','hist','cfok'].forEach(k=>S[k]=sh(S[k]));
  const s0=H.mondayOf(H.parseD(R.start)),st=new Date(s0);st.setDate(st.getDate()-N*7);S.start=H.ymd(st);S.z=N;S.week=null;
  const today=new Date();today.setHours(0,0,0,0);
  // 2. wat is er om mee te trainen
  const act=ic=>S.acts.find(a=>H.actIc(a)===ic)?.id,A={run:act('run'),bike:act('bike'),spin:act('spin'),bad:act('bad')||act('badminton')||S.acts.find(a=>/badminton/i.test(a.n))?.id,swim:act('swim'),walk:act('walk'),core:act('core')};
  const used=[...new Set(S.tpls.flatMap(t=>t.days.flat().map(x=>x.type)).filter(t=>/^gym:/.test(t)&&S.sets.some(s=>'gym:'+s.id===t&&s.ex.length)))],all=S.sets.filter(s=>s.ex.length).map(s=>'gym:'+s.id);
  const gym=[...new Set([...used,...all])].slice(0,2);if(!gym.length)gym.push('gym:all');const g2=gym[1]||gym[0];
  const LB=id=>S.lib.find(x=>x.id===id),exs=t=>(t==='gym:all'?S.lib.map(x=>x.id):S.sets.find(s=>'gym:'+s.id===t).ex).filter(LB);
  const end={},step={};S.lib.forEach((m,i)=>{step[m.id]=+m.step||5;const k=+m.kg;end[m.id]=k>0?Math.max(k,step[m.id]*2):20+((i*7)%6)*5});
  const kgAt=(e,w)=>{const s=step[e],p=.5+.5*Math.pow(w/N,.75),dip=w%26<2&&w>10?.92:1;return Math.max(s,Math.round(end[e]*p*dip/s)*s)};
  // 3. weken maken
  const W=[],cal=[];let since=0;
  for(let w=0;w<N;w++){const m=new Date(st);m.setDate(m.getDate()+w*7);const mo=m.getMonth(),da=m.getDate(),d=[[],[],[],[],[],[],[]];
    const off=mo===1&&da>=8&&da<15?'Skivakantie (test)':mo===6&&da>=8&&da<22?'Zomervakantie (test)':mo===11&&da>=22&&da<29?'Kerstverlof (test)':mo===10&&da<8&&m.getFullYear()%2===0?'Ziek (test)':'';
    if(off){W.push({days:d,rw:true,off:1,note:off});since=0;continue}
    const rw=++since>=4;if(rw)since=0;let u=1;const put=(i,t)=>{if(t&&!/undefined/.test(t))d[i].push({u:u++,type:t})},a=k=>A[k]?'a:'+A[k]:'',summer=mo>=3&&mo<=8;
    if(!rw)put(0,a('spin'));put(0,gym[0]);put(1,a('run'));put(2,rw?a('walk')||a('run'):g2);put(3,a('bad'));if(!rw&&w%2)put(4,a('core'));put(5,summer&&w%2?a('bike'):a('run'));if(!summer&&w%3===0)put(6,a('swim'));else if(w%4===1)put(6,a('bad'));if(!rw&&w>70&&w%3===1)put(4,g2);
    W.push({days:d,rw,tpl:undefined});
    d.forEach((L,i)=>{const dt=new Date(m);dt.setDate(dt.getDate()+i);if(dt>=today)return;L.forEach(it=>{if(rnd()<.13)return;const k=`w${w}d${i}`;
      if(it.type.startsWith('gym')){const key=k+'u'+it.u,X=exs(it.type);S.kg[key]={};S.rate[key]={};const t0=+dt+rr(17.5,19.5)*36e5;S.hist[key]={a:Math.round(t0),b:Math.round(t0+rr(38,68)*6e4),x:{}};
        X.forEach((e,j)=>{if(j>3&&rnd()<.07)return;const o=S.sets.find(s=>'gym:'+s.id===it.type)?.ov?.[e]||{},n=Math.min(rw?2:9,+o.sets||+LB(e).sets||3);for(let q=0;q<n;q++)S.checks[`${key}g${e}s${q}`]=1;S.kg[key][e]=kgAt(e,w);const up=w>0&&kgAt(e,w)>kgAt(e,w-1),z=rnd();S.rate[key][e]=up?z<.55?'z':'m':z<.28?'e':z<.84?'m':'z'})}
      else{const id=k+'t'+it.u,a=it.type.slice(2);S.checks[id]=1;if(rnd()<.06)return;const p=w/N,Q={a};let ic=Object.keys(A).find(x=>A[x]===a);
        if(ic==='run'){const race=w%37===20&&i===5,km=race?10:r1((i===5?4.5:3)+p*(i===5?6:3.2)+rr(-.6,1.1)*(rw?.5:1)),pace=405-p*68+(km>8?10:0)+rr(-11,13)-(race?22:0);Q.km=km;Q.s=Math.round(km*pace);Q.hr=Math.round(160-p*11+rr(-4,5)+(race?9:0));if(race)Q.note='Stratenloop (test)';else if(rnd()<.06)Q.note=pick(['Tegenwind (test)','Zware benen (test)','Ging vlot (test)'])}
        else if(ic==='bike'){const km=Math.round(24+p*18+rr(-6,14)),v=22.5+p*3.4+rr(-1.3,1.3);Q.km=km;Q.s=Math.round(km/v*3600);Q.hr=Math.round(rr(126,141))}
        else if(ic==='swim'){const km=Math.round((.7+p*.8+rr(-.1,.25))*20)/20;Q.km=km;Q.s=Math.round(km*10*(162-p*24+rr(-5,6)))}
        else if(ic==='walk'){const km=r1(rr(3.5,8));Q.km=km;Q.s=Math.round(km*rr(640,760))}
        else if(ic==='bad')Q.s=pick([60,75,90,90,105])*60;else if(ic==='spin'){Q.s=pick([45,45,60])*60;Q.hr=Math.round(rr(138,152))}else return;
        S.log[id]=Q}})})}
  S.weeks=[...W,...S.weeks];
  // 4. iets voor de kalender, als die nog leeg is
  const at=n=>{const d=new Date(today);d.setDate(d.getDate()+n);return H.ymd(d)},fr=(4-(today.getDay()+6)%7+7)%7+7;
  if(!S.cal.length)S.cal.push({id:'demo1',n:'Weekend weg (test)',a:at(fr),b:at(fr+2),x:1,r:''},{id:'demo2',n:'Etentje (test)',a:at(fr-3),b:at(fr-3),x:0,r:''});
  if(!S.clubs.length){S.clubs.push({id:'democlub',n:'Sportclub (test)',wk:[0,0,0,0,0,0,1],hol:1,ex:[{id:'demox',n:'Zaal verhuurd',a:at(fr+4),b:at(fr+4),r:'',o:0}]});const b=S.acts.find(x=>x.id===A.bad);if(b&&!b.club)b.club='democlub'}
  delete S._synced;return S};
window.DEMOX=(function(){const cl=o=>JSON.parse(JSON.stringify(o)),GY=/^(w(\d+)d(\d+)(?:[ux]\d+)?)g\d+s\d+$/,AC=/^w(\d+)d(\d+)([txp])(.+)$/;
  // afgevinkt in testmodus (D), op je eigen weken, en nog niet bij je eigen gegevens (R)
  function fresh(D,R,tasksFor){const z=D.z||0,M=new Map(),rk=k=>k.replace(/^w(\d+)/,(_,w)=>'w'+(w-z)),C=R.checks||{};
    for(const id in D.checks||{}){let m=GY.exec(id),g=!!m;if(!m)m=AC.exec(id);if(!m)continue;const w=+(g?m[2]:m[1]),d=+(g?m[3]:m[2]);if(w<z)continue;const k=g?m[1]:id,x=M.get(k)||{k,g,w,d,c:0,nw:0};x.c++;if(!C[rk(id)])x.nw++;M.set(k,x)}
    return [...M.values()].filter(x=>x.nw&&D.seen?.[x.k]!==x.c).map(x=>{const t=tasksFor(x.w,x.d).find(y=>x.g?y.g&&y.key===x.k:!y.g&&y.id===x.k);return t?{...x,n:t.t,sets:x.g?x.c:0}:null}).filter(Boolean).sort((a,b)=>a.w*7+a.d-b.w*7-b.d)}
  function take(D,R,L){const z=D.z||0;['checks','kg','rate','ps','xs','addEx','rm','hist','log','extra','cfok','skip','tmo'].forEach(o=>R[o]=R[o]||{});R.weeks=R.weeks||[];R.nx=R.nx||1;
    L.forEach(x=>{const dk=`w${x.w}d${x.d}`,rw=x.w-z,rdk=`w${rw}d${x.d}`,suf=x.k.slice(dk.length),kind=suf[0]||'',num=suf.slice(1);
      while(R.weeks.length<rw)R.weeks.push(null);if(!R.weeks[rw])R.weeks[rw]=cl(D.weeks[x.w]);
      let to=suf,it=null;const mv=D.mv=D.mv||{};
      if(kind==='u'||kind==='t'){it=(D.weeks[x.w].days[x.d]||[]).find(y=>String(y.u)===num);if(it&&!(R.weeks[rw].days[x.d]||[]).some(y=>y.u===it.u&&y.type===it.type))to=null}
      if(kind==='x'){it=(D.extra[dk]||[]).find(y=>String(y.n)===num);if(it&&!(R.extra[rdk]||[]).some(y=>y.n===it.n&&y.type===it.type))to=null}
      if(to===null&&mv[x.k])to=mv[x.k].slice(rdk.length);if(to===null){const n=R.nx++;(R.extra[rdk]=R.extra[rdk]||[]).push({n,type:it.type});R.cfok[rdk+'x'+n]=1;to='x'+n}
      // sets, activiteiten of oefeningen die enkel in testmodus bestaan
      const ty=it?.type||'';if(/^gym:/.test(ty)&&ty!=='gym:all'){const s=D.sets.find(y=>'gym:'+y.id===ty);if(s&&R.sets&&!R.sets.some(y=>y.id===s.id))R.sets.push(cl(s))}if(/^a:/.test(ty)){const a=D.acts.find(y=>'a:'+y.id===ty);if(a&&R.acts&&!R.acts.some(y=>y.id===a.id))R.acts.push(cl(a))}
      Object.keys(D.hist?.[x.k]?.x||{}).forEach(e=>{const m=D.lib.find(y=>String(y.id)===e);if(m&&R.lib&&!R.lib.some(y=>y.id===m.id))R.lib.push(cl(m))});
      const nk=mv[x.k]=rdk+to;delete R.skip[rdk];
      if(x.g){for(const id in D.checks)if(id.startsWith(x.k+'g'))R.checks[nk+id.slice(x.k.length)]=1;
        // wat al bij je eigen gegevens staat, blijft; enkel wat ontbreekt komt erbij
        ['kg','rate','ps','xs'].forEach(o=>{if(D[o]?.[x.k])R[o][nk]={...cl(D[o][x.k]),...R[o][nk]}});if(D.addEx?.[x.k])R.addEx[nk]=[...new Set([...(R.addEx[nk]||[]),...D.addEx[x.k]])];if(D.rm?.[x.k]&&!R.rm[nk])R.rm[nk]=cl(D.rm[x.k]);
        const h=D.hist?.[x.k],q=R.hist[nk];if(h)R.hist[nk]=q?{...cl(h),...q,x:{...cl(h.x),...q.x}}:cl(h)}
      else{R.checks[nk]=1;if(D.tmo?.[x.k]!==undefined&&R.tmo[nk]===undefined)R.tmo[nk]=cl(D.tmo[x.k]);if(D.log?.[x.k]&&!R.log[nk])R.log[nk]=cl(D.log[x.k])}});
    R.nl=Math.max(R.nl||0,D.nl||0);if(D.nm){R.nm=R.nm||{a:{},e:{}};R.nm.a={...D.nm.a,...R.nm.a};R.nm.e={...D.nm.e,...R.nm.e}}return R}
  return {fresh,take}})();
