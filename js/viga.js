// Viga metálica biapoiada com carga concentrada: flexão elástica linear.
{
const $=i=>document.getElementById(i),c=$('viga'),x=c.getContext('2d');
const L=8,E=2e11,B=.2,TF=.014,TW=.008,AMP=22;
const nf=(v,d=0)=>v.toLocaleString('pt-BR',{maximumFractionDigits:d,minimumFractionDigits:d});
function calc(P,a,h){
  const hw=h-2*TF,I=2*(B*TF**3/12+B*TF*((h-TF)/2)**2)+TW*hw**3/12,b=L-a;
  const M=s=>s<=a?P*b*s/L:P*a*(L-s)/L;
  const w=s=>s<=a?P*b*s*(L*L-b*b-s*s)/(6*L*E*I):P*a*(L-s)*(L*L-a*a-(L-s)**2)/(6*L*E*I);
  let wm=0;for(let i=0;i<=200;i++)wm=Math.max(wm,w(L*i/200));
  return{M,w,I,Mm:P*a*b/L,wm,sm:P*a*b/L*(h/2)/I};
}
const PARES=[[38,40,150],[0,140,255],[40,200,190],[120,205,70],[255,214,0],[255,120,0],[226,20,30]];
const cor=t=>{t=Math.min(.9999,Math.max(0,t))*6;const i=t|0,f=t-i;return`rgb(${PARES[i].map((v,j)=>Math.round(v+(PARES[i+1][j]-v)*f))})`};
let alvo,cur;
const ler=()=>({P:$('carga').value*1e3,a:+$('pos').value,h:$('alt').value/100});
function desenha(){
  const W=c.clientWidth,H=c.clientHeight,d=Math.min(devicePixelRatio,2);if(!W)return;
  if(c.width!=W*d||c.height!=H*d){c.width=W*d;c.height=H*d}
  x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,W,H);
  const {P,a,h}=cur,r=calc(P,a,h),m=34,esc=(W-2*m)/L,ev=Math.max(esc,95)*1.5,y0=H*.42,N=120,K=12;
  const px=s=>m+s*esc,yy=(s,v)=>y0+Math.min(H*.24,r.w(s)*AMP*Math.max(esc,60)*.55)+v*ev;
  for(let i=0;i<N;i++){const s0=L*i/N,s1=L*(i+1)/N,M=r.M((s0+s1)/2);
    for(let j=0;j<K;j++){const v0=-h/2+h*j/K,v1=v0+h/K,sg=M*Math.abs((v0+v1)/2)/r.I/250e6;
      x.fillStyle=cor(sg);x.beginPath();x.moveTo(px(s0),yy(s0,v0));x.lineTo(px(s1)+.7,yy(s1,v0));x.lineTo(px(s1)+.7,yy(s1,v1)+.7);x.lineTo(px(s0),yy(s0,v1)+.7);x.fill()}}
  x.strokeStyle='#ffffffb0';x.lineWidth=1.5;for(const v of[-h/2,-h/2+.03,h/2-.03,h/2]){x.beginPath();for(let i=0;i<=N;i++)x.lineTo(px(L*i/N),yy(L*i/N,v));x.stroke()}
  x.fillStyle='#fff';for(const s of[0,L]){const X=px(s),Y=y0+h/2*ev+2;x.beginPath();x.moveTo(X,Y);x.lineTo(X-15,Y+25);x.lineTo(X+15,Y+25);x.fill()}
  const X=px(a),Y=yy(a,-h/2)-4,t=34+P/200e3*40;x.fillRect(X-2.5,Y-t,5,t-12);x.beginPath();x.moveTo(X,Y);x.lineTo(X-11,Y-17);x.lineTo(X+11,Y-17);x.fill();
  x.font="600 16px 'IBM Plex Sans',Arial";x.textAlign=a>L*.8?'right':'left';x.fillText(nf(P/1e3)+' kN',X+(a>L*.8?-14:14),Y-t+14);
}
function textos(){const {P,a,h}=alvo,r=calc(P,a,h);
  $('vm').textContent=nf(r.Mm/1e3)+' kN·m';$('vs').textContent=nf(r.sm/1e6)+' MPa';$('vf').textContent=nf(r.wm*1e3,1)+' mm';
  $('oc').textContent=nf(P/1e3)+' kN';$('op').textContent=nf(a,1)+' m';$('oa').textContent=nf(h*100)+' cm'}
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;let id=0;
function passo(){id=0;let vivo=false;for(const k in cur){const d=alvo[k]-cur[k];if(!calm&&Math.abs(d)>Math.abs(alvo[k])*.001){cur[k]+=d*.2;vivo=true}else cur[k]=alvo[k]}desenha();if(vivo)id=requestAnimationFrame(passo)}
const muda=()=>{alvo=ler();textos();id||=requestAnimationFrame(passo)};
for(const i of['carga','pos','alt'])$(i).addEventListener('input',muda);
let pega=false;const move=e=>{const b=c.getBoundingClientRect();$('pos').value=(e.clientX-b.left-34)/(b.width-68)*L;muda()};
c.addEventListener('pointerdown',e=>{pega=true;c.setPointerCapture(e.pointerId);move(e)});
c.addEventListener('pointermove',e=>pega&&move(e));for(const n of['pointerup','pointercancel'])c.addEventListener(n,()=>pega=false);
alvo=ler();cur={...alvo};textos();
const medir=new ResizeObserver(desenha);medir.observe(c);
}
