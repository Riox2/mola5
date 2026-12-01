'use strict';
const assert=require('node:assert/strict');const {server,create,join,action,view,catalog,rooms,tick,battleDictionary}=require('./server');
function sample(r,p){let s=r.s,g=r.game,f=r.phase;if(f==='write'){if(g==='lie')return ['Bir','İki','Üç'];return g==='bluff'?'yanlış tahmin':p.name+' cevabı'}if(f==='clue')return g==='clue'?'benzersiz'+p.name:g==='taboo'?'uzaktaki nesne':'ipucu';if(f==='guess'&&s.choices)return s.choices.find(x=>x.owner!==p.id).id;if(g==='scale')return s.secret;if(g==='fill')return s.target;if(g==='category')return Array(5).fill(s.letter+' örnek');if(g==='water')return {x:1,y:2,dir:'N'};if(g==='geo')return {lat:40,lon:30};if(s.opts.length)return s.opts.find(x=>!(['spy','impostor'].includes(g)&&f==='guess'&&x===p.id));return s.secret||'yanıt'}
for(let g of catalog.filter(g=>!g.extra)){let {r,p}=create('A');let players=[p,join(r,'B'),join(r,'C')];action(r,p,{op:'config',game:g.id,rounds:3});action(r,p,{op:'start'});for(let phase=0;phase<3&&r.phase!=='result';phase++){let old=r.phase;r.started=Date.now()-1000;if(old==='draw'){action(r,players.find(x=>x.id===r.s.actor),{op:'draw',line:[0,0,1,1]})}for(let p of players){let v=view(r,p);if(v.eligible&&!v.submitted&&r.phase===old){if(g.id==='fill'){action(r,p,{op:'hold',seq:r.seq});r.s.holds[p.id]=Date.now()-r.s.target*1000}action(r,p,{op:'answer',seq:r.seq,value:sample(r,p)})}}if(r.phase===old)throw Error(g.id+' failed to transition from '+old)}assert.equal(r.phase,'result',g.id);assert.ok(r.s.result.rows.length,g.id);action(r,p,{op:'next'});assert.equal(r.round,2);rooms.delete(r.code);console.log('PASS',g.id)}

function extraSample(r,p){let s=r.s,f=r.phase,id=p.id;
switch(f){
case'x-record':return 'A'.repeat(4096);
case'x-record-guess':return s.secret;
case'x-rule':return s.rules[0];
case'x-psych-guess':return s.secret;
case'x-judge':return 'yes';
case'x-num':return s.secret;
case'x-num-vote':return '0';
case'x-order':return s.order.map(x=>x[0]);
case'x-choice':return s.secret;
case'x-bomb':return ({ar:'araba',an:'ananas',el:'elma',ma:'masa',ka:'kalem',su:'suluk',ba:'balon',de:'deniz',at:'atlı',in:'inci'})[s.syllable]+(s.used.length?'a'.repeat(s.used.length):'');
case'x-oracle-clue':return {card:s.hands[id][0],clue:'gizem'};
case'x-oracle-decoy':return s.hands[id][0];
case'x-oracle-vote':return String(s.deck.findIndex(x=>x.owner===s.actor));
case'x-text':return 'Bir kedi';
case'x-phone-draw':case'x-alien-draw':return [[0,0,1,1]];
case'x-phone-guess':return 'Kedi';
case'x-alien-vote':return s.ids.find(x=>x!==id);
case'x-card':{let i=s.hands[id].findIndex(c=>c.slice(0,-1)===s.top.slice(0,-1)||c.slice(-1)===s.top.slice(-1));return i<0?'draw':String(i)}
case'x-night':return s.alive.find(x=>s.roles[id]!=='Vampir'||s.roles[x]!=='Vampir');
case'x-day':return s.alive.find(x=>x!==id);
case'x-district':return {op:'hit',target:s.ids.find(x=>x!==id&&s.hp[x]>0&&((s.roles[id]==='Rakip')===(s.roles[x]!=='Rakip')))||s.ids.find(x=>x!==id&&s.hp[x]>0)};
case'x-agent-clue':return 'nesne';
case'x-agent-pick':return s.board.findIndex(c=>!c.open&&c.team===s.team);
default:throw Error(f)
}}
for(let g of catalog.filter(g=>g.extra&&g.id!=='wordbattle')){let {r,p}=create('A');let players=[p];for(let i=1;i<Math.max(3,g.min);i++)players.push(join(r,String.fromCharCode(65+i)));action(r,p,{op:'config',game:g.id,rounds:3});action(r,p,{op:'start'});assert.ok(g.how.length>80,g.id);
for(let step=0;step<130&&r.phase!=='result';step++){let old=r.phase,stamp=r.started,answers=r.answers;if(g.id==='eye')r.started=Date.now()-4000;for(let x of players){if(r.answers!==answers||r.phase!==old)break;let v=view(r,x);if(g.id==='psych'&&x.id===r.s.actor)assert.equal(v.view.secret,undefined);if(g.id==='reverse'&&x.id!==r.s.actor)assert.equal(v.view.secret,undefined);if(g.id==='reverse'&&old==='x-record-guess')assert.ok(v.view.audio.length>1000);if(g.id==='cards'){assert.equal(v.view.hand.length,r.s.hands[x.id].length);assert.equal(v.view.hands,undefined)}if(g.id==='agents'&&!r.s.captains.includes(x.id))assert.ok(v.view.board.every(c=>c.open||c.team===undefined));if(v.eligible&&!v.submitted)action(r,x,{op:'answer',value:extraSample(r,x)})}assert.ok(r.answers!==answers||r.phase!==old,g.id+' stalled '+old)}
assert.equal(r.phase,'result',g.id);action(r,p,{op:'next'});assert.equal(r.round,2,g.id);rooms.delete(r.code);console.log('PASS',g.id)}

let {r,p}=create('Owner'),b=join(r,'Guest'),c=join(r,'Third');action(r,p,{op:'config',game:'bluff'});action(r,p,{op:'start'});assert.equal(view(r,b).view.secret,undefined);for(let x of [p,b,c])action(r,x,{op:'answer',value:'fake '+x.name});assert.equal(view(r,b).view.choices.some(x=>'correct'in x||'owner'in x),false);assert.throws(()=>action(r,b,{op:'answer',value:r.s.choices.find(x=>x.owner===b.id).id}));assert.throws(()=>action(r,b,{op:'next'}));console.log('PASS hidden answers and host permissions');

function setupGame(id,n=3){let {r,p}=create('A');for(let i=1;i<n;i++)join(r,'P'+i);action(r,p,{op:'config',game:id,rounds:id==='wordbattle'?1:3});action(r,p,{op:'start'});return r}
for(let id of ['majority','either','tier','food']){let r=setupGame(id);for(let p of r.players)action(r,p,{op:'answer',seq:r.seq,value:r.s.opts[0]});assert.ok(r.players.every(p=>p.score===3),id);rooms.delete(r.code)}
{let r=setupGame('timing');assert.throws(()=>action(r,r.players[0],{op:'answer',seq:r.seq,value:0}));for(let p of r.players){r.started=Date.now()-r.s.target*1000;action(r,p,{op:'answer',seq:r.seq,value:9999})}assert.ok(r.players.every(p=>p.score===5));rooms.delete(r.code)}
{let r=setupGame('fill');let p=r.players[0];assert.throws(()=>action(r,p,{op:'answer',seq:r.seq,value:r.s.target}));action(r,p,{op:'hold',seq:r.seq});r.s.holds[p.id]=Date.now()-(r.s.target+1)*1000;action(r,p,{op:'answer',seq:r.seq,value:0});for(let p of r.players.slice(1)){action(r,p,{op:'hold',seq:r.seq});r.s.holds[p.id]=Date.now()-(r.s.target-1)*1000;action(r,p,{op:'answer',seq:r.seq,value:999})}assert.equal(r.players[0].score,0);assert.ok(r.players.slice(1).every(p=>p.score===5));rooms.delete(r.code)}
{let r=setupGame('bomb'),seq=r.seq,p=r.players[0];action(r,p,{op:'answer',seq,value:extraSample(r,p)});assert.throws(()=>action(r,r.players[1],{op:'answer',seq,value:extraSample(r,r.players[1])}));rooms.delete(r.code)}
{let r=setupGame('eye'),p=r.players[0];assert.throws(()=>action(r,p,{op:'answer',seq:r.seq,value:r.s.secret}));r.started=Date.now()-4000;assert.equal(view(r,p).view.dots.length,0);rooms.delete(r.code)}
{let r=setupGame('draw'),p=r.players.find(x=>x.id!==r.s.actor);assert.throws(()=>action(r,p,{op:'answer',seq:r.seq,value:'wrong'}));assert.equal(view(r,p).submitted,false);action(r,p,{op:'answer',seq:r.seq,value:r.s.secret});assert.equal(view(r,p).submitted,true);rooms.delete(r.code)}
{let r=setupGame('author');for(let p of r.players)action(r,p,{op:'answer',seq:r.seq,value:'answer '+p.name});assert.ok(r.players.every(p=>view(r,p).eligible&&view(r,p).view.actor===undefined));let correct=r.s.choices.find(x=>x.correct).id;for(let p of r.players)action(r,p,{op:'answer',seq:r.seq,value:correct});assert.equal(r.players.find(p=>p.id===r.s.actor).score,0);rooms.delete(r.code)}
console.log('PASS quality regressions: majority scoring, timing ties, server hold, stale phases, eye exposure, drawing retry, anonymous author');


{let r=setupGame('wordbattle',2);let a=r.players[r.s.turn],b=r.players[1-r.s.turn];let play=(p,w,seq=r.seq)=>action(r,p,{op:'answer',value:w,seq});let timeout=()=>{r.deadline=Date.now()-1;tick(r)};
assert.ok(battleDictionary.has('baker')&&battleDictionary.has('river')&&battleDictionary.has('rabbit')&&battleDictionary.has('tree'));
assert.equal(r.rounds,1);assert.equal(r.s.lives[a.id],3);assert.equal(r.s.lives[b.id],3);assert.equal(r.deadline-r.started,15000);
r.s.letter='b';const seq=r.seq;
assert.throws(()=>play(b,'baker'));assert.throws(()=>play(a,'baker is good'));assert.throws(()=>play(a,'bşeker'));assert.throws(()=>play(a,'bzzqqxxfakeword'));assert.throws(()=>play(a,'apple'));assert.equal(r.seq,seq);assert.equal(r.s.lives[a.id],3);
play(a,'BAKER');assert.equal(r.s.letter,'r');assert.equal(r.s.ids[r.s.turn],b.id);assert.equal(r.deadline-r.started,15000);assert.throws(()=>play(b,'river',seq));play(b,'river');assert.equal(r.s.letter,'r');play(a,'rabbit');assert.equal(r.s.letter,'t');play(b,'tree');r.s.letter='b';assert.throws(()=>play(a,'baker'));
let lastLetter=r.s.letter;timeout();assert.equal(r.s.lives[a.id],2);assert.equal(r.s.ids[r.s.turn],b.id);assert.ok(r.s.letter!==lastLetter);assert.equal(r.s.lastWord,'');assert.equal(r.deadline-r.started,15000);
timeout();assert.equal(r.s.lives[b.id],2);timeout();assert.equal(r.s.lives[a.id],1);timeout();assert.equal(r.s.lives[b.id],1);timeout();assert.equal(r.s.lives[a.id],0);assert.equal(r.phase,'finished');assert.equal(r.s.winner,b.id);assert.equal(b.score,1);
assert.equal(view(r,b).view.winner,b.id);assert.equal(view(r,b).view.wordCount,4);
action(r,r.players.find(p=>p.id===r.host),{op:'lobby'});assert.throws(()=>join(r,'Third'));action(r,r.players.find(p=>p.id===r.host),{op:'start'});assert.ok(Object.values(r.s.lives).every(n=>n===3));assert.equal(r.s.used.length,0);
rooms.delete(r.code);console.log('PASS wordbattle: valid chain, bad inputs, duplicate, stale turn, deadline, lives, winner, rematch and 1v1 limit')}
{let r=setupGame('wordbattle',2);let a=r.players[0],b=r.players[1];action(r,a,{op:'leave'});assert.equal(r.phase,'finished');assert.equal(r.s.winner,b.id);rooms.delete(r.code);console.log('PASS wordbattle forfeit')}


// Configurable phase times and private psychiatrist rule / synchronized target.
{let r=setupGame('psych',3),a=r.players.find(p=>p.id===r.s.actor),others=r.players.filter(p=>p!==a),[b,c]=others;
assert.equal(r.deadline-r.started,60000);assert.equal(view(r,b).view.ruleOptions.length,4);assert.equal(view(r,a).view.ruleOptions,undefined);
assert.throws(()=>action(r,a,{op:'psych-custom',seq:r.seq,value:'Her cevaba şehir ekle'}));
action(r,b,{op:'psych-custom',seq:r.seq,value:'Her cevaba şehir ekle'});assert.equal(view(r,c).view.ruleOptions.length,5);assert.equal(view(r,a).view.psychCustom,undefined);
for(let p of others)action(r,p,{op:'answer',seq:r.seq,value:r.s.customRule});assert.equal(r.phase,'x-psych-guess');assert.equal(view(r,a).view.secret,undefined);assert.equal(view(r,c).view.secret,'Her cevaba şehir ekle');
assert.throws(()=>action(r,c,{op:'psych-select',seq:r.seq,target:b.id}));action(r,a,{op:'psych-select',seq:r.seq,target:b.id});assert.equal(view(r,c).view.psychTarget,b.id);
action(r,a,{op:'psych-question',seq:r.seq,target:b.id,value:'Nasılsın?'});action(r,b,{op:'psych-reply',seq:r.seq,question:'Nasılsın?',value:'İyiyim.'});assert.equal(view(r,c).view.psychReply,'İyiyim.');
assert.throws(()=>action(r,a,{op:'psych-penalty',seq:r.seq,target:b.id}));action(r,c,{op:'psych-penalty',seq:r.seq,target:b.id});assert.equal(b.score,-2);assert.equal(view(r,b).view.psychPenaltyEvents[0].target,b.id);assert.throws(()=>action(r,c,{op:'psych-penalty',seq:r.seq,target:b.id}));rooms.delete(r.code);console.log('PASS psychiatrist rules, secrecy, question, target and penalty')}
{let {r,p}=create('A');join(r,'B');action(r,p,{op:'config',game:'timing',rounds:99,seconds:999});assert.equal(r.rounds,30);assert.equal(r.seconds,60);action(r,p,{op:'start'});assert.equal(r.deadline-r.started,60000);rooms.delete(r.code);console.log('PASS per-game time and round limits')}
{let {r,p}=create('A');join(r,'B');action(r,p,{op:'config',game:'wordbattle',rounds:2,seconds:30});action(r,p,{op:'start'});assert.equal(r.deadline-r.started,30000);for(let i=0;i<5;i++){r.deadline=Date.now()-1;tick(r)}assert.equal(r.phase,'result');action(r,p,{op:'next'});assert.equal(r.round,2);assert.equal(r.phase,'x-wordbattle');rooms.delete(r.code);console.log('PASS multiple Word Battle rounds')}

(async()=>{await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));let url='http://127.0.0.1:'+server.address().port;const api=async x=>{let res=await fetch(url+'/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(x)});return {status:res.status,data:await res.json()}};try{assert.equal((await(await fetch(url+'/health')).json()).games,catalog.length);assert.match(await(await fetch(url)).text(),/Mola5/);let {data:a}=await api({op:'create',name:'Host'});let {data:b}=await api({op:'join',code:a.code,name:'Guest'});assert.equal(b.players.length,2);assert.equal((await api({op:'start',code:a.code,key:b.key})).status,400);assert.equal((await api({op:'poll',code:a.code,key:'bad'})).status,403);let started=await api({op:'start',code:a.code,key:a.key});assert.equal(started.status,200);let choice=started.data.view.opts[0];assert.ok(choice);assert.equal((await api({op:'answer',code:a.code,key:a.key,seq:started.data.seq,value:choice})).status,200);let result=await api({op:'answer',code:a.code,key:b.key,seq:started.data.seq,value:choice});assert.equal(result.status,200);assert.equal(result.data.phase,'result');assert.equal(result.data.players[0].score,3);console.log('PASS real HTTP two-player room');}finally{server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
