'use strict';
const crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
const REACTIONS=['😂','👏','🔥','😮','❤️','😎','🎉','😤'];
const AVATARS=['🎮','😎','🐱','🦊','🐻','👾','🤖','🦉','🐉','🦄','🍀','🚀'];
const THEMES=['classic','violet','ocean','sunset','forest'];
const COLORS=['lime','blue','pink','gold','purple','cyan'];
const ACHIEVEMENTS=[['first','İlk Mola','İlk maçını tamamla'],['winner','İlk Zafer','Bir maç kazan'],['five','Mola Müdavimi','5 maç tamamla'],['ten','Kıdemli Oyuncu','10 maç tamamla'],['variety','Oyun Gezgini','5 farklı oyun tamamla'],['champion','Şampiyon','10 maç kazan'],['level5','Seviye 5','5. seviyeye ulaş']];
const clean=(v,n)=>String(v??'').trim().slice(0,n),canonical=v=>String(v??'').normalize('NFKC').trim().toLowerCase().replace(/\u0307/g,'').replace(/ı/g,'i');
const fail=(m,status=400)=>Object.assign(Error(m),{status});
const hash=t=>crypto.createHash('sha256').update(t).digest('hex');
const token=()=>crypto.randomBytes(32).toString('hex');
const level=x=>1+Math.floor((x||0)/100);
function createSocial(rooms,catalog,options={}){
 let accounts=new Map(),sessions=new Map(),pool=null,dirty=false,writeQueue=Promise.resolve(),lastSaveError=null,moderationLog=[];
 const ADMIN_KEY='hanop',credential=String(options.adminCredential??(options.memory?'':process.env.MOLA5_ADMIN_VERIFIER||'')),adminConfigured=/^[a-f0-9]{64}:[a-f0-9]{64}$/.test(credential);
 const isAdmin=a=>!!(adminConfigured&&a?.nameKey===ADMIN_KEY&&a.admin===true);
 const active=t=>t===-1||Number(t)>Date.now(),activeUntil=t=>active(t)?Number(t):0;
 function sanctions(a){return {banUntil:activeUntil(a?.banUntil??(a?.banned?-1:0)),chatMuteUntil:activeUntil(a?.chatMuteUntil??(a?.muted?-1:0)),voiceMuteUntil:activeUntil(a?.voiceMuteUntil??(a?.muted?-1:0)),chatTimeoutUntil:activeUntil(a?.chatTimeoutUntil??a?.timeoutUntil??0)}}
 const chatBlocked=a=>{let x=sanctions(a);return !!(x.chatMuteUntil||x.chatTimeoutUntil)},voiceBlocked=a=>!!sanctions(a).voiceMuteUntil,isBanned=a=>!!sanctions(a).banUntil;
 function restrictionText(t){return t===-1?'Süresiz':Math.max(1,Math.ceil((t-Date.now())/1000))+' saniye kaldı'}
 function bannedError(a){return Object.assign(fail('Banlandın!',403),{code:'ACCOUNT_BANNED',ban:{until:sanctions(a).banUntil,reason:clean(a.banReason,160)}})}
 const file=options.memory?null:process.env.MOLA5_DATA_FILE||path.join(__dirname,'.data','accounts.json');
 const durable=!!process.env.DATABASE_URL||!!process.env.MOLA5_DATA_FILE;
 function load(data){if(!data)return;accounts=new Map((data.accounts||[]).map(a=>[a.nameKey,a]));sessions=new Map((data.sessions||[]).filter(([,v])=>v.expires>Date.now()));moderationLog=Array.isArray(data.moderationLog)?data.moderationLog.slice(-100):[];}
 const ready=(async()=>{if(options.memory){await seedAdmin();return}if(process.env.DATABASE_URL){const {Pool}=require('pg');pool=new Pool({connectionString:process.env.DATABASE_URL,max:2,connectionTimeoutMillis:8000});await pool.query('CREATE TABLE IF NOT EXISTS mola5_social (id integer PRIMARY KEY, data jsonb NOT NULL)');const r=await pool.query('SELECT data FROM mola5_social WHERE id=1');if(r.rows[0])load(r.rows[0].data);else if(file&&fs.existsSync(file)){load(JSON.parse(fs.readFileSync(file,'utf8')));await pool.query('INSERT INTO mola5_social(id,data) VALUES(1,$1::jsonb)',[JSON.stringify(snapshot())])}}else if(file&&fs.existsSync(file))load(JSON.parse(fs.readFileSync(file,'utf8')));await seedAdmin();})().catch(e=>{lastSaveError=e;console.error('Mola5 profile store unavailable:',e.message);throw e});
 ready.catch(()=>{});
 function snapshot(){for(let [id,v] of sessions)if(v.expires<=Date.now())sessions.delete(id);return {accounts:[...accounts.values()],sessions:[...sessions],moderationLog}}
 function save(){dirty=true;if(options.memory){dirty=false;return Promise.resolve()}const data=JSON.stringify(snapshot());const work=writeQueue.catch(()=>{}).then(async()=>{if(pool)await pool.query('INSERT INTO mola5_social(id,data) VALUES(1,$1::jsonb) ON CONFLICT(id) DO UPDATE SET data=excluded.data',[data]);else{fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file+'.tmp',data,{mode:0o600});fs.renameSync(file+'.tmp',file)}lastSaveError=null;});writeQueue=work;return work.catch(e=>{lastSaveError=e;throw fail('Profil kaydedilemedi. Biraz sonra tekrar dene.',503)})}
 async function seedAdmin(){if(!adminConfigured)return;const [salt,passwordHash]=credential.split(':');let a=accounts.get(ADMIN_KEY);if(a&&!a.admin){console.warn('Mola5 admin bootstrap skipped: reserved username already belongs to an ordinary account');return}if(!a){a={nameKey:ADMIN_KEY,name:'HanOP',salt,passwordHash,admin:true,avatar:'🎮',color:'gold',theme:'classic',bio:'',xp:0,matches:0,wins:0,seconds:0,games:{},achievements:[],joinedAt:Date.now()};accounts.set(ADMIN_KEY,a);await save()}else if(a.salt!==salt||a.passwordHash!==passwordHash){a.salt=salt;a.passwordHash=passwordHash;for(let [id,v] of sessions)if(v.nameKey===ADMIN_KEY)sessions.delete(id);await save()}if(!options.memory)console.log('Mola5 owner admin initialized')}
 function safe(a){if(!a)return null;return {name:a.name,avatar:a.avatar,theme:a.theme,color:a.color,bio:a.bio,xp:a.xp,level:isAdmin(a)?999:level(a.xp),admin:isAdmin(a),matches:a.matches,wins:a.wins,seconds:a.seconds,distinctGames:Object.keys(a.games).length,favorite:Object.keys(a.games).sort((x,y)=>a.games[y]-a.games[x])[0]||null,achievements:ACHIEVEMENTS.map(([id,name,desc])=>({id,name,desc,unlocked:a.achievements.includes(id)})),joinedAt:a.joinedAt}}
 const attempts=new Map();function rate(k,max=12,span=60000){const n=Date.now();if(attempts.size>5000)for(let [id,x] of attempts)if(x.until<n)attempts.delete(id);if(attempts.size>=10000&&!attempts.has(k))throw fail('Çok fazla istek. Daha sonra dene.',429);let x=attempts.get(k);if(!x||x.until<n){x={n:0,until:n+span};attempts.set(k,x)}if(++x.n>max)throw fail('Çok fazla deneme. Biraz sonra tekrar dene.',429)}
 function sessionAccount(req){let cookie=(req.headers?.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('mola5_session='));let raw=cookie?.slice(14)||'';if(!/^[a-f0-9]{64}$/.test(raw))return null;let s=sessions.get(hash(raw));return s&&s.expires>Date.now()?{session:s,account:accounts.get(s.nameKey)||null}:null}
 function user(req){let x=sessionAccount(req);return x&&!x.session.revoked&&!isBanned(x.account)?x.account:null}
 function need(req){let x=sessionAccount(req);if(x?.account&&isBanned(x.account))throw bannedError(x.account);let a=user(req);if(!a)throw fail('Önce hesabına giriş yap veya hesap oluştur.',401);return a}
 function roomAccess(a){if(isBanned(a))throw bannedError(a)}
 function setCookie(res,value,age){res.setHeader('Set-Cookie','mola5_session='+value+'; Path=/; HttpOnly; SameSite=Lax; Max-Age='+age+(options.memory?'':'; Secure'))}
 function password(v){if(typeof v!=='string'||v.length<8||v.length>128)throw fail('Şifre 8–128 karakter olmalı.');return v}
 function digest(p,s){return crypto.scryptSync(p,s,32).toString('hex')}
 function membership(a){for(let r of rooms.values()){let p=r.players.find(x=>x.account===a.nameKey);if(p)return {r,p}}return null}
 function accountSummary(a){return {profile:safe(a),room:membership(a)?.r.code||null,durable}}
 async function account(req,res,b){await ready;const op=b.op;if(op==='me'){const x=sessionAccount(req);if(x?.account&&isBanned(x.account))throw bannedError(x.account);const a=user(req);return a?accountSummary(a):{profile:null,room:null,durable}}
 if(op==='register'||op==='login'){const nk=canonical(b.name),name=String(b.name??'').normalize('NFKC').trim();if(!nk||nk.length>24)throw fail('Geçersiz kullanıcı adı.');rate('auth:'+String(req.socket?.remoteAddress||'unknown'),120);rate('name:'+nk,12);let pass=password(b.password);let a=accounts.get(nk);
 if(op==='register'){if(nk===ADMIN_KEY)throw fail('Bu kullanıcı adı ayrılmıştır.',409);if(!/^[\p{L}\p{N}_ -]{2,24}$/u.test(name)||!nk||nk.length>24)throw fail('Kullanıcı adı 2–24 harf, rakam, boşluk, _ veya - içermeli.');if(a)throw fail('Bu kullanıcı adı alınmış. Giriş yap veya farklı bir ad seç.',409);if(accounts.size>=20000)throw fail('Hesap kapasitesi dolu.',503);let salt=token();a={nameKey:nk,name,salt,passwordHash:digest(pass,salt),avatar:'🎮',color:'lime',theme:'classic',bio:'',xp:0,matches:0,wins:0,seconds:0,games:{},achievements:[],joinedAt:Date.now()};accounts.set(nk,a)}
 else{const calculated=digest(pass,a?.salt||'mola5-invalid-account');if(!a||!crypto.timingSafeEqual(Buffer.from(calculated,'hex'),Buffer.from(a.passwordHash,'hex')))throw fail('Kullanıcı adı veya şifre yanlış.',401)}
 if(isBanned(a))throw bannedError(a);const existing=[...sessions].filter(([,v])=>v.nameKey===nk);while(existing.length>=10)sessions.delete(existing.shift()[0]);const raw=token();sessions.set(hash(raw),{nameKey:nk,expires:Date.now()+30*86400000});await save();setCookie(res,raw,30*86400);return accountSummary(a)}
 if(op==='logout'){let a=user(req);if(a&&membership(a))throw fail('Çıkış yapmadan önce odadan ayrıl.');let raw=(req.headers?.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('mola5_session='))?.slice(14);if(raw)sessions.delete(hash(raw));await save();setCookie(res,'',0);return {ok:true}}
 let a=need(req);if(op==='admin-list'||op==='admin-action')return adminOperation(a,b);if(op==='profile'){rate('profile:'+a.nameKey,15);if(!AVATARS.includes(b.avatar)||!THEMES.includes(b.theme)||!COLORS.includes(b.color))throw fail('Geçersiz kişiselleştirme.');a.avatar=b.avatar;a.theme=b.theme;a.color=b.color;a.bio=clean(b.bio,100);await save();return accountSummary(a)}
 if(op==='public-profile'){let target=accounts.get(canonical(b.name));if(!target)throw fail('Profil bulunamadı.',404);return {profile:safe(target)}}throw fail('İşlem bulunamadı.')}
 async function adminOperation(a,b){
 if(!isAdmin(a))throw fail('Bu işlem yalnızca yöneticiye açıktır.',403);
 rate('admin:'+a.nameKey,90);
 if(b.op==='admin-list'){
  let q=canonical(b.search),all=[...accounts.values()],list=all.filter(x=>!q||x.nameKey.includes(q)).sort((x,y)=>Number(!!membership(y))-Number(!!membership(x))||x.name.localeCompare(y.name)).slice(0,200).map(x=>({name:x.name,admin:isAdmin(x),level:isAdmin(x)?999:level(x.xp),room:membership(x)?.r.code||null,...sanctions(x),banReason:clean(x.banReason,160)}));
  return {players:list,total:all.length,online:all.filter(x=>membership(x)).length,activeBans:all.filter(isBanned).length,activeMutes:all.filter(x=>{let t=sanctions(x);return t.chatMuteUntil||t.voiceMuteUntil}).length,activeTimeouts:all.filter(x=>sanctions(x).chatTimeoutUntil).length,log:moderationLog.slice(-50).reverse(),serverNow:Date.now(),durable}
 }
 let target=accounts.get(canonical(b.target)),kind=b.kind;
 if(!target||target.nameKey===ADMIN_KEY)throw fail('Geçerli bir oyuncu seç; yönetici hesabı korunur.');
 if(!['mute','unmute','ban','unban','timeout','untimeout','kick','clear-chat','close-room'].includes(kind))throw fail('Geçersiz yönetim işlemi.');
 const scope=b.scope||'both';if(['mute','unmute'].includes(kind)&&!['chat','voice','both'].includes(scope))throw fail('Susturma kapsamı geçersiz.');
 let member=membership(target);if(['kick','clear-chat','close-room'].includes(kind)&&!member)throw fail('Oyuncu şu anda bir odada değil.');
 let duration=0,until=0;if(['mute','ban','timeout'].includes(kind)){
  duration=Number(b.durationSeconds);if(duration===-1){until=-1}else{if(!Number.isSafeInteger(duration)||duration<1||duration>31536000)throw fail('Süre 1 saniye ile 365 gün arasında veya süresiz olmalı.');until=Date.now()+duration*1000}
 }
 const fields=['muted','banned','timeoutUntil','chatMuteUntil','voiceMuteUntil','chatTimeoutUntil','banUntil','banReason'],before=Object.fromEntries(fields.map(k=>[k,target[k]])),revoked=[];
 if(kind==='mute'||kind==='unmute'){let x=sanctions(target);target.chatMuteUntil=x.chatMuteUntil;target.voiceMuteUntil=x.voiceMuteUntil;target.muted=false;if(scope==='chat'||scope==='both')target.chatMuteUntil=until;if(scope==='voice'||scope==='both')target.voiceMuteUntil=until}
 if(kind==='timeout'||kind==='untimeout'){target.chatTimeoutUntil=until;target.timeoutUntil=0}
 if(kind==='ban'){target.banned=false;target.banUntil=until;target.banReason=clean(b.reason,160);for(let v of sessions.values())if(v.nameKey===target.nameKey){revoked.push([v,v.revoked]);v.revoked=true}}
 if(kind==='unban'){target.banned=false;target.banUntil=0;target.banReason=''}
 const entry={kind,target:target.name,scope:['mute','unmute'].includes(kind)?scope:kind==='timeout'||kind==='untimeout'?'chat':null,durationSeconds:duration,until,reason:clean(b.reason,160),at:Date.now()};
 let oldLog=moderationLog;moderationLog=[...moderationLog,entry].slice(-100);
 try{await save()}catch(e){Object.assign(target,before);for(let [v,old] of revoked)v.revoked=old;moderationLog=oldLog;throw e}
 member=membership(target);
 if(member){if(kind==='mute'&&scope!=='chat')voice(member.r,member.p,{op:'leave'});if(['kick','ban'].includes(kind))options.removePlayer?.(member.r,member.p);if(kind==='clear-chat')member.r.chat=[];if(kind==='close-room'){for(let p of [...member.r.players])options.removePlayer?.(member.r,p)}}
 return {ok:true,kind,target:target.name,until,scope:entry.scope}
 }
 function list(){return [...rooms.values()].filter(r=>r.visibility==='public'&&r.phase==='lobby'&&Date.now()-r.touched<120000&&r.players.length<(catalog.find(g=>g.id===r.game)?.max||12)).sort((a,b)=>b.touched-a.touched).slice(0,60).map(r=>({code:r.code,game:r.game,host:r.players.find(p=>p.id===r.host)?.name,players:r.players.length,max:catalog.find(g=>g.id===r.game)?.max||12,voice:!!r.voiceAllowed}))}
 function decorate(r,p){let a=accounts.get(p.account);return a?{avatar:a.avatar,color:a.color,level:isAdmin(a)?999:level(a.xp),admin:isAdmin(a),muted:chatBlocked(a)||voiceBlocked(a)}:{}}
 function voiceState(r){const n=Date.now();return r.players.filter(p=>p.voice&&!voiceBlocked(accounts.get(p.account))&&n-p.voice.seen<18000).map(p=>({id:p.id,name:p.name,muted:p.voice.muted,epoch:p.voice.epoch}))}
 function roomState(r,p){return {visibility:r.visibility||'private',voiceAllowed:r.voiceAllowed!==false,voicePeers:voiceState(r),reactions:(r.reactions||[]).filter(x=>Date.now()-x.time<12000),myProfile:safe(accounts.get(p.account)),muted:voiceBlocked(accounts.get(p.account)),sanctions:sanctions(accounts.get(p.account))}}
 function attach(r,p,a){p.account=a.nameKey;p.name=a.name;return p}
 function socialAction(r,p,b){if(['chat','react'].includes(b.op)&&chatBlocked(accounts.get(p.account))){let t=sanctions(accounts.get(p.account)),until=t.chatTimeoutUntil===-1||t.chatMuteUntil===-1?-1:Math.max(t.chatTimeoutUntil,t.chatMuteUntil);throw fail('Yazılı sohbet kısıtlandı. '+restrictionText(until));}switch(b.op){
 case 'room-privacy':if(p.id!==r.host||r.phase!=='lobby')throw fail('Yalnızca oda sahibi lobide değiştirebilir.');if(!['public','private'].includes(b.visibility))throw fail('Geçersiz oda tipi.');r.visibility=b.visibility;return true;
 case 'room-voice':if(p.id!==r.host)throw fail('Yalnızca oda sahibi.');r.voiceAllowed=b.enabled===true;if(!r.voiceAllowed)for(let x of r.players){delete x.voice;x.signals=[]}return true;
 case 'react':if(!REACTIONS.includes(b.value))throw fail('Geçersiz tepki.');if(Date.now()-(p.lastReaction||0)<1300)throw fail('Tepki göndermek için biraz bekle.');p.lastReaction=Date.now();r.reactions=(r.reactions||[]).filter(x=>Date.now()-x.time<12000);r.reactions.push({id:token().slice(0,16),player:p.name,value:b.value,time:Date.now()});r.reactions=r.reactions.slice(-40);return true;
 default:return false}}
 function voice(r,p,b){if(b.op==='leave'){delete p.voice;p.signals=[];for(let x of r.players)if(x.signals)x.signals=x.signals.filter(m=>m.from!==p.id);return {ok:true,peers:voiceState(r),messages:[]}}
 if(voiceBlocked(accounts.get(p.account)))throw fail('Sesli sohbet kısıtlandı. '+restrictionText(sanctions(accounts.get(p.account)).voiceMuteUntil),403);if(r.voiceAllowed===false)throw fail('Oda sahibi sesli sohbeti kapattı.',403);
 if(b.op==='join'){if(!p.voice&&voiceState(r).length>=8)throw fail('Sesli sohbet en fazla 8 kişi.');p.voice={seen:Date.now(),muted:false,epoch:token().slice(0,16)};p.signals=[];for(let x of r.players)if(x.signals)x.signals=x.signals.filter(m=>m.from!==p.id)}
 if(!p.voice)throw fail('Önce sesli sohbete katıl.',403);
 if(b.op==='poll'||b.op==='join'||b.op==='mute'){p.voice.seen=Date.now();if(b.op==='mute')p.voice.muted=b.muted===true;let messages=b.op==='mute'?[]:(p.signals||[]).filter(m=>Date.now()-m.time<20000);if(b.op!=='mute')p.signals=[];return {peers:voiceState(r),messages,epoch:p.voice.epoch,iceServers:b.op==='join'?iceServers():undefined}}
 if(b.op==='signal'){rate('voice:'+r.code+':'+p.id,160,10000);const target=r.players.find(x=>x.id===b.target&&x.id!==p.id&&x.voice&&!voiceBlocked(accounts.get(x.account))&&Date.now()-x.voice.seen<18000);if(!target||b.epoch!==target.voice.epoch)throw fail('Sesli oyuncu bağlantısı değişti.',409);const d=b.data;if(!d||!['offer','answer','candidate'].includes(d.type)||JSON.stringify(d).length>16000)throw fail('Geçersiz ses bağlantısı.');if(d.type==='candidate'){if(typeof d.candidate?.candidate!=='string'||d.candidate.candidate.length>2000)throw fail('Geçersiz ICE adayı.')}else if(typeof d.sdp!=='string'||d.sdp.length>15000)throw fail('Geçersiz SDP.');target.signals=(target.signals||[]).filter(m=>Date.now()-m.time<20000);if(target.signals.length>=160)throw fail('Ses bağlantısı yoğun.',429);target.signals.push({from:p.id,epoch:p.voice.epoch,data:d,time:Date.now()});p.voice.seen=Date.now();return {ok:true}}
 throw fail('Ses işlemi bulunamadı.')}
 function iceServers(){let list=[{urls:'stun:stun.l.google.com:19302'}];if(process.env.TURN_URL&&process.env.TURN_USERNAME&&process.env.TURN_CREDENTIAL)list.push({urls:process.env.TURN_URL,username:process.env.TURN_USERNAME,credential:process.env.TURN_CREDENTIAL});return list}
 function begin(r){r.matchStarted=Date.now();r.profileAwarded=false;r.matchAborted=false}
 function award(r){if(!r.matchStarted||r.profileAwarded||r.matchAborted||r.round<r.rounds||!['result','finished'].includes(r.phase))return Promise.resolve();r.profileAwarded=true;let best=Math.max(...r.players.map(p=>p.score)),elapsed=Math.max(0,Math.min(7200,Math.floor((Date.now()-r.matchStarted)/1000)));let changed=false;for(let p of r.players){let a=accounts.get(p.account);if(!a)continue;let won=best>0&&p.score===best;a.matches++;a.wins+=won?1:0;a.xp+=25+(won?15:0);a.seconds+=elapsed;a.games[r.game]=(a.games[r.game]||0)+1;for(let [id,ok] of Object.entries({first:a.matches>=1,winner:a.wins>=1,five:a.matches>=5,ten:a.matches>=10,variety:Object.keys(a.games).length>=5,champion:a.wins>=10,level5:level(a.xp)>=5}))if(ok&&!a.achievements.includes(id))a.achievements.push(id);changed=true}return changed?save():Promise.resolve()}
 return {ready,account,user,need,roomAccess,membership,list,attach,decorate,roomState,socialAction,voice,begin,award,REACTIONS,AVATARS,THEMES,COLORS,canonical,durable};
}
module.exports={createSocial,canonical,REACTIONS,AVATARS,THEMES,COLORS};
