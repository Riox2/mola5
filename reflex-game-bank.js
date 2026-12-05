'use strict';
// Stage 3 generators. All randomness stays on the server. UI receives only the puzzle.
const symbols=Array.from(new Set('🍎 🍐 🍊 🍋 🍌 🍉 🍇 🍓 🫐 🍒 🍑 🥭 🍍 🥝 🍅 🥑 🍆 🥕 🌽 🥦 🥒 🥬 🌶️ 🫑 🥔 🧅 🧄 🍄 🥜 🌰 🍞 🥐 🥨 🧀 🥚 🍳 🥞 🧇 🥓 🍗 🍖 🌭 🍔 🍟 🍕 🥪 🌮 🌯 🥙 🧆 🍝 🍜 🍲 🍛 🍣 🍤 🍙 🍚 🍱 🥟 🍦 🍩 🍪 🎂 🍰 🧁 🍫 🍬 🍭 🍮 🍯 ☕ 🫖 🥛 🧃 🥤 🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🐔 🐧 🐦 🐤 🦆 🦉 🦋 🐝 🐞 🐢 🐍 🦎 🐙 🦀 🐠 🐟 🐬 🐳 🦈 🐘 🦒 🦓 🦔 🐿️ 🦜 🦚 🦩 🦢 🦦 🦥 🦘 🦨 🦡 🦫 🦌 🐪 🐎 🐑 🐐 🐕 🐈 🐓 🐇 🌵 🌲 🌳 🌴 🌱 🌿 ☘️ 🍀 🍁 🍂 🍃 🌷 🌹 🌻 🌼 🌸 🌺 🪷 💐 🌾 🌍 🌙 ⭐ ☀️ ☁️ 🌈 ⚡ ❄️ 🔥 💧 🌊 🪐 ☄️ 🧊 🎈 🎁 🎀 🎉 🎊 🎮 🎲 🧩 ♟️ 🎯 🪀 🪁 🧸 🎨 🖌️ 🖍️ 🎸 🎹 🎺 🎷 🥁 🎻 🎤 🎧 📷 📹 🎬 📺 📻 💻 ⌨️ 🖱️ 📱 ☎️ 💡 🔦 🕯️ 🔋 🔌 💾 💿 📚 📖 📝 ✏️ 📎 ✂️ 📌 📍 🔑 🔒 🔓 🔔 ⏰ ⏳ 🧭 🔍 🔬 🔭 🧲 🛠️ 🔧 🔨 🪛 ⚙️ 🧰 🪜 🧹 🧺 🪣 🧽 🪥 🧴 🧼 🪞 🪟 🚪 🛏️ 🛋️ 🪑 🚗 🚕 🚌 🚎 🚓 🚑 🚒 🚚 🚜 🚲 🛵 🏍️ 🚂 🚆 🚇 🚊 🚁 ✈️ 🚀 🛸 ⛵ 🚤 🚢 ⚓ 🏠 🏡 🏢 🏥 🏫 🏰 🗼 🗽 ⛲ ⛺ 🏕️ 🏖️ 🏔️ 🌋 🏝️ 🏟️ 🎡 🎢 🎠 ⚽ 🏀 🏈 ⚾ 🎾 🏐 🏉 🎱 🏓 🏸 🥊 🏹 🛹 🛼 🛷 ⛸️ 🏆 🥇 🥈 🥉 🏅 🎖️ 👑 💎 💍 👓 🕶️ 🧢 🎩 👒 🎒 🧳 ☂️ 🧤 🧣 🧦 👟 👢 👕 👖 🧥 👗 👔 🪭 🪙 🧪 🧬 🦴 🪨 🪵 🧱 🪴 🛒 🛎️ 🧯'.split(' ')));
const tier=round=>round<=3?0:round<=7?1:round<=12?2:3;
function match(round,shuffle){let size=[5,7,9,11][tier(round)],a=shuffle(symbols),secret=a[0],cards=[shuffle(a.slice(0,size)),shuffle([secret,...a.slice(size,2*size-1)])];return {secret,cards,opts:[...new Set(cards.flat())],cardSize:size}}
function number(round,shuffle,rand){let side=[5,6,7,8][tier(round)],base=round<=3?0:round<=7?10:round<=12?40:100,opts=shuffle(Array.from({length:side*side},(_,i)=>String(base+i))),secret=opts[rand(opts.length)];return {secret,opts,side}}
function eye(round,shuffle,rand){let mode=['dots','ratio','length','angle'][(round-1)%4],secret,visual,q,unit,max;
if(mode==='dots'){let n=rand(12,Math.min(43,23+tier(round)*7));const cells=shuffle(Array.from({length:80},(_,i)=>[5+(i%10)*10,6+Math.floor(i/10)*12.5]));const dots=cells.slice(0,n).map(([x,y])=>[x+rand(-2,3),y+rand(-2,3)]);secret=n;visual={mode,dots};q='Kaç nokta var?';unit='adet';max=100}
else if(mode==='ratio'){const count=rand(10,91),cells=shuffle(Array.from({length:100},(_,i)=>i<count?1:0));secret=count;visual={mode,cells};q='Karelerin yüzde kaçı mavi?';unit='%';max=100}
else if(mode==='length'){secret=rand(15,91);visual={mode,length:secret};q='Çizgi, referans genişliğinin yüzde kaçı?';unit='%';max=100}
else{secret=rand(20,161);visual={mode,angle:secret};q='İki çizgi arasındaki açı kaç derece?';unit='°';max=180}
return {secret,visual,q:q+' Görseli 3,5 saniye incele.',unit,max}}
function collision(entries){const a=[...entries].sort((a,b)=>a[1]-b[1]);return a.map(([id,ms],i)=>{const partners=a.filter(([other,t])=>other!==id&&Math.abs(t-ms)<350).map(([other])=>other),last=i===a.length-1;return {id,ms,partners,last,points:!partners.length&&!last?3:0}})}
module.exports={symbols,match,number,eye,collision};
