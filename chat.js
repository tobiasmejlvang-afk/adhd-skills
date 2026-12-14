(() => {
 'use strict';
 // The credential lives in the current document only. Never reuse local or restored turns.
 window.newGlodChat=()=>{
   let credential='',turns=[],model='';
   const ids={gemma:'google/gemma-4-26b-a4b-it:free',free:'openrouter/free'};
   const disconnect=()=>{credential='';turns=[];model=''};
   const connect=(token,choice)=>{
     if(!Object.hasOwn(ids,choice)||!/^sk-or-[a-zA-Z0-9_-]{10,250}$/.test(token.trim()))return false;
     credential=token.trim();turns=[];model=ids[choice];return true;
   };
   const styles=['Byg videre på idéen. Stil højst ét relevant spørgsmål.','Find to uventede retninger, nummereret 1 og 2.','Giv konstruktivt modspil og foreslå en lille afprøvning.','Giv et konkret første skridt, der kan klares på ti minutter.'];
   const prompt='Du er Glød, en opfindsom, nærværende dansk sparringspartner. Svar kun på naturligt, mundret dansk. Besvar det seneste spørgsmål først. Hold fast i idéens detaljer, brugerens valg, budget og tid. Byg på tidligere svar uden at gentage dem. Skriv kort, helst under 100 ord, i ren tekst uden markdown. Giv ingen diagnoser eller sundhedsråd. Når brugeren ikke beder om andet, gælder dette: ';
   const mistakes={401:'Nøglen blev afvist. Vælg svarform og indsæt en gyldig nøgle.',402:'Der er ingen gratis kapacitet lige nu. Brug Straks eller prøv senere.',403:'Adgang afvist. Tjek dine indstillinger hos OpenRouter.',429:'Den gratis grænse er nået. Prøv senere eller vælg Straks.',408:'Det tog for lang tid. Prøv igen eller vælg Straks.',404:'Modellen er ikke ledig. Prøv et andet gratis valg.',503:'Modellen er optaget. Prøv senere eller vælg Straks.'};
   const clean=s=>s.replace(/<think>[\s\S]*?(<\/think>|$)/gi,'').trim();
   async function answer(text,mode,signal,show){
     if(!model||!credential)throw Error('Vælg en gratis model og indsæt en nøgle.');
     if(!navigator.onLine)throw Error('Du er offline. Vælg Straks for at fortsætte på enheden.');
     const ctrl=new AbortController(),abort=()=>ctrl.abort();
     signal.throwIfAborted();signal.addEventListener('abort',abort,{once:true});
     let idle;const watch=()=>{clearTimeout(idle);idle=setTimeout(abort,45000)};
     watch();
     try{
       const turn={role:'user',content:text};
       const context=turns.length<=10?turns:[...turns.slice(0,2),...turns.slice(-8)];
       const request={model,messages:[{role:'system',content:prompt+styles[mode]},...context,turn],
         temperature:mode===1?.79:.46,max_tokens:480,stream:true,provider:{max_price:{prompt:0,completion:0}},reasoning:{enabled:false}};
       const res=await fetch('https://openrouter.ai/api/v1/chat/completions',{
         method:'POST',credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:ctrl.signal,
         headers:{'Content-Type':'application/json','Authorization':'Bearer '+credential},body:JSON.stringify(request)
       });
       if(!res.ok||!res.body)throw Error(String(res.status));
       let buffer='',out='',end=false,finished=false;
       const reader=res.body.getReader(),decoder=new TextDecoder();
       function consume(line){
         if(!line.startsWith('data:'))return;
         const str=line.slice(5).trim();
         if(!str)return;
         if(str==='[DONE]'){end=true;return}
         const event=JSON.parse(str),choice=event.choices?.[0];
         if(event.error||choice?.finish_reason==='error')throw Error(String(event.error?.code||500));
         const chunk=choice?.delta?.content;
         if(typeof chunk==='string'&&chunk){
           out+=chunk;
           if(out.length>12000)throw Error('size');
           show(clean(out));
         }
         if(choice?.finish_reason)finished=true;
       }
       try{
         while(!end){
           const {value,done}=await reader.read();watch();
           buffer+=decoder.decode(value,{stream:!done});
           const lines=buffer.split(/\r?\n/);buffer=lines.pop();
           for(const line of lines)consume(line);
           if(done){consume(buffer);break}
         }
       }finally{reader.cancel().catch(()=>{})}
       signal.throwIfAborted();
       const result=clean(out);
       if((!end&&!finished)||!result)throw Error('incomplete');
       turns=[...context,turn,{role:'assistant',content:result}];
       return result;
     }catch(e){
       if(signal.aborted)signal.throwIfAborted();
       const message=mistakes[ctrl.signal.aborted?408:e.message];
       throw Error(message||'Svaret blev afbrudt. Tjek forbindelsen eller vælg Straks.');
     }finally{clearTimeout(idle);signal.removeEventListener('abort',abort)}
   }
   return {connect,disconnect,answer,reset:()=>{turns=[]},ready:()=>!!credential};
 };
})();
