(()=>{
'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const menu=$('.toggle'),nav=$('#navigation');
function showNav(on){menu.setAttribute('aria-expanded',String(on));nav.classList.toggle('expanded',on)}
menu.addEventListener('click',()=>showNav(!nav.classList.contains('expanded')));
document.addEventListener('click',e=>{if(!menu.contains(e.target))showNav(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('expanded')){showNav(false);menu.focus()}});
if($('.tools')){
$('.tools').hidden=false;let active='All';let input=$('#search');
let plain=s=>s.toLowerCase().replaceAll('₂','2').replace(/[’'?!.,“”]/g,'');
function filter(){let visible=0,q=plain(input.value).trim().split(/\s+/);
for(let l of all('.list a')){let s=plain(l.textContent+' '+l.dataset.category+' '+l.getAttribute('href').replaceAll('-',' '));l.hidden=!((active==='All'||l.dataset.category===active)&&q.every(t=>s.includes(t)));if(!l.hidden)visible++}$('#none').hidden=visible>0}
input.addEventListener('input',filter);
for(let b of all('.filters button'))b.onclick=()=>{active=b.textContent;all('.filters button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));filter()};filter();
}
async function copyText(str,el){
try{await navigator.clipboard.writeText(str);return true}catch{}
const area=document.createElement('textarea');area.className='temp';area.value=str;area.readOnly=true;document.body.appendChild(area);area.select();let ok=false;try{ok=document.execCommand('copy')}catch{}area.remove();
if(!ok&&el){const r=document.createRange();r.selectNodeContents(el);getSelection().removeAllRanges();getSelection().addRange(r)}return ok;
}
if($('#copy')){
const choices=all('.tabs button'),label=$('#feedback'),mat=$('.coaster');
let which='brief';function display(ver){which=ver;choices.forEach(t=>t.setAttribute('aria-pressed',String(t.dataset.ver===ver)));$('#brief').hidden=ver!=='brief';$('#long').hidden=ver!=='long';mat.classList.toggle('lengthy',ver==='long');label.textContent=''}
display(location.hash==='#long'?'long':'brief');document.body.classList.add('ready');$('.tabs').hidden=$('.actions').hidden=false;
for(let t of choices)t.onclick=()=>{display(t.dataset.ver);history.replaceState(null,'',location.pathname+location.search+(which==='long'?'#long':''))};
$('#copy').onclick=async()=>{let p=$('#'+which);let ok=await copyText(p.textContent,p);label.textContent=ok?'Reply copied.':'Reply selected. Use your device’s Copy command.';if(ok)$('#after').hidden=false};
$('#share').onclick=async()=>{let url=$('link[rel=canonical]').href+(which==='long'?'#long':'');let ok=await copyText(url);label.textContent=ok?'Link copied.':url};
}
if($('#cpb'))$('#cpb').onclick=async()=>{let ok=await copyText(all('#cp p').map(p=>p.textContent).join('\n\n'),$('#cp'));$('#cpb').textContent=ok?'Copied':'Selected. Now copy it.'};
})();
