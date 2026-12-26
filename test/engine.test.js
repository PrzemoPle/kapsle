const {TEAMS,COMPS,KRAJE,defaultPools}=require('../src/data.js'); const E=require('../src/engine.js'); const assert=require('assert');
const N=+process.argv[2]||60; const ids=Object.keys(TEAMS); console.log('drużyn',ids.length);
for(const t of Object.values(TEAMS)){assert(KRAJE[t.c],t.id+t.c);assert(t.kit[1]&&t.kit[3],t.id);assert(t.r>50&&t.r<99,t.id)}
const D=defaultPools(); for(const k in D){const f=D[k].flat();assert.equal(new Set(f).size,f.length);f.forEach(t=>assert(TEAMS[t],k+t))}
assert.equal(new Set(['lm','le','lk'].flatMap(k=>D[k+':liga'].flat())).size,108);
let relax={},champs={},goals=0,gm=0,three=0,seqBad=0,first=0,time=0,maxT=0,draws=0,hw=0;
function run(comp,fmt,pools){
  const cfg=COMPS[comp],t0=performance.now(); const T=E.create(comp,fmt,pools,TEAMS,cfg); const dt=performance.now()-t0; time+=dt;maxT=Math.max(maxT,dt);
  const key=comp+fmt+T.relaxed; relax[key]=(relax[key]||0)+1; const all=pools.flat(),pot={};pools.forEach((p,i)=>p.forEach(t=>pot[t]=i));
  assert.deepEqual([...T.seq].sort(),[...all].sort());
  if(fmt==='liga'){
    assert.equal(T.matches.length,18*cfg.rounds);
    for(let r=1;r<=cfg.rounds;r++){const m=T.matches.filter(x=>x.md===r);assert.equal(m.length,18);assert.equal(new Set(m.flatMap(x=>[x.h,x.a])).size,36)}
    for(const t of all){const H=T.matches.filter(m=>m.h===t),A=T.matches.filter(m=>m.a===t);assert.equal(H.length,cfg.rounds/2);assert.equal(A.length,cfg.rounds/2);
      const o=[...H.map(m=>m.a),...A.map(m=>m.h)];assert.equal(new Set(o).size,cfg.rounds);
      if(cfg.per===2)for(let p=0;p<4;p++){assert.equal(H.filter(m=>pot[m.a]===p).length,1);assert.equal(A.filter(m=>pot[m.h]===p).length,1)}
      else for(let p=0;p<6;p+=2){assert.equal(o.filter(x=>pot[x]===p).length,1);assert.equal(o.filter(x=>pot[x]===p+1).length,1);assert.equal(H.filter(m=>(pot[m.a]>>1)===p/2).length,1)}
      if(T.relaxed<2)assert(o.every(x=>TEAMS[x].c!==TEAMS[t].c)); if(T.relaxed<1){const c={};o.forEach(x=>c[TEAMS[x].c]=(c[TEAMS[x].c]||0)+1);assert(Object.values(c).every(v=>v<=2))}
      const s=T.matches.filter(m=>m.h===t||m.a===t).map(m=>m.h===t); for(let i=2;i<s.length;i++)if(s[i]===s[i-1]&&s[i]===s[i-2]){three++;} if(s[0]===s[1]||s[s.length-1]===s[s.length-2])seqBad++;}
  } else { assert.equal(T.matches.length,96); for(const G of T.groups){assert.equal(G.length,4);G.forEach((t,i)=>assert.equal(pot[t],i)); if(!T.relaxed)assert.equal(new Set(G.map(t=>TEAMS[t].c)).size,4)} 
    for(const t of all){const s=T.matches.filter(m=>m.h===t||m.a===t);assert.equal(s.length,6);assert.equal(s.filter(m=>m.h===t).length,3);assert.equal(new Set(s.map(m=>m.md)).size,6)} }
  T.matches.forEach(m=>{E.simMatch(T,m);goals+=m.s[0]+m.s[1];gm++;draws+=m.s[0]===m.s[1];hw+=m.s[0]>m.s[1]});
  let L; if(fmt==='liga'){L=E.leagueTable(T);assert.equal(L.length,36);for(let i=1;i<36;i++)assert(L[i-1].pts>=L[i].pts);assert.equal(L.reduce((s,t)=>s+t.gf-t.ga,0),0)}
  const seen=[];
  while(E.nextRound(T)){const r=E.drawRound(T);seen.push(r.key);assert.equal(new Set(r.ties.flatMap(t=>[t.a,t.b])).size,r.ties.length*2);
    if(L&&r.key==='po'){const pos=t=>L.findIndex(x=>x.id===t)+1;r.ties.forEach(t=>{assert(pos(t.b)>=9&&pos(t.b)<=16);assert(pos(t.a)>=17&&pos(t.a)<=24)})}
    if(L&&r.key==='r16'){const pos=t=>L.findIndex(x=>x.id===t)+1;r.ties.forEach(t=>{assert(pos(t.b)<=8)}); const top=r.ties.findIndex(t=>pos(t.b)===1),sec=r.ties.findIndex(t=>pos(t.b)===2);assert((top<4)!==(sec<4))}
    if(fmt==='grupy'&&r.key==='r16')r.ties.forEach(t=>{assert(!T.groups.some(G=>G.includes(t.a)&&G.includes(t.b)))});
    r.ties.forEach(t=>{t.legs.forEach((_,i)=>E.simLeg(T,t,i));assert(t.w===t.a||t.w===t.b);const[x,y]=E.agg(t);if(x===y)assert(t.pens&&t.pens[0]!==t.pens[1])})}
  assert.deepEqual(seen,fmt==='liga'?['po','r16','qf','sf','f']:['r16','qf','sf','f']);
  const w=T.ko.at(-1).ties[0].w;if(comp==='lm')champs[w]=(champs[w]||0)+1;return T}
for(let i=0;i<N;i++)for(const c of['lm','le','lk'])for(const f of['liga','grupy'])run(c,f,D[c+':'+f]);
console.log('luzowanie zasad',relax);
// mieszane pule
relax={};for(let i=0;i<N;i++)for(const c of['lm','le','lk']){const s=E.shuffle(ids),f=s.slice(0,36);run(c,'liga',c==='lk'?[0,1,2,3,4,5].map(i=>f.slice(i*6,i*6+6)):[0,1,2,3].map(i=>f.slice(i*9,i*9+9)));run(c,'grupy',[0,1,2,3].map(i=>s.slice(i*8,i*8+8)))}
console.log('mieszane',relax);
// skrajne: wszystkie polskie i angielskie
relax={};const pl=ids.filter(t=>['POL','ENG'].includes(TEAMS[t].c));const f=[...pl,...ids.filter(t=>!pl.includes(t))].slice(0,36);for(let i=0;i<10;i++){run('lm','liga',[0,1,2,3].map(i=>f.slice(i*9,i*9+9)));run('lk','liga',[0,1,2,3,4,5].map(i=>f.slice(i*6,i*6+6)));run('lm','grupy',[0,1,2,3].map(i=>f.slice(i*8,i*8+8)))}
console.log('skrajne',relax);
console.log('śr. czas losowania ms',(time/(N*12)).toFixed(0),'max',maxT.toFixed(0),'gole/mecz',(goals/gm).toFixed(2),'remisy',(draws/gm).toFixed(2),'gosp.',(hw/gm).toFixed(2),'3 z rzędu',three,'złe pocz/koniec',seqBad);
console.log('zwycięzcy LM',Object.entries(champs).sort((a,b)=>b[1]-a[1]).slice(0,14).map(x=>x.join(':')).join(' '));
