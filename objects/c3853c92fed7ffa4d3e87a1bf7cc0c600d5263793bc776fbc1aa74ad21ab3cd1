const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const base = path.join(__dirname,'release','candidate');
const origin = 'http://127.0.0.1:9019';
const routes = /^\/api\/v1\/(?:auth\/(?:login|logout)|me\/rnd-workspace\/(?:open|[a-f\d-]{36}(?:\/revisions)?))$/i;
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.woff':'font/woff','.woff2':'font/woff2','.png':'image/png','.jpeg':'image/jpeg','.jpg':'image/jpeg','.glb':'model/gltf-binary','.svg':'image/svg+xml'};
http.createServer((req,res)=>{
  if(req.headers.host!=='127.0.0.1:9019')return res.writeHead(403).end();
  let url;
  try { url = new URL(req.url,origin); } catch { return res.writeHead(400).end(); }
  if(routes.test(url.pathname) && !url.search){
    if(!['POST','GET'].includes(req.method)||req.headers.origin && req.headers.origin!==origin||req.headers['sec-fetch-site']==='cross-site')return res.writeHead(403).end();
    const headers={accept:'application/json'};
    for(const n of ['authorization','content-type','content-length'])if(req.headers[n])headers[n]=req.headers[n];
    const upstream=http.request({hostname:'127.0.0.1',port:9032,path:url.pathname,method:req.method,headers,timeout:30000},reply=>{
      res.writeHead(reply.statusCode,{'Content-Type':'application/json','Cache-Control':'no-store'});reply.pipe(res);
    });
    upstream.on('timeout',()=>upstream.destroy());
    upstream.on('error',()=>{if(!res.headersSent)res.writeHead(503,{'Content-Type':'application/json'});res.end('{"message":"Layanan progres lokal belum tersedia."}');});
    req.pipe(upstream);return;
  }
  let file;
  try{file=path.resolve(base,'.'+(['/','/lobby','/scene/lobby','/lobby/factory','/learning-gallery','/scene/rnd-machine-explorer'].includes(url.pathname)?'/index.html':decodeURIComponent(url.pathname)));}catch{return res.writeHead(400).end();}
  if(!['GET','HEAD'].includes(req.method)||!file.startsWith(base+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end();
  res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-cache'});
  if(req.method==='HEAD')res.end();else fs.createReadStream(file).pipe(res);
}).listen(9019,'127.0.0.1');
