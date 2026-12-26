'use strict';
// A tiny local preview keeps animation going while the first actual use pulls the full layer.
async function hallLayers(cache,names,initial,progress,refresh=()=>{}){
  const decode=url=>new Promise((ok,fail)=>{
    const img=new Image();img.onload=()=>ok(img);img.onerror=()=>fail(Error(url));img.src=url;
  });
  let loaded=0;
  await Promise.all(names.map(async id=>{
    const url='art/'+id+'.webp';
    if(initial.includes(id)){
      cache[id]=await decode(url);progress(++loaded/initial.length);return;
    }
    let img=await decode(hallPreview[id]),pending=false;
    Object.defineProperty(cache,id,{configurable:true,enumerable:true,get(){
      if(!pending){
        pending=true;
        decode(url).then(pic=>{
          Object.defineProperty(cache,id,{value:pic,enumerable:true,configurable:true});
          refresh();
        }).catch(()=>setTimeout(()=>{pending=false},4000));
      }
      return img;
    }});
  }));
}
