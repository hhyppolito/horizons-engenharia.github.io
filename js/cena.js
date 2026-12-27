// Cenas 3D da página: edifício da abertura e demonstração de compatibilização.
{
const $=i=>document.getElementById(i);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const CORES={hidraulica:0xffffff,eletrica:0xffd400,incendio:0xe0182d};
const ease=t=>1-Math.pow(1-Math.min(1,Math.max(0,t)),3);

// Palco comum: câmera orbital, luz, arraste, teclado e pausa fora da tela.
function palco(box,{alvo,raio,ang,alt,lado}){
  const r=new THREE.WebGLRenderer({antialias:true,alpha:true});
  r.setPixelRatio(Math.min(devicePixelRatio,1.75));
  r.outputEncoding=THREE.sRGBEncoding;
  r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
  box.append(r.domElement);
  const cena=new THREE.Scene(),cam=new THREE.PerspectiveCamera(26,1,1,400);
  cena.add(new THREE.HemisphereLight(0xffffff,0x8f8a96,.72));
  const sol=new THREE.DirectionalLight(0xfff4e6,.95);
  sol.position.set(alvo[0]+lado*.9,alvo[1]+lado*1.3,alvo[2]+lado*.35);
  sol.target.position.set(...alvo);
  sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);sol.shadow.bias=-.0006;sol.shadow.normalBias=.04;
  Object.assign(sol.shadow.camera,{left:-lado,right:lado,top:lado,bottom:-lado,near:.1,far:lado*4});
  cena.add(sol,sol.target);
  const s={cena,cam,ang,vel:0,preso:false,quadro:null,girar:0};
  const el=r.domElement;let px=0;
  el.addEventListener('pointerdown',e=>{s.preso=true;px=e.clientX;el.setPointerCapture(e.pointerId)});
  el.addEventListener('pointermove',e=>{if(!s.preso)return;s.vel=(e.clientX-px)*.007;s.ang-=s.vel;px=e.clientX;s.pedir()});
  for(const n of['pointerup','pointercancel'])el.addEventListener(n,()=>{s.preso=false});
  box.addEventListener('keydown',e=>{const d={ArrowLeft:.15,ArrowRight:-.15}[e.key];if(d){e.preventDefault();s.ang+=d;s.pedir()}});
  let visivel=false,id=0,ant=0;
  function passo(t){
    id=0;const dt=Math.min(.05,(t-ant)/1000||0);ant=t;
    if(!s.preso){s.ang-=s.vel;s.vel*=.93;if(!calm)s.ang+=s.girar*dt}
    s.quadro&&s.quadro(dt,t/1000);
    cam.position.set(alvo[0]+Math.sin(s.ang)*Math.cos(alt)*raio*s.zoom,alvo[1]+Math.sin(alt)*raio*s.zoom,alvo[2]+Math.cos(s.ang)*Math.cos(alt)*raio*s.zoom);
    cam.lookAt(...alvo);r.render(cena,cam);
    if(visivel&&!calm)s.pedir();
  }
  s.pedir=()=>{if(!id&&visivel)id=requestAnimationFrame(passo)};
  s.zoom=1;
  const medir=new ResizeObserver(()=>{const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;r.setSize(w,h);cam.aspect=w/h;s.zoom=Math.max(1,s.larg/(w/h));cam.updateProjectionMatrix();s.pedir()});
  s.larg=1;medir.observe(box);
  const olho=new IntersectionObserver(([e])=>{visivel=e.isIntersecting;ant=performance.now();s.pedir()});olho.observe(box);
  return s;
}
const mat=(c,o={})=>{const m=new THREE.MeshStandardMaterial({roughness:.92,...o,color:new THREE.Color(c).convertSRGBToLinear()});if(o.emissive!==undefined)m.emissive.convertSRGBToLinear();return m};
function bloco(g,m,w,h,d,x,y,z){const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.castShadow=b.receiveShadow=true;g.add(b);return b}
function tubo(g,m,a,b,r){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),L=A.distanceTo(B);
  const t=new THREE.Mesh(new THREE.CylinderGeometry(r,r,L,12),m);t.position.copy(A).add(B).multiplyScalar(.5);
  t.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.sub(A).normalize());t.castShadow=true;g.add(t);return t}

function edificio(){
  const box=$('predio'),N=12,H=1.5,s=palco(box,{alvo:[0,8.6,0],raio:74,ang:.72,alt:.36,lado:24});
  s.girar=.1;s.larg=.74;
  const conc=mat(0xd9cfc8),pecas=[];
  const grupo=y=>{const g=new THREE.Group();g.userData.y=y;s.cena.add(g);pecas.push(g);return g};
  // Base e contenção
  const base=grupo(0);bloco(base,conc,17,.4,14,0,-.2,0);
  for(let i=0;i<34;i++){const x=-8.25+i*.5;bloco(base,conc,.36,3,.36,x,-1.7,6.9);bloco(base,conc,.36,3,.36,x,-1.7,-6.9)}
  for(let i=0;i<27;i++){const z=-6.5+i*.5;bloco(base,conc,.36,3,.36,8.4,-1.7,z);bloco(base,conc,.36,3,.36,-8.4,-1.7,z)}
  // Embasamento de dois pavimentos
  for(let f=0;f<2;f++){const g=grupo(f*H);
    for(const x of[-7,-3.5,0,3.5,7])for(const z of[-5.5,-1.8,1.8,5.5])bloco(g,conc,.42,H,.42,x,f*H+H/2,z);
    bloco(g,conc,15.4,.22,12.4,0,(f+1)*H,0)}
  // Torre
  const X=[-4,0,4],Z=[-3.6,0,3.6];
  for(let f=2;f<2+N;f++){const y=f*H,g=grupo(y);
    for(const x of X)for(const z of Z)if(x||z)bloco(g,conc,.4,H,.4,x,y+H/2,z);
    bloco(g,conc,8.9,.16,8.1,0,y+H,0);
    for(const z of[-3.85,3.85])bloco(g,conc,8.9,.42,.3,0,y+H-.2,z);
    for(const x of[-4.25,4.25])bloco(g,conc,.3,.42,8.1,x,y+H-.2,0);
    bloco(g,conc,2.4,H,.22,0,y+H/2,-1.2);bloco(g,conc,2.4,H,.22,0,y+H/2,1.2);bloco(g,conc,.22,H,2.4,-1.1,y+H/2,0)}
  const topo=grupo((2+N)*H),T=(2+N)*H;
  for(const z of[-3.95,3.95])bloco(topo,conc,8.9,.8,.18,0,T+.45,z);
  for(const x of[-4.36,4.36])bloco(topo,conc,.18,.8,8.1,x,T+.45,0);
  bloco(topo,conc,3.2,1.7,3.2,0,T+.9,0);
  // Redes
  const redes={};
  const def={hidraulica:[2.4,2.2,.1,.95],eletrica:[-2.4,2.2,.09,.72],incendio:[2.4,-2.2,.1,.55]};
  for(const k in def){const [x,z,r,q]=def[k],g=redes[k]=new THREE.Group(),m=mat(CORES[k],{roughness:.5,emissive:CORES[k],emissiveIntensity:.25});
    tubo(g,m,[x,.2,z],[x,T+.6,z],r*1.7);
    for(let f=0;f<2+N;f++){const y=f*H+H-q*.55,l=f<2?6.8:4,p=f<2?5.3:3.6,sx=Math.sign(x),sz=Math.sign(z);
      tubo(g,m,[-l,y,z],[l,y,z],r);
      for(const u of[-.8,-.3,.3,.8])tubo(g,m,[u*l,y,z],[u*l,y,k=='incendio'?-p:p],r*.75);
      if(k!='eletrica')tubo(g,m,[sx*l*.8,y,z],[sx*l*.8,y,-sz*p*.5],r*.75)}
    g.visible=false;s.cena.add(g)}
  const ligadas=()=>Object.values(redes).some(g=>g.visible);
  let t0=calm?99:0,op=1;
  s.quadro=dt=>{
    t0+=dt;
    pecas.forEach((g,i)=>{const e=ease((t0-.15-i*.13)/.7);g.position.y=(1-e)*9;g.visible=e>0});
    const alvo=ligadas()?.2:1;op=calm?alvo:op+(alvo-op)*Math.min(1,dt*6);
    const tr=op<.985;if(conc.transparent!==tr){conc.transparent=tr;conc.depthWrite=!tr;conc.needsUpdate=true}
    conc.opacity=tr?op:1;
  };
  for(const b of document.querySelectorAll('#camadas button'))b.addEventListener('click',()=>{
    const on=b.getAttribute('aria-pressed')!='true';b.setAttribute('aria-pressed',on);redes[b.dataset.k].visible=on;s.pedir()});
  return s;
}

function conflitos(){
  const s=palco($('vao'),{alvo:[0,1.55,0],raio:25,ang:.6,alt:.5,lado:9});s.larg=1.12;
  const conc=mat(0xd9cfc8),g=s.cena;
  bloco(g,conc,9.4,.2,7.4,0,-.1,0);
  for(const x of[-4,0,4])for(const z of[-3,3])bloco(g,conc,.4,3,.4,x,1.5,z);
  for(const z of[-3,3])bloco(g,conc,8.4,.6,.3,0,2.7,z);
  for(const x of[-4,0,4])bloco(g,conc,.3,.6,6,x,2.7,0);
  const rede=k=>mat(k=='hidraulica'?0x008cff:CORES[k],{roughness:.45});
  // Cada rede tem altura com conflito (a) e compatibilizada (b)
  const agua={g:new THREE.Group(),a:2.78,b:2.2},fogo={g:new THREE.Group(),a:2.55,b:2.28},cabo={g:new THREE.Group(),a:2.8,b:2.8};
  tubo(agua.g,rede('hidraulica'),[-3.7,0,-1.4],[3.7,0,-1.4],.1);
  tubo(fogo.g,rede('incendio'),[-3.7,0,1.4],[3.7,0,1.4],.08);
  for(const x of[-2.6,-1.2,1.2,3])tubo(fogo.g,rede('incendio'),[x,0,1.4],[x,-.3,1.4],.05);
  const el=rede('eletrica');bloco(cabo.g,el,.5,.04,5.5,2,-.05,0);bloco(cabo.g,el,.04,.12,5.5,1.77,0,0);bloco(cabo.g,el,.04,.12,5.5,2.23,0,0);
  for(const r of[agua,fogo,cabo])g.add(r.g);
  const marcas=[[0,2.78,-1.4],[0,2.55,1.4],[2,2.78,-1.4]].map(p=>{
    const m=new THREE.Mesh(new THREE.SphereGeometry(.34,24,16),new THREE.MeshBasicMaterial({color:0xff1f3d,transparent:true,opacity:.6,depthTest:false}));
    m.position.set(...p);m.renderOrder=5;g.add(m);return m});
  let ok=false,k=0,foco=-1,tf=0;
  s.quadro=(dt,t)=>{
    k=calm?+ok:k+(ok-k)*Math.min(1,dt*4);
    for(const r of[agua,fogo,cabo])r.g.position.y=r.a+(r.b-r.a)*k;
    tf=Math.max(0,tf-dt);if(!tf)foco=-1;
    marcas.forEach((m,i)=>{const v=Math.max(0,1-k*1.6);m.visible=v>.02;m.scale.setScalar(v*(foco==i?1.7:1)*(calm?1:1+Math.sin(t*4+i)*.14))});
    if(!s.preso&&!calm)s.ang=s.ang+Math.sin(t*.4)*dt*.05;
  };
  const itens=[...document.querySelectorAll('#lista li')];
  const pinta=()=>{itens.forEach(li=>{li.classList.toggle('ok',ok);li.querySelector('span').textContent=ok?li.dataset.b:li.dataset.a});
    $('conta').textContent=ok?'Nenhuma interferência':'3 interferências';$('resolver').textContent=ok?'Ver os conflitos de novo':'Compatibilizar'};
  $('resolver').addEventListener('click',()=>{ok=!ok;pinta();s.pedir()});
  itens.forEach((li,i)=>li.addEventListener('pointerenter',()=>{foco=i;tf=1.6;s.pedir()}));
  return s;
}
for(const [id,f] of[['predio',edificio],['vao',conflitos]])try{f()}catch(e){console.warn(e);$(id).classList.add('sem3d')}
}
