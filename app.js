const config=window.NEIR_CONFIG;
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const services=window.NEIR_CONTENT.services || window.NEIR_DEFAULTS.services;
const servicePages={'Видео-продакшн':'video','Фото-продакшн':'photo','AI-продакшн':'ai-video','Контент-день':'content-day','Сайты и digital':'digital'};
function servicePrice(service,price) {return `${service==='Контент-день'?'':'от '}${esc(price)} ₽`;}
const serviceMedia = {
 'Видео-продакшн': {videos:['production-live-stage', 'production-live-performance', 'production-interview']},
 'Фото-продакшн': {photos:[
  {file:'arch-moscow-aluminium.webp', caption:'Арх Москва — выставочная фотосъёмка'},
  {file:'photo-event-guests.webp', caption:'Репортажная съёмка гостей'},
 ]},
 'AI-продакшн': {videos:['bubble-grom', 'bubble-furia', 'ai-avatar-clip']},
 'Event-продакшн': {videos:['event-aftermovie', 'events-lbeaches', 'events-los-pollos']},
 'Контент-день': {photos:[
  {file:'music-backstage-1.webp', caption:'Бэкстейдж съёмки'},
  {file:'music-backstage-2.webp', caption:'Работа команды на площадке'},
 ]},
 'Спецпроекты': {videos:['spets-ai-variation', 'lai-lai-land']},
 'Подкасты': {videos:['x5-tech-itea']},
};
$('#services').insertAdjacentHTML('beforeend',services.map(([name,price,description,tags,cta])=>{
 const media=serviceMedia[name];
 const layout=media?.photos?' landscape':media?'':' service-without-media';
 const gallery=media?`<div class="service-media" data-service-media="${esc(name)}"></div>`:'';
 return `<details class="service${layout}"><summary class="wrap"><h2>${esc(name)}</h2><span class="price">${servicePrice(name,price)}</span><span class="toggle"><span class="open-label">Подробнее</span><span class="close-label">Скрыть</span></span></summary><div class="service-inner"><div class="service-content"><div class="service-copy"><p>${esc(description)}</p><div class="tags">${tags.split('|').map(t=>`<span>${esc(t)}</span>`).join('')}</div><div class="action-row"><a href="${name==='Сайты и digital'?'services/digital/':'#contact'}" class="button" ${name==='Сайты и digital'?'':`data-service="${esc(name)}"`}>${esc(cta)} <i></i></a>${servicePages[name] && name!=='Сайты и digital'?`<a class="text-button" href="services/${servicePages[name]}/">Состав услуги</a>`:''}<span class="price">${servicePrice(name,price)}</span></div></div>${gallery}</div></div></details>`;
}).join(''));
const cmsCases=window.NEIR_CONTENT.cases || window.NEIR_DEFAULTS.cases;
function caseMetrics(c) {
 const results=[c.result_1,c.result_2].filter(Boolean);
 if(!c.source_note || !results.length)return '';
 return `<ul class="case-metrics">${results.map(result=>`<li>${esc(result)}</li>`).join('')}</ul><p class="case-source muted">${esc(c.source_note)}</p>`;
}
function caseCover(c) {
 const first=c.media?.[0];
 const image=first?.type==='image'?first.url:first?.poster;
 return image
  ? `<img class="case-cover-image" src="${esc(image)}" alt="" loading="lazy" decoding="async">`
  : `<span class="case-wordmark">${esc(c.title)}</span>`;
}
const showDraftCases=new URLSearchParams(location.search).has('cms-preview');
$('#case-grid').innerHTML=cmsCases.map((c,i)=>{
 if(!showDraftCases && !c.media?.length)return '';
 const video=c.media?.find(asset=>asset.type==='video');
 const preview=video?` data-preview-video="${esc(video.url)}"`:'';
 return `<article class="case-card"><button class="case-preview" data-case="${i}"${preview} aria-label="Открыть кейс ${esc(c.title)}">${caseCover(c)}</button><h3>${esc(c.title)}</h3><p>${esc(c.tags)}</p>${caseMetrics(c)}</article>`;
}).join('');
$('.all-cases').addEventListener('click',e=>{const open=$('#case-grid').classList.toggle('expanded');e.currentTarget.setAttribute('aria-expanded',open);e.currentTarget.innerHTML=`${open?'Скрыть кейсы':'Показать все кейсы'} <span>${open?'−':'+'}</span>`;});
const dialog=$('#detail-dialog');
function showDialog(html){$('#dialog-content').innerHTML=html;dialog.showModal();}
$('.dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
$$('[data-case]').forEach(b=>b.addEventListener('click',()=>{
 const c=cmsCases[Number(b.dataset.case)];
 const media=(c.media||[]).map(m=>m.type==='image'?`<figure><img src="${esc(m.url)}" alt="${esc(m.alt||c.title)}" loading="lazy"><figcaption>${esc(m.alt)}</figcaption></figure>`:`<figure><video src="${esc(m.url)}" controls playsinline preload="none" ${m.poster?`poster="${esc(m.poster)}"`:''} aria-label="${esc(m.alt||c.title)}"></video><figcaption>${esc(m.alt)}</figcaption></figure>`).join('');
 showDialog(`<p class="eyebrow">${esc(c.tags)}</p><h2 id="case-dialog-title" tabindex="-1" autofocus>${esc(c.title)}</h2><p>${esc(c.description)}</p><div class="case-media-list">${media}</div><h3>Результат</h3><p>${esc(c.result)}</p>${caseMetrics(c)}<a class="button" href="#contact" data-service="${esc('Проект, похожий на '+c.title)}">Хочу похожий проект <i></i></a>`);
 track('case_click',{case:c.title});
}));
dialog.addEventListener('close',()=>$$('video',dialog).forEach(video=>video.pause()));
const audiences=window.NEIR_CONTENT.audiences || window.NEIR_DEFAULTS.audiences;
$('#audiences').innerHTML=audiences.map(([h,p])=>`<article><h3>${esc(h)}</h3><p>${esc(p)}</p></article>`).join('');
const reasons=window.NEIR_CONTENT.reasons || window.NEIR_DEFAULTS.reasons;
$('#reasons').innerHTML=reasons.map(([h,p],i)=>`<article class="reason"><span>0${i+1}</span><h3>${esc(h)}</h3><p>${esc(p)}</p></article>`).join('');
const names=window.NEIR_CONTENT.names || window.NEIR_DEFAULTS.names;
$('.marquee').innerHTML=[0,1].map(i=>names.map(n=>`<span ${i?'aria-hidden="true"':''}>${esc(n)}</span>`).join('')).join('');
const steps=window.NEIR_CONTENT.steps || window.NEIR_DEFAULTS.steps;
$('#steps').innerHTML=steps.map(([h,p],i)=>`<article class="step"><span>0${i+1}</span><h3>${esc(h)}</h3><p>${esc(p)}</p></article>`).join('');
$('#year').textContent=new Date().getFullYear();
if(config.telegram) $$('[data-telegram]').forEach(a=>{a.href=config.telegram;a.hidden=false;a.target='_blank';a.rel='noopener';});
function track(goal,params={}){if(config.metrikaId&&typeof window.ym==='function')window.ym(config.metrikaId,'reachGoal',goal,params);}
const form=$('#brief');
const leadParams=new URLSearchParams(location.search);
const attribution={};
for(const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']){
 const value=leadParams.get(key);
 if(value)attribution[key]=value.slice(0,200);
}
let leadSource=leadParams.get('source')?.slice(0,120) || 'site-brief';
if(leadParams.has('service'))form.elements.service.value=leadParams.get('service').slice(0,200);
if(form.elements.service.value)form.elements.task.value=form.elements.service.value;
document.addEventListener('click',e=>{
 const action=e.target.closest('[data-service]');
 if(action){
  form.elements.service.value=action.dataset.service;
  if(!form.elements.task.value || form.elements.task.value===form.elements.task.dataset.prefill){
   form.elements.task.value=action.dataset.service;
   form.elements.task.dataset.prefill=action.dataset.service;
  }
  leadSource=action.dataset.source || 'site-brief';
  if(dialog.open)dialog.close();
  track('service_click',{service:action.dataset.service});
 }
 const link=e.target.closest('a');
 if(!link)return;
 const href=link.getAttribute('href') || '';
 if(href.startsWith('tel:'))track('phone_click');
 if(href.includes('wa.me'))track('whatsapp_click');
 if(link.hasAttribute('data-telegram'))track('telegram_click');
});
form.elements.task.dataset.prefill=form.elements.task.value;
form.addEventListener('submit',async e=>{
 e.preventDefault();
 if(!form.reportValidity() || !form.elements.consent.checked)return;
 const data=Object.fromEntries(new FormData(form));
 const status=$('#form-status');
 const button=$('#submit');
 if(button.disabled)return;
 const contact=data.contact.trim();
 const name=data.name.trim();
 const taskText=data.task.trim();
 if(!name || !contact || !taskText){
  status.textContent='Укажите имя, контакт и задачу.';
  return;
 }
 const sourceURL=new URL(location.href);
 sourceURL.search='';
 sourceURL.hash='';
 const payload={
  name,contact,
  task:data.service || taskText,
  comment:[data.company.trim(),data.service && taskText!==data.service ? taskText : ''].filter(Boolean).join(' — '),
  deadline:data.deadline.trim(),budget:data.budget,
  consent:true,source:leadSource,page:sourceURL.href,
  sent_at:new Date().toISOString(),...attribution,
 };
 button.disabled=true;
 status.textContent='Отправляем заявку…';
 try{
  const response=await fetch(config.formEndpoint,{
   method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify(payload),signal:AbortSignal.timeout(15000),
  });
  const result=await response.json();
  if(!response.ok || result.ok!==true)throw new Error('Lead was not accepted');
  form.reset();
  status.textContent='Заявка отправлена. Свяжемся с вами, чтобы обсудить детали.';
  track('form_submit',{source:leadSource,task:payload.task});
 }catch{
  const phone=document.createElement('a');
  phone.href='tel:'+config.phone;
  phone.textContent=config.phone;
  const email=document.createElement('a');
  email.href='mailto:'+config.email;
  email.textContent=config.email;
  status.replaceChildren('Заявка не отправилась. Позвоните ',phone,' или напишите на ',email,'.');
 }finally{
  button.disabled=false;
 }
});

if(config.metrikaId){const banner=document.createElement('div');banner.className='cookie-banner';banner.innerHTML='<p>Разрешить cookies и Яндекс.Метрику для анализа работы сайта?</p><button class="button" data-cookie="yes">Разрешить</button><button class="text-button" data-cookie="no">Отклонить</button>';let choice;try{choice=localStorage.getItem('neir-analytics');}catch{}function enable(){window.ym=window.ym||function(){(window.ym.a=window.ym.a||[]).push(arguments)};window.ym.l=Date.now();const s=document.createElement('script');s.async=true;s.src='https://mc.yandex.ru/metrika/tag.js';document.head.append(s);window.ym(config.metrikaId,'init',{clickmap:true,trackLinks:true,accurateTrackBounce:true});const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){track(entry.target.id+'_view');observer.unobserve(entry.target);}}),{threshold:.15});['services','cases'].forEach(id=>observer.observe(document.getElementById(id)));const reached=new Set();addEventListener('scroll',()=>{const depth=(scrollY+innerHeight)/document.documentElement.scrollHeight*100;[25,50,75,100].forEach(n=>{if(depth>=n&&!reached.has(n)){reached.add(n);track('scroll_'+n);}});},{passive:true});}if(choice==='yes')enable();else if(!choice){document.body.append(banner);$$('[data-cookie]',banner).forEach(b=>b.addEventListener('click',()=>{try{localStorage.setItem('neir-analytics',b.dataset.cookie);}catch{}if(b.dataset.cookie==='yes')enable();banner.remove();}));}}
