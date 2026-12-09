(() => {
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!AC||location.protocol==='file:'){const s=document.createElement('script');s.src='audio-legacy.js?v=22';document.head.append(s);return;}
 const button=document.querySelector('#mute'), pause=document.querySelector('#pause'), scenes=[...document.querySelectorAll('.scene')];
 const names=['intro','prehistoic','native','medieval','modern','world','outro'];
 let ctx, master, muted=true, active=null, desired=-1, generation=0, timer, retry, firstIntro=true;
 const cache=new Map(), voices=new Set();
 const enabled=()=>!muted&&!document.documentElement.classList.contains('paused');
 const selected=()=>{let i=0;scenes.forEach((s,j)=>{if(s.getBoundingClientRect().top<innerHeight*.45)i=j});return Math.max(0,i-1)};
 function sync(){button.textContent=muted?'Muted · enable sound':'Sound on';button.setAttribute('aria-pressed',String(muted));}
 function init(){if(ctx)return;ctx=new AC();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);}
 function load(i){if(!cache.has(i)){const p=fetch('audio/'+names[i]+'.mp3').then(r=>{if(!r.ok)throw Error('Audio HTTP '+r.status);return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).catch(e=>{cache.delete(i);throw e});cache.set(i,p);}return cache.get(i);}
 function gain(v,target,duration){const now=ctx.currentTime,p=v.gain.gain;if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(now);else{const val=p.value;p.cancelScheduledValues(now);p.setValueAtTime(val,now);}p.linearRampToValueAtTime(target,now+duration);}
 function retire(v){if(v.retiring)return;v.retiring=true;gain(v,0,1.5);v.source.stop(ctx.currentTime+1.55);}
 async function update(){if(!ctx||!enabled())return;const i=selected();if(active?.i===i){if(desired!==i){++generation;desired=i;}return;}if(desired===i)return;desired=i;const token=++generation;clearTimeout(retry);
 try{const buffer=await load(i);if(token!==generation||!enabled())return;const source=ctx.createBufferSource(),g=ctx.createGain();source.buffer=buffer;source.loop=true;g.gain.value=0;source.connect(g);g.connect(master);const v={i,source,gain:g,retiring:false};source.onended=()=>{voices.delete(v);source.disconnect();g.disconnect();};source.start();voices.add(v);for(const old of voices)if(old!==v)retire(old);active=v;gain(v,.65,i===0&&firstIntro?8:1.5);if(i===0)firstIntro=false;
 // Predecode the next chapter without interrupting the current one.
 if(i+1<names.length)load(i+1).catch(()=>{});
 }catch(e){if(token!==generation)return;desired=-1;retry=setTimeout(update,1500);console.warn('Soundtrack transition will retry',e);}}
 function resume(){if(!enabled())return;try{init();master.gain.value=1;ctx.resume().catch(()=>{});update();}catch(e){console.warn('Audio initialization failed',e);}}
 function suspend(){++generation;desired=-1;clearTimeout(retry);if(ctx){master.gain.value=0;ctx.suspend().catch(()=>{});}}
 button.addEventListener('click',()=>{muted=!muted;sync();if(enabled())resume();else suspend();});
 pause.addEventListener('click',()=>{if(enabled())resume();else suspend();});
 function schedule(){clearTimeout(timer);timer=setTimeout(update,100);}
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&enabled())resume();});
 document.addEventListener('pointerup',()=>{if(enabled()&&ctx?.state!=='running')resume();});
 sync();
})();
