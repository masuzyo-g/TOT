// Original synthesized ambience; no external assets or network required.
(() => {
 const button=document.querySelector('#mute'), pause=document.querySelector('#pause');
 const scenes=[...document.querySelectorAll('.scene')];
 let ctx, master, tracks=[], muted=true, paused=false, current=-1;
 const profiles=[ [174,261,0.12,650],[110,165,0.24,950],[65,98,0.45,500],[82,123,0.38,380],[130,196,0.18,1100],[98,147,0.20,1500],[146,220,0.14,800] ];
 function init(){
  ctx=new (window.AudioContext||window.webkitAudioContext)(); master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
  const length=ctx.sampleRate*8, buffer=ctx.createBuffer(1,length,ctx.sampleRate), data=buffer.getChannelData(0);let v=0;
  for(let i=0;i<length;i++){v=(v+0.035*(Math.random()*2-1))/1.035;data[i]=v*3;}
  tracks=profiles.map(([f,g,n,cut],i)=>{
   const out=ctx.createGain();out.gain.value=0;out.connect(master);
   const noise=ctx.createBufferSource();noise.buffer=buffer;noise.loop=true;const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=cut;const ng=ctx.createGain();ng.gain.value=n;noise.connect(filter).connect(ng).connect(out);noise.start();
   [f,g].forEach((freq,j)=>{const osc=ctx.createOscillator(), amp=ctx.createGain();osc.type='sine';osc.frequency.value=freq;amp.gain.value=j?0.035:0.055;osc.connect(amp).connect(out);osc.start();});
   const pulse=ctx.createOscillator(), depth=ctx.createGain();pulse.frequency.value=[0.18,1.8,5.2,0.12,0.35,2,0.25][i];depth.gain.value=n*0.35;pulse.connect(depth).connect(ng.gain);pulse.start();return out;
  });
 }
 function fade(param,value,time){const now=ctx.currentTime; if(param.cancelAndHoldAtTime)param.cancelAndHoldAtTime(now);else {param.cancelScheduledValues(now);param.setValueAtTime(param.value,now);}param.linearRampToValueAtTime(value,now+time);}
 function update(){let i=0;scenes.forEach((s,j)=>{if(s.getBoundingClientRect().top<innerHeight*.45)i=j;});if(!ctx||i===current)return;current=i;tracks.forEach((t,j)=>fade(t.gain,j===i?1:0,1.5));}
 function sync(){if(ctx)fade(master.gain,muted||paused?0:0.65,0.35);button.textContent=muted?'Muted · enable sound':'Sound on';button.setAttribute('aria-pressed',String(muted));}
 button.addEventListener('click',async()=>{try{if(!ctx)init();await ctx.resume();muted=!muted;update();sync();}catch(e){button.textContent='Audio unavailable';console.warn(e);}});
 pause.addEventListener('click',()=>{paused=document.documentElement.classList.contains('paused');sync();});
 addEventListener('scroll',update,{passive:true});addEventListener('resize',update);button.textContent='Muted · enable sound';
})();
