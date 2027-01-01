(() => {
'use strict';
const $=(s,p=document)=>p.querySelector(s);
const all=(s,p=document)=>[...p.querySelectorAll(s)];
const root='https://atheistadam.com/';
const top=[5,4,15,21,24,26,27,32,35,38,43,45,48,50,54,57,63,67,68,74,75,85,88,101,104,110,121,126,132,138,149,164,165,170,184,195,197,202,210,214,223,236,237,248,260,282,286,303,354,480].map(n=>String(n).padStart(3,'0'));
let archive;
const load=()=>archive||(archive=fetch('/search-index.json?v=5').then(r=>{if(!r.ok)throw Error('Archive unavailable');return r.json()}).catch(error=>{archive=undefined;throw error}));
function el(name,cls,text){const a=document.createElement(name);if(cls)a.className=cls;if(text)a.textContent=text;return a}
function link(text,url,cls){const a=el('a',cls,text);a.href=url;return a}
function status(text,near){let p=near?.parentElement?.querySelector('.aa-copy-status');if(!p){p=el('p','aa-copy-status');p.setAttribute('role','status');near?.parentElement?.append(p)}p.textContent=text}
const pendingCopies=new WeakMap();
function clearCopy(near){
 const panel=near.parentElement;
 pendingCopies.delete(panel);
 $('.aa-manual',panel)?.remove();
 $('.aa-copy-status',panel)?.remove();
}
async function copy(text,near){
 const panel=near.parentElement,request={};
 pendingCopies.set(panel,request);
 let field=$('.aa-manual',panel);
 if(field)field.hidden=true;
 const previous=$('.aa-copy-status',panel);
 if(previous)previous.textContent='';
 let copied=false;
 try{await navigator.clipboard.writeText(text);copied=true}catch{}
 // A late clipboard response must never restore a different reply's text.
 if(pendingCopies.get(panel)!==request)return false;
 if(!copied){
  if(!field){
   field=el('textarea','aa-manual');
   field.readOnly=true;
   field.rows=5;
   field.style.width='100%';
   field.setAttribute('aria-label',near.id==='aa-copy-receipts'?'Reply and evidence to copy':'Text to copy');
   panel.append(field);
  }
  field.hidden=false;
  field.value=text;
  field.focus();
  field.select();
  field.setSelectionRange(0,text.length);
  try{copied=document.execCommand('copy')}catch{}
 }
 if(copied && field){
  const restore=document.activeElement===field;
  field.remove();
  if(restore)near.focus({preventScroll:true});
 }
 status(copied?'Copied.':'Text selected. Use your device’s Copy command.',near);
 return copied;
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-aa-copy]');if(b)copy(b.dataset.aaCopy,b)});
const tip=$('#aa-tip');
if(tip){tip.addEventListener('submit',async e=>{e.preventDefault();const f=new FormData(tip);const text='Claim or page:\n'+f.get('claim')+'\n\nEvidence or source:\n'+f.get('evidence');const ok=await copy(text,$('button',tip));$('#aa-tip-status').textContent=ok?'Copied. Open Adam’s profile and paste into a message if you wish.':'Use your device’s Copy command; nothing has been sent.'});
 const submit=$('button[type=submit]',tip);if(submit)submit.disabled=false;
}
const receipts=$('#aa-copy-receipts');
if(receipts){
 receipts.hidden=false;
 document.addEventListener('aa:replychange',()=>clearCopy(receipts));
 receipts.onclick=()=>{
  const chosen=$('.tabs button[aria-pressed=true]');
  const current=chosen?document.getElementById(chosen.dataset.ver):$('#brief');
  const sources=all('.sources a').map(x=>x.href);
  return copy(current.textContent.trim()+'\n\nEvidence:\n'+sources.join('\n'),receipts);
 };
}
const norm=s=>s.normalize('NFKD').toLowerCase().replaceAll('₂','2').replace(/[’‘'“”]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const synonyms=[['sceptic','skeptic','sceptics','skeptics','scepticism','skepticism'],['climate change','global warming','climate'],['artificial intelligence','ai'],['atheism','atheist','atheists','nonbelief'],['disinformation','misinformation','fake news'],['natural selection','evolution'],['housing','rent','rental'],['tariff','tariffs','import duty'],['religious freedom','freedom of religion'],['carbon dioxide','co2'],['free speech','freedom of speech'],['evidence','receipts'],['meme','memes']];
function searchTerms(query){
 let q=norm(query);const groups=[];
 for(const group of synonyms)for(const phrase of [...group].sort((a,b)=>b.length-a.length)){
  const escaped=phrase.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&');
  const rx=new RegExp('(^| )'+escaped+'(?= |$)','g');
  if(rx.test(q)){groups.push(group);q=q.replace(rx,' ');break}
 }
 return [...groups,...q.trim().split(/\s+/).filter(Boolean).map(t=>[t])];
}
function matchTerms(haystack,groups){const corpus=norm(haystack);return groups.every(group=>group.some(t=>(group.length>1?(' '+corpus+' ').includes(' '+t+' '):corpus.includes(t))))}
function result(x){const li=el('li');const a=link('', '/'+x.url);a.append(el('span','kicker',x.kind+' · '+x.topic),el('strong',null,x.title));li.append(a);return li}
function archiveMatches(data, query, kind = '') {
  const id = query.trim().match(/^#([0-9]{1,3})$/);
  if (id) return data.filter(x => (!kind || kind === 'Quote') && x.kind === 'Quote' && x.id === id[1].padStart(3,'0'));
  if (query.trim() && !norm(query)) return [];
  const terms = searchTerms(query);
  return data.filter(x => (!kind || x.kind === kind) &&
    matchTerms([x.title, x.topic, x.kind, x.id || '', x.text || ''].join(' '), terms))
    .sort((a,b) => Number(b.kind !== 'Quote') - Number(a.kind !== 'Quote'));
}
const homeField = $('.find-now #words');
if (homeField && $('#archive-hits') && $('#archive-status') && $('#archive-all')) {
  const list = $('#archive-hits'), report = $('#archive-status'), more = $('#archive-all');
  const limit = 3;
  let revision = 0, timer;
  function resetPreview() {
    clearTimeout(timer);
    revision++;
    report.textContent = '';
    list.replaceChildren();
    list.hidden = more.hidden = true;
  }
  function preview() {
    resetPreview();
    const query = homeField.value.trim();
    if (!query) return;
    if (!norm(query)) {
      report.textContent = 'Try a name, a word or a quote number.';
      return;
    }
    const current = revision;
    timer = setTimeout(async () => {
      try {
        const data = await load();
        if (current !== revision) return;
        const hits = archiveMatches(data, query);
        const n = hits.length;
        report.textContent = n === 0 ? 'No matches. Try fewer words.' :
          n > limit ? 'Showing ' + limit + ' of ' + n + ' results' :
          n + (n === 1 ? ' result' : ' results');
        list.replaceChildren(...hits.slice(0,limit).map(result));
        list.hidden = !n;
        more.href = '/search.html?' + new URLSearchParams({q:query});
        more.hidden = n <= limit;
      } catch {
        if (current === revision) report.textContent = 'Preview unavailable. Try Search or browse the menu.';
      }
    }, 150);
  }
  homeField.addEventListener('input', preview);
  function previewKey(event) {
    if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      homeField.value = '';
      homeField.focus();
      resetPreview();
      return;
    }
    if (list.hidden || !['ArrowDown','ArrowUp'].includes(event.key)) return;
    const items = [homeField, ...all('a', list)];
    if (!more.hidden) items.push(more);
    const index = items.indexOf(event.target);
    if (index < 0) return;
    const next = items[index + (event.key === 'ArrowDown' ? 1 : -1)];
    if (next) {
      event.preventDefault();
      next.focus();
    }
  }
  for (const target of [homeField, list, more]) target.addEventListener('keydown', previewKey);
  window.addEventListener('pageshow', preview);
}
const search=$('#aa-search-form');
if(search){const field=$('#aa-query'),type=$('#aa-type'),list=$('#aa-results'),report=$('#aa-search-status'),more=$('#aa-more-results');const params=new URL(location.href).searchParams;field.value=params.get('q')||'';if(all('option',type).some(o=>o.value===params.get('type')))type.value=params.get('type');let found=[],limit=24,request=0;
 function render(){list.replaceChildren(...found.slice(0,limit).map(result));report.textContent=found.length?Math.min(limit,found.length)+' of '+found.length+' results':'No matches. Try a shorter search.';more.hidden=found.length<=limit}
 async function find(){let n=++request;limit=24;const query=field.value;const kind=type.value;report.textContent='Searching…';try{let data=await load();if(n!==request)return;found=archiveMatches(data,query,kind);render();let url=new URL(location.href);for(const[k,v]of [['q',query],['type',kind]]){if(v)url.searchParams.set(k,v);else url.searchParams.delete(k)}history.replaceState(null,'',url)}catch{if(n!==request)return;list.replaceChildren();more.hidden=true;report.textContent='The search index could not load. Browse the main sections using the menu.'}}
 search.addEventListener('submit',e=>{e.preventDefault();find()});type.addEventListener('change',find);more.onclick=()=>{limit+=24;render()};find();}
const epoch=Date.UTC(2027,0,1),dayMs=86400000;
const utcToday=()=>new Date().toISOString().slice(0,10);
function quoteOn(data,date){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return null;
 const ms=Date.parse(date+'T00:00:00Z');
 if(!Number.isFinite(ms)||new Date(ms).toISOString().slice(0,10)!==date||ms<epoch)return null;
 const quotes=data.filter(x=>x.kind==='Quote'),remaining=quotes.map(x=>x.id).filter(id=>!top.includes(id)).sort(),order=[...top.filter(id=>quotes.some(q=>q.id===id)),...remaining];
 if(!order.length)return null;
 return quotes.find(x=>x.id===order[Math.floor((ms-epoch)/dayMs)%order.length]);
}
const daily=$('#aa-daily-text');
if(daily)load().then(data=>{const q=quoteOn(data,utcToday());if(q){daily.textContent=q.title;$('#aa-daily-link').href='/'+q.url}}).catch(()=>{});
const dailyMeme=$('#daily-meme');
if(dailyMeme)load().then(items=>{
 const memes=items.filter(x=>x.kind==='Meme').sort((a,b)=>a.url.localeCompare(b.url,'en'));
 const day=Math.floor((Date.parse(utcToday()+'T00:00:00Z')-epoch)/dayMs);
 if(day<0||!memes.length)return;
 const x=memes[day%memes.length];
 dailyMeme.href='/'+x.url;$('h3',dailyMeme).textContent=x.title;
 $('p',dailyMeme).textContent=x.topic+' · '+x.date;
}).catch(()=>{});
all('[data-print]').forEach(b=>{b.hidden=false;b.addEventListener('click',()=>window.print())});
const dailyForm=$('#aa-daily-archive-form');
if(dailyForm){const input=$('#aa-archive-date'),list=$('#aa-archive-list'),report=$('#aa-archive-status');input.max=utcToday();
 const param=new URL(location.href).searchParams.get('date');
 const validDate=d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&d>=input.min&&d<=input.max&&Number.isFinite(Date.parse(d+'T00:00:00Z'))&&new Date(Date.parse(d+'T00:00:00Z')).toISOString().slice(0,10)===d;
 input.value=param&&validDate(param)?param:input.max;
 let request=0;
 async function showArchive(){const date=input.value;if(!validDate(date)){report.textContent='Choose a valid date between 1 January 2027 and today.';return;}const n=++request;
 report.textContent='Loading the quote archive…';
 try{const data=await load();if(request!==n)return;const items=[];for(let ms=Date.parse(date+'T00:00:00Z'),i=0;i<30&&ms>=epoch;i++,ms-=dayMs){
 const day=new Date(ms).toISOString().slice(0,10),q=quoteOn(data,day);if(!q)continue;const li=el('li'),time=el('time',null,new Intl.DateTimeFormat('en-AU',{dateStyle:'long',timeZone:'UTC'}).format(new Date(ms)));time.dateTime=day;
 li.append(time,link(q.title,'/'+q.url));items.push(li);}
 list.replaceChildren(...items);report.textContent=items.length+(items.length===1?' daily selection through ':' daily selections through ')+date+'.';const url=new URL(location.href);url.searchParams.set('date',date);history.replaceState(null,'',url);
 }catch{report.textContent='The archive could not load. Browse all 500 quotes using the link below.'}}
 dailyForm.addEventListener('submit',e=>{e.preventDefault();showArchive()});showArchive();
}

const sort=$('#aa-meme-sort');
if(sort){
 const items=all('.mb article'),grid=items[0]?.parentElement;
 const initial=new Map(items.map((a,i)=>[a,i]));
 const dateOf=el=>Date.parse(el.dataset.iso||el.dataset.date);
 sort.onchange=()=>{
  const mode=sort.value;
  items.sort((a,b)=>{
   const order=initial.get(a)-initial.get(b);
   if(mode==='shares')return Number(b.dataset.shares)-Number(a.dataset.shares)||order;
   if(mode==='latest'||mode==='oldest')return (mode==='latest'?-1:1)*(dateOf(a)-dateOf(b))||order;
   return order;
  });
  items.forEach(a=>grid.append(a));
 };
 if(sort.value!=='archive')sort.onchange();
}
const q=$('.q-detail');
if(q){load().then(data=>{const current=data.find(x=>x.kind==='Quote'&&x.id===q.dataset.card);if(!current)return;const related=data.filter(x=>x.kind==='Quote'&&x.topic===current.topic&&x.id!==current.id).sort((a,b)=>Math.abs(Number(a.id)-Number(current.id))-Math.abs(Number(b.id)-Number(current.id))).slice(0,3);const s=el('section','aa-related');s.append(el('h2',null,'More on '+current.topic.toLowerCase()));const ul=el('ul','aa-list');ul.append(...related.map(result));s.append(ul);q.append(s)}).catch(()=>{});}
// Existing quote pages share this script via a small loader; their static share previews remain intact.
const foot=$('footer.bottom');
if(foot&&!$('.aa-footer-links',foot)){const nav=el('nav','aa-footer-links bound');nav.setAttribute('aria-label','Site information');for(const [t,u]of [['Start here','start.html'],['Pocket guide','pocket.html'],['Beer mats','beer-mats.html'],['Search','search.html'],['Round-up','round-up.html'],['Corrections','corrections.html'],['Contact','contact.html'],['Privacy','privacy.html'],['Media & reuse','media.html'],['RSS','feed.xml'],['Full archive','archive.xml'],['House rules','index.html#rules']])nav.append(link(t,'/'+u));foot.append(nav)}
const nav=$('#navigation');
if(nav){const article=all('a',nav).find(a=>a.textContent.trim()==='Read');if(article)article.textContent='Articles';const rules=all('a',nav).find(a=>a.textContent.trim()==='House rules');if(rules){rules.textContent='Start here';rules.href='/start.html'}}
const follow=$('.mast .follow');if(follow&&follow.href.includes('facebook.com')){follow.textContent='Get the round-up';follow.href='/round-up.html';follow.classList.add('aa-nav-digest')}
})();
