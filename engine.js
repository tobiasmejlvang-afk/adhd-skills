(() => {
 'use strict';
 // The only remote requests are for the selected public weights and two pinned runtime files.
 const CDN='https://cdn.jsdelivr.net/npm/@wllama/wllama@2.3.7/esm/';
 const models={
   mini:['0.6','50968a4468ef4233ed78cd7c3de230dd1d61a56b',396705472],
   plus:['1.7','d7f544eead698dbd1f15126ef60b45a1e1933222',1107409472]
 };
 const CACHE='pusterum-local-model-1';
 const bundle=[
  [CDN+'index.min.js','sha384-+4DJU6htI4KjZoKdjVTdObpJ4tfcHH9Dw8D/ZrEynu4q9PXpR/zQhxF4napG6mVX'],
  [CDN+'single-thread/wllama.wasm','sha384-lTFTQBnNESuGBGlLKgvQwMjIOfLze+rkddHsbPjPCgMqcvX/bsrH3yqVnzru6rJp']
 ];
 const resource=k=>{
   const [b,rev,size]=models[k],name='Qwen3-'+b+'B';
   return ['https://huggingface.co/unsloth/'+name+'-GGUF/resolve/'+rev+'/'+name+'-Q4_K_M.gguf',size];
 };
 async function storage(){try{return await caches.open(CACHE)}catch{return null}}
 async function runtime(file,cache,signal){
   const [url,hash]=file;
   const source=(await cache?.match(url))||await fetch(url,{signal,integrity:hash,credentials:'omit',referrerPolicy:'no-referrer'});
   if(!source.ok)throw Error('runtime');
   const blob=await source.blob();
   const digest=await crypto.subtle.digest('SHA-384',await blob.arrayBuffer());
   if(hash!=='sha384-'+btoa(String.fromCharCode(...new Uint8Array(digest))))throw Error('integrity');
   try{await cache?.put(url,new Response(blob))}catch{}
   return URL.createObjectURL(blob);
 }
 async function weights(choice,cache,progress,signal){
   const [url,expected]=resource(choice);
   const saved=await cache?.match(url);
   if(saved){const blob=await saved.blob();if(blob.size===expected)return blob;await cache.delete(url)}
   const response=await fetch(url,{signal,credentials:'omit',referrerPolicy:'no-referrer'});
   if(!response.ok)throw Error('model '+response.status);
   let count=0;
   const meter=new TransformStream({transform(chunk,controller){
      count+=chunk.length;
      progress(Math.floor(100*count/expected));
      controller.enqueue(chunk);
   }});
   const file=await new Response(response.body.pipeThrough(meter)).blob();
   if(file.size!==expected)throw Error('incomplete');
   if(await file.slice(0,4).text()!=='GGUF')throw Error('model format');
   signal.throwIfAborted();
   try{await cache?.put(url,new Response(file))}catch{}
   return file;
 }
 const safe=s=>s.replace(/<\||\|>|<\/?think>/gi,' ');
 const modes=['Byg videre på idéen. Giv et konkret forslag og stil ét nysgerrigt spørgsmål.','Giv to uventede, meget forskellige muligheder. Brug konkrete eksempler.','Find én udfordring i idéen. Foreslå, hvordan jeg kan afprøve en løsning.','Foreslå ét forsøg på ti minutter.'];
 const clean=text=>text.replace(/<think>[\s\S]*?(<\/think>|$)/gi,'').replace(/<\/?think>|<\|.*?\|>/gi,'').trim();
 window.newIdeaEngine=()=>{
   let local=null,kind='';
   const release=async()=>{const old=local;kind='';local=null;try{await old?.exit()}catch{}};
   async function load(choice,signal,onProgress){
     if(local&&kind===choice)return;
     await release();
     const cache=await storage();
     let js,wasm,runner;
     try{
       js=await runtime(bundle[0],cache,signal);
       const {Wllama}=await import(js);
       wasm=await runtime(bundle[1],cache,signal);
       const model=await weights(choice,cache,onProgress,signal);
       signal.throwIfAborted();onProgress(101);
       runner=new Wllama({'single-thread/wllama.wasm':wasm},{logger:{log(){},warn(){},error(){},debug(){}}});
       await runner.loadModel([model],{n_ctx:2048,n_threads:1,n_batch:128});
       signal.throwIfAborted();local=runner;kind=choice;
     }catch(e){try{await runner?.exit()}catch{}throw e}
     finally{if(js)URL.revokeObjectURL(js);if(wasm)URL.revokeObjectURL(wasm)}
   }
   async function answer(history,mode,signal,show){
     if(!local)throw Error('missing');
     const system='Du er Glød. Svar direkte på brugerens sidste spørgsmål på dansk i 2 korte sætninger. Giv konkrete, kreative idéer. Ingen sundhedsråd eller farlige anvisninger. '+modes[mode];
     const part=(role,t)=>'<|im_start|>'+role+'\n'+safe(t)+'<|im_end|>\n';
     let recent=history.slice(-7);
     if(recent[0].role!=='user')recent=recent.slice(1);
     let prompt='';
     while(recent.length){
       prompt=part('system',system)+recent.map(({role,text},i)=>part(role,text.slice(0,i===recent.length-1?1200:480))).join('')+'<|im_start|>assistant\n<think>\n\n</think>\n\n';
       if((await local.tokenize(prompt,true)).length<1750)break;
       if(recent.length===1)throw Error('length');
       recent=recent.slice(2);
     }
     signal.throwIfAborted();
     const response=await local.createCompletion(prompt,{nPredict:kind==='mini'?112:156,abortSignal:signal,useCache:true,
       sampling:{temp:mode===1?.67:.38,top_k:20,top_p:.84,penalty_repeat:1.08,penalty_last_n:72},
       onNewToken:(_token,_piece,txt)=>{if(!signal.aborted)show(clean(txt))}
     });
     signal.throwIfAborted();
     let message=clean(response);
     if(!/[.?!…»”"']$/.test(message)){
       const end=Math.max(message.lastIndexOf('. '),message.lastIndexOf('! '),message.lastIndexOf('? '),message.lastIndexOf('.\n'));
       message=end>40?message.slice(0,end+1):message+'…';
     }
     if(!message)throw Error('empty');
     return message;
   }
   return {load,answer,release,ready:()=>kind,clear:async()=>{await release();if('caches' in window)await caches.delete(CACHE)},
     saved:async choice=>!!await (await storage())?.match(resource(choice)[0])};
 };
})();
