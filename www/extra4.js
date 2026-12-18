(function(){
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
function tap(el,fn){
  el.addEventListener('touchstart',e=>{e.stopPropagation();e.preventDefault();fn()},{passive:false});
  el.addEventListener('click',fn);
}
const cvs=(w,h)=>{const e=document.createElement('canvas');e.width=w;e.height=h;return e};
function rep(t,x,y){
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(x,y);
  t.anisotropy=Math.min(4,R.capabilities.getMaxAnisotropy());return t;
}
const dirL=S.children.find(o=>o.isDirectionalLight);
const hemi=S.children.find(o=>o.isHemisphereLight);
if(hemi){hemi.color.set(0xcfe3ff);hemi.groundColor.set(0x555560)}
dirL.color.set(0xfff0dd);

// ---------- jendela gedung ----------
function winCanvas(lit){
  const c2=cvs(64,64),g=c2.getContext('2d');
  g.fillStyle=lit?'#000':'#cfcfcf';g.fillRect(0,0,64,64);
  let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
  for(let r=0;r<4;r++)for(let k=0;k<4;k++){
    const x=k*16+3,y=r*16+3;
    if(lit){
      if(rnd()<0.55){g.fillStyle=rnd()<0.8?'#ffd88a':'#bfe3ff';g.fillRect(x,y,10,11)}
    }else{
      const gr=g.createLinearGradient(x,y,x,y+11);
      gr.addColorStop(0,'#5d7690');gr.addColorStop(1,'#26323f');
      g.fillStyle=gr;g.fillRect(x,y,10,11);
    }
  }
  return c2;
}
const WD=winCanvas(false),WE=winCanvas(true);
const mapT={},emT={},winMats={},wl=[];
function getT(ry){
  if(!mapT[ry]){
    mapT[ry]=rep(new THREE.CanvasTexture(WD),2,ry);
    emT[ry]=rep(new THREE.CanvasTexture(WE),2,ry);
  }
}
S.traverse(m=>{
  if(!m.isMesh||m.geometry!==unit||m.scale.y<=1)return;
  const ry=Math.max(1,Math.round(m.scale.y/14));
  const base=m.material,key=base.uuid+'|'+ry;
  if(!winMats[key]){
    getT(ry);
    const mt=new THREE.MeshLambertMaterial({color:base.color.clone(),map:mapT[ry],emissive:0xffffff,emissiveMap:emT[ry],emissiveIntensity:0});
    winMats[key]=mt;wl.push(mt);
  }
  m.material=winMats[key];
});

// ---------- aspal dan trotoar ----------
(function(){
  const ac=cvs(128,128),ag=ac.getContext('2d');
  ag.fillStyle='#3d3d42';ag.fillRect(0,0,128,128);
  for(let i=0;i<1400;i++){
    const v=40+Math.random()*40|0;
    ag.fillStyle='rgb('+v+','+v+','+(v+4)+')';
    ag.fillRect(Math.random()*128,Math.random()*128,1+Math.random()*1.5,1+Math.random()*1.5);
  }
  ground.material.map=rep(new THREE.CanvasTexture(ac),400,400);
  ground.material.color.set(0xffffff);ground.material.needsUpdate=true;
  const sc=cvs(256,256),sg=sc.getContext('2d');
  sg.fillStyle='#a2a2a2';sg.fillRect(0,0,256,256);
  sg.strokeStyle='#838383';sg.lineWidth=2;
  for(let i=0;i<=256;i+=25.6){
    sg.beginPath();sg.moveTo(i,0);sg.lineTo(i,256);sg.stroke();
    sg.beginPath();sg.moveTo(0,i);sg.lineTo(256,i);sg.stroke();
  }
  sideMat.map=rep(new THREE.CanvasTexture(sc),1,1);
  sideMat.color.set(0xffffff);sideMat.needsUpdate=true;
})();

// ---------- langit ----------
const skyG=new THREE.Group();S.add(skyG);
const skyU={top:{value:new THREE.Color(0x3f7fd0)},bot:{value:new THREE.Color(0x87c4e8)}};
const dome=new THREE.Mesh(new THREE.SphereGeometry(500,16,12),new THREE.ShaderMaterial({
  uniforms:skyU,side:THREE.BackSide,depthWrite:false,fog:false,
  vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:'uniform vec3 top;uniform vec3 bot;varying vec3 vP;void main(){float h=clamp(normalize(vP).y,0.0,1.0);gl_FragColor=vec4(mix(bot,top,pow(h,0.55)),1.0);}'
}));
dome.renderOrder=-10;dome.frustumCulled=false;skyG.add(dome);
const sp=new Float32Array(900);
for(let i=0;i<300;i++){
  const th=Math.random()*6.2832,ph=Math.acos(Math.random()*0.9+0.1);
  sp[i*3]=480*Math.sin(ph)*Math.cos(th);
  sp[i*3+1]=480*Math.cos(ph);
  sp[i*3+2]=480*Math.sin(ph)*Math.sin(th);
}
const sgm=new THREE.BufferGeometry();
sgm.setAttribute('position',new THREE.BufferAttribute(sp,3));
const stars=new THREE.Points(sgm,new THREE.PointsMaterial({color:0xffffff,size:2,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false}));
stars.frustumCulled=false;skyG.add(stars);
const sun=new THREE.Mesh(new THREE.SphereGeometry(20,12,8),new THREE.MeshBasicMaterial({color:0xfff2c0,fog:false,depthWrite:false}));
sun.position.set(100,160,60).normalize().multiplyScalar(470);skyG.add(sun);
const DT=new THREE.Color(0x3f7fd0),NT=new THREE.Color(0x01030a);

// ---------- mobil ----------
const glass=new THREE.MeshPhongMaterial({color:0x1b2733,shininess:120,specular:0xbbbbbb});
function shiny(g){
  const b=g.children[0];
  b.material=new THREE.MeshPhongMaterial({color:b.material.color.clone(),shininess:90,specular:0x555555});
  if(g.children[1])g.children[1].material=glass;
}
shiny(car);
for(const o of (window.__ai||[]))shiny(o.g);
(function(){
  const gHL=new THREE.BoxGeometry(0.5,0.22,0.1),gBp=new THREE.BoxGeometry(2.08,0.28,0.25);
  const mHL=new THREE.MeshBasicMaterial({color:0xfff6d0}),mTL=new THREE.MeshBasicMaterial({color:0xff2a2a}),mBp=new THREE.MeshLambertMaterial({color:0x222222});
  [[-0.65,0.9,2.1,mHL,gHL],[0.65,0.9,2.1,mHL,gHL],[-0.65,0.95,-2.1,mTL,gHL],[0.65,0.95,-2.1,mTL,gHL],[0,0.5,2.15,mBp,gBp],[0,0.5,-2.15,mBp,gBp]]
  .forEach(a=>{const m=new THREE.Mesh(a[4],a[3]);m.position.set(a[0],a[1],a[2]);car.add(m)});
})();

// ---------- bayangan ----------
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;
dirL.shadow.bias=-0.0006;S.add(dirL.target);
S.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh||o===dome||o===sun)return;
  if(o.material&&o.material.transparent)return;
  const g=o.geometry;
  if(g.type==='PlaneGeometry'){if(o===ground)o.receiveShadow=true;return}
  if(g===unit){o.receiveShadow=true;o.castShadow=o.scale.y>1;return}
  o.castShadow=true;
});
let gq=1;
try{const v=parseInt(localStorage.getItem('pk_gq'));if(v>=0&&v<=2)gq=v}catch(e){}
function setQ(q){
  gq=q;
  const sz=[512,512,1024][q],rad=[60,60,90][q];
  dirL.castShadow=q>0;
  dirL.shadow.mapSize.set(sz,sz);
  if(dirL.shadow.map){dirL.shadow.map.dispose();dirL.shadow.map=null}
  const sc=dirL.shadow.camera;
  sc.left=-rad;sc.bottom=-rad;sc.right=rad;sc.top=rad;sc.near=10;sc.far=500;sc.updateProjectionMatrix();
  try{localStorage.setItem('pk_gq',String(q))}catch(e){}
}
setQ(gq);
S.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>{m.needsUpdate=true})});

// ---------- tombol kualitas ----------
const qBtn=document.createElement('div');
qBtn.textContent='\u2728';
qBtn.style.cssText='position:fixed;right:12px;top:210px;width:40px;height:40px;border-radius:50%;background:rgba(0,0,0,.45);box-shadow:inset 0 0 0 2px rgba(255,255,255,.8);color:#fff;font:bold 18px sans-serif;display:flex;align-items:center;justify-content:center;visibility:hidden';
document.body.appendChild(qBtn);
const toast=document.createElement('div');
toast.style.cssText='position:fixed;left:0;right:0;top:30%;text-align:center;color:#fff;font:bold 18px sans-serif;text-shadow:0 2px 6px #000;pointer-events:none;visibility:hidden';
document.body.appendChild(toast);
let tt=0;
tap(qBtn,()=>{
  setQ((gq+1)%3);
  toast.textContent='Bayangan: '+['Mati','Sedang','Tinggi'][gq];
  toast.style.visibility='visible';
  clearTimeout(tt);tt=setTimeout(()=>{toast.style.visibility='hidden'},1400);
});

// ---------- loop ----------
const t4=window.tick;let wt=0;
window.tick=function(dt){
  if(t4)t4(dt);
  const st=window.__st?window.__st():{onFoot:false,state:'play',W:{x:0,z:0}};
  const px=st.onFoot?st.W.x:c.x,pz=st.onFoot?st.W.z:c.z;
  dirL.target.position.set(px,0,pz);
  dirL.position.set(px+100,160,pz+60);
  skyG.position.copy(cam.position);
  skyG.scale.setScalar(cam.far*0.9/500);
  const fc=S.fog.color,lum=0.3*fc.r+0.59*fc.g+0.11*fc.b,nk=cl((lum-0.074)/0.639,0,1);
  skyU.bot.value.copy(fc);
  skyU.top.value.copy(NT).lerp(DT,nk);
  stars.material.opacity=cl(1-nk*1.6,0,1)*0.9;
  sun.visible=nk>0.35;
  wt+=dt;
  if(wt>0.4){wt=0;const e=Math.max(0,1-nk*1.25)*1.3;for(const m of wl)m.emissiveIntensity=e}
  qBtn.style.visibility=st.state==='play'?'visible':'hidden';
};
})();
