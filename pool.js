'use strict';
module.exports = function poolGame({shuffle,phase,xResult,xAdd,now}){
 const W=800,H=400,R=10,D=2*R,DT=1/120,FRAME=1/20,POCKETS=[[0,0],[W/2,0],[W,0],[0,H],[W/2,H],[W,H]],clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),group=n=>n===0||n===8?null:n<8?'solid':'stripe',opp=g=>g==='solid'?'stripe':'solid';
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),alive=(b)=>!b.out;
 const position=(balls,x,y)=>Number.isFinite(x)&&Number.isFinite(y)&&x>=R&&x<=W-R&&y>=R&&y<=H-R&&!POCKETS.some(([a,b])=>Math.hypot(x-a,y-b)<25)&&!balls.some(b=>b.n!==0&&alive(b)&&Math.hypot(b.x-x,b.y-y)<D+.2);
 function free(balls){for(let x of [200,100,300,400,500,600,700])for(let y of [200,100,300,50,350])if(position(balls,x,y))return {x,y};for(let x=R+1;x<W-R;x+=23)for(let y=R+1;y<H-R;y+=23)if(position(balls,x,y))return {x,y};throw Error('Geçerli beyaz top konumu bulunamadı.')}
 function rack(){let solids=shuffle([1,2,3,4,5,6,7]),stripes=shuffle([9,10,11,12,13,14,15]),slots=shuffle([...solids.slice(1),...stripes.slice(1)]);let balls=[{n:0,x:200,y:200,out:false}];for(let row=0;row<5;row++)for(let k=0;k<=row;k++){let n=row===2&&k===1?8:row===4&&k===0?solids[0]:row===4&&k===4?stripes[0]:slots.pop();balls.push({n,x:545+row*(D+.12)*Math.sqrt(3)/2,y:200+(k-row/2)*(D+.12),out:false})}return balls.sort((a,b)=>a.n-b.n)}
 function snapshot(balls){return balls.flatMap(b=>b.out?[-1,-1]:[Math.round(b.x*10)/10,Math.round(b.y*10)/10])}
 function simulate(initial,angle,power,spin=0){
  const b=initial.map(v=>({...v,vx:0,vy:0})),cue=b[0],speed=120+power*1080;cue.vx=Math.cos(angle)*speed;cue.vy=Math.sin(angle)*speed;let english=spin,first=null,rail=false,potted=[],frames=[snapshot(b)],quiet=0;
  const sink=o=>{o.out=true;o.vx=o.vy=0;potted.push(o.n)};
  for(let step=1;step<=1200;step++){
   for(const o of b){if(o.out)continue;o.x+=o.vx*DT;o.y+=o.vy*DT;if(POCKETS.some(([x,y])=>Math.hypot(o.x-x,o.y-y)<22)){sink(o);continue}
    if(o.x<R||o.x>W-R){o.x=clamp(o.x,R,W-R);o.vx=(o.x===R?Math.abs(o.vx):-Math.abs(o.vx))*.82;if(o.n===0&&english){o.vy+=english*Math.abs(o.vx)*.12;english*=.65}if(first!==null)rail=true}
    if(o.y<R||o.y>H-R){o.y=clamp(o.y,R,H-R);o.vy=(o.y===R?Math.abs(o.vy):-Math.abs(o.vy))*.82;if(o.n===0&&english){o.vx-=english*Math.abs(o.vy)*.12;english*=.65}if(first!==null)rail=true}}
   for(let pass=0;pass<2;pass++)for(let i=0;i<b.length;i++){let a=b[i];if(a.out)continue;for(let j=i+1;j<b.length;j++){let c=b[j];if(c.out)continue;let dx=c.x-a.x,dy=c.y-a.y,d=Math.hypot(dx,dy);if(d>=D)continue;let nx=d>1e-6?dx/d:1,ny=d>1e-6?dy/d:0,over=(D-d+.001)/2;a.x-=nx*over;a.y-=ny*over;c.x+=nx*over;c.y+=ny*over;let closing=(a.vx-c.vx)*nx+(a.vy-c.vy)*ny;if(closing>0){if(a.n===0&&first===null)first=c.n;let impulse=closing*.975;a.vx-=impulse*nx;a.vy-=impulse*ny;c.vx+=impulse*nx;c.vy+=impulse*ny}}}
   let max=0;for(const o of b){if(o.out)continue;let v=Math.hypot(o.vx,o.vy),next=Math.max(0,v*Math.exp(-.64*DT)-38*DT);if(next<2)next=0;let f=v?next/v:0;o.vx*=f;o.vy*=f;max=Math.max(max,next)}
   if(step%6===0)frames.push(snapshot(b));quiet=max<2?quiet+1:0;if(quiet>=8){if(step%6)frames.push(snapshot(b));break}
  }
  return {balls:b.map(({n,x,y,out})=>({n,x:clamp(x,R,W-R),y:clamp(y,R,H-R),out})),first,rail,potted,frames,duration:Math.max(350,(frames.length-1)*FRAME*1000)}
 }
 function remaining(balls,g){return balls.filter(b=>alive(b)&&group(b.n)===g).length}
 function canEight(p,id){return !!p.groups[id]&&remaining(p.balls,p.groups[id])===0}
 function start(r){const s=r.s,ids=s.ids;s.pool={balls:rack(),groups:Object.fromEntries(ids.map(id=>[id,null])),turn:(r.round-1)%2,shot:0,hand:false,last:null,roll:null,winner:null,reason:null};s.q='Bilardo · 8 top';phase(r,'x-pool',45)}
 function eligible(r){return r.phase==='x-pool'?[r.s.ids[r.s.pool.turn]]:[]}
 function finish(r,id,reason){let p=r.s.pool;p.winner=id;p.reason=reason;p.roll=null;let rows=[];for(const pid of r.s.ids)xAdd(r,rows,pid,id===null?'Berabere':pid===id?'Kazandı':'Kaybetti',id===null?1:pid===id?3:0);xResult(r,rows,id===null?'Parti berabere bitti.':'Bilardo partisi tamamlandı.')}
 function respotEight(balls){let eight=balls[8];for(let x of [545,568,591,522,499,450,400,350])for(let y of [200,177,223,154,246,100,300])if(!balls.some(b=>b.n!==8&&!b.out&&Math.hypot(x-b.x,y-b.y)<D+.3)){Object.assign(eight,{x,y,out:false});return}for(let x=R+1;x<W-R;x+=23)for(let y=R+1;y<H-R;y+=23)if(!balls.some(b=>b.n!==8&&!b.out&&Math.hypot(x-b.x,y-b.y)<D+.3)){Object.assign(eight,{x,y,out:false});return}}
 function submit(r,player,value){const s=r.s,p=s.pool,id=s.ids[p.turn];if(r.phase!=='x-pool'||player.id!==id||now()>=r.deadline)throw Error('Sıran değil veya süre doldu.');if(!value||typeof value!=='object'||!Number.isFinite(value.angle)||Math.abs(value.angle)>Math.PI*2||!Number.isFinite(value.power)||value.power<.05||value.power>1)throw Error('Geçerli açı ve vuruş gücü seç.');
  if(value.spin!==undefined&&(!Number.isFinite(value.spin)||Math.abs(value.spin)>1)||value.pocket!==undefined&&(!Number.isInteger(value.pocket)||value.pocket<0||value.pocket>5))throw Error('Geçerli falso ve hedef cep seç.');
  const initial=p.balls.map(b=>({...b})),cue=initial[0];if(p.hand){if(!position(initial,value.x,value.y))throw Error('Beyaz topu boş bir noktaya yerleştir.');Object.assign(cue,{x:value.x,y:value.y,out:false})}
  const eight=canEight(p,id),own=p.groups[id],breakShot=p.shot===0,sim=simulate(initial,value.angle,value.power,value.spin||0);
  let foul=sim.potted.includes(0)||sim.first===null||(eight?sim.first!==8:own?group(sim.first)!==own:sim.first===8)||(!sim.rail&&!sim.potted.some(n=>n!==0));
  let win=null,reason=null;if(sim.potted.includes(8)){if(breakShot){respotEight(sim.balls)}else{win=!foul&&eight?id:s.ids[1-p.turn];reason=!foul&&eight?'eight':'early-eight'}}
  if(!foul&&!own&&!breakShot&&!win){let firstGroup=sim.potted.map(group).find(Boolean);if(firstGroup){p.groups[id]=firstGroup;p.groups[s.ids[1-p.turn]]=opp(firstGroup)}}
  const potOwn=sim.potted.some(n=>group(n)&&(p.groups[id]?group(n)===p.groups[id]:true));
  p.shot++;p.last={id,foul,potted:sim.potted,first:sim.first,type:'shot',spin:value.spin||0,pocket:value.pocket??null};p.balls=sim.balls;p.hand=false;p.roll={frames:sim.frames,duration:sim.duration,angle:value.angle,power:value.power,win,reason,keep:!foul&&potOwn,foul};phase(r,'x-pool-roll',1);r.deadline=r.started+sim.duration;
 }
 function next(r){let s=r.s,p=s.pool;if(r.phase==='x-pool-roll'){let roll=p.roll;p.roll=null;if(roll.win!==null)return finish(r,roll.win,roll.reason);if(p.shot>=180)return finish(r,null,'limit');if(!roll.keep)p.turn=1-p.turn;p.hand=roll.foul;if(p.hand){Object.assign(p.balls[0],free(p.balls),{out:false})}phase(r,'x-pool',45);return}
  if(r.phase==='x-pool'){p.last={id:s.ids[p.turn],type:'timeout',foul:true,potted:[]};p.shot++;if(p.shot>=180)return finish(r,null,'limit');p.turn=1-p.turn;p.hand=true;Object.assign(p.balls[0],free(p.balls),{out:false});phase(r,'x-pool',45)}}
 function view(r,player,v){const p=r.s.pool;if(!p)return;v.turn=r.s.ids[p.turn];v.pool={balls:snapshot(p.balls),groups:{...p.groups},hand:p.hand,shot:p.shot,last:p.last,winner:p.winner,reason:p.reason,rolling:r.phase==='x-pool-roll'&&p.roll?{frames:p.roll.frames,duration:p.roll.duration}:null,remaining:{solid:remaining(p.balls,'solid'),stripe:remaining(p.balls,'stripe')}}}
 function pathClear(balls,a,b,ignore){let dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy;if(len<.01)return true;return !balls.some(o=>alive(o)&&!ignore.includes(o.n)&&(()=>{let t=clamp(((o.x-a.x)*dx+(o.y-a.y)*dy)/len,0,1);return Math.hypot(o.x-a.x-t*dx,o.y-a.y-t*dy)<D+.5})())}
 function bot(r,player,d){let p=r.s.pool,balls=p.balls,id=player.id,own=p.groups[id],targets=balls.filter(b=>alive(b)&&b.n!==0&&(canEight(p,id)?b.n===8:b.n!==8&&(!own||group(b.n)===own))),cue={...balls[0]};if(!targets.length)targets=balls.filter(b=>alive(b)&&b.n!==0);
  if(p.shot===0)return {angle:(Math.random()-.5)*.018,power:.98};
  if(p.hand){let found=false;for(const a of targets){for(const [x,y] of POCKETS){let dx=a.x-x,dy=a.y-y,l=Math.hypot(dx,dy);if(l<1)continue;let pos={x:a.x+dx/l*75,y:a.y+dy/l*75};if(position(balls,pos.x,pos.y)&&pathClear(balls,pos,a,[0,a.n])){cue={...cue,...pos};found=true;break}}if(found)break}if(!found)Object.assign(cue,free(balls))}
  let best=null;for(const a of targets)for(const [x,y] of POCKETS){let dx=x-a.x,dy=y-a.y,l=Math.hypot(dx,dy);if(l<1)continue;let ghost={x:a.x-dx/l*D,y:a.y-dy/l*D};if(ghost.x<R||ghost.x>W-R||ghost.y<R||ghost.y>H-R||!pathClear(balls,cue,ghost,[0,a.n])||!pathClear(balls,a,{x,y},[0,a.n]))continue;let vx=ghost.x-cue.x,vy=ghost.y-cue.y,dist=Math.hypot(vx,vy),dot=(vx*dx+vy*dy)/(Math.max(1,dist)*l);if(dot<.25)continue;let score=dot*400-dist-l*.65;if(!best||score>best.score)best={score,angle:Math.atan2(vy,vx),power:clamp((dist+l/dot)*.0013+.24,.32,.98)}}
  if(!best){let a=targets.slice().sort((a,b)=>distance(a,cue)-distance(b,cue))[0];best={angle:a?Math.atan2(a.y-cue.y,a.x-cue.x):0,power:.7}}
  let noise=({easy:.13,medium:.042,hard:.008}[d]||.042);return {angle:best.angle+(Math.random()-.5)*noise,power:clamp(best.power+(Math.random()-.5)*noise,.05,1),...(p.hand?{x:cue.x,y:cue.y}:{})}
 }
 return {start,eligible,view,submit,timeout:next,bot,simulate,position,rack};
};
