import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, mkdtemp, writeFile, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { scanMusic } from '../scripts/music-library.mjs';
import { createPortfolioServer } from '../serve.mjs';

const context={window:{}};
vm.runInNewContext(await readFile(new URL('../site/selection.js',import.meta.url),'utf8'),context);
const layout=context.window.DesktopLayout;
const plain=value=>JSON.parse(JSON.stringify(value));

test('group movement preserves offsets and never overlaps stationary icons',()=>{
  const positions={a:{col:0,row:0},b:{col:0,row:1},c:{col:2,row:1}};
  const cells=layout.cells(700,600,8).cells;
  const moved=plain(layout.translate(positions,new Set(['a','b']),2,0,cells));
  assert.equal(moved.b.col-moved.a.col,0);assert.equal(moved.b.row-moved.a.row,1);
  assert.deepEqual(moved.c,positions.c);
  assert.equal(new Set(Object.values(moved).map(p=>`${p.col},${p.row}`)).size,3);
  assert.deepEqual(positions.a,{col:0,row:0});
});
test('a full grid leaves selected groups intact when no destination is free',()=>{
  const cells=[{col:0,row:0},{col:1,row:0},{col:0,row:1},{col:1,row:1}];
  const positions={a:cells[0],b:cells[2],c:cells[1],d:cells[3]};
  assert.deepEqual(plain(layout.translate(positions,new Set(['a','b']),1,0,cells)),positions);
});
test('group movement clamps to the grid even for distant offscreen drops',()=>{
  const cells=layout.cells(700,600,8).cells;
  const moved=layout.translate({a:{col:0,row:0},b:{col:1,row:0}},new Set(['a','b']),100,-100,cells);
  const valid=new Set(cells.map(p=>`${p.col},${p.row}`));
  for(const p of Object.values(moved))assert.ok(valid.has(`${p.col},${p.row}`));
  assert.equal(moved.b.col-moved.a.col,1);
});
test('compact phone grid has room for all ten desktop items',()=>{
  const g=layout.cells(320,244,10);assert.ok(g.cells.length>=10);
  for(const p of g.cells){assert.ok(g.left+p.col*g.x+g.w<=320);assert.ok(g.top+p.row*g.y+g.h<=244);}
});
test('reference desktop grid uses exact screenshot spacing and fits both icon groups',()=>{
  const g=layout.cells(1897,518,10);
  assert.deepEqual({left:g.left,top:g.top,x:g.x,y:g.y,w:g.w,h:g.h},{left:20,top:48,x:140,y:156,w:100,h:108});
  assert.equal(g.cols,13);
  assert.equal(g.left+10*g.x,1420);
  assert.equal(g.left+12*g.x,1700);
});
test('music discovery pairs covers, decodes display names, and sees new files',async t=>{
  const directory=await mkdtemp(path.join(tmpdir(),'portfolio-music-test-'));t.after(()=>rm(directory,{recursive:true,force:true}));
  await writeFile(path.join(directory,'Amber_Bay-First_Light.mp3'),'test');
  await writeFile(path.join(directory,'Amber_Bay-First_Light.PNG'),'test');
  await writeFile(path.join(directory,'Copper_Moth-Quiet_Room.mp3'),'test');
  await writeFile(path.join(directory,'Copper_Moth-Quiet_Room.jpg'),'test');
  await writeFile(path.join(directory,'unused.png'),'test');
  await mkdir(path.join(directory,'not-a-track.mp3'));
  let tracks=await scanMusic(directory);assert.equal(tracks.length,2);assert.equal(tracks[0].artist,'Amber Bay');assert.equal(tracks[0].title,'First Light');assert.equal(tracks[0].cover,'./music/songs/Amber_Bay-First_Light.PNG');
  assert.equal(tracks[1].cover,'./music/songs/Copper_Moth-Quiet_Room.jpg');
  await writeFile(path.join(directory,'Boreal-Song_with-extra-hyphens.MP3'),'test');
  tracks=await scanMusic(directory);assert.equal(tracks.length,3);assert.equal(tracks[1].title,'Song with-extra-hyphens');assert.equal(tracks[1].cover,null);
});
test('preview discovers tracks dynamically and streams correct audio ranges',async t=>{
  const root=await mkdtemp(path.join(tmpdir(),'portfolio-server-test-'));
  await mkdir(path.join(root,'music','songs'),{recursive:true});await writeFile(path.join(root,'music','songs','Artist-Song.mp3'),Buffer.from([0,1,2,3,4,5,6,7,8,9]));
  const server=createPortfolioServer(root);await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(async()=>{await new Promise(resolve=>server.close(resolve));await rm(root,{recursive:true,force:true});});
  const origin=`http://127.0.0.1:${server.address().port}`;
  const playlist=await (await fetch(origin+'/music/playlist.json')).json();assert.equal(playlist.length,1);
  const range=await fetch(origin+'/music/songs/Artist-Song.mp3',{headers:{Range:'bytes=2-5'}});
  assert.equal(range.status,206);assert.equal(range.headers.get('content-type'),'audio/mpeg');assert.equal(range.headers.get('content-range'),'bytes 2-5/10');assert.deepEqual([...new Uint8Array(await range.arrayBuffer())],[2,3,4,5]);
  const suffix=await fetch(origin+'/music/songs/Artist-Song.mp3',{headers:{Range:'bytes=-2'}});assert.deepEqual([...new Uint8Array(await suffix.arrayBuffer())],[8,9]);
  assert.equal((await fetch(origin+'/music/songs/Artist-Song.mp3',{headers:{Range:'bytes=100-'}})).status,416);
  const head=await fetch(origin+'/music/songs/Artist-Song.mp3',{method:'HEAD'});assert.equal(head.headers.get('content-length'),'10');assert.equal((await head.text()).length,0);
  await writeFile(path.join(root,'music','songs','Another-Track.mp3'),'test');assert.equal((await (await fetch(origin+'/music/playlist.json')).json()).length,2);
});
