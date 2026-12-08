(()=>{
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const stages=[...document.querySelectorAll('.depth-stage')];
let t=0,last=0;
function frame(now){const dt=Math.min(50,now-(last||now));last=now;const paused=document.documentElement.classList.contains('paused')||reduced.matches;if(!paused)t+=dt/1000;for(const s of stages){const r=s.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)continue;const p=paused?0:Math.max(-1,Math.min(1,(innerHeight/2-r.top-r.height/2)/innerHeight));s.style.setProperty('--pan',`${p*45}px`);s.style.setProperty('--near',`${p*90}px`);s.style.setProperty('--angle',`${t*24}deg`);s.style.setProperty('--bob',`${Math.sin(t*2)*7}px`);s.style.setProperty('--sway',`${Math.sin(t*1.4)*5}deg`);s.style.setProperty('--orbit',`${t*18}deg`);}requestAnimationFrame(frame)}requestAnimationFrame(frame);
})();
