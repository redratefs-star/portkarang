(function(){
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
function el(t,css,txt){const e=document.createElement(t);if(css)e.style.cssText=css;if(txt!=null)e.textContent=txt;return e}
function ls(k,d){try{return localStorage.getItem(k)||d}catch(e){return d}}
function lss(k,v){try{localStorage.setItem(k,v)}catch(e){}}
let seed=20261219;
function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
const rr=(a,b)=>a+rnd()*(b-a);
const ra=(a,b)=>a+Math.random()*(b-a);
const mat=(c,em)=>new THREE.MeshLambertMaterial({color:c,emissive:em||0});
function addBox(x,y,z,w,h,d,m){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);S.add(o);return o}
function addCol(x,z,r,h){boxes.push({x:x,z:z,r:r,h:h})}
const tmp=new THREE.Object3D();
function inst(geo,m,list){
  const im=new THREE.InstancedMesh(geo,m,list.length);
  list.forEach((p,i)=>{
    tmp.position.set(p.x,p.y,p.z);tmp.rotation.set(0,p.ry||0,0);tmp.scale.set(p.sx,p.sy,p.sz);
    tmp.updateMatrix();im.setMatrixAt(i,tmp.matrix);
  });
  im.frustumCulled=false;im.instanceMatrix.needsUpdate=true;S.add(im);return im;
}

// ================= DUNIA: PULAU DAN JEMBATAN =================
const ISL=[
  {name:'Hutan Zamrud',kind:'forest',x:1000,z:40,r:300},
  {name:'Gurun Karang',kind:'desert',x:40,z:1000,r:300},
  {name:'Pegunungan Salju',kind:'snow',x:-1000,z:40,r:300}
];
const BR=[
  {x0:355,x1:705,z0:30.5,z1:49.5,ax:'x',to:'HUTAN ZAMRUD'},
  {x0:30.5,x1:49.5,z0:355,z1:705,ax:'z',to:'GURUN KARANG'},
  {x0:-705,x1:-355,z0:30.5,z1:49.5,ax:'x',to:'PEGUNUNGAN SALJU'}
];
window.__WB=1330;
function allowed(x,z){
  if(Math.abs(x)<=360&&Math.abs(z)<=360)return true;
  for(const I of ISL)if(Math.abs(x-I.x)<=I.r&&Math.abs(z-I.z)<=I.r)return true;
  for(const B of BR)if(x>=B.x0&&x<=B.x1&&z>=B.z0&&z<=B.z1)return true;
  return false;
}
let lx=c.x,lz=c.z,wx=40,wz=40;
window.__clampCar=function(o){
  if(allowed(o.x,o.z)){lx=o.x;lz=o.z;return}
  if(allowed(o.x,lz)){o.z=lz;lx=o.x;return}
  if(allowed(lx,o.z)){o.x=lx;lz=o.z;return}
  o.x=lx;o.z=lz;o.speed*=0.5;
};
window.__clampWalk=function(o){
  if(allowed(o.x,o.z)){wx=o.x;wz=o.z;return}
  if(allowed(o.x,wz)){o.z=wz;wx=o.x;return}
  if(allowed(wx,o.z)){o.x=wx;wz=o.z;return}
  o.x=wx;o.z=wz;
};
window.__mapName=function(x,z){
  for(const I of ISL)if(Math.abs(x-I.x)<=I.r&&Math.abs(z-I.z)<=I.r)return I.name;
  for(const B of BR)if(x>=B.x0&&x<=B.x1&&z>=B.z0&&z<=B.z1)return 'Jembatan';
  return null;
};
window.__mapExtra=function(g,big){
  ISL.forEach(I=>{
    g.fillStyle=I.kind==='forest'?'#2f6b3a':I.kind==='desert'?'#c9a15a':'#eef3f8';
    g.fillRect(I.x-I.r,I.z-I.r,2*I.r,2*I.r);
  });
  g.fillStyle='#3a3a3f';
  BR.forEach(B=>g.fillRect(B.x0,B.z0,B.x1-B.x0,B.z1-B.z0));
};
window.__pickMission=function(){
  const q=Math.random();
  if(q<0.55)return [Math.floor(ra(-NB,NB))*SP+40,Math.floor(ra(-NB,NB))*SP+40];
  const I=ISL[(Math.random()*3)|0];
  if(Math.random()<0.5)return [I.x+ra(-250,250),I.z];
  return [I.x,I.z+ra(-250,250)];
};

// laut luas
(function(){
  const sea=new THREE.Mesh(new THREE.PlaneGeometry(9000,9000),mat(0x2a6fb0));
  sea.rotation.x=-Math.PI/2;sea.position.set(0,-0.03,0);S.add(sea);
})();

function signTex(txt){
  const c2=document.createElement('canvas');c2.width=512;c2.height=96;
  const g=c2.getContext('2d');
  g.fillStyle='#14507a';g.fillRect(0,0,512,96);
  g.strokeStyle='#fff';g.lineWidth=6;g.strokeRect(6,6,500,84);
  g.fillStyle='#fff';g.font='bold 40px sans-serif';g.textAlign='center';g.textBaseline='middle';
  g.fillText(txt,256,50);
  return new THREE.CanvasTexture(c2);
}
(function(){
  const deckM=mat(0x3a3a3f),railM=mat(0xcccccc);
  const pil=[],lp=[],lh=[],dash=[];
  BR.forEach(B=>{
    const hx=B.ax==='x',len=hx?B.x1-B.x0:B.z1-B.z0,cx=(B.x0+B.x1)/2,cz=(B.z0+B.z1)/2;
    addBox(cx,-0.1,cz,hx?len:20,0.5,hx?20:len,deckM);
    addBox(hx?cx:cx-9.9,0.55,hx?cz-9.9:cz,hx?len:0.3,0.9,hx?0.3:len,railM);
    addBox(hx?cx:cx+9.9,0.55,hx?cz+9.9:cz,hx?len:0.3,0.9,hx?0.3:len,railM);
    for(let t=-len/2+20;t<=len/2-20;t+=40){
      const px=hx?cx+t:cx,pz=hx?cz:cz+t;
      [-6,6].forEach(o=>pil.push({x:hx?px:px+o,y:-2,z:hx?pz+o:pz,sx:1,sy:1,sz:1}));
      [-9.9,9.9].forEach(o=>{
        const lx2=hx?px:px+o,lz2=hx?pz+o:pz;
        lp.push({x:lx2,y:3.2,z:lz2,sx:1,sy:1,sz:1});
        lh.push({x:lx2,y:6.4,z:lz2,sx:1,sy:1,sz:1});
      });
    }
    for(let t=-len/2+10;t<=len/2-10;t+=12)dash.push({x:hx?cx+t:cx,y:0.17,z:hx?cz:cz+t,ry:hx?Math.PI/2:0,sx:1,sy:1,sz:1});
    // papan nama di sisi kota
    const sg=new THREE.Mesh(new THREE.PlaneGeometry(14,2.6),new THREE.MeshBasicMaterial({map:signTex('JEMBATAN \u00b7 '+B.to)}));
    let sx=cx,sz=cz,ry=0;
    if(B.ax==='x'){sx=B.x0>0?B.x0+8:B.x1-8;ry=B.x0>0?-Math.PI/2:Math.PI/2}
    else{sz=B.z0+8;ry=Math.PI}
    sg.position.set(sx,6,sz);sg.rotation.y=ry;S.add(sg);
    [-8,8].forEach(o=>addBox(B.ax==='x'?sx:sx+o,3,B.ax==='x'?sz+o:sz,0.4,6,0.4,railM));
  });
  inst(new THREE.CylinderGeometry(0.9,0.9,4,8),mat(0x777777),pil);
  inst(new THREE.BoxGeometry(0.25,6.4,0.25),mat(0x555555),lp);
  inst(new THREE.BoxGeometry(0.9,0.4,0.9),new THREE.MeshBasicMaterial({color:0xffe9a0}),lh);
  inst(new THREE.BoxGeometry(0.4,0.04,5),new THREE.MeshBasicMaterial({color:0xeeeeee}),dash);
})();

function island(I){
  const gcol={forest:0x2f6b3a,desert:0xc9a15a,snow:0xeef3f8}[I.kind];
  const gm=new THREE.Mesh(new THREE.PlaneGeometry(I.r*2,I.r*2),mat(gcol));
  gm.rotation.x=-Math.PI/2;gm.position.set(I.x,0.1,I.z);S.add(gm);
  const rm=mat({forest:0x6b5030,desert:0x8a6d3b,snow:0x5a5f66}[I.kind]);
  const rh=new THREE.Mesh(new THREE.PlaneGeometry(I.r*2,14),rm);
  rh.rotation.x=-Math.PI/2;rh.position.set(I.x,0.12,I.z);S.add(rh);
  const rv=new THREE.Mesh(new THREE.PlaneGeometry(14,I.r*2),rm);
  rv.rotation.x=-Math.PI/2;rv.position.set(I.x,0.121,I.z);S.add(rv);
}
function freeFn(I,K){
  return function(x,z){
    if(Math.abs(z-I.z)<12||Math.abs(x-I.x)<12)return false;
    for(const k of K)if(Math.hypot(x-k[0],z-k[1])<k[2])return false;
    return true;
  };
}
function scatter(I,free,count,fn){
  let n=0,tries=0;
  while(n<count&&tries<count*60){
    tries++;
    const x=I.x+rr(-I.r+14,I.r-14),z=I.z+rr(-I.r+14,I.r-14);
    if(!free(x,z))continue;
    fn(x,z);n++;
  }
}
function disk(x,z,r,col,y){
  const d=new THREE.Mesh(new THREE.CircleGeometry(r,16),mat(col));
  d.rotation.x=-Math.PI/2;d.position.set(x,y||0.14,z);S.add(d);
}
function lodge(x,z,wall,roofc){
  addBox(x,2.5,z,10,5,8,mat(wall));
  const rf=new THREE.Mesh(new THREE.ConeGeometry(7.5,4,4),mat(roofc));
  rf.rotation.y=Math.PI/4;rf.position.set(x,7,z);S.add(rf);
  addCol(x,z,5.5,9);
}
function mountain(x,z,rm,h){
  const b=new THREE.Mesh(new THREE.ConeGeometry(rm,h,9),mat(0x8a929c));b.position.set(x,h/2,z);S.add(b);
  const cp=new THREE.Mesh(new THREE.ConeGeometry(rm*0.4,h*0.4,9),mat(0xf4f7fb));cp.position.set(x,h*0.8,z);S.add(cp);
  addCol(x,z,rm*0.7,h);
}

function forest(I){
  const cab=[[150,90],[170,-60],[-160,-110],[110,-170],[-60,-180],[190,160]];
  const K=[[I.x-130,I.z+110,80],[I.x+60,I.z+170,16],[I.x-200,I.z-150,22],[I.x+125,I.z-150,12]];
  cab.forEach(p=>K.push([I.x+p[0],I.z+p[1],16]));
  const free=freeFn(I,K);
  const lk=new THREE.Mesh(new THREE.PlaneGeometry(110,80),mat(0x2f7fbf));
  lk.rotation.x=-Math.PI/2;lk.position.set(I.x-130,0.13,I.z+110);S.add(lk);
  addBox(I.x-85,0.3,I.z+110,20,0.4,4,mat(0x8a6a3a));
  cab.forEach(p=>lodge(I.x+p[0],I.z+p[1],0x8a5a2b,0x5b2c1a));
  addBox(I.x+60,18,I.z+170,5,36,5,mat(0x7a5a3a));
  addBox(I.x+60,36.5,I.z+170,10,1,10,mat(0x6a4a2a));
  addCol(I.x+60,I.z+170,3,40);
  disk(I.x-200,I.z-150,12,0xd36bb0);
  const T=[],F=[];
  scatter(I,free,380,(x,z)=>{
    const s=rr(0.8,1.3);
    T.push({x:x,y:1.5,z:z,sx:0.9,sy:3,sz:0.9});
    F.push({x:x,y:3+3.5*s,z:z,sx:s,sy:s,sz:s});
    addCol(x,z,0.9,8);
  });
  inst(new THREE.CylinderGeometry(0.5,0.6,1,6),mat(0x6b4a2b),T);
  inst(new THREE.ConeGeometry(2.6,7,7),mat(0x2e7d32),F);
}

function desert(I){
  const K=[[I.x+100,I.z-120,26],[I.x-60,I.z-200,26],[I.x-160,I.z+95,18],[I.x+180,I.z+150,24]];
  const D=[[-160,80],[120,200],[-210,-60],[200,-30],[30,-110]];
  D.forEach(p=>K.push([I.x+p[0],I.z+p[1],14]));
  const free=freeFn(I,K);
  const sand=mat(0xd8c08c);
  addBox(I.x+100,0.7,I.z-120,30,1.2,24,sand);
  for(let k=0;k<8;k++){
    const a=k*Math.PI/4,px=I.x+100+10*Math.cos(a),pz=I.z-120+10*Math.sin(a),h=(k===3)?4:9;
    const pl=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.4,h,8),sand);
    pl.position.set(px,0.7+h/2,pz);S.add(pl);addCol(px,pz,1.3,h);
  }
  disk(I.x-60,I.z-200,14,0x2f7fbf,0.13);
  for(let k=0;k<6;k++){
    const a=k*Math.PI/3,px=I.x-60+17*Math.cos(a),pz=I.z-200+17*Math.sin(a);
    const tr=new THREE.Mesh(new THREE.CylinderGeometry(0.3,0.4,6,6),mat(0x7a5a3a));tr.position.set(px,3.1,pz);S.add(tr);
    const lf=new THREE.Mesh(new THREE.ConeGeometry(2.5,2,6),mat(0x2f8f3f));lf.position.set(px,6.6,pz);lf.scale.set(1,0.5,1);S.add(lf);
    addCol(px,pz,0.5,7);
  }
  D.forEach(p=>{
    const x=I.x+p[0],z=I.z+p[1];
    addBox(x,0.6,z,6,1,6,mat(0x3a3a3a));
    const tw=new THREE.Mesh(new THREE.ConeGeometry(2.2,14,4),mat(0x4a4a4a));tw.position.set(x,8,z);S.add(tw);
    addBox(x,15.2,z,9,1,1,mat(0x3a3a3a));
    addCol(x,z,3.5,15);
  });
  const big=new THREE.Mesh(new THREE.DodecahedronGeometry(9),mat(0x7a5a3a));
  big.position.set(I.x+180,6,I.z+150);S.add(big);addCol(I.x+180,I.z+150,8,18);
  scatter(I,free,10,(x,z)=>{addBox(x,12,z,36,24,36,mat(0xb5733a));addCol(x,z,18,24)});
  const R=[],C=[],CT=[];
  scatter(I,free,150,(x,z)=>{
    const s=rr(1.2,4.5);
    R.push({x:x,y:s*0.6,z:z,ry:rr(0,6),sx:s,sy:s,sz:s});
    addCol(x,z,s*0.85,s*1.8);
  });
  scatter(I,free,110,(x,z)=>{
    const h=rr(3,5);
    C.push({x:x,y:h/2,z:z,sx:1,sy:h,sz:1});
    addCol(x,z,0.8,5);
  });
  inst(new THREE.DodecahedronGeometry(1,0),mat(0x8d6e4c),R);
  inst(new THREE.CylinderGeometry(0.5,0.6,1,7),mat(0x3f8f4a),C);
}

function snow(I){
  const lg=[[150,-120],[-80,170],[160,140],[-170,100],[60,-190]];
  const K=[[I.x-120,I.z-100,60],[I.x+140,I.z+100,16],[I.x+205,I.z-165,40]];
  lg.forEach(p=>K.push([I.x+p[0],I.z+p[1],16]));
  const free=freeFn(I,K);
  const lk=new THREE.Mesh(new THREE.PlaneGeometry(90,70),mat(0xbfe8f5));
  lk.rotation.x=-Math.PI/2;lk.position.set(I.x-120,0.13,I.z-100);S.add(lk);
  lg.forEach(p=>lodge(I.x+p[0],I.z+p[1],0xc9b79c,0xf4f7fb));
  function snowman(x,z){
    const w=mat(0xffffff);
    [[1.2,1.2],[0.9,2.9],[0.6,4.0]].forEach(a=>{
      const sp=new THREE.Mesh(new THREE.SphereGeometry(a[0],8,6),w);sp.position.set(x,a[1],z);S.add(sp);
    });
    const nz=new THREE.Mesh(new THREE.ConeGeometry(0.12,0.7,5),mat(0xe67e22));
    nz.rotation.x=Math.PI/2;nz.position.set(x,4.0,z+0.7);S.add(nz);
    addCol(x,z,1.3,5);
  }
  snowman(I.x+140,I.z+92);
  scatter(I,free,7,(x,z)=>snowman(x,z));
  for(let k=0;k<14;k++){
    const e=(rnd()*4)|0,t=rr(-I.r+40,I.r-40),off=rr(20,45);
    let x,z;
    if(e===0){x=I.x+t;z=I.z-I.r+off}
    else if(e===1){x=I.x+t;z=I.z+I.r-off}
    else if(e===2){x=I.x-I.r+off;z=I.z+t}
    else{x=I.x+I.r-off;z=I.z+t}
    if(Math.abs(x-I.x)<40||Math.abs(z-I.z)<40)continue;
    mountain(x,z,rr(26,40),rr(60,100));
  }
  mountain(I.x+225,I.z-210,45,120);
  const T=[],F=[],CP=[];
  scatter(I,free,240,(x,z)=>{
    T.push({x:x,y:1,z:z,sx:1,sy:2,sz:1});
    F.push({x:x,y:5,z:z,sx:1,sy:1,sz:1});
    CP.push({x:x,y:6.1,z:z,sx:1,sy:1,sz:1});
    addCol(x,z,0.9,7);
  });
  inst(new THREE.CylinderGeometry(0.4,0.5,1,6),mat(0x5b3a1f),T);
  inst(new THREE.ConeGeometry(2.4,6,7),mat(0x2c6e49),F);
  inst(new THREE.ConeGeometry(1.5,3.75,7),mat(0xffffff),CP);
}
ISL.forEach(I=>{
  island(I);
  if(I.kind==='forest')forest(I);else if(I.kind==='desert')desert(I);else snow(I);
});

// ================= MISI RAHASIA =================
const SEC=[
  {map:'Kota',x:-240,z:-240,w:1,hint:'Lorong sempit di antara empat gedung, pojok kiri atas peta besar. Datangi dengan berjalan kaki.'},
  {map:'Kota',x:240,z:-160,w:1,hint:'Celah di antara empat gedung, kanan atas peta besar.'},
  {map:'Kota',x:-80,z:240,w:1,hint:'Lorong tersembunyi di kiri bawah peta besar.'},
  {map:'Kota',x:160,z:160,w:1,hint:'Celah di antara gedung, kanan bawah peta besar.'},
  {map:'Hutan Zamrud',x:905,z:150,hint:'Ujung dermaga di tepi danau.'},
  {map:'Hutan Zamrud',x:1125,z:-110,hint:'Di belakang kabin yang paling jauh dari jalan.'},
  {map:'Hutan Zamrud',x:1060,z:195,hint:'Di kaki menara pengamat.'},
  {map:'Hutan Zamrud',x:800,z:-110,hint:'Padang bunga merah muda yang tersembunyi.'},
  {map:'Gurun Karang',x:140,z:880,hint:'Di tengah pilar reruntuhan kuno.'},
  {map:'Gurun Karang',x:-120,z:1095,hint:'Di samping menara minyak tua.'},
  {map:'Gurun Karang',x:231,z:1161,hint:'Di balik batu terbesar.'},
  {map:'Gurun Karang',x:-20,z:800,hint:'Oasis kecil di tengah gurun.'},
  {map:'Pegunungan Salju',x:-1120,z:-60,hint:'Di tengah danau beku.'},
  {map:'Pegunungan Salju',x:-860,z:144,hint:'Di samping manusia salju.'},
  {map:'Pegunungan Salju',x:-1080,z:195,hint:'Pondok terpencil di sisi selatan.'},
  {map:'Pegunungan Salju',x:-795,z:-125,hint:'Di kaki gunung tertinggi.'}
];
let found=[];
try{found=JSON.parse(ls('pk_sec','[]'))}catch(e){found=[]}
let nf=0;found.forEach(v=>{if(v)nf++});
const pillarG=new THREE.CylinderGeometry(1.6,1.6,26,10),pillarM=new THREE.MeshBasicMaterial({color:0xb06bff,transparent:true,opacity:0.45});
SEC.forEach((s,i)=>{
  const m=new THREE.Mesh(pillarG,pillarM);m.position.set(s.x,13,s.z);m.visible=false;S.add(m);s.m=m;
});
const sc=el('div','position:fixed;left:50%;top:48px;transform:translateX(-50%);color:#d9c2ff;font:bold 13px sans-serif;text-shadow:0 1px 3px #000;pointer-events:none;visibility:hidden');
document.body.appendChild(sc);
const tst=el('div','position:fixed;left:0;right:0;top:30%;text-align:center;color:#ffd24a;font:900 26px sans-serif;text-shadow:0 3px 8px #000;pointer-events:none;visibility:hidden');
document.body.appendChild(tst);
let tT=0;
function toast(t){tst.textContent=t;tst.style.visibility='visible';tT=3}
function reward(i){
  nf++;
  const all=nf===SEC.length;
  if(window.__addMoney)window.__addMoney(all?5000:500);
  toast(all?'SEMUA RAHASIA TERKUMPUL! +$5000':'RAHASIA DITEMUKAN! +$500 ('+nf+'/'+SEC.length+')');
}
const TP=[['Kota',40,40,0],['Hutan Zamrud',730,40,Math.PI/2],['Gurun Karang',40,730,0],['Pegunungan Salju',-730,40,-Math.PI/2]];
window.__drawMisi=function(scr){
  scr.innerHTML='';
  const w=el('div','padding:12px;font-size:13px;line-height:1.5');
  w.appendChild(el('div','font:bold 15px sans-serif','Misi Rahasia '+nf+'/'+SEC.length));
  w.appendChild(el('div','opacity:.7;font-size:12px;margin-bottom:8px','Cari tiang cahaya ungu di tiap peta. Setiap rahasia memberi $500, dan semuanya memberi $5000.'));
  let last='';
  SEC.forEach((s,i)=>{
    if(s.map!==last){last=s.map;w.appendChild(el('div','font:bold 13px sans-serif;margin-top:8px;color:#b8a0ff',s.map))}
    w.appendChild(el('div','padding:2px 0;'+(found[i]?'opacity:.5':''),(found[i]?'\u2714 ':'\u2022 ')+s.hint));
  });
  w.appendChild(el('div','font:bold 13px sans-serif;margin-top:14px','Pergi ke peta (naik mobil dulu)'));
  const g=el('div','display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px');
  TP.forEach(a=>{
    const b=el('div','padding:10px;text-align:center;border-radius:10px;background:#2b4cff;font:bold 13px sans-serif',a[0]);
    b.addEventListener('click',()=>{
      const st=window.__st?window.__st():null;
      if(!st||st.onFoot){toast('Naik mobil dulu');return}
      c.x=a[1];c.z=a[2];c.h=a[3];c.speed=0;lx=c.x;lz=c.z;
    });
    g.appendChild(b);
  });
  w.appendChild(g);scr.appendChild(w);
};

// ================= LOOP =================
const t9=window.tick;
window.tick=function(dt){
  if(t9)t9(dt);
  const st=window.__st?window.__st():null;
  if(tT>0){tT-=dt;if(tT<=0)tst.style.visibility='hidden'}
  if(!st)return;
  const play=st.state==='play';
  const jb=document.getElementById('jump');
  if(play&&!st.onFoot){
    c.y=0;c.vy=0;car.position.y=0;car.rotation.x=0;
    if(jb)jb.style.display='none';
  }else if(jb)jb.style.display='';
  sc.style.visibility=play?'visible':'hidden';
  sc.textContent='Rahasia '+nf+'/'+SEC.length;
  if(!play||window.__inside)return;
  const px=st.onFoot?st.W.x:c.x,pz=st.onFoot?st.W.z:c.z;
  for(let i=0;i<SEC.length;i++){
    if(found[i])continue;
    const s=SEC[i],d=Math.hypot(px-s.x,pz-s.z);
    s.m.visible=d<(s.w?45:90);
    if(d<(s.w?4.5:10)&&(!s.w||st.onFoot)){
      found[i]=1;s.m.visible=false;
      lss('pk_sec',JSON.stringify(found));
      reward(i);
    }
  }
};

// ================= PERAYAAN =================
(function(){
  if(ls('pk_v2','')==='1')return;
  const ov=el('div','position:fixed;left:0;top:0;right:0;bottom:0;z-index:70;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(10,12,20,.92);color:#fff;font-family:sans-serif;text-align:center;padding:16px;box-sizing:border-box');
  ['touchstart','touchmove','touchend'].forEach(ev=>ov.addEventListener(ev,e=>e.stopPropagation(),{passive:true}));
  const W0=innerWidth,H0=innerHeight;
  const cv=document.createElement('canvas');cv.width=W0;cv.height=H0;
  cv.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none';
  ov.appendChild(cv);
  ov.appendChild(el('div','font:900 40px sans-serif;letter-spacing:4px;text-shadow:0 3px 8px #000;position:relative','PORT GAME'));
  ov.appendChild(el('div','font:bold 18px sans-serif;margin:6px 0 14px;color:#ffd24a;position:relative','Selamat! Update besar perayaan'));
  ov.appendChild(el('div','font-size:14px;line-height:1.7;opacity:.9;position:relative','4 peta luas dengan jembatan\n16 misi rahasia\nPolisi 5 bintang\nMultiplayer lewat internet\nImpor lagu, toko, rumah, dan banyak lagi'));
  ov.lastChild.style.whiteSpace='pre-line';
  const b=el('div','margin-top:18px;padding:12px 34px;border-radius:12px;background:#2b4cff;font:bold 18px sans-serif;position:relative','MULAI');
  ov.appendChild(b);document.body.appendChild(ov);
  const g=cv.getContext('2d'),P=[];
  for(let i=0;i<120;i++)P.push({x:Math.random()*W0,y:-Math.random()*H0,vy:60+Math.random()*120,vx:(Math.random()-0.5)*60,s:4+Math.random()*6,c:'hsl('+((Math.random()*360)|0)+',80%,60%)',r:Math.random()*6});
  let on=true,last=performance.now();
  function f(t){
    if(!on)return;
    const d=(t-last)/1000;last=t;
    g.clearRect(0,0,W0,H0);
    P.forEach(p=>{
      p.y+=p.vy*d;p.x+=p.vx*d;p.r+=d*4;
      if(p.y>H0){p.y=-10;p.x=Math.random()*W0}
      g.fillStyle=p.c;g.save();g.translate(p.x,p.y);g.rotate(p.r);g.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);g.restore();
    });
    requestAnimationFrame(f);
  }
  requestAnimationFrame(f);
  b.addEventListener('click',()=>{on=false;ov.remove();lss('pk_v2','1')});
})();

S.traverse(o=>{if(o.isInstancedMesh)o.frustumCulled=false});
})();
