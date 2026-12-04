'use strict';
const label=t=>t.artist+' — '+t.title;
function buildLibrary(tracks){return [...new Map(tracks.filter(t=>t.excerpt&&t.clipSeconds>0&&t.clipSeconds<=15).map(t=>[label(t).normalize('NFC').toLocaleLowerCase('tr'),t])).values()]}
function buildDeck(tracks,shuffle,previousArtist='',previousFile=''){
 const remaining=shuffle([...tracks]),deck=[];let artist=previousArtist,file=previousFile;
 while(remaining.length){
  const counts=new Map();for(const t of remaining)counts.set(t.artist,(counts.get(t.artist)||0)+1);
  let index=-1;for(let i=0;i<remaining.length;i++){const t=remaining[i];if(t.artist===artist||t.file===file)continue;if(index<0||counts.get(t.artist)>counts.get(remaining[index].artist))index=i}
  if(index<0)index=remaining.findIndex(t=>t.file!==file);
  if(index<0)index=0;
  const [track]=remaining.splice(index,1);deck.push(track);artist=track.artist;file=track.file
 }
 return deck
}
function optionsFor(track,library,shuffle,previous=[]){
 const correct=label(track),other=shuffle(library.filter(t=>label(t)!==correct));
 const usedArtists=new Set([track.artist]),chosen=[];
 const take=t=>{chosen.push(t);usedArtists.add(t.artist)};
 for(const t of other)if(chosen.length<3&&!usedArtists.has(t.artist))take(t);
 for(const t of other)if(chosen.length<3&&!chosen.includes(t))take(t);
 if(library.length>4&&[correct,...chosen.map(label)].every(x=>previous.includes(x))){
  const fresh=other.find(t=>!previous.includes(label(t))&&!chosen.includes(t));
  if(fresh)chosen[chosen.length-1]=fresh
 }
 return shuffle([correct,...chosen.map(label)])
}
module.exports={label,buildLibrary,buildDeck,optionsFor};
