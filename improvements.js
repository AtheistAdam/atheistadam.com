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
const fresh=[
 {kind:'Discovery',topic:'Science',title:'The birthday bet in 60 seconds',url:'discoveries.html#minute',text:'probability birthdays short film watch science'},
 {kind:'Page',topic:'Debate',title:'Who gets the wallet?',url:'start.html#wallet',text:'at the pub faith morals atheist believer ethics money debate'},
 {kind:'Page',topic:'Probability',title:'Try the birthday calculator',url:'start.html#birthdays',text:'probability odds maths interactive experiment'},
 {kind:'Page',topic:'Feedback',title:'What would you like to see next?',url:'start.html#survey',text:'reader survey poll'},
 {kind:'Page',topic:'Scepticism',title:'Ask the archive',url:'start.html#ask',text:'questions replies evidence'},
 {kind:'Page',topic:'Newsletter',title:'The Weekly Round',url:'round-up.html',text:'subscribe email updates'},
 {kind:'Page',topic:'Religion',title:'500 witnesses to the resurrection?',url:'round-up-2027-01-01.html',text:'Paul Jesus Corinthians'},
 ];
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
        const hits = archiveMatches([...data,...fresh], query);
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
 async function find(){let n=++request;limit=24;const query=field.value;const kind=type.value;report.textContent='Searching…';try{let data=await load();if(n!==request)return;
 found=archiveMatches([...data,...fresh],query,kind);render();let url=new URL(location.href);for(const[k,v]of [['q',query],['type',kind]]){if(v)url.searchParams.set(k,v);else url.searchParams.delete(k)}history.replaceState(null,'',url)}catch{if(n!==request)return;list.replaceChildren();more.hidden=true;report.textContent='The search index could not load. Browse the main sections using the menu.'}}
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
// The separate receipts guide also has 100 entries. It is not the same list as Replies.
let pool;
function withReceipts(){
 if(pool)return pool;
 pool=Promise.all([load(),fetch('/receipts.html').then(r=>{if(!r.ok)throw Error();return r.text()}).catch(()=>'')]).then(([original,raw])=>{
  if(!raw)return original;
  const page=new DOMParser().parseFromString(raw,'text/html'),seen=new Set(original.filter(x=>x.kind==='Reply'&&x.sources?.length).map(x=>x.url.replace('.html',''))),extra=[];
  for(const card of all('article[id][data-topic]',page)){
   const id=card.id;
   if(!/^[a-z0-9-]+$/.test(id)||seen.has(id))continue;
   const sources=all('.sources a',card).map(a=>[a.textContent.trim(),a.getAttribute('href')]).filter(a=>/^https:\/\//.test(a[1]));
   const title=$('h2',card)?.textContent.trim(),brief=$('blockquote',card)?.textContent.trim();
   if(!sources.length||!title||!brief)continue;
   extra.push({kind:'Reply',url:'receipts.html#'+id,topic:card.dataset.topic,title,brief,text:brief+' '+($('.long',card)?.textContent||''),sources});
  }
  return [...original,...extra];
 }).catch(e=>{pool=null;throw e});
 return pool;
}
const invite=$('#survey-share');if(invite)invite.hidden=false;
;(()=>{
 const form=$('form#ask-pub'),field=$('#ask-text'),box=$('#ask-result'),msg=$('#ask-status');
 if(!form||!field||!box||!msg)return;
 const clues={
  'morals-without-god':'wallet atheist moral good atheist ethics morality without religion',
  'why-are-there-still-monkeys':'human ape apes monkey primate common ancestor',
  'climate-always-changed':'human caused global warming climate change',
  'ai-cited-it-so-it-must-be-true':'trust ai citations source hallucination reference',
  'prove-that-it-doesnt-exist':'god exist proof existence',
  'inflation-falling-prices':'causes inflation',
  'first-cause-to-my-god':'creator created universe'
 };
 const skip=new Set('a an all am and any are as at be been before being but by can cant could did do does dont for from had has have he her here his how i if im in into is isnt it its just like me more most my no not of on or our out should so some than that the their them then there these they this to up us was we were what when where which who why will with would you your really tell about explain please real true must get gets give affect possible need without'.split(' '));
 function tokens(s){
  return new Set(norm(s).replace(/artificial intelligence/g,'ai').split(/\s+/).filter(w=>w&&!skip.has(w)).map(w=>
   w.replace(/^(morals?|morality|ethics?)$/,'moral').replace(/^evol(ved?|ving|ution)$/,'evolution')
    .replace(/^chang(e[ds]?|ing)$/,'change').replace(/^(chatgpt|gpt|claude|grok|gemini)$/,'ai')
    .replace(/^(cites?|citations?|references?)$/,'citation').replace(/^immigra(nt|nts|tion)$/,'immigrant')
    .replace(/^(.{3,}[^s])s$/,'$1')));
 }
 function rank(data,q){
  const docs=data.filter(x=>x.kind==='Reply'&&/^[\w-]+\.html(?:#[\w-]+)?$/.test(x.url)).map(x=>({x,
   title:tokens(x.title+' '+x.url.slice(0,-5)),alias:tokens(clues[x.url.slice(0,-5)]||''),body:tokens(x.text+' '+x.topic),hits:0,score:0}));
  for(const t of q){
   const found=docs.filter(d=>d.title.has(t)||d.body.has(t)||d.alias.has(t));
   for(const d of found){d.hits++;d.score+=(d.title.has(t)?5:d.alias.has(t)?4.6:1)*Math.log(120/found.length)}
  }
  return docs.filter(d=>d.score>=4&&d.hits>q.size*.5).sort((a,b)=>b.hits-a.hits||b.score-a.score).map(d=>d.x);
 }
 let version=0,session;
 function reset(){version++;session?.destroy();session=null;box.replaceChildren();msg.textContent=''}
 field.addEventListener('input',reset);
 const row=(...items)=>{const p=el('p');p.append(...items);box.append(p);return p};
 async function challenge(x,n){
  const ai=window.LanguageModel;
  try{if(!ai||await ai.availability()!=='available'||n!==version)return}catch{return}
  const b=el('button','aa-secondary','Ask on-device AI for a counterquestion');
  b.type='button';
  const info=el('p','aa-muted','Uses this published entry on your device. AI can get things wrong.');
  info.setAttribute('role','status');
  box.append(b,info);
  b.onclick=async()=>{
   b.disabled=true;info.textContent='Thinking on this device…';
   let model;
   try{
    if(await ai.availability()!=='available'||n!==version)throw Error();
    model=await ai.create();
    if(n!==version){model.destroy();return}
    session=model;
    const question=(await model.prompt('Ask one short, fair question in English that tests the reasoning of this published reply. Use only the passage. No answer, preamble, links or new facts. Claim: '+x.title+' Reply: '+x.text)).trim();
    if(!/^[^?!\n]{5,220}\?$/.test(question)||/https?:|www\./i.test(question))throw Error();
    info.textContent='On-device AI · Check its assumptions. '+question;
   }catch{info.textContent='No AI question this time. What evidence would change your mind?'}
   finally{if(model&&session===model){session=null;model.destroy()}b.disabled=false}
  };
 }
 form.addEventListener('submit',async e=>{
  e.preventDefault();reset();
  const n=version,q=tokens(field.value.slice(0,300));
  if(!q.size){msg.textContent='Try a topic such as AI citations or climate change.';return}
  msg.textContent='Checking the reply library…';
  let hits;
  try{hits=rank(await withReceipts(),q)}catch{if(n===version){msg.textContent='Couldn’t load the index.';row(link('Browse the replies','/replies.html'))}return}
  if(n!==version)return;
  const [x,...rest]=hits;
  if(!x){msg.textContent='No close match in the reply library.';row(link('Search the sourced guide','/receipts.html'),' · ',link('Suggest a claim','/contact.html'),' · ',link('Browse replies','/replies.html'));return}
  msg.textContent='Closest published claim';
  const path='/'+x.url;
  if(q.has('wallet'))row(link('Join the $400 wallet debate','/start.html#wallet','aa-secondary'));
  
  row(link(x.title,path));
  const brief=el('p');brief.setAttribute('aria-live','polite');box.append(brief);
  row(link('Read the full argument',path,'aa-secondary'));
  const sources=x.sources?.filter(a=>/^https:\/\//.test(a[1]))||[];
  if(!sources.length)row('Reasoning exercise · No external source listed.');
  for(const [label,url] of sources)row(link(label,url));
  if(rest.length){row('Other possible matches');for(const r of rest.slice(0,2))row(link(r.title,'/'+r.url))}
  const prep=el('button','aa-secondary','Copy debate brief for an AI');
  prep.type='button';
  prep.dataset.aaCopy=['Help me test this claim. Give the strongest fair objection, a concise reply and what evidence would change the conclusion. Check the original sources before using them. Clearly flag any you cannot open. Separate facts from interpretation. End with a two-post draft under 280 characters per post. Include the article link. Never publish or send anything.',x.title,x.text,root+x.url,...sources.map(a=>a[1])].join('\n\n');
  row(prep);
  challenge(x,n);
  try{
   if(x.brief){brief.textContent=x.brief;return}const r=await fetch(path,{mode:'same-origin'});
   if(!r.ok||n!==version)return;
   const text=(await r.text()).match(/<p id="brief">([^<]+)<\/p>/);
   if(n===version&&text)brief.textContent=text[1].replaceAll('&#x27;',"'").replaceAll('&amp;','&');
  }catch{}
 });
})();
;(()=>{
 const box=$('#dose');
 if(!box)return;
 const title=$('#dose-title'),body=$('#dose-body'),cta=$('#dose-link'),heading=$('#dose-heading'),button=$('#dose-calendar'),note=$('#dose-note');
 button.disabled=true;
 withReceipts().then(data=>{
  const items=data.filter(x=>x.kind==='Reply'&&x.sources?.length&&/^[\w-]+\.html(?:#[\w-]+)?$/.test(x.url));
  if(items.length<7)throw Error();
  const start=items.findIndex(x=>x.url==='why-are-there-still-monkeys.html');
  const day=86400000,epoch=Date.UTC(2027,0,1);
  // Represent Sydney calendar dates as UTC midnights for DST-safe arithmetic.
  const sydney=new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Sydney',year:'numeric',month:'numeric',day:'numeric'});
  function today(){
   const parts=Object.fromEntries(sydney.formatToParts(new Date()).map(p=>[p.type,p.value]));
   return Date.UTC(+parts.year,parts.month-1,+parts.day);
  }
  const get=t=>items[((Math.max(0,start)+(t-epoch)/day)%items.length+items.length)%items.length];
  function render(){
   const t=today(),x=get(t);
   heading.textContent=new Date(t).toLocaleDateString('en-AU',{dateStyle:'full',timeZone:'UTC'})+' · Sydney';
   title.textContent=x.title;
   const a=title.closest('a');
   if(a)a.href='/'+x.url;
   cta.href='/'+x.url;
   body.textContent=x.brief||x.text.match(/^.{42,200}?[.?!][”’"]?(?= |$)/u)?.[0]||x.topic;
  }
  render();
  window.addEventListener('pageshow',render);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});
  // RFC 5545 limits each physical line to 75 octets, including continuation space.
  const esc=s=>s.replace(/[\\,;]/g,'\\$&').replace(/\r\n?|\n/g,'\\n');
  function fold(line){
   let out='',n=0;
   for(const c of line){
    const bytes=c.length===2?4:c<'\x80'?1:c<'\u0800'?2:3;
    if(n+bytes>75){out+='\r\n ';n=1}
    out+=c;n+=bytes;
   }
   return out;
  }
  const iso=date=>date.toISOString().replace(/[-:]|\.\d{3}/g,'');
  button.disabled=button.hidden=false;
  button.onclick=()=>{
   try{
    const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Atheist Adam//Daily Evidence Dose//EN'];
    const stamp=iso(new Date()),base=today();
    for(let i=1;i<=7;i++){
     const t=base+i*day,date=iso(new Date(t)).slice(0,8),x=get(t),url=root+x.url;
     const claim=esc(x.title);
     lines.push('BEGIN:VEVENT','UID:dose-'+date+'@atheistadam.com','DTSTAMP:'+stamp,
      'DTSTART:'+date+'T090000','DTEND:'+date+'T090500','TRANSP:TRANSPARENT',
      'SUMMARY:Daily Evidence Dose • '+claim,'DESCRIPTION:'+claim+'\\n'+url,'URL:'+url,
      'BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:PT0S','DESCRIPTION:'+claim,'END:VALARM','END:VEVENT');
    }
    lines.push('END:VCALENDAR','');
    const url=URL.createObjectURL(new Blob([lines.map(fold).join('\r\n')],{type:'text/calendar;charset=utf-8'}));
    const a=link('Calendar',url);
    a.download='Atheist-Adam-7-days.ics';a.hidden=true;
    box.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
    note.textContent='Open the .ics file in your calendar to add seven 9 am reminders in your local time. Your calendar controls alerts.';
   }catch{note.textContent='Couldn’t create the calendar file. Try another browser.'}
  };
 }).catch(()=>{note.textContent='Daily rotation unavailable. Try reloading the page.'});
})();
;(()=>{
 const key='aa-counts-v1',control=$('#aa-consent'),result=$('#counts-result');
 let started=false;
 function choice(){try{return localStorage.getItem(key)==='yes'}catch{return false}}
 function count(){
  if(!choice()||started||location.hostname!=='atheistadam.com'||location.search||/\/(search|contact)\.html$/.test(location.pathname)||navigator.globalPrivacyControl===true)return;
  // Skip incoming URLs that might contain a reader's private search terms.
  if(/[?#]/.test(document.referrer))return;
  started=true;
  const script=el('script');
  script.src='https://tracker.metricool.com/resources/be.js';
  script.async=true;script.referrerPolicy='origin';
  script.onload=()=>{if(choice())window.beTracker?.t({hash:'7642a26c0ea53c402713c42d898425ec'})};
  document.head.append(script);
 }
 function render(){
  if(control){
   control.hidden=false;
   for(const b of all('[data-counts]',control))b.setAttribute('aria-pressed',String(choice()===(b.dataset.counts==='yes')));
   result.textContent=navigator.globalPrivacyControl===true?'Counts are off while Global Privacy Control is enabled.':choice()?'Counts are on for eligible pages in this browser.':'Counts are off in this browser.';
  }
  count();
 }
 if(control)for(const b of all('[data-counts]',control))b.addEventListener('click',()=>{
  try{localStorage.setItem(key,b.dataset.counts);render()}catch{result.textContent='This browser blocked the setting. No new permission was saved.'}
 });
 render();
 const footer=$('.aa-footer-links');
 if($('#readers')){
  const option=link('Help measure visits · optional','/privacy.html#counts');
  option.style.cssText='font-size:16px;color:var(--yellow);display:inline-flex;align-items:center;min-height:44px;text-decoration:underline;text-underline-offset:4px';
  $('#readers div').append(option);
 }
 if(footer){
  footer.append(link('Reader survey','/start.html#survey'),link('Visitor counts · opt in or out','/privacy.html#counts'));
 }
})();
;(()=>{
 const canonical=$('link[rel=canonical]')?.href;
 const host=$('.aa-reply-reasoning')||$('.aa-article-tools')||$('.aa-meme-pair')||$('#share-edition');
 if(host&&canonical&&canonical.startsWith(root)){
  const panel=el('details','aa-panel');panel.style.cssText='margin:20px 0;text-align:left;width:100%;max-width:840px;clear:both';
  const summary=el('summary',null,'Share this with a mate');summary.style.cssText='cursor:pointer;color:var(--yellow);font-weight:600;padding-block:10px';
  panel.append(summary);
  const title=host.id==='share-edition'?'Did 500 eyewitnesses leave accounts of the resurrection?':$('h1')?.innerText.trim().replace(/\s+/g,' ')||document.title;
  const quote=host.id==='share-edition'?'Paul gives us a number. How many witnesses give us an account?':$('#brief')?.textContent.trim()||$('meta[name="description"]')?.content.trim()||'';
  const url=host.id==='share-edition'?root+'round-up-2027-01-01.html':canonical;
  const hook=title+'\n\n'+quote,short=(hook.length>205?title:hook)+'\n\n'+url;
  const text=short.length>275?title.slice(0,175)+'\n\n'+url:short;
  const tag=encodeURIComponent;
  const buttons=el('div','aa-actions');
  const msg=el('p',null,text);msg.style.cssText='white-space:pre-line;overflow-wrap:anywhere;font-size:17px;margin:10px 0 18px';
  const copyBtn=el('button','aa-secondary','Copy post');copyBtn.type='button';copyBtn.dataset.aaCopy=text;
  buttons.append(copyBtn);
  if(navigator.share){
   const share=el('button','aa-secondary','Share…');share.type='button';
   share.onclick=async()=>{try{await navigator.share({title,text:hook,url})}catch(e){if(e.name!=='AbortError')status('Use Copy post instead.',share)}};
   buttons.append(share);
  }
  for(const [name,href] of [['Bluesky','https://bsky.app/intent/compose?text='+tag(text)],['X','https://twitter.com/intent/tweet?text='+tag(text)],['Reddit','https://www.reddit.com/submit?url='+tag(url)+'&title='+tag(title)],['Threads','https://www.threads.com/intent/post?text='+tag(text)]]){
   const a=link(name,href,'aa-secondary');a.target='_blank';a.rel='noopener noreferrer';buttons.append(a);
  }
  panel.append(msg,buttons,el('p','aa-muted','Check the draft and the community rules before posting.'));
  host.after(panel);
 }
 // Keep the source of a reader's visit only for known campaign paths in this tab.
 const tags=['utm_source','utm_medium','utm_campaign','utm_content'];
 try{
  const qs=new URLSearchParams(location.search);
  const src=qs.get('utm_source'),variant=qs.get('utm_content'),allowed={facebook:['pin','post','platypus'],threads:['bio','pin','post']};
  const valid=(s,c)=>Object.hasOwn(allowed,s)&&allowed[s].includes(c);
  const k='aa-friday-entry';
  if(qs.has('utm_source')||qs.has('utm_campaign'))sessionStorage.removeItem(k);
  if(qs.get('utm_medium')==='social'&&qs.get('utm_campaign')==='friday'&&valid(src,variant))sessionStorage.setItem(k,JSON.stringify([src,variant,Date.now()]));
  const [which,how,stamp]=JSON.parse(sessionStorage.getItem(k)||'[]');
  if(valid(which,how)&&Date.now()-stamp<1800000)for(const a of all('main a[href="https://bio.link/atheistadam"]')){
   const url=new URL(a.href);[which,'social','friday',how].forEach((v,i)=>url.searchParams.set(tags[i],v));a.href=url;
  }
 }catch{}
 const r=$('.aa-reply-reasoning');
 if(r){
  const more=el('div','aa-actions');more.style.marginTop='22px';
  more.append(link('Ask another question','/start.html#ask','aa-secondary'),link('Get email updates via Bio.Link ↗','https://bio.link/atheistadam','aa-secondary'));
  r.append(more);
 }
 const more=$('#aa-more-results');
 if(more&&'IntersectionObserver'in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const opt=el('button','aa-secondary','Auto-load results');opt.type='button';opt.setAttribute('aria-pressed','false');
  const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)&&!more.hidden&&opt.getAttribute('aria-pressed')==='true')more.click()});
  opt.onclick=()=>{const on=opt.getAttribute('aria-pressed')!=='true';opt.setAttribute('aria-pressed',String(on));opt.textContent=on?'Stop auto-loading':'Auto-load results';if(on)observer.observe(more);else observer.disconnect()};
  $('#aa-search-form').after(opt);
 }
})();
;(()=>{
 const brief=$('body.reply #brief'),host=$('.argument'),heading=$('.argument h1');
 if(!brief||!host||!heading)return;
 const wrap=el('div'),make=el('button','aa-secondary','Make a share card');
 wrap.style.cssText='order:4;min-width:0;margin-top:20px';
 make.type='button';wrap.append(make);host.append(wrap);
 make.onclick=async()=>{
  make.disabled=true;
  try{
   const a=heading.textContent.trim(),b=brief.textContent.trim(),c=el('canvas');
   c.width=1080;c.height=1350;c.style.cssText='display:block;width:100%;max-width:420px;height:auto;margin:0 0 14px';
   c.setAttribute('role','img');c.setAttribute('aria-label','Claim '+a+' Adam’s reply: '+b);
   const g=c.getContext('2d'),dark='#16110e',gold='#ffda26',milk='#fff8e9';
   const face=(s,h)=>h?'900 '+s+'px "Barlow Condensed",sans-serif':'600 '+s+'px Barlow,sans-serif';
   if(document.fonts)await Promise.allSettled([document.fonts.load(face(96,1)),document.fonts.load(face(54))]);
   function paint(t,x,y,s,h,colour){g.fillStyle=colour;g.font=face(s,h);g.fillText(t,x,y,916)}
   function fit(t,y,H,s,h,colour){
    for(;s>=28;s-=2){
     g.font=face(s,h);
     const lines=[];let line='';
     for(const word of t.split(/\s+/)){
      const next=line?line+' '+word:word;
      if(line&&g.measureText(next).width>904){lines.push(line);line=word}else line=next;
     }
     lines.push(line);
     const step=s*(h?1.04:1.15);
     if(step*lines.length>H)continue;
     y+=(H-step*lines.length)/2+s*.83;
     for(const l of lines){paint(l,82,y,s,h,colour);y+=step}
     return;
    }
   }
   g.fillStyle=dark;g.fillRect(0,0,1080,1350);
   g.fillStyle=gold;g.fillRect(0,0,1080,470);g.fillRect(82,1188,916,4);
   g.fillStyle=dark;g.fillRect(82,62,48,25);
   paint('THE CLAIM',150,87,36,1,dark);
   fit(a,118,296,72,0,dark);
   paint('ADAM’S REPLY',82,573,42,1,gold);
   fit(b.toUpperCase(),608,516,128,1,milk);
   paint('ATHEIST ADAM',82,1290,62,1,gold);
   g.textAlign='right';paint('atheistadam.com',998,1288,40,0,milk);
   const save=link('Download PNG',c.toDataURL('image/png'),'solid'),hide=el('button','aa-secondary','Hide card'),controls=el('div','aa-actions');
   save.download='atheist-adam-'+location.pathname.split('/').pop().replace(/\.html$/,'')+'.png';
   hide.type='button';hide.onclick=()=>{wrap.replaceChildren(make);make.focus()};
   controls.append(save,hide);wrap.replaceChildren(c,controls);save.focus({preventScroll:true});
  }catch{status('Couldn’t make a card. Try Copy reply.',make)}
  finally{make.disabled=false}
 };
})();
})();
