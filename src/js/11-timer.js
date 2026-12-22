/* ---------- Timer, Ton, Display an ---------- */
const T={end:0,dur:0,iv:null,done:false};
let actx=null,wl=null;
function unlockAudio(){try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();actx.resume()}catch(e){}}
function beep(){try{unlockAudio();[0,.35].forEach(o=>{const os=actx.createOscillator(),g=actx.createGain();os.frequency.value=880;os.connect(g);g.connect(actx.destination);const t=actx.currentTime+o;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.4,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.28);os.start(t);os.stop(t+.3)})}catch(e){}try{navigator.vibrate&&navigator.vibrate([250,120,250])}catch(e){}}
function startRest(sec){T.dur=sec;T.end=Date.now()+sec*1000;T.done=false;$('#timer').classList.remove('hidden','end');document.body.classList.add('timing');clearInterval(T.iv);T.iv=setInterval(tick,250);tick()}
function tick(){const left=Math.max(0,(T.end-Date.now())/1000),s=Math.ceil(left);$('#tleft').textContent=`${Math.floor(s/60)}:${p2(s%60)}`;$('#tfill').style.width=`${T.dur?Math.min(100,left/T.dur*100):0}%`;
 if(left<=0&&!T.done){T.done=true;$('#timer').classList.add('end');beep();setTimeout(()=>{if(T.done)stopTimer()},5000)}}
function stopTimer(){clearInterval(T.iv);T.done=false;$('#timer').classList.add('hidden');document.body.classList.remove('timing')}
async function wake(){try{if('wakeLock' in navigator&&S.active&&!document.hidden)wl=await navigator.wakeLock.request('screen')}catch(e){}}
function relWake(){try{wl&&wl.release()}catch(e){}wl=null}
