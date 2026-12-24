'use strict';
// Grid translation is shared by pointer and keyboard movement. A group either
// moves as a whole to free cells or stays put; items never stack on one another.
window.DesktopLayout={
  cells(width,height,count){
    let compact=height<350||width<360;
    // Reference desktop: icons start at (20,48), 140px across and 156px down.
    let g=compact?{x:96,y:86,left:12,top:10,w:88,h:80}:{x:140,y:156,left:20,top:48,w:100,h:108};
    const dimensions=()=>({cols:Math.max(1,Math.floor((width-g.left-g.w)/g.x)+1),rows:Math.max(1,Math.floor((height-g.top-g.h)/g.y)+1)});
    let dimensionsNow=dimensions();
    if(dimensionsNow.cols*dimensionsNow.rows<count){g={x:80,y:74,left:8,top:8,w:72,h:70};compact=true;dimensionsNow=dimensions();}
    const cells=[];for(let row=0;row<dimensionsNow.rows;row++)for(let col=0;col<dimensionsNow.cols;col++)cells.push({col,row});
    return {...g,...dimensionsNow,compact,cells};
  },
  translate(positions,selected,dx,dy,cells){
    const group=[...selected].filter(id=>positions[id]);if(!group.length)return positions;
    const occupied=new Set(Object.entries(positions).filter(([id])=>!selected.has(id)).map(([,p])=>`${p.col},${p.row}`));
    const valid=new Set(cells.map(p=>`${p.col},${p.row}`)),anchor=positions[group[0]];
    const candidates=cells.map(p=>({x:p.col-anchor.col,y:p.row-anchor.row})).sort((a,b)=>(a.x-dx)**2+(a.y-dy)**2-((b.x-dx)**2+(b.y-dy)**2));
    const offset=candidates.find(o=>group.every(id=>{const p=positions[id],key=`${p.col+o.x},${p.row+o.y}`;return valid.has(key)&&!occupied.has(key);}));
    if(!offset)return positions;
    return Object.fromEntries(Object.entries(positions).map(([id,p])=>[id,selected.has(id)?{col:p.col+offset.x,row:p.row+offset.y}:p]));
  }
};
window.createDesktopSelection=({desktop,files,store,openFile})=>{
  const buttons=[...document.querySelectorAll('.desktop-icon')],selected=new Set();
  let positions=store.get('positions',{}),customized=store.get('positionsCustomized',false),grid,gesture=null;
  const box=document.createElement('div');box.className='selection-box';box.hidden=true;desktop.append(box);desktop.tabIndex=-1;
  const announce=()=>{document.querySelector('#announcement').textContent=selected.size?`${selected.size} items selected.`:'Selection cleared.';};
  function paint(){buttons.forEach(button=>{const on=selected.has(button.dataset.file);button.classList.toggle('selected',on);button.setAttribute('aria-pressed',String(on));});}
  function place(){buttons.forEach(button=>{const p=positions[button.dataset.file];button.style.left=`${grid.left+p.col*grid.x}px`;button.style.top=`${grid.top+p.row*grid.y}px`;button.style.width=`${grid.w}px`;button.style.height=`${grid.h}px`;button.classList.remove('dragging');});}
  function save(){store.set('positions',positions);store.set('positionsCustomized',customized);}
  function reflow(){
    cancel();grid=window.DesktopLayout.cells(desktop.clientWidth,desktop.clientHeight,files.length);
    desktop.classList.toggle('compact-icons',grid.compact);desktop.classList.toggle('tiny-icons',grid.w<80);
    desktop.style.setProperty('--grid-x',grid.x+'px');desktop.style.setProperty('--grid-y',grid.y+'px');desktop.style.setProperty('--grid-left',grid.left+'px');desktop.style.setProperty('--grid-top',grid.top+'px');
    const defaults={},folderFiles=files.filter(file=>file.kind==='folder'),documentFiles=files.filter(file=>file.kind==='document');
    const folderColumns=Math.min(3,grid.cols);
    // Reserve a cell for the terminal while laying out the folders.
    const cmdCell={col:Math.min(2,grid.cols-1),row:1};
    let folderSlot=0;
    folderFiles.forEach(file=>{
      let cell;
      do{cell={col:folderSlot%folderColumns,row:Math.floor(folderSlot/folderColumns)};folderSlot++;}
      while(cell.col===cmdCell.col&&cell.row===cmdCell.row);
      defaults[file.id]=cell;
    });
    defaults.cmd=cmdCell;
    const documentOrder=['other-links','about','resume'];
    const orderedDocuments=documentOrder.map(id=>documentFiles.find(file=>file.id===id)).filter(Boolean);
    const documentStartRow=grid.cols>=6?0:Math.min(grid.rows-1,Math.ceil((folderFiles.length+1)/folderColumns));
    orderedDocuments.forEach((file,index)=>{defaults[file.id]={col:grid.cols>=6?grid.cols-orderedDocuments.length+index:Math.max(0,grid.cols-orderedDocuments.length)+index,row:documentStartRow};});
    const used=new Set(),next={};
    files.forEach(file=>{const wanted=(customized&&positions[file.id])||defaults[file.id]||{col:0,row:0};const available=grid.cells.filter(p=>!used.has(`${p.col},${p.row}`));available.sort((a,b)=>(a.col-wanted.col)**2+(a.row-wanted.row)**2-((b.col-wanted.col)**2+(b.row-wanted.row)**2));const p=available[0]||{col:0,row:0};next[file.id]=p;used.add(`${p.col},${p.row}`);});
    positions=next;place();save();
  }
  function cancel(){if(!gesture)return;const old=gesture;gesture=null;box.hidden=true;if(old.element.hasPointerCapture(old.id))old.element.releasePointerCapture(old.id);if(grid)place();}
  function clear(){selected.clear();paint();}
  function moveGroup(dx,dy){positions=window.DesktopLayout.translate(positions,selected,dx,dy,grid.cells);customized=true;place();save();}
  buttons.forEach(button=>{
    let suppressClick=false;
    button.addEventListener('pointerdown',event=>{
      if(event.button!==0||gesture)return;
      const id=button.dataset.file,additive=event.ctrlKey||event.metaKey||event.shiftKey;
      suppressClick=additive;
      if(additive){selected.has(id)?selected.delete(id):selected.add(id);}else if(!selected.has(id)){selected.clear();selected.add(id);}
      paint();announce();
      if(!selected.has(id))return;
      const originals=buttons.filter(b=>selected.has(b.dataset.file)).map(b=>({button:b,left:parseFloat(b.style.left),top:parseFloat(b.style.top)}));
      const minX=Math.min(...originals.map(p=>p.left)),minY=Math.min(...originals.map(p=>p.top));
      const maxX=Math.max(...originals.map(p=>p.left+grid.w)),maxY=Math.max(...originals.map(p=>p.top+grid.h));
      button.setPointerCapture(event.pointerId);
      gesture={id:event.pointerId,element:button,kind:'icons',startX:event.clientX,startY:event.clientY,dx:0,dy:0,moved:false,
        move(e){const dx=e.clientX-this.startX,dy=e.clientY-this.startY;if(Math.hypot(dx,dy)>6)this.moved=true;if(!this.moved)return;suppressClick=true;this.dx=Math.max(-minX,Math.min(dx,desktop.clientWidth-maxX));this.dy=Math.max(-minY,Math.min(dy,desktop.clientHeight-maxY));originals.forEach(p=>{p.button.classList.add('dragging');p.button.style.left=p.left+this.dx+'px';p.button.style.top=p.top+this.dy+'px';});},
        end(cancelled){if(this.moved&&!cancelled)moveGroup(Math.round(this.dx/grid.x),Math.round(this.dy/grid.y));else place();}
      };
    });
    button.addEventListener('click',event=>{
      if(event.ctrlKey||event.metaKey||event.shiftKey){if(event.detail===0){const id=button.dataset.file;selected.has(id)?selected.delete(id):selected.add(id);paint();}return;}
      if(event.detail===0||!suppressClick){selected.clear();selected.add(button.dataset.file);paint();openFile(button.dataset.file);}suppressClick=false;
    });
    button.addEventListener('keydown',event=>{
      const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
      if((event.ctrlKey||event.metaKey)&&event.code==='Space'){event.preventDefault();const id=button.dataset.file;selected.has(id)?selected.delete(id):selected.add(id);paint();return;}
      if(!directions[event.key])return;event.preventDefault();const [dx,dy]=directions[event.key],p=positions[button.dataset.file];
      if(event.shiftKey){if(!selected.has(button.dataset.file)){selected.clear();selected.add(button.dataset.file);paint();}moveGroup(dx,dy);return;}
      const nearest=files.filter(f=>dx?(positions[f.id].col-p.col)*dx>0:(positions[f.id].row-p.row)*dy>0).sort((a,b)=>Math.hypot(positions[a.id].col-p.col,positions[a.id].row-p.row)-Math.hypot(positions[b.id].col-p.col,positions[b.id].row-p.row))[0];
      if(nearest){if(!event.ctrlKey&&!event.metaKey){selected.clear();selected.add(nearest.id);paint();}buttons.find(b=>b.dataset.file===nearest.id).focus();}
    });
  });
  desktop.addEventListener('pointerdown',event=>{
    if(event.button!==0||gesture||event.target.closest('.desktop-icon,.window,#appearance'))return;
    event.preventDefault();desktop.focus({preventScroll:true});
    const bounds=desktop.getBoundingClientRect(),x=event.clientX-bounds.left,y=event.clientY-bounds.top;
    const initial=new Set(event.ctrlKey||event.metaKey||event.shiftKey?selected:[]);
    selected.clear();initial.forEach(id=>selected.add(id));paint();desktop.setPointerCapture(event.pointerId);
    gesture={id:event.pointerId,element:desktop,kind:'box',move(e){
      const ex=Math.max(0,Math.min(desktop.clientWidth,e.clientX-bounds.left)),ey=Math.max(0,Math.min(desktop.clientHeight,e.clientY-bounds.top));
      const left=Math.min(x,ex),top=Math.min(y,ey),right=Math.max(x,ex),bottom=Math.max(y,ey);
      box.hidden=false;Object.assign(box.style,{left:left+'px',top:top+'px',width:right-left+'px',height:bottom-top+'px'});
      selected.clear();initial.forEach(id=>selected.add(id));
      buttons.forEach(b=>{const bx=parseFloat(b.style.left),by=parseFloat(b.style.top);if(bx<right&&bx+grid.w>left&&by<bottom&&by+grid.h>top)selected.add(b.dataset.file);});paint();
    },end(){box.hidden=true;announce();}};
  });
  document.addEventListener('pointermove',event=>{if(gesture?.id===event.pointerId)gesture.move(event);});
  function finish(event,cancelled){if(gesture?.id!==event.pointerId)return;const old=gesture;gesture=null;old.end?.(cancelled);if(old.element.hasPointerCapture(old.id))old.element.releasePointerCapture(old.id);}
  document.addEventListener('pointerup',e=>finish(e,false));document.addEventListener('pointercancel',e=>finish(e,true));document.addEventListener('lostpointercapture',e=>finish(e,true));
  document.addEventListener('keydown',event=>{
    if(event.target.closest('.window,#appearance,#music-player')||!desktop.contains(event.target)&&event.target!==document.body)return;
    if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='a'){event.preventDefault();files.forEach(f=>selected.add(f.id));paint();announce();}
    if(event.key==='Escape'&&(selected.size||gesture)){event.preventDefault();event.stopImmediatePropagation();cancel();clear();}
  });
  reflow();
  return {reflow,clear,reset(){cancel();positions={};customized=false;clear();reflow();}};
};
