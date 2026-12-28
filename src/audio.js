'use strict';
// Trilha e efeitos sintetizados na hora (Web Audio), sem arquivos de som. Narração usa a voz do aparelho.
const Sound=(()=>{
let ac,master,music,fx,crowd,crowdGain,noise,timer=null,step=0,next=0,scene='menu';
const cfg={som:true,musica:true,voz:true};
function init(){
 if(!cfg.som||document.hidden)return;
 try{
  if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();master=ac.createGain();master.connect(ac.destination);music=ac.createGain();fx=ac.createGain();music.connect(master);fx.connect(master);fx.gain.value=.9;
   noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=noise.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){b=(b+.04*(Math.random()*2-1))/1.02;d[i]=Math.random()*2-1}
   crowd=ac.createBufferSource();crowd.buffer=noise;crowd.loop=true;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=620;f.Q.value=.6;crowdGain=ac.createGain();crowdGain.gain.value=0;crowd.connect(f);f.connect(crowdGain);crowdGain.connect(master);crowd.start()}
  ac.resume();master.gain.value=1;setMusic();if(!timer)timer=setInterval(tick,60);
 }catch{}
}
const on=()=>cfg.som&&ac&&ac.state==='running'&&!document.hidden;
function setMusic(){if(music)music.gain.setTargetAtTime(cfg.musica?(scene==='menu'?.5:.2):0,ac.currentTime,.1)}
function tone(f,t,d,v,type='sine',to=null,bus=fx){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(bus);o.start(t);o.stop(t+d+.03)}
function hiss(t,d,v,freq,type='bandpass',q=1,bus=fx){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;f.type=type;f.frequency.value=freq;f.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(bus);s.start(t,Math.random());s.stop(t+d+.03)}
const hz=n=>440*2**((n-69)/12);
// Batida de quadra original: bumbo, caixa, chimbal, baixo e marimba em 16 passos.
const KICK='1000001000100000',SNARE='0000100000001001',BASS=[[45,0,0,45,0,0,48,0,0,0,45,0,0,43,0,0],[41,0,0,41,0,0,45,0,0,0,41,0,0,40,0,0],[48,0,0,48,0,0,52,0,0,0,48,0,0,47,0,0],[43,0,0,43,0,0,47,0,0,0,43,0,47,43,0,0]],CHORDS=[[57,60,64],[57,60,65],[55,60,64],[55,59,62]],TUNE=[69,0,0,72,0,0,76,0,74,0,72,0,69,0,0,0, 69,0,0,72,0,0,77,0,76,0,72,0,74,0,0,0, 72,0,0,76,0,0,79,0,76,0,74,0,72,0,0,0, 71,0,0,74,0,0,79,0,78,0,74,0,71,0,67,0];
function tick(){if(!on())return;if(!cfg.musica){next=0;return}const s16=60/(scene==='menu'?98:112)/4;if(next<ac.currentTime)next=ac.currentTime+.05;
 while(next<ac.currentTime+.16){const i=step%16,bar=Math.floor(step/16)%4,t=next;
  if(KICK[i]==='1')tone(125,t,.16,.4,'sine',46,music);if(SNARE[i]==='1'){hiss(t,.12,.16,1900,'bandpass',.8,music);tone(210,t,.07,.09,'triangle',150,music)}hiss(t,i%4===2?.07:.03,i%2?.03:.055,8200,'highpass',1,music);
  const bs=BASS[bar][i];if(bs)tone(hz(bs-12),t,.2,.24,'triangle',null,music);
  if(scene==='menu'){if(i===2||i===10)CHORDS[bar].forEach((n,k)=>tone(hz(n),t+k*.006,.13,.045,'square',null,music));const n=TUNE[bar*16+i];if(n){tone(hz(n),t,.26,.12,'sine',null,music);tone(hz(n+12),t,.09,.04,'triangle',null,music)}}
  step++;next+=s16}
}
function sfx(k,v=1){if(!on())return;const t=ac.currentTime;
 if(k==='drib'){tone(118,t,.07,.13,'sine',62)}if(k==='bounce')tone(130,t,.09,.2,'sine',64);
 if(k==='pass'||k==='catch'){tone(k==='pass'?300:230,t,.05,.1,'triangle',150);hiss(t,.03,.07,2400)}
 if(k==='shoot'){tone(260,t,.09,.1,'sine',420);hiss(t,.05,.06,2600)}
 if(k==='swish'||k==='goal'){hiss(t,.24,.42,4200,'bandpass',.8);hiss(t+.07,.2,.2,2600,'bandpass',1)}
 if(k==='rim'){tone(620,t,.22,.16,'triangle',590);tone(930,t,.16,.08,'sine');cheer(.09,.8)}
 if(k==='air')tone(300,t,.4,.08,'sine',130);
 if(k==='dunk'){tone(95,t,.3,.5,'sine',38);hiss(t,.18,.4,700);tone(560,t+.03,.3,.14,'triangle',520)}
 if(k==='super'){tone(120,t,.5,.3,'sawtooth',900);hiss(t,.45,.35,1300);tone(90,t,.25,.4,'sine',45)}
 if(k==='steal'){tone(330,t,.09,.12,'triangle',180);hiss(t,.05,.16,900)}
 if(k==='block'){tone(190,t,.12,.4,'sine',70);hiss(t,.09,.35,1100);cheer(.16,1.4)}
 if(k==='reb')tone(200,t,.07,.16,'sine',110);
 if(k==='dash'||k==='lunge'||k==='jump')hiss(t,k==='jump'?.1:.16,k==='jump'?.06:.1,k==='jump'?900:2800,'bandpass',k==='jump'?.8:6);
 if(k==='whistle'){for(const a of [0,.16]){tone(2350,t+a,.13,.1,'square',2500);tone(2420,t+a,.13,.07,'sine')}}
 if(k==='end'){for(const [a,d] of [[0,.16],[.24,.16],[.48,.7]]){tone(2350,t+a,d,.1,'square',2480);tone(2420,t+a,d,.07,'sine')}cheer(.2,3)}
 if(k==='goal'){[69,72,76,81].forEach((n,i)=>tone(hz(n),t+.08+i*.06,.22,.09,'square'));cheer(.26*Math.min(1.4,v),2.2)}
 if(k==='sad'){hiss(t,.2,.22,4200,'bandpass',.8);[64,60].forEach((n,i)=>tone(hz(n),t+.1+i*.13,.2,.07,'triangle'));cheer(.07,1)}
 if(k==='power'||k==='star'){[72,79,84,91].forEach((n,i)=>tone(hz(n),t+i*.05,.16,.09,'triangle'))}if(k==='item')tone(1040,t,.14,.06,'sine',1500);
 if(k==='tap'){tone(520,t,.06,.09,'triangle',760)}if(k==='dice'){for(let i=0;i<5;i++)tone(400+Math.random()*700,t+i*.045,.05,.07,'triangle')}
 if(k==='count')tone(560,t,.14,.14,'triangle');if(k==='win')[67,72,76,79,84,79,84,88].forEach((n,i)=>tone(hz(n),t+i*.11,i>6?.7:.2,.11,'square'));
}
function cheer(v,d){if(!on())return;const g=crowdGain.gain,t=ac.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(v,t,.05);g.setTargetAtTime(scene==='jogo'?.03:0,t+d*.5,d*.3)}
let heat=0;function mood(x){if(!on()||scene!=='jogo'||Math.abs(x-heat)<.15)return;heat=x;crowdGain.gain.setTargetAtTime(.025+x*.05,ac.currentTime,.4)}
function set(s){scene=s;if(!ac)return;setMusic();crowdGain.gain.setTargetAtTime(s==='jogo'?.03:0,ac.currentTime,.3);heat=0}
let voice=null;function say(text){if(!cfg.som||!cfg.voz)return;if(window.CestouApp)return CestouApp.falar(text);if(!('speechSynthesis' in window))return;try{voice=voice||speechSynthesis.getVoices().find(v=>/^pt[-_]BR/i.test(v.lang))||speechSynthesis.getVoices().find(v=>/^pt/i.test(v.lang));if(!voice)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.voice=voice;u.lang=voice.lang;u.rate=1.12;u.pitch=1.15;speechSynthesis.speak(u)}catch{}}
function apply(){if(!cfg.som){if(ac)ac.suspend().catch(()=>{});try{speechSynthesis.cancel()}catch{}}else init();if(ac)setMusic()}
document.addEventListener('pointerdown',init,{capture:true,passive:true});document.addEventListener('keydown',init,true);
document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden)ac.suspend().catch(()=>{});else if(cfg.som)ac.resume().catch(()=>{})});
return {cfg,sfx,cheer,mood,set,say,apply};
})();
