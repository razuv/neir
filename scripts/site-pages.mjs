import {readFile,mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import {products} from './product-content.mjs';

const escapeHTML=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const list=items=>`<ul>${items.map(item=>`<li>${escapeHTML(item)}</li>`).join('')}</ul>`;

function page(title,description,base,content,canonical='') {
  return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#141414">
  <title>${escapeHTML(title)} — NEIR MEDIA</title>
  <meta name="description" content="${escapeHTML(description)}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escapeHTML(title)} — NEIR MEDIA">
  <meta property="og:description" content="${escapeHTML(description)}">
  ${canonical?`<link rel="canonical" href="${escapeHTML(canonical)}">`:''}
  <link rel="stylesheet" href="${base}styles.css">
  <link rel="icon" href="${base}public/media/neir-mark.svg" type="image/svg+xml">
  <script src="${base}page-links.js" defer></script>
  <script src="${base}case-previews.js" defer></script>
</head>
<body>
  <main class="wrap subpage">
    <nav class="subpage-nav" aria-label="Навигация">
      <a class="logo" href="${base}"><img class="brand-mark" src="${base}public/media/neir-mark.svg" width="28" height="28" alt=""><span>NEIR MEDIA</span></a>
      <a href="${base}#services">Услуги</a>
      <a href="${base}cases/">Кейсы</a>
      <a href="${base}academy/">Академия</a>
    </nav>
    ${content}
    <footer class="subpage-footer"><a href="${base}privacy/">Политика обработки данных</a><a href="${base}legal/consent/">Согласие на обработку данных</a><a href="tel:+79674405059">+7 967 440-50-59</a></footer>
  </main>
</body>
</html>
`;
}

function metrics(item) {
  const values=[item.result_1,item.result_2].filter(Boolean);
  return item.source_note && values.length
    ? `${list(values)}<p class="case-source muted">${escapeHTML(item.source_note)}</p>`
    : '';
}

function cover(item,base) {
  const first=item.media[0];
  const image=first?.type==='image'?first.url:first?.poster;
  return image
    ? `<img class="case-cover-image" src="${base}${escapeHTML(image)}" alt="" loading="lazy" decoding="async">`
    : `<span class="case-wordmark">${escapeHTML(item.title)}</span>`;
}

function caseMedia(item,base) {
  return item.media.map(asset=>{
    const alt=escapeHTML(asset.alt||item.title);
    const src=base+escapeHTML(asset.url);
    const media=asset.type==='image'
      ? `<img src="${src}" alt="${alt}" loading="lazy" decoding="async">`
      : `<video src="${src}" ${asset.poster?`poster="${base}${escapeHTML(asset.poster)}"`:''} preload="none" controls playsinline aria-label="${alt}"></video>`;
    return `<figure>${media}${asset.alt?`<figcaption>${alt}</figcaption>`:''}</figure>`;
  }).join('');
}

function leadLink(base,source,name,label) {
  const query=new URLSearchParams({source,service:name});
  return `<a class="button" href="${base}?${escapeHTML(query)}#contact">${escapeHTML(label)} <i></i></a>`;
}

function productPage(item,route,base,cases) {
  const proof=cases.find(entry=>entry.slug===item.evidence);
  const artwork=item.artwork
    ? `<div class="product-proof"><img class="case-cover-image" src="${base}public/cases/${escapeHTML(item.artwork)}" alt="${escapeHTML(item.artworkAlt)}" decoding="async"></div>`
    : '';
  return `
    <div class="product-intro">
      <div>
        <h1>${escapeHTML(item.title)}</h1>
        <p>${escapeHTML(item.intro)}</p>
        ${item.guarantees?`<div id="garantii">${list(item.guarantees)}</div>`:''}
        ${leadLink(base,route.replace('/','-'),item.name,item.action)}
      </div>
      ${proof?`<a class="product-proof" href="${base}cases/${proof.slug}/">${cover(proof,base)}<span>${escapeHTML(item.evidenceLabel)}</span></a>`:artwork}
    </div>
    <section>
      <h2>${item.payment?'Программы и цены':'Что вы получите'}</h2>
      ${list(item.deliverables)}
      ${item.exclusions?`<p class="muted">${escapeHTML(item.exclusions)}</p>`:''}
    </section>
    <section id="faq">
      <h2>Частые вопросы</h2>
      ${item.faq.map(([question,answer])=>`<details><summary>${escapeHTML(question)}</summary><p>${escapeHTML(answer)}</p></details>`).join('')}
    </section>
    ${item.payment?`
      <section id="payment">
        <h2>Оплата</h2>
        <p>Перед оплатой согласуйте программу и сумму. Для юридических лиц доступны счёт и договор. Варианты оплаты частями — на 3, 6 и 12 месяцев.</p>
        <a class="button" href="https://payment.alfabank.ru/sc/mrSiTTWVHKoJrsoR">Перейти к оплате через Альфа-Банк <i></i></a>
      </section>`:''}
  `;
}

export async function makePages(root,pagesURL='') {
  const context={window:{}};
  vm.runInNewContext(await readFile(path.join(root,'content-defaults.js'),'utf8'),context);
  const cases=context.window.NEIR_DEFAULTS.cases.filter(item=>item.media.length);
  const pages=new Map();
  function add(route,title,description,content) {
    const base='../'.repeat(route.split('/').length);
    const canonical=pagesURL?new URL(route+'/',pagesURL).href:'';
    pages.set(route,page(title,description,base,content,canonical));
  }
  for(const [route,item] of Object.entries(products)){
    add(route,item.title,item.intro,productPage(item,route,'../'.repeat(route.split('/').length),cases));
  }
  add('cases','Кейсы NEIR MEDIA','Видео, фото и AI-продакшн для брендов, артистов и мероприятий.',`
    <h1>Кейсы</h1>
    <section class="case-grid expanded" aria-label="Проекты NEIR MEDIA">
      ${cases.map(item=>{
        const video=item.media.find(asset=>asset.type==='video');
        const preview=video?` data-preview-video="../${escapeHTML(video.url)}"`:'';
        return `<article class="case-card"><a class="case-preview" href="${item.slug}/"${preview} aria-label="Открыть кейс ${escapeHTML(item.title)}">${cover(item,'../')}</a><h2><a href="${item.slug}/">${escapeHTML(item.title)}</a></h2><p>${escapeHTML(item.tags)}</p>${metrics(item)}</article>`;
      }).join('')}
    </section>
  `);
  for(const item of cases){
    add('cases/'+item.slug,item.title,item.description,`
      <article class="case-detail">
        <p class="eyebrow">${escapeHTML(item.tags)}</p>
        <h1>${escapeHTML(item.title)}</h1>
        <p>${escapeHTML(item.description)}</p>
        ${item.media.length?`<div class="case-media-list">${caseMedia(item,'../../')}</div>`:''}
        <section>
          <h2>Результат</h2>
          <p>${escapeHTML(item.result)}</p>
          ${metrics(item)}
          ${leadLink('../../','case-'+item.slug,'Проект, похожий на '+item.title,'Обсудить похожий проект')}
        </section>
      </article>
    `);
  }
  return pages;
}

export async function writePages(pages,outDir) {
  for(const [route,html] of pages){
    const target=path.join(outDir,route);
    await mkdir(target,{recursive:true});
    await writeFile(path.join(target,'index.html'),html);
  }
}
