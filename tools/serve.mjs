// Serves only the simulator, at http://127.0.0.1:8791/ : node tools/serve.mjs
import http from 'http';import fs from 'fs';
http.createServer((q,a)=>{if(q.url.split('?')[0]!=='/'){a.writeHead(404);return a.end()}a.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store'});a.end(fs.readFileSync(new URL('../environment_simulator.html',import.meta.url)))}).listen(8791,'127.0.0.1');
