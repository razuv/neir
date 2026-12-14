import {mkdir,copyFile,cp,rm,writeFile,readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import {makePages,writePages} from './site-pages.mjs';

export function pagesConfig(apiURL,pagesURL='https://razuv.github.io/neir/') {
  let api,site;
  try {api=apiURL?new URL(apiURL):null;site=new URL(pagesURL);} catch {throw Error('Для Pages укажите NEIR_API_URL — HTTPS-адрес опубликованного API Cloudflare.');}
  if(api && (api.protocol!=='https:'||api.username||api.password||api.search||api.hash||api.pathname!=='/'||['localhost','127.0.0.1','[::1]'].includes(api.hostname)))throw Error('NEIR_API_URL должен быть публичным HTTPS origin без пути, пароля и параметров.');
  if(site.protocol!=='https:'||site.username||site.password||site.search||site.hash)throw Error('PAGES_URL должен быть HTTPS-адресом сайта.');
  if(!site.pathname.endsWith('/'))site.pathname+='/';
  return {apiURL:api?.origin||'',pagesURL:site.href,basePath:site.pathname};
}

export async function buildSite({outDir='dist',pages=false,apiURL=process.env.NEIR_API_URL,pagesURL=process.env.PAGES_URL}={}) {
  const config=pages?pagesConfig(apiURL,pagesURL):apiURL?pagesConfig(apiURL,pagesURL):null;
  await rm(outDir,{recursive:true,force:true});
  await mkdir(outDir,{recursive:true});
  for(const file of ['index.html','styles.css','app.js','config.js','interactions.js','content-defaults.js','bootstrap.js','runtime-config.js','visual-editor.js','page-links.js','case-previews.js'])await copyFile(file,path.join(outDir,file));
  await cp('public',path.join(outDir,'public'),{recursive:true,filter:source=>!config||path.dirname(source)!==path.join('public','media')||!/^video-\d+\.(mp4|mov)$/i.test(path.basename(source))});
  for(const directory of ['admin','privacy','legal'])await cp(directory,path.join(outDir,directory),{recursive:true});
  const sitePages=await makePages(process.cwd(),config?.pagesURL);
  await writePages(sitePages,outDir);
  await writeFile(path.join(outDir,'404.html'),'<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Страница не найдена</title></head><body><main><h1>Страница не найдена</h1><a href="'+(config?.pagesURL||'/')+'">На главную NEIR MEDIA</a></main></body></html>');
  await writeFile(path.join(outDir,'.nojekyll'),'');
  if(config){
    await writeFile(path.join(outDir,'runtime-config.js'),`window.NEIR_API_URL=${JSON.stringify(config.apiURL)};\nwindow.NEIR_MEDIA_BASE=${JSON.stringify(config.apiURL?config.apiURL+'/assets/':'public/pages-media/')};\nwindow.NEIR_MEDIA_URL=file=>window.NEIR_MEDIA_BASE+${config.apiURL?'file':"file.replace(/\\.mov$/i,'.mp4')"};\n`);
    let html=await readFile(path.join(outDir,'index.html'),'utf8');
    if(config.apiURL)html=html.replace('src="public/pages-media/video-4.mp4"',`src="${config.apiURL}/assets/video-4.mp4"`);
    html=html.replace('https://razuv.github.io/neir/public/cases/bubble-grom.webp',new URL('public/cases/bubble-grom.webp',config.pagesURL).href);
    html=html.replace('</head>',`<link rel="canonical" href="${config.pagesURL}"></head>`);
    await writeFile(path.join(outDir,'index.html'),html);
    await writeFile(path.join(outDir,'robots.txt'),`User-agent: *\nDisallow: ${config.basePath}admin/\nSitemap: ${config.pagesURL}sitemap.xml\n`);
    const urls=[config.pagesURL,...Array.from(sitePages.keys(),route=>new URL(route+'/',config.pagesURL).href),new URL('privacy/',config.pagesURL).href];
    await writeFile(path.join(outDir,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(url=>`<url><loc>${url.replaceAll('&','&amp;')}</loc></url>`).join('')}</urlset>`);
  }
  console.log(`Static ${pages?'GitHub Pages ':''}build ready: ${outDir}/`);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href)await buildSite({pages:process.argv.includes('--pages')});
