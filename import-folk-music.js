'use strict';
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const tracks=[
  {
    "title": "Saza Niye Gelmedin",
    "artist": "Turku, Nomads of the Silk Road",
    "file": "folk_0001.ogg",
    "license": "CC BY 4.0",
    "source": "https://commons.wikimedia.org/wiki/File:Turku_Nomads_of_the_Silk_Road_-_07_-_-Saza_Niye_Glemedin.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/a/a8/Turku_Nomads_of_the_Silk_Road_-_07_-_-Saza_Niye_Glemedin.ogg"
  },
  {
    "title": "Bir Demet Yasemen",
    "artist": "Turku, Nomads of the Silk Road",
    "file": "folk_0002.ogg",
    "license": "CC BY 4.0",
    "source": "https://commons.wikimedia.org/wiki/File:Turku_Nomads_of_the_Silk_Road_-_14_-_-Bir_Demet_Yasemen.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/b/bd/Turku_Nomads_of_the_Silk_Road_-_14_-_-Bir_Demet_Yasemen.ogg"
  },
  {
    "title": "Harmandalı",
    "artist": "Turku, Nomads of the Silk Road",
    "file": "folk_0003.ogg",
    "license": "CC BY 4.0",
    "source": "https://commons.wikimedia.org/wiki/File:Turku_Nomads_of_the_Silk_Road_-_12_-_-Harman_Dali.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/2/2e/Turku_Nomads_of_the_Silk_Road_-_12_-_-Harman_Dali.ogg"
  },
  {
    "title": "Anadolu Kavağı",
    "artist": "Turku, Nomads of the Silk Road",
    "file": "folk_0004.ogg",
    "license": "CC BY 4.0",
    "source": "https://commons.wikimedia.org/wiki/File:Turku_Nomads_of_the_Silk_Road_-_04_-_-Anadolu_Kavagi.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/8/8b/Turku_Nomads_of_the_Silk_Road_-_04_-_-Anadolu_Kavagi.ogg"
  },
  {
    "title": "Muhabbet",
    "artist": "Turku, Nomads of the Silk Road",
    "file": "folk_0005.ogg",
    "license": "CC BY 4.0",
    "source": "https://commons.wikimedia.org/wiki/File:Turku_Nomads_of_the_Silk_Road_-_10_-_-Muhabet.ogg",
    "url": "https://upload.wikimedia.org/wikipedia/commons/f/fa/Turku_Nomads_of_the_Silk_Road_-_10_-_-Muhabet.ogg"
  }
];
const dir=path.join(__dirname,'licensed-music'),manifest=path.join(dir,'manifest.json');
async function main(){
 fs.mkdirSync(dir,{recursive:true});let existing=[];try{existing=JSON.parse(fs.readFileSync(manifest,'utf8'));if(!Array.isArray(existing))existing=[]}catch{}
 const imported=await Promise.all(tracks.map(async track=>{const {url,...entry}=track;const dest=path.join(dir,entry.file),tmp=dest+'.tmp';
 try{if(!fs.existsSync(dest)){const response=await fetch(url,{signal:AbortSignal.timeout(25000),headers:{'User-Agent':'Mola5/1.0 (https://mola5.onrender.com; licensed music import)'}});if(!response.ok)throw Error('HTTP '+response.status);const bytes=Buffer.from(await response.arrayBuffer());if(bytes.length>16*1024*1024||bytes.length<128||bytes.subarray(0,4).toString()!=='OggS')throw Error('Invalid Ogg recording');fs.writeFileSync(tmp,bytes);const clipped=spawnSync('ffmpeg',['-nostdin','-hide_banner','-loglevel','error','-y','-ss','12','-i',tmp,'-t','20','-map_metadata','-1','-vn','-c:a','libvorbis','-q:a','3',dest],{timeout:15000});if(clipped.status!==0){fs.renameSync(tmp,dest);entry.excerpt=false}else{fs.unlinkSync(tmp);entry.excerpt=true}}else{entry.excerpt=existing.find(t=>t.file===entry.file)?.excerpt===true}
 console.log('Folk recording ready: '+entry.title);return entry;
 }catch(e){try{fs.unlinkSync(tmp)}catch{};console.warn('Folk recording unavailable: '+entry.title+' ('+e.message+')');return null}}));
 const good=imported.filter(Boolean),merged=[...existing.filter(x=>!tracks.some(t=>t.file===x.file)),...good];fs.writeFileSync(manifest,JSON.stringify(merged,null,2));console.log('Licensed folk recordings imported: '+good.length+'/'+tracks.length);
}
main().catch(e=>console.warn('Folk music import unavailable: '+e.message));
