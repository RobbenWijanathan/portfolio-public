'use strict';
(() => {
  // Every palette has Paper and Phosphor tones. Geometry and fonts stay in style.css.
  const trips = [
    {
      paper: {bg:'#d6ff00',surface:'#ffb0ef','surface-raised':'#66ffee',text:'#230021',muted:'#541143',line:'#5e125c',accent:'#280092',folder:'#ff8b37','folder-dark':'#351042',document:'#b1ffec',shadow:'#ff00ad',art:'#5300ac'},
      phosphor: {bg:'#140b2a',surface:'#27203d','surface-raised':'#282d0c',text:'#f6ffbd',muted:'#d7c3f4',line:'#bb85e2',accent:'#6ffff1',folder:'#ff75c8','folder-dark':'#3e0937',document:'#d7ff72',shadow:'#b5368f',art:'#e361ff'}
    },
    {
      paper: {bg:'#9bfff2',surface:'#fff1a7','surface-raised':'#f6aaff',text:'#1e123c',muted:'#40215e',line:'#411059',accent:'#4f166b',folder:'#ff8a00','folder-dark':'#351042',document:'#c6ff2f',shadow:'#ff2259',art:'#6b16a1'},
      phosphor: {bg:'#061b1b',surface:'#29223a','surface-raised':'#1d300e',text:'#fff5c4',muted:'#c8dfba',line:'#e87cce',accent:'#bfff54',folder:'#ffb06b','folder-dark':'#3e0937',document:'#b8fff6',shadow:'#c34500',art:'#d8a5ff'}
    },
    {
      paper: {bg:'#ffb8eb',surface:'#d3ff6a','surface-raised':'#9acbff',text:'#2c0835',muted:'#4b1b53',line:'#5d1855',accent:'#2b2581',folder:'#ff913e','folder-dark':'#351042',document:'#b3ffff',shadow:'#5946ff',art:'#6e1ea1'},
      phosphor: {bg:'#200b20',surface:'#0f2b28','surface-raised':'#2b1810',text:'#f9f7b8',muted:'#d3c7ee',line:'#d494f2',accent:'#72ffd4',folder:'#ffe061','folder-dark':'#54312f',document:'#d1bcff',shadow:'#188a96',art:'#ff86c9'}
    }
  ];
  const palettes = [
    {id:'desert-radio',name:'Desert Radio',description:'Sand, teal, terracotta, and mustard',
      paper:{bg:'#ecdfc5',surface:'#fff5df','surface-raised':'#cee0d7',text:'#283a3c',muted:'#485c5b',line:'#718276',accent:'#8b3c27',folder:'#d4ab63','folder-dark':'#3c4234',document:'#fff6df',shadow:'#a46f54',art:'#4f8a83'},
      phosphor:{bg:'#14252b',surface:'#1e3036','surface-raised':'#35433e',text:'#f5e5c5',muted:'#c9be9e',line:'#8c9f91',accent:'#f1b58d',folder:'#dfb56e','folder-dark':'#3c4234',document:'#f1e1be',shadow:'#8f4a3d',art:'#7bb6a6'}},
    {id:'evergreen',name:'Evergreen',description:'Forest green',
      paper:{bg:'#dfe2d3',surface:'#eff0e4','surface-raised':'#d8deca',text:'#1b2b1d',muted:'#485b42',line:'#697b5b',accent:'#314f27',folder:'#8caa76','folder-dark':'#3d5631',document:'#f3f4e9',shadow:'#6b785d',art:'#4d6940'},
      phosphor:{bg:'#090f0a',surface:'#10190f','surface-raised':'#192514',text:'#d5e2c5',muted:'#a5b697',line:'#667b53',accent:'#c2e59d',folder:'#aeca96','folder-dark':'#526749',document:'#dbe3d3',shadow:'#000000',art:'#99be7e'}},
    {id:'crimson-kiss',name:'Crimson Kiss',description:'Deep red',
      paper:{bg:'#eadbd5',surface:'#fff0e7','surface-raised':'#e9c7bf',text:'#41151d',muted:'#774149',line:'#9f6169',accent:'#8d2036',folder:'#c2737e','folder-dark':'#552333',document:'#fff2e5',shadow:'#a16c71',art:'#933142'},
      phosphor:{bg:'#190c11',surface:'#261217','surface-raised':'#351920',text:'#f5d8cf',muted:'#c89b9d',line:'#9c5d6d',accent:'#ffb49f',folder:'#ce8588','folder-dark':'#5f2e3c',document:'#f5d8cf',shadow:'#080305',art:'#d76f78'}},
    {id:'blue-hour',name:'Blue Hour',description:'Ocean blue',
      paper:{bg:'#d8e4e8',surface:'#edf5f3','surface-raised':'#c6dde4',text:'#102f43',muted:'#3d5b6d',line:'#5d7d90',accent:'#145b78',folder:'#7aafc1','folder-dark':'#214c64',document:'#f0f7f1',shadow:'#597f91',art:'#2a6987'},
      phosphor:{bg:'#08131e',surface:'#0e2030','surface-raised':'#173046',text:'#cde5f0',muted:'#98bdcf',line:'#4c7d97',accent:'#8bc9ed',folder:'#86b7d5','folder-dark':'#2d5069',document:'#d6eaf0',shadow:'#020811',art:'#61a8cf'}},
    {id:'purple-haze',name:'Purple Haze',description:'Violet and lavender',
      paper:{bg:'#e4ddec',surface:'#f5eef9','surface-raised':'#d8cbe9',text:'#331d49',muted:'#674e7b',line:'#866b9e',accent:'#673a8e',folder:'#b495d0','folder-dark':'#573274',document:'#f5edf9',shadow:'#8e76a6',art:'#7e509d'},
      phosphor:{bg:'#160e24',surface:'#221634','surface-raised':'#322345',text:'#e7d8f4',muted:'#c2a8d8',line:'#8e6aa8',accent:'#c3a4ef',folder:'#b79ed5','folder-dark':'#533b70',document:'#ecddf7',shadow:'#08040e',art:'#a982d4'}},
    {id:'golden-days',name:'Golden Days',description:'Warm golden yellow',
      paper:{bg:'#eadfbd',surface:'#fff5d8','surface-raised':'#e6d39c',text:'#3c2b0b',muted:'#6e5222',line:'#9b7737',accent:'#7e4a08',folder:'#d7b452','folder-dark':'#64440c',document:'#fff9e5',shadow:'#a18344',art:'#926518'},
      phosphor:{bg:'#191307',surface:'#2a200c','surface-raised':'#3b2d10',text:'#f4e3b2',muted:'#d0b97e',line:'#a08648',accent:'#ffd06b',folder:'#d9b96b','folder-dark':'#66491a',document:'#f4e7c2',shadow:'#090601',art:'#dba844'}},
    {id:'monochrome',name:'Monochrome',description:'Black and white',
      paper:{bg:'#dededb',surface:'#f5f5f0','surface-raised':'#cbcbc7',text:'#171717',muted:'#525252',line:'#777774',accent:'#252525',folder:'#b9b9b5','folder-dark':'#414141',document:'#fafaf6',shadow:'#888885',art:'#525252'},
      phosphor:{bg:'#101010',surface:'#1b1b1b','surface-raised':'#2a2a2a',text:'#e8e8e2',muted:'#b5b5b0',line:'#797975',accent:'#f3f3ed',folder:'#bcbcb6','folder-dark':'#484846',document:'#e8e8e2',shadow:'#000000',art:'#b0b0ab'}},
    {id:'technicolor',name:'Technicolor',description:'Vibrant, high-contrast rainbow',
      paper:{bg:'#e7e3ce',surface:'#fff6e8','surface-raised':'#cbdff4',text:'#25133f',muted:'#5a456d',line:'#795c99',accent:'#372e91',folder:'#f1b426','folder-dark':'#49295d',document:'#fff3c5',shadow:'#cd4871',art:'#52419c'},
      phosphor:{bg:'#101024',surface:'#191b36','surface-raised':'#2a2b4a',text:'#ffecc9',muted:'#c6c3df',line:'#7e7daa',accent:'#9bdbff',folder:'#ffd46b','folder-dark':'#49295d',document:'#f3e7cf',shadow:'#2d5da0',art:'#85a1e7'}},
    {id:'paper-jam',name:'Paper Jam',description:'Plum, apricot, mint, and lavender',
      paper:{bg:'#e8dfed',surface:'#fff1e7','surface-raised':'#cce8df',text:'#372441',muted:'#635068',line:'#8b6a89',accent:'#423a87',folder:'#e6aa7c','folder-dark':'#4f2d55',document:'#f9eee1',shadow:'#6b9b89',art:'#8c5379'},
      phosphor:{bg:'#24182d',surface:'#30283a','surface-raised':'#22443d',text:'#f8e4d0',muted:'#d7bcae',line:'#a28eaa',accent:'#f6c58f',folder:'#e5b786','folder-dark':'#4f2d55',document:'#f4e4d5',shadow:'#4c8579',art:'#c896a8'}},
    {id:'bad-trip',name:'Bad Trip',description:'Flowing psychedelic gradients and endless zooms',...trips[0]}
  ];
  const root=document.documentElement,storageKey='portfolio.desktop.palette',defaultPalette=palettes[0].id;
  const clock=new Intl.DateTimeFormat('en-GB',{timeZone:window.PORTFOLIO.timezone,hour:'2-digit',hourCycle:'h23'});
  const preferred=()=>{
    const hour=Number(clock.formatToParts(new Date()).find(part=>part.type==='hour').value);
    return hour>=18||hour<6?'phosphor':'paper';
  };
  const valid=id=>palettes.some(palette=>palette.id===id);
  let id=defaultPalette,variant=0,mode=preferred(),transition=0;
  try{
    const saved=JSON.parse(localStorage.getItem(storageKey));
    if(saved&&valid(saved.id)){
      id=saved.id;
      if(Number.isInteger(saved.variant)&&saved.variant>=0&&saved.variant<trips.length)variant=saved.variant;
    }
  }catch{/* Local storage may be unavailable; the desktop still works. */}
  function tokensFor(paletteId,tone='paper',tripVariant=0){
    const palette=palettes.find(item=>item.id===paletteId)||palettes[0];
    const appearance=tone==='phosphor'?'phosphor':'paper';
    if(palette.id==='bad-trip')return {...(trips[tripVariant]||trips[0])[appearance],
      'trip-panel-a':appearance==='paper'?'#9cffe9':'#2c1339',
      'trip-panel-b':appearance==='paper'?'#ffe792':'#122e2b'};
    return palette[appearance];
  }
  function preview(paletteId,tone=mode){
    const colors=tokensFor(paletteId,tone,variant);
    if(paletteId==='technicolor')return ['#e76b70','#edc75b','#98c390','#90b5dd','#b8a0da','#a0d4cf'];
    if(paletteId==='desert-radio')return [colors.bg,'#77b7ad','#d79578','#d8b667',colors.text];
    if(paletteId==='paper-jam')return [colors.bg,'#e6aa7c','#8cbdad','#baa6cf',colors.text];
    if(paletteId==='bad-trip')return [colors.bg,colors.surface,colors['surface-raised'],colors.folder,colors.shadow,colors.accent];
    return [colors.bg,colors.folder,colors.accent,colors.text];
  }
  function save(){try{localStorage.setItem(storageKey,JSON.stringify({id,variant}));}catch{/* Optional persistence. */}}
  function cursor(shape,colors){
    const fill=mode==='paper'?colors.document:colors.bg,stroke=mode==='paper'?colors.text:colors.accent;
    const body=shape==='arrow'
      ?`<path d="M2 2V24L8 19L13 29L18 27L13 17H24Z" fill="${fill}" stroke="${stroke}" stroke-width="2"/><path d="M6 8V16M9 11V14" fill="none" stroke="${colors.muted}" stroke-width="1.5"/>`
      :`<path d="M12 2H16V14H19V12H22V14H25V16H28V23L24 29H13L8 22L7 19L10 17L12 20Z" fill="${fill}" stroke="${stroke}" stroke-width="2"/><path d="M16 14V21M19 14V20M22 16V21" fill="none" stroke="${colors.muted}"/>`;
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32" shape-rendering="crispEdges" stroke-linejoin="miter">${body}</svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${shape==='arrow'?'2 2,auto':'14 2,pointer'}`;
  }
  function apply(animate=false){
    if(animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      root.classList.add('theme-changing');clearTimeout(transition);
      transition=setTimeout(()=>root.classList.remove('theme-changing'),220);
    }
    root.dataset.theme=mode;root.dataset.palette=id;
    const colors=tokensFor(id,mode,variant);
    Object.entries(colors).forEach(([key,value])=>{
      root.style.setProperty('--'+key,key==='art'?value.slice(1).match(/../g).map(channel=>parseInt(channel,16)).join(','):value);
    });
    root.style.setProperty('--ascii-cursor',cursor('arrow',colors));
    root.style.setProperty('--ascii-hover',cursor('hand',colors));
    document.querySelector('meta[name="theme-color"]').content=colors.bg;
  }
  function select(value){
    if(!valid(value))return;
    if(value==='bad-trip'&&id!==value)variant=Math.floor(Math.random()*trips.length);
    id=value;save();apply(true);
  }
  function shuffle(){
    if(id!=='bad-trip')return;
    variant=(variant+1+Math.floor(Math.random()*(trips.length-1)))%trips.length;
    save();apply(true);
  }
  function setMode(value){mode=value==='phosphor'?'phosphor':'paper';apply();}
  function reset(){id=defaultPalette;variant=0;mode=preferred();save();apply(true);}
  apply(); // Restore palette before the first paint, including the boot screen.
  window.DESKTOP_THEME={preferred,palettes,tokensFor,preview,select,shuffle,setMode,reset,
    selected:()=>({id,variant,mode}),tripCount:trips.length};
})();
