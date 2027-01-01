/* Standalone branded card composer, shared by offline build and browser export. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.AAQuoteArt=api;
})(typeof window!=='undefined'?window:globalThis,function(){
  'use strict';
  const ink='#0c0a09',paper='#fff7e7',gold='#ffd733';
  const sizes=Object.freeze({portrait:[1080,1350],square:[1080,1080],landscape:[1200,630]});
  const photos=['/img/home.webp','/img/meet.webp','/img/slide.webp'];
  const photoPath=id=>id==='generated'||id==='sample'?photos[0]:photos[(Number(id)-1)%photos.length];
  const font=(size)=>'900 '+size+'px "AA Condensed"';
  function wrap(ctx,words,width){
    // Minimise raggedness; penalise an unnecessarily lonely final word.
    const n=words.length, dp=new Array(n+1).fill(Infinity), next=new Array(n+1);dp[n]=0;
    for(let i=n-1;i>=0;i--){
      let line='';
      for(let j=i;j<n;j++){
        line+=(j===i?'':' ')+words[j];
        const w=ctx.measureText(line).width;
        if(w>width)break;
        const slack=(width-w)/width;
        const price=(j===n-1?0.15:1)*slack*slack+(j===n-1&&j===i&&n>4?0.35:0)+0.07+dp[j+1];
        if(price<dp[i]){dp[i]=price;next[i]=j+1}
      }
    }
    if(!Number.isFinite(dp[0]))return null;
    const lines=[];for(let i=0;i<n;i=next[i])lines.push(words.slice(i,next[i]).join(' '));
    return lines;
  }
  function fit(ctx,text,width,height,max,min){
    for(let size=max;size>=min;size--){
      ctx.font=font(size);
      const lines=wrap(ctx,text.split(/\s+/),width);
      const step=Math.round(size*1.09);
      if(lines && lines.length*step<=height)return {size,lines,step};
    }
    throw new Error('Quote will not fit without clipping: '+text);
  }
  function crop(ctx,img,x,y,w,h,ax=0.5,ay=0){
    const iw=img.naturalWidth||img.width, ih=img.naturalHeight||img.height;
    if(!iw||!ih)throw new Error('Portrait artwork unavailable');
    const scale=Math.max(w/iw,h/ih),sw=w/scale,sh=h/scale;
    ctx.drawImage(img,(iw-sw)*ax,(ih-sh)*ay,sw,sh,x,y,w,h);
  }
  function wordmark(ctx,x,y,size){
    ctx.textBaseline='alphabetic';
    ctx.font=font(size);ctx.fillStyle=paper;
    ctx.fillText('ATHEIST',x,y+size);
    ctx.font='italic 900 '+Math.round(size*1.31)+'px "AA Italic"';
    ctx.fillStyle=gold;ctx.fillText('ADAM',x,y+size*2.22);
    ctx.fillRect(x,y+size*2.37,size*3.2,Math.max(4,size*.065));
  }
  function compose(canvas,img,{id,text,format='portrait'}){
    if((id!=='generated'&&id!=='sample'&&!/^[0-9]{3}$/.test(String(id)))||typeof text!=='string'||!text.trim())throw new Error('Invalid quote');
    if(!Object.prototype.hasOwnProperty.call(sizes,format))throw new Error('Unknown format');
    const [w,h]=sizes[format];canvas.width=w;canvas.height=h;
    const ctx=canvas.getContext('2d');ctx.fillStyle=ink;ctx.fillRect(0,0,w,h);ctx.textAlign='left';ctx.textBaseline='alphabetic';
    let x,y,width,height,max,min;
    if(format==='landscape'){
      crop(ctx,img,640,0,560,h,1,0);
      let g=ctx.createLinearGradient(640,0,820,0);g.addColorStop(0,ink);g.addColorStop(1,'rgba(12,10,9,0)');
      ctx.fillStyle=g;ctx.fillRect(640,0,180,h);
      g=ctx.createLinearGradient(0,480,0,h);g.addColorStop(0,'rgba(12,10,9,0)');g.addColorStop(1,ink);ctx.fillStyle=g;ctx.fillRect(640,480,560,150);
      ctx.font=font(39);ctx.fillStyle=paper;ctx.fillText('ATHEIST',44,61);ctx.fillStyle=gold;ctx.fillText('ADAM',197,61);ctx.fillRect(44,73,245,4);
      x=44;y=105;width=622;height=432;max=76;min=38;
    }else{
      const photoH=format==='portrait'?590:440;
      crop(ctx,img,0,0,w,photoH,0.95,0);
      const g=ctx.createLinearGradient(0,photoH*.60,0,photoH);
      g.addColorStop(0,'rgba(12,10,9,0)');g.addColorStop(1,ink);ctx.fillStyle=g;ctx.fillRect(0,Math.floor(photoH*.60),w,Math.ceil(photoH*.4)+1);
      wordmark(ctx,68,format==='portrait'?105:64,format==='portrait'?82:72);
      x=68;y=photoH-9;width=w-136;height=h-y-133;max=format==='portrait'?108:88;min=49;
    }
    const fitted=fit(ctx,text.trim(),width,height,max,min);
    ctx.font=font(fitted.size);
    const block=fitted.lines.length*fitted.step;
    const start=y+(height-block)/2+Math.round(fitted.size*.85);
    fitted.lines.forEach((line,i)=>{ctx.fillStyle=i===fitted.lines.length-1?gold:paper;ctx.fillText(line,x,start+i*fitted.step)});
    const footY=h-(format==='landscape'?35:56);
    ctx.font='600 '+(format==='landscape'?27:38)+'px "AA Body"';ctx.fillStyle=paper;ctx.fillText('atheistadam.com',x,footY);
    ctx.font=font(format==='landscape'?32:41);ctx.fillStyle=gold;ctx.textAlign='right';ctx.fillText(id==='sample'?'Sample preview':id==='generated'?'AI-generated':'#'+id,w-x,footY);ctx.textAlign='left';
    const maxLine=Math.max(...fitted.lines.map(line=>{ctx.font=font(fitted.size);return ctx.measureText(line).width}));
    if(maxLine>width+0.5 || start+(fitted.lines.length-1)*fitted.step>h-90)throw Error('Layout bounds failed');
    return {format,width:w,height:h,font:fitted.size,lines:fitted.lines,maxLine,available:width};
  }
  let fonts;
  async function ensureFonts(){
    if(!fonts){
      fonts=Promise.all([
        ['AA Condensed','/fonts/barlow-condensed-latin-900-normal.woff2',{weight:'900'}],
        ['AA Italic','/fonts/barlow-condensed-latin-900-italic.woff2',{weight:'900',style:'italic'}],
        ['AA Body','/fonts/barlow-latin-600-normal.woff2',{weight:'600'}]
      ].map(async ([family,url,desc])=>{const f=await new FontFace(family,'url('+url+')',desc).load();document.fonts.add(f)})).catch(e=>{fonts=null;throw e});
    }
    return fonts;
  }
  async function renderBlob(id,text,format){
    await ensureFonts();
    const img=new Image();img.src=photoPath(id);await new Promise((resolve,reject)=>{if(img.complete&&img.naturalWidth)resolve();else{img.onload=resolve;img.onerror=()=>reject(new Error('Portrait image not available'))}});
    const canvas=document.createElement('canvas');compose(canvas,img,{id,text,format});
    return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Image export failed')),'image/jpeg',.91));
  }
  // Keep the original entry point for previously cached quote controls.
  async function download(id,text,format){
    const blob=await renderBlob(id,text,format);
    const a=document.createElement('a'),url=URL.createObjectURL(blob);
    try{
      a.href=url;
      a.download='atheist-adam-'+id+'-'+format+'.jpg';
      document.body.append(a);
      a.click();
    }finally{
      a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
    }
    return blob;
  }
  return {sizes,photoPath,compose,renderBlob,download};
});
