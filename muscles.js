// Spierfiguren: eigen anatomische tekening (voor- en achterkant), per oefening ingekleurd.
(function(){
const D={"sil":"M0 40 C-6 40 -9 42 -10 46 C-20 48 -32 50 -40 56 C-50 62 -54 74 -55 88 C-57 104 -58 122 -60 138 C-62 158 -64 180 -65 200 C-66 210 -68 222 -66 232 C-64 240 -58 242 -56 236 C-55 228 -57 218 -56 208 C-54 190 -52 170 -50 150 C-49 138 -47 124 -44 112 C-42 106 -41 102 -40 100 C-38 116 -36 134 -36 150 C-36 164 -38 176 -40 188 C-42 220 -40 256 -36 290 C-34 306 -34 320 -32 336 C-31 350 -34 364 -36 372 C-38 380 -30 384 -22 382 C-18 380 -18 372 -19 362 C-20 346 -16 330 -14 312 C-11 284 -8 254 -5 226 L-2 206 L0 204 Z","F":{"trap":["M-9 44 C-16 48 -26 52 -34 54 C-24 56 -16 56 -10 54 Z",["M-4 48 C-10 62 -14 80 -12 100","M-20 52 C-18 64 -14 80 -10 96"],60,[44.0,56.0]],"scm":["M-8 30 C-9 36 -8 42 -4 50 L-2 50 C-4 44 -5 36 -5 30 Z",[],80,[30.0,50.0]],"delt":["M-34 54 C-44 56 -52 64 -54 78 C-55 86 -53 94 -49 98 C-47 88 -44 78 -40 72 C-38 66 -36 60 -30 58 Z",["M-40 60 C-46 70 -49 82 -49 94","M-34 58 C-40 68 -43 78 -44 88"],80,[54.0,98.0]],"pec":["M-2 57 L-30 58 C-38 62 -42 70 -43 80 C-40 90 -30 96 -18 97 C-9 97 -3 93 -2 88 Z",["M-4 62 C-16 68 -28 74 -40 80","M-4 72 C-16 78 -28 84 -38 88","M-4 84 C-14 88 -24 92 -30 94"],-25,[57.0,97.0]],"bic":["M-44 84 C-50 92 -53 106 -52 120 C-51 128 -48 132 -45 130 C-43 120 -42 108 -41 96 C-41 90 -42 86 -44 84 Z",["M-46 92 C-49 104 -49 116 -47 126"],88,[84.0,132.0]],"brach":["M-52 122 C-54 128 -55 134 -54 140 L-49 140 C-49 134 -49 128 -47 124 Z",[],80,[122.0,140.0]],"fore":["M-54 142 C-58 160 -61 182 -63 204 L-57 206 C-55 186 -52 166 -48 146 Z",[],80,[142.0,206.0]],"fore2":["M-48 146 C-50 164 -52 184 -55 204 L-58 205 C-56 184 -53 164 -50 146 Z",[],84,[146.0,205.0]],"serr":["M-38 92 C-36 98 -35 104 -33 110 L-29 108 C-30 102 -32 96 -34 92 Z M-36 106 C-35 112 -33 118 -31 122 L-28 120 C-29 114 -30 110 -32 106 Z",[],-35,[92.0,122.0]],"obl":["M-31 112 C-34 124 -36 140 -36 154 C-34 164 -28 172 -18 178 L-14 160 C-14 146 -15 130 -17 112 C-22 110 -27 110 -31 112 Z",["M-30 118 C-26 132 -22 148 -18 166"],-55,[110.0,178.0]],"abs1":["M-13 98 L-2 98 L-2 112 L-13 113 Z",[],90,[98.0,113.0]],"abs2":["M-14 115 L-2 115 L-2 129 L-14 130 Z",[],90,[115.0,130.0]],"abs3":["M-14 132 L-2 132 L-2 146 L-14 146 Z",[],90,[132.0,146.0]],"abs4":["M-14 148 L-2 148 L-2 180 C-7 176 -12 164 -14 148 Z",[],90,[148.0,180.0]],"rf":["M-20 188 C-26 206 -28 230 -26 254 C-24 262 -20 266 -17 262 C-14 240 -13 214 -14 192 Z",["M-20 196 C-22 220 -22 244 -19 258"],88,[188.0,266.0]],"vl":["M-34 186 C-40 208 -40 240 -34 270 C-30 280 -26 282 -25 276 C-28 252 -28 226 -24 198 C-27 192 -31 188 -34 186 Z",["M-32 200 C-35 226 -34 250 -29 270"],80,[186.0,282.0]],"vm":["M-16 240 C-12 252 -11 264 -14 276 C-18 280 -22 276 -22 270 C-20 260 -18 250 -16 240 Z",["M-16 248 C-15 258 -16 268 -18 274"],70,[240.0,280.0]],"add":["M-6 196 C-5 210 -7 226 -11 240 L-14 236 C-14 222 -13 208 -11 198 Z",[],65,[196.0,240.0]],"tib":["M-30 296 C-32 312 -31 330 -28 348 L-24 348 C-24 330 -25 312 -25 296 Z",[],88,[296.0,348.0]],"calfF":["M-34 292 C-37 306 -36 322 -32 336 L-29 330 C-30 318 -30 306 -31 294 Z",[],86,[292.0,336.0]]},"B":{"trap":["M0 36 C-4 42 -10 46 -18 50 C-26 53 -34 55 -38 58 C-30 66 -20 80 -10 104 C-6 112 -3 118 0 122 Z",["M-4 48 C-10 62 -14 80 -12 100","M-20 52 C-18 64 -14 80 -10 96"],60,[36.0,122.0]],"delt":["M-36 56 C-46 58 -53 66 -55 80 C-55 88 -53 94 -49 98 C-47 88 -45 78 -41 72 C-39 66 -37 62 -32 60 Z",["M-40 60 C-46 70 -49 82 -49 94","M-34 58 C-40 68 -43 78 -44 88"],80,[56.0,98.0]],"infra":["M-30 64 C-36 70 -38 78 -36 86 C-30 88 -22 84 -16 76 C-20 70 -25 66 -30 64 Z",[],-20,[64.0,88.0]],"tri":["M-44 84 C-51 92 -54 106 -53 120 C-52 128 -49 132 -46 130 C-44 120 -42 108 -41 96 C-41 90 -42 86 -44 84 Z",["M-46 92 C-50 104 -50 116 -48 126","M-43 96 C-45 106 -45 116 -46 124"],88,[84.0,132.0]],"fore":["M-54 142 C-58 160 -61 182 -63 204 L-57 206 C-55 186 -52 166 -48 146 Z",[],80,[142.0,206.0]],"fore2":["M-48 146 C-50 164 -52 184 -55 204 L-58 205 C-56 184 -53 164 -50 146 Z",[],84,[146.0,205.0]],"lat":["M-37 88 C-40 104 -40 122 -36 138 C-30 152 -20 160 -8 164 L-7 130 C-12 112 -22 98 -37 88 Z",["M-34 96 C-28 112 -18 130 -9 146","M-38 112 C-32 128 -22 146 -10 158"],55,[88.0,164.0]],"erec":["M-1 118 L-7 122 L-8 168 L-1 172 Z",["M-4 124 L-4 166"],90,[118.0,172.0]],"glmed":["M-34 160 C-38 170 -38 178 -36 184 C-30 180 -24 176 -20 170 C-24 166 -30 162 -34 160 Z",[],-40,[160.0,184.0]],"glmax":["M-1 172 C-12 170 -28 176 -36 188 C-40 204 -32 214 -16 214 C-6 212 -2 206 -1 198 Z",["M-6 178 C-16 184 -26 196 -32 206","M-4 190 C-12 196 -20 204 -26 210"],-35,[170.0,214.0]],"bf":["M-36 218 C-40 238 -38 258 -32 276 C-28 280 -24 278 -23 272 C-24 254 -26 236 -24 218 C-28 220 -32 220 -36 218 Z",["M-32 226 C-33 244 -31 260 -27 272"],84,[218.0,280.0]],"st":["M-22 218 C-20 236 -18 256 -16 274 C-13 276 -10 274 -10 268 C-10 250 -11 234 -12 218 Z",["M-17 224 C-15 242 -14 258 -13 270"],88,[218.0,276.0]],"gas":["M-34 286 C-40 300 -38 318 -32 330 C-28 334 -24 330 -24 322 C-24 308 -26 294 -28 286 Z",["M-31 294 C-34 306 -33 318 -29 326"],88,[286.0,334.0]],"gas2":["M-25 286 C-21 296 -18 310 -19 324 C-21 330 -24 330 -24 322 C-24 308 -25 294 -26 286 Z",["M-23 292 C-21 304 -21 316 -22 326"],88,[286.0,330.0]],"sol":["M-31 334 C-30 344 -28 354 -26 362 L-22 362 C-22 352 -23 342 -24 334 Z",[],88,[334.0,362.0]]},"G":[{"k":"borst","n":"Borst","F":["pec"],"B":[]},{"k":"schouders","n":"Schouders","F":["delt"],"B":["delt"]},{"k":"achterschouders","n":"Achterkant schouders","F":[],"B":["delt","infra"]},{"k":"biceps","n":"Biceps","F":["bic","brach"],"B":[]},{"k":"triceps","n":"Triceps","F":[],"B":["tri"]},{"k":"onderarmen","n":"Onderarmen","F":["fore","fore2"],"B":["fore","fore2"]},{"k":"bovenrug","n":"Bovenrug en trapezius","F":["trap"],"B":["trap","infra"]},{"k":"rug","n":"Brede rugspier","F":["serr"],"B":["lat"]},{"k":"onderrug","n":"Onderrug","F":[],"B":["erec"]},{"k":"buik","n":"Rechte buikspier","F":["abs1","abs2","abs3","abs4"],"B":[]},{"k":"schuin","n":"Schuine buikspieren","F":["obl","serr"],"B":[]},{"k":"billen","n":"Billen","F":[],"B":["glmax","glmed"]},{"k":"abductoren","n":"Heupen buitenkant","F":[],"B":["glmed"]},{"k":"adductoren","n":"Binnenkant dij","F":["add"],"B":[]},{"k":"quadriceps","n":"Voorkant dij","F":["rf","vl","vm"],"B":[]},{"k":"hamstrings","n":"Achterkant dij","F":[],"B":["bf","st"]},{"k":"kuiten","n":"Kuiten","F":["calfF"],"B":["gas","gas2","sol"]},{"k":"scheen","n":"Scheen","F":["tib"],"B":[]},{"k":"nek","n":"Nek","F":["scm"],"B":[]}]};
const DEFS="<pattern id=\"fm55\" width=\"2.4\" height=\"2.4\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(-55)\"><line x1=\"0\" y1=\".6\" x2=\"2.4\" y2=\".6\" stroke=\"#000\" stroke-opacity=\".26\" stroke-width=\".55\"/><line x1=\"0\" y1=\"1.5\" x2=\"2.4\" y2=\"1.5\" stroke=\"#fff\" stroke-opacity=\".22\" stroke-width=\".4\"/></pattern><pattern id=\"fm40\" width=\"2.4\" height=\"2.4\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(-40)\"><line x1=\"0\" y1=\".6\" x2=\"2.4\" y2=\".6\" stroke=\"#000\" stroke-opacity=\".26\" stroke-width=\".55\"/><line x1=\"0\" y1=\"1.5\" x2=\"2.4\" y2=\"1.5\" stroke=\"#fff\" stroke-opacity=\".22\" stroke-width=\".4\"/></pattern><pattern id=\"fm35\" width=\"2.4\" height=\"2.4\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(-35)\"><line x1=\"0\" y1=\".6\" x2=\"2.4\" y2=\".6\" stroke=\"#000\" stroke-opacity=\".26\" stroke-width=\".55\"/><line x1=\"0\" y1=\"1.5\" x2=\"2.4\" y2=\"1.5\" stroke=\"#fff\" stroke-opacity=\".22\" stroke-width=\".4\"/></pattern><pattern id=\"fm25\" width=\"2.4\" height=\"2.4\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(-25)\"><line x1=\"0\" y1=\".6\" x2=\"2.4\" y2=\".6\" stroke=\"#000\" stroke-opacity=\".26\" stroke-width=\".55\"/><line x1=\"0\" y1=\"1.5\" x2=\"2.4\" y2=\"1.5\" stroke=\"#fff\" stroke-opacity=\".22\" stroke-width=\".4\"/></pattern><pattern id=\"fm20\" width=\"2.4\" height=\"2.4\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(-20)\"><line x1=\"0\" y1=\".6\" x2=\"2.4\" y2=\".6\" stroke=\"#000\" stroke-opacity=\".26\" stroke-width=\".55\"/><line x1=\"0\" y1=\"1.5\" x2=\"2.4\" y2=\"1.5\" stroke=\"#fff\" stroke-opacity=\".22\" stroke-width=\".4\"/></pattern><pattern id=\"f55\" width=\"2.4\" height=\"2.4\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(55)\"><line x1=\"0\" y1=\".6\" x2=\"2.4\" y2=\".6\" stroke=\"#000\" stroke-opacity=\".26\" stroke-width=\".55\"/><line x1=\"0\" y1=\"1.5\" x2=\"2.4\" y2=\"1.5\" stroke=\"#fff\" stroke-opacity=\".22\" stroke-width=\".4\"/></pattern><pattern id=\"f60\" width=\"2.4\" height=\"2.4\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(60)\"><line x1=\"0\" y1=\".6\" x2=\"2.4\" y2=\".6\" stroke=\"#000\" stroke-opacity=\".26\" stroke-width=\".55\"/><line x1=\"0\" y1=\"1.5\" x2=\"2.4\" y2=\"1.5\" stroke=\"#fff\" stroke-opacity=\".22\" stroke-width=\".4\"/></pattern><pattern id=\"f65\" width=\"2.4\" height=\"2.4\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(65)\"><line x1=\"0\" y1=\".6\" x2=\"2.4\" y2=\".6\" stroke=\"#000\" stroke-opacity=\".26\" stroke-width=\".55\"/><line x1=\"0\" y1=\"1.5\" x2=\"2.4\" y2=\"1.5\" stroke=\"#fff\" stroke-opacity=\".22\" stroke-width=\".4\"/></pattern><pattern id=\"f70\" width=\"2.4\" height=\"2.4\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(70)\"><line x1=\"0\" y1=\".6\" x2=\"2.4\" y2=\".6\" stroke=\"#000\" stroke-opacity=\".26\" stroke-width=\".55\"/><line x1=\"0\" y1=\"1.5\" x2=\"2.4\" y2=\"1.5\" stroke=\"#fff\" stroke-opacity=\".22\" stroke-width=\".4\"/></pattern><pattern id=\"f80\" width=\"2.4\" height=\"2.4\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(80)\"><line x1=\"0\" y1=\".6\" x2=\"2.4\" y2=\".6\" stroke=\"#000\" stroke-opacity=\".26\" stroke-width=\".55\"/><line x1=\"0\" y1=\"1.5\" x2=\"2.4\" y2=\"1.5\" stroke=\"#fff\" stroke-opacity=\".22\" stroke-width=\".4\"/></pattern><pattern id=\"f84\" width=\"2.4\" height=\"2.4\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(84)\"><line x1=\"0\" y1=\".6\" x2=\"2.4\" y2=\".6\" stroke=\"#000\" stroke-opacity=\".26\" stroke-width=\".55\"/><line x1=\"0\" y1=\"1.5\" x2=\"2.4\" y2=\"1.5\" stroke=\"#fff\" stroke-opacity=\".22\" stroke-width=\".4\"/></pattern><pattern id=\"f86\" width=\"2.4\" height=\"2.4\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(86)\"><line x1=\"0\" y1=\".6\" x2=\"2.4\" y2=\".6\" stroke=\"#000\" stroke-opacity=\".26\" stroke-width=\".55\"/><line x1=\"0\" y1=\"1.5\" x2=\"2.4\" y2=\"1.5\" stroke=\"#fff\" stroke-opacity=\".22\" stroke-width=\".4\"/></pattern><pattern id=\"f88\" width=\"2.4\" height=\"2.4\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(88)\"><line x1=\"0\" y1=\".6\" x2=\"2.4\" y2=\".6\" stroke=\"#000\" stroke-opacity=\".26\" stroke-width=\".55\"/><line x1=\"0\" y1=\"1.5\" x2=\"2.4\" y2=\"1.5\" stroke=\"#fff\" stroke-opacity=\".22\" stroke-width=\".4\"/></pattern><pattern id=\"f90\" width=\"2.4\" height=\"2.4\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(90)\"><line x1=\"0\" y1=\".6\" x2=\"2.4\" y2=\".6\" stroke=\"#000\" stroke-opacity=\".26\" stroke-width=\".55\"/><line x1=\"0\" y1=\"1.5\" x2=\"2.4\" y2=\"1.5\" stroke=\"#fff\" stroke-opacity=\".22\" stroke-width=\".4\"/></pattern><radialGradient id=\"shd\" cx=\"38%\" cy=\"32%\" r=\"75%\"><stop offset=\"0\" stop-color=\"#fff\" stop-opacity=\".38\"/><stop offset=\".55\" stop-color=\"#fff\" stop-opacity=\"0\"/><stop offset=\"1\" stop-color=\"#000\" stop-opacity=\".30\"/></radialGradient><radialGradient id=\"skg\" cx=\"40%\" cy=\"30%\" r=\"80%\"><stop offset=\"0\" stop-color=\"#fff\" stop-opacity=\".5\"/><stop offset=\"1\" stop-color=\"#000\" stop-opacity=\".08\"/></radialGradient>";
const MFX={sex:'m'}; // 'm' (standaard) of 'f'
const G=D.G,GK={};G.forEach(g=>GK[g.k]=g);
// ---------- Vrouwelijke figuur: dezelfde spieren, met smallere schouders en taille, bredere heupen en een fijnere arm ----------
// Alle punten (x<0 = één helft) worden verschoven; y blijft gelijk, zodat uitsnede en tikken hetzelfde werken.
const lerp=(T,y)=>{if(y<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(y<=T[i][0]){const [a,p]=T[i-1],[b,q]=T[i],t=(y-a)/(b-a),e=t*t*(3-2*t);return p+(q-p)*e}return T[T.length-1][1]};
const BODY=[[30,.8],[46,.8],[56,.86],[90,.86],[118,.83],[144,.77],[160,.81],[180,.94],[202,1.05],[222,1.08],[250,1.03],[292,.95],[336,.9],[372,.88]],ARMC=[[56,44],[90,48.5],[120,48.5],[150,54],[204,60.5],[240,61]],ARMS=[[56,6.5],[90,7],[140,6.5],[170,4.5],[204,2],[240,2]],EDGE=[[56,40],[100,40.5],[150,43],[188,47],[212,49.5],[245,51]];
function wx(x,y){const s=x<0?-1:1,a=Math.abs(x),b=a*lerp(BODY,y);if(y>246||y<52)return s*b;const e=lerp(EDGE,y),t=Math.min(1,Math.max(0,(a-e+3)/6)),w=t*t*(3-2*t);if(!w)return s*b;const c=lerp(ARMC,y),m=c-lerp(ARMS,y)+(a-c)*.8;return s*(b+(m-b)*w)}
const warp=d=>d.replace(/(-?[\d.]+) (-?[\d.]+)/g,(_,x,y)=>Math.round(wx(+x,+y)*10)/10+' '+y);
const wside=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,[warp(v[0]),v[1].map(warp),v[2],v[3]]]));
let FEM=null;
function fem(){if(FEM)return FEM;const F=wside(D.F),B=wside(D.B),pec=F.pec;delete F.pec;
  F.pec=['M-2 58 L-25 58.5 C-31 63 -34.5 72 -35 83 C-35 95 -28 102.5 -18.5 102.5 C-9.5 102.5 -3 96.5 -2.2 88 Z',pec[1],pec[2],[57,102]];
  return FEM={sil:warp(D.sil),F,B,f:1}}
const cur=()=>MFX.sex==='f'?fem():D;
// hoofd: bij de vrouw met halflang haar, zodat nek en schouders vrij blijven
const BOB='M0 .5 C-11 .5 -15.5 9 -15 19 C-14.7 26 -15.5 31 -13.5 36.5 C-9 38 9 38 13.5 36.5 C15.5 31 14.7 26 15 19 C15.5 9 11 .5 0 .5 Z';
const head=f=>f?`<path class="mf-hr" d="${BOB}"/>`:'<ellipse class="mf-sk" cx="0" cy="20" rx="14" ry="18"/>';
const hair=(side,f)=>!f?'':side==='F'
  ?'<path class="mf-sk" d="M0 8 C-3 11 -8 13.5 -11.2 15 C-12 26 -7 38.5 0 38.5 C7 38.5 12 26 11.2 15 C8 13.5 3 11.5 0 8 Z"/><path class="mf-hl" d="M0 1 C.6 4 .4 6 0 8 M-4 2.5 C-8 5 -11 10 -11.8 15 M4 2.5 C8 5 11 10 11.8 15"/>'
  :`<path class="mf-hr" d="${BOB}"/><path class="mf-hl" d="M0 1 L0 37 M-2.5 1.5 C-6 12 -6 26 -5 37 M2.5 1.5 C6 12 6 26 5 37 M-5 2.5 C-11 11 -10.5 25 -10 36.5 M5 2.5 C11 11 10.5 25 10 36.5"/>`;
// bij tikken op de figuur: elk tekenpad hoort bij één groep (de eerste in de lijst)
const P2G={F:{},B:{}};G.forEach(g=>['F','B'].forEach(sd=>g[sd].forEach(p=>{if(!P2G[sd][p])P2G[sd][p]=g.k})));
function ensureDefs(){if(document.getElementById('mfdefs'))return;const s=document.createElementNS('http://www.w3.org/2000/svg','svg');
  s.id='mfdefs';s.setAttribute('width','0');s.setAttribute('height','0');s.setAttribute('aria-hidden','true');s.style.cssText='position:absolute;width:0;height:0;overflow:hidden';
  s.innerHTML='<defs>'+DEFS+'</defs>';(document.body||document.documentElement).appendChild(s)}
const pid=a=>'f'+String(a).replace('-','m');
const M='transform="scale(-1,1)"';
// welke tekenpaden horen bij de gekozen groepen
function paths(list,side){const o=new Set();(list||[]).forEach(k=>(GK[k]?.[side]||[]).forEach(p=>o.add(p)));return o}
const heatOf=(side,k,H)=>{let v=0;G.forEach(g=>{if(g[side].includes(k))v=Math.max(v,H[g.k]||0)});return v};
function view(side,P,Sx,tx,pick,heat){const C=cur(),src=C[side];let h=`<g transform="translate(${tx} 0)">`;
  h+=head(C.f);
  for(const t of ['',M])h+=`<path class="mf-sk" ${t} d="${C.sil}"/><path class="mf-ov" ${t} fill="url(#skg)" d="${C.sil}"/>`;
  for(const k in src){const [d,fib,ang]=src[k],c=P.has(k)?'mf-pr':Sx.has(k)?'mf-se':'mf-mu',hv=heat?heatOf(side,k,heat):0;
    for(const t of ['',M]){h+=`<path class="${c}${pick?' mf-hit':''}" ${t} ${pick?`data-g="${P2G[side][k]}"`:''} ${hv?`style="fill:color-mix(in srgb,#d63b2f ${Math.round(hv*100)}%,var(--card))"`:''} d="${d}"/><path class="mf-ov${c==='mf-mu'?' g':''}" ${t} fill="url(#${pid(ang)})" d="${d}"/><path class="mf-ov" ${t} fill="url(#shd)" d="${d}"/>`;
      fib.forEach(f=>h+=`<path class="mf-fb" ${t} d="${f}"/>`)}}
  h+=side==='F'?'<path class="mf-ln" d="M0 98 L0 180"/>':'<path class="mf-ln" d="M0 44 L0 172"/>';
  return h+hair(side,C.f)+'</g>'}
// prim/sec: lijsten van groepsleutels. opts.crop=false toont altijd het hele lichaam.
function svg(prim,sec,opts={}){ensureDefs();prim=prim||[];sec=(sec||[]).filter(k=>!prim.includes(k));
  const V=[];let y0=1e9,y1=-1e9;
  for(const side of ['F','B']){const P=paths(prim,side),Sx=paths(sec,side);[...P].forEach(p=>Sx.delete(p));
    if(P.size||Sx.size)V.push([side,P,Sx]);
    [...P,...Sx].forEach(k=>{const b=cur()[side][k][3];y0=Math.min(y0,b[0]);y1=Math.max(y1,b[1])})}
  if(!V.length||opts.both){const has=V.map(v=>v[0]);if(!has.includes('F'))V.unshift(['F',new Set(),new Set()]);if(!has.includes('B'))V.push(['B',new Set(),new Set()])}
  let z=[-2,394,74]; // y-van, y-tot, halve breedte
  if(opts.crop!==false&&y0<1e9){if(y0>=150)z=[150,392,52];else if(y1<=244)z=[-2,246,74]}
  const W=z[2]*2,gap=opts.gap??16,tw=V.length*W+(V.length-1)*gap,H=z[1]-z[0];
  let g='';V.forEach((v,i)=>g+=view(v[0],v[1],v[2],z[2]+i*(W+gap),opts.pick,opts.heat));
  const lab=opts.labels&&V.length?V.map((v,i)=>`<text class="mf-t" x="${z[2]+i*(W+gap)}" y="${z[1]+14}" text-anchor="middle">${v[0]==='F'?'Voorkant':'Achterkant'}</text>`).join(''):'';
  const cid='mfc'+(++svg.n);const t=opts.title?`<title>${opts.title}</title>`:'';
  return `<svg class="mf" viewBox="0 ${z[0]} ${tw} ${H+(lab?20:0)}" role="img" aria-label="${opts.title||'Getrainde spieren'}">${t}<clipPath id="${cid}"><rect x="0" y="${z[0]}" width="${tw}" height="${H}"/></clipPath><g clip-path="url(#${cid})">${g}</g>${lab}</svg>`}
const names=l=>(l||[]).map(k=>GK[k]?.n).filter(Boolean);
// standaardspieren op basis van de naam van de oefening
const R=[
 [/leg ?ext|quadri/i,['quadriceps'],[]],
 [/leg ?curl|hamstring/i,['hamstrings'],['kuiten']],
 [/pec ?deck|fly|butterfly|vlinder/i,['borst'],['schouders']],
 [/chest|borst|bench|bankdruk|push.?up|opdruk|dips?\b/i,['borst'],['schouders','triceps']],
 [/lat(eral)? ?raise|zijwaarts/i,['schouders'],['bovenrug']],
 [/rear ?delt|reverse fly|face ?pull/i,['achterschouders'],['bovenrug']],
 [/shoulder|schouder|overhead|military/i,['schouders'],['triceps','bovenrug']],
 [/lat ?machine|lat ?pull|pull.?down|traction|pull.?up|optrek|chin/i,['rug'],['biceps','bovenrug']],
 [/row|roei/i,['bovenrug','rug'],['biceps','achterschouders']],
 [/shrug/i,['bovenrug'],[]],
 [/triceps ?press|dip/i,['triceps'],['borst','schouders']],
 [/triceps|pushdown|french/i,['triceps'],[]],
 [/biceps|curl(?!.*leg)(?!.*been)/i,['biceps'],['onderarmen']],
 [/wrist|pols|grip|onderarm/i,['onderarmen'],[]],
 [/rotary|torso|russian|twist|schuin|oblique|side ?plank/i,['schuin'],['buik','onderrug']],
 [/abdo|crunch|sit.?up|buik|\babs?\b|leg raise|been heffen/i,['buik'],['schuin']],
 [/plank/i,['buik'],['schuin','schouders','billen']],
 [/back ?ext|hyperext|lower back|onderrug|rugstrek|superman/i,['onderrug'],['billen','hamstrings']],
 [/deadlift/i,['hamstrings','billen','onderrug'],['bovenrug','onderarmen']],
 [/abduct/i,['abductoren'],['billen']],
 [/adduct/i,['adductoren'],[]],
 [/glute|bil|hip ?thrust|bridge|kickback/i,['billen'],['hamstrings','onderrug']],
 [/leg ?press|beenpers|squat|hurk|lunge|uitval|step.?up/i,['quadriceps','billen'],['hamstrings','adductoren','kuiten']],
 [/calf|kuit/i,['kuiten'],[]],
];
// voorbeeldoefeningen om voor te stellen als ze nog niet in je lijst staan
const CAT=[
 ['Leg press',['quadriceps','billen'],['hamstrings','adductoren','kuiten'],'voeten op heupbreedte, knieën niet op slot'],
 ['Squat (Smith machine)',['quadriceps','billen'],['hamstrings','onderrug'],'rug recht, knieën in de richting van je tenen'],
 ['Lunges met dumbbells',['quadriceps','billen'],['hamstrings','adductoren'],''],
 ['Seated leg curl',['hamstrings'],['kuiten'],''],
 ['Hip thrust',['billen'],['hamstrings'],'kin naar de borst, bekken bovenaan even aanspannen'],
 ['Hip abductor',['abductoren'],['billen'],''],
 ['Hip adductor',['adductoren'],[],''],
 ['Calf raise (machine)',['kuiten'],[],'traag omhoog, even vasthouden, traag omlaag'],
 ['Tibialis raise',['scheen'],[],'rug tegen de muur, tenen optrekken'],
 ['Back extension',['onderrug'],['billen','hamstrings'],'niet doorbuigen boven horizontaal'],
 ['Seated cable row',['bovenrug','rug'],['biceps','achterschouders'],'schouderbladen samen, borst vooruit'],
 ['Lat pulldown',['rug'],['biceps','bovenrug'],'trek naar je borst, niet achter je nek'],
 ['Assisted pull-up',['rug'],['biceps','bovenrug'],''],
 ['Reverse fly (machine)',['achterschouders'],['bovenrug'],''],
 ['Face pull',['achterschouders'],['bovenrug'],'touw naar je voorhoofd, ellebogen hoog'],
 ['Lateral raise',['schouders'],['bovenrug'],'licht gewicht, tot schouderhoogte'],
 ['Shrugs met dumbbells',['bovenrug'],[],''],
 ['Incline dumbbell press',['borst'],['schouders','triceps'],''],
 ['Push-ups',['borst'],['triceps','schouders','buik'],'lichaam in één rechte lijn'],
 ['Cable crossover',['borst'],['schouders'],''],
 ['Assisted dips',['triceps'],['borst','schouders'],''],
 ['Triceps pushdown',['triceps'],[],'ellebogen tegen je zij'],
 ['Dumbbell curl',['biceps'],['onderarmen'],''],
 ['Hammer curl',['biceps','onderarmen'],[],''],
 ['Wrist curl',['onderarmen'],[],''],
 ['Crunch',['buik'],['schuin'],'nek ontspannen, kijk schuin omhoog'],
 ['Plank',['buik'],['schuin','schouders','billen'],'30 tot 60 seconden, rug recht'],
 ['Hanging knee raise',['buik'],['schuin'],''],
 ['Russian twist',['schuin'],['buik'],''],
 ['Side plank',['schuin'],['buik','billen'],''],
].map(([n,pm,sm,tip])=>({n,pm,sm,tip}));
function guess(n){for(const [re,p,s] of R)if(re.test(n||''))return {pm:p.slice(),sm:s.slice()};return {pm:[],sm:[]}}
svg.n=0;
window.MF=Object.assign(MFX,{groups:G,svg,names,guess,ensureDefs,CAT});
})();
