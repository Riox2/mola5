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
for(let g of catalog.filter(g=>g.extra&&!['wordbattle','chess'].includes(g.id))){let {r,p}=create('A');let players=[p];for(let i=1;i<Math.max(3,g.min);i++)players.push(join(r,String.fromCharCode(65+i)));action(r,p,{op:'config',game:g.id,rounds:3});action(r,p,{op:'start'});assert.ok(g.how.length>80,g.id);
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



const chess=require('./chess');
function perft(s,d){if(!d)return 1;let n=0;for(let m of chess.legal(s))n+=perft(chess.apply(s,m),d-1);return n}
for(let [fen,depth,expected] of [[chess.START,4,197281],['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1',3,97862],['8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1',4,43238],['r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1',3,9467]])assert.equal(perft(chess.parse(fen),depth),expected);
console.log('PASS chess perft: 347848 leaf positions');
function chMove(s,uci){let m=chess.legal(s).find(m=>chess.uci(m)===uci);assert.ok(m,uci);return chess.apply(s,m)}
function chRoom(rounds=1,seconds=300){let {r,p}=create('White candidate');join(r,'Black candidate');action(r,p,{op:'config',game:'chess',rounds,seconds});assert.throws(()=>join(r,'Third'));action(r,p,{op:'start'});return r}
function chPlayer(r,color){return r.players.find(p=>p.id===r.s.chess[color])}
function chPlay(r,uci){let p=chPlayer(r,r.s.chess.position.t===1?'white':'black');action(r,p,{op:'chess-move',seq:r.seq,move:uci})}
{let s=chess.parse('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');assert.ok(chess.legal(s).some(m=>chess.uci(m)==='e1g1'));s=chMove(s,'e1g1');assert.equal(s.b[118],'K');assert.equal(s.b[117],'R');assert.equal(s.c&3,0);
s=chess.parse('4kr2/8/8/8/8/8/8/R3K2R w KQ - 0 1');assert.ok(!chess.legal(s).some(m=>chess.uci(m)==='e1g1'));
s=chess.parse('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1');s=chMove(s,'e5d6');assert.equal(chess.board(s)[27],'.');assert.equal(chess.board(s)[19],'P');
s=chess.parse('k3r3/8/8/3pP3/8/8/8/4K3 w - d6 0 1');assert.ok(!chess.legal(s).some(m=>chess.uci(m)==='e5d6'));
s=chess.parse('7k/P7/8/8/8/8/8/4K3 w - - 0 1');assert.equal(chess.legal(s).filter(m=>chess.uci(m).startsWith('a7a8')).length,4);s=chMove(s,'a7a8n');assert.equal(chess.board(s)[0],'N');
assert.equal(chess.status(chess.parse('7k/5K2/6Q1/8/8/8/8/8 b - - 0 1'),1).reason,'Pat · beraberlik');assert.ok(chess.insufficient(chess.parse('7k/8/8/8/8/8/8/4K3 w - - 0 1')));
assert.equal(chess.status(chess.parse('7k/8/8/8/8/8/6R1/4K3 w - - 100 1'),1).claim,'50 hamle kuralı');assert.equal(chess.status(chess.parse('7k/8/8/8/8/8/6R1/4K3 w - - 150 1'),1).done,true);
console.log('PASS chess special moves, pinned en passant, promotion, stalemate and move rules')}
{let r=chRoom(2),w=chPlayer(r,'white'),b=chPlayer(r,'black'),seq=r.seq;assert.equal(view(r,w).view.chess.board,'rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR');assert.equal(view(r,b).view.chess.legal.length,0);assert.throws(()=>action(r,b,{op:'chess-move',seq,move:'e7e5'}));assert.throws(()=>action(r,w,{op:'chess-move',seq,move:'e2e5'}));assert.throws(()=>action(r,w,{op:'answer',seq,value:'e2e4'}));
r.started-=2500;r.deadline-=2500;chPlay(r,'f2f3');assert.ok(r.s.chess.clocks.white<=297500);assert.equal(r.s.chess.clocks.black,300000);assert.throws(()=>action(r,b,{op:'chess-move',seq,move:'e7e5'}));chPlay(r,'e7e5');chPlay(r,'g2g4');chPlay(r,'d8h4');assert.equal(r.phase,'result');assert.equal(r.s.chess.ended.winner,b.id);assert.equal(r.s.chess.moves[3].san,'Qh4#');assert.equal(b.score,2);action(r,r.players.find(p=>p.id===r.host),{op:'next'});assert.equal(r.s.chess.white,b.id);assert.equal(r.s.chess.black,w.id);assert.equal(r.s.chess.clocks.white,300000);action(r,w,{op:'chess-resign',seq:r.seq});assert.equal(r.phase,'finished');assert.equal(b.score,4);rooms.delete(r.code);console.log('PASS chess room: legal turns, stale request, clocks, mate, color swap, resign and series score')}
{let r=chRoom(),w=chPlayer(r,'white'),b=chPlayer(r,'black');action(r,w,{op:'chess-offer',seq:r.seq});assert.throws(()=>action(r,w,{op:'chess-draw-response',seq:r.seq,accept:true}));action(r,b,{op:'chess-draw-response',seq:r.seq,accept:true});assert.equal(r.s.chess.ended.result,'½-½');assert.equal(w.score,1);assert.equal(b.score,1);rooms.delete(r.code);console.log('PASS chess agreed draw')}
{let r=chRoom();for(let i=0;i<2;i++)for(let m of ['g1f3','g8f6','f3g1','f6g8'])chPlay(r,m);let w=chPlayer(r,'white');assert.equal(view(r,w).view.chess.claim,'Üç kez tekrar');action(r,w,{op:'chess-claim',seq:r.seq});assert.equal(r.phase,'finished');assert.equal(r.s.chess.ended.result,'½-½');rooms.delete(r.code);console.log('PASS chess threefold repetition claim')}
{let r=chRoom();for(let i=0;i<4;i++)for(let m of ['g1f3','g8f6','f3g1','f6g8'])chPlay(r,m);assert.equal(r.phase,'finished');assert.match(r.s.chess.ended.reason,/Beş kez/);rooms.delete(r.code);console.log('PASS chess automatic fivefold repetition')}
{let r=chRoom(1,60),b=chPlayer(r,'black');r.started-=61000;r.deadline=r.started+60000;tick(r);assert.equal(r.phase,'finished');assert.equal(r.s.chess.ended.winner,b.id);assert.equal(r.s.chess.clocks.white,0);rooms.delete(r.code);console.log('PASS chess flag fall')}
{let r=chRoom(3),w=chPlayer(r,'white'),b=chPlayer(r,'black');action(r,w,{op:'leave'});assert.equal(r.phase,'finished');assert.equal(r.s.chess.ended.winner,b.id);assert.ok(r.matchAborted);rooms.delete(r.code);console.log('PASS chess opponent departure')}

(async()=>{await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));let url='http://127.0.0.1:'+server.address().port;const api=async(x,cookie='',route='/api')=>{let res=await fetch(url+route,{method:'POST',headers:{'Content-Type':'application/json',...(cookie?{Cookie:cookie}:{})},body:JSON.stringify(x)});return {status:res.status,data:await res.json(),cookie:(res.headers.get('set-cookie')||'').split(';')[0]}};
const account=(x,cookie='')=>api(x,cookie,'/api/account'),voice=(x,cookie)=>api(x,cookie,'/api/voice'),list=async()=>(await(await fetch(url+'/api/public-rooms')).json()).rooms;
try{assert.equal((await(await fetch(url+'/health')).json()).games,catalog.length);let html=await(await fetch(url)).text();assert.match(html,/Mola5/);for(let m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi))new Function(m[1]);
assert.equal((await api({op:'create',name:'Han'})).status,401);
const pw='test-password-123';let aa=await account({op:'register',name:'Han',password:pw});assert.equal(aa.status,200);assert.ok(aa.cookie);assert.equal(aa.data.profile.name,'Han');assert.equal(aa.data.profile.passwordHash,undefined);
assert.equal((await account({op:'register',name:' hAN ',password:pw})).status,409);assert.equal((await account({op:'login',name:'han',password:'wrong-password'})).status,401);let login=await account({op:'login',name:'hAN',password:pw});assert.equal(login.status,200);assert.equal(login.data.profile.name,'Han');
let bb=await account({op:'register',name:'Guest',password:pw}),cc=await account({op:'register',name:'Third',password:pw});assert.equal(bb.status,200);assert.equal(cc.status,200);
let profile=await account({op:'profile',avatar:'🦊',theme:'ocean',color:'blue',bio:'Mola oyuncusu'},aa.cookie);assert.equal(profile.data.profile.avatar,'🦊');assert.equal((await account({op:'profile',avatar:'bad',theme:'ocean',color:'blue'},aa.cookie)).status,400);
let lookup=await account({op:'public-profile',name:'Han'},bb.cookie);assert.equal(lookup.data.profile.bio,'Mola oyuncusu');assert.equal(lookup.data.profile.passwordHash,undefined);assert.equal(lookup.data.profile.salt,undefined);
let {data:a,status:created}=await api({op:'create',name:'Spoof',game:'majority',visibility:'public'},aa.cookie);assert.equal(created,200);assert.equal(a.players[0].name,'Han');assert.equal(a.players[0].avatar,'🦊');assert.equal((await api({op:'create'},login.cookie)).status,409);
let privateRoom=await api({op:'create',visibility:'private'},cc.cookie);assert.equal(privateRoom.status,200);let open=await list();assert.ok(open.some(r=>r.code===a.code));assert.ok(!open.some(r=>r.code===privateRoom.data.code));
assert.equal((await api({op:'join',code:a.code},cc.cookie)).status,409);await api({op:'leave',code:privateRoom.data.code,key:privateRoom.data.key},cc.cookie);
let {data:b}=await api({op:'join',code:a.code},bb.cookie);assert.equal(b.players.length,2);assert.equal((await api({op:'poll',code:a.code,key:a.key},bb.cookie)).status,403);assert.equal((await api({op:'start',code:a.code,key:b.key},bb.cookie)).status,400);
assert.equal((await api({op:'room-privacy',code:a.code,key:b.key,visibility:'private'},bb.cookie)).status,400);assert.equal((await api({op:'room-privacy',code:a.code,key:a.key,visibility:'private'},aa.cookie)).status,200);assert.ok(!(await list()).some(x=>x.code===a.code));
let react=await api({op:'react',code:a.code,key:b.key,value:'😂'},bb.cookie);assert.equal(react.status,200);assert.ok(react.data.social.reactions.some(x=>x.player==='Guest'&&x.value==='😂'));assert.equal((await api({op:'react',code:a.code,key:b.key,value:'😂'},bb.cookie)).status,400);
let v1=await voice({op:'join',code:a.code,key:a.key},aa.cookie),v2=await voice({op:'join',code:a.code,key:b.key},bb.cookie);assert.equal(v1.status,200);assert.equal(v2.data.peers.length,2);
let target=v2.data.peers.find(x=>x.id===b.you);assert.equal((await voice({op:'signal',code:a.code,key:a.key,target:b.you,epoch:target.epoch,data:{type:'offer',sdp:'v=0'}},aa.cookie)).status,200);
assert.equal((await voice({op:'poll',code:a.code,key:a.key},aa.cookie)).data.messages.length,0);let msg=(await voice({op:'poll',code:a.code,key:b.key},bb.cookie)).data.messages[0];assert.equal(msg.from,a.you);assert.equal(msg.data.type,'offer');
assert.equal((await voice({op:'signal',code:a.code,key:a.key,target:b.you,epoch:'bad',data:{type:'offer',sdp:'v=0'}},aa.cookie)).status,409);
assert.equal((await voice({op:'mute',code:a.code,key:b.key,muted:true},bb.cookie)).data.peers.find(x=>x.id===b.you).muted,true);
assert.equal((await api({op:'room-voice',code:a.code,key:b.key,enabled:false},bb.cookie)).status,400);assert.equal((await api({op:'room-voice',code:a.code,key:a.key,enabled:false},aa.cookie)).data.social.voicePeers.length,0);assert.equal((await voice({op:'join',code:a.code,key:b.key},bb.cookie)).status,403);
let settings=await api({op:'config',code:a.code,key:a.key,game:'majority',rounds:1},aa.cookie);assert.equal(settings.data.rounds,1);let started=await api({op:'start',code:a.code,key:a.key},aa.cookie);assert.equal(started.status,200);let choice=started.data.view.opts[0];assert.ok(choice);
assert.equal((await api({op:'answer',code:a.code,key:a.key,seq:started.data.seq,value:choice},aa.cookie)).status,200);let result=await api({op:'answer',code:a.code,key:b.key,seq:started.data.seq,value:choice},bb.cookie);assert.equal(result.status,200);assert.equal(result.data.phase,'result');assert.equal(result.data.players[0].score,3);assert.equal(result.data.social.myProfile.matches,1);assert.equal(result.data.social.myProfile.xp,40);assert.ok(result.data.social.myProfile.achievements.find(x=>x.id==='first').unlocked);
await api({op:'poll',code:a.code,key:b.key},bb.cookie);await api({op:'next',code:a.code,key:a.key},aa.cookie);let after=await account({op:'me'},bb.cookie);assert.equal(after.data.profile.matches,1);assert.equal(after.data.profile.xp,40);
await api({op:'lobby',code:a.code,key:a.key},aa.cookie);let configured=await api({op:'config',code:a.code,key:a.key,game:'chess',rounds:1,seconds:180},aa.cookie);assert.equal(configured.data.game,'chess');let cs=await api({op:'start',code:a.code,key:a.key},aa.cookie);assert.equal(cs.status,200);let white=cs.data.view.chess.white===a.you?{key:a.key,cookie:aa.cookie}:{key:b.key,cookie:bb.cookie};let black=white.key===a.key?{key:b.key,cookie:bb.cookie}:{key:a.key,cookie:aa.cookie};let cm=await api({op:'chess-move',code:a.code,key:white.key,seq:cs.data.seq,move:'e2e4'},white.cookie);assert.equal(cm.status,200);assert.equal(cm.data.view.chess.moves[0].san,'e4');let cp=await api({op:'poll',code:a.code,key:black.key},black.cookie);assert.equal(cp.data.view.chess.board,cm.data.view.chess.board);assert.ok(cp.data.view.chess.legal.includes('e7e5'));assert.equal((await api({op:'chess-resign',code:a.code,key:black.key,seq:cp.data.seq},black.cookie)).data.phase,'finished');console.log('PASS HTTP chess two-account synchronization and match end');
let resume=await api({op:'join',code:a.code},login.cookie);assert.equal(resume.status,200);assert.equal(resume.data.key,a.key);assert.equal((await account({op:'logout'},bb.cookie)).status,400);await api({op:'leave',code:a.code,key:b.key},bb.cookie);assert.equal((await account({op:'logout'},bb.cookie)).status,200);assert.equal((await account({op:'me'},bb.cookie)).data.profile,null);
console.log('PASS HTTP account auth, unique names, privacy, profiles, reactions, voice signaling, permissions, XP idempotence and resume');
}finally{server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
