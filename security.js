'use strict';
// Bounded, in-memory token buckets. No trust in caller-supplied IP headers.
function createLimiter({maxKeys=12000,clock=Date.now}={}){
 const buckets=new Map();let lastSweep=0;
 function allow(key,perSecond,burst,cost=1){
  const now=clock();if(now-lastSweep>=30000){for(const [k,v] of buckets)if(now-v.seen>300000)buckets.delete(k);lastSweep=now}
  let item=buckets.get(key);
  if(!item){if(buckets.size>=maxKeys)return false;item={tokens:burst,seen:now};buckets.set(key,item)}
  item.tokens=Math.min(burst,item.tokens+Math.max(0,now-item.seen)*perSecond/1000);item.seen=now;
  if(item.tokens<cost)return false;item.tokens-=cost;return true
 }
 return {allow,size:()=>buckets.size,clear:()=>buckets.clear()}
}
function securityError(message,status){return Object.assign(new Error(message),{status})}
const limiter=createLimiter();
function requireBudget(key,rate,burst){if(!limiter.allow(key,rate,burst))throw securityError('Çok fazla istek. Daha sonra dene.',429)}
function requestGate(req,u){
 if(req.url.length>2048)throw securityError('İstek büyük.',414);
 if(u.pathname.startsWith('/api/')||u.pathname==='/api'){
  requireBudget('global:api',350,700);
  if(req.method==='POST'){
   const origin=req.headers.origin;
   if(req.headers['sec-fetch-site']==='cross-site')throw securityError('Geçersiz istek kaynağı.',403);
   if(origin){let parsed;try{parsed=new URL(origin)}catch{throw securityError('Geçersiz istek kaynağı.',403)}if(!['http:','https:'].includes(parsed.protocol)||parsed.host!==req.headers.host)throw securityError('Geçersiz istek kaynağı.',403)}
   if(!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||''))throw securityError('Geçersiz istek biçimi.',415);
   const length=req.headers['content-length'];if(length!==undefined&&(!/^\d+$/.test(length)||Number(length)>65536))throw securityError('İstek büyük.',413);
  }
  if(u.pathname==='/api/music/search')requireBudget('global:music-search',1,15);
  if(u.pathname.startsWith('/api/melody/audio/'))requireBudget('global:audio',20,45);
 }
}
function validateBody(b){if(!b||typeof b!=='object'||Array.isArray(b)||typeof b.op!=='string'||!/^[a-z][a-z-]{0,39}$/.test(b.op)||Object.keys(b).length>24)throw securityError('Geçersiz istek biçimi.',400);return b}
function accountBudget(account,route,op){
 const id=account.nameKey;
 if(route==='/api/account'){
  if(['me','stats','public-profile'].includes(op))requireBudget('account:read:'+id,3,15);
  else requireBudget('account:write:'+id,0.5,12);
 }else if(route==='/api/voice')requireBudget('voice:'+id,45,100);
 else if(['create','join','solo-create','match-find'].includes(op))requireBudget('room:'+id,0.2,12);
 else if(['poll','match-poll'].includes(op))requireBudget('poll:'+id,10,40);
 else if(op==='draw'||op==='clear')requireBudget('draw:'+id,35,100);
 else if(op==='chat'||op==='react')requireBudget('chat:'+id,1.5,12);
 else requireBudget('action:'+id,8,32);
}
module.exports={createLimiter,requestGate,validateBody,accountBudget,requireBudget,securityError,resetBudgetsForTests:()=>limiter.clear()};
