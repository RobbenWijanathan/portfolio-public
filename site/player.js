'use strict';
(() => {
  const $=s=>document.querySelector(s),panel=$('#music-player'),audio=$('#player-audio'),cover=$('#album-cover'),image=$('#album-image'),play=$('#player-play'),volume=$('#player-volume');
  let tracks=[],index=0,visible=true,request=0;
  const fallback=$('.cover-fallback'),artist=$('#player-artist'),song=$('#player-song');
  const pauseIcon='<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>';
  function shuffle(queue,previous){
    const deck=[...queue];
    for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}
    if(previous&&deck.length>1&&deck[0].src===previous.src){const j=1+Math.floor(Math.random()*(deck.length-1));[deck[0],deck[j]]=[deck[j],deck[0]];}
    return deck;
  }
  try { visible=JSON.parse(localStorage.getItem('portfolio.desktop.player-visible')??'true')!==false;const saved=Number(localStorage.getItem('portfolio.desktop.volume')??.4);audio.volume=Number.isFinite(saved)?Math.max(0,Math.min(1,saved)):.4; } catch { audio.volume=.4; }
  volume.value=audio.volume*100;
  function sync(){const playing=!audio.paused&&!audio.ended;play.innerHTML=playing?pauseIcon:'▷';play.setAttribute('aria-label',playing?'Pause music':'Play music');play.setAttribute('aria-pressed',String(playing));}
  function setVisible(value){visible=!!value;panel.hidden=!visible;document.body.classList.toggle('has-music-player',visible);$('#player-toggle').checked=visible;if(!visible){request++;audio.pause();}try{localStorage.setItem('portfolio.desktop.player-visible',JSON.stringify(visible));}catch{} }
  // SVG elements do not consistently reflect the `hidden` property as an attribute.
  function showFallback(){image.hidden=true;fallback.removeAttribute('hidden');}
  function showCover(){image.hidden=false;fallback.setAttribute('hidden','');}
  function load(){
    request++;audio.pause();const track=tracks[index];if(!track)return;
    audio.src=track.src;artist.textContent=track.artist;song.textContent=track.title;
    artist.title=track.artist;song.title=track.title;cover.setAttribute('aria-label',`Next song. Currently ${track.title} by ${track.artist}`);
    showFallback();image.alt=`${track.artist} — ${track.title} cover`;
    if(track.cover){image.src=track.cover;if(image.complete&&image.naturalWidth)showCover();}
    else image.removeAttribute('src');
    play.disabled=false;cover.disabled=false;volume.disabled=false;sync();
  }
  async function start(){
    if(!tracks.length||!visible)return;const current=request;
    try{await audio.play();if(current!==request)return;if(!visible)audio.pause();}
    catch(error){if(current===request&&error.name!=='AbortError'){song.textContent=error.name==='NotAllowedError'?'Playback blocked':'Audio unavailable';}}
    sync();
  }
  function next(continuePlaying=!audio.paused){
    if(!tracks.length)return;
    const previous=tracks[index];index++;
    if(index===tracks.length){tracks=shuffle(tracks,previous);index=0;}
    load();if(continuePlaying)start();
  }
  image.addEventListener('load',()=>{if(image.naturalWidth)showCover();});
  image.addEventListener('error',()=>{if(!image.naturalWidth)showFallback();});
  panel.addEventListener('click',event=>{if(event.target.closest('.player-controls'))return;start();});
  cover.addEventListener('click',event=>{event.stopPropagation();next();});
  cover.addEventListener('contextmenu',event=>{event.preventDefault();next();});
  cover.addEventListener('keydown',event=>{if(event.key==='ArrowRight'){event.preventDefault();next();}});
  play.addEventListener('click',()=>audio.paused?start():audio.pause());
  volume.addEventListener('input',()=>{audio.volume=Number(volume.value)/100;try{localStorage.setItem('portfolio.desktop.volume',String(audio.volume));}catch{}});
  audio.addEventListener('play',sync);audio.addEventListener('pause',sync);
  audio.addEventListener('ended',()=>next(true));
  audio.addEventListener('error',()=>{if(tracks.length)song.textContent='Audio unavailable';sync();});
  function localAsset(value){try{const url=new URL(value,location.href);return url.origin===location.origin&&url.pathname.startsWith(new URL('./music/',location.href).pathname)?url.href:null;}catch{return null;}}
  async function discover(){
    try{const response=await fetch('./music/playlist.json',{cache:'no-store'});if(!response.ok)throw new Error('Playlist unavailable');const entries=await response.json();if(!Array.isArray(entries))throw new Error('Invalid playlist');tracks=shuffle(entries.filter(t=>typeof t.artist==='string'&&typeof t.title==='string'&&localAsset(t.src)).map(t=>({...t,src:localAsset(t.src),cover:t.cover?localAsset(t.cover):null})));if(tracks.length)load();}
    catch{song.textContent='Library unavailable';}
  }
  setVisible(visible);discover();
  window.MusicPlayer={setVisible,reset(){request++;audio.pause();if(tracks.length){tracks=shuffle(tracks,tracks[index]);index=0;load();}setVisible(true);}};
})();
