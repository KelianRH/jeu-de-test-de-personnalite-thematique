// Compile t*.txt + icônes game-icons → ../data.js
const fs=require('fs'),path=require('path');process.chdir(__dirname);
const set=JSON.parse(fs.readFileSync('icons-src.json')).icons,used={},bad=[];
const ALIAS=fs.existsSync('alias.json')?JSON.parse(fs.readFileSync('alias.json')):{};
const ic=(n,w)=>{n=ALIAS[n]||n;if(!set[n]){bad.push(w+': '+n);return n}
 used[n]=[...set[n].body.matchAll(/ d="([^"]+)"/g)].map(m=>m[1]).join('');return n};
const T=[];let t,q;
for(const f of ['t1','t2','t3','t4','t5','t6','t7','t8'])for(const l of fs.readFileSync(f+'.txt','utf8').split('\n')){
 if(!l.trim())continue;const k=l[0],p=l.slice(2).split('|').map(s=>s.trim());
 if(k==='#'){t={id:p[0],n:p[1],c:p[2],ask:p[3],r:[],q:[],props:[]};T.push(t)}
 else if(k==='%'){[t.logo,t.frame,t.scene]=p;t.logo=ic(t.logo,t.id+' logo');t.pal=p[3].split(',');t.font=p[4];t.fx=p[5];t.l=p[6];t.v=p[7]}
 else if(k==='~'){const [scale,root,bpm,meter,lead,drum,amb,sfx]=p[0].split(' ');t.m={scale,root:+root,bpm:+bpm,meter:+meter,lead,drum,amb,sfx}}
 else if(k==='!'){for(const s of l.slice(2).split(';')){const [n,x,y,z,c]=s.trim().split(' ');if(+z)t.props.push([ic(n,t.id+' prop'),+x,+y,+z,c])}}
 else if(k==='@')t.r.push({n:p[0],i:ic(p[1],t.id+' @'),c:p[2],d:p[3],t:p[4].split(',').map(s=>s.trim()),x:p[5],k:p[6]});
 else if(k==='?')t.q.push(q={i:ic(p[0],t.id+' ?'),q:p.slice(1).join('|'),a:[]});
 else if(k==='-')q.a.push(l.slice(2).trim());else console.log('??',l)}
for(const l of fs.readFileSync('extra.txt','utf8').trim().split('\n')){const [id,k,L,v]=l.split('|'),t=T.find(t=>t.id===id);if(!t||k.length!==t.r.length){console.log('extra',l);continue}t.l=L;t.v=v;t.r.forEach((r,i)=>r.k=k[i])}
const bl=fs.readFileSync('bank.txt','utf8').trim().split('\n'),BANK=[];for(let i=0;i<bl.length;i+=2){const a=bl[i+1].split('|');if(a.length!==8)console.log('banque',bl[i],a.length);const [n,Q]=bl[i].split('|');BANK.push({i:ic(n,'banque'),q:Q,a})}
console.log('banque',BANK.length);
const ids=new Set;for(const t of T){if(ids.has(t.id))console.log('dup',t.id);ids.add(t.id);if(!t.l||!t.v||new Set(t.r.map(r=>r.k)).size!==t.r.length||t.r.some(r=>!'CRSKLFMJ'.includes(r.k)))console.log(t.id,'archétypes',t.r.map(r=>r.k).join(''),t.l,t.v);if((t.m.drum==='jig')!==(t.m.meter===3&&t.m.drum==='jig'))console.log(t.id,'jig en 4 temps');if(t.q.length<5||t.q.length>6)console.log(t.id,'questions',t.q.length);
 for(const r of t.r)if(!r.x||r.t.length!==3||!/^#[0-9a-f]{6}$/.test(r.c))console.log(t.id,'result',r.n);
 for(const q of t.q)if(q.a.length!==t.r.length)console.log(t.id,'answers',q.q,q.a.length)}
console.log(T.length,'thèmes',T.reduce((a,t)=>a+t.q.length,0),'questions',T.reduce((a,t)=>a+t.r.length,0),'résultats',Object.keys(used).length,'icônes');
console.log(bad.join('\n'));
console.log('scenes',[...new Set(T.map(t=>t.scene))].join(' '),'\nfx',[...new Set(T.map(t=>t.fx))].join(' '));
for(const k of ['scale','lead','drum','amb','sfx'])console.log(k,[...new Set(T.map(t=>t.m[k]))].join(' '));
fs.writeFileSync('../data.js','// Contenu généré par src/build.js. Icônes : game-icons.net (CC BY 3.0)\nconst ICONS='+JSON.stringify(used).replace(/","/g,'",\n"')+';\n/* Banque du test long : 8 réponses par question, une par tempérament (ordre CRSKLFMJ) ; {L} = lieu, {M} = adversaire */\nconst BANK='+JSON.stringify(BANK).replace(/\},\{/g,'},\n{')+';\nconst THEMES=[\n'+T.map(t=>JSON.stringify(t)).join(',\n')+'\n];\n');
console.log(fs.statSync('../data.js').size);
