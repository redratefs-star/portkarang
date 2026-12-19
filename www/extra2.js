(function(){
const L=NB*SP+40;
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const $=id=>document.getElementById(id);
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
function tap(el,fn){
  el.addEventListener('touchstart',e=>{e.stopPropagation();e.preventDefault();fn()},{passive:false});
  el.addEventListener('click',fn);
}
let state='menu',started=false,onFoot=false,big=false;
const sv={x:c.x,z:c.z,h:c.h},pk={x:0,z:0,h:0},W={x:0,z:0,h:0,y:0,vy:0};
const cp=new THREE.Vector3();

// ---------- dekorasi kota ----------
const dm=new THREE.Object3D();
const seaM=new THREE.MeshLambertMaterial({color:0x2a6fb0});
[[L+320,0,600,2000],[-L-320,0,600,2000],[0,L+320,2000,600],[0,-L-320,2000,600]].forEach(a=>{
  const m=new THREE.Mesh(new THREE.PlaneGeometry(a[2],a[3]),seaM);
  m.rotation.x=-Math.PI/2;m.position.set(a[0],0.06,a[1]);S.add(m);
});
(function(){
  const pts=[];
  for(let i=-NB;i<=NB;i++)for(let j=-NB;j<=NB;j++)
    [[-31,-31],[31,-31],[-31,31],[31,31]].forEach(o=>pts.push([i*SP+o[0],j*SP+o[1]]));
  const pole=new THREE.InstancedMesh(new THREE.BoxGeometry(0.3,7,0.3),new THREE.MeshLambertMaterial({color:0x555555}),pts.length);
  const head=new THREE.InstancedMesh(new THREE.BoxGeometry(0.9,0.4,0.9),new THREE.MeshBasicMaterial({color:0xffe9a0}),pts.length);
  pts.forEach((p,i)=>{
    dm.rotation.set(0,0,0);dm.position.set(p[0],3.5,p[1]);dm.updateMatrix();pole.setMatrixAt(i,dm.matrix);
    dm.position.set(p[0],7.2,p[1]);dm.updateMatrix();head.setMatrixAt(i,dm.matrix);
  });
  S.add(pole);S.add(head);
  const d=[];
  for(let k=-NB;k<NB;k++){
    const rc=k*SP+40;
    for(let p=-L+10;p<L-10;p+=14){
      const m=(((p-40)%SP)+SP)%SP;
      if(m<14||m>SP-14)continue;
      d.push([rc,p,0]);d.push([p,rc,Math.PI/2]);
    }
  }
  const lines=new THREE.InstancedMesh(new THREE.BoxGeometry(0.4,0.05,5),new THREE.MeshBasicMaterial({color:0xeeeeee}),d.length);
  d.forEach((q,i)=>{dm.position.set(q[0],0.05,q[1]);dm.rotation.set(0,q[2],0);dm.updateMatrix();lines.setMatrixAt(i,dm.matrix)});
  S.add(lines);
})();

// ---------- orang ----------
const gBody=new THREE.BoxGeometry(0.55,1.4,0.35),gHead=new THREE.SphereGeometry(0.25,8,6);
const mHead=new THREE.MeshLambertMaterial({color:0xe0b090});
const cols=[0xcc4444,0x4477cc,0x55aa55,0xddaa33,0x8855aa,0x44aaaa,0xeeeeee,0x444444].map(x=>new THREE.MeshLambertMaterial({color:x}));
function mkPerson(m){
  const g=new THREE.Group();
  const b=new THREE.Mesh(gBody,m);b.position.y=0.7;
  const h=new THREE.Mesh(gHead,mHead);h.position.y=1.65;
  g.add(b);g.add(h);return g;
}
const pedG=new THREE.Group();S.add(pedG);
const peds=[];
for(let n=0;n<36;n++){
  const g=mkPerson(cols[n%8]);pedG.add(g);
  peds.push({g:g,cx:ri(-NB,NB)*SP,cz:ri(-NB,NB)*SP,e:ri(0,3),t:Math.random()*58,dir:Math.random()<0.5?1:-1,sp:1.2+Math.random()});
}
function pedStep(dt){
  if(!pedG.visible)return;
  for(const p of peds){
    p.t+=p.dir*p.sp*dt;
    if(p.t>58){p.t=58;p.dir=-1}else if(p.t<0){p.t=0;p.dir=1}
    let x,z,r;
    if(p.e===0){x=p.cx-29+p.t;z=p.cz-29;r=p.dir>0?Math.PI/2:-Math.PI/2}
    else if(p.e===1){x=p.cx-29+p.t;z=p.cz+29;r=p.dir>0?Math.PI/2:-Math.PI/2}
    else if(p.e===2){x=p.cx-29;z=p.cz-29+p.t;r=p.dir>0?0:Math.PI}
    else{x=p.cx+29;z=p.cz-29+p.t;r=p.dir>0?0:Math.PI}
    p.g.position.set(x,0.4,z);p.g.rotation.y=r;
  }
}
const walker=mkPerson(new THREE.MeshLambertMaterial({color:0xffd23c}));
walker.visible=false;S.add(walker);

// ---------- jalan kaki ----------
function walk(dt,jr){
  const sx=cl(jv.x+(keys.d?1:0)-(keys.a?1:0),-1,1),sy=cl(jv.y+(keys.w?1:0)-(keys.s?1:0),-1,1);
  if(!window.__walkMove)W.h-=sx*2.6*dt;
  const sp=window.__walkMove?(window.__walkMove(W,sx,sy,dt)*7):((sy>0?7:3.5)*sy);
  if(window.__walkMove&&window.__walkVec){W.x+=window.__walkVec[0]*sp*dt;W.z+=window.__walkVec[1]*sp*dt}else{W.x+=Math.sin(W.h)*sp*dt;W.z+=Math.cos(W.h)*sp*dt}
  if(jr&&W.y<=0.001)W.vy=7.5;
  W.vy-=24*dt;W.y+=W.vy*dt;if(W.y<0){W.y=0;W.vy=0}
  const WR=0.7;
  for(const b of boxes){
    if(W.y>b.h)continue;
    const dx=W.x-b.x,dz=W.z-b.z,qx=cl(dx,-b.r,b.r),qz=cl(dz,-b.r,b.r),ex=dx-qx,ez=dz-qz,d2=ex*ex+ez*ez;
    if(d2<WR*WR){
      const d=Math.sqrt(d2);
      if(d<1e-4){const px=b.r-Math.abs(dx),pz=b.r-Math.abs(dz);if(px<pz)W.x+=Math.sign(dx||1)*(px+WR);else W.z+=Math.sign(dz||1)*(pz+WR)}
      else{const p=WR-d;W.x+=ex/d*p;W.z+=ez/d*p}
    }
  }
  if(W.y<1.8){
    const dx=W.x-pk.x,dz=W.z-pk.z,d=Math.hypot(dx,dz),m=2.6;
    if(d<m&&d>1e-4){W.x=pk.x+dx/d*m;W.z=pk.z+dz/d*m}
  }
  const LB=window.__inside?99999:L-2;if(!window.__inside&&window.__clampWalk){window.__clampWalk(W)}else{W.x=cl(W.x,-LB,LB);W.z=cl(W.z,-LB,LB)}
  walker.position.set(W.x,W.y,W.z);walker.rotation.y=W.h;
  const k=1-Math.pow(0.001,dt),cyw=(window.__camYaw!==undefined?window.__camYaw:W.h),sn=Math.sin(cyw),cs=Math.cos(cyw);
  cp.x+=(W.x-sn*6-cp.x)*k;cp.y+=(3.2+(window.__camPitch||0)+W.y*0.5-cp.y)*k;cp.z+=(W.z-cs*6-cp.z)*k;
  cam.position.copy(cp);
  cam.lookAt(W.x+sn*4,1.4+W.y*0.5,W.z+cs*4);
}
const enterBtn=document.createElement('div');
enterBtn.id='enter';
enterBtn.style.cssText='position:fixed;right:160px;bottom:60px;width:76px;height:76px;border-radius:50%;background:rgba(60,130,255,.6);box-shadow:inset 0 0 0 3px rgba(255,255,255,.8);color:#fff;font:bold 13px sans-serif;display:flex;align-items:center;justify-content:center';
enterBtn.textContent='KELUAR';
document.body.appendChild(enterBtn);
function toggleCar(){
  if(state!=='play')return;
  if(!onFoot){
    if(c.y>0.5)return;
    onFoot=true;pk.x=c.x;pk.z=c.z;pk.h=c.h;c.speed=0;
    W.x=c.x+Math.cos(c.h)*3;W.z=c.z-Math.sin(c.h)*3;W.h=c.h;W.y=0;W.vy=0;
    walker.visible=true;cp.copy(cam.position);
  }else if(Math.hypot(W.x-pk.x,W.z-pk.z)<7){
    onFoot=false;walker.visible=false;c.speed=0;
  }
}
tap(enterBtn,toggleCar);
addEventListener('keydown',e=>{if(e.key==='e')toggleCar()});

// ---------- peta mini ----------
const mm=document.createElement('canvas');
mm.width=mm.height=130;
mm.style.cssText='position:fixed;left:12px;top:56px;width:130px;height:130px;border-radius:50%;border:3px solid rgba(255,255,255,.8);background:#2a6fb0;visibility:hidden';
document.body.appendChild(mm);
tap(mm,()=>{
  big=!big;const z=big?260:130;
  mm.width=mm.height=z;mm.style.width=mm.style.height=z+'px';
  mm.style.borderRadius=big?'12px':'50%';
});
function drawMap(){
  const g=mm.getContext('2d'),Wd=mm.width;
  g.setTransform(1,0,0,1,0,0);g.fillStyle='#2a6fb0';g.fillRect(0,0,Wd,Wd);
  const px=onFoot?W.x:c.x,pz=onFoot?W.z:c.z,h=onFoot?(window.__camYaw!==undefined?window.__camYaw:W.h):c.h;
  let s;
  if(big){const WB=window.__WB||(L+30);s=Wd/(2*WB);g.setTransform(s,0,0,s,WB*s,WB*s)}
  else{
    s=Wd/280;const cs=Math.cos(h),sn=Math.sin(h);
    g.setTransform(-cs*s,-sn*s,sn*s,-cs*s,Wd/2,Wd/2);g.translate(-px,-pz);
  }
  g.fillStyle='#3a3a3f';g.fillRect(-L,-L,2*L,2*L);
  g.fillStyle='#8f8f8f';
  for(let i=-NB;i<=NB;i++)for(let j=-NB;j<=NB;j++)g.fillRect(i*SP-30,j*SP-30,60,60);
  if(window.__mapExtra)window.__mapExtra(g,big);const mk=window.__mk;
  if(mk){g.fillStyle='#ffdd00';g.beginPath();g.arc(mk.position.x,mk.position.z,big?60:10,0,7);g.fill()}
  g.fillStyle='#ff4040';
  
  g.setTransform(1,0,0,1,0,0);
  g.fillStyle='#ffffff';g.strokeStyle='#000';g.lineWidth=2;g.beginPath();
  if(big){
    const WB2=window.__WB||(L+30),bx=(px+WB2)*s,bz=(pz+WB2)*s,fx=Math.sin(h),fz=Math.cos(h);
    g.moveTo(bx+fx*10,bz+fz*10);
    g.lineTo(bx-fx*6+fz*6,bz-fz*6-fx*6);
    g.lineTo(bx-fx*6-fz*6,bz-fz*6+fx*6);
  }else{
    g.moveTo(Wd/2,Wd/2-9);g.lineTo(Wd/2-6,Wd/2+7);g.lineTo(Wd/2+6,Wd/2+7);
  }
  g.closePath();g.fill();g.stroke();
}

// ---------- pengaturan ----------
const OPT=[
  {k:'gfx',t:'Grafik',v:['Rendah','Sedang','Tinggi'],d:1},
  {k:'dist',t:'Jarak pandang',v:['Dekat','Sedang','Jauh'],d:1},
  {k:'traf',t:'Mobil NPC',v:['Mati','Hidup'],d:1},
  {k:'ped',t:'Pejalan kaki',v:['Mati','Hidup'],d:1},
  {k:'map',t:'Peta mini',v:['Mati','Hidup'],d:1}
];
let set={};
try{set=JSON.parse(localStorage.getItem('pk_set')||'{}')}catch(e){}
OPT.forEach(o=>{if(typeof set[o.k]!=='number')set[o.k]=o.d});
function apply(){
  R.setPixelRatio([0.7,1,Math.min(devicePixelRatio,1.5)][set.gfx]);
  R.setSize(innerWidth,innerHeight);
  const fd=[180,380,650][set.dist];
  S.fog.far=fd;S.fog.near=fd*0.2;cam.far=fd+100;cam.updateProjectionMatrix();
  pedG.visible=!!set.ped;
  for(const o of (window.__ai||[])){
    if(set.traf){if(o.stop>1e8){o.stop=0;o.pos=ri(-250,250)}o.g.visible=true}
    else{o.stop=1e9;o.pos=99999;o.g.visible=false}
  }
  mm.style.visibility=(set.map&&state==='play')?'visible':'hidden';
  try{localStorage.setItem('pk_set',JSON.stringify(set))}catch(e){}
}

// ---------- menu ----------
const ov=document.createElement('div');
ov.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;z-index:50;display:flex;flex-direction:column;align-items:center;justify-content:center;background:linear-gradient(rgba(0,0,0,.55),rgba(0,0,0,.25));font-family:sans-serif;color:#fff';
ov.addEventListener('touchstart',e=>e.stopPropagation());
ov.innerHTML='<div style="font:900 38px sans-serif;letter-spacing:4px;text-shadow:0 3px 8px #000">PORT GAME</div><div style="margin:4px 0 18px;opacity:.85">Empat dunia, satu petualangan</div>';
function mkBtn(txt,fn){
  const b=document.createElement('div');
  b.style.cssText='min-width:200px;text-align:center;padding:12px 20px;margin:6px;border-radius:12px;background:rgba(255,255,255,.2);box-shadow:inset 0 0 0 2px rgba(255,255,255,.7);font:bold 18px sans-serif';
  b.textContent=txt;tap(b,()=>fn(b));ov.appendChild(b);return b;
}
const playBtn=mkBtn('MAIN',()=>{
  state='play';started=true;ov.style.display='none';showHUD(true);apply();
});
const panel=document.createElement('div');panel.style.display='none';
OPT.forEach(o=>{
  const b=document.createElement('div');
  b.style.cssText='min-width:230px;text-align:center;padding:8px 16px;margin:4px;border-radius:10px;background:rgba(0,0,0,.45);font:15px sans-serif';
  const upd=()=>{b.textContent=o.t+': '+o.v[set[o.k]]};upd();
  tap(b,()=>{set[o.k]=(set[o.k]+1)%o.v.length;upd();apply()});
  panel.appendChild(b);
});
const setBtn=mkBtn('PENGATURAN',()=>{panel.style.display=panel.style.display==='none'?'block':'none'});
ov.insertBefore(panel,setBtn.nextSibling);
document.body.appendChild(ov);

const menuBtn=document.createElement('div');
menuBtn.id='menuBtn';
menuBtn.textContent='II';
menuBtn.style.cssText='position:fixed;right:12px;top:66px;width:40px;height:40px;border-radius:50%;background:rgba(0,0,0,.45);box-shadow:inset 0 0 0 2px rgba(255,255,255,.8);color:#fff;font:bold 16px sans-serif;display:flex;align-items:center;justify-content:center';
document.body.appendChild(menuBtn);
tap(menuBtn,()=>{
  sv.x=c.x;sv.z=c.z;sv.h=c.h;state='menu';
  playBtn.textContent='LANJUT';ov.style.display='flex';showHUD(false);
  S.fog.far=900;S.fog.near=200;cam.far=1000;cam.updateProjectionMatrix();
  mm.style.visibility='hidden';
});
function showHUD(v){
  ['hud','joy','jump','enter','menuBtn','info'].forEach(id=>{const e=$(id);if(e)e.style.visibility=v?'visible':'hidden'});
}
showHUD(false);
S.fog.far=900;S.fog.near=200;cam.far=1000;cam.updateProjectionMatrix();
apply();

// ---------- loop ----------
window.__st=()=>({onFoot:onFoot,W:W,pk:pk,state:state,cp:cp});const t1=window.tick;let ang=0,mt=0;
window.tick=function(dt){
  if(t1)t1(dt);
  pedStep(dt);
  if(state==='menu'){
    c.x=sv.x;c.z=sv.z;c.h=sv.h;c.speed=0;c.y=0;c.vy=0;
    car.position.set(c.x,0,c.z);car.rotation.set(0,c.h,0);
    ang+=dt*0.15;
    cam.position.set(Math.cos(ang)*230,110,Math.sin(ang)*230);
    cam.lookAt(0,5,0);
    return;
  }
  if(onFoot){
    const jr=c.vy>8;
    c.x=pk.x;c.z=pk.z;c.h=pk.h;c.speed=0;c.y=0;c.vy=0;
    car.position.set(pk.x,0,pk.z);car.rotation.set(0,pk.h,0);
    walk(dt,jr);
    const near=Math.hypot(W.x-pk.x,W.z-pk.z)<7;
    enterBtn.textContent='MASUK';enterBtn.style.opacity=near?'1':'0.4';
  }else{
    enterBtn.textContent='KELUAR';enterBtn.style.opacity='1';
  }
  mt+=dt;
  if(set.map&&mt>0.06){mt=0;drawMap()}
};
})();
