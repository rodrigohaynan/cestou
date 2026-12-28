'use strict';
// Câmera, quadras e efeitos da partida.
const Render=(()=>{
const {HL,HW,HX,HZ,BX,R3,A}=Engine,{INK,P,E,L,shade,canvas}=Fig,TAU=Math.PI*2;
const LOOK={
 campinho:{g1:'#3a6fd0',g2:'#3a6fd0',out:'#5d6675',paint:'#e8562f',line:'#ffffff',rim:'#e5242f',board:['#17224f','#ffb01f'],dust:'#d5dcea'},
 praia:{g1:'#ff8a5c',g2:'#ff8a5c',out:'#f3d38e',paint:'#18a7b8',line:'#fffdf2',rim:'#1b6fd8',board:['#0f8fa3','#fff'],dust:'#fff0c4',dot:'#d9b26a88'},
 escola:{g1:'#2fa36b',g2:'#2fa36b',out:'#c9583a',paint:'#ffc52e',line:'#ffffff',rim:'#1b4fd8',board:['#ffffff','#1b4fd8'],dust:'#d5f5e0'},
 arena:{g1:'#e2a35c',g2:'#dc9a50',out:'#3a1f6e',paint:'#7a37c8',line:'#ffffff',rim:'#e5242f',board:['#1d1147','#ff8a1f'],dust:'#ffe6c2',seam:'#b9742f66'},
 pantanal:{g1:'#b9783f',g2:'#b07038',out:'#6d9a37',paint:'#0f7a4d',line:'#fff6d8',rim:'#f58220',board:['#0c5a38','#ffd21f'],dust:'#ecd3a4',seam:'#7a4a2299'},
 lua:{g1:'#3b2f7a',g2:'#3b2f7a',out:'#8c89a8',paint:'#d43fa8',line:'#5ff2ff',rim:'#d43fa8',board:['#2a1f5c','#ff7ad9'],dust:'#e0defa',dot:'#6f6b9266'}};
const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};

// ---------- cenários: 1 unidade = 1 m na linha do fundo; y=0 é o chão atrás da placa, y negativo sobe
function sky(c,id,W,H){
 const g=c.createLinearGradient(0,-H,0,0),s={campinho:['#39a7ee','#bfeaff'],praia:['#23a4f0','#c6f3ff'],escola:['#4bb4f5','#dcf5ff'],arena:['#140a33','#4a2a8f'],pantanal:['#f5683c','#ffd98a'],lua:['#070716','#1d1840']}[id];
 g.addColorStop(0,s[0]);g.addColorStop(1,s[1]);c.fillStyle=g;c.fillRect(0,-H,W,H+1);
 const cloud=(x,y,r)=>{c.fillStyle='#fff';for(const [a,b,q] of [[0,0,1],[1,-.5,1.25],[2.1,-.1,1],[-.9,.2,.7],[3,.25,.7]]){c.beginPath();c.arc(x+a*r,y+b*r,q*r,0,TAU);c.fill()}c.fillRect(x-.9*r,y,3.9*r,.95*r)};
 if(id==='arena'){for(let x=0;x<W;x+=2.6)P(c,`M${x} -10.4L${x+1.3} -11.6L${x+2.6} -10.4M${x} -10.4H${x+2.6}M${x} -11.6H${x+2.6}`,null,'#6d4bb8',.16);for(let x=3;x<W;x+=6.5){c.fillStyle='#ffe9b018';c.beginPath();c.moveTo(x-.4,-10.3);c.lineTo(x+.4,-10.3);c.lineTo(x+4,0);c.lineTo(x-4,0);c.fill();E(c,x,-10.2,.5,.3,'#fff6c8',INK,.08)}}
 else if(id==='lua'){for(let i=0;i<170;i++){c.fillStyle=['#fff','#ffe9a8','#a8e8ff'][i%3];const q=.08+hash(i+7)*.14;c.beginPath();c.arc(hash(i)*W,-hash(i+50)*H,q,0,TAU);c.fill()}
  const x=W*.44,y=-H*.66,r=2.7;E(c,x,y,r*1.15,r*1.15,'#5bb8ff33');E(c,x,y,r,r,'#2b8fe0');c.save();c.beginPath();c.arc(x,y,r,0,TAU);c.clip();P(c,`M${x-2.4} ${y-1.4}q1.6 -1.6 2.8 -.4q-.4 1.6 -1.8 1.6zM${x+.2} ${y+.6}q1.8 -.9 2.2 .6q-.8 1.8 -2 1.2z`,'#46c060',null);E(c,x+1.4,y+.5,r*1.05,r*1.2,'#0a0a2a55');c.restore();
  E(c,W*.72,-H*.75,.9,.9,'#f2a65a');c.save();c.translate(W*.72,-H*.75);c.rotate(-.35);c.beginPath();c.ellipse(0,0,1.7,.42,0,0,TAU);c.strokeStyle='#ffe0b0';c.lineWidth=.2;c.stroke();c.restore()}
 else if(id==='pantanal'){E(c,W*.5,-H*.38,4.4,4.4,'#fff2b044');E(c,W*.5,-H*.38,3,3,'#fff0a0');for(let i=0;i<7;i++){c.fillStyle='#ffffff40';c.fillRect(hash(i)*W,-H*.9+hash(i+9)*H*.5,8+hash(i)*10,.35)}for(let i=0;i<9;i++){const x=W*.33+i*1.4+(i%2),y=-H*.78+Math.abs(i-4)*.35;P(c,`M${x-.6} ${y-.3}Q${x-.2} ${y-.4} ${x} ${y}Q${x+.2} ${y-.4} ${x+.6} ${y-.3}`,null,'#5b2b3f',.13)}}
 else{E(c,W*.6,-H*.76,2.6,2.6,'#fff7b055');E(c,W*.6,-H*.76,1.7,1.7,'#ffe45c');for(let i=0;i<7;i++)cloud(W*(i+.3)/7+hash(i)*4,-H*(.45+hash(i+3)*.42),.6+hash(i+5)*.6)}
 const hills=(y,h,col,seed)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,0);for(let x=0;x<=W;x+=.5)c.lineTo(x,-y-h*(.5+.32*Math.sin(x*.21+seed)+.18*Math.sin(x*.53+seed*2)));c.lineTo(W,0);c.fill()};
 if(id==='campinho'){hills(1.5,3.2,'#6cc5a0',1);hills(.5,2.4,'#4fae7c',4)}
 if(id==='escola')hills(.8,2.2,'#7fd0a4',2);
 if(id==='pantanal'){hills(1.5,1.6,'#b4543f',3);c.fillStyle='#ffc777';c.fillRect(0,-2.4,W,2.5);for(let i=0;i<60;i++){c.fillStyle='#fff3c0aa';c.fillRect(hash(i)*W,-2.3+hash(i+4)*2,1+hash(i+2)*2,.1)}}
 if(id==='praia'){hills(2.6,1.1,'#5ab98f',5);c.fillStyle='#1494d8';c.fillRect(0,-3.2,W,3.3);c.fillStyle='#3fc3e6';c.fillRect(0,-1.7,W,1.8);for(let i=0;i<80;i++){c.fillStyle='#ffffffb0';c.fillRect(hash(i)*W,-3+hash(i+4)*2.8,.8+hash(i+2)*2,.11)}for(const x of [W*.36,W*.68])P(c,`M${x-1} -3.3H${x+1}L${x+.6} -2.8H${x-.6}ZM${x} -3.4V-5.6L${x+1} -3.6Z`,'#fff',INK,.08)}
 if(id==='lua'){hills(.3,2,'#6f6b92',2);for(let i=0;i<12;i++)E(c,hash(i)*W,-.4-hash(i+3)*.8,.5+hash(i+1),.18,'#575377')}
 if(id==='arena')hills(.5,1.6,'#1a1c50',2);
}
function person(c,x,y,i,up,cols){const col=cols[Math.floor(hash(i*3.1)*cols.length)],sk=Data.SKIN[Math.floor(hash(i*7.7)*6)],h=Data.HAIR[Math.floor(hash(i*5.3)*5)];
 if(up){L(c,[[x-.26,y-.42],[x-.42,y-1.05]],sk,.15);L(c,[[x+.26,y-.42],[x+.42,y-1.05]],sk,.15)}
 c.fillStyle=col;c.beginPath();c.roundRect(x-.33,y-.58,.66,.8,.2);c.fill();E(c,x,y-.82,.27,.29,h);E(c,x,y-.74,.24,.24,sk);c.fillStyle=INK;c.fillRect(x-.12,y-.78,.06,.09);c.fillRect(x+.06,y-.78,.06,.09)}
function palm(c,x,h,lean=0){P(c,`M${x-.18} 0Q${x-.1+lean} ${-h*.5} ${x+lean-.1} ${-h}L${x+lean+.16} ${-h}Q${x+.2+lean} ${-h*.5} ${x+.22} 0Z`,'#a8693c',INK,.08);for(const a of [-2.9,-2.4,-1.7,-1,-.5,-.1])P(c,`M${x+lean} ${-h}q${Math.cos(a)*1.1} ${Math.sin(a)*1.2-.3} ${Math.cos(a)*2.3} ${Math.sin(a)*1+.9}q${-Math.cos(a)*.5} ${-1.1} ${-Math.cos(a)*2.3} ${-Math.sin(a)*1-.9}z`,a<-1.5?'#23944a':'#2fae4a',INK,.06)}
function tree(c,x,h,col,r){L(c,[[x,0],[x,-h]],INK,.42);L(c,[[x,0],[x,-h]],'#80502e',.28);for(const [a,b,q] of [[-.7,0,.8],[.7,0,.8],[0,-.6,1],[-.35,.35,.6],[.4,.35,.6]])E(c,x+a*r,-h+b*r,q*r,q*r,col,INK,.12);for(const [a,b,q] of [[-.7,0,.8],[.7,0,.8],[0,-.6,1],[-.35,.35,.6],[.4,.35,.6]])E(c,x+a*r,-h+b*r,q*r-.06,q*r-.06,col);E(c,x-.2*r,-h-.8*r,.45*r,.3*r,shade(col,.25))}
function capy(c,x,y,s,flip=1){c.save();c.translate(x,y);c.scale(s*flip,s);for(const q of [-.6,-.35,.35,.6])L(c,[[q,-.3],[q,0]],INK,.22);E(c,0,-.66,.95,.5,'#a0683a',INK,.08);P(c,'M.55 -1.25Q.6 -1.5 .8 -1.35Q1.35 -1.4 1.5 -1.05Q1.55 -.7 1.25 -.65L.7 -.6Z','#a0683a',INK,.08);E(c,1.02,-1.15,.07,.08,INK);E(c,1.42,-1,.07,.05,INK);P(c,'M1.12 -.82Q1.25 -.76 1.38 -.84',null,INK,.05);c.restore()}
function bird(c,x,y,s,flip=1){c.save();c.translate(x,y);c.scale(s*flip,s);L(c,[[-.1,-1],[-.12,0]],INK,.08);L(c,[[.12,-1],[.12,0]],INK,.08);P(c,'M-.8 -1.15Q-.3 -1.75 .4 -1.45Q.55 -1 .1 -.95Q-.4 -.9 -.8 -1.15Z','#fff',INK,.07);L(c,[[.35,-1.4],[.5,-2.1]],INK,.26);L(c,[[.38,-1.45],[.43,-1.65]],'#e5242f',.24);E(c,.53,-2.2,.18,.17,INK);P(c,'M.65 -2.32L1.35 -2.12L.66 -2.08Z',INK,INK,.04);c.restore()}
function stand(c,id,W,up,cols){ // tudo o que acompanha o campo
 const rows=(x0,x1,y0,n,dy,k,p=1)=>{for(let r=n-1;r>=0;r--)for(let x=x0+(r%2?.42:0);x<x1;x+=.86){const i=Math.floor(x*13+r*101);if(hash(i)>p)continue;person(c,x,y0-r*dy-(up&&hash(i+1)>.3?.3+hash(i+2)*.25:0),i,up&&hash(i+1)>.2,cols)}};
 if(id==='arena'){c.fillStyle='#2a1a5e';c.fillRect(0,-7.4,W,7.4);for(let r=0;r<8;r++){c.fillStyle=r%2?'#352273':'#402b86';c.fillRect(0,-.3-r*.86,W,.86)}rows(0,W,-.2,8,.86,0,.97);c.fillStyle='#ff8a1f';c.fillRect(0,-7.75,W,.45);c.fillStyle='#ffe14a';for(let x=0;x<W;x+=1.2)c.fillRect(x,-7.6,.6,.15)}
 if(id==='campinho'){
  const hs=['#f0503c','#ffd21f','#35b0d8','#f58ab4','#8bd05a','#f59a3c'];for(let x=0,i=0;x<W;i++){const w=3+hash(i)*2.6,h=2.6+hash(i+9)*1.9;const col=hs[i%6];c.fillStyle=col;c.strokeStyle=INK;c.lineWidth=.1;c.beginPath();c.rect(x,-h,w,h);c.fill();c.stroke();if(i%2)P(c,`M${x-.25} ${-h}L${x+w/2} ${-h-1.2}L${x+w+.25} ${-h}Z`,'#c4522f',INK,.1);else{c.fillStyle=shade(col,-.2);c.fillRect(x,-h,w,.35);if(i%4===0){c.fillStyle='#2b8fe0';c.beginPath();c.roundRect(x+w*.6,-h-.85,1,.85,.15);c.fill();c.stroke()}}
   c.fillStyle='#fff';c.fillRect(x+w*.16,-h+.75,.95,.85);c.fillStyle='#6fd0f0';c.fillRect(x+w*.16+.1,-h+.85,.75,.65);if(w>4){c.fillStyle='#fff';c.fillRect(x+w*.62,-h+.75,.95,.85);c.fillStyle='#6fd0f0';c.fillRect(x+w*.62+.1,-h+.85,.75,.65)}x+=w+.2}
  for(let i=0;i<9;i++)tree(c,3+i*(W/9)+hash(i)*3,2.3+hash(i)*.6,i%2?'#3f9b45':'#57b24d',1.15);
  for(const [x,y,q] of [[.3,-9.4,'#e5242f'],[.46,-10.6,'#ffd21f'],[.66,-9.2,'#7a37c8'],[.8,-10.4,'#2fae4a']]){const X=W*x;P(c,`M${X} ${y-.75}L${X+.6} ${y}L${X} ${y+.75}L${X-.6} ${y}Z`,q,INK,.08);P(c,`M${X} ${y+.75}q.5 .6 0 1.2t.1 1.2`,null,q,.1)}
  c.fillStyle='#e6dcc8';c.fillRect(0,-1.25,W,1.3);c.strokeStyle='#b9a98a';c.lineWidth=.05;for(let r=0;r<4;r++)for(let x=(r%2)*.5;x<W;x+=1)c.strokeRect(x,-1.25+r*.32,1,.32);rows(1,W,-.75,1,1,0,.62);
 }
 if(id==='praia'){c.fillStyle='#fbe6b4';c.fillRect(0,-.5,W,.6);for(let i=0;i<13;i++){const x=2+i*(W/13)+hash(i)*2;palm(c,x,5+hash(i+3)*2,hash(i+1)*1.6-.8);if(i%2===0){const X=x+3;L(c,[[X,0],[X,-2.9]],'#fff',.13);P(c,`M${X-1.7} -2.5Q${X} -4.3 ${X+1.7} -2.5Z`,['#e5242f','#1b4fd8','#f58220'][i/2%3],INK,.08);P(c,`M${X-.55} -2.5Q${X} -4.2 ${X+.55} -2.5Z`,'#fff',null)}}rows(1,W,.05,1,1,0,.72)}
 if(id==='escola'){for(let b=0;b<3;b++){const x=b*W/3+1.5,w=W/3-3;c.fillStyle=['#ffd98a','#ffb38a','#ffe7a8'][b];c.strokeStyle=INK;c.lineWidth=.12;c.beginPath();c.rect(x,-6.6,w,6.6);c.fill();c.stroke();c.fillStyle='#d9553c';c.fillRect(x-.4,-7.1,w+.8,.6);c.strokeRect(x-.4,-7.1,w+.8,.6);for(let i=0;i<w/2.6-1;i++)for(const y of [-5.9,-3.8]){c.fillStyle='#fff';c.fillRect(x+1+i*2.6,y,1.6,1.4);c.fillStyle=hash(i+y+b)>.75?'#ffe98a':'#74c8ee';c.fillRect(x+1.12+i*2.6,y+.12,1.36,1.16)}
   c.font='1.05px "Titan One"';c.textAlign='center';c.fillStyle='#1b4fd8';c.strokeStyle='#fff';c.lineWidth=.3;c.lineJoin='round';const n=['ESCOLA DA CESTA','GINÁSIO','BIBLIOTECA'][b];c.strokeText(n,x+w/2,-7.4);c.fillText(n,x+w/2,-7.4)}
  for(let i=0;i<4;i++)tree(c,i*W/3,3.2,'#3fae58',1.4);for(let r=1;r>=0;r--){c.fillStyle=r?'#c9d3dc':'#e3e9ee';c.fillRect(0,-.35-r*.8,W,.8)}rows(.5,W,-.25,2,.8,0,.9)}
 if(id==='pantanal'){for(let i=0;i<22;i++){const x=i*(W/22)+hash(i)*2;tree(c,x,2.6+hash(i+2)*2,['#2f7d3a','#3f9b45','#f06fb0','#2f7d3a','#ffc928','#4aa848'][i%6],1.3+hash(i+8)*.5)}c.fillStyle='#4d8a30';for(let x=0;x<W;x+=.22){c.beginPath();c.moveTo(x-.15,0);c.lineTo(x+(hash(x)-.5)*.5,-.5-hash(x+2)*.75);c.lineTo(x+.15,0);c.fill()}
  for(let i=0;i<15;i++){const x=2+i*(W/15)+hash(i+3)*2,j=up&&i%2?.4:0;if(i%3===2)bird(c,x,-.05-j,1.05,i%2?1:-1);else{capy(c,x,-.1-j,.95,i%2?1:-1);if(i%4===0)capy(c,x+1.9,-.05,.55,-1)}}}
 if(id==='lua'){for(let i=0;i<5;i++){const x=5+i*W/5;P(c,`M${x-3} 0Q${x-3} -4.2 ${x} -4.2Q${x+3} -4.2 ${x+3} 0Z`,'#dfe6ff',INK,.12);P(c,`M${x-2.4} -.6Q${x-2.3} -3.5 ${x} -3.5Q${x+2.3} -3.5 ${x+2.4} -.6Z`,'#8fe9ff',INK,.08);P(c,`M${x-1.7} -1.2Q${x-1.5} -2.8 ${x-.4} -3`,null,'#fff',.2);if(i%2){const X=x+6;P(c,`M${X} -6Q${X+1} -4.8 ${X+.9} -2.4L${X+1.7} -.7L${X+.8} -.9H${X-.8}L${X-1.7} -.7L${X-.9} -2.4Q${X-1} -4.8 ${X} -6Z`,'#fff',INK,.12);E(c,X,-3.7,.42,.42,'#35b0d8',INK,.1)}}
  for(let i=0;i<34;i++){const x=1+i*(W/34)+hash(i)*.8,y=-.1-(up?hash(i+4)*.6:0),q=['#7be06a','#ff9adf','#ffd25a','#8fd0ff'][i%4];E(c,x,y-.6,.45,.6,q,INK,.08);L(c,[[x,y-1.15],[x+.1,y-1.6]],INK,.07);E(c,x+.1,y-1.65,.11,.11,'#ffd21f',INK,.05);E(c,x,y-.75,.24,.24,'#fff',INK,.05);E(c,x+.05,y-.72,.11,.12,INK);P(c,`M${x-.18} ${y-.32}Q${x} ${y-.15} ${x+.18} ${y-.32}`,null,INK,.06);if(up){L(c,[[x-.4,y-.7],[x-.7,y-1.2]],q,.14);L(c,[[x+.4,y-.7],[x+.7,y-1.2]],q,.14)}}}
}

// Desenho do piso de cada quadra, no plano do chão. q(x0,y0,x1,y1,cor), blob(x,y,rx,ry,cor)
function floor(id,L,q,blob){
 q(-60,-HW-3,60,HW+9,L.out);q(-HL,-HW,HL,HW,L.g1);
 if(id==='arena'||id==='pantanal'){const n=id==='arena'?24:14;for(let i=0;i<n;i++){const y=-HW+i*2*HW/n;if(i%2)q(-HL,y,HL,y+2*HW/n,L.g2);for(let j=0;j<7;j++){const x=-HL+((hash(i*3.3)*4+j*4.6)%(2*HL));q(x,y,x+.05,y+2*HW/n,L.seam)}}}
 if(id==='campinho'){for(let i=0;i<70;i++)blob(hash(i)*30-15,hash(i+40)*16.8-8.4,.12+hash(i+3)*.25,.07,i%2?'#ffffff14':'#00000018');for(let i=0;i<5;i++)blob(hash(i+9)*26-13,hash(i+60)*14-7,1.4,.5,'#00000012')}
 if(id==='praia'||id==='lua')for(let i=0;i<34;i++){const x=hash(i)*46-23,y=(i%2?-1:1)*(HW+.4+hash(i+40)*1.6);blob(x,y,id==='lua'?.3+hash(i+2)*.7:.5,id==='lua'?.16:.1,L.dot)}
 // garrafões e círculo central pintados
 for(const s of [-1,1])q(s*HL,-2.45,s*(HX-4.4),2.45,L.paint);blob(0,0,2.1,2.1,L.paint);
}
function lines(id,L,line,arc){
 const e=.0;line(-HL,-HW,HL,-HW);line(-HL,HW,HL,HW);line(-HL,-HW,-HL,HW);line(HL,-HW,HL,HW);line(0,-HW,0,HW);arc(0,0,2.1,0,TAU);
 for(const s of [-1,1]){const k=s*(HX-4.4);line(s*HL,-2.45,k,-2.45);line(s*HL,2.45,k,2.45);line(k,-2.45,k,2.45);arc(k,0,2.1,s>0?Math.PI/2:-Math.PI/2,s>0?Math.PI*1.5:Math.PI/2);
  const a=Math.asin(5.9/R3),c=HX-Math.cos(a)*R3;line(s*HL,-5.9,s*c,-5.9);line(s*HL,5.9,s*c,5.9);arc(s*HX,0,R3,s>0?Math.PI-a:-a,s>0?Math.PI+a:a)}void e;
}

function create(cv,o){ // o: teams (com uniforme final), stadium, n, rain, ball, mirror, me, calm
 const c=cv.getContext('2d'),look=LOOK[o.stadium],id=o.stadium,M=o.mirror?-1:1,R={fx:[],trail:[],shake:0,zoom:1,cheer:0,t:0,cam:0,net:[0,0],ringt:[0,0],bend:[0,0],pop:null};
 let W=0,H=0,U=0,Fc=0,D=39.6,hor=0,camH=13.7,sprites=[],skyC,standC,uf=1,top=0,dpr=1;
 const cols=[o.teams[0].kit.c1,o.teams[0].kit.c2,o.teams[1].kit.c1,o.teams[1].kit.c2,'#ffffff','#ffb01f'];
 function resize(w,h,ratio){
  dpr=ratio;W=Math.round(w*ratio);H=Math.round(h*ratio);cv.width=W;cv.height=H;U=Math.min(H,W/1.62);Fc=3.86*U;hor=H-U*1.755;
  top=Y(0,-HW-1,0);uf=s(-HW-1)*.7;const wu=74,hu=Math.max(13.5,top/uf+1.5);
  skyC=canvas(wu*uf*.8,hu*uf);let g=skyC.getContext('2d');g.setTransform(uf,0,0,uf,0,hu*uf);sky(g,id,wu*.8,hu);
  standC=[0,1].map(u=>{const k=canvas(wu*uf,hu*uf),q=k.getContext('2d');q.setTransform(uf,0,0,uf,0,hu*uf);stand(q,id,wu,u,cols);q.globalCompositeOperation='source-atop';q.fillStyle=id==='arena'?'#1d114788':'#1a144022';q.fillRect(0,-hu,wu,hu+1);return k});
  sprites=[];const px=Math.round(s(4)*1.15);o.teams.forEach(t=>{for(let i=0;i<o.n;i++)sprites.push(Fig.sprite(t.players[i],t.kit,px))});R.sprites=sprites;
 }
 const s=y=>Fc/(D-y),X=(x,y)=>W/2+(x*M-R.cam)*s(y),Y=(x,y,z)=>hor+camH*s(y)-z*s(y);
 const quad=(x0,y0,x1,y1,fill)=>{c.beginPath();c.moveTo(X(x0,y0),Y(0,y0,0));c.lineTo(X(x1,y0),Y(0,y0,0));c.lineTo(X(x1,y1),Y(0,y1,0));c.lineTo(X(x0,y1),Y(0,y1,0));c.closePath();c.fillStyle=fill;c.fill()};
 const LW=.09,line=(x0,y0,x1,y1)=>{if(Math.abs(y0-y1)<.01)quad(Math.min(x0,x1)-LW/2,y0-LW,Math.max(x0,x1)+LW/2,y1+LW,look.line);else quad(x0-LW/2,y0,x0+LW/2,y1,look.line)};
 const ring=(x,y,rx,a0,a1)=>{c.beginPath();for(let i=0;i<=36;i++){const a=a0+(a1-a0)*i/36,px=x+Math.cos(a)*rx,py=y+Math.sin(a)*rx;c[i?'lineTo':'moveTo'](X(px,py),Y(0,py,0))}};
 const arc=(x,y,rx,a0,a1)=>{ring(x,y,rx,a0,a1);c.strokeStyle=look.line;c.lineWidth=.1*s(y);c.stroke()};
 const blob=(x,y,rx,ry,col)=>{ring(x,y,1,0,0);c.beginPath();c.ellipse(X(x,y),Y(0,y,0),rx*s(y),(rx===ry?ry*.355:ry*.5)*s(y),0,0,TAU);c.fillStyle=col;c.fill()};
 function field(){
  floor(id,look,quad,blob);c.save();c.translate(X(0,0),Y(0,0,0));c.scale(1,.36);Fig.ball(c,0,0,1.25*s(0),0,'classica');c.restore();c.globalAlpha=.45;ring(0,0,1.5,0,TAU);c.fillStyle=look.paint;c.fill();c.globalAlpha=1;lines(id,look,line,arc)}
 const poly3=(pts,fill,st,w=.05)=>{c.beginPath();pts.forEach((p,i)=>c[i?'lineTo':'moveTo'](X(p[0],p[1]),Y(0,p[1],p[2])));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(st){c.strokeStyle=st;c.lineWidth=w*s(0);c.lineJoin='round';c.stroke()}};
 function boards(){
  const yb=-HW-.55,h=.72,x0=-HL-.5,x1=HL+.5,k=s(yb);poly3([[x0,yb,0],[x1,yb,0],[x1,yb,h],[x0,yb,h]],look.board[0],INK);
  c.font=`${.5*k}px "Titan One"`;c.textBaseline='middle';c.textAlign='center';c.fillStyle=look.board[1];const words=['CESTOU!',o.teams[0].name.toUpperCase(),'JOGO LIMPO',o.teams[1].name.toUpperCase()];
  for(let i=0;i<6;i++){const x=-HL+2.5+i*5;c.fillText(words[i%4],X(x*M,yb),Y(0,yb,h/2),4.6*k)}
 }
 // Tabela virada de leve para a torcida, para a criança enxergar o quadrado e o aro.
 const RR=.43;
 function hoop(q,big,front){
  const x=q*HX,k=s(0),r=RR*big,bend=R.bend[q>0?1:0],zz=HZ-bend*.12,cx=X(x,0),cy=Y(0,0,zz),lw=.1*k;
  if(!front){
   const px=q*(HL+1.1),pole=(w,col)=>{c.beginPath();c.moveTo(X(px,-.2),Y(0,-.2,0));c.lineTo(X(px,-.2),Y(0,-.2,2.5));c.quadraticCurveTo(X(px,-.2),Y(0,-.2,3.5),X(q*(BX+.15),0),Y(0,0,3.45));c.lineWidth=w*k;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';c.stroke()};
   poly3([[px-.55,.25,0],[px+.55,.25,0],[px+.55,-.6,0],[px-.55,-.6,0]],shade(look.board[0],-.3),INK);pole(.4,INK);pole(.28,look.board[0]);
   const b=(u,z)=>[X(q*(BX+u*.62),0)+0,Y(0,0,z)+u*.2*k],path=(a,z0,z1)=>{c.beginPath();[[-a,z0],[a,z0],[a,z1],[-a,z1]].forEach((p,i)=>{const [m,n]=b(p[0],p[1]-bend*.05);c[i?'lineTo':'moveTo'](m,n)});c.closePath()};
   c.lineJoin='round';path(.98,2.82,4.12);c.fillStyle='#ffffffee';c.fill();c.strokeStyle=INK;c.lineWidth=.2*k;c.stroke();c.strokeStyle=look.rim;c.lineWidth=.1*k;c.stroke();path(.36,3.14,3.66);c.lineWidth=.07*k;c.stroke();
   if(big>1){path(.98,2.82,4.12);c.fillStyle='#7be06a55';c.fill()}
   L(c,[[X(q*(BX-.05),0),cy],[cx+q*M*r*k*.9,cy]],INK,.14*k);
   c.beginPath();c.ellipse(cx,cy,r*k,r*k*.36,0,Math.PI,TAU);c.strokeStyle=INK;c.lineWidth=lw*1.7;c.stroke();c.strokeStyle='#d8420f';c.lineWidth=lw;c.stroke();
  }else{
   const i=q>0?1:0,w=R.net[i]>0?Math.sin(R.net[i]*22)*R.net[i]*.35:0,nh=(.62+(R.net[i]>.45?.12:0))*k*(big>1?1.2:1);c.strokeStyle='#ffffff';c.lineCap='round';
   for(const [col,lw2] of [[INK+'55',.075],['#ffffff',.045]]){c.strokeStyle=col;c.lineWidth=lw2*k;c.beginPath();for(let a=0;a<8;a++){const g=a/8*TAU,h=(a+1.6)/8*TAU,g2=(a-1.6)/8*TAU;for(const e of [h,g2]){c.moveTo(cx+Math.cos(g)*r*k,cy+Math.sin(g)*r*k*.36);c.quadraticCurveTo(cx+Math.cos((g+e)/2)*r*k*.86+w*k*.6,cy+nh*.5+Math.sin((g+e)/2)*r*k*.3,cx+Math.cos(e)*r*k*.58+w*k,cy+nh+Math.sin(e)*r*k*.2)}}c.stroke()}
   c.beginPath();c.ellipse(cx,cy,r*k,r*k*.36,0,0,Math.PI);c.strokeStyle=INK;c.lineWidth=lw*1.7;c.stroke();c.strokeStyle='#ff5a1f';c.lineWidth=lw;c.stroke();
  }
 }
 const shadow=(x,y,r,a=.28)=>{c.beginPath();c.ellipse(X(x,y),Y(0,y,0),r*s(y),r*.36*s(y),0,0,TAU);c.fillStyle=`rgba(20,10,30,${a})`;c.fill()};
 function puff(x,y,z,n,col,sp=2,kind='dot'){for(let i=0;i<n;i++)R.fx.push({x,y,z,vx:(Math.random()-.5)*sp*2,vy:(Math.random()-.5)*sp,vz:Math.random()*sp*1.3+.5,l:.4+Math.random()*.4,m:.8,r:.06+Math.random()*.1,col,kind})}
 function confetti(n=90){const pal=[...cols.slice(0,4),'#ffb01f','#fff'];for(let i=0;i<n;i++)R.fx.push({scr:1,x:Math.random()*W,y:-Math.random()*H*.5,vx:(Math.random()-.5)*H*.1,vy:H*(.22+Math.random()*.25),l:3.4,m:3.4,r:H*.011*(1+Math.random()),a:Math.random()*6,col:pal[i%pal.length],kind:'conf'})}
 function event(e,v){const p=e.p>=0?v.P[e.p]:null,B=v.ball,side=B.x>0?1:0;
  if((e.k==='jump'||e.k==='dash'||e.k==='lunge')&&p)puff(p.x,p.y,.05,5,look.dust,1.4);if(e.k==='steal'&&p)puff(p.x,p.y,1,7,'#ffd21f',2.4,'star');
  if(e.k==='block'&&p){puff(p.x,p.y,2.6,12,'#fff',3,'star');R.shake=.3}if(e.k==='rim'){R.bend[side]=.5;puff(B.x,0,HZ,4,'#ffd21f',1.6,'star')}
  if(e.k==='shoot'&&e.q===2&&p)R.pop={x:p.x,y:p.y,t:.8};
  if(e.k==='super'){R.shake=.35;R.flash=.25}if(e.k==='power'&&p)puff(p.x,p.y,1,16,'#7ef0ff',3,'star');
  if(e.k==='goal'){const i=e.t?0:1;R.net[i]=1;R.cheer=e.pts===3||e.kind==='enterrada'?3.5:2;puff((e.t?-1:1)*HX,.1,HZ-.4,e.sup?24:9,e.sup?'#ff9a1a':'#fff',2.6,'star');if(e.kind==='enterrada'){R.bend[i]=1.4;R.shake=e.sup?.6:.3}if(e.sup||e.buz)confetti(100)}
  if(e.k==='bounce')puff(B.x,B.y,.05,3,look.dust,.8);if(e.k==='end'){R.cheer=6;confetti(130)}}
 function player(v,i){
  const p=v.P[i],sp=sprites[i],k=s(p.y),dx=p.dx*M,ad=Math.abs(dx),view=ad>.5?1:p.dy<0?2:0,flip=dx<0?-1:1,ctl=v.ctl.indexOf(i),B=v.ball,has=B.own===i,t=Math.floor(i/o.n),def=!has&&v.team>=0&&v.team!==t&&B.own>=0&&Math.hypot(p.x-B.x,p.y-B.y)<3.4&&v.phase==='play';
  if(p.sd&&v.phase!=='end'){for(let j=0;j<5;j++){const f=(R.t*2+j/5)%1;c.globalAlpha=(1-f)*.8;E(c,X(p.x-p.dx*f*1.6+Math.sin(j*9)*.2,p.y),Y(0,p.y,p.z+.9+Math.cos(j*7)*.6),.42*k*(1-f*.6),.42*k*(1-f*.6),['#ff4d1a','#ff9a1a','#ffe14a'][j%3])}c.globalAlpha=1}
  c.save();c.translate(X(p.x,p.y),Y(0,p.y,p.z));c.scale(k,k);
  Fig.body(c,sp,{view:p.act===A.PARTY&&!(p.v>1)||p.act===A.SAD?0:view,flip:view===1&&p.act!==A.PARTY?flip:1,run:p.run,v:p.v,act:p.act,at:p.at,t:R.t+i*.37,dance:v.phase==='end'?i%4:3,has,bz:B.z,def,z:p.z});c.restore();
  if(ctl>=0&&(v.phase==='play'||v.phase==='kickoff')){const me=ctl===o.me||o.me<0&&ctl===0,h=2.5*sp.sc+p.z+(p.act===A.PREP||p.act===A.JUMP||p.act===A.SHOOT?.45:0),x=X(p.x,p.y),y=Y(0,p.y,h)-Math.abs(Math.sin(R.t*5))*.08*k,q=.2*k;
   c.beginPath();c.moveTo(x-q,y-q);c.lineTo(x+q,y-q);c.lineTo(x,y+q*.45);c.closePath();c.fillStyle=me?'#ffd21f':'#35e0ff';c.fill();c.strokeStyle=INK;c.lineWidth=.05*k;c.stroke();
   if(!(v.pow[ctl]>0)){c.font=`700 ${Math.max(.34*k,11*dpr)}px "Baloo 2",sans-serif`;c.textAlign='center';c.textBaseline='alphabetic';c.lineWidth=.11*k;c.strokeStyle=INK;c.lineJoin='round';c.strokeText(sp.p.name,x,y-q*1.35);c.fillStyle='#fff';c.fillText(sp.p.name,x,y-q*1.35)}
  }
 }
 // Barra de arremesso: segurar e soltar no verde.
 function meter(v){for(const t of [0,1]){const w=v.pow[t],z=v.zone?.[t];if(!(w>0)||!z||v.phase!=='play'||o.me>=0&&t!==o.me)continue;const p=v.P[v.ctl[t]],k=s(p.y),h=1.7*k,b=.3*k,x=X(p.x,p.y)-(p.dx*M>0?1:-1)*.95*k-b/2,y=Y(0,p.y,2.15),q=.07*k;
  c.fillStyle=INK;c.beginPath();c.roundRect(x-q,y-q,b+q*2,h+q*2,b*.6);c.fill();c.save();c.beginPath();c.roundRect(x,y,b,h,b*.45);c.clip();c.fillStyle='#ffffff';c.fillRect(x,y,b,h);c.fillStyle='#ffd21f';c.fillRect(x,y+h*(1-z[1]-.12),b,h*(z[1]-z[0]+.3));c.fillStyle='#25b34b';c.fillRect(x,y+h*(1-z[1]),b,h*(z[1]-z[0]));c.restore();
  const on=w>=z[0]&&w<=z[1],m=y+h*(1-w);c.beginPath();c.moveTo(x-q*2.6,m);c.lineTo(x-q*7,m-q*3.4);c.lineTo(x-q*7,m+q*3.4);c.closePath();c.fillStyle=on?'#7be06a':'#ff5a1f';c.fill();c.strokeStyle=INK;c.lineWidth=q*.8;c.stroke();c.fillStyle=INK;c.fillRect(x-q,m-q*.7,b+q*2,q*1.4)}}
 function item(it){const k=s(it.y)*.72,x=X(it.x,it.y),y=Y(0,it.y,.75+Math.sin(R.t*3)*.1);shadow(it.x,it.y,.4);c.save();c.translate(x,y);c.scale(k,k);const col=['#ffd21f','#f062a6','#7be06a','#8fe9ff'][it.k];E(c,0,0,.72,.72,col,INK,.09);E(c,-.22,-.28,.2,.13,'#ffffffb0');
  if(it.k===0){c.fillStyle=INK;c.scale(.8,.8);c.fill(new Path2D(Fig.ICON.raio))}if(it.k===1)P(c,'M-.28 .42L.28 .28L-.28 .12L.28 -.02L-.28 -.18L.28 -.32M0 -.36V-.56M-.12 -.46L0 -.58L.12 -.46',null,INK,.09);if(it.k===2){P(c,'M-.42 -.12L-.24 .42H.24L.42 -.12M-.3 .16H.3M-.12 -.1L-.06 .42M.12 -.1L.06 .42',null,INK,.07);E(c,0,-.14,.44,.13,'#ff5a1f',INK,.08)}if(it.k===3)for(let i=0;i<3;i++){c.save();c.rotate(i*Math.PI/3);L(c,[[0,-.46],[0,.46]],INK,.09);L(c,[[-.13,-.38],[0,-.25],[.13,-.38]],INK,.07);L(c,[[-.13,.38],[0,.25],[.13,.38]],INK,.07);c.restore()}c.restore()}
 function draw(v,dt){
  if(!W)return;
  R.t+=dt;const B=v.ball,lim=Math.max(0,HL+4.2-W/2/s(1));for(const i of [0,1]){R.net[i]=Math.max(0,R.net[i]-dt*.9);R.bend[i]=Math.max(0,R.bend[i]-dt*4)}
  let tx=B.x*M;if(v.phase==='play'&&v.team>=0)tx+=(v.team?-1:1)*M*1.6;tx=clampf(tx,-lim,lim);R.cam+=(tx-R.cam)*Math.min(1,dt*(Math.abs(tx-R.cam)>12?9:3.6));
  const z=v.phase==='goal'&&v.big?1.22:R.close?1.32:1;R.zoom+=(z-R.zoom)*Math.min(1,dt*(z>R.zoom?3:5));R.shake=Math.max(0,R.shake-dt);
  c.setTransform(1,0,0,1,0,0);
  if(R.zoom>1.002){const f=v.party>=0&&v.phase!=='replay'?v.P[v.party]:B,fx=X(f.x,f.y),fy=Y(0,f.y,1.8),A1=.5;c.translate(W/2,H*A1);c.scale(R.zoom,R.zoom);const q=Math.min(1,(R.zoom-1)/.2),ox=W/2+(fx-W/2)*q,oy=H*A1+(fy-H*A1)*q,mx=W/2/R.zoom,my=H*A1/R.zoom;c.translate(-clampf(ox,mx,W-mx),-clampf(oy,my,H-my))}
  if(R.shake>0&&!o.calm)c.translate((Math.random()-.5)*R.shake*H*.03,(Math.random()-.5)*R.shake*H*.03);
  c.drawImage(skyC,W/2-skyC.width/2-R.cam*uf*.4,top-skyC.height+2);if(top-skyC.height>0){c.fillStyle='#0b1038';c.fillRect(0,0,W,top-skyC.height+3)}
  R.cheer=Math.max(0,R.cheer-dt);const hot=v.phase==='play'&&Math.abs(B.x)>HX-4;const frame=R.cheer>0?Math.floor(R.t*5)%2:hot?Math.floor(R.t*2.5)%2:0,st=standC[frame&1];c.drawImage(st,W/2-st.width/2-R.cam*uf*1.2,top-st.height);
  field();boards();for(const it of v.items)item(it);
  v.P.forEach((p,i)=>{shadow(p.x,p.y,.48*(1-Math.min(.5,p.z*.25)));const k=v.ctl.indexOf(i);if(k>=0){const q=s(p.y);c.beginPath();c.ellipse(X(p.x,p.y),Y(0,p.y,0),.66*q,.25*q,0,0,TAU);c.strokeStyle=k===o.me||o.me<0&&k===0?'#ffd21f':'#35e0ff';c.lineWidth=.09*q;c.stroke()}});
  shadow(B.x,B.y,B.r*(1.1+B.z*.08),.36);
  const sp=Math.hypot(B.x-(R.lx??B.x),B.y-(R.ly??B.y))/Math.max(dt,.004);R.spin=(R.spin||0)+(B.x-(R.lx??B.x))*M*1.8;R.lx=B.x;R.ly=B.y;
  R.trail.push([B.x,B.y,B.z,B.sup]);if(R.trail.length>(B.sup?16:9))R.trail.shift();
  const list=v.P.map((p,i)=>[p.y+(p.act===A.DUNK?.03:0),()=>player(v,i)]),oc=B.own>=0?v.P[B.own]:null;
  const by=oc?(oc.act===A.PREP||oc.act===A.DUNK?oc.y+.045:Math.max(B.y,oc.y+(oc.dy<-.5?-.05:.04))):B.z>HZ+.1?Math.max(B.y,.2):B.y;
  list.push([by,()=>{
   if(!oc&&(sp>7||B.sup))R.trail.forEach((q,i)=>{const f=i/R.trail.length,k=s(q[1]),r=B.r*k*(.35+f*.7)*(B.sup?1.6:1);c.globalAlpha=f*(B.sup?.75:.3);E(c,X(q[0],q[1]),Y(0,q[1],q[2]+B.r),r,r,B.sup?['#ff4d1a','#ff9a1a','#ffe14a'][i%3]:'#fff')});c.globalAlpha=1;
   if(B.sup)E(c,X(B.x,B.y),Y(0,B.y,B.z+B.r),B.r*s(B.y)*1.7,B.r*s(B.y)*1.7,'#ffd21f88');Fig.ball(c,X(B.x,B.y),Y(0,B.y,B.z+B.r),B.r*s(B.y)*1.08,R.spin,o.ball)}]);
  const big=[v.fx[5]>0?1.55:1,v.fx[4]>0?1.55:1];list.push([-.02,()=>{hoop(-1,big[0],0);hoop(1,big[1],0)}],[.06,()=>{hoop(-1,big[0],1);hoop(1,big[1],1)}]);list.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());meter(v);
  if(R.pop&&(R.pop.t-=dt)>0){const q=R.pop,k=s(q.y);c.globalAlpha=Math.min(1,q.t*3);c.font=`${.62*k}px "Titan One"`;c.textAlign='center';c.lineWidth=.18*k;c.strokeStyle=INK;c.lineJoin='round';const y=Y(0,q.y,3.1+(.8-q.t)*.8);c.strokeText('Na mosca!',X(q.x,q.y),y);c.fillStyle='#8df07a';c.fillText('Na mosca!',X(q.x,q.y),y);c.globalAlpha=1}
  // partículas
  for(const p of v.P)if(p.v>5.2&&p.z<.1&&Math.random()<dt*6)puff(p.x,p.y,.05,1,look.dust,.5);
  R.fx=R.fx.filter(f=>(f.l-=dt)>0);for(const f of R.fx){
   if(f.scr){f.x+=f.vx*dt;f.y+=f.vy*dt;f.a+=dt*6;c.save();c.setTransform(1,0,0,1,0,0);c.translate(f.x+Math.sin(f.a)*f.r*2,f.y);c.rotate(f.a);c.fillStyle=f.col;c.fillRect(-f.r,-f.r*.5*Math.abs(Math.cos(f.a)),f.r*2,f.r*Math.abs(Math.cos(f.a))+1);c.restore();continue}
   f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;f.vz-=5*dt;if(f.z<0){f.z=0;f.vz=0}const k=s(f.y),x=X(f.x,f.y),y=Y(0,f.y,f.z);c.globalAlpha=Math.min(1,f.l*3);if(f.kind==='star')Fig.star(c,x,y,f.r*k*1.7,f.col,INK,.04*k);else E(c,x,y,f.r*k,f.r*k,f.col);c.globalAlpha=1}
  c.setTransform(1,0,0,1,0,0);
  if(o.rain&&id!=='arena'){c.lineWidth=1.3*dpr;c.strokeStyle=id==='lua'?'#ffe9a8cc':'#dff2ff99';c.beginPath();for(let i=0;i<(id==='lua'?14:90);i++){const q=(R.t*(id==='lua'?.5:1.9)+hash(i)*7)%1,x=hash(i+31)*W*1.2-q*H*.2,y=q*H*1.1,l=H*(id==='lua'?.09:.045);c.moveTo(x,y);c.lineTo(x-l*.2-(id==='lua'?l:0),y+l)}c.stroke();if(id!=='lua'){c.fillStyle='#0a204826';c.fillRect(0,0,W,H)}}
  if(R.flash>0){R.flash-=dt;c.fillStyle=`rgba(255,240,170,${Math.max(0,R.flash)*2})`;c.fillRect(0,0,W,H)}
 }
 function radar(g,v,w,h){g.clearRect(0,0,w,h);g.fillStyle='#10143c99';g.beginPath();g.roundRect(0,0,w,h,h*.12);g.fill();g.strokeStyle='#ffffff77';g.lineWidth=2;g.beginPath();g.moveTo(w/2,0);g.lineTo(w/2,h);g.stroke();const q=(x,y)=>[(x*M/HL/2+.5)*w*.94+w*.03,(y/HW/2+.5)*h*.9+h*.05];for(const k of [-1,1]){const [x,y]=q(k*HX,0);g.beginPath();g.arc(x,y,h*.36,k*M>0?Math.PI/2:-Math.PI/2,k*M>0?Math.PI*1.5:Math.PI/2);g.stroke()}v.P.forEach((p,i)=>{const [x,y]=q(p.x,p.y);E(g,x,y,h*.06,h*.06,sprites[i].k.c1,v.ctl.includes(i)?'#ffd21f':'#fff',v.ctl.includes(i)?h*.045:h*.02)});const [x,y]=q(v.ball.x,v.ball.y);E(g,x,y,h*.05,h*.05,'#ff8a1f',INK,h*.025)}
 Object.assign(R,{resize,draw,event,confetti,radar,scale:s});return R;
}
const clampf=(v,a,b)=>v<a?a:v>b?b:v;
// Tabela vista de frente, para cartões, menus e o Desafio dos 3. (x,y) é o centro do aro; u, pixels por metro.
function frontHoop(c,x,y,u,o={}){const {turn=0,net=0,bend=0,part,rim='#e5242f',pole='#17224f',floorY}=o,w=1.02*Math.cos(turn)*u,sh=Math.sin(turn)*.16*u,ry=.13*u,r=.4*u;c.save();c.translate(x,y+bend*.08*u);c.lineJoin=c.lineCap='round';
 if(part!=='front'){
  if(floorY){const X=Math.sin(turn)*1.1*u;for(const [q,col] of [[.42,INK],[.3,pole]]){c.beginPath();c.moveTo(X,floorY-y);c.lineTo(X,-.6*u);c.lineWidth=q*u;c.strokeStyle=col;c.stroke()}}
  const pth=(a,t,b)=>{const k=a/1.02;c.beginPath();c.moveTo(-w*k,t*u-sh*k);c.lineTo(w*k,t*u+sh*k);c.lineTo(w*k,b*u+sh*k);c.lineTo(-w*k,b*u-sh*k);c.closePath()};pth(1.02,-1.2,.16);c.fillStyle='#fff';c.fill();c.strokeStyle=INK;c.lineWidth=.17*u;c.stroke();c.strokeStyle=rim;c.lineWidth=.085*u;c.stroke();pth(.36,-.72,-.2);c.lineWidth=.07*u;c.stroke();
  c.beginPath();c.ellipse(0,0,r,ry,0,Math.PI,TAU);c.strokeStyle=INK;c.lineWidth=.13*u;c.stroke();c.strokeStyle='#d8420f';c.lineWidth=.075*u;c.stroke()}
 if(part!=='back'){const nh=(.55+(net>.45?.1:0))*u,sw=net>0?Math.sin(net*22)*net*.16*u:0;for(const [col,l] of [[INK+'66',.06],['#fff',.035]]){c.strokeStyle=col;c.lineWidth=l*u;c.beginPath();for(let a=0;a<10;a++){const g=a/10*TAU;for(const d of [1.7,-1.7]){const e=(a+d)/10*TAU;c.moveTo(Math.cos(g)*r,Math.sin(g)*ry);c.quadraticCurveTo(Math.cos((g+e)/2)*r*.88+sw*.6,nh*.5,Math.cos(e)*r*.56+sw,nh+Math.sin(e)*ry*.5)}}c.stroke()}
  c.beginPath();c.ellipse(0,0,r,ry,0,0,Math.PI);c.strokeStyle=INK;c.lineWidth=.13*u;c.stroke();c.strokeStyle='#ff5a1f';c.lineWidth=.075*u;c.stroke()}c.restore()}
// Cartão-postal da quadra e foto do time para os menus.
function postcard(cv,id,w,h,hoop=true){cv.width=w;cv.height=h;const c=cv.getContext('2d'),u=h/11,g=h*.68;c.save();c.setTransform(u,0,0,u,-(74*u-w)/2+u*2,g);sky(c,id,74,11);c.restore();c.save();c.setTransform(u*.92,0,0,u*.92,-(74*u*.92-w)/2,g);stand(c,id,74,0,['#e5242f','#ffb01f','#1b4fd8','#ffffff','#7a37c8']);c.restore();const L=LOOK[id];c.fillStyle=L.out;c.fillRect(0,g,w,h);
 const y=v=>g+(h-g)*v,tr=(a,b,p,q,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(w/2+a*w,y(p));c.lineTo(w/2+b*w,y(p));c.lineTo(w/2+b*w*(1+(q-p)*.9),y(q));c.lineTo(w/2+a*w*(1+(q-p)*.9),y(q));c.fill()};tr(-.62,.62,.1,1.05,L.g1);tr(-.16,.16,.1,.78,L.paint);
 c.strokeStyle=L.line;c.lineWidth=u*.13;c.beginPath();c.moveTo(0,y(.1));c.lineTo(w,y(.1));c.stroke();c.beginPath();c.moveTo(w/2-.16*w,y(.1));c.lineTo(w/2-.16*w*1.61,y(.78));c.lineTo(w/2+.16*w*1.61,y(.78));c.lineTo(w/2+.16*w,y(.1));c.stroke();c.beginPath();c.ellipse(w/2,y(.78),.16*w,h*.045,0,0,Math.PI);c.stroke();
 if(hoop)frontHoop(c,w/2,h*.36,h*.2,{floorY:y(.12),pole:L.board[0]})}
function teamPhoto(cv,team,id,w,h,t=0,cache){
 if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}const c=cv.getContext('2d');
 if(!cache.bg||cache.id!==id||cache.w!==w||cache.h!==h){cache.bg=canvas(w,h);postcard(cache.bg,id,w,h,false);cache.id=id;cache.w=w;cache.h=h}
 c.drawImage(cache.bg,0,0);const u=Math.min(h/4.3,w/7.4);if(cache.team!==team.rev||cache.u!==u){cache.sp=team.players.map(p=>Fig.sprite(p,team.kit,Math.ceil(u*1.35)));cache.team=team.rev;cache.u=u}
 [[1,-2.55,0],[2,-1.28,.35],[0,0,0],[3,1.28,.35],[4,2.55,0]].forEach(([i,x,y],q)=>{const X=w/2+x*u*1.05,Y=h*.94-(q%2?0:u*.28);c.beginPath();c.ellipse(X,Y,.6*u,.17*u,0,0,TAU);c.fillStyle='#14092033';c.fill();const me=i===0,bz=Math.abs(Math.cos(t*4.2))*.82;c.save();c.translate(X,Y-(me?0:Math.max(0,Math.sin(t*2.2+i*1.3)-.55)*u*.25));c.scale(u*1.24,u*1.24);const wave=Math.sin(t*.8+i*2)>.86;Fig.body(c,cache.sp[i],{view:0,t,mood:wave||me?'feliz':'normal',act:0,has:me,bz});c.restore();if(me)Fig.ball(c,X+.52*u,Y-(.24+bz)*u,u*.25,t,'classica')});
}
return {create,postcard,teamPhoto,frontHoop,LOOK};
})();
