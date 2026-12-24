// Local preview with automatic music discovery and streaming byte-range support.
import { createServer } from 'node:http';
import { stat } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { pipeline } from 'node:stream';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { scanMusic } from './scripts/music-library.mjs';

const defaultRoot=path.resolve(fileURLToPath(new URL('./site/',import.meta.url)));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.pdf':'application/pdf','.png':'image/png','.jpeg':'image/jpeg','.jpg':'image/jpeg','.webp':'image/webp','.mp3':'audio/mpeg','.woff2':'font/woff2'};
export function createPortfolioServer(root=defaultRoot){
  return createServer(async (request,response)=>{
    if(!['GET','HEAD'].includes(request.method)){response.writeHead(405,{Allow:'GET, HEAD'});response.end();return;}
    try{
      const pathname=decodeURIComponent(new URL(request.url,'http://localhost').pathname);
      if(pathname==='/music/playlist.json'){
        const body=JSON.stringify(await scanMusic(path.join(root,'music','songs')));
        response.writeHead(200,{'Content-Type':types['.json'],'Cache-Control':'no-store'});response.end(request.method==='HEAD'?undefined:body);return;
      }
      const filename=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
      if(!filename.startsWith(root+path.sep)){response.writeHead(403);response.end();return;}
      const info=await stat(filename);if(!info.isFile()){response.writeHead(404);response.end();return;}
      const headers={'Content-Type':types[path.extname(filename).toLowerCase()]||'application/octet-stream','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Accept-Ranges':'bytes'};
      let start=0,end=info.size-1,status=200;
      if(request.headers.range){
        const range=/^bytes=(\d*)-(\d*)$/.exec(request.headers.range);
        if(!range||!range[1]&&!range[2]){response.writeHead(416,{'Content-Range':`bytes */${info.size}`});response.end();return;}
        if(range[1]){start=Number(range[1]);if(range[2])end=Math.min(Number(range[2]),end);}
        else start=Math.max(0,info.size-Number(range[2]));
        if(start>end||start>=info.size||!Number.isSafeInteger(start)||!Number.isSafeInteger(end)){response.writeHead(416,{'Content-Range':`bytes */${info.size}`});response.end();return;}
        status=206;headers['Content-Range']=`bytes ${start}-${end}/${info.size}`;
      }
      headers['Content-Length']=Math.max(0,end-start+1);response.writeHead(status,headers);
      if(request.method==='HEAD'||!info.size){response.end();return;}
      pipeline(createReadStream(filename,{start,end}),response,()=>{});
    }catch{if(!response.headersSent)response.writeHead(404);response.end('Not found');}
  });
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const port=Number(process.argv[2]||5173),server=createPortfolioServer();
  server.on('error',error=>{console.error(error.code==='EADDRINUSE'?`Port ${port} is in use. Choose another with npm run dev -- 5174.`:error.message);process.exitCode=1;});
  server.listen(port,'127.0.0.1',()=>console.log(`Desktop preview at http://127.0.0.1:${server.address().port}`));
}
