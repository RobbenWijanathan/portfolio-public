import { readdir } from 'node:fs/promises';

// Scan songs directly; pair covers by basename and accept common image formats.
export async function scanMusic(directory) {
  let entries;
  try { entries=await readdir(directory,{withFileTypes:true}); }
  catch(error) { if(error.code==='ENOENT')return [];throw error; }
  const files=entries.filter(e=>e.isFile()).map(e=>e.name);
  const names=new Map(files.map(name=>[name.toLowerCase(),name]));
  return files.filter(name=>/\.mp3$/i.test(name)).sort((a,b)=>a.localeCompare(b,'en')).map(name=>{
    const stem=name.slice(0,-4),divider=stem.indexOf('-');
    const artist=divider>0?stem.slice(0,divider):'Unknown artist';
    const title=divider>0?stem.slice(divider+1):stem;
    const cover=['.png','.jpg','.jpeg','.webp'].map(ext=>names.get((stem+ext).toLowerCase())).find(Boolean);
    return {artist:artist.replaceAll('_',' '),title:title.replaceAll('_',' '),src:'./music/songs/'+encodeURIComponent(name),cover:cover?'./music/songs/'+encodeURIComponent(cover):null};
  });
}
