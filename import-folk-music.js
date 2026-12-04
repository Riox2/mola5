'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{spawnSync}=require('node:child_process');
const tracks=[
  {
    "title": "Saza Niye Gelmedin",
    "artist": "Turku, Nomads of the Silk Road",
    "file": "folk_0001.ogg",
    "license": "CC BY 4.0",
    "source": "https://commons.wikimedia.org/wiki/File:Turku_Nomads_of_the_Silk_Road_-_07_-_-Saza_Niye_Glemedin.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/a/a8/Turku_Nomads_of_the_Silk_Road_-_07_-_-Saza_Niye_Glemedin.ogg",
    "start": 24
  },
  {
    "title": "Bir Demet Yasemen",
    "artist": "Turku, Nomads of the Silk Road",
    "file": "folk_0002.ogg",
    "license": "CC BY 4.0",
    "source": "https://commons.wikimedia.org/wiki/File:Turku_Nomads_of_the_Silk_Road_-_14_-_-Bir_Demet_Yasemen.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/b/bd/Turku_Nomads_of_the_Silk_Road_-_14_-_-Bir_Demet_Yasemen.ogg",
    "start": 32
  },
  {
    "title": "Harmandalı",
    "artist": "Turku, Nomads of the Silk Road",
    "file": "folk_0003.ogg",
    "license": "CC BY 4.0",
    "source": "https://commons.wikimedia.org/wiki/File:Turku_Nomads_of_the_Silk_Road_-_12_-_-Harman_Dali.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/2/2e/Turku_Nomads_of_the_Silk_Road_-_12_-_-Harman_Dali.ogg",
    "start": 18
  },
  {
    "title": "Anadolu Kavağı",
    "artist": "Turku, Nomads of the Silk Road",
    "file": "folk_0004.ogg",
    "license": "CC BY 4.0",
    "source": "https://commons.wikimedia.org/wiki/File:Turku_Nomads_of_the_Silk_Road_-_04_-_-Anadolu_Kavagi.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/8/8b/Turku_Nomads_of_the_Silk_Road_-_04_-_-Anadolu_Kavagi.ogg",
    "start": 30
  },
  {
    "title": "Muhabbet",
    "artist": "Turku, Nomads of the Silk Road",
    "file": "folk_0005.ogg",
    "license": "CC BY 4.0",
    "source": "https://commons.wikimedia.org/wiki/File:Turku_Nomads_of_the_Silk_Road_-_10_-_-Muhabet.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/f/fa/Turku_Nomads_of_the_Silk_Road_-_10_-_-Muhabet.ogg",
    "start": 25
  },
  {
    "title": "Üsküdar'a Gider İken",
    "artist": "Turku, Nomads of the Silk Road",
    "file": "folk_0006.ogg",
    "license": "CC BY 4.0",
    "source": "https://commons.wikimedia.org/wiki/File:Turku_Nomads_of_the_Silk_Road_-_01_-_-Uskudara_Gideriken.ogg",
    "start": 24
  },
  {
    "title": "Ağrı Dağından Uçtum",
    "artist": "Turku, Nomads of the Silk Road",
    "file": "folk_0007.ogg",
    "license": "CC BY 4.0",
    "source": "https://commons.wikimedia.org/wiki/File:Turku_Nomads_of_the_Silk_Road_-_02_-_-Agri_Dagindan_Uctum.ogg",
    "start": 26
  },
  {
    "title": "Fidayda",
    "artist": "Turku, Nomads of the Silk Road",
    "file": "folk_0008.ogg",
    "license": "CC BY 4.0",
    "source": "https://commons.wikimedia.org/wiki/File:Turku_Nomads_of_the_Silk_Road_-_02_-_Fidayda.ogg",
    "start": 30
  },
  {
    "title": "Misket",
    "artist": "Turku, Nomads of the Silk Road",
    "file": "folk_0009.ogg",
    "license": "CC BY 4.0",
    "source": "https://commons.wikimedia.org/wiki/File:Turku_Nomads_of_the_Silk_Road_-_06_-_-Misket.ogg",
    "start": 25
  },
  {
    "title": "Ah Bir Ataş Ver",
    "artist": "Turku, Nomads of the Silk Road",
    "file": "folk_0010.ogg",
    "license": "CC BY 4.0",
    "source": "https://commons.wikimedia.org/wiki/File:Turku_Nomads_of_the_Silk_Road_-_11_-_-Ah_Bir_Atas_Ver.ogg",
    "start": 22
  },
  {
    "title": "Maçka Yolları",
    "artist": "Turku, Nomads of the Silk Road",
    "file": "folk_0011.ogg",
    "license": "CC BY 4.0",
    "source": "https://commons.wikimedia.org/wiki/File:Turku_Nomads_of_the_Silk_Road_-_15_-_-Macka_Yollari.ogg",
    "start": 27
  },
  {
    "title": "Yeşilim",
    "artist": "Turku, Nomads of the Silk Road",
    "file": "folk_0012.ogg",
    "license": "CC BY 4.0",
    "source": "https://commons.wikimedia.org/wiki/File:Turku_Nomads_of_the_Silk_Road_-_08_-_-Yesilim.ogg",
    "start": 18
  }
];
const dir=path.join(__dirname,'licensed-music'),manifest=path.join(dir,'manifest.json');
function originalUrl(track){if(track.url)return track.url;const name=track.source.split('/wiki/File:')[1],hash=crypto.createHash('md5').update(name).digest('hex');return 'https://upload.wikimedia.org/wikipedia/commons/'+hash[0]+'/'+hash.slice(0,2)+'/'+encodeURIComponent(name)}
async function main(){
 fs.mkdirSync(dir,{recursive:true});let existing=[];try{existing=JSON.parse(fs.readFileSync(manifest,'utf8'));if(!Array.isArray(existing))existing=[]}catch{}
 let ffmpeg='ffmpeg';if(spawnSync(ffmpeg,['-version'],{stdio:'ignore'}).status!==0){console.warn('FFmpeg unavailable; full recordings will not be published');return}
 const good=[];
 for(let i=0;i<tracks.length;i+=3){const batch=await Promise.all(tracks.slice(i,i+3).map(async track=>{
 const {url,start,...entry}=track;const dest=path.join(dir,entry.file),tmp=dest+'.source',out=dest+'.clip.ogg';
 try{if(!existing.some(t=>t.file===entry.file&&t.excerpt===true&&t.clipSeconds===12&&t.clipStart===start)||!fs.existsSync(dest)){
 const response=await fetch(originalUrl(track),{signal:AbortSignal.timeout(25000),headers:{'User-Agent':'Mola5/1.0 (https://mola5.onrender.com; licensed music import)'}});if(!response.ok)throw Error('HTTP '+response.status);const bytes=Buffer.from(await response.arrayBuffer());if(bytes.length>16*1024*1024||bytes.length<128||bytes.subarray(0,4).toString()!=='OggS')throw Error('Invalid Ogg recording');fs.writeFileSync(tmp,bytes);
 const clipped=spawnSync(ffmpeg,['-nostdin','-hide_banner','-loglevel','error','-y','-ss',String(start),'-i',tmp,'-t','12','-map_metadata','-1','-map_metadata:s:a','-1','-vn','-c:a','libvorbis','-q:a','4',out],{timeout:20000});if(clipped.status!==0||!fs.existsSync(out)||fs.statSync(out).size<128||fs.statSync(out).size>512*1024)throw Error('Clip encoding failed');fs.renameSync(out,dest)
 }entry.excerpt=true;entry.clipSeconds=12;entry.clipStart=start;console.log('Folk clip ready: '+entry.title);return entry;
 }catch(e){console.warn('Folk clip unavailable: '+entry.title+' ('+e.message+')');return null}finally{for(const f of [tmp,out])try{fs.unlinkSync(f)}catch{}}
 }));good.push(...batch.filter(Boolean))}
 const merged=[...existing.filter(x=>!tracks.some(t=>t.file===x.file)&&x.excerpt===true),...good];fs.writeFileSync(manifest,JSON.stringify(merged,null,2));console.log('Licensed 12-second folk clips imported: '+good.length+'/'+tracks.length);
}
main().catch(e=>console.warn('Folk music import unavailable: '+e.message));
