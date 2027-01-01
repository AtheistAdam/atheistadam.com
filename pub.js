(()=>{
'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const menu=$('.toggle'),nav=$('#navigation');
if(menu && nav){
 const originalNext=nav.nextSibling;
 const isOpen=()=>nav.classList.contains('expanded');
 const visible=el=>el.getClientRects().length>0 && getComputedStyle(el).visibility==='visible';
 function showNav(on){
  if(on===isOpen())return;
  // In the desktop header the links precede the toggle. While open on mobile,
  // make the normal Tab order toggle → links → page, with no focus trap.
  if(on)menu.after(nav);
  nav.classList.toggle('expanded',on);
  menu.setAttribute('aria-expanded',String(on));
  if(!on)menu.parentNode.insertBefore(nav,originalNext);
 }
 menu.addEventListener('click',e=>{
  if(!visible(menu))return;
  showNav(!isOpen());
  if(isOpen() && e.detail===0){
   const first=[...nav.querySelectorAll('a[href]')].find(visible);
   if(first)first.focus();
  }
 });
 document.addEventListener('click',e=>{if(!menu.contains(e.target))showNav(false)});
 document.addEventListener('focusin',e=>{
  if(!menu.contains(e.target) && !nav.contains(e.target))showNav(false);
 });
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && isOpen()){showNav(false);menu.focus()}
 });
 window.addEventListener('resize',()=>{
  if(!isOpen() || visible(menu))return;
  const focused=document.activeElement;
  showNav(false);
  if(nav.contains(focused) && visible(focused))focused.focus();
 });
}
if($('.tools')){
$('.tools').hidden=false;let active='All';let input=$('#search');const params=new URL(location.href).searchParams;const requested=params.get('topic');if(all('.filters button').some(b=>b.textContent===requested))active=requested;all('.filters button').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===active)));
let plain=s=>s.normalize('NFKD').toLowerCase().replace(/[’'?!.,“”]/g,'').replace(/[^a-z0-9]+/g,' ').replace(/\b(?:global warming|climate change)\b/g,'climate').replace(/\bcarbon dioxide\b/g,'co2').replace(/\bartificial intelligence\b/g,'ai').replace(/\b(?:skepticism|skeptics?|sceptics?)\b/g,'scepticism').replace(/\b(?:nonbelief|atheists?)\b/g,'atheism').replace(/\b(?:rents?|rentals?)\b/g,'housing').replace(/\b(?:fake news|misinformation)\b/g,'disinformation').trim();
input.value=params.get('q')||'';
const hints={'morals-without-god':'atheism morality gods ethics stealing theft','natural-selection-and-chance':'evolution random','authentic-image-proves-caption':'misinformation fake news photo','ai-cited-it-so-it-must-be-true':'fabricated references hallucination','the-sun-causes-warming':'climate co2','plant-food':'co2 plant growth','housing':'migration homes housing','free-speech':'freedom of speech censorship','do-your-own-research':'misinformation evidence fact checking','first-cause-to-my-god':'atheism creator cosmological argument','no-real-believer-would-do-that':'no true scotsman','you-did-the-same-thing':'tu quoque hypocrisy whataboutism','too-much-invested-to-quit':'sunk cost fallacy','with-us-or-against-us':'false dichotomy dilemma','truth-in-the-middle':'false balance'};
function filter(){let visible=0,q=plain(input.value).trim().split(/\s+/);
for(let l of all('.list a')){let s=plain((hints[l.getAttribute('href').split('.')[0]]||'')+' '+l.textContent+' '+l.dataset.category+' '+l.getAttribute('href').replaceAll('-',' '));l.hidden=!((active==='All'||l.dataset.category===active)&&q.every(t=>s.includes(t)));if(!l.hidden)visible++}$('#none').hidden=visible>0;const count=$('#aa-reply-count');if(count)count.textContent=visible+(visible===1?' reply':' replies')}
input.addEventListener('input',()=>{filter();const u=new URL(location.href);if(input.value.trim())u.searchParams.set('q',input.value.trim());else u.searchParams.delete('q');history.replaceState(null,'',u)});
for(let b of all('.filters button'))b.onclick=()=>{active=b.textContent;all('.filters button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));const url=new URL(location.href);if(active==='All')url.searchParams.delete('topic');else url.searchParams.set('topic',active);history.replaceState(null,'',url);filter()};filter();
}
async function copyText(str,el,current=()=>true){
try{await navigator.clipboard.writeText(str);return true}catch{}
if(!current())return false;
const area=document.createElement('textarea');area.className='temp';area.value=str;area.readOnly=true;document.body.appendChild(area);area.select();let ok=false;try{ok=document.execCommand('copy')}catch{}area.remove();
if(!ok&&el){const r=document.createRange();r.selectNodeContents(el);getSelection().removeAllRanges();getSelection().addRange(r)}return ok;
}
if($('#copy')){
const choices=all('.tabs button'),label=$('#feedback'),mat=$('.coaster');
let which='brief',request=0;const versions=choices.map(t=>t.dataset.ver).filter(id=>document.getElementById(id));
function display(ver){
 ++request;
 which=versions.includes(ver)?ver:'brief';
 choices.forEach(t=>t.setAttribute('aria-pressed',String(t.dataset.ver===which)));
 versions.forEach(id=>{document.getElementById(id).hidden=id!==which});
 mat.classList.toggle('lengthy',which!=='brief');
 label.textContent='';
 $('#after').hidden=true;
 document.dispatchEvent(new Event('aa:replychange'));
}
function fragment(){return which==='brief'?'':'#'+which}
display(location.hash.slice(1));document.body.classList.add('ready');$('.tabs').hidden=$('.actions').hidden=false;
for(let t of choices)t.onclick=()=>{display(t.dataset.ver);history.replaceState(null,'',location.pathname+location.search+fragment())};
window.addEventListener('hashchange',()=>display(location.hash.slice(1)));
$('#copy').onclick=async()=>{
 const p=$('#'+which),id=++request;
 const ok=await copyText(p.textContent,p,()=>id===request);
 if(id!==request)return;
 label.textContent=ok?'Reply copied.':'Reply selected. Use your device’s Copy command.';
 if(ok)$('#after').hidden=false;
};
$('#share').onclick=async()=>{
 const url=$('link[rel=canonical]').href+fragment(),id=++request;
 const ok=await copyText(url,null,()=>id===request);
 if(id===request)label.textContent=ok?'Link copied.':url;
};
}
if($('#cpb'))$('#cpb').onclick=async()=>{let ok=await copyText(all('#cp p').map(p=>p.textContent).join('\n\n'),$('#cp'));$('#cpb').textContent=ok?'Copied':'Selected. Now copy it.'};
})();

// Load the independent-site layer on pre-existing quote pages, without duplicating it elsewhere.
if(!document.querySelector('script[src*="/improvements.js"]')){
 const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href='/improvements.css?v=6';document.head.append(sheet);
 const script=document.createElement('script');script.src='/improvements.js?v=6';script.defer=true;document.head.append(script);
}
