import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
const root=resolve('web/public');
const server=createServer(async(req,res)=>{
 try {
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const p=resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
  if(p!==root&&!p.startsWith(root+sep)){res.writeHead(403);res.end();return;}
  const body=await readFile(p);
  res.setHeader('content-type',({'.html':'text/html','.js':'text/javascript','.css':'text/css'}[extname(p)]||'application/octet-stream'));
  res.end(body);
 }catch{res.writeHead(404);res.end('Not found');}
});
server.listen(8815,'127.0.0.1',()=>console.log('AevumPay static UI http://127.0.0.1:8815'));
