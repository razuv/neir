(() => {
  const query=new URLSearchParams(location.search);
  const keys=['utm_source','utm_medium','utm_campaign','utm_content','utm_term'];
  const attribution=keys.filter(key=>query.has(key)).map(key=>[key,query.get(key).slice(0,200)]);
  if(!attribution.length)return;
  document.addEventListener('click',event=>{
    const link=event.target.closest('a[href]');
    if(!link)return;
    const url=new URL(link.href);
    if(url.origin!==location.origin && url.hostname!=='payment.alfabank.ru')return;
    if(url.pathname===location.pathname && !url.search)return;
    for(const [key,value] of attribution){
      if(!url.searchParams.has(key))url.searchParams.set(key,value);
    }
    link.href=url.href;
  },true);
})();
