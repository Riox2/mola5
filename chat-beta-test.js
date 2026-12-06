'use strict';
const assert=require('node:assert/strict');
const {server,rooms}=require('./server');
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
async function call(route,body,cookie=''){const res=await fetch(base+route,{method:'POST',headers:{'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify(body)});return {status:res.status,data:await res.json(),cookie:res.headers.get('set-cookie')?.split(';')[0]}}
const acct=async name=>call('/api/account',{op:'register',name,password:'test-password-123'}),players=[];
try{for(let i=0;i<5;i++){const a=await acct('BetaTest'+i);assert.equal(a.status,200);players.push(a)}
const api=(p,b)=>call('/api',b,players[p].cookie),voice=(p,b)=>call('/api/voice',b,players[p].cookie),acc=(p,b)=>call('/api/account',b,players[p].cookie),list=async()=> (await (await fetch(base+'/api/public-rooms')).json()).rooms;
const a=await api(0,{op:'create',roomType:'chat',visibility:'private'});assert.equal(a.status,200);assert.equal(a.data.social.mode,'chat');const room=a.data.code,k=a.data.key;assert.ok(!(await list()).some(x=>x.code===room));
assert.equal((await api(0,{op:'start',code:room,key:k})).status,400);
assert.equal((await api(0,{op:'config',game:'quiz',code:room,key:k})).status,400);
assert.equal((await api(0,{op:'room-privacy',visibility:'public',code:room,key:k})).status,200);assert.equal((await list()).find(x=>x.code===room).roomType,'chat');
const keys=[k];for(let i=1;i<4;i++){const b=await api(i,{op:'join',code:room});assert.equal(b.status,200);keys.push(b.data.key)}
assert.equal((await api(4,{op:'join',code:room})).status,400);assert.ok(!(await list()).some(x=>x.code===room));
const v=await voice(0,{op:'join',code:room,key:k,muted:true});assert.equal(v.status,200);assert.equal(v.data.peers[0].muted,true);
await voice(1,{op:'join',code:room,key:keys[1],muted:true});assert.equal((await voice(0,{op:'mute',code:room,key:k,muted:true,sharing:true,deafened:true})).status,200);
const peers=(await voice(1,{op:'poll',code:room,key:keys[1]})).data.peers;assert.ok(peers.find(p=>p.id===a.data.you).sharing);assert.ok(peers.find(p=>p.id===a.data.you).deafened);assert.equal((await voice(4,{op:'poll',code:room,key:k})).status,403);
const photo='data:image/jpeg;base64,'+Buffer.from([255,216,255,224,0,8,1,2,3,4,255,217]).toString('base64');
let p=await acc(0,{op:'profile',avatar:'🎮',theme:'classic',color:'lime',avatarPhoto:photo});assert.equal(p.status,200);assert.equal(p.data.profile.avatarPhoto,photo);
assert.equal((await acc(0,{op:'profile',avatar:'🎮',theme:'classic',color:'lime',avatarPhoto:'data:image/svg+xml;base64,AAAA'})).status,400);
assert.equal((await api(1,{op:'poll',code:room,key:keys[1]})).data.players.find(p=>p.id===a.data.you).avatarPhoto,photo);
assert.equal((await acc(0,{op:'profile',avatar:'🎮',theme:'classic',color:'lime',avatarPhoto:null})).data.profile.avatarPhoto,null);
assert.equal((await voice(0,{op:'leave',code:room,key:k})).status,200);assert.ok(!(await voice(1,{op:'poll',code:room,key:keys[1]})).data.peers.some(p=>p.id===a.data.you));
for(let i=0;i<4;i++)assert.equal((await api(i,{op:'leave',code:room,key:keys[i]})).status,200);assert.ok(!rooms.has(room));console.log('PASS chat room beta API, room visibility/capacity, media state, membership and profile photo');
}finally{await new Promise(r=>server.close(r))}})().catch(e=>{console.error(e);process.exitCode=1});
