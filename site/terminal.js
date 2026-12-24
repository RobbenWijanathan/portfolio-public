'use strict';
window.createPortfolioTerminal=({data,files,createWindow,openFile,openProject,safeURL})=>{
  const art=` +------------------+
 | >_               |
 +------------------+`;
  const name=value=>String(value).trim().toLowerCase();
  const folders=data.folders;
  const documents=files.filter(file=>file.kind==='document');
  let cwd=null,introShown=false,history=[];
  const path=()=>`/${data.name}${cwd?'/'+cwd.label:''}`;
  const folderFor=value=>folders.find(folder=>[folder.id,folder.label].some(label=>name(label)===name(value)));
  const documentFor=value=>documents.find(file=>[file.id,file.label].some(label=>name(label)===name(value)));
  const projectFor=(value,folder)=>folder.projects.find(project=>[project.id,project.title].filter(Boolean).some(label=>name(label)===name(value)));

  function resolve(argument){
    const raw=argument.trim().replace(/^(?:"([\s\S]*)"|'([\s\S]*)')$/,'$1$2');
    if(!raw)return {type:'folder',folder:cwd};
    const absolute=raw.startsWith('/')||raw.startsWith('~');
    const parts=raw.split('/').filter(Boolean);
    let folder=absolute?null:cwd;
    if(parts.length&&['~',name(data.name)].includes(name(parts[0]))){parts.shift();folder=null;}
    let result={type:'folder',folder};
    for(let index=0;index<parts.length;index++){
      const part=parts[index],last=index===parts.length-1;
      if(part==='.')continue;
      if(part==='..'){folder=null;result={type:'folder',folder};continue;}
      if(folder){
        const project=projectFor(part,folder);
        if(!project||!last)return null;
        result={type:'project',folder,project};
      }else{
        const next=folderFor(part);
        if(next){folder=next;result={type:'folder',folder};continue;}
        if(!last)return null;
        const file=documentFor(part)||files.find(item=>item.id==='cmd'&&name(item.label)===name(part));
        if(file){result={type:'file',file};continue;}
        const found=folders.flatMap(parent=>parent.projects.filter(project=>[project.id,project.title].filter(Boolean).some(label=>name(label)===name(part))).map(project=>({type:'project',folder:parent,project})));
        if(found.length!==1)return null;
        result=found[0];
      }
    }
    return result;
  }

  function open(){
    const win=createWindow({id:'cmd',title:'cmd',category:'cmd',width:660,height:500,
      content:'<div class="terminal-shell"><div class="terminal-output" role="log" aria-label="Terminal output"></div><form class="terminal-form"><label class="terminal-prompt"><span class="terminal-path"></span><span class="terminal-sign">$</span><input class="terminal-input" aria-label="Terminal command" autocomplete="off" autocapitalize="off" spellcheck="false"></label></form></div>',
      footer:'<span>portfolio filesystem</span><span>Alt + T</span>'});
    const input=win.element.querySelector('.terminal-input');
    if(win.terminalReady){input.focus({preventScroll:true});return;}
    win.terminalReady=true;
    const output=win.element.querySelector('.terminal-output');
    const prompt=win.element.querySelector('.terminal-path');
    let historyIndex=history.length;
    const scrollToLatest=()=>{output.scrollTop=output.scrollHeight;};
    const print=(value,kind='')=>{const item=document.createElement('div');item.className=`terminal-line ${kind}`;item.textContent=value;output.append(item);scrollToLatest();};
    const updatePrompt=()=>{prompt.textContent=path();};
    const list=folder=>{
      if(!folder){folders.forEach(item=>print(item.label+'/','terminal-directory'));documents.forEach(item=>print(item.label));print('cmd','terminal-directory');return;}
      folder.projects.forEach(project=>print(project.title));
      if(!folder.projects.length)print('(empty)','terminal-muted');
    };
    if(!introShown){print(art,'terminal-art');print('Type "help" to see available commands.','terminal-muted');introShown=true;}
    updatePrompt();
    win.element.querySelector('.terminal-form').addEventListener('submit',event=>{
      event.preventDefault();
      const line=input.value.trim();if(!line)return;
      print(`${path()} $ ${line}`,'terminal-command');
      history.push(line);historyIndex=history.length;input.value='';
      const match=/^(\S+)(?:\s+([\s\S]*))?$/.exec(line);
      const command=name(match[1]),argument=(match[2]||'').trim();
      if(command==='help'){
        print('help              Show commands');print('ls [directory]    List files and folders');print('cd <directory>    Change folder (.. goes up)');print('pwd               Show current path');print('clear             Clear the screen');print('open <item>       Open a folder, file, or project');
      }else if(command==='pwd')print(path());
      else if(command==='clear')output.replaceChildren();
      else if(command==='ls'){
        const target=argument?resolve(argument):{type:'folder',folder:cwd};
        if(target?.type==='folder')list(target.folder);
        else print(`Directory not found: ${argument}`,'terminal-error');
      }else if(command==='cd'){
        if(!argument){cwd=null;updatePrompt();return;}
        const target=resolve(argument);
        if(target?.type==='folder'){cwd=target.folder;updatePrompt();}
        else print(`Directory not found: ${argument}`,'terminal-error');
      }else if(command==='open'){
        if(!argument){print('Usage: open <file/folder/project>','terminal-error');return;}
        const target=resolve(argument);
        if(!target){print(`Not found: ${argument}`,'terminal-error');return;}
        if(target.type==='folder'){
          if(!target.folder){print('Already at the desktop.','terminal-muted');return;}
          openFile(target.folder.id);
          print(`Opened ${target.folder.label}.`);
        }else if(target.type==='file'){
          openFile(target.file.id);print(`Opened ${target.file.label}.`);
        }else if(target.folder.externalOnly){
          const url=target.project.link&&safeURL(target.project.link);
          if(!url){print('Link unavailable.','terminal-error');return;}
          window.open(url,'_blank','noopener,noreferrer');print(`Opened ${target.project.title}.`);
        }else{openProject(target.project.id);print(`Opened ${target.project.title}.`);}
      }else print(`Unknown command: ${match[1]}. Type "help" for commands.`,'terminal-error');
      scrollToLatest();
    });
    input.addEventListener('keydown',event=>{
      if(event.key==='ArrowUp'&&history.length){event.preventDefault();historyIndex=Math.max(0,historyIndex-1);input.value=history[historyIndex];}
      if(event.key==='ArrowDown'&&history.length){event.preventDefault();historyIndex=Math.min(history.length,historyIndex+1);input.value=history[historyIndex]||'';}
    });
    input.focus({preventScroll:true});
  }
  return {open,reset(){cwd=null;introShown=false;history=[];}};
};
