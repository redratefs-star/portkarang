(function(){
const L=NB*SP+40;
function ri(a,b){return a+Math.floor(Math.random()*(b-a+1))}
const info=document.createElement('div');info.id='info';
info.style.cssText='position:fixed;right:12px;top:10px;color:#fff;font:bold 16px sans-serif;text-shadow:0 1px 3px #000;text-align:right';
document.body.appendChild(info);

const gB=new THREE.BoxGeometry(2,0.8,4.2),gC=new THREE.BoxGeometry(1.7,0.7,2),
gW=new THREE.CylinderGeometry(0.45,0.45,0.35,10),
mW=new THREE.MeshLambertMaterial({color:0x111111}),
mG=new THREE.MeshLambertMaterial({color:0x222a33});
function mkCar(col){
  const g=new THREE.Group();
  const b=new THREE.Mesh(gB,new THREE.MeshLambertMaterial({color:col}));b.position.y=0.8;g.add(b);
  const k=new THREE.Mesh(gC,mG);k.position.set(0,1.45,-0.2);g.add(k);
  [[-1.05,1.4],[1.05,1.4],[-1.05,-1.4],[1.05,-1.4]].forEach(p=>{
    const w=new THREE.Mesh(gW,mW);w.rotation.z=Math.PI/2;w.position.set(p[0],0.45,p[1]);g.add(w);
  });
  S.add(g);return g;
}

const ai=[];
function lane(o){return o.road+(o.dir>0?5:-5)}
for(let n=0;n<14;n++){
  const o={g:mkCar(new THREE.Color().setHSL(Math.random(),0.6,0.5)),
    axis:Math.random()<0.5?'x':'z',road:ri(-NB,NB-1)*SP+40,
    dir:Math.random()<0.5?1:-1,pos:ri(-L+30,L-30),sp:10+Math.random()*8,stop:0};
  ai.push(o);
}

const mk=new THREE.Mesh(new THREE.CylinderGeometry(4,4,40,16,1,true),
  new THREE.MeshBasicMaterial({color:0xffdd00,transparent:true,opacity:0.45,side:THREE.DoubleSide,fog:false}));
S.add(mk);
let money=0,t0=performance.now();window.__addMoney=function(v){money+=v};window.__getMoney=function(){return money};window.__setMoney=function(v){money=v};window.__spend=function(v){if(money>=v){money-=v;return true}return false};
function newMission(){
  let x,z;
  do{if(window.__pickMission){const q=window.__pickMission();x=q[0];z=q[1]}else{x=ri(-NB,NB-1)*SP+40;z=ri(-NB,NB-1)*SP+40}}while(Math.hypot(x-c.x,z-c.z)<120);
  mk.position.set(x,20,z);t0=performance.now();
}
newMission();

window.__mk=mk;window.__ai=ai;window.tick=function(dt){
  for(const o of ai){
    if(o.stop>0)o.stop-=dt;
    else{
      o.pos+=o.dir*o.sp*dt;
      if(o.pos>L-10)o.dir=-1;else if(o.pos<-L+10)o.dir=1;
    }
    const ln=lane(o);
    const ax=o.axis==='z'?ln:o.pos,az=o.axis==='z'?o.pos:ln;
    o.g.position.set(ax,0,az);
    o.g.rotation.y=o.axis==='z'?(o.dir>0?0:Math.PI):(o.dir>0?Math.PI/2:-Math.PI/2);
    const dx=c.x-ax,dz=c.z-az,d=Math.hypot(dx,dz);
    if(d<4.2&&c.y<1.8){
      const p=(4.2-d)/(d||1);
      c.x+=dx*p;c.z+=dz*p;c.speed*=0.6;o.stop=0.8;
    }
  }
  mk.rotation.y+=dt;
  const dm=Math.hypot(mk.position.x-c.x,mk.position.z-c.z);
  if(dm<7&&c.y<4){
    money+=100+Math.max(0,60-Math.floor((performance.now()-t0)/1000))*2;
    newMission();
  }
  info.innerHTML='Uang: $'+money+'<br>Antar paket: '+Math.round(dm)+' m';
};
})();
