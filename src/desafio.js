'use strict';
// Desafio dos 3: cinco pontos da linha, três bolas em cada um. Segure e solte no verde; a bola dourada vale 2.
const Desafio=(()=>{
const {E,INK,canvas}=Fig,A=Engine.A,TAU=Math.PI*2,SPOTS=['Canto esquerdo','Ala esquerda','De frente','Ala direita','Canto direito'];
function create(cv,o){ // o: teams, stadium, ball, level, say(texto), event(som), done(placar)
 const c=cv.getContext('2d'),S={sc:[0,0],log:[[],[]],spot:0,n:0,ph:'',t:0,T:0,pow:0,net:0,bend:0,view:0,run:0};let W,H,dpr,u,bg,sp,rv,over=false;
 const me=o.teams[0].players[0],foe=o.teams[1],w=()=>[.115,.085,.062][o.level]+me.st.chu*.007-(S.n===2?.02:0)-Math.abs(S.spot-2)*.004,C=.72,FILL=[1.05,.85,.7][o.level];
 function resize(a,b,r){dpr=r;W=a*r;H=b*r;cv.width=W;cv.height=H;u=H*.175;bg=canvas(W*1.5,H);Render.postcard(bg,o.stadium,Math.ceil(W*1.5),Math.ceil(H),false);
  const g=bg.getContext('2d'),L=Render.LOOK[o.stadium];g.fillStyle=o.stadium==='arena'?'#1d114780':'#1a144022';g.fillRect(0,0,W*1.5,H*.68);g.strokeStyle=L.line;g.lineWidth=H*.014;g.beginPath();g.ellipse(W*.75,H*.7,W*.66,H*.255,0,0,Math.PI);g.stroke();
  sp=Fig.sprite(me,o.teams[0].kit,Math.ceil(u*1.2));rv=foe.players.map(p=>Fig.sprite(p,foe.kit,Math.ceil(u*.8)))}
 function go(ph){S.ph=ph;S.t=0;if(ph==='aim'){S.pow=0;S.hold=false;o.say(S.n===2?'Bola dourada: vale 2!':S.n===0?SPOTS[S.spot]:'Segure e solte no verde')}}
 function press(){S.want=true;if(S.ph==='aim'&&!S.hold){S.hold=true;S.pt=0}}
 function release(){S.want=false;if(S.ph!=='aim'||!S.hold)return;S.hold=false;const e=S.pow-C,k=w(),q=Math.abs(e)<=k?2:Math.abs(e)<=k+.07?1:0;S.res=q===2?1:q===1&&Math.random()<.3?1:0;S.rim=S.res?q===1:Math.abs(e)<.34;S.dir=e<0?-1:1;S.q=q;go('fly');o.event('shoot')}
 const wave=t=>{const q=t%2;return q<1?q:2-q};
 function land(){const v=S.n===2?2:1;S.log[0].push(S.res?v:0);if(S.res){S.sc[0]+=v;S.net=1;S.bend=.4;o.event(v===2?'goal':'swish');o.say(v===2?'Dourada! +2':S.q===2?'Na mosca!':'Caiu!',1)}else{o.event(S.rim?'rim':'air');S.bend=S.rim?.6:0;o.say(S.dir<0?'Faltou força!':'Forte demais!',1)}go('res')}
 function rival(){const p=[.34,.5,.64][o.level];S.rr=[0,1,2].map(i=>Math.random()<p-(i===2?.06:0)?(i===2?2:1):0);S.ri=0;S.rp=foe.players[S.spot%5];S.rs=rv[S.spot%5];go('rival');o.say(S.rp.name+' vai arremessar')}
 function step(dt){S.T+=dt;S.t+=dt;S.net=Math.max(0,S.net-dt*.9);S.bend=Math.max(0,S.bend-dt*3);if(over)return;if(!S.ph)go('walk');S.view+=((S.spot-2)-S.view)*Math.min(1,dt*5);
  if(S.ph==='walk'&&S.t>.7){go('aim');if(S.want)press()}
  if(S.ph==='aim'&&S.hold){S.pt+=dt/FILL;S.pow=wave(S.pt)}
  if(S.ph==='fly'&&S.t>.95)land();
  if(S.ph==='res'&&S.t>1){if(S.n<2){S.n++;go('aim')}else rival()}
  if(S.ph==='rival'&&S.t>.75+S.ri*.6){if(S.ri<3){const v=S.rr[S.ri++];S.log[1].push(v);S.sc[1]+=v;if(v)S.net=.8;o.event(v?'swish':'rim');o.say(v?S.rp.name+' acertou'+(v===2?' a dourada!':'!'):S.rp.name+' errou')}else if(S.spot<4){S.spot++;S.n=0;go('walk')}else{over=true;o.done(S.sc)}}}
 function draw(){
  c.setTransform(1,0,0,1,0,0);c.drawImage(bg,-W*.25-S.view*W*.05,0);const hx=W/2,hy=H*.415,hu=H*.17,turn=S.view*.42,L=Render.LOOK[o.stadium],riv=S.ph==='rival',gold=S.n===2&&!riv;
  const hopt={turn,net:S.net,bend:S.bend,rim:L.rim,pole:L.board[0],floorY:H*.71};Render.frontHoop(c,hx,hy,hu,{...hopt,part:'back'});
  const px=W/2-u*2,py=H*.985,spr=riv?S.rs:sp,ry=riv?((S.t-.35)%.6)/.6:0,fly=S.ph==='fly'?Math.min(1,S.t/.95):S.ph==='res'?1:0,kind=gold?'ouro':o.ball==='ouro'?'classica':o.ball;
  // carrinho de bolas
  const bx=W/2+u*1.5,by=H*.9;c.fillStyle=INK;c.beginPath();c.roundRect(bx-u*.1,by-u*.02,u*1.6,u*.14,u*.07);c.fill();c.fillRect(bx+u*.12,by,u*.09,u*.42);c.fillRect(bx+u*1.2,by,u*.09,u*.42);if(!riv)for(let i=S.n+(S.ph==='aim'||S.ph==='walk'?1:1);i<3;i++)Fig.ball(c,bx+u*(.22+i*.48),by-u*.24,u*.23,i,i===2?'ouro':o.ball==='ouro'?'classica':o.ball);
  const drawBall=()=>{if(riv){if(S.ri>=3||S.t<.35)return;const e=Math.max(0,ry),X=px+(hx-px)*e,Y=py-u*2.3+(hy-hu*.1-(py-u*2.3))*e-Math.sin(e*Math.PI)*u*.9;Fig.ball(c,X,Y,u*(.25-.09*e),e*8,S.ri===2?'ouro':'classica');return}
   if(fly>0){let X,Y,R;const miss=!S.res,tx=hx+(miss?hu*(S.rim?.34:.95)*(S.spot%2?1:-1):0),ty=hy-hu*.12+(miss&&!S.rim?(S.dir<0?hu*.7:-hu*.9):0),e=fly;X=px+(tx-px)*e;Y=(py-u*2.45)+(ty-(py-u*2.45))*e-Math.sin(e*Math.PI)*u*1.15;R=u*(.27-.1*e);
    if(S.ph==='res'){const q=S.t;if(S.res)Y=Math.min(H*.7,hy+q*q*u*6);else{X=tx+(S.spot%2?1:-1)*q*u*(S.rim?1.7:.7);Y=Math.min(H*.72,ty-(S.rim?Math.sin(Math.min(1,q*2.6)*Math.PI)*u*.5:0)+q*q*u*5)}}
    Fig.ball(c,X,Y,R,e*9,kind);return}
   const up=S.hold?1:0,bz=Math.abs(Math.cos(S.T*4.4))*.8;if(up)Fig.ball(c,px,py-u*1.12*2.42,u*.27,0,kind);else Fig.ball(c,px+u*.62,py-u*(.24+bz),u*.27,S.T,kind)};
  const inNet=S.ph==='res'&&S.res&&S.t<.4;if(fly>.7||riv&&ry>.7)drawBall();Render.frontHoop(c,hx,hy,hu,{...hopt,part:'front'});void inNet;
  const act=riv?(ry>.02&&ry<.45&&S.ri<3?A.SHOOT:S.ri>=3?A.NONE:A.PREP):S.hold?A.PREP:S.ph==='fly'?A.SHOOT:S.ph==='res'&&S.t>.35?(S.res?A.PARTY:A.SAD):0,jump=S.ph==='fly'?Math.max(0,Math.sin(Math.min(1,S.t/.5)*Math.PI))*.35:0;
  c.beginPath();c.ellipse(px,py,u*.6,u*.15,0,0,TAU);c.fillStyle='#0004';c.fill();if(S.hold&&!riv)drawBall();
  c.save();c.translate(px,py-jump*u);c.scale(u*1.12,u*1.12);Fig.body(c,spr,{view:S.ph==='res'&&S.t>.35?0:2,act,at:.3,t:S.T,dance:3,z:jump,run:S.ph==='walk'?S.t*5:0,v:S.ph==='walk'?4:0,has:act===0&&!riv,bz:Math.abs(Math.cos(S.T*4.4))*.8});c.restore();
  if(!S.hold&&!(fly>.7)&&!(riv&&ry>.7))drawBall();
  if(S.ph==='aim'){ // barra
   const h=H*.5,b=H*.085,x=W/2-u*4.1,y=H*.4,k=w(),q=H*.012;c.fillStyle=INK;c.beginPath();c.roundRect(x-q,y-q,b+q*2,h+q*2,b*.5);c.fill();c.save();c.beginPath();c.roundRect(x,y,b,h,b*.42);c.clip();c.fillStyle='#fff';c.fillRect(x,y,b,h);c.fillStyle='#ffd21f';c.fillRect(x,y+h*(1-C-k-.07),b,h*(k*2+.14));c.fillStyle='#25b34b';c.fillRect(x,y+h*(1-C-k),b,h*k*2);c.restore();
   const m=y+h*(1-S.pow),on=Math.abs(S.pow-C)<=k;c.beginPath();c.moveTo(x-q*1.5,m);c.lineTo(x-q*6,m-q*3);c.lineTo(x-q*6,m+q*3);c.closePath();c.fillStyle=on?'#7be06a':'#ff5a1f';c.fill();c.strokeStyle=INK;c.lineWidth=q*.6;c.stroke();c.fillStyle=INK;c.fillRect(x-q,m-q*.45,b+q*2,q*.9)}
 }
 return {S,resize,step,draw,press,release,get over(){return over}};
}
return {create};
})();
