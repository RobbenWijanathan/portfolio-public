'use strict';
(() => {
  const { $,data,desktop,icons,files,wallpaper }=window.DESKTOP_INTERNAL;
  const $$=(selector,root=document)=>[...root.querySelectorAll(selector)];
  const escape=text=>String(text??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clamp=(value,min,max)=>Math.max(min,Math.min(value,Math.max(min,max)));
  const safeURL=value=>{try{const url=new URL(value,location.href);return ['http:','https:','mailto:'].includes(url.protocol)?url.href:null;}catch{return null;}};
  const store={get(key,fallback){try{return JSON.parse(localStorage.getItem('portfolio.desktop.'+key))??fallback;}catch{return fallback;}},set(key,value){try{localStorage.setItem('portfolio.desktop.'+key,JSON.stringify(value));}catch{/* Storage is optional. */}}};
  const windows=new Map();
  let topZ=10,focused=null,drag=null;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const prefs=store.get('appearance',{});
  const themeAPI=window.DESKTOP_THEME,themeOptions=$('#theme-options');
  themeOptions.innerHTML=themeAPI.palettes.map(palette=>`<label class="theme-option" data-palette="${palette.id}" title="${escape(palette.description)}"><input class="sr-only" type="radio" name="desktop-palette" value="${palette.id}" aria-label="${escape(palette.name+' — '+palette.description)}"><span class="theme-name">${escape(palette.name)}<svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m2 6 3 3 5-6"/></svg></span><span class="theme-swatches" aria-hidden="true"></span></label>`).join('');
  let theme=themeAPI.preferred(),manualTheme=false;
  let motion=typeof prefs.motion==='boolean'?prefs.motion:!reduced.matches;
  let grid=!!prefs.grid;
  let background=[...$('#background-type').options].some(option=>option.value===prefs.background)?prefs.background:'torus';
  const savePrefs=()=>store.set('appearance',{motion,grid,background});
  function refreshPalette(){
    const selected=themeAPI.selected().id;
    $$('.theme-option',themeOptions).forEach(option=>{
      const active=option.dataset.palette===selected;
      option.classList.toggle('selected',active);$('input',option).checked=active;
      $('.theme-swatches',option).innerHTML=themeAPI.preview(option.dataset.palette,theme).map(color=>`<i style="background-color:${color}"></i>`).join('');
    });
    $('#bad-trip-controls').hidden=selected!=='bad-trip';
    wallpaper.refresh();
  }
  function setTheme(value){
    theme=value==='phosphor'?'phosphor':'paper';
    themeAPI.setMode(theme);
    const toggle=$('#theme-toggle');
    toggle.innerHTML=theme==='paper'?icons.moon:icons.sun;
    toggle.title=`Switch to ${theme==='paper'?'dark':'light'} appearance`;
    toggle.setAttribute('aria-label',toggle.title);
    refreshPalette();savePrefs();
  }
  themeOptions.addEventListener('change',event=>{if(event.target.name==='desktop-palette'){themeAPI.select(event.target.value);refreshPalette();}});
  $('#theme-shuffle').addEventListener('click',()=>{themeAPI.shuffle();refreshPalette();$('#announcement').textContent='Bad Trip colors reshuffled.';});
  setTheme(theme);wallpaper.setMotion(motion);$('#motion-toggle').checked=motion;$('#grid-toggle').checked=grid;desktop.classList.toggle('show-grid',grid);
  wallpaper.setType(background);$('#background-type').value=background;
  $('#background-type').addEventListener('change',event=>{background=event.target.value;wallpaper.setType(background);savePrefs();});
  $('#player-toggle').addEventListener('change',event=>window.MusicPlayer.setVisible(event.target.checked));
  $('#theme-toggle').addEventListener('click',()=>{manualTheme=true;setTheme(theme==='paper'?'phosphor':'paper');});
  setInterval(()=>{if(!manualTheme){const preferred=themeAPI.preferred();if(preferred!==theme)setTheme(preferred);}},1000);
  $('#motion-toggle').addEventListener('change',event=>{motion=event.target.checked;wallpaper.setMotion(motion);savePrefs();});
  $('#grid-toggle').addEventListener('change',event=>{grid=event.target.checked;desktop.classList.toggle('show-grid',grid);savePrefs();});
  reduced.addEventListener('change',event=>{if(event.matches){motion=false;wallpaper.setMotion(false);$('#motion-toggle').checked=false;savePrefs();}});
  function appearance(open){$('#appearance').hidden=!open;$('#settings-toggle').setAttribute('aria-expanded',String(open));if(open)$('#settings-close').focus();}
  $('#settings-toggle').addEventListener('click',()=>appearance($('#appearance').hidden));
  $('#settings-close').addEventListener('click',()=>{appearance(false);$('#settings-toggle').focus();});
  document.addEventListener('pointerdown',event=>{if(!event.target.closest('#appearance,#settings-toggle'))appearance(false);});

  const selection=window.createDesktopSelection({desktop,files,store,openFile});
  const terminal=window.createPortfolioTerminal({data,files,createWindow,openFile,openProject,safeURL});
  function resetDesktop(){
    if(drag){const active=drag;drag=null;if(active.element.hasPointerCapture(active.id))active.element.releasePointerCapture(active.id);}
    windows.forEach(win=>win.element.remove());
    windows.clear();focused=null;topZ=10;syncTaskbar();selection.reset();terminal.reset();window.getSelection()?.removeAllRanges();
    appearance(false);grid=false;motion=!reduced.matches;background='torus';
    $('#grid-toggle').checked=false;desktop.classList.remove('show-grid');
    $('#background-type').value=background;wallpaper.setType(background);
    $('#motion-toggle').checked=motion;wallpaper.setMotion(motion);manualTheme=false;themeAPI.reset();setTheme(themeAPI.preferred());window.MusicPlayer.reset();openFile('about');
    history.replaceState(null,'',location.pathname+location.search);
    $('#home-reset').focus({preventScroll:true});$('#announcement').textContent='Desktop reset to its initial state.';
  }
  $('#home-reset').addEventListener('click',resetDesktop);
  document.addEventListener('pointermove',event=>{if(drag&&drag.id===event.pointerId)drag.onMove(event);});
  function endDrag(event){if(!drag||drag.id!==event.pointerId)return;const current=drag;drag=null;if(current.element.hasPointerCapture(event.pointerId))current.element.releasePointerCapture(event.pointerId);}
  document.addEventListener('pointerup',endDrag);
  document.addEventListener('pointercancel',endDrag);
  document.addEventListener('lostpointercapture',endDrag);

  function syncTaskbar(){
    const taskbar=$('#taskbar');taskbar.replaceChildren();
    windows.forEach(win=>{
      const button=document.createElement('button');button.className=`task-button${win.id===focused&&!win.minimized?' active':''}${win.minimized?' minimized':''}`;
      button.innerHTML=`${icons[win.category]||(win.folder?icons.folder:icons.file)}<span>${escape(win.title)}</span>`;
      button.setAttribute('aria-label',`${win.minimized?'Restore':'Show'} ${win.title}`);
      button.addEventListener('click',()=>{win.minimized=false;win.element.hidden=false;focusWindow(win.id);(win.element.querySelector('.terminal-input')||win.element).focus({preventScroll:true});});taskbar.append(button);
    });
  }
  function focusWindow(id){
    const win=windows.get(id);if(!win)return;
    focused=id;win.element.style.zIndex=++topZ;
    // Normalize the stack before it could overtake desktop controls.
    if(topZ>9000){[...windows.values()].sort((a,b)=>Number(a.element.style.zIndex)-Number(b.element.style.zIndex)).forEach((w,i)=>w.element.style.zIndex=i+10);topZ=windows.size+10;}
    windows.forEach(w=>w.element.classList.toggle('focused',w.id===id));syncTaskbar();
  }
  function chooseNext(){const next=[...windows.values()].filter(win=>!win.minimized).sort((a,b)=>Number(b.element.style.zIndex)-Number(a.element.style.zIndex))[0];focused=null;if(next)focusWindow(next.id);else syncTaskbar();}
  function closeWindow(id){
    const win=windows.get(id);if(!win)return;win.element.remove();windows.delete(id);chooseNext();
    if(location.hash==='#project/'+encodeURIComponent(id))history.replaceState(null,'',location.pathname+location.search);
    const target=windows.get(focused)?.element||$(`[data-file="${win.source||id}"]`);target?.focus({preventScroll:true});
    $('#announcement').textContent=`${win.title} closed.`;
  }
  function minimizeWindow(id){const win=windows.get(id);win.minimized=true;win.element.hidden=true;chooseNext();$(`[aria-label="Restore ${CSS.escape(win.title)}"]`)?.focus({preventScroll:true});}
  function fitWindow(win){
    const small=desktop.clientWidth<700,pad=small?8:14;
    const maxWidth=desktop.clientWidth-pad*2,maxHeight=desktop.clientHeight-pad*2;
    if(win.maximized){Object.assign(win.element.style,{left:`${pad}px`,top:`${pad}px`,width:`${maxWidth}px`,height:`${maxHeight}px`});return;}
    const w=Math.min(win.width,maxWidth),h=Math.min(win.height,maxHeight);
    win.x=clamp(win.x,pad,desktop.clientWidth-w-pad);win.y=clamp(win.y,pad,desktop.clientHeight-h-pad);
    Object.assign(win.element.style,{left:`${win.x}px`,top:`${win.y}px`,width:`${w}px`,height:`${h}px`});
  }
  function maximizeWindow(id){const win=windows.get(id);win.maximized=!win.maximized;fitWindow(win);const button=$('[data-action=maximize]',win.element);button.setAttribute('aria-label',`${win.maximized?'Restore':'Maximize'} ${win.title}`);button.title=win.maximized?'Restore':'Maximize';}
  function createWindow({id,title,content,footer='',folder=false,width=590,height=414,source,category}){
    if(windows.has(id)){const win=windows.get(id);win.minimized=false;win.element.hidden=false;focusWindow(id);win.element.focus({preventScroll:true});return win;}
    const element=document.createElement('section');element.className='window';element.tabIndex=-1;element.dataset.window=id;element.setAttribute('role','dialog');element.setAttribute('aria-labelledby',`title-${id}`);
    element.innerHTML=`<header class="window-titlebar">${icons[category]||(folder?icons.folder:icons.file)}<h2 class="window-title" id="title-${id}">${escape(title)}</h2><span class="window-type">${category==='cmd'?'UTILITY':folder?'FOLDER':category?'PROJECT':'DOCUMENT'}</span><div class="window-controls"><button data-action="minimize" aria-label="Minimize ${escape(title)}" title="Minimize">${icons.minimize}</button><button data-action="maximize" aria-label="Maximize ${escape(title)}" title="Maximize">${icons.maximize}</button><button data-action="close" aria-label="Close ${escape(title)}" title="Close">${icons.close}</button></div></header><div class="window-content">${content}</div>${footer?`<footer class="window-footer">${footer}</footer>`:''}`;
    const offset=(windows.size%5)*27;
    const win={id,title,element,folder,category,width,height,source,x:Math.max(260,(desktop.clientWidth-width)/2)+offset,y:Math.max(40,(desktop.clientHeight-height)/2)-35+offset,minimized:false,maximized:false};
    windows.set(id,win);$('#windows').append(element);fitWindow(win);focusWindow(id);element.focus({preventScroll:true});
    element.addEventListener('pointerdown',()=>{if(focused!==id)focusWindow(id);});
    element.addEventListener('focusin',()=>{if(focused!==id)focusWindow(id);});
    $$('[data-action]',element).forEach(button=>button.addEventListener('click',()=>({close:closeWindow,minimize:minimizeWindow,maximize:maximizeWindow}[button.dataset.action](id))));
    const bar=$('.window-titlebar',element);
    bar.addEventListener('dblclick',event=>{if(!event.target.closest('button'))maximizeWindow(id);});
    bar.addEventListener('pointerdown',event=>{
      if(event.button!==0||event.target.closest('button')||win.maximized)return;
      const origin={x:event.clientX,y:event.clientY,left:win.x,top:win.y};bar.setPointerCapture(event.pointerId);
      drag={element:bar,id:event.pointerId,onMove(event){win.x=clamp(origin.left+event.clientX-origin.x,0,desktop.clientWidth-element.offsetWidth);win.y=clamp(origin.top+event.clientY-origin.y,0,desktop.clientHeight-element.offsetHeight);element.style.left=`${win.x}px`;element.style.top=`${win.y}px`;}};
    });
    return win;
  }
  function openFolder(folder){
    const path=`<div class="folder-path"><span>home</span><span>/</span><span>${escape(data.name)}</span><span>/</span><span>${escape(folder.label)}</span></div>`;
    const projects=folder.projects.map(project=>{
      const url=folder.externalOnly&&project.link&&safeURL(project.link);
      if(folder.externalOnly&&!url)return '';
      return `<a class="project-link ${folder.externalOnly?'music-link':''}" href="${escape(url||'#project/'+encodeURIComponent(project.id))}" ${folder.externalOnly?'target="_blank" rel="noopener noreferrer"':`data-project="${escape(project.id)}"`}>${icons[folder.id]||icons.other}<span class="project-name">${escape(project.title)}</span><span class="file-type">${folder.externalOnly?'MUSIC <span aria-hidden="true">↗</span>':escape(project.kind)}</span></a>`;
    }).join('');
    const count=folder.externalOnly?folder.projects.filter(project=>project.link&&safeURL(project.link)).length:folder.projects.length;
    const win=createWindow({id:folder.id,title:folder.label,folder:true,category:folder.id,content:`${path}<div class="file-list"><div class="file-list-heading"><span>NAME</span><span>KIND</span></div>${projects}</div>`,footer:`<span>${count} items</span>`,height:folder.id==='data'?500:405,width:650});
    $$('[data-project]',win.element).forEach(link=>{if(link.dataset.bound)return;link.dataset.bound='true';link.addEventListener('click',event=>{if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;event.preventDefault();history.replaceState(null,'','#project/'+encodeURIComponent(link.dataset.project));openProject(link.dataset.project);});});
  }
  function openProject(id){
    let project,folder;for(const candidate of data.folders){const found=candidate.projects.find(p=>p.id===id);if(found){project=found;folder=candidate;break;}}
    if(!project||folder.externalOnly)return;
    if(windows.has(id)){const win=windows.get(id);win.element.hidden=false;win.minimized=false;focusWindow(id);return;}
    const url=project.url&&safeURL(project.url);
    const certificate=project.certificate&&safeURL(project.certificate);
    const report=project.report&&safeURL(project.report);
    const reportLink=report?`<a class="project-destination report-link" href="${escape(report)}" target="_blank" rel="noopener noreferrer">${icons.file}<span>View Report</span><span aria-hidden="true">↗</span></a>`:'';
    const certificateLink=certificate?`<a class="project-destination${url?' report-link':''}" href="${escape(certificate)}" target="_blank" rel="noopener noreferrer">${icons.file}<span>View Certificate</span><span aria-hidden="true">↗</span></a>`:'';
    createWindow({id,title:project.title,source:folder.id,category:folder.id,height:report||certificate&&url?540:475,width:610,content:`<article class="project-detail"><h3>${escape(project.title)}</h3>${project.subtitle?`<p class="project-subtitle">${escape(project.subtitle)}</p>`:''}<p class="project-kind">${escape(project.kind)}</p><p class="project-description">${escape(project.description)}</p>${window.projectIllustration(project.illustration)}${url?`<a class="project-destination" href="${escape(url)}" target="_blank" rel="noopener noreferrer">${icons[folder.id]}<span>Open project</span><span aria-hidden="true">↗</span></a>`:''}${reportLink}${certificateLink}</article>`});
  }
  function openFile(id){
    if(id==='cmd'){terminal.open();return;}
    const folder=data.folders.find(folder=>folder.id===id);if(folder){openFolder(folder);return;}
    if(id==='other-links'){
      const links=(data.otherLinks||[]).filter(item=>safeURL(item.link)).map(item=>`<a class="other-link" href="${escape(safeURL(item.link))}" target="_blank" rel="noopener noreferrer"><span>${escape(item.title)}</span><span class="other-link-url">${escape(item.link)} ↗</span></a>`).join('');
      createWindow({id,title:'other-links.txt',width:500,height:320,content:`<div class="editor-toolbar"><span>links</span><span>read only</span></div><div class="other-links">${links}</div>`,footer:'<span>UTF-8</span>'});
    } else if(id==='about'){
      const numbers=data.about.split('\n').map((_,index)=>String(index+1).padStart(2,'0')).join('\n');
      createWindow({id,title:'about.txt',width:610,height:475,content:`<div class="editor-toolbar"><span>plain text</span><span>read only</span></div><div class="editor-text"><div class="line-numbers" aria-hidden="true">${numbers}</div><pre>${escape(data.about)}</pre></div>`,footer:`<span>UTF-8</span><span>${data.about.length} characters</span>`});
    } else if(id==='resume'){
      const r=data.resume;
      const pdf=safeURL(r.file);
      const contacts=[{label:r.email,url:'mailto:'+r.email},...r.contacts].map(contact=>`<a href="${escape(safeURL(contact.url)||'#')}" ${contact.url.startsWith('mailto:')?'':'target="_blank" rel="noopener noreferrer"'}>${escape(contact.label)}</a>`).join('');
      const bullets=items=>`<ul>${items.map(item=>`<li>${escape(item)}</li>`).join('')}</ul>`;
      const education=r.education.map(school=>`<div class="resume-entry"><div class="resume-entry-heading"><strong>${escape(school.institution)}</strong><span>${escape(school.dates)}</span></div><p>${escape(school.degree)}</p><p class="resume-meta">${escape(school.detail)}</p>${school.url?`<a href="${escape(safeURL(school.url))}" target="_blank" rel="noopener noreferrer">Diploma ↗</a>`:''}</div>`).join('');
      const skills=r.skills.map(skill=>`<div class="resume-skill"><dt>${escape(skill.label)}</dt><dd>${escape(skill.text)}</dd></div>`).join('');
      const experience=r.experience.map(job=>`<div class="resume-entry"><div class="resume-entry-heading"><strong>${escape(job.role)}</strong><span>${escape(job.dates)}</span></div><p class="resume-meta">${escape(job.organization)} · ${escape(job.location)}</p>${bullets(job.bullets)}</div>`).join('');
      const projects=r.projects.map(project=>`<div class="resume-entry"><div class="resume-entry-heading"><a href="${escape(safeURL(project.url)||'#')}" target="_blank" rel="noopener noreferrer">${escape(project.title)} ↗</a><span>${escape(project.dates)}</span></div><p class="resume-meta">${escape(project.subtitle)}</p>${bullets(project.bullets)}</div>`).join('');
      const achievements=r.achievements.map(item=>`<li><strong>${escape(item.title)}</strong><p class="resume-meta">${escape(item.issuer)} · ${escape(item.dates)} · <a href="${escape(safeURL(item.url))}" target="_blank" rel="noopener noreferrer">${escape(item.linkLabel)} ↗</a></p></li>`).join('');
      const actions=pdf?`<nav class="resume-actions" aria-label="Resume PDF actions"><a href="${escape(pdf)}" target="_blank" rel="noopener noreferrer">View PDF ↗</a><a href="${escape(pdf)}" download="${escape(r.filename)}">Download PDF ↓</a></nav>`:'';
      createWindow({id,title:r.filename,width:650,height:630,content:`<article class="resume-document"><header><h3>${escape(r.name)}</h3><p>${escape(r.location)}</p><p>${escape(r.summary)}</p><nav class="resume-contacts" aria-label="Resume contact links">${contacts}</nav>${actions}</header><section><h4>Education</h4>${education}</section><section><h4>Technical skills</h4><dl>${skills}</dl></section><section><h4>Experience</h4>${experience}</section><section><h4>Certifications & achievements</h4><ul>${achievements}</ul></section><section><h4>Selected projects</h4>${projects}</section></article>`,footer:`<span>${escape(r.filename)}</span>`});
    }
  }
  document.addEventListener('keydown',event=>{
    if(event.altKey&&!event.ctrlKey&&!event.metaKey&&event.key.toLowerCase()==='t'){
      event.preventDefault();openFile('cmd');return;
    }
    if(event.key==='Escape'){if(!$('#appearance').hidden){appearance(false);$('#settings-toggle').focus();}else if(focused)closeWindow(focused);}
    if(event.altKey&&event.key==='F4'&&focused){event.preventDefault();closeWindow(focused);}
  });
  new ResizeObserver(()=>{selection.reflow();windows.forEach(fitWindow);}).observe(desktop);
  function openHashProject(){if(location.hash.startsWith('#project/')){try{openProject(decodeURIComponent(location.hash.slice(9)));}catch{/* Ignore invalid deep links. */}}}
  window.addEventListener('hashchange',openHashProject);
  // The editor is the first window on the desktop; deep links open their project over it.
  window.addEventListener('DOMContentLoaded',()=>{openFile('about');openHashProject();});
})();
