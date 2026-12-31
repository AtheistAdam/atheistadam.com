(()=>{
const board=document.querySelector('.mb'), items=[...board.querySelectorAll('article')],count=board.querySelector('[role=status]'),search=board.querySelector('input'),filters=[...board.querySelectorAll('[aria-pressed]')];
let group='All';const normal=t=>t.toLowerCase().replace(/[’'“”?!.,]/g,'');
function show(){
 const terms=normal(search.value).trim().split(/\s+/);let n=0;
 for(let a of items){let t=normal(a.querySelector('img').alt+' '+a.querySelector('h2').textContent+' '+a.dataset.topic+' '+a.dataset.date);
 a.hidden=(group!=='All'&&a.dataset.topic!==group)||!terms.every(k=>t.includes(k));if(!a.hidden)n++}
 count.textContent=n?n+' meme'+(n===1?'':'s'):'No matches. Try a different topic or search term.';
}
board.querySelector('.mb-controls').hidden=false;
for(let b of filters)b.onclick=()=>{group=b.textContent;filters.forEach(el=>el.setAttribute('aria-pressed',String(el===b)));show()};
search.addEventListener('input',show);
for(let a of items){
 let copy=a.querySelector('button'),anchor=a.querySelector('.original');
 copy.hidden=false;copy.onclick=async()=>{try{await navigator.clipboard.writeText(anchor.href);copy.textContent='Link copied';setTimeout(()=>copy.textContent='Copy link',2400)}
 catch{let f=a.querySelector('input')||document.createElement('input');f.readOnly=true;f.setAttribute('aria-label','Original Facebook link');f.value=anchor.href;a.appendChild(f);f.focus();f.select();copy.textContent='Link selected'}};
}
show();
})();
