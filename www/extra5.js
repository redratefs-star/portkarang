(function(){
function rep(t,x,y){
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(x,y);
  t.anisotropy=Math.min(4,R.capabilities.getMaxAnisotropy());return t;
}
const TL=new THREE.TextureLoader();
function load(u,cb){TL.load(u,cb,undefined,function(){})}
function tap(el,fn){
  el.addEventListener('touchstart',e=>{e.stopPropagation();e.preventDefault();fn()},{passive:false});
  el.addEventListener('click',fn);
}

load('assets/asphalt.png',t=>{ground.material.map=rep(t,200,200);ground.material.needsUpdate=true});
load('assets/pavement.png',t=>{sideMat.map=rep(t,2,2);sideMat.needsUpdate=true});

let fd=null,fl=null;
function tryFacade(){
  if(!fd||!fl)return;
  const seen=new Set(),olds=new Set(),cache={};
  S.traverse(m=>{
    if(!m.isMesh||m.geometry!==unit||m.scale.y<=1)return;
    const mt=m.material;
    if(seen.has(mt)||!mt.map)return;
    seen.add(mt);
    const ry=Math.max(1,Math.round(mt.map.repeat.y/2));
    if(!cache[ry]){
      const a=rep(fd.clone(),1,ry),b=rep(fl.clone(),1,ry);
      a.needsUpdate=true;b.needsUpdate=true;cache[ry]=[a,b];
    }
    olds.add(mt.map);if(mt.emissiveMap)olds.add(mt.emissiveMap);
    mt.map=cache[ry][0];mt.emissiveMap=cache[ry][1];mt.needsUpdate=true;
  });
  olds.forEach(t=>t.dispose());
}
load('assets/facade.png',t=>{fd=t;tryFacade()});
load('assets/facade_lit.png',t=>{fl=t;tryFacade()});

const TR=['assets/songs/Malam_Pelabuhan.wav','assets/songs/Jalan_Raya.wav','assets/songs/Pagi_Kota.wav'];
let mi=0,music=null,amb=null,mOn=true,started=false;window.__bgm={mute:function(m){if(!music)return;if(m){music.pause()}else if(mOn){music.play().catch(function(){})}}};
function startMedia(){
  if(started)return;started=true;
  music=new Audio(TR[0]);music.volume=0.45;
  music.addEventListener('ended',()=>{mi=(mi+1)%TR.length;music.src=TR[mi];music.play().catch(()=>{})});
  amb=new Audio('assets/ambience.wav');amb.loop=true;amb.volume=0.25;
  if(mOn){music.play().catch(()=>{});amb.play().catch(()=>{})}
}
['touchstart','mousedown','keydown'].forEach(ev=>addEventListener(ev,startMedia,{passive:true}));
document.addEventListener('visibilitychange',()=>{
  if(!started)return;
  if(document.hidden){music.pause();amb.pause()}
  else if(mOn){music.play().catch(()=>{});amb.play().catch(()=>{})}
});

const mBtn=document.createElement('div');
mBtn.textContent='\uD83C\uDFB5';
mBtn.style.cssText='position:fixed;right:12px;top:258px;width:40px;height:40px;border-radius:50%;background:rgba(0,0,0,.45);box-shadow:inset 0 0 0 2px rgba(255,255,255,.8);color:#fff;font:bold 18px sans-serif;display:flex;align-items:center;justify-content:center;visibility:hidden';
document.body.appendChild(mBtn);
tap(mBtn,()=>{
  startMedia();mOn=!mOn;
  mBtn.style.opacity=mOn?'1':'0.4';
  if(mOn){music.play().catch(()=>{});amb.play().catch(()=>{})}
  else{music.pause();amb.pause()}
});

const t5=window.tick;
window.tick=function(dt){
  if(t5)t5(dt);
  const st=window.__st?window.__st():{state:'play'};
  mBtn.style.visibility=st.state==='play'?'visible':'hidden';
};
})();
