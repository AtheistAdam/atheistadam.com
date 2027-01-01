(()=>{
  'use strict';
  const $=(sel,parent=document)=>parent.querySelector(sel);
  const node=(kind,cls,txt)=>{
    const el=document.createElement(kind);
    if(cls)el.className=cls;
    if(txt)el.textContent=txt;
    return el;
  };
  const replies={"changed-my-mind":{"n":"005","t":"I’m a bit hazy on the etiquette here. How long am I supposed to stay wrong?"},"everyone-shared-it":{"n":"038","t":"Ten thousand people sharing the same screenshot is still one screenshot."},"muslim-neighbours":{"n":"071","t":"“Would you live next door to a Muslim?” Yep. We can disagree about God and still get a couch up the stairs together."},"climate-always-changed":{"n":"104","t":"“The climate has always changed.” Bushfires predate matches. We still investigate how this one started."},"one-nation":{"n":"137","t":"“One Nation says what we’re all thinking.” I expect a bit more from a doctor than “Christ, that looks sore.”"},"housing":{"n":"170","t":"Migration adds demand. The bloke next to you at the rental inspection didn’t set the intake."},"going-to-hell":{"n":"203","t":"“Believe or burn.” I could say I believe. Reckon we’ll fool him?"},"trump-tariffs":{"n":"236","t":"“China pays the tariff.” Then why does US Customs send the bill to the American importer?"},"plant-food":{"n":"269","t":"“CO₂ is plant food.” So’s fertiliser. Read the bit on the bag about how much to use."},"do-your-own-research":{"n":"302","t":"“Do your own research.” Send me the best evidence you found. I’d hate to waste both our time arguing with the worst."},"war-crimes":{"n":"335","t":"Who started the war matters. It doesn’t turn a family at the dinner table into a military target."},"free-speech":{"n":"368","t":"“Whatever happened to free speech?” You had a go. I had a go. I thought it was going beautifully."},"atheism-and-faith":{"n":"401","t":"“Atheism takes just as much faith.” I don’t need to know who did it to sit on a jury and say the case hasn’t been proved."},"cold-today":{"n":"434","t":"“Global warming? I’m freezing.” I’d give it till lunchtime before you sell the fridge."},"morals-without-god":{"n":"467","t":"“Without God, what stops you stealing?” I’d give you your wallet back for the same reason you would. It’s yours."}};
  const root='https://atheistadam.com/';
  const paths={copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h1"/>',
    link:'<path d="M9 15l6-6M8 11l-3 3a4.25 4.25 0 0 0 6 6l3-3M16 13l3-3a4.25 4.25 0 0 0-6-6l-3 3"/>',
    save:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
    send:'<path d="M12 15V2m-5 5 5-5 5 5M7 10H4v11h16V10h-3"/>',
    fb:'<path fill="currentColor" stroke="none" d="M14.5 22v-9h3l.5-3.5h-3.5V7.4c0-1 .3-1.8 1.8-1.8H18V2.5a22 22 0 0 0-2.6-.2c-2.7 0-4.7 1.7-4.7 4.9v2.3H8V13h2.7v9z"/>',
    close:'<path d="M5 5l14 14M19 5 5 19"/>'};
  function decorate(el,kind){
    if(!kind)return;
    const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');
    for(const [k,v] of Object.entries({viewBox:'0 0 24 24','aria-hidden':'true',width:19,height:19,stroke:'currentColor',fill:'none','stroke-width':2,'stroke-linecap':'round','stroke-linejoin':'round'}))icon.setAttribute(k,v);
    icon.innerHTML=paths[kind];el.prepend(icon);
  }
  function button(label,cls,kind,fn){
    const el=node('button',cls,label);
    el.type='button';decorate(el,kind);el.addEventListener('click',fn);return el;
  }
  function link(label,cls,url,kind){
    const el=node('a',cls,label);el.href=url;decorate(el,kind);return el;
  }
  const publicURL=n=>root+'q/'+n+'.html';
  const localImage=n=>($('.q-detail')?'../':'')+'cards/'+n+'.jpg?v=20270101';
  function portrait(n,alt=''){
    const image=node('img');image.alt=alt;image.width=1080;image.height=1350;
    image.src=localImage(n);return image;
  }
  async function copy(text,label,status){
    status.replaceChildren();
    try{await navigator.clipboard.writeText(text);status.textContent=label+' copied.';return}catch{}
    const active=document.activeElement;
    const field=node('textarea','q-manual');
    field.value=text;field.readOnly=true;field.setAttribute('aria-label',label+' to copy');
    status.append(field);field.focus({preventScroll:true});field.select();field.setSelectionRange(0,text.length);
    let done=false;try{done=document.execCommand('copy')}catch{}
    if(done){status.textContent=label+' copied.';active?.focus({preventScroll:true})}
    else status.prepend('Selected. Use your device’s Copy command.');
  }
  let artLoader;
  function loadArt(){
    if(window.AAQuoteArt)return Promise.resolve(window.AAQuoteArt);
    if(!artLoader)artLoader=new Promise((resolve,reject)=>{
      const script=document.createElement('script');script.src='/quote-art.js?v=6';
      script.onload=()=>window.AAQuoteArt?.renderBlob?resolve(window.AAQuoteArt):reject(Error('Card maker unavailable'));
      script.onerror=()=>{script.remove();reject(Error('Card maker unavailable'))};document.head.append(script);
    }).catch(e=>{artLoader=null;throw e});
    return artLoader;
  }
  function controls(target,n,text){
    const status=node('div','q-status');status.setAttribute('role','status');
    const url=publicURL(n),img=localImage(n),filename='atheist-adam-'+n+'.jpg',title='Atheist Adam · #'+n;
    const download=link('Download portrait','q-soft',img,'save');
    download.download=filename;
    const fb=link('Share on Facebook','q-soft','https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(url),'fb');
    fb.target='_blank';fb.rel='noopener noreferrer';
    const shareText=encodeURIComponent(text.trim()+'\n\n'+url);
    const threads=link('Share on Threads','q-soft','https://www.threads.com/intent/post?text='+shareText,'send');
    const bluesky=link('Share on Bluesky','q-soft','https://bsky.app/intent/compose?text='+shareText,'send');
    for(const action of [threads,bluesky]){action.target='_blank';action.rel='noopener noreferrer'}
    const native=typeof navigator.share==='function';
    // Keep the native sheet on the original click, even when file preparation is slow.
    let payload={title,url};
    const share=button('Share link','solid','send',async()=>{
      if(share.disabled)return;
      share.disabled=true;status.textContent='';
      try{await navigator.share(payload)}
      catch(err){
        if(err?.name!=='AbortError')status.textContent='Sharing is unavailable here. Download the image or copy its link.';
      }finally{share.disabled=false}
    });
    if(native && navigator.canShare && location.protocol!=='file:'){
      fetch(img,{credentials:'same-origin'}).then(r=>{
        if(!r.ok)throw Error('Missing image');
        return r.blob();
      }).then(blob=>{
        if(blob.type!=='image/jpeg')return;
        const files=[new File([blob],filename,{type:'image/jpeg'})];
        if(!navigator.canShare({files,title}))return;
        payload={title,files};
        share.lastChild.textContent='Share image';
      }).catch(()=>{}); // Link sharing and all manual downloads remain available.
    }
    const copyText=button('Copy quote','q-soft','copy',()=>copy(text,'Quote',status));
    const copyLink=button('Copy link','q-soft','link',()=>copy(url,'Link',status));
    target.replaceChildren();const options=node('details','q-span'),summary=node('summary','q-soft','Share & download ▾'),inner=node('div','q-actions');summary.style.width='100%';summary.style.cursor='pointer';inner.style.marginTop='10px';options.append(summary,inner);target.append(options);target=inner;
    if(native)target.append(share);
    else{download.className='solid';target.append(download)}
    target.append(fb,threads,bluesky,copyText,copyLink);
    if(native){download.classList.add('q-span');target.append(download)}
    const formats=node('div','q-format-row q-span');
    const help=node('p','q-note','Other image sizes');formats.append(help);
    // Keep a real link for browsers that ignore programmatic downloads.
    // Each open set of controls owns at most one URL for each format.
    const previews=new Map();
    let revision=0;
    function release(format){
      const old=previews.get(format);
      if(!old)return;
      old.remove();
      URL.revokeObjectURL(old.href);
      previews.delete(format);
    }
    function dispose(){
      ++revision;
      for(const format of previews.keys())release(format);
      status.replaceChildren();
    }
    for(const [format,label] of [['square','Download square'],['landscape','Download landscape']]){
      const b=button(label,'q-soft','save',async()=>{
        if(b.disabled)return;b.disabled=true;status.textContent='Preparing '+format+' image…';
        const version=revision;
        try{
          const art=await loadArt();
          if(version!==revision)return;
          const file=await art.renderBlob(n,text,format);
          if(version!==revision || !target.isConnected)return;
          const dialog=target.closest('dialog');
          if(dialog && !dialog.open)return;
          const open=node('a','q-soft q-span','Open '+format+' image');
          open.setAttribute('aria-label','Open '+format+' image for quote #'+n+' in a new tab');
          open.target='_blank';
          open.rel='noopener noreferrer';
          release(format);
          open.href=URL.createObjectURL(file);
          previews.set(format,open);
          formats.append(open);
          status.textContent='Image ready. If it didn’t download, open the '+format+' image to save it.';
          const save=link('','',open.href);
          save.download='atheist-adam-'+n+'-'+format+'.jpg';
          save.hidden=true;
          target.append(save);
          try{save.click()}catch{}finally{save.remove()}
        }
        catch{if(version===revision)status.textContent='Could not make that image. Download the portrait instead.'}
        finally{b.disabled=false}
      });
      formats.append(b);
    }
    target.append(formats,status);
    return dispose;
  }
  let dlg,disposeDialog;
  function openCard(n,text,reroll){
    if(typeof HTMLDialogElement==='undefined'||!HTMLDialogElement.prototype.showModal){
      location.assign('q/'+n+'.html');return;
    }
    if(!dlg){
      dlg=node('dialog','q-dialog');dlg.setAttribute('aria-labelledby','q-dialog-title');
      document.body.append(dlg);
      dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
      dlg.addEventListener('close',()=>{
        if(dlg.open)return;
        disposeDialog?.();
        disposeDialog=null;
        document.documentElement.classList.remove('q-modal');
      });
    }
    disposeDialog?.();
    const wrap=node('div','q-pop');
    const close=button('','q-x','close',()=>dlg.close());close.setAttribute('aria-label','Close quote');
    const imgLink=link('','q-photo',localImage(n));imgLink.append(portrait(n,text));
    const col=node('div','q-side');
    const title=node('h2','q-pop-title','Quote #'+n);title.id='q-dialog-title';
    const acts=node('div','q-actions');disposeDialog=controls(acts,n,text);$('details',acts).open=true;
    const bottom=node('div','q-popfoot');
    bottom.append(link('Open quote page →','q-view','q/'+n+'.html'));
    let again;
    if(reroll){
      again=button('Try another','q-soft','',()=>reroll(n));
      bottom.prepend(again);
    }
    col.append(title,acts,bottom);
    wrap.append(close,imgLink,col);dlg.replaceChildren(wrap);
    if(!dlg.open){dlg.showModal();document.documentElement.classList.add('q-modal')}
    else (again||close).focus({preventScroll:true});
    dlg.scrollTop=0;
  }
  const detail=$('.q-detail');if(detail){const actions=$('.q-actions',detail),replyLink=$('.q-reply-link',detail);if(actions&&replyLink){actions.before(replyLink);if(Object.keys(replies).some(slug=>replyLink.pathname.endsWith('/'+slug+'.html'))&&!replyLink.hash)replyLink.hash='long';}}
  const disposeDetail=detail && controls($('.q-actions',detail),detail.dataset.card,$('.q-words',detail).textContent);
  window.addEventListener('pagehide',e=>{
    if(e.persisted)return;
    disposeDetail?.();
    disposeDialog?.();
  });
  const reply=$('body.reply .argument');
  if(reply){
    const slug=$('link[rel=canonical]').href.split('/').pop().replace(/\.html$/,'');
    const card=replies[slug];
    if(card){
      const offer=node('div','q-offer');
      const btn=button('Share image','q-soft','send',()=>openCard(card.n,card.t));
      btn.setAttribute('aria-haspopup','dialog');
      const view=link('View quote #'+card.n+' →','q-view','q/'+card.n+'.html');
      offer.append(btn,view);
      $('.actions',reply).after(offer);
    }
  }
  const grid=$('#q-grid');
  if(!grid)return;
  const filter=$('#q-filters'),search=$('#q-search'),topic=$('#q-topic'),more=$('#q-more'),reset=$('#q-reset'),random=$('#q-random'),count=$('#q-count'),empty=$('#q-empty');
  const plain=t=>t.normalize('NFKD').toLowerCase().replace(/[’'‘“”"]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  const data=[...grid.children].map(el=>{
    const n=el.dataset.card,t=$('.q-txt',el).textContent,cat=$('.q-tag',el).textContent;
    return {n,t,el,cat,key:plain(t+' '+cat+' '+n)};
  });
  const step=12;
  let limit=step, matches=data,shown=[],lastRandom;
  const vars=new URL(location.href).searchParams;
  const curated=["005", "004", "015", "021", "024", "026", "027", "032", "035", "038", "043", "045", "048", "050", "054", "057", "063", "067", "068", "074", "075", "085", "088", "101", "104", "110", "121", "126", "132", "138", "149", "164", "165", "170", "184", "195", "197", "202", "210", "214", "223", "236", "237", "248", "260", "282", "286", "303", "354", "480"];
  const topOnly=vars.get("pick")==="top";
  const scopeLink=$('.aa-quote-choices a:nth-child('+(topOnly?1:2)+')');if(scopeLink){scopeLink.setAttribute('aria-current','page');scopeLink.style.background='#f4d322';scopeLink.style.color='#171717';scopeLink.style.borderColor='#f4d322';}
  if(topOnly){data.sort((a,b)=>curated.indexOf(a.n)-curated.indexOf(b.n));for(const q of data)grid.append(q.el);}
  const preset=vars.get('topic');
  if(data.some(x=>x.cat===preset))topic.value=preset;
  search.value=vars.get('find')||'';
  const initial=Number(vars.get('show'));
  if(initial>0&&initial<=data.length)limit=Math.max(step,Math.ceil(initial/step)*step);
  function remember(){
    const url=new URL(location.href);
    for(const [k,v] of [['find',search.value.trim()],['topic',topic.value],['show',limit>step?limit:'']]){
      if(v)url.searchParams.set(k,v);else url.searchParams.delete(k);
    }
    document.querySelectorAll('.aa-quote-choices a').forEach((a,i)=>{const target=new URL(url.href);if(i===0)target.searchParams.set('pick','top');else target.searchParams.delete('pick');target.searchParams.delete('show');a.href=target.href;});
    try{history.replaceState(history.state,'',url.href)}catch{}
  }
  function hydrate({el,n,t}){
    const anchor=$('.q-open',el);
    if(!el.classList.contains('q-drawn')){
      const img=portrait(n);img.loading='lazy';
      anchor.prepend(img);el.classList.add('q-drawn');
    }
    if(!$('.q-send',el)){
      const share=button('Share','q-send','send',()=>openCard(n,t));
      share.setAttribute('aria-label','Share quote '+n);share.setAttribute('aria-haspopup','dialog');
      $('.q-caption',el).append(share);
    }
    el.hidden=false;
  }
  function draw(append=false){
    if(!append){
      const q=search.value.trim(),digits=q.match(/^#(\d{1,3})$/);
      const tokens=plain(q).split(/\s+/).filter(Boolean);
      matches=data.filter(x=>(!topOnly||curated.includes(x.n)) && (!topic.value||topic.value===x.cat) &&
        (digits?Number(x.n)===Number(digits[1]):tokens.every(t=>x.key.includes(t))));
      for(const c of shown)c.el.hidden=true;
    }
    const start=append?shown.length:0;
    shown=matches.slice(0,limit);
    shown.slice(start).forEach(hydrate);
    more.hidden=shown.length>=matches.length;
    more.textContent='Load '+Math.min(step,matches.length-shown.length)+' more';
    empty.hidden=matches.length>0;
    random.disabled=!matches.length;
    reset.hidden=!topic.value&&!search.value;
    count.textContent=matches.length===1?'1 quote':shown.length+' of '+matches.length+' quotes';
    if(append&&shown[start])$('.q-open',shown[start].el).focus();
  }
  function onFilter(){limit=step;draw();remember()}
  function shuffle(previous){
    if(!matches.length)return;
    const pool=matches.length===1?matches:matches.filter(x=>x.n!==(previous||lastRandom));
    const q=pool[Math.floor(Math.random()*pool.length)];
    lastRandom=q.n;openCard(q.n,q.t,matches.length>1?shuffle:null);
  }
  more.onclick=()=>{limit+=step;draw(true);remember()};
  search.addEventListener('input',onFilter);topic.addEventListener('change',onFilter);
  reset.onclick=()=>{search.value='';topic.value='';onFilter();search.focus()};
  random.onclick=()=>shuffle();random.setAttribute('aria-haspopup','dialog');
  data.forEach(x=>x.el.hidden=true);draw();filter.hidden=false;remember();
})();
