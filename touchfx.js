(() => {
  'use strict';
  const SR = 24000;
  const tau = 2 * Math.PI;
  const bounded = (x,lo,hi) => Math.min(hi,Math.max(lo,x));
  const scale = [196,220,261.63,293.66,329.63,392,440,523.25,587.33,659.26,784,880];

  // Minimum separation (ms), reference vibration duration (ms), peak audio level.
  // Browser vibration intensity cannot be set directly. Three tactile settings
  // therefore scale pulse duration and the more deliberate double impacts.
  const touch = {
    pop:[16,19,.32], up:[16,13,.25], tick:[32,8,.18], tap:[44,11,.20],
    switch:[31,20,.29], button:[29,15,.26], dial:[25,8,.17], zip:[19,7,.16],
    spin:[37,6,.12], bead:[24,12,.245], grip:[65,10,.125], release:[53,9,.14],
    drop:[58,12,.22], ripple:[89,6,.095], pencil:[55,5,.075], lava:[108,17,.22],
    pluck:[42,12,.185], sand:[68,6,.095], gel:[70,19,.255], knead:[95,9,.105],
    unstick:[64,12,.16], done:[200,45,.185]
  };

  // A small library of impulse responses synthesized on the first gesture.
  // Samples are shared across subsequent taps. No audio files or network calls.
  function sample(ctx,kind,variant) {
    const length = {
      done:1.26, pluck:1.63, lava:.41, gel:.26, unstick:.21,
      knead:.19, drop:.31, ripple:.20, pencil:.145, sand:.165
    }[kind] || .17;
    const track=ctx.createBuffer(1,Math.ceil(SR*length),SR);
    const out=track.getChannelData(0);
    let state=91542 + 734*variant;
    const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
    // Damped body mode. A fast initial pitch excursion models elastic
    // deformation (negative) or the pressure change in a rising bubble.
    function mode(hz,decay,amp,delay=0,sweep=0,sweepTime=.012,attack=.00065) {
      const i0=Math.floor(delay*SR),end=Math.min(out.length,i0+Math.ceil(decay*SR*7));
      const fall=Math.exp(-1/(decay*SR)), settle=Math.exp(-1/(SR*sweepTime));
      const speed=tau*hz/SR;
      let phase=0,delta=sweep*tau/SR;
      for(let i=i0;i<end;i++) {
        phase+=speed+delta;delta*=settle;
        out[i]+=Math.sin(phase)*amp*Math.min(1,(i-i0)/(SR*attack));
        amp*=fall;
      }
    }
    function grit(low,high,decay,amp,delay=0,rise=.0006) {
      const a=1-Math.exp(-tau*high/SR),b=1-Math.exp(-tau*low/SR);
      const i0=Math.floor(SR*delay),end=Math.min(out.length,i0+Math.ceil(decay*SR*7));
      const fall=Math.exp(-1/(decay*SR));
      let fast=0,slow=0;
      for(let i=i0;i<end;i++) {
        const sample=rand()*2-1;
        fast+=a*(sample-fast);slow+=b*(sample-slow);
        out[i]+=(fast-slow)*amp*Math.min(1,(i-i0)/(SR*rise));amp*=fall;
      }
    }
    function strike(f,delay,amp,decay,bright=.36) {
      mode(f,decay,amp,delay,.038*f,.003);
      mode(f*2.39,decay*.52,amp*bright,delay);
      mode(f*3.82,decay*.305,amp*bright*.62,delay);
      grit(650,5200,.002,amp*.51,delay);
    }
    function bubble(f,delay,amp,time) {
      mode(f,time,amp,delay,-f*.56,.021,.0021);
      mode(f*1.94,time*.47,amp*.165,delay,-f*.64,.012);
      grit(300,2000,.007,amp*.26,delay);
    }
    switch(kind) {
      case 'pluck': {
        // Karplus–Strong loop. Interpolating adjacent samples gives the
        // fractional delay needed for tuning and damps upper harmonics.
        const f=variant?392:196, period=Math.floor(SR/f), fraction=SR/f-period;
        const ring=new Float32Array(period);
        const pick=.22, loss= Math.exp(-1/(f*.35));
        let filtered=0;
        for(let i=0;i<period;i++) {
          const u=i/period;
          filtered=.6*filtered+.4*(rand()*2-1);
          ring[i]=Math.sin(tau*u)*.46+(u<pick?u/pick:(1-u)/(1-pick))-.5+.26*filtered;
        }
        let dc=0,previous=ring[period-1];
        for(let i=0;i<out.length;i++) {
          const k=i%period,value=ring[k];
          ring[k]=loss*(value+(previous-value)*fraction);previous=value;
          dc+=.008*(value-dc);
          out[i]=(value-dc)*Math.min(1,i/(.004*SR));
        }
        mode(f,.285,.28,0,f*.006,.023,.005);
        mode(f*2,.115,.115,0,3,.023,.008);
        grit(600,2800,.009,.14);
        break;
      }
      case 'switch':
        strike(variant?574:384,0,.62,.007,.42);
        strike(variant?935:693,variant?.011:.015,.94,.009,.51);
        mode(186,.016,.43,.01);
        break;
      case 'button':
        strike(variant?308:390,0,.97,.014,.21);
        strike(variant?781:602,.006,.42,.005);
        mode(148,.021,.33,.003,76);
        break;
      case 'dial':
        strike(712,0,1,.007,.55);
        strike(1075,.005,.32,.0034);
        break;
      case 'zip':
        strike(882,0,.78,.0047,.46);
        strike(1160,.006,.34,.0028,.57);
        grit(800,4900,.009,.74);
        break;
      case 'spin':
        grit(250,2200,.017,.74,0,.002);
        mode(329,.009,.19);
        mode(1140,.006,.10);
        break;
      case 'bead':
        strike(610,0,.9,.011,.39);
        strike(849,.005,.38,.007,.27);
        mode(216,.02,.56,.001,75);
        break;
      case 'grip': case 'release':
        strike(kind==='grip'?204:284,0,.86,.011,.17);
        grit(260,1320,.016,.88);
        break;
      case 'pop':
        mode(147,.022,.92,0,428,.006);
        mode(291,.014,.47,.003,392,.005);
        strike(752,.0003,.25,.0037);
        break;
      case 'up':
        mode(506,.018,.8,0,-305,.009);
        mode(211,.022,.43,.002,130);
        strike(865,.001,.21,.004);
        break;
      case 'drop':
        bubble(672,.002,.81,.039);
        bubble(987,.041,.33,.027);
        mode(184,.016,.54);
        break;
      case 'ripple':
        bubble(598,0,.58,.02);
        bubble(816,.033,.23,.016);
        grit(240,1500,.033,.91,0,.006);
        break;
      case 'lava':
        bubble(284,0,.83,.063);
        bubble(443,.093,.37,.038);
        mode(126,.063,.6,0,44,.03);
        break;
      case 'gel': case 'knead': case 'unstick': {
        const wet=kind==='unstick';
        mode(wet?312:153,.034,.95,0,wet?-155:227,.018,.0025);
        mode(wet?480:248,.022,.32,.004,wet?-204:202,.009,.002);
        bubble(wet?754:458,.032,.24,.018);
        grit(130,1230,.022,.39,0,.003);
        break;
      }
      case 'sand':
        grit(410,2440,.043,.66,0,.009);
        for(let i=0;i<18;i++)mode(680+rand()*1730,.004,.11,.094*rand());
        break;
      case 'pencil':
        grit(580,3350,.041,.55,0,.016);
        for(let i=0;i<13;i++)grit(240,1620,.004,.82,.078*rand(),.0012);
        break;
      case 'done':
        [392,493.88,587.33].forEach((hz,i)=>{
          mode(hz,.157,.78,.17*i,0,.012,.014);
          mode(hz*2,.083,.15,.17*i,0,.012,.009);
        });
        break;
      default:
        strike(kind==='tick'?692:385,0,.76,.011,.23);
        mode(224,.014,.27,.002);
    }
    let peak=.001;
    for(let i=0;i<out.length;i++)peak=Math.max(peak,Math.abs(out[i]));
    for(let i=0;i<out.length;i++)out[i]*=Math.min(1,(out.length-i-1)/140)/peak;
    return track;
  }

  window.createTouchFX=function(prefs,toast,onFailure) {
    const cache=new Map(),voices=new Set(),recent=new Map();
    let ctx=null,bus=null,limiter=null,resuming=false,vibWarned=false,audioWarned=false;
    let lastBuzz=-Infinity,vibUntil=0,lastFX=-Infinity;
    const supportsBuzz=typeof navigator.vibrate==='function';
    const level=()=>bounded(Number(prefs.level)||0,0,100)/100;
    function fade(voice){
      const t=ctx.currentTime;
      voice.amp.gain.setTargetAtTime(0,t,.005);
      voice.source.stop(t+.038);
      voices.delete(voice);
    }
    const stopAudio=()=>{
      if(ctx)for(const voice of voices)fade(voice);
    };
    function stopBuzz(){
      if(vibUntil>performance.now()&&supportsBuzz)try{navigator.vibrate(0)}catch{}
      vibUntil=0;
    }
    function stopFeedback(){
      stopAudio();stopBuzz();recent.clear();lastFX=lastBuzz=-Infinity;
    }
    function refreshFeedback(){
      if(!prefs.buzz)stopBuzz();
      if(bus)bus.gain.setTargetAtTime(prefs.sound?level():0,ctx.currentTime,.009);
      if(!prefs.sound)stopAudio();
    }
    function unavailable(){
      prefs.sound=false;
      if(!audioWarned){
        audioWarned=true;
        toast('Browseren kunne ikke afspille lydeffekter.');
      }
      onFailure?.();
    }
    function prepareAudio(){
      if(!prefs.sound)return;
      try{
        if(!ctx||ctx.state==='closed'){
          const Audio=window.AudioContext||window.webkitAudioContext;
          ctx=new Audio({latencyHint:'interactive'});
          bus=ctx.createGain();bus.gain.value=level();
          // Gentle overload protection during a fast strum or a multi-touch chord.
          if(ctx.createDynamicsCompressor){
            limiter=ctx.createDynamicsCompressor();
            limiter.threshold.value=-8;limiter.knee.value=3;limiter.ratio.value=12;
            limiter.attack.value=.001;limiter.release.value=.093;
            bus.connect(limiter);limiter.connect(ctx.destination);
          }else bus.connect(ctx.destination);
          voices.clear();
        }
        if((ctx.state==='suspended'||ctx.state==='interrupted')&&!resuming){
          resuming=true;
          const current=ctx;
          current.resume().catch(()=>{if(ctx===current&&!document.hidden)unavailable()})
            .finally(()=>{if(ctx===current)resuming=false});
        }
      }catch{unavailable()}
    }
    function vibrate(type,duration,force,now){
      if(!prefs.buzz||!supportsBuzz||document.hidden)return;
      const done=type==='done';
      if(!done&&(now-lastBuzz<54||now<vibUntil))return;
      const intensity=bounded(Math.round(Number(prefs.haptic??1)),0,2);
      const pulse=bounded(Math.round(duration*[.57,1,1.56][intensity]*(.48+force*.84)),4,63);
      const pattern=done?[pulse,72,pulse]:intensity>0&&type==='switch'?
        [Math.round(pulse*.57),19,Math.round(pulse*.73)]:pulse;
      lastBuzz=now;
      let accepted=false;
      try{accepted=navigator.vibrate(pattern)!==false}catch{}
      if(accepted)vibUntil=now+(Array.isArray(pattern)?pattern.reduce((a,b)=>a+b,0):pulse);
      else if(!vibWarned){vibWarned=true;toast('Browseren tillod ikke vibration.')}
    }
    function feedback(kind='tap',index=0,strength=.65){
      if(!prefs.sound&&!prefs.buzz)return;
      const type=Object.hasOwn(touch,kind)?kind:'tap';
      if(document.hidden&&type!=='done')return;
      const i=bounded(Math.round(Number(index)||0),0,11);
      const force=bounded(Number.isFinite(strength)?strength:.65,0,1);
      if(!force)return;
      const now=performance.now(),[cooldown,pulse,volume]=touch[type];
      const musical=type==='pluck',finished=type==='done';
      const key=musical||['pop','up','bead','button','switch'].includes(type)?type+i:type;
      if(now-(recent.get(key)??-Infinity)<cooldown||(!musical&&!finished&&now-lastFX<8))return;
      recent.set(key,now);
      if(!musical&&!finished)lastFX=now;
      vibrate(type,pulse,force,now);
      if(!prefs.sound||level()<=0)return;
      prepareAudio();
      if(!ctx||!prefs.sound)return;
      try{
        // Retire the oldest tail gently so a fast second strum remains audible.
        if(voices.size>=18)fade(voices.values().next().value);
        const variant=musical?Number(i>=5):type==='switch'||type==='button'?i%2:0;
        const id=type+variant;
        if(!cache.has(id))cache.set(id,sample(ctx,type,variant));
        const source=ctx.createBufferSource(),amp=ctx.createGain();
        source.buffer=cache.get(id);
        const speed=musical?scale[i]/scale[variant?5:0]:
          finished?1:1+.018*(i-3.5)+.058*(force-.6)+.026*(Math.random()-.5);
        source.playbackRate.value=speed;
        const weight=finished?1:Math.sqrt(.11+.89*force)/Math.sqrt(1+.22*voices.size);
        amp.gain.value=volume*weight;
        source.connect(amp);amp.connect(bus);
        const voice={source,amp};
        source.onended=()=>{
          source.disconnect();amp.disconnect();voices.delete(voice);
        };
        // Offset simultaneous strings minimally, keeping distinct attacks.
        const strum=musical?Math.min(voices.size,7)*.0035:0;
        source.start(ctx.currentTime+strum);
        voices.add(voice);
      }catch{unavailable()}
    }
    window.addEventListener('pagehide',()=>{
      stopFeedback();
      bus?.disconnect();
      limiter?.disconnect();
      if(ctx&&ctx.state!=='closed')ctx.close().catch(()=>{});
      ctx=bus=limiter=null;
      resuming=false;
    });
    return {feedback,pluck:(i,strength)=>feedback('pluck',i,strength),
      stopFeedback,prepareAudio,refreshFeedback};
  };
})();
