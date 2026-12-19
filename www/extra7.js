(function(){
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const rr=(a,b)=>a+Math.random()*(b-a);
const choice=a=>a[(Math.random()*a.length)|0];
function tap(e,fn){
  e.addEventListener('touchstart',ev=>{ev.stopPropagation();ev.preventDefault();fn()},{passive:false});
  e.addEventListener('click',fn);
}

// ================= 1. IMPOR LAGU =================
(function(){
  function open(){
    return new Promise((res,rej)=>{
      const q=indexedDB.open('pk_music',1);
      q.onupgradeneeded=()=>q.result.createObjectStore('s',{autoIncrement:true});
      q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error);
    });
  }
  window.__imp={
    list:async function(){
      const db=await open();
      return new Promise((res,rej)=>{
        const out=[],tx=db.transaction('s','readonly');
        tx.objectStore('s').openCursor().onsuccess=e=>{
          const cur=e.target.result;
          if(cur){
            const v=cur.value;
            out.push({key:cur.key,file:v.name,title:v.name.replace(/\.[^.]+$/,'').replace(/[_-]/g,' '),size:v.blob.size,url:URL.createObjectURL(v.blob)});
            cur.continue();
          }else res(out);
        };
        tx.onerror=()=>rej(tx.error);
      });
    },
    pick:function(cb){
      const i=document.createElement('input');
      i.type='file';i.accept='audio/*';i.multiple=true;i.style.display='none';
      document.body.appendChild(i);
      i.onchange=async function(){
        try{
          const db=await open();
          for(const f of i.files){
            await new Promise(r=>{
              const tx=db.transaction('s','readwrite');
              tx.objectStore('s').add({name:f.name,blob:f});
              tx.oncomplete=r;tx.onerror=r;tx.onabort=r;
            });
          }
        }catch(e){}
        document.body.removeChild(i);
        if(cb)cb();
      };
      i.click();
    },
    del:async function(key,cb){
      try{
        const db=await open();
        await new Promise(r=>{
          const tx=db.transaction('s','readwrite');
          tx.objectStore('s').delete(key);tx.oncomplete=r;tx.onerror=r;
        });
      }catch(e){}
      if(cb)cb();
    }
  };
})();

// ================= 2. MANUSIA REALISTIS =================
const HM=new THREE.MeshLambertMaterial({vertexColors:true});
function part(geo,x,y,z,col,rx){
  const g=geo.index?geo.toNonIndexed():geo.clone();
  g.deleteAttribute('uv');
  if(rx)g.rotateX(rx);
  g.translate(x,y,z);
  const c=new THREE.Color(col),n=g.attributes.position.count,a=new Float32Array(n*3);
  for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}
  g.setAttribute('color',new THREE.BufferAttribute(a,3));
  return g;
}
function merge(list){
  let n=0;list.forEach(g=>{n+=g.attributes.position.count});
  const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3);
  let o=0;
  list.forEach(g=>{
    P.set(g.attributes.position.array,o*3);
    N.set(g.attributes.normal.array,o*3);
    C.set(g.attributes.color.array,o*3);
    o+=g.attributes.position.count;
  });
  const r=new THREE.BufferGeometry();
  r.setAttribute('position',new THREE.BufferAttribute(P,3));
  r.setAttribute('normal',new THREE.BufferAttribute(N,3));
  r.setAttribute('color',new THREE.BufferAttribute(C,3));
  return r;
}
const SKIN=[0xf1c8a5,0xe0ac82,0xc68642,0x8d5524,0xffdbac,0xa0643c];
const HAIR=[0x1b1b1b,0x3b2a1a,0x6b4423,0xb8863b,0x888888];
const PANT=[0x2a3342,0x3d3d3d,0x5b4a36,0x1f2f4a,0x6b6b6b];
const SHOE=[0x111111,0xeeeeee,0x553322];
function mkHuman(o){
  o=o||{};
  const skin=choice(SKIN),hair=choice(HAIR),pant=choice(PANT),shoe=choice(SHOE);
  const shirt=o.shirt!==undefined?o.shirt:new THREE.Color().setHSL(Math.random(),rr(0.3,0.7),rr(0.35,0.65)).getHex();
  const B=[];
  B.push(part(new THREE.BoxGeometry(.44,.18,.25),0,.02,0,pant));
  B.push(part(new THREE.BoxGeometry(.46,.58,.26),0,.31,0,shirt));
  [-1,1].forEach(s=>{
    B.push(part(new THREE.BoxGeometry(.1,.28,.13),s*.29,.42,0,shirt));
    B.push(part(new THREE.BoxGeometry(.09,.27,.115),s*.29,.15,0,skin));
  });
  B.push(part(new THREE.BoxGeometry(.07,.07,.07),0,.62,0,skin));
  B.push(part(new THREE.SphereGeometry(.125,8,6),0,.76,0,skin));
  B.push(part(new THREE.SphereGeometry(.133,8,5,0,Math.PI*2,0,Math.PI*0.55),0,.77,0,hair));
  [-1,1].forEach(s=>B.push(part(new THREE.BoxGeometry(.022,.022,.022),s*.045,.78,.118,0x222222)));
  const lg=merge([part(new THREE.BoxGeometry(.17,.78,.19),0,-.39,0,pant),part(new THREE.BoxGeometry(.17,.1,.28),0,-.87,.05,shoe)]);
  const hip=new THREE.Group(),sc=rr(0.94,1.06);
  hip.scale.setScalar(sc);hip.position.y=.92*sc;
  const body=new THREE.Mesh(merge(B),HM);
  const l=new THREE.Mesh(lg,HM),r=new THREE.Mesh(lg,HM);
  l.position.x=-.11;r.position.x=.11;
  hip.add(body);hip.add(l);hip.add(r);
  return {hip:hip,l:l,r:r};
}
function isPerson(g){
  return g.isGroup&&g.children.length===2&&g.children[0].geometry&&g.children[0].geometry.type==='BoxGeometry'&&g.children[0].geometry.parameters.height===1.4;
}
function upgrade(g,o){
  while(g.children.length)g.remove(g.children[0]);
  const h=mkHuman(o);g.add(h.hip);
  g.userData={h:h,lx:g.position.x,lz:g.position.z,ph:Math.random()*6};
}
let walker=null,pedG=null;
const people=[];
S.children.forEach(o=>{
  if(isPerson(o))walker=o;
  else if(o.isGroup&&o.children.length>=30&&isPerson(o.children[0]))pedG=o;
});
if(walker){upgrade(walker,{shirt:0xffd23c});people.push(walker)}
if(pedG)pedG.children.slice().forEach(g=>{upgrade(g);people.push(g)});
function animPerson(g,dt){
  const u=g.userData;if(!u||!u.h)return;
  const dx=g.position.x-u.lx,dz=g.position.z-u.lz;
  u.lx=g.position.x;u.lz=g.position.z;
  const v=Math.min(9,Math.hypot(dx,dz)/Math.max(dt,0.001));
  u.ph+=v*dt*1.7;
  const a=Math.min(1,v/4)*0.75;
  u.h.l.rotation.x=Math.sin(u.ph)*a;
  u.h.r.rotation.x=-Math.sin(u.ph)*a;
}

// ================= 3. PEJALAN KAKI BERSEPEDA =================
const wheelGeo=(function(){
  const t=new THREE.TorusGeometry(.33,.03,5,14);t.rotateY(Math.PI/2);
  return merge([part(t,0,0,0,0x1a1a1a),part(new THREE.BoxGeometry(.012,.62,.012),0,0,0,0x9a9a9a),part(new THREE.BoxGeometry(.012,.012,.62),0,0,0,0x9a9a9a)]);
})();
function mkCyclist(){
  const col=choice([0xcc2222,0x2255cc,0x22aa44,0xeeaa22,0x8a2be2]);
  const frame=merge([
    part(new THREE.BoxGeometry(.05,.05,.7),0,.68,0,col),
    part(new THREE.BoxGeometry(.05,.05,.75),0,.45,.1,col,-0.55),
    part(new THREE.BoxGeometry(.05,.6,.05),0,.55,-.32,col),
    part(new THREE.BoxGeometry(.04,.04,.55),0,.4,-.5,col,0.55),
    part(new THREE.BoxGeometry(.04,.7,.04),0,.5,.45,0x333333),
    part(new THREE.BoxGeometry(.5,.04,.04),0,.86,.42,0x222222),
    part(new THREE.BoxGeometry(.14,.05,.26),0,.9,-.34,0x111111)
  ]);
  const g=new THREE.Group();
  g.add(new THREE.Mesh(frame,HM));
  const wf=new THREE.Mesh(wheelGeo,HM),wr=new THREE.Mesh(wheelGeo,HM);
  wf.position.set(0,.33,.52);wr.position.set(0,.33,-.55);
  g.add(wf);g.add(wr);
  const h=mkHuman();h.hip.position.set(0,1.0,-.12);h.hip.rotation.x=.4;g.add(h.hip);
  return {g:g,wf:wf,wr:wr,h:h,ph:Math.random()*6,cx:Math.round(rr(-4,4))*SP,cz:Math.round(rr(-4,4))*SP,e:(Math.random()*4)|0,t:Math.random()*58,dir:Math.random()<0.5?1:-1,sp:rr(3.5,6)};
}
const cyG=new THREE.Group();S.add(cyG);
const cyc=[];
for(let n=0;n<12;n++){const o=mkCyclist();cyG.add(o.g);cyc.push(o)}
function cycStep(o,dt){
  o.t+=o.dir*o.sp*dt;
  if(o.t>58){o.t=58;o.dir=-1}else if(o.t<0){o.t=0;o.dir=1}
  let x,z,r;
  if(o.e===0){x=o.cx-29+o.t;z=o.cz-28.7;r=o.dir>0?Math.PI/2:-Math.PI/2}
  else if(o.e===1){x=o.cx-29+o.t;z=o.cz+28.7;r=o.dir>0?Math.PI/2:-Math.PI/2}
  else if(o.e===2){x=o.cx-28.7;z=o.cz-29+o.t;r=o.dir>0?0:Math.PI}
  else{x=o.cx+28.7;z=o.cz-29+o.t;r=o.dir>0?0:Math.PI}
  o.g.position.set(x,0.4,z);o.g.rotation.y=r;
  o.ph+=o.sp*dt*3;
  o.wf.rotation.x+=o.sp*dt/0.33;o.wr.rotation.x+=o.sp*dt/0.33;
  o.h.l.rotation.x=Math.sin(o.ph)*0.9;o.h.r.rotation.x=-Math.sin(o.ph)*0.9;
}

// ================= 4. GEDUNG PENCAKAR LANGIT =================
function winCanvas(lit){
  const c2=document.createElement('canvas');c2.width=c2.height=64;
  const g=c2.getContext('2d');
  g.fillStyle=lit?'#000':'#cfcfcf';g.fillRect(0,0,64,64);
  let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
  for(let r=0;r<4;r++)for(let k=0;k<4;k++){
    const x=k*16+3,y=r*16+3;
    if(lit){
      if(rnd()<0.5){g.fillStyle=rnd()<0.8?'#ffd88a':'#bfe3ff';g.fillRect(x,y,10,11)}
    }else{
      const gr=g.createLinearGradient(x,y,x,y+11);
      gr.addColorStop(0,'#6f8aa6');gr.addColorStop(1,'#2a3846');
      g.fillStyle=gr;g.fillRect(x,y,10,11);
    }
  }
  return c2;
}
const WDc=winCanvas(false),WEc=winCanvas(true);
const tcache={},tierMats=[];
function tierMat(col,rx,ry){
  const key=rx+'_'+ry;
  if(!tcache[key]){
    const a=new THREE.CanvasTexture(WDc),b=new THREE.CanvasTexture(WEc);
    [a,b].forEach(t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry)});
    tcache[key]=[a,b];
  }
  const m=new THREE.MeshLambertMaterial({color:col,map:tcache[key][0],emissive:0xffffff,emissiveMap:tcache[key][1],emissiveIntensity:0});
  tierMats.push(m);return m;
}
(function(){
  const antM=new THREE.MeshLambertMaterial({color:0x888888}),redM=new THREE.MeshBasicMaterial({color:0xff2020});
  boxes.slice().forEach(b=>{
    const i=Math.round(b.x/SP),j=Math.round(b.z/SP);
    if(Math.abs(i)>1||Math.abs(j)>1)return;
    let top=b.h,w=24;
    const tiers=1+(Math.random()<0.6?1:0)+(Math.random()<0.3?1:0);
    for(let t=0;t<tiers;t++){
      const H=rr(40,95)*(1-t*0.25),Wd=Math.max(8,w);
      const col=new THREE.Color().setHSL(rr(0.52,0.6),0.18,rr(0.55,0.75));
      const m=new THREE.Mesh(unit,tierMat(col,Math.max(1,Math.round(Wd/13)),Math.max(1,Math.round(H/14))));
      m.scale.set(Wd,H,Wd);m.position.set(b.x,top+H/2,b.z);m.castShadow=true;
      S.add(m);
      top+=H;w-=6;
    }
    if(tiers>=2&&Math.random()<0.7){
      const an=new THREE.Mesh(new THREE.BoxGeometry(.6,22,.6),antM);
      an.position.set(b.x,top+11,b.z);S.add(an);
      const lt=new THREE.Mesh(new THREE.BoxGeometry(1.2,1.2,1.2),redM);
      lt.position.set(b.x,top+22.6,b.z);S.add(lt);
    }
  });
})();

// ================= 5. TOKO DAN RUMAH =================
const rl=new THREE.PointLight(0xfff0d0,0,40,1.5);S.add(rl);
function mt(col,em){return new THREE.MeshLambertMaterial({color:col,emissive:em||0x000000})}
function box(g,w,h,d,x,y,z,mat){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);g.add(m);return m}
function floorTex(a,b,rx,ry){
  const c2=document.createElement('canvas');c2.width=c2.height=64;
  const g=c2.getContext('2d');
  g.fillStyle=a;g.fillRect(0,0,64,64);g.fillStyle=b;g.fillRect(0,0,32,32);g.fillRect(32,32,32,32);
  const t=new THREE.CanvasTexture(c2);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);return t;
}
function makeRoom(cx,cz,w,d,wallCol,fa,fb){
  const g=new THREE.Group();g.position.set(cx,0,cz);g.visible=false;S.add(g);
  const wm=mt(wallCol,0x1a1a1a),cm=mt(0xf0f0f0,0x303030);
  const fm=new THREE.MeshLambertMaterial({map:floorTex(fa,fb,w/4,d/4),emissive:0x181818});
  box(g,w,.2,d,0,-.1,0,fm);box(g,w,.2,d,0,4.1,0,cm);
  box(g,w,4,.3,0,2,-d/2,wm);box(g,.3,4,d,-w/2,2,0,wm);box(g,.3,4,d,w/2,2,0,wm);
  const dw=3,sw=(w-dw)/2;
  box(g,sw,4,.3,-(dw/2+sw/2),2,d/2,wm);box(g,sw,4,.3,dw/2+sw/2,2,d/2,wm);
  box(g,dw,.6,.3,0,3.7,d/2,wm);
  const gl=new THREE.Mesh(new THREE.PlaneGeometry(dw,3.4),new THREE.MeshBasicMaterial({color:0xbfe3ff}));
  gl.position.set(0,1.7,d/2);gl.rotation.y=Math.PI;g.add(gl);
  return {g:g,cx:cx,cz:cz,w:w,d:d,col:[]};
}
function addPerson(g,x,z,ry,shirt){
  const h=mkHuman({shirt:shirt}),gr=new THREE.Group();
  gr.add(h.hip);gr.position.set(x,0,z);gr.rotation.y=ry;g.add(gr);
}
const shop=makeRoom(6000,0,16,14,0xf2ecd9,'#d8d2c4','#b9b2a2');
(function(){
  const g=shop.g,shelf=mt(0x6b5a45),prod=[0xe74c3c,0x3498db,0xf1c40f,0x2ecc71,0x9b59b6,0xe67e22];
  for(let k=0;k<3;k++){
    const x=-4.5+k*3.2;
    box(g,1.2,2.2,6,x,1.1,-1.5,shelf);
    for(let l=0;l<3;l++)box(g,1.28,.45,5.6,x,.6+l*.7,-1.5,mt(prod[(k*2+l)%6]));
    shop.col.push([x-.8,x+.8,-4.7,1.7]);
  }
  box(g,6,2.3,.8,-3,1.15,-6.5,mt(0xcfe9ff,0x113344));shop.col.push([-6,0,-6.95,-6.0]);
  box(g,5,1.1,1.3,4.5,.55,2.2,mt(0x8b5a2b));
  box(g,.7,.5,.5,5.6,1.35,2.2,mt(0x333333));
  shop.col.push([2,7,1.5,2.9]);
  addPerson(g,4.5,.7,0,0x2a8f5a);
  addPerson(g,-2.8,3.2,Math.PI*0.8);
  addPerson(g,-6.2,-1,Math.PI*0.5);
})();
const house=makeRoom(6000,100,14,12,0xe8e0d0,'#c9a77c','#b08f63');
(function(){
  const g=house.g;
  box(g,4,.02,3,0,.01,-3,mt(0x8a3b3b));
  box(g,3,.6,.6,0,.3,-5.5,mt(0x5b4333));
  box(g,2.2,1.2,.12,0,1.2,-5.65,mt(0x111111));
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(2,1.05),new THREE.MeshBasicMaterial({color:0x4aa8ff}));
  scr.position.set(0,1.2,-5.58);g.add(scr);
  house.col.push([-1.5,1.5,-5.9,-5.2]);
  box(g,3.2,.5,1.2,0,.25,-2.2,mt(0x3b5b8a));box(g,3.2,.7,.25,0,.7,-1.6,mt(0x3b5b8a));
  house.col.push([-1.7,1.7,-2.9,-1.4]);
  box(g,1.6,.4,.8,0,.2,-3.6,mt(0x6b4a2b));
  box(g,2.2,.6,3.4,4.8,.3,2,mt(0xd0d0e8));box(g,1.4,.2,.6,4.8,.65,.6,mt(0xffffff));
  house.col.push([3.6,6.1,.2,3.8]);
  box(g,2.2,.8,1.2,-4.5,.4,3,mt(0x8b5a2b));
  box(g,.5,.5,.5,-4.5,.25,4.4,mt(0x6b4a2b));box(g,.5,.5,.5,-4.5,.25,1.6,mt(0x6b4a2b));
  house.col.push([-5.7,-3.3,1.3,4.7]);
  box(g,.5,.5,.5,-6,.25,-5,mt(0x8a4b2a));
  const lf=new THREE.Mesh(new THREE.SphereGeometry(.55,8,6),mt(0x2f8f3f));lf.position.set(-6,1,-5);g.add(lf);
  house.col.push([-6.4,-5.6,-5.4,-4.6]);
  addPerson(g,-3.2,0,Math.PI*0.2);
})();
const ROOMS={shop:shop,house:house};

const shopN=['TOKO SERBA ADA','MINIMARKET KARANG','TOKO ROTI PELABUHAN','APOTEK SEHAT','KEDAI KOPI LAUT','TOKO BUKU TEPI'];
const houseN=['RUMAH NO. 12','RUMAH NO. 7','RUMAH KELUARGA LAUT','RUMAH BIRU','RUMAH NO. 21','RUMAH ASRI'];
const signC={};
function signMat(txt,bg){
  const k=txt+bg;
  if(!signC[k]){
    const c2=document.createElement('canvas');c2.width=512;c2.height=96;
    const g=c2.getContext('2d');
    g.fillStyle=bg;g.fillRect(0,0,512,96);
    g.strokeStyle='#fff';g.lineWidth=6;g.strokeRect(6,6,500,84);
    g.fillStyle='#fff';g.font='bold 44px sans-serif';g.textAlign='center';g.textBaseline='middle';
    g.fillText(txt,256,50);
    signC[k]=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c2)});
  }
  return signC[k];
}
function doorMat(type){
  const c2=document.createElement('canvas');c2.width=128;c2.height=192;
  const g=c2.getContext('2d');
  g.fillStyle=type==='shop'?'#2b3a4a':'#7a4a24';g.fillRect(0,0,128,192);
  g.fillStyle=type==='shop'?'#8fc9f0':'#9a6232';g.fillRect(12,14,104,164);
  if(type==='shop'){g.fillStyle='#2b3a4a';g.fillRect(62,14,4,164)}
  else{g.strokeStyle='#5a3414';g.lineWidth=4;g.strokeRect(24,26,80,56);g.strokeRect(24,98,80,70)}
  g.fillStyle='#ddd';g.fillRect(96,100,8,26);
  return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c2)});
}
const doorMats={shop:doorMat('shop'),house:doorMat('house')};
const doors=[];
(function(){
  const awn=[0xd8322b,0x2b6fd8,0x2bb04a,0xf2c230];
  boxes.forEach(b=>{
    const bi=Math.round(b.x/SP),bj=Math.round(b.z/SP),cx=bi*SP,cz=bj*SP;
    const ox=Math.sign(b.x-cx),oz=Math.sign(b.z-cz),ai=Math.abs(bi),aj=Math.abs(bj);
    if(ai<=1&&aj<=1)return;
    let type=null;
    if(ai<=2&&aj<=2)type='shop';else if(ai>=3&&aj<=2)type='house';
    if(!type)return;
    if((((bi+9)*7+(bj+9)*13+(ox>0?3:0)+(oz>0?5:0))%4)!==0)return;
    const face=b.z+oz*13;
    const dm=new THREE.Mesh(new THREE.PlaneGeometry(3,3.4),doorMats[type]);
    dm.position.set(b.x,.4+1.7,face+oz*.06);dm.rotation.y=oz>0?0:Math.PI;S.add(dm);
    const n=doors.length;
    const name=type==='shop'?shopN[n%shopN.length]:houseN[n%houseN.length];
    const sg=new THREE.Mesh(new THREE.PlaneGeometry(7,1.3),signMat(name,type==='shop'?'#1d4f91':'#6b3a1d'));
    sg.position.set(b.x,5.0,face+oz*.06);sg.rotation.y=oz>0?0:Math.PI;S.add(sg);
    if(type==='shop'){
      const aw=new THREE.Mesh(unit,mt(awn[n%4]));
      aw.scale.set(6.4,.25,2.2);aw.position.set(b.x,4.0,face+oz*1.1);S.add(aw);
    }
    doors.push({type:type,tx:b.x,tz:face+oz*1.3,rx:b.x,rz:face+oz*2.6,rh:oz>0?0:Math.PI});
  });
})();

// ================= 6. TOMBOL PINTU DAN LOOP =================
const dr=document.createElement('div');
dr.style.cssText='position:fixed;right:250px;bottom:60px;width:76px;height:76px;border-radius:50%;background:rgba(255,140,40,.7);box-shadow:inset 0 0 0 3px rgba(255,255,255,.8);color:#fff;font:bold 12px sans-serif;display:flex;align-items:center;justify-content:center;text-align:center;visibility:hidden';
document.body.appendChild(dr);
let inside=false,cur=null,ret=null,nearDoor=null,exitNear=false;
function enter(st,d){
  cur=ROOMS[d.type];inside=true;window.__inside=true;
  ret={x:d.rx,z:d.rz,h:d.rh};
  cur.g.visible=true;
  st.W.x=cur.cx;st.W.z=cur.cz+cur.d/2-2.4;st.W.h=Math.PI;st.W.y=0;st.W.vy=0;window.__camYaw=Math.PI;
  rl.position.set(cur.cx,3.4,cur.cz);rl.intensity=1.5;
  nearDoor=null;
}
function leave(st){
  inside=false;window.__inside=false;
  if(cur)cur.g.visible=false;
  rl.intensity=0;
  st.W.x=ret.x;st.W.z=ret.z;st.W.h=ret.h;st.W.y=0;window.__camYaw=ret.h;
  st.cp.set(ret.x-Math.sin(ret.h)*6,3.2,ret.z-Math.cos(ret.h)*6);
  cam.position.copy(st.cp);
  const eb=document.getElementById('enter');if(eb)eb.style.visibility='visible';
}
tap(dr,()=>{
  const st=window.__st?window.__st():null;if(!st)return;
  if(inside){if(exitNear)leave(st)}
  else if(nearDoor)enter(st,nearDoor);
});

const t7=window.tick;let wt=0;
window.tick=function(dt){
  if(t7)t7(dt);
  const st=window.__st?window.__st():null;
  for(const g of people)animPerson(g,dt);
  const vis=pedG?pedG.visible:true;
  cyG.visible=vis;
  if(vis)for(const o of cyc)cycStep(o,dt);
  wt+=dt;
  if(wt>0.4){
    wt=0;
    const fc=S.fog.color,lum=0.3*fc.r+0.59*fc.g+0.11*fc.b,nk=cl((lum-0.074)/0.639,0,1),e=Math.max(0,1-nk*1.25)*1.3;
    for(const m of tierMats)m.emissiveIntensity=e;
  }
  if(!st)return;
  const play=st.state==='play';
  nearDoor=null;exitNear=false;
  if(play&&st.onFoot){
    const W=st.W;
    if(inside&&cur){
      const R=cur;
      let x=W.x-R.cx,z=W.z-R.cz;
      const hx=R.w/2-0.7;
      x=cl(x,-hx,hx);z=cl(z,-(R.d/2-0.7),R.d/2-0.5);
      for(const a of R.col){
        const qx=cl(x,a[0],a[1]),qz=cl(z,a[2],a[3]),ex=x-qx,ez=z-qz,d2=ex*ex+ez*ez;
        if(d2<0.25){
          const dd=Math.sqrt(d2);
          if(dd<1e-4){x=a[1]+0.5}
          else{const p=(0.5-dd)/dd;x+=ex*p;z+=ez*p}
        }
      }
      W.x=R.cx+x;W.z=R.cz+z;
      if(walker)walker.position.set(W.x,W.y,W.z);
      const cyw=(window.__camYaw!==undefined?window.__camYaw:W.h),sn=Math.sin(cyw),cs=Math.cos(cyw);
      const tx=cl(x-sn*3.4,-(R.w/2-0.5),R.w/2-0.5),tz=cl(z-cs*3.4,-(R.d/2-0.5),R.d/2-0.5);
      cam.position.set(R.cx+tx,2.3+W.y*0.4,R.cz+tz);
      cam.lookAt(W.x+sn*2,1.2+W.y*0.4,W.z+cs*2);
      st.cp.copy(cam.position);
      exitNear=Math.abs(x)<2.6&&z>R.d/2-2.9;
    }else if(!inside){
      for(const d of doors){
        if(Math.hypot(W.x-d.tx,W.z-d.tz)<3.2){nearDoor=d;break}
      }
    }
  }
  const show=play&&st.onFoot&&((!inside&&nearDoor)||(inside&&exitNear));
  dr.style.visibility=show?'visible':'hidden';
  if(show)dr.textContent=inside?'KELUAR':(nearDoor.type==='shop'?'MASUK TOKO':'MASUK RUMAH');
  const eb=document.getElementById('enter');
  if(eb&&inside&&play)eb.style.visibility='hidden';
};
})();
