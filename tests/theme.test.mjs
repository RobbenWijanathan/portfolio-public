import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const content = readFileSync(new URL('../site/content.js', import.meta.url), 'utf8');
const source = readFileSync(new URL('../site/theme.js', import.meta.url), 'utf8');

function boot({now='2026-12-13T12:00:00Z',storage=new Map(),blocked=false,reduced=false}={}) {
  const properties=new Map(),classes=new Set(),timers=new Map();let timer=0;
  const root = { dataset: {},style:{setProperty:(key,value)=>properties.set(key,value)},
    classList:{add:value=>classes.add(value),remove:value=>classes.delete(value)} };
  const meta = { content: '' };
  const document = { documentElement: root, querySelector: () => meta };
  class FixedDate extends Date { constructor() { super(now); } }
  const window={};
  runInNewContext(content, { window });
  const localStorage={getItem(key){if(blocked)throw new Error('Storage blocked');return storage.get(key)??null;},
    setItem(key,value){if(blocked)throw new Error('Storage blocked');storage.set(key,value);}};
  runInNewContext(source, { document, window, Intl, Date: FixedDate,localStorage,encodeURIComponent,
    matchMedia:()=>({matches:reduced}),setTimeout:fn=>{timers.set(++timer,fn);return timer;},clearTimeout:id=>timers.delete(id)});
  return {root,meta,properties,classes,timers,storage,api:window.DESKTOP_THEME};
}
function initialTheme(now) {
  const {root,meta}=boot({now});return {theme:root.dataset.theme,color:meta.content};
}

test('theme changes at 18:00 and 06:00 in the configured UTC time zone', () => {
  assert.deepEqual(initialTheme('2026-09-24T17:59:59Z'), { theme: 'paper', color: '#ecdfc5' });
  assert.deepEqual(initialTheme('2026-09-24T18:00:00Z'), { theme: 'phosphor', color: '#14252b' });
  assert.deepEqual(initialTheme('2026-09-24T05:59:59Z'), { theme: 'phosphor', color: '#14252b' });
  assert.deepEqual(initialTheme('2026-09-24T06:00:00Z'), { theme: 'paper', color: '#ecdfc5' });
});

test('all ten palettes apply complete colors, cursor inks, and wallpaper color before first paint',()=>{
  const {api}=boot();assert.equal(api.palettes.length,10);
  assert.equal(api.palettes[0].id,'desert-radio');
  assert.equal(api.palettes.at(-1).id,'bad-trip');
  assert.equal(boot().root.dataset.palette,'desert-radio');
  assert.equal(boot({blocked:true}).root.dataset.palette,'desert-radio');
  for(const palette of api.palettes){
    const storage=new Map([['portfolio.desktop.palette',JSON.stringify({id:palette.id,variant:1})]]);
    const state=boot({storage});
    assert.equal(state.root.dataset.palette,palette.id);
    const tokens=state.api.tokensFor(palette.id,'paper',1);
    for(const key of ['bg','surface','surface-raised','text','muted','line','accent','folder','folder-dark','document','shadow']){
      assert.match(tokens[key],/^#[\da-f]{6}$/i);
      assert.equal(state.properties.get('--'+key),tokens[key]);
    }
    assert.equal(state.meta.content,tokens.bg);
    assert.match(state.properties.get('--art'),/^\d+,\d+,\d+$/);
    assert.match(state.properties.get('--ascii-cursor'),/^url\("data:image\/svg\+xml,/);
    assert.equal(state.timers.size,0);
  }
});

test('palette persists across reloads and time-based light/dark changes',()=>{
  const state=boot();state.api.select('blue-hour');state.api.setMode('phosphor');
  assert.equal(state.api.selected().id,'blue-hour');
  assert.equal(state.properties.get('--bg'),state.api.tokensFor('blue-hour','phosphor').bg);
  const reloaded=boot({storage:state.storage,now:'2026-12-13T20:00:00Z'});
  assert.equal(reloaded.root.dataset.palette,'blue-hour');
  assert.equal(reloaded.root.dataset.theme,'phosphor');
  assert.equal(reloaded.properties.get('--bg'),state.properties.get('--bg'));
  reloaded.api.reset();assert.equal(reloaded.api.selected().id,'desert-radio');
  assert.equal(boot({storage:state.storage}).root.dataset.palette,'desert-radio');
});

test('invalid saved values and blocked storage leave a usable desktop',()=>{
  for(const value of ['{broken','null',JSON.stringify({id:'unknown'}),JSON.stringify({id:'bad-trip',variant:999})]){
    const state=boot({storage:new Map([['portfolio.desktop.palette',value]])});
    assert.match(state.properties.get('--bg'),/^#[\da-f]{6}$/);
    assert.equal(state.api.selected().variant,0);
  }
  const state=boot({blocked:true});state.api.select('purple-haze');
  assert.equal(state.root.dataset.palette,'purple-haze');
  state.api.select('not-a-palette');assert.equal(state.root.dataset.palette,'purple-haze');
});

test('Bad Trip rerolls never repeat the current variation and restore the exact saved colors',()=>{
  const state=boot();state.api.select('bad-trip');
  for(let i=0;i<8;i++){
    const previous=state.api.selected().variant;state.api.shuffle();
    assert.notEqual(state.api.selected().variant,previous);
    assert.equal(state.api.selected().id,'bad-trip');
    const reloaded=boot({storage:state.storage});
    assert.equal(reloaded.api.selected().variant,state.api.selected().variant);
    assert.equal(reloaded.properties.get('--bg'),state.properties.get('--bg'));
  }
  assert.equal(state.timers.size,1,'Rapid changes must share one short transition timer');
});

test('reduced motion skips theme transitions',()=>{
  const state=boot({reduced:true});state.api.select('crimson-kiss');
  assert.equal(state.classes.has('theme-changing'),false);assert.equal(state.timers.size,0);
});

const luminance=hex=>{
  const channels=hex.slice(1).match(/../g).map(value=>parseInt(value,16)/255)
    .map(value=>value<=.04045?value/12.92:((value+.055)/1.055)**2.4);
  return channels[0]*.2126+channels[1]*.7152+channels[2]*.0722;
};
const contrast=(first,second)=>{const a=luminance(first),b=luminance(second);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);};
test('every palette and Bad Trip variation preserves readable text and visible controls',()=>{
  const {api}=boot(),failures=[];
  const check=(condition,message)=>{if(!condition)failures.push(message);};
  for(const palette of api.palettes)for(const mode of ['paper','phosphor']){
    for(let variant=0;variant<(palette.id==='bad-trip'?api.tripCount:1);variant++){
      const tokens=api.tokensFor(palette.id,mode,variant);
      const backgrounds=['bg','surface','surface-raised',...(palette.id==='bad-trip'?['trip-panel-a','trip-panel-b']:[])];
      for(const background of backgrounds)for(const foreground of ['text','muted','accent']){
        const ratio=contrast(tokens[foreground],tokens[background]);
        check(ratio>=4.5,`${palette.id}/${mode}/${variant}: ${foreground} on ${background} is ${ratio.toFixed(2)}:1`);
      }
      check(contrast(tokens['folder-dark'],tokens.folder)>=3,`${palette.id}/${mode}: folder symbol contrast`);
      for(const background of ['bg','surface'])check(contrast(tokens.line,tokens[background])>=3,`${palette.id}/${mode}: border contrast on ${background}`);
    }
  }
  for(const background of ['#174e46','#7b2445'])assert.ok(contrast('#fff6e8',background)>=4.5);
  for(const background of ['#205050','#75382a'])assert.ok(contrast('#fff5df',background)>=4.5);
  for(const background of ['#423a78','#21544a'])assert.ok(contrast('#fff1e7',background)>=4.5);
  for(const background of ['#77b7ad','#d79578','#d8b667'])assert.ok(contrast('#3c4234',background)>=3);
  for(const background of ['#e6aa7c','#8cbdad','#baa6cf'])assert.ok(contrast('#4f2d55',background)>=3);
  for(const background of ['#d7ff72','#b8fff6','#d1bcff'])assert.ok(contrast('#230021',background)>=4.5);
  assert.deepEqual(failures,[]);
});

test('wallpaper motion and tab visibility also pause Bad Trip color animation',()=>{
  const classes=new Set(),events=new Map(),frames=new Map();let frame=0;
  const document={hidden:false,addEventListener:(name,callback)=>events.set(name,callback),
    documentElement:{addEventListener(){},classList:{toggle(name,enabled){enabled?classes.add(name):classes.delete(name);}}}};
  const window={};
  runInNewContext(readFileSync(new URL('../site/wallpaper.js',import.meta.url),'utf8'),{
    window,document,matchMedia:()=>({matches:false}),ResizeObserver:class{observe(){}},
    requestAnimationFrame:callback=>{frames.set(++frame,callback);return frame;},cancelAnimationFrame:id=>frames.delete(id)
  });
  const wallpaper=window.createWallpaper({}, {getContext:()=>({})});
  wallpaper.setMotion(false);assert.ok(classes.has('wallpaper-static'));assert.equal(frames.size,0);
  wallpaper.setMotion(true);assert.equal(classes.has('wallpaper-static'),false);assert.equal(frames.size,1);
  document.hidden=true;events.get('visibilitychange')();
  assert.ok(classes.has('page-hidden'));assert.equal(frames.size,0);
  document.hidden=false;events.get('visibilitychange')();
  assert.equal(classes.has('page-hidden'),false);assert.equal(frames.size,1);
  wallpaper.setMotion(false);assert.ok(classes.has('wallpaper-static'));assert.equal(frames.size,0);
});
