(function(){
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
function aLerp(a,b,k){let d=b-a;d=((d+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;return a+d*k}

// ---------- gerak karakter relatif ke kamera ----------
window.__walkVec=[0,1];
window.__walkMove=function(W,sx,sy,dt){
  const mag=Math.min(1,Math.hypot(sx,sy));
  if(mag<0.08)return 0;
  const cy=(window.__camYaw!==undefined)?window.__camYaw:W.h;
  const fx=Math.sin(cy),fz=Math.cos(cy),rx=-Math.cos(cy),rz=Math.sin(cy);
  const mx=fx*sy+rx*sx,mz=fz*sy+rz*sx,l=Math.hypot(mx,mz)||1;
  window.__walkVec=[mx/l,mz/l];
  W.h=aLerp(W.h,Math.atan2(mx,mz),Math.min(1,dt*14));
  return mag;
};

// ---------- putar layar dengan geser jari ----------
let camId=null,lx=0,ly=0,idle=0,vOff=0,vPitch=0,wasFoot=false;
function blocked(t){
  if(t.clientX<innerWidth*0.3)return true;
  const jb=document.getElementById('jump');
  if(jb&&jb.style.display!=='none'){
    const r=jb.getBoundingClientRect();
    if(t.clientX>r.left-20&&t.clientX<r.right+20&&t.clientY>r.top-20&&t.clientY<r.bottom+20)return true;
  }
  return false;
}
document.addEventListener('touchstart',e=>{
  if(camId!==null)return;
  const st=window.__st?window.__st():null;
  if(!st||st.state!=='play')return;
  for(const t of e.changedTouches){
    if(blocked(t))continue;
    camId=t.identifier;lx=t.clientX;ly=t.clientY;idle=0;break;
  }
},{passive:true});
document.addEventListener('touchmove',e=>{
  if(camId===null)return;
  const st=window.__st?window.__st():null;
  if(!st||st.state!=='play'){camId=null;return}
  for(const t of e.changedTouches){
    if(t.identifier!==camId)continue;
    const dx=t.clientX-lx,dy=t.clientY-ly;lx=t.clientX;ly=t.clientY;
    if(st.onFoot){
      if(window.__camYaw!==undefined)window.__camYaw-=dx*0.007;
      window.__camPitch=cl((window.__camPitch||0)+dy*0.03,-1.6,5);
    }else{
      vOff-=dx*0.007;vPitch=cl(vPitch+dy*0.03,-1.6,5);
    }
  }
},{passive:true});
function endCam(e){
  if(camId===null)return;
  for(const t of e.changedTouches)if(t.identifier===camId){camId=null;idle=0}
}
document.addEventListener('touchend',endCam,{passive:true});
document.addEventListener('touchcancel',endCam,{passive:true});

// ---------- loop ----------
const t11=window.tick;
window.tick=function(dt){
  if(t11)t11(dt);
  const st=window.__st?window.__st():null;
  if(!st)return;
  const play=st.state==='play';
  if(!play){camId=null;return}
  if(st.onFoot&&!wasFoot){window.__camYaw=st.W.h;window.__camPitch=0}
  if(!st.onFoot&&wasFoot){window.__camYaw=undefined;window.__camPitch=0;vOff=0;vPitch=0}
  wasFoot=st.onFoot;
  if(st.onFoot&&window.__camYaw===undefined)window.__camYaw=st.W.h;
  if(!st.onFoot&&!window.__inside){
    if(camId===null){
      idle+=dt;
      if(idle>2){const f=Math.max(0,1-dt*3);vOff*=f;vPitch*=f}
    }
    if(Math.abs(vOff)<0.004&&camId===null)vOff=0;
    if(Math.abs(vPitch)<0.02&&camId===null)vPitch=0;
    if(vOff!==0||vPitch!==0){
      const yaw=c.h+vOff,fx=Math.sin(yaw),fz=Math.cos(yaw);
      cam.position.set(c.x-fx*11,5.5+vPitch+c.y*0.5,c.z-fz*11);
      cam.lookAt(c.x+fx*8,1.5+c.y*0.5,c.z+fz*8);
    }
  }
};
})();
