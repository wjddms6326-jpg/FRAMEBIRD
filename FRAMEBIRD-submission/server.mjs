import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url));
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.md':'text/plain; charset=utf-8'};
http.createServer(async(req,res)=>{
  try {
    const p = path.resolve(root, '.' + decodeURIComponent(new URL(req.url,'http://localhost').pathname));
    if(p !== root && !p.startsWith(root + path.sep)){res.writeHead(403).end();return;}
    const file = p === root ? path.join(root,'index.html') : p;
    const body = await fs.readFile(file);
    res.writeHead(200,{'Content-Type':types[path.extname(file)] || 'application/octet-stream'});res.end(body);
  } catch {res.writeHead(404).end('Not found');}
}).listen(4173,'127.0.0.1',()=>console.log('Framebird: http://localhost:4173'));
