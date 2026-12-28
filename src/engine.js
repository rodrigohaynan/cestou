'use strict';
// Simulação da partida: sem tela, sem som e sem rede. Unidades em metros e segundos.
// O time 0 ataca para +x e o time 1 para -x. A sala online roda esta simulação só no anfitrião.
const Engine=(()=>{
const D=typeof Data!=='undefined'?Data:require('./data.js');
const HL=15,HW=8.4,HX=13.25,HZ=3.05,BX=13.85,R3=6.5,DT=1/60;
const A={NONE:0,SHOOT:1,JUMP:2,PREP:3,DASH:4,FROZEN:5,PARTY:6,STUN:7,DUNK:8,SAD:9,LUNGE:10,PASS:11};
// Lugares no ataque, medidos a partir da cesta: [para trás, lado]. Os três primeiros jogam no 3 contra 3.
const SPOTS={3:[[7.4,0],[5,-5.4],[1.7,2.6]],5:[[7.6,0],[5,-5.5],[1.7,2.7],[5.4,5.6],[1,-6.6]]};
const LEVELS=[
 {spd:.76,perf:.07,good:.33,gap:1.9,block:.1,steal:.06,press:5,reb:.35,think:.62,dash:.12,esc:.45},
 {spd:.93,perf:.22,good:.5,gap:1.35,block:.38,steal:.13,press:3.4,reb:.6,think:.42,dash:.25,esc:.6},
 {spd:1.05,perf:.38,good:.5,gap:1.05,block:.68,steal:.24,press:2.4,reb:.85,think:.28,dash:.4,esc:.75}];
const clamp=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot;
const att=t=>t?-1:1,hoopX=t=>att(t)*HX;

function create(o){
 const st=D.STADIUMS.find(s=>s.id===o.stadium)||D.STADIUMS[0],n=o.n===3?3:5,wet=!!o.rain&&st.id!=='arena';
 const S={t:0,n,dur:o.dur||120,clock:o.dur||120,phase:'',phT:0,score:[0,0],st,slip:wet&&st.id!=='lua',ot:0,
  human:o.human||[true,false],level:clamp(o.level??1,0,2),crazy:!!o.crazy,replay:!!o.replay,
  ball:{x:0,y:0,z:1,vx:0,vy:0,vz:0,r:.22,own:-1,last:-1,team:-1,sup:0,free:0},P:[],ctl:[-1,-1],sw:[0,0],recv:-1,pow:[0,0],sup:[0,0],prev:[{},{}],lock:{},
  fx:[0,0,0,0,0,0],items:[],itemT:8,shot:null,from:-1,hold:0,press:0,scorer:-1,party:-1,ev:[],evn:0,
  stats:[0,1].map(()=>({sh:0,in:0,rb:0,st:0,bl:0,as:0})),goals:[],seed:o.seed||(Math.random()*1e9|0)};
 for(let t=0;t<2;t++)for(let i=0;i<n;i++)
  S.P.push({id:t*n+i,t,i,s:o.teams[t].players[i].st,x:0,y:0,z:0,vx:0,vy:0,vz:0,dx:att(t),dy:0,run:0,act:0,at:0,cd:0,no:0,think:0,wob:i*1.7+t,tx:0,ty:0,go:0,shield:0});
 tipoff(S,2.2);return S;
}
function rand(S){let t=S.seed+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}
const gauss=S=>(rand(S)+rand(S)+rand(S)-1.5)*1.2;
function emit(S,k,o={}){S.ev.push({n:++S.evn,k,...o});if(S.ev.length>24)S.ev.shift()}
function phase(S,name,t=0){S.phase=name;S.phT=t}
const mates=(S,t)=>S.P.slice(t*S.n,t*S.n+S.n);
const dHoop=(p,t=p.t)=>hyp(hoopX(t)-p.x,p.y);
const isThree=(p)=>dHoop(p)>R3||Math.abs(p.y)>5.9;
function nearest(S,t,x,y,skip=-1){let b=null,bd=1e9;for(let i=t*S.n;i<t*S.n+S.n;i++){const p=S.P[i];if(p.id===skip||p.act===A.FROZEN)continue;const d=hyp(p.x-x,p.y-y);if(d<bd){bd=d;b=p}}return [b,bd]}
const setAct=(p,a,t)=>{p.act=a;p.at=t};
const grav=S=>9.8*S.st.g,jumpG=S=>15*S.st.g;

// Bola ao alto no meio da quadra.
function tipoff(S,wait){
 phase(S,'kickoff',wait);Object.assign(S.ball,{x:0,y:0,z:1.1,vx:0,vy:0,vz:0,own:-1,last:-1,team:-1,sup:0,free:0});
 S.shot=null;S.recv=-1;S.pow=[0,0];S.hold=S.press=0;S.scorer=S.party=-1;
 for(const p of S.P){const a=att(p.t),h=[[-.75,0],[-3.4,-3.6],[-3.6,3.4],[-6.4,4.6],[-6.6,-4.8]][p.i];p.x=a*h[0];p.y=h[1];p.z=p.vx=p.vy=p.vz=0;p.dx=a;p.dy=0;p.act=0;p.at=0;p.cd=p.no=p.shield=0}
 S.ctl=[S.human[0]?0:-1,S.human[1]?S.n:-1];
}
function topSpeed(S,p){
 let v=(4.5+p.s.vel*.32)*(S.st.v||1);if(!S.human[p.t])v*=LEVELS[S.level].spd;
 if(S.level===0&&!S.human[p.t]&&S.human[1-p.t]&&S.score[p.t]-S.score[1-p.t]>=5)v*=.85; // no Fácil, robô ganhando de muito cansa
 if(S.ball.own===p.id)v*=.92;if(S.fx[p.t]>0)v*=1.35;return v;
}
function give(S,p){
 const B=S.ball;if(B.own===p.id)return;const prev=B.last>=0?S.P[B.last]:null;
 S.from=prev&&prev.t===p.t&&prev!==p&&S.recv===p.id?prev.id:-1;S.fromT=S.t;
 if(S.recv===p.id)S.sup[p.t]=Math.min(1,S.sup[p.t]+.03);
 B.own=p.id;B.team=p.t;B.last=p.id;B.sup=0;B.vz=0;S.shot=null;S.press=S.hold=0;S.recv=-1;p.shield=S.t+.35;p.think=S.t+.25+rand(S)*.3;
 if(S.human[p.t]){S.ctl[p.t]=p.id;S.sw[p.t]=S.t}
}
function launch(S,p,vx,vy,vz,no=.4){const B=S.ball;B.own=-1;B.vx=vx;B.vy=vy;B.vz=vz;B.last=p.id;B.team=p.t;B.free=S.t;p.no=S.t+no;S.press=0}

function pass(S,p,ix,iy){
 const B=S.ball,a=att(p.t),on=hyp(ix,iy)>.25,dx=on?ix:p.dx,dy=on?iy:p.dy;let best=null,bs=1e9;
 for(const q of mates(S,p.t)){
  if(q===p||q.act===A.FROZEN)continue;const ex=q.x-p.x,ey=q.y-p.y,d=hyp(ex,ey)||.1;
  const ang=Math.acos(clamp((ex*dx+ey*dy)/(d*(hyp(dx,dy)||1)),-1,1)),open=Math.min(3,nearest(S,1-p.t,q.x,q.y)[1]);
  const sc=ang*(on?2.2:.8)+d*.05-open*.2-(on?0:a*ex*.05)+(d<1.6?.8:0);if(sc<bs){bs=sc;best=q}
 }
 if(!best)return false;
 const lead=.32,tx=clamp(best.x+best.vx*lead,-HL+.5,HL-.5),ty=clamp(best.y+best.vy*lead,-HW+.5,HW-.5),ex=tx-p.x,ey=ty-p.y,d=hyp(ex,ey)||.1,ux=ex/d,uy=ey/d;
 let blocked=false;for(const o of mates(S,1-p.t)){const f=(o.x-p.x)*ux+(o.y-p.y)*uy,s=Math.abs((o.x-p.x)*uy-(o.y-p.y)*ux);if(f>.6&&f<d-.6&&s<.9)blocked=true}
 const T=blocked||d>11?clamp(d/8.5,.55,1.7):clamp(d/14.5,.12,1);
 B.x=p.x+ux*.4;B.y=p.y+uy*.4;B.z=1.35;const e=Math.max(.1,d-.4);
 launch(S,p,ux*e/T,uy*e/T,.5*grav(S)*T,.45);p.dx=ux;p.dy=uy;setAct(p,A.PASS,.22);
 S.recv=best.id;S.pow[p.t]=0;if(S.human[p.t]){S.ctl[p.t]=best.id;S.sw[p.t]=S.t}emit(S,'pass',{p:p.id});return true;
}
// Faixa verde da barra de arremesso: maior para quem tem mais Arremesso e está mais perto.
function zone(S,p){const d=dHoop(p),w=.075+.014*p.s.chu+(S.level===0?.045:S.level===1?.02:0)-clamp(d-4,0,9)*.006;const c=.74;return [c-Math.max(.05,w),Math.min(.97,c+Math.max(.05,w))]}
const superOn=(S,t)=>S.sup[t]>=1&&(S.human[t]||S.level>1);
const dunkRange=(S,p)=>superOn(S,p.t)?7.2:S.fx[2+p.t]>0?5.4:2.75;
// Aperto do botão com a bola: perto da cesta vira enterrada ou bandeja; longe começa a mirar.
function attack(S,p){
 const d=dHoop(p),v=hyp(p.vx,p.vy),front=(hoopX(p.t)-p.x)*att(p.t)>-.35;
 if(d<dunkRange(S,p)&&front){
  const sup=superOn(S,p.t),shut=mates(S,1-p.t).some(o=>o.act!==A.STUN&&o.act!==A.FROZEN&&hyp(o.x-p.x,o.y-p.y)<1.15&&dHoop(o,p.t)<d+.1),dunk=sup||S.fx[2+p.t]>0||!shut&&(v>2.2||p.act===A.DASH||d<1.3);
  if(dunk){setAct(p,A.DUNK,sup?.85:S.fx[2+p.t]>0?.7:.5);p.d0=[p.x,p.y,p.z,p.at];p.sd=sup;if(sup){S.sup[p.t]=0;emit(S,'super',{p:p.id})}emit(S,'jump',{p:p.id})}
  else shoot(S,p,1,true);
  return true}
 setAct(p,A.PREP,9);p.z0=0;p.dx=att(p.t)*.9;p.dy=clamp(-p.y*.12,-.5,.5);return false;
}
function shoot(S,p,q,lay){ // q: 0 ruim, 1 quase, 2 no verde
 const B=S.ball,t=p.t,d=dHoop(p),three=isThree(p),sup=!lay&&superOn(S,t),k=S.human[t];
 let c=0,jump=false;for(const o of mates(S,1-t)){if(o.act===A.STUN||o.act===A.FROZEN)continue;const e=hyp(o.x-p.x,o.y-p.y);if(e<2){const v=(2-e)/2*(o.act===A.JUMP?1.5:.8);if(v>c)c=v}}
 let m=lay?.86+.02*p.s.chu:d<4?.6:three?.4:.5;m+=(p.s.chu-3)*.04;if(!lay)m+=q===2?.55:q===1?0:-.3;m-=clamp(d-8,0,14)*.05*(q===2?.6:1);
 m-=c*(lay?.3:q===2?.22:.34);if(k&&S.level===0)m+=.12;if(S.fx[4+t]>0)m+=.35;if(sup)m=1.2;m=clamp(m,.02,1);
 const made=rand(S)<m,g=grav(S),T=(lay?.62:.7+d*.052)*Math.sqrt(9.8/g);
 let ox=0,oy=0;if(!made){const air=q===0&&d>5&&rand(S)<.3,r=air?.9+rand(S)*.6:.36+rand(S)*.14,w=rand(S)*6.283;ox=Math.cos(w)*r;oy=Math.sin(w)*r}
 B.x=p.x+p.dx*.25;B.y=p.y+.02;B.z=2.35+p.z;const hx=hoopX(t)+ox,ex=hx-B.x,ey=oy-B.y;
 launch(S,p,ex/T,ey/T,(HZ-B.z)/T+.5*g*T,.75);p.dx=att(t);p.dy=0;setAct(p,A.SHOOT,.5);if(p.z<.1)p.vz=lay?4.6:3.6;
 if(sup){B.sup=3;S.sup[t]=0;emit(S,'super',{p:p.id})}
 S.recv=-1;S.shot={t,by:p.id,at:S.t,made,pts:three?3:2,kind:lay?'bandeja':three?'tres':'dois',sup,roll:made&&q<2&&!lay&&!sup&&rand(S)<.3,as:assist(S,p),far:d>9.5,late:S.clock<=1.2||S.over};
 S.stats[t].sh++;emit(S,'shoot',{p:p.id,q:lay?-1:q});
}
const assist=(S,p)=>S.from>=0&&S.t-S.fromT<3.2&&S.P[S.from].t===p.t&&S.from!==p.id?S.from:-1;
function dash(S,p,ix,iy){
 if(p.cd>S.t||p.act===A.STUN||p.act===A.FROZEN||p.z>.05)return;p.cd=S.t+(S.ball.own===p.id?1.7:1.5);
 if(hyp(ix,iy)>.3){const h=hyp(ix,iy);p.dx=ix/h;p.dy=iy/h}setAct(p,A.DASH,.4);emit(S,'dash',{p:p.id});
}
function jump(S,p){if(p.z>.02||p.act===A.STUN||p.act===A.FROZEN||p.act===A.JUMP||p.act===A.DUNK)return;p.vz=Math.min((5.1+p.s.def*.12)*(S.fx[2+p.t]>0?1.3:1),Math.sqrt(4.4*jumpG(S)));p.z=.01;setAct(p,A.JUMP,9);emit(S,'jump',{p:p.id})}
function lunge(S,p){
 if(p.cd>S.t||p.act||p.z>.05)return;const B=S.ball,dx=B.x-p.x,dy=B.y-p.y,d=hyp(dx,dy)||1;p.dx=dx/d;p.dy=dy/d;p.hit=0;p.cd=S.t+1.5;setAct(p,A.LUNGE,.32);emit(S,'lunge',{p:p.id});const o=B.own>=0?S.P[B.own]:null;if(o&&!S.human[o.t]&&o.act===0&&o.cd<S.t&&rand(S)<LEVELS[S.level].esc)dash(S,o,att(o.t)*.8,(o.y>p.y||o.y===p.y&&o.y<0?1:-1)*(Math.abs(o.y)>HW-1.5?-1:1));
}
function steal(S,p,o){give(S,p);p.shield=S.t+.8;if(p.act===A.LUNGE)setAct(p,0,0);setAct(o,A.STUN,.4);o.no=S.t+.5;S.stats[p.t].st++;S.sup[p.t]=Math.min(1,S.sup[p.t]+.2);emit(S,'steal',{p:p.id})}

function human(S,t,inp){
 const pr=S.prev[t],press=k=>inp[k]&&!pr[k],B=S.ball;let p=S.P[S.ctl[t]];
 if(p){
  let ix=inp.x||0,iy=inp.y||0;const m=hyp(ix,iy);if(m>1){ix/=m;iy/=m}p.wx=ix;p.wy=iy;
  if(p.act!==A.STUN&&p.act!==A.FROZEN&&p.act!==A.DUNK){
   const has=B.own===p.id;
   if(has&&p.act===A.PREP){
    S.pow[t]=Math.min(1,S.pow[t]+DT/.95);
    if(!inp.shoot||S.pow[t]>=1){const v=S.pow[t],[a,b]=zone(S,p);S.pow[t]=0;S.lock[t]=inp.shoot;shoot(S,p,v>=a&&v<=b?2:v>a-.2&&v<b+.13?1:0)}
    else if(press('pass')){S.pow[t]=0;setAct(p,0,0);pass(S,p,ix,iy)}
   }else if(has){
    if(press('shoot')){S.pow[t]=0;if(attack(S,p))S.lock[t]=true}
    else if(press('pass'))pass(S,p,ix,iy);
    else if(press('dash'))dash(S,p,ix,iy);
   }else{
    S.pow[t]=0;const foe=B.own>=0&&S.P[B.own].t!==t,d=hyp(B.x-p.x,B.y-p.y);
    if(press('shoot'))jump(S,p);
    if(press('dash')){if(foe&&d<3)lunge(S,p);else dash(S,p,ix,iy)}
    if(press('pass')){const [q]=nearest(S,t,B.x-att(t)*.8,B.y,p.id);if(q){S.ctl[t]=q.id;S.sw[t]=S.t+.6}}
   }
  }
 }
 S.prev[t]={...inp};
 const cur=S.P[S.ctl[t]];
 if(B.own>=0&&S.P[B.own].t===t)S.ctl[t]=B.own;
 else if((S.recv<0||S.P[S.recv].t!==t)&&!(cur&&cur.z>.05)){
  // Com a bola no ar, vale onde ela vai cair, não onde está.
  let bx=B.x,by=B.y;if(B.own<0&&B.z>1.5){const f=S.shot?0:clamp(B.vz/9.8+Math.sqrt(Math.max(0,B.z)/4.9),0,1.2);bx=S.shot?hoopX(S.shot.t)-att(S.shot.t)*1.2:B.x+B.vx*f;by=S.shot?0:B.y+B.vy*f}
  const [q,qd]=nearest(S,t,bx,by),cd=cur?hyp(cur.x-bx,cur.y-by):99;
  if(q&&(!cur||cur.act===A.FROZEN||cd-qd>2.4)&&S.t>S.sw[t]+.7){S.ctl[t]=q.id;S.sw[t]=S.t}
 }
}

function goTo(p,x,y,f=1){p.tx=clamp(x,-HL+.5,HL-.5);p.ty=clamp(y,-HW+.5,HW-.5);p.go=f}
function aiBall(S,p,L){
 const a=att(p.t),B=S.ball,d=dHoop(p),[o,od]=nearest(S,1-p.t,p.x,p.y);
 if(p.act===A.PREP){goTo(p,p.x,p.y,0);if(S.t>p.rel){const r=rand(S);shoot(S,p,r<L.perf?2:r<L.perf+L.good?1:0)}return}
 if(p.act===A.DUNK)return;
 if(S.human[1-p.t]&&od<1.2&&p.think>S.t+.3)p.think=S.t+.12+rand(S)*L.think*.5;
 if(S.t>p.think){
  p.think=S.t+L.think*(.7+rand(S)*.6);const front=(hoopX(p.t)-p.x)*a>-.3,late=S.clock<2.5||S.hold>6;
  if(front&&d<dunkRange(S,p)-.3&&rand(S)<(od<1.1?.45:.85)){attack(S,p);if(p.act===A.PREP)p.rel=S.t+.4;return}
  const want=(od>1.7?.62:od>1.1?.3:.12)*(d<R3+1.2?1:d<9?.25:0)*(p.s.chu*.12+.62);
  if(late&&d<13&&rand(S)<.7||p.x*a>0&&rand(S)<want){attack(S,p);p.rel=S.t+.42+rand(S)*.22;return}
  if(p.x*a>-2||od<1.2){if(od<1.6){if(rand(S)<.24){pass(S,p,0,0);return}if(p.cd<S.t&&rand(S)<L.dash)dash(S,p,a,(p.y>o.y?1:-1)*.9)}else if(rand(S)<.1){pass(S,p,0,0);return}}
  p.jig=gauss(S)*.6;
 }
 const hx=hoopX(p.t);let dx=hx-p.x,dy=-p.y+(p.jig||0)*Math.min(4,d),h=hyp(dx,dy)||1;dx/=h;dy/=h;
 for(const q of mates(S,1-p.t)){const ex=p.x-q.x,ey=p.y-q.y,e=hyp(ex,ey);if(e<2.6&&(q.x-p.x)*a>-.6){const f=(2.6-e)/2.6*1.35;dy+=(ey>=0?1:-1)*f*(1-Math.abs(p.y)/HW*.7);dx+=ex/(e||1)*f*.2}}
 h=hyp(dx,dy)||1;goTo(p,p.x+dx/h*2,p.y+dy/h*2,1);
}
function chase(S,p){const B=S.ball;
 if(S.shot){const s=hoopX(S.shot.t),k=p.t===S.shot.t?1.9:1.2;return goTo(p,s-att(S.shot.t)*(k+(p.i%2)*.5),(p.wob%2-1)*1.3,1)}
 const T=B.z>.6?clamp((B.vz+Math.sqrt(Math.max(0,B.vz*B.vz+19.6*B.z*S.st.g)))/(9.8*S.st.g),0,.9):clamp(hyp(B.x-p.x,B.y-p.y)/9,0,.6);goTo(p,B.x+B.vx*T,B.y+B.vy*T,1)}
// Tenta o toco: decide uma vez por arremesso, com um tempinho de reação.
function toco(S,p,own,L){const d=hyp(own.x-p.x,own.y-p.y);
  if((own.act===A.PREP||own.act===A.DUNK)&&d<2&&p.z<=0&&!p.act){const key=own.id+'|'+Math.round((own.act===A.DUNK?own.d0[0]+own.d0[1]:own.x*0+S.hold0)*100);if(p.jk!==key){p.jk=key;p.jt=rand(S)<L.block*(own.act===A.DUNK?.75:1)?S.t+(own.act===A.DUNK?.12:.22)+rand(S)*.2:1e9}if(S.t>p.jt){p.jt=1e9;jump(S,p)}}}
function aiField(S,p,L,ch){
 const B=S.ball,a=att(p.t),own=B.own>=0?S.P[B.own]:null;
 if(own===p)return aiBall(S,p,L);
 if(p.act===A.DUNK)return;
 if(S.recv===p.id&&B.own<0)return chase(S,p);
 // rebote: pula quando a bola desce perto
 if(!own&&!S.shot&&B.z>2.3&&B.z<3.7&&B.vz<.5&&hyp(B.x-p.x,B.y-p.y)<1.25&&p.z<=0&&rand(S)<L.reb*DT*9)jump(S,p);
 if(!own&&(S.shot||B.team<0||S.recv<0)){if(ch===p||S.shot&&(p.i===2||p.i===4||p.i===ch?.i))return chase(S,p)}
 if(!own&&B.team<0)return goTo(p,p.x,p.y,0); // bola ao alto: só um corre atrás
 const wob=Math.sin(S.t*.8+p.wob);
 if(own?own.t===p.t:B.team===p.t){ // ataque: abre espaço
  const s=SPOTS[S.n][p.i],side=Math.sign(att(p.t));let x=hoopX(p.t)-side*(s[0]+wob*.5),y=s[1]+Math.cos(S.t*.6+p.wob)*.7;
  if(own){const me=SPOTS[S.n].findIndex((q,i)=>i!==p.i&&hyp(hoopX(p.t)-side*q[0]-own.x,q[1]-own.y)<1.8);if(hyp(x-own.x,y-own.y)<2.6){const u=SPOTS[S.n][own.i];x=hoopX(p.t)-side*u[0];y=u[1]}
   if(own.x*a<-3)x=Math.min(x*a,own.x*a+9)*a;void me}
  return goTo(p,x,y,hyp(p.x-x,p.y-y)>2?.95:.55);
 }
 // defesa individual, recuada na própria metade
 const hx=hoopX(1-p.t);let man=S.P[(1-p.t)*S.n+p.i];
 if(ch===p&&own)man=own;else if(own&&man===own&&ch)man=S.P[(1-p.t)*S.n+ch.i];
 const mx=man.x,my=man.y,dx=hx-mx,dy=-my,h=hyp(dx,dy)||1,gap=man===own?L.gap:Math.min(h*.45,2.1);
 const help=own&&own.t!==p.t&&S.level>0&&!S.human[p.t]&&man!==own&&p.i===2&&dHoop(own)<6.2;if(help){const u=dHoop(own)||1,k=Math.min(1.5,u*.5);toco(S,p,own,L);return goTo(p,hx+(own.x-hx)/u*k,own.y/u*k,1)}
 let x=mx+dx/h*gap+man.vx*.12,y=my+dy/h*gap+man.vy*.12;if(a*x>-.6&&a*mx>-1.5)x=-a*(3.2+p.i*.7);
 if(man===own&&a*mx<.5){
  const d=hyp(own.x-p.x,own.y-p.y);
  toco(S,p,own,L);
  if(d<1.45&&!p.act&&S.t>own.shield&&!own.z&&rand(S)<L.steal*DT*1.3)lunge(S,p);
  goTo(p,x,y,1);return}
 goTo(p,x,y,hyp(p.x-x,p.y-y)>1.4?1:.6);
}
function move(S,p){
 const t=S.human[p.t]&&S.ctl[p.t]===p.id&&S.phase==='play';let dx,dy,f=1;p.at-=DT;
 if(p.act===A.DUNK){dunkStep(S,p);return}
 if(p.act&&p.at<=0){if(p.act===A.LUNGE)setAct(p,A.STUN,.5);else setAct(p,0,0)}
 if(p.act===A.PREP&&S.ball.own!==p.id)setAct(p,0,0);
 if(p.z>0||p.vz>0){p.vz-=jumpG(S)*DT;p.z+=p.vz*DT;if(p.z<=0){p.z=p.vz=0;if(p.act===A.JUMP)setAct(p,0,0)}}
 let v=topSpeed(S,p),acc=S.slip?6:12;
 if(p.act===A.FROZEN||p.act===A.STUN){p.vx*=.85;p.vy*=.85}
 else if(p.act===A.LUNGE){p.vx=p.dx*7.2;p.vy=p.dy*7.2}
 else{
  if(t){dx=p.wx||0;dy=p.wy||0;const m=hyp(dx,dy);f=m<.18?0:Math.min(1,m*1.15);if(m){dx/=m;dy/=m}}
  else{dx=p.tx-p.x;dy=p.ty-p.y;const d=hyp(dx,dy);f=p.go*Math.min(1,d/.7);if(d<.14)f=0;if(d){dx/=d;dy/=d}}
  if(p.act===A.DASH){v*=1.62;if(!f){dx=p.dx;dy=p.dy}f=1;acc=22}
  if(p.act===A.PREP)v*=.18;if(p.act===A.SHOOT||p.act===A.PASS)v*=.45;if(p.z>.05)acc=2.5;
  const wx=dx*v*f,wy=dy*v*f;p.vx+=(wx-p.vx)*Math.min(1,acc*DT);p.vy+=(wy-p.vy)*Math.min(1,acc*DT);
  if(p.act===A.PREP||p.act===A.SHOOT||p.act===A.PASS);
  else if(f>.1){const q=.28;p.dx+=(dx-p.dx)*q;p.dy+=(dy-p.dy)*q;const h=hyp(p.dx,p.dy)||1;p.dx/=h;p.dy/=h}
  else if(S.ball.own!==p.id&&!t){const ex=S.ball.x-p.x,ey=S.ball.y-p.y,h=hyp(ex,ey)||1;p.dx+=(ex/h-p.dx)*.1;p.dy+=(ey/h-p.dy)*.1}
 }
 p.x+=p.vx*DT;p.y+=p.vy*DT;if(p.z<.05)p.run+=hyp(p.vx,p.vy)*DT*1.25;
 p.x=clamp(p.x,-HL+.3,HL-.3);p.y=clamp(p.y,-HW+.3,HW-.3);
}
function dunkStep(S,p){
 const [x0,y0,z0,T]=p.d0,f=clamp(1-p.at/T,0,1),a=att(p.t),B=S.ball,tx=hoopX(p.t)-a*.62;
 if(p.hang>0){p.hang-=DT;if(p.hang<=0){setAct(p,A.NONE,0);p.vz=0;p.vx=-a*.8;p.vy=0}return}
 p.x=x0+(tx-x0)*f;p.y=y0+(0-y0)*f;const top=p.sd?1.5:1.15;p.z=f<.7?top*Math.sin(f/.7*Math.PI/2):top-(top-.72)*((f-.7)/.3)**2;p.dx=a;p.dy=0;p.vx=(tx-x0)/T;p.vy=-y0/T;
 if(p.sd)for(const o of mates(S,1-p.t))if(o.act!==A.STUN&&hyp(o.x-p.x,o.y-p.y)<1){setAct(o,A.STUN,.8);o.vx=a*3;o.no=S.t+.9}
 if(B.own!==p.id){p.vz=0;setAct(p,A.NONE,0);return}
 if(!p.sd&&f>.35)for(const o of mates(S,1-p.t))if(o.act===A.JUMP&&o.z>.25&&!o.hit2&&hyp(o.x-p.x,o.y-p.y)<1.15){o.hit2=1;if(rand(S)<.34+.07*(o.s.def-p.s.dri)){swat(S,o,p);return}}
 if(f>=1){p.hang=p.sd?.55:.3;S.stats[p.t].sh++;S.shot={t:p.t,by:p.id,pts:2,kind:'enterrada',sup:p.sd,as:assist(S,p),late:S.clock<=1.2||S.over};B.own=-1;B.last=p.id;p.no=S.t+.8;basket(S)}
}
function swat(S,o,p){const B=S.ball;S.stats[o.t].bl++;S.sup[o.t]=Math.min(1,S.sup[o.t]+.25);B.own=-1;B.last=o.id;B.team=o.t;B.free=S.t;B.sup=0;B.vx=att(o.t)*(2.5+rand(S)*4);B.vy=(rand(S)-.5)*7;B.vz=2+rand(S)*2;S.shot=null;S.recv=-1;p.no=S.t+.6;o.no=S.t+.18;if(p.act===A.DUNK){p.vz=0;p.vx=0;p.vy=0}setAct(p,A.STUN,.4);emit(S,'block',{p:o.id})}
function basket(S){
 const s=S.shot,B=S.ball,t=s.t;S.score[t]+=s.pts;S.stats[t].in++;if(s.as>=0)S.stats[t].as++;S.scorer=S.party=s.by;
 S.goals.push({t,p:s.by,pts:s.pts,kind:s.kind});S.sup[t]=Math.min(1,S.sup[t]+(s.sup?0:.13));S.sup[1-t]=Math.min(1,S.sup[1-t]+.09);
 emit(S,'goal',{t,p:s.by,pts:s.pts,kind:s.kind,sup:s.sup?1:0,as:s.as,buz:s.late&&S.clock<=0?1:0,far:s.far?1:0});
 S.big_=s.sup||s.kind==='enterrada'||s.pts===3;B.own=-1;B.x=hoopX(t);B.y=0;B.z=HZ-.05;B.vx=B.vy=0;B.vz=-2.2;B.sup=0;S.shot=null;S.pow=[0,0];S.recv=-1;S.rep=S.replay&&(s.sup||s.late&&S.clock<=0);
 phase(S,'goal',s.sup||s.late&&S.clock<=0?2.2:S.big_?1.5:1.05);
 for(const p of S.P)if(p.act!==A.DUNK){setAct(p,p.id===s.by?A.PARTY:A.NONE,99);if(p.act===0)p.at=0}
}
function after(S){ // a bola vai para quem levou a cesta, sem parar o jogo
 const g=S.goals[S.goals.length-1],t=1-g.t;for(const p of S.P){if(p.act===A.PARTY||p.act===A.SAD)setAct(p,0,0)}
 if(S.clock<=0||S.ot)return finish(S);
 const hx=hoopX(g.t),[q]=nearest(S,t,hx,0);const p=q||S.P[t*S.n];phase(S,'play');S.ball.z=.9;give(S,p);S.ball.x=p.x;S.ball.y=p.y;p.shield=S.t+2.6;S.prev=[{shoot:true,pass:true,dash:true},{shoot:true,pass:true,dash:true}];S.lock={0:true,1:true};
}
function finish(S){
 if(S.score[0]===S.score[1]&&S.ot<4){S.ot++;S.over=false;S.clock=60;tipoff(S,2.4);emit(S,'over',{});return}
 for(const p of S.P){const w=S.score[p.t]-S.score[1-p.t];setAct(p,w>=0?A.PARTY:A.SAD,99);p.vx=p.vy=p.z=p.vz=0;p.hang=0}phase(S,'end');emit(S,'end',{});
}
function ballStep(S){
 const B=S.ball,g=grav(S);if(B.sup>0)B.sup-=DT;
 if(B.own>=0){
  const p=S.P[B.own],k=Math.min(1,20*DT);let r=.52,z;
  if(p.act===A.PREP){r=.12;z=2.2;B.z+=(z-B.z)*.3}
  else if(p.act===A.DUNK){r=.45;z=p.z+2.2;B.z+=(z-B.z)*.35}
  else{S.dr=(S.dr||0)+DT*(1.75+hyp(p.vx,p.vy)*.16);const h=Math.abs(Math.cos(S.dr*Math.PI));z=B.r*.2+h*.78;const pz=B.z;B.z+=(z-B.z)*.5;if(h<.12&&!S.bn){S.bn=1;emit(S,'drib',{})}if(h>.5)S.bn=0;void pz}
  const side=Math.abs(p.dx)>.5?.16:0;B.x+=(p.x+p.dx*r-B.x)*k+p.vx*DT*(1-k);B.y+=(p.y+p.dy*r*.7+side-B.y)*k+p.vy*DT*(1-k);B.vx=p.vx;B.vy=p.vy;return;
 }
 const pz=B.z;B.x+=B.vx*DT;B.y+=B.vy*DT;B.vz-=g*DT;B.z+=B.vz*DT-.5*g*DT*DT*0;
 const s=S.shot;
 if(s&&B.vz<0&&B.z<=HZ&&pz>HZ-.12){
  const hx=hoopX(s.t),d=hyp(B.x-hx,B.y);
  if(s.roll){s.roll=false;emit(S,'rim',{});B.z=HZ+.01;B.vz=2.6;const T=2*2.6/g;B.vx=(hx-B.x)/T+.12;B.vy=-B.y/T+.1;return}
  if(s.made){basket(S);return}
  S.shot=null;B.sup=0;S.recv=-1;
  if(d<.8){emit(S,'rim',{});const a=att(s.t);B.z=HZ+.02;B.vx=-a*(.6+rand(S)*2.6);B.vy=(rand(S)-.5)*4.6;B.vz=2+rand(S)*2.2;S.reb=true}else{emit(S,'air',{p:s.by});B.vx*=.6;S.reb=true}
 }
 if(S.phase==='goal'){B.vx*=.99;B.vy*=.99}
 if(B.z<0){B.z=0;if(B.vz<-1.3){emit(S,'bounce',{});B.vz=-B.vz*S.st.b;B.vx*=.86;B.vy*=.86}else B.vz=0}
 if(B.z<=0&&B.vz===0){const f=Math.exp(-S.st.k*DT);B.vx*=f;B.vy*=f}
 if(Math.abs(B.x)>HL-B.r&&!S.shot){B.x=Math.sign(B.x)*(HL-B.r);if(B.vx*Math.sign(B.x)>0)B.vx*=-.6}
 if(Math.abs(B.y)>HW-B.r&&!S.shot){B.y=Math.sign(B.y)*(HW-B.r);if(B.vy*Math.sign(B.y)>0)B.vy*=-.6}
}
function contact(S){
 const B=S.ball;
 if(B.own>=0){
  const o=S.P[B.own];if(S.hold===0)S.hold0=S.t;S.hold+=DT;if(o.act===A.DUNK)return;
  if(o.act===A.FROZEN){B.own=-1;B.free=S.t;return}
  let near=null;
  for(const p of S.P){
   if(p.t===o.t||p.act===A.STUN||p.act===A.FROZEN)continue;const d=Math.min(hyp(p.x-o.x,p.y-o.y),hyp(p.x-B.x,p.y-B.y)+.1);
   if(p.act===A.LUNGE&&d<1&&!p.hit&&S.t>o.shield){
    p.hit=1;if(o.act===A.DASH&&rand(S)<.85){setAct(p,A.STUN,.75);emit(S,'dodge',{p:o.id});S.sup[o.t]=Math.min(1,S.sup[o.t]+.12);continue}
    if(rand(S)<(S.human[p.t]&&!S.human[o.t]?[.5,.36,.28][S.level]:.42)+.05*(p.s.def-o.s.dri)){steal(S,p,o);return}}
   else if(d<.85&&o.act!==A.DASH&&p.z<.1)near=p;
  }
  if(near&&S.t>o.shield){const L=S.human[near.t]&&!S.human[o.t]?99:S.human[near.t]?3:LEVELS[S.level].press;S.press+=DT;if(S.press>L+(o.s.dri-near.s.def)*.14)steal(S,near,o)}
  else S.press=Math.max(0,S.press-DT*2);
  return;
 }
 const sh=S.shot;
 if(sh){ // toco: só logo depois de sair da mão
  if(S.t-sh.at<.34)for(const p of S.P)if(p.t!==sh.t&&p.act===A.JUMP&&p.z>.2&&!p.hit2&&hyp(p.x-B.x,p.y-B.y)<1&&B.z<p.z+3){p.hit2=1;if(rand(S)<(B.sup>0?.1:.62+.07*(p.s.def-3))){swat(S,p,S.P[sh.by]);return}}
  return}
 let best=null,bd=9;
 for(const p of S.P){
  if(p.no>S.t||p.act===A.STUN||p.act===A.FROZEN||p.act===A.DUNK)continue;const d=hyp(p.x-B.x,p.y-B.y),mine=S.recv===p.id;
  const reach=p.act===A.JUMP?1.05:mine?.95:.72,top=p.z+(p.act===A.JUMP?2.75:2.3);if(d>reach||B.z>top)continue;
  if(S.recv>=0&&!mine&&S.P[S.recv].t!==p.t){if(p.ic===B.free)continue;p.ic=B.free;const c=S.human[p.t]&&S.ctl[p.t]===p.id?[.4,.3,.25][S.level]:.12+.05*p.s.def;if(rand(S)>c)continue}
  if(d<bd){bd=d;best=p}
 }
 if(best){
  const reb=S.reb,cut=S.recv>=0&&S.P[S.recv].t!==best.t;S.reb=false;give(S,best);if(cut){S.stats[best.t].st++;S.sup[best.t]=Math.min(1,S.sup[best.t]+.2);emit(S,'steal',{p:best.id})}
  else if(reb){S.stats[best.t].rb++;S.sup[best.t]=Math.min(1,S.sup[best.t]+.1);emit(S,'reb',{p:best.id})}else emit(S,'catch',{p:best.id})}
 if(S.recv>=0&&S.t-B.free>1.9)S.recv=-1;
}
const ITEMS=['turbo','mola','cestao','gelo'];
function items(S){
 for(let i=0;i<6;i++)if(S.fx[i]>0)S.fx[i]=Math.max(0,S.fx[i]-DT);
 if(!S.crazy)return;S.itemT-=DT;
 if(S.itemT<=0&&S.items.length<2){S.itemT=7+rand(S)*4;S.items.push({k:Math.floor(rand(S)*4),x:(rand(S)-.5)*18,y:(rand(S)-.5)*12,t:12});emit(S,'item',{})}
 for(const it of S.items){it.t-=DT;for(const p of S.P)if(it.t>0&&hyp(p.x-it.x,p.y-it.y)<.95){
  it.t=0;emit(S,'power',{p:p.id,i:it.k});if(it.k<3)S.fx[it.k*2+p.t]=[6,8,10][it.k];
  if(it.k===3)for(const q of mates(S,1-p.t))if(q.act!==A.DUNK){setAct(q,A.FROZEN,2.2);q.z=q.vz=0}
 }}
 S.items=S.items.filter(i=>i.t>0);
}
function separate(S){for(let i=0;i<S.P.length;i++)for(let j=i+1;j<S.P.length;j++){const a=S.P[i],b=S.P[j];if(a.act===A.DUNK||b.act===A.DUNK)continue;const dx=b.x-a.x,dy=b.y-a.y,d=hyp(dx,dy);if(d<.75&&d>.001){const f=(.75-d)*.25/d;a.x-=dx*f;a.y-=dy*f;b.x+=dx*f;b.y+=dy*f}}}

function step(S,inputs=[]){
 S.t+=DT;S.phT-=DT;const inp=[inputs[0]||{},inputs[1]||{}],B=S.ball;
 if(S.phase==='kickoff'){for(const p of S.P){p.vx=p.vy=0;p.act=0}if(S.phT<=0){phase(S,'play');emit(S,'whistle',{});B.z=1.4;B.vz=7.2*Math.sqrt(S.st.g);B.free=S.t;S.prev=[{...inp[0]},{...inp[1]}];for(const p of S.P)p.no=S.t+(p.i?1.5:.5)}return}
 if(S.phase==='goal'){for(const p of S.P){p.go=0;if(p.act!==A.DUNK){const c=p.act;p.act=0;p.tx=p.x;p.ty=p.y;if(c!==A.PARTY){const a=att(p.t);p.tx=p.x-a*2;p.go=.45}move(S,p);if(c===A.PARTY){p.act=c;p.at=99}}else move(S,p)}
  separate(S);ballStep(S);if(S.phT<=0){if(S.rep)phase(S,'replay',3.4);else after(S)}return}
 if(S.phase==='replay'){const any=i=>inp[i].shoot||inp[i].pass,now=S.human.some((h,i)=>h&&any(i)),hit=now&&!S.skip;S.skip=now;if(S.phT<=0||hit&&S.phT<3)after(S);return}
 if(S.phase==='end')return;
 S.clock-=DT;
 if(S.clock<=0){S.clock=0;S.over=true;if(!S.shot&&!(B.own>=0&&S.P[B.own].act===A.DUNK))return finish(S)}
 for(const p of S.P)if(p.z<=0)p.hit2=0;
 for(let t=0;t<2;t++)if(S.human[t]){if(S.lock[t]){if(inp[t].shoot)inp[t]={...inp[t],shoot:false};else S.lock[t]=false}human(S,t,inp[t])}
 for(let t=0;t<2;t++){
  const L=S.human[t]?LEVELS[1]:LEVELS[S.level],own=B.own>=0?S.P[B.own]:null;let ch=null;
  if(!(own&&own.t===t))[ch]=nearest(S,t,own?own.x+(hoopX(1-t)-own.x)*.12:B.x+B.vx*.3,own?own.y:B.y+B.vy*.3);
  for(const p of mates(S,t)){if(S.human[t]&&S.ctl[t]===p.id)continue;aiField(S,p,L,ch)}
 }
 if(S.phase!=='play')return;
 for(const p of S.P){move(S,p);if(S.phase!=='play')return}
 separate(S);ballStep(S);if(S.phase!=='play')return;contact(S);items(S);
}

// Retrato compacto para rede e replay.
const PH=['kickoff','play','goal','replay','end'],r2=v=>Math.round(v*100);
function pack(S){const B=S.ball,z=[0,1].map(t=>{const p=S.P[S.ctl[t]];return p&&S.pow[t]>0?zone(S,p).map(r2):0});return [PH.indexOf(S.phase),r2(S.phT),r2(S.clock),S.score[0],S.score[1],
 [r2(B.x),r2(B.y),r2(B.z),r2(B.r),B.own,B.sup>0?1:0],
 S.P.map(p=>[r2(p.x),r2(p.y),r2(p.dx),r2(p.dy),r2(p.run),p.act,p.at>8?99:r2(Math.max(0,p.at)),r2(hyp(p.vx,p.vy)),r2(p.z),p.act===A.DUNK&&p.sd?1:0]),
 S.ctl,S.pow.map(r2),S.sup.map(r2),S.fx.map(v=>Math.ceil(v)),z,S.items.map(i=>[i.k,r2(i.x),r2(i.y)]),S.party??-1,S.big_?1:0,S.ot,B.team]}
function unpack(a){return {phase:PH[a[0]],phT:a[1]/100,clock:a[2]/100,score:[a[3],a[4]],ball:{x:a[5][0]/100,y:a[5][1]/100,z:a[5][2]/100,r:a[5][3]/100,own:a[5][4],sup:a[5][5]},
 P:a[6].map(p=>({x:p[0]/100,y:p[1]/100,dx:p[2]/100,dy:p[3]/100,run:p[4]/100,act:p[5],at:p[6]/100,v:p[7]/100,z:p[8]/100,sd:p[9]})),ctl:a[7],pow:a[8].map(v=>v/100),sup:a[9].map(v=>v/100),fx:a[10],zone:a[11].map(z=>z?z.map(v=>v/100):null),items:a[12].map(i=>({k:i[0],x:i[1]/100,y:i[2]/100})),party:a[13],big:a[14],ot:a[15],team:a[16]}}
function lerpView(a,b,f){if(a===b||f>=1)return b;if(f<=0)return a;const m=(u,v)=>u+(v-u)*f;
 if(Math.abs(a.ball.x-b.ball.x)>4)return f<.5?a:b;
 return {...b,ball:{...b.ball,x:m(a.ball.x,b.ball.x),y:m(a.ball.y,b.ball.y),z:m(a.ball.z,b.ball.z)},P:b.P.map((p,i)=>{const q=a.P[i];return {...p,x:m(q.x,p.x),y:m(q.y,p.y),z:m(q.z,p.z),dx:m(q.dx,p.dx),dy:m(q.dy,p.dy),run:m(q.run,p.run)}})}}
return {create,step,pack,unpack,lerpView,dHoop,isThree,dunkRange,A,ITEMS,HL,HW,HX,HZ,BX,R3,DT,emit};
})();
if(typeof module!=='undefined')module.exports=Engine;
