(() => {
 const button=document.querySelector('#mute'), pause=document.querySelector('#pause'), scenes=[...document.querySelectorAll('.scene')];
 const names=['intro','prehistoic','native','medieval','modern','world','outro'];
 const tracks=names.map(n=>{const a=new Audio('audio/'+n+'.mp3');a.loop=true;a.preload='auto';a.volume=0;return a;});
 let muted=true, active=-1, pending=-1, firstIntro=true, frame=0, generation=0, retry=0, debounce=0;
 const selected=()=>{let i=0;scenes.forEach((s,j)=>{if(s.getBoundingClientRect().top<innerHeight*.45)i=j});return Math.max(0,i-1)};
 const paused=()=>document.documentElement.classList.contains('paused');
 const enabled=()=>!muted&&!paused();
 function sync(){button.textContent=muted?'Muted · enable sound':'Sound on';button.setAttribute('aria-pressed',String(muted));}
 function stop(){++generation;pending=-1;cancelAnimationFrame(frame);clearTimeout(retry);tracks.forEach(a=>a.pause());}
 function update(force=false){
  if(!enabled()){stop();return;}
  const next=selected();if(!force&&(next===pending||(next===active&&pending===-1&&!tracks[next].paused)))return;
  const token=++generation;clearTimeout(retry);cancelAnimationFrame(frame);pending=next;
  const a=tracks[next];if(next!==active){a.volume=0;try{a.currentTime=0}catch{}}
  // Keep the audible track alive until the incoming track actually plays.
  tracks.forEach((t,i)=>{if(i!==active&&i!==next)t.pause()});
  if(active>=0&&active!==next){const old=tracks[active];old.volume=.65;if(old.paused)old.play().catch(()=>{});}
  a.play().then(()=>{
   if(token!==generation){if(!enabled()||(active!==next&&pending!==next))a.pause();return;}
   if(!enabled()){stop();return;}
   pending=-1;active=next;const duration=next===0&&firstIntro?8000:1500;if(next===0)firstIntro=false;
   const start=performance.now(), volumes=tracks.map(t=>t.volume);
   function tick(now){if(token!==generation)return;const p=Math.min(1,(now-start)/duration);tracks.forEach((t,i)=>{t.volume=volumes[i]+((i===next?.65:0)-volumes[i])*p});if(p<1)frame=requestAnimationFrame(tick);else tracks.forEach((t,i)=>{if(i!==next)t.pause()});}
   frame=requestAnimationFrame(tick);
  }).catch(()=>{if(token!==generation)return;pending=-1; if(next!==active)a.pause();retry=setTimeout(()=>update(true),1200);});
 }
 function schedule(){clearTimeout(debounce);debounce=setTimeout(()=>update(),100);}
 button.addEventListener('click',()=>{muted=!muted;sync();update(true)});
 pause.addEventListener('click',()=>update(true));
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);
 // Recover from mobile media interruptions without changing the mute preference.
 tracks.forEach((a,i)=>a.addEventListener('pause',()=>{if(enabled()&&i===active&&pending===-1){clearTimeout(retry);retry=setTimeout(()=>update(),250);}}));
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&enabled())update();});
 document.addEventListener('pointerup',()=>{if(enabled()&&(pending!==-1||active!==selected()||tracks[selected()].paused))update(true);});
 sync();
})();
