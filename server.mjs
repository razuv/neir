import http from 'node:http';
import {stat} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import path from 'node:path';
import {makePages} from './scripts/site-pages.mjs';
const root=process.cwd();
const pages=await makePages(root);
const documents=new Set(['/admin','/privacy','/legal/consent']);
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.ttf':'font/ttf','.mp4':'video/mp4','.mov':'video/quicktime','.json':'application/json'};
const server=http.createServer(async(req,res)=>{try{const url=new URL(req.url,'http://localhost');
const requested=decodeURIComponent(url.pathname);
const clean=requested.replace(/(?:\/index\.html|\/)$/,'');
const dynamic=pages.get(clean.slice(1));
if((dynamic||documents.has(clean)) && requested===clean){
 res.writeHead(308,{Location:clean+'/'+url.search}).end();
 return;
}
if(dynamic){
 res.writeHead(200,{'Content-Type':mime['.html']}).end(req.method==='HEAD'?undefined:dynamic);
 return;
}
const pathname=documents.has(clean)?clean+'/index.html':requested;
if(!['/','/index.html','/styles.css','/app.js','/config.js','/interactions.js','/runtime-config.js','/content-defaults.js','/bootstrap.js','/visual-editor.js','/page-links.js','/case-previews.js','/privacy/index.html','/legal/consent/index.html','/admin','/admin/','/admin/index.html','/admin/admin.js','/admin/admin.css'].includes(pathname)&&!pathname.startsWith('/public/')){res.writeHead(404).end('Not found');return;}if(pathname==='/admin'){res.writeHead(302,{Location:'/admin/'}).end();return;}const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname==='/admin/'?'/admin/index.html':pathname));if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}const info=await stat(file);if(!info.isFile())throw Error();const headers={'Content-Type':mime[path.extname(file)]||'application/octet-stream','Accept-Ranges':'bytes'};const range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);let start=0,end=info.size-1;if(range){start=Number(range[1]);end=range[2]?Math.min(Number(range[2]),end):end;if(start>end){res.writeHead(416,{'Content-Range':`bytes */${info.size}`}).end();return;}headers['Content-Range']=`bytes ${start}-${end}/${info.size}`;}headers['Content-Length']=end-start+1;res.writeHead(range?206:200,headers);if(req.method==='HEAD')res.end();else createReadStream(file,{start,end}).on('error',()=>res.destroy()).pipe(res);}catch{res.writeHead(404).end('Not found');}});
server.on('error',err=>{console.error(`Unable to start local server: ${err.message}`);process.exit(1);});
server.listen(Number(process.env.PORT)||5173,'127.0.0.1',()=>console.log('NEIR MEDIA → http://localhost:5173'));
