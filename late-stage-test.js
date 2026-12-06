'use strict';
const assert=require('node:assert/strict');
const bank=require('./race-game-bank');
const {create,join,action,view,rooms}=require('./server');
assert.equal(bank.cities.length,81);
assert.equal(new Set(bank.cities.map(x=>x[0])).size,81);
assert.ok(bank.numeric.length>=1000);
assert.equal(new Set(bank.numeric.map(x=>x[0])).size,bank.numeric.length);
assert.ok(bank.ordering.length>=100);
assert.ok(Math.abs(bank.km({lat:0,lon:0},{lat:0,lon:1})-111.195)<.1);
assert.equal(bank.km({lat:40,lon:30},{lat:40,lon:30}),0);
const w=bank.water([['a',{x:0,y:0,dir:'E'}],['b',{x:0,y:0,dir:'S'}],['c',{x:4,y:0,dir:'W'}]],[[2,0]]);
assert.ok(w.collisions.has('a')&&w.collisions.has('b'));assert.equal(w.shots.c,undefined);
function setup(game,n,rounds=3){const {r,p}=create('Late A');for(let i=1;i<n;i++)join(r,'Late '+i);action(r,p,{op:'config',game,rounds});action(r,p,{op:'start'});return r}
function send(r,p,value){action(r,p,{op:'answer',seq:r.seq,value})}
for(const g of ['tug','horse','geo','estimate','order']){const r=setup(g,3);try{assert.equal(r.raceDeck.length,r.rounds);assert.equal(new Set(r.raceDeck.map(x=>JSON.stringify(x))).size,r.rounds)}finally{rooms.delete(r.code)}}
{const r=setup('water',3);try{const [a,b,c]=r.players;send(r,a,{x:1,y:2,dir:'E'});send(r,b,{x:1,y:2,dir:'N'});send(r,c,{x:4,y:2,dir:'W'});assert.equal(r.phase,'result');assert.equal(a.score,0);assert.equal(b.score,0);assert.ok(c.score>0)}finally{rooms.delete(r.code)}}
{const r=setup('mafia',7);try{const d=r.players.find(p=>r.s.roles[p.id]==='Dedektif');assert.ok(d);const target=r.players.find(p=>p!==d);assert.throws(()=>send(r,d,d.id));send(r,d,target.id);for(const p of r.players.filter(p=>p!==d&&view(r,p).eligible))send(r,p,r.s.alive.find(x=>r.s.roles[p.id]!=='Vampir'||r.s.roles[x]!=='Vampir'));assert.equal(view(r,d).view.investigations.length,1);assert.equal(view(r,target).view.investigations,undefined)}finally{rooms.delete(r.code)}}
{const r=setup('cards',3);try{const p=r.players[0];r.s.turn=0;r.s.top='🔴1';r.s.hands[p.id]=['🔴0','🔵2'];send(r,p,'0');assert.equal(r.s.turn,0);assert.match(r.s.lastCardEffect,/ek hamle/)}finally{rooms.delete(r.code)}}
console.log('PASS stages 6–10 partial regression checks');

assert.ok(bank.worldCities.length>=80);assert.equal(bank.bounds('world').minLon,-180);
{const {r,p}=create('World');join(r,'Guest');try{action(r,p,{op:'config',game:'geo',geoMode:'world',rounds:3});action(r,p,{op:'start'});assert.equal(view(r,p).view.geoBounds.maxLon,180);send(r,p,{lat:0,lon:-130})}finally{rooms.delete(r.code)}}
{const {r,p}=create('Flag');const q=join(r,'Guest');try{action(r,p,{op:'config',game:'worldquiz',flagContinent:'oceania',flagDifficulty:'hard',rounds:197});assert.equal(r.rounds,14);action(r,p,{op:'start'});assert.equal(r.deadline-r.started,12000);assert.equal(view(r,p).view.world.correct,undefined);send(r,p,r.s.world.correct);send(r,q,r.s.world.correct)}finally{rooms.delete(r.code)}}
{const {r,p}=create('Cards');join(r,'Guest');try{action(r,p,{op:'config',game:'uno',unoMode:'single',rounds:1});action(r,p,{op:'start'});const a=r.players[r.s.turn];send(r,a,'draw');assert.throws(()=>send(r,a,'draw'))}finally{rooms.delete(r.code)}}
{const r=setup('oracle',4);try{assert.equal(new Set(Object.values(r.s.hands).flat()).size,12);assert.ok(Object.values(r.s.hands).flat().every(x=>/^art-\d+-\d+$/.test(x)))}finally{rooms.delete(r.code)}}
{const r=setup('district',4);try{const p=r.players.find(x=>x.id===r.s.leader);assert.equal(view(r,p).view.special,'rally');send(r,p,{op:'special'});assert.equal(view(r,p).view.special,null)}finally{rooms.delete(r.code)}}
console.log('PASS world geography, regional flags, UNO option, illustrated cards and district abilities');

const {catalog,tick}=require('./server');
assert.equal(catalog.length,50);assert.ok(bank.ordering.length>=200);
for(const g of catalog.filter(g=>g.id!=='music'))for(const n of new Set([g.min,g.max])){const {r,p}=create('Timeout owner');try{for(let i=1;i<n;i++)join(r,'Timeout '+i);action(r,p,{op:'config',game:g.id,rounds:1});action(r,p,{op:'start'});for(let step=0;step<260&&!['result','finished'].includes(r.phase);step++){for(const player of r.players){const v=view(r,player);assert.equal(v.game,g.id);assert.equal(v.players.length,n)}r.deadline=Date.now()-1;tick(r)}assert.ok(['result','finished'].includes(r.phase),g.id+' did not finish for '+n+' players: '+r.phase);assert.ok(r.s.result,g.id+' missing result');if(r.phase==='result')action(r,p,{op:'next'});assert.equal(r.phase,'finished',g.id);action(r,p,{op:'lobby'});assert.equal(r.phase,'lobby');}finally{rooms.delete(r.code)}}
console.log('PASS 49 games minimum/maximum player timeout, match end and lobby replay flows');

// All non-melody games with ordinary between-round results get one authoritative deadline.
for(const g of catalog.filter(g=>!['music','anagram'].includes(g.id))){const {r,p}=create('Auto owner');try{for(let i=1;i<g.min;i++)join(r,'Auto '+i);action(r,p,{op:'config',game:g.id,rounds:2});action(r,p,{op:'start'});for(let step=0;step<260&&r.phase!=='result';step++){if(r.phase==='finished')break;r.deadline=Date.now()-1;tick(r)}assert.equal(r.phase,'result',g.id);const deadline=r.autoNextAt;assert.ok(deadline>Date.now()&&deadline-Date.now()<=3000,g.id);for(const x of r.players)assert.equal(view(r,x).autoNextAt,deadline,g.id);tick(r);assert.equal(r.round,1,g.id);assert.equal(r.autoNextAt,deadline,g.id);r.autoNextAt=Date.now()-1;tick(r);assert.equal(r.round,2,g.id);assert.equal(r.autoNextAt,0,g.id);assert.notEqual(r.phase,'result',g.id);for(let step=0;step<260&&!['result','finished'].includes(r.phase);step++){r.deadline=Date.now()-1;tick(r)}assert.ok(['result','finished'].includes(r.phase),g.id);assert.equal(r.autoNextAt||0,0,g.id);tick(r);assert.equal(r.round,2,g.id)}finally{rooms.delete(r.code)}}
{const {r,p}=create('Auto departure');const q=join(r,'Auto guest');try{action(r,p,{op:'config',game:'majority',rounds:2});action(r,p,{op:'start'});r.deadline=Date.now()-1;tick(r);assert.ok(r.autoNextAt);action(r,p,{op:'leave'});assert.equal(r.host,q.id);r.autoNextAt=Date.now()-1;tick(r);assert.equal(r.phase,'finished');assert.equal(r.round,1)}finally{rooms.delete(r.code)}}
{const {r,p}=create('Music unchanged');join(r,'Guest');try{action(r,p,{op:'config',game:'music',rounds:2});action(r,p,{op:'start'});r.deadline=Date.now()-1;tick(r);assert.equal(r.phase,'result');assert.equal(r.autoNextAt||0,0);assert.equal(r.round,1)}finally{rooms.delete(r.code)}}
console.log('PASS 48 game auto-round deadlines, synchronized views, final-round pause, departing host and music preservation');
