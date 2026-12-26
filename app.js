{
const $=s=>document.querySelector(s),app=$('#app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ico=(n,c='')=>`<svg class="${c}" viewBox="0 0 512 512" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`;
const byId=Object.fromEntries(THEMES.map(t=>[t.id,t]));
const load=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch(e){return f}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let hist=load('qh.hist',[]).filter(h=>h&&byId[h.t]&&byId[h.t].r[h.r]),cur=load('qh.cur',null),cat='Tous',query='',lock=false;
/* Deux formats : court = les questions de l'univers ; long = les mêmes, mélangées à la banque commune (24 au total).
   Une question vaut n (n-ième de l'univers) ou -n-1 (n-ième de la banque, déclinée pour l'univers). */
const LONG=24,mode=()=>load('qh.mode','court')==='long'?'long':'court';
const mel=L=>{L=[...L];for(let i=L.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[L[i],L[j]]=[L[j],L[i]]}return L};
function serie(t,m){const own=mel(t.q.keys());if(m!=='long')return[...t.q.keys()];const g={L:[],M:[],x:[]};BANK.forEach((q,i)=>g[q.q.includes('{L}')?'L':q.q.includes('{M}')?'M':'x'].push(-i-1));
 const n=LONG-own.length,b=mel([...mel(g.L).slice(0,6),...mel(g.M).slice(0,4),...mel(g.x).slice(0,n-10)]);const o=[],pas=LONG/own.length;for(let i=0;i<LONG;i++)o.push(own.length&&i>=Math.round(pas*(t.q.length-own.length))?own.shift():b.shift());return o}
function ques(t,k){if(k>=0)return t.q[k];const f=/^(la|une) |^(Milady|Natla|l'inspectrice)$/.test(t.v),F=s=>s.replace('{L}',t.l).replace('{M}',t.v[0].toUpperCase()+t.v.slice(1)).replace(/\{il\}/g,f?'elle':'il').replace(/\{Il\}/g,f?'Elle':'Il').replace(/\{le\}/g,f?'la':'le'),q=BANK[-k-1];
 return{i:q.i,q:F(q.q),a:t.r.map(r=>F(q.a['CRSKLFMJ'.indexOf(r.k)]))}}

/* Polices : une feuille par univers, chargée à la demande */
const fonts=new Set;
const BOLD={Almendra:700,Cinzel:700,Syncopate:700,'Grenze Gotisch':800,Merienda:800,Fredoka:700,'Playfair Display SC':700};
const font=(t,wait)=>{if(!wait&&!fonts.has(t.font)){fonts.add(t.font);const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family='+t.font.replace(/ /g,'+')+(BOLD[t.font]?':wght@'+BOLD[t.font]:'')+'&display=swap';document.head.append(l)}return `font-family:&quot;${t.font}&quot;,Figtree,sans-serif;font-weight:${BOLD[t.font]||400}`};
/* Ajuste chaque titre à sa boîte */
const fit=()=>document.querySelectorAll('.fit').forEach(e=>{const m=+e.dataset.max,h=+e.dataset.h;let z=m;e.style.fontSize=z+'px';e.style.overflowWrap='normal';while(z>10&&(e.scrollWidth>e.clientWidth+1||e.offsetHeight>h)){z-=Math.max(1,z*.06);e.style.fontSize=z+'px'}});
document.fonts?.addEventListener?.('loadingdone',()=>requestAnimationFrame(fit));addEventListener('resize',fit);

const urls={};const pic=t=>urls[t.id]??=URL.createObjectURL(new Blob([scene(t)],{type:'image/svg+xml'}));
const vars=t=>`--d:${t.pal[0]};--a:${t.pal[3]}`;
const SH={shield:'M100 8C130 24 160 28 188 26V108C188 160 150 194 100 214C50 194 12 160 12 108V26C40 28 70 24 100 8Z',round:'M100 10A100 100 0 1 1 99.9 10Z',hex:'M100 6L190 58V162L100 214L10 162V58Z'};
function crest(t,r){const p=SH[t.frame],id='c'+Math.random().toString(36).slice(2,8),a=t.pal[3];
 return `<svg class="cr" viewBox="-6 0 212 220" aria-hidden="true"><defs><clipPath id="${id}"><path d="${p}"/></clipPath></defs><path d="${p}" transform="translate(0 5)" fill="${mix(a,'#000000',.5)}"/><path d="${p}" fill="${a}"/><g transform="translate(9 10) scale(.91)"><path d="${p}" fill="${r.c}"/><g clip-path="url(#${id})"><path d="M-10 -10H100V230H-10Z" fill="#fff" opacity=".13"/><path d="M-10 230L210 90V230Z" fill="#000" opacity=".16"/></g><path d="${p}" transform="translate(7 7.5) scale(.93)" fill="none" stroke="${a}" stroke-width="2.5" opacity=".8"/></g><g transform="translate(49 56) scale(.2)"><path d="${ICONS[r.i]}" transform="translate(0 18)" fill="#000" opacity=".3"/><path d="${ICONS[r.i]}" fill="#fff6e6"/></g></svg>`}
const S_ON='M4 9v6h4l5 5V4L8 9H4zm11.5-1.5a6 6 0 0 1 0 9M17.5 4.5a10 10 0 0 1 0 15',S_OFF='M4 9v6h4l5 5V4L8 9H4zM16 9l6 6M22 9l-6 6';
const sonBtn=()=>`<button class="round" data-do="son" aria-label="${Son.on?'Couper le son':'Activer le son'}"><svg viewBox="0 0 24 24"><path d="${Son.on?S_ON:S_OFF}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg></button>`;
const backBtn=(d,l)=>`<button class="round" data-do="${d}" aria-label="${l}"><svg viewBox="0 0 24 24"><path d="M15 4l-8 8 8 8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
let sayT;const say=m=>{$('#say').textContent=m;clearTimeout(sayT);sayT=setTimeout(()=>$('#say').textContent='',2600)};
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const show=(h,top=true)=>{app.innerHTML=h;if(top)scrollTo(0,0);fit()};

/* Affiches et polices chargées seulement à l'approche de l'écran */
const eye=new IntersectionObserver(L=>L.forEach(e=>{if(!e.isIntersecting)return;eye.unobserve(e.target);const t=byId[e.target.dataset.go];font(t);e.target.querySelector('img').src=pic(t)}),{rootMargin:'500px 0px'});
const watch=()=>{eye.disconnect();document.querySelectorAll('.tile').forEach(e=>eye.observe(e))};
/* Accueil */
const fan=['harry-potter','jurassic-park','pirates-des-caraibes','roi-lion','star-wars'].map(i=>byId[i]);
const tiles=()=>{const q=norm(query),L=THEMES.filter(t=>(cat==='Tous'||t.c===cat)&&(!q||norm(t.n+' '+t.r.map(r=>r.n).join(' ')).includes(q)));
 return L.map(t=>{const h=hist.find(h=>h.t===t.id);return `<button class="tile" data-go="${t.id}" style="${vars(t)}"><img ${urls[t.id]?`src="${urls[t.id]}"`:''} alt="">${h?crest(t,t.r[h.r]).replace('class="cr"','class="done"'):''}<b class="fit" data-max="30" data-h="74" style="${font(t,1)}">${t.n}</b></button>`}).join('')||`<p class="none">Aucun univers ne correspond à « ${esc(query)} ». Essaie un autre mot ou choisis « Tous ».</p>`};
function home(keep){Son.stop();fx();document.body.style.background='';const cs=['Tous',...new Set(THEMES.map(t=>t.c))];
 show(`<header class="hall"><div class="bar"><button class="pill" data-do="board">Nos résultats${hist.length?' ('+hist.length+')':''}</button>${sonBtn()}</div><h1>Quel héros es-tu ?</h1><p>${THEMES.length} univers, en test court ou long. Choisis une affiche, réponds, puis passe le téléphone.</p><div class="fan">${fan.map((t,i)=>`<button data-go="${t.id}" style="--k:${i-2};${i===2?'z-index:1':''}" aria-label="${t.n}"><img src="${pic(t)}" alt=""></button>`).join('')}</div></header>
 <button class="big dice" data-do="hasard">Choisir au hasard</button>${cur&&cur.a.length?`<button class="resume" data-go="${cur.t}">${ico(byId[cur.t].logo)}<span>Reprendre ${byId[cur.t].n}<small>Question ${cur.i+1} sur ${cur.q.length}</small></span></button>`:''}
 <section class="wall"><input class="find" id="find" type="search" placeholder="Chercher un univers ou un personnage" aria-label="Chercher un univers ou un personnage" value="${esc(query)}"><div class="cats">${cs.map(c=>`<button data-cat="${c}" aria-pressed="${c===cat}">${c}</button>`).join('')}</div><div class="grid" id="grid">${tiles()}</div>
 <p class="foot">Jeu de fans gratuit et non officiel. Les noms des univers appartiennent à leurs ayants droit, qui n'ont ni validé ni sponsorisé ce jeu. Décors et musiques originaux. Icônes de <a href="https://game-icons.net">game-icons.net</a> (Lorc, Delapouite et contributeurs), licence CC BY 3.0.</p></section>`,!keep);watch()}

/* Accueil d'un univers */
const frame=t=>{conf=[];document.body.style.background=t.pal[0];fx(t)};
function intro(t){frame(t);const n=hist.filter(h=>h.t===t.id).length;
 show(`<section class="world" style="${vars(t)}"><div class="top">${backBtn('home','Tous les univers')}${sonBtn()}</div><div class="poster"><img src="${pic(t)}" alt=""><form id="start">${ico(t.logo,'seal')}<h1 class="logo fit" data-max="64" data-h="150" style="${font(t)}">${t.n}</h1><p>${t.ask}</p><label for="nom">Ton prénom (facultatif)<input id="nom" maxlength="20" autocomplete="off" value="${esc(load('qh.nom',''))}"></label><fieldset class="modes"><legend>Longueur du test</legend>${[['court','Court',t.q.length+' questions'],['long','Long',LONG+' questions']].map(([v,n,x])=>`<label><input type="radio" name="mode" value="${v}" ${mode()===v?'checked':''}><span><b>${n}</b>${x}</span></label>`).join('')}</fieldset><button class="big">Commencer le test</button>${n?`<button type="button" class="link" data-do="board">Voir les ${n>1?n+' résultats':'résultats'} de cet univers</button>`:''}</form></div></section>`)}
function start(t){const nom=($('#nom')?.value||'').trim().slice(0,20);const m=mode(),q=serie(t,m);cur={t:t.id,nom,m,q,i:0,a:[],o:q.map(()=>mel(t.r.keys()))};save('qh.cur',cur);Son.theme(t);Son.answer(t,0);quiz()}
function quiz(){const t=byId[cur.t],q=ques(t,cur.q[cur.i]),N=cur.q.length;lock=false;frame(t);
 show(`<section class="world quiz" style="${vars(t)}"><div class="top">${backBtn('prev',cur.i?'Question précédente':'Quitter le test')}<span class="num">${cur.i+1} / ${N}</span><div>${sonBtn()}${cur.i?`<button class="round" data-do="pause" aria-label="Mettre le test en pause"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button>`:''}</div></div><div class="view"><img src="${pic(t)}" alt=""><div class="badge">${ico(q.i)}</div></div><div class="steps ${N>9?'many':''}" role="img" aria-label="Question ${cur.i+1} sur ${N}">${cur.q.map((_,i)=>`<i class="${i<=cur.i?'on':''}"></i>`).join('')}</div><div class="ask"><h2 tabindex="-1">${q.q}</h2><div class="ans ${t.r.length>4?'six':''}">${cur.o[cur.i].map(k=>`<button data-a="${k}" class="${cur.a[cur.i]===k?'pick':''}">${q.a[k]}</button>`).join('')}</div></div></section>`);$('.ask h2').focus({preventScroll:true})}
function answer(k,el){if(lock)return;lock=true;const t=byId[cur.t];document.querySelectorAll('.ans button').forEach(b=>b.classList.remove('pick'));el.classList.add('pick');el.parentNode.classList.add('sent');Son.answer(t,k);cur.a[cur.i]=k;
 const me=cur;setTimeout(()=>{if(cur!==me||location.hash.slice(1)!==t.id||!$('.quiz'))return;if(cur.i<cur.q.length-1){cur.i++;save('qh.cur',cur);quiz()}else reveal()},480)}
function score(t,a){const s=t.r.map((_,i)=>a.filter(x=>x===i).length),mx=Math.max(...s);let w=s.indexOf(mx);for(let i=a.length-1;i>=0;i--)if(s[a[i]]===mx){w=a[i];break}/* égalité : la dernière réponse tranche */return{w,s}}
function reveal(){const t=byId[cur.t],{w,s}=score(t,cur.a),h={t:t.id,r:w,s,n:cur.nom,d:Date.now(),m:cur.m};hist.unshift(h);hist=hist.slice(0,400);save('qh.hist',hist);save('qh.cur',null);cur=null;frame(t);Son.drum();
 show(`<section class="world reveal" style="${vars(t)}"><img src="${pic(t)}" alt=""><div class="spin">${t.r.slice(0,4).map((r,i)=>ico(r.i).replace('<svg','<svg style="animation-delay:'+(-i*.25)+'s"')).join('')}</div><p>Le verdict approche…</p></section>`);
 setTimeout(()=>{if(location.hash.slice(1)===t.id&&$('.reveal')){Son.fanfare(t);result(h);burst(t)}},1900)}
let shown;
function result(h){shown=h;const t=byId[h.t],r=t.r[h.r],tot=h.s.reduce((a,b)=>a+b,0),ord=t.r.map((x,i)=>[x,h.s[i],i]).sort((a,b)=>(b[2]===h.r)-(a[2]===h.r)||b[1]-a[1]),others=hist.filter(x=>x.t===t.id&&x!==h).slice(0,6),two=ord[1];frame(t);
 show(`<section class="world res" style="${vars(t)};--c:${r.c}"><div class="top">${backBtn('home','Tous les univers')}${sonBtn()}</div><div class="view"><img src="${pic(t)}" alt=""><div><span class="who">${h.n?esc(h.n)+', tu es':'Tu es'}</span><div class="crest">${crest(t,r)}</div><h1 class="logo fit" data-max="60" data-h="130" style="${font(t)}">${r.n}</h1><p class="motto">${r.d}</p></div></div>
 <div class="body"><div class="traits">${r.t.map(x=>`<span>${x}</span>`).join('')}</div><p>${r.x}</p>${h.m==='long'?'':`<p class="more">Envie d\u2019un verdict plus précis ? <button class="link" data-do="long">Passer le test long</button></p>`}
 <div><h3>${two[1]?`Avec une part de ${two[0].n}`:'Sans la moindre hésitation'}</h3><div class="bars">${ord.map(([x,n])=>`<div>${ico(x.i)}<span>${x.n}</span><span>${Math.round(n/tot*100)} %</span><u><i style="width:${n/tot*100}%"></i></u></div>`).join('')}</div></div>
 <div class="acts"><button class="big" data-do="suivant">Au joueur suivant</button><button class="ghost" data-do="home">Choisir un autre univers</button><div class="two"><button class="ghost" data-do="copier">Copier</button><button class="ghost" data-do="refaire">Recommencer</button></div></div>
 ${others.length?`<div><h3>Déjà passés par ici</h3><ul class="list">${others.map(o=>row(o)).join('')}</ul></div>`:''}</div></section>`)}
const row=(h,del)=>{const t=byId[h.t],r=t.r[h.r];return `<li>${crest(t,r)}<b>${esc(h.n||'Sans prénom')}</b><span>${del?t.n+' : ':''}${r.n}</span>${del?`<button data-del="${h.d}" aria-label="Supprimer ce résultat">×</button>`:''}</li>`};

/* Tableau de tous les joueurs */
function board(ask){Son.stop();fx();document.body.style.background='';const g={};hist.forEach(h=>(g[h.n||'Sans prénom']??=[]).push(h));
 show(`<section class="board"><div class="bar">${backBtn('home','Accueil')}${sonBtn()}</div><h1>Nos résultats</h1>${hist.length?Object.entries(g).map(([n,L])=>`<h2>${esc(n)}</h2><ul class="list">${L.map(h=>row(h,1)).join('')}</ul>`).join('')+(ask?`<div class="warn"><p>Effacer les résultats de tout le monde sur ce téléphone ?</p><div class="two"><button class="ghost" data-do="board">Garder</button><button class="big" style="margin:0" data-do="effacer">Tout effacer</button></div></div>`:`<p style="margin-top:24px"><button class="link" data-do="vider">Tout effacer</button></p>`):`<p>Personne n'a encore joué sur ce téléphone. Fais un premier test : ton blason s'affichera ici.</p><button class="big" data-do="home">Choisir un univers</button>`}</section>`,!ask);if(ask)$('.warn').scrollIntoView({block:'center'})}

/* Particules */
const cv=$('#fx'),cx=cv.getContext('2d'),calm=matchMedia('(prefers-reduced-motion:reduce)');let P=[],raf=0,kind='',col='#fff',conf=[];
const size=()=>{cv.width=innerWidth;cv.height=innerHeight};addEventListener('resize',size);size();
const mk=()=>({x:Math.random()*cv.width,y:Math.random()*cv.height,z:.4+Math.random(),p:Math.random()*7});
function fx(t){const k=t?t.fx+t.id:'';if(k===kind)return;kind=k;P=[];if(!t){conf=[];cx.clearRect(0,0,cv.width,cv.height);return}if(calm.matches)return;col=t.pal[3];const n={none:0,fog:0,rain:60,code:26,snow:46}[t.fx]??26;P=Array.from({length:n},mk);P.k=t.fx;if(!raf&&n)raf=requestAnimationFrame(draw)}
function burst(t){if(calm.matches)return;const c=[t.pal[3],'#fff',...t.r.map(r=>r.c)];conf=Array.from({length:90},()=>({x:cv.width/2,y:cv.height*.32,vx:(Math.random()-.5)*15,vy:-Math.random()*13-2,c:c[Math.floor(Math.random()*c.length)],r:Math.random()*6,s:5+Math.random()*7}));if(!raf)raf=requestAnimationFrame(draw)}
function draw(ts){raf=0;const W=cv.width,H=cv.height,k=P.k;cx.clearRect(0,0,W,H);cx.fillStyle=cx.strokeStyle=k==='snow'||k==='rain'||k==='stars'?'#fff':col;
 for(const o of P){cx.globalAlpha=.55;const w=Math.sin(ts/900+o.p);
  if(k==='snow'){o.y+=o.z*.9;o.x+=w*.4;cx.beginPath();cx.arc(o.x,o.y,o.z*2,0,7);cx.fill()}
  else if(k==='rain'){o.y+=11*o.z;o.x-=1.5;cx.globalAlpha=.22;cx.fillRect(o.x,o.y,1.2,15*o.z)}
  else if(k==='embers'){o.y-=o.z*1.1;o.x+=w*.7;cx.globalAlpha=.35+.35*w;cx.fillRect(o.x,o.y,2.6*o.z,2.6*o.z)}
  else if(k==='stars'){cx.globalAlpha=Math.max(0,w)*.7;cx.fillRect(o.x,o.y*.4,2*o.z,2*o.z)}
  else if(k==='dust'){o.x+=o.z*.9;o.y+=w*.2;cx.globalAlpha=.3;cx.beginPath();cx.arc(o.x,o.y,o.z*1.5,0,7);cx.fill()}
  else if(k==='glow'||k==='sparks'){o.y-=o.z*.3;o.x+=w*.4;cx.globalAlpha=.25+.45*Math.max(0,w);cx.beginPath();cx.arc(o.x,o.y,o.z*(k==='glow'?3:1.7),0,7);cx.fill()}
  else if(k==='code'){o.y+=o.z*2.4;cx.globalAlpha=.3;cx.font='14px monospace';cx.fillText(String.fromCharCode(0x30A2+Math.floor(o.p*9+ts/400)%80),o.x,o.y)}
  else{o.y+=o.z*1.1;o.x+=w*.9;cx.save();cx.translate(o.x,o.y);cx.rotate(ts/900*o.z+o.p);cx.beginPath();if(k==='bills')cx.rect(-9,-5,18,10);else cx.ellipse(0,0,k==='petals'?5:7,k==='petals'?3.4:3,0,0,7);cx.fill();cx.restore()}
  if(o.y>H+20)o.y=-15;if(o.y<-20)o.y=H+10;if(o.x>W+20)o.x=-10;if(o.x<-20)o.x=W+10}
 cx.globalAlpha=1;for(const c of conf){c.vy+=.42;c.vx*=.985;c.x+=c.vx;c.y+=c.vy;c.r+=.15;cx.save();cx.translate(c.x,c.y);cx.rotate(c.r);cx.fillStyle=c.c;cx.fillRect(-c.s/2,-c.s/3,c.s,c.s*.66);cx.restore()}conf=conf.filter(c=>c.y<H+30);
 if(P.length||conf.length)raf=requestAnimationFrame(draw);else cx.clearRect(0,0,W,H)}

/* Navigation */
const go=id=>{const s='#'+id;if((location.hash||'#')===s)route();else location.hash=id};
function route(){const id=location.hash.slice(1),t=byId[id];shown=null;if(id==='resultats')board();else if(!t)home();else if(cur&&cur.t===id&&cur.a.length)quiz();else intro(t)}
addEventListener('hashchange',route);
const DO={home(){Son.back();go('')},pause(){Son.back();go('')},long(){save('qh.mode','long');DO.refaire()},board(){Son.tap();go('resultats')},son(b){Son.set(!Son.on);b.outerHTML=sonBtn();const t=byId[location.hash.slice(1)];if(Son.on&&t)Son.theme(t)},
 hasard(){const L=THEMES.filter(t=>!hist.some(h=>h.t===t.id)),p=L.length?L:THEMES;pick(p[Math.floor(Math.random()*p.length)].id)},
 prev(){Son.back();if(cur&&cur.i){cur.i--;save('qh.cur',cur);quiz()}else{const t=byId[location.hash.slice(1)];cur=null;save('qh.cur',null);intro(t)}},
 suivant(){Son.tap();save('qh.nom','');intro(byId[shown.t])},refaire(){Son.tap();save('qh.nom',shown.n);intro(byId[shown.t])},
 copier(){const t=byId[shown.t],r=t.r[shown.r],p=Math.round(shown.s[shown.r]/shown.s.reduce((a,b)=>a+b)*100),x=`${shown.n?shown.n+' a':'J\u2019ai'} fait le test ${t.n} : ${r.n} à ${p} %. « ${r.d} » Et toi, quel héros es-tu ?`;Son.tap();(navigator.clipboard?.writeText(x)??Promise.reject()).then(()=>say('Résultat copié, colle-le où tu veux.'),()=>say('Copie refusée par le navigateur. Fais une capture d\u2019écran.'))},
 vider(){board(true)},effacer(){hist=[];save('qh.hist',hist);board();say('Résultats effacés.')}};
function pick(id){const t=byId[id];Son.tap();Son.theme(t);go(id)}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;
 if(D.do)DO[D.do](b);else if(D.go)pick(D.go);else if(D.a)answer(+D.a,b);else if(D.del){hist=hist.filter(h=>h.d!==+D.del);save('qh.hist',hist);board()}else if(D.cat){Son.tap();cat=D.cat;document.querySelectorAll('[data-cat]').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#grid').innerHTML=tiles();watch();fit()}});
document.addEventListener('submit',e=>{e.preventDefault();$('#nom')?.blur();start(byId[location.hash.slice(1)])});
document.addEventListener('input',e=>{if(e.target.name==='mode'){save('qh.mode',e.target.value);Son.tap()}if(e.target.id==='nom')save('qh.nom',e.target.value);if(e.target.id==='find'){query=e.target.value;$('#grid').innerHTML=tiles();watch();fit()}});
/* Reprise après rechargement : la musique repart au premier contact */
addEventListener('pointerup',()=>{const t=byId[location.hash.slice(1)];if(t)setTimeout(()=>{if(byId[location.hash.slice(1)]===t)Son.theme(t)},60)});
if(cur&&(!byId[cur.t]||!cur.o||!cur.a))cur=null;if(cur&&!cur.q){cur.q=[...byId[cur.t].q.keys()];cur.m='court'}
route();
}
