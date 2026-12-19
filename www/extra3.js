(function(){
const L=NB*SP+40;
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pad=n=>(n<10?'0':'')+n;
function tap(el,fn){
  el.addEventListener('touchstart',e=>{e.stopPropagation();e.preventDefault();fn()},{passive:false});
  el.addEventListener('click',fn);
}
const NAMES=['Pusat Kota','Pelabuhan','Perumahan','Kawasan Niaga'];
function district(i,j){
  if(j>=3)return 1;
  if(Math.abs(i)<=1&&Math.abs(j)<=1)return 0;
  if(Math.abs(i)>=3)return 2;
  return 3;
}

// ---------- distrik ----------
(function(){
  const map={};boxes.forEach(b=>{map[b.x+','+b.z]=b});
  const mat=(h,s,l)=>new THREE.MeshLambertMaterial({color:new THREE.Color().setHSL(h,s,l)});
  const MC=[mat(.58,.3,.55),mat(.55,.25,.62),mat(.62,.28,.5)];
  const MP=[0xc0652d,0x8a8a8a,0x3b6ea5,0x7a9d54].map(x=>new THREE.MeshLambertMaterial({color:x}));
  const MR=[mat(.07,.45,.7),mat(.12,.5,.72),mat(.03,.4,.68),mat(.1,.35,.75),mat(.95,.3,.75)];
  for(const m of S.children){
    if(!m.isMesh||m.scale.x!==26||m.scale.z!==26)continue;
    const i=Math.round(m.position.x/SP),j=Math.round(m.position.z/SP),d=district(i,j);
    let h=null;
    if(d===0){h=40+Math.random()*50;m.material=MC[(Math.random()*3)|0]}
    else if(d===1){h=7+Math.random()*5;m.material=MP[(Math.random()*4)|0]}
    else if(d===2){h=8+Math.random()*7;m.material=MR[(Math.random()*5)|0]}
    if(i===0&&j===0&&m.position.x>0&&m.position.z>0){h=130;m.material=new THREE.MeshLambertMaterial({color:0x66d0e0})}
    if(h!==null){
      m.scale.y=h;m.position.y=h/2;
      const b=map[m.position.x+','+m.position.z];if(b)b.h=h;
    }
  }
})();

// ---------- siang dan malam ----------
const hemi=S.children.find(o=>o.isHemisphereLight),dirL=S.children.find(o=>o.isDirectionalLight);
const skyD=new THREE.Color(0x87c4e8),skyN=new THREE.Color(0x0a1230),sky=new THREE.Color();
let hour=9,nk=1;
const hl=new THREE.PointLight(0xffe8a0,0,45);hl.position.set(0,2,5);car.add(hl);
function daynight(){
  const sa=Math.sin((hour-6)/24*2*Math.PI);
  nk=cl(0.35+sa*0.75,0.08,1);
  sky.copy(skyN).lerp(skyD,nk);if(window.__wx)sky.multiplyScalar(1-0.3*window.__wx);
  S.background.copy(sky);S.fog.color.copy(sky);
  if(hemi)hemi.intensity=(0.25+0.65*nk)*(1-0.3*(window.__wx||0));
  if(dirL)dirL.intensity=(0.1+0.5*nk)*(1-0.6*(window.__wx||0));
  hl.intensity=(1-nk)*1.6;
}

// ---------- UI ----------
const wd=document.createElement('div');
wd.style.cssText='position:fixed;left:50%;top:8px;transform:translateX(-50%);text-align:center;color:#fff;font:bold 15px sans-serif;text-shadow:0 1px 3px #000;pointer-events:none;visibility:hidden';
document.body.appendChild(wd);
const msg=document.createElement('div');
msg.style.cssText='position:fixed;left:0;right:0;top:38%;text-align:center;color:#ff5555;font:900 34px sans-serif;text-shadow:0 3px 8px #000;pointer-events:none;visibility:hidden';
document.body.appendChild(msg);
function mkB(txt,top){
  const b=document.createElement('div');b.textContent=txt;
  b.style.cssText='position:fixed;right:12px;top:'+top+'px;width:40px;height:40px;border-radius:50%;background:rgba(0,0,0,.45);box-shadow:inset 0 0 0 2px rgba(255,255,255,.8);color:#fff;font:bold 18px sans-serif;display:flex;align-items:center;justify-content:center;visibility:hidden';
  document.body.appendChild(b);return b;
}
const sndBtn=mkB('\uD83D\uDD0A',114),colBtn=mkB('\uD83C\uDFA8',162);
const CC=[0xd8322b,0x2b6fd8,0x2bb04a,0xf2c230,0xffffff,0x222222,0xa23bd8];let ci=0;
tap(colBtn,()=>{ci=(ci+1)%CC.length;car.children[0].material.color.setHex(CC[ci])});
let soundOn=true;
tap(sndBtn,()=>{soundOn=!soundOn;sndBtn.textContent=soundOn?'\uD83D\uDD0A':'\uD83D\uDD07'});

// ---------- suara ----------
let ac=null,osc,gain,osc2,gain2;
function startAudio(){
  if(ac)return;
  try{
    ac=new (window.AudioContext||window.webkitAudioContext)();
    osc=ac.createOscillator();osc.type='sawtooth';
    const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=500;
    gain=ac.createGain();gain.gain.value=0;
    osc.connect(f);f.connect(gain);gain.connect(ac.destination);osc.start();
    osc2=ac.createOscillator();osc2.type='triangle';
    gain2=ac.createGain();gain2.gain.value=0;
    osc2.connect(gain2);gain2.connect(ac.destination);osc2.start();
  }catch(e){ac=null}
}
['touchstart','mousedown','keydown'].forEach(ev=>addEventListener(ev,()=>{
  startAudio();if(ac&&ac.state==='suspended')ac.resume();
},{passive:true}));
let star=0;
function audioStep(st,play){
  if(!ac)return;
  const t=ac.currentTime;let g1=0,g2=0;
  if(play&&soundOn){
    const sp=Math.min(1,Math.abs(c.speed)/38);
    if(!st.onFoot){osc.frequency.setTargetAtTime(45+sp*110,t,0.05);g1=0.02+0.05*sp}
    if(star>0)g2=0.012;
  }
  gain.gain.setTargetAtTime(g1,t,0.08);gain2.gain.setTargetAtTime(g2,t,0.08);
  osc2.frequency.setValueAtTime(850+250*Math.sin(t*7),t);
}

// ---------- polisi ----------
const gB=new THREE.BoxGeometry(2,0.8,4.2),gC=new THREE.BoxGeometry(1.7,0.7,2),gS=new THREE.BoxGeometry(2.02,0.25,1.2),
gL=new THREE.BoxGeometry(0.6,0.22,0.45),gW=new THREE.CylinderGeometry(0.45,0.45,0.35,10);
const mWh=new THREE.MeshLambertMaterial({color:0xf2f2f2}),mCab=new THREE.MeshLambertMaterial({color:0x1a2230}),
mStr=new THREE.MeshLambertMaterial({color:0x1c3d99}),mTy=new THREE.MeshLambertMaterial({color:0x111111});
function mkPolice(){
  const g=new THREE.Group();
  const b=new THREE.Mesh(gB,mWh);b.position.y=0.8;g.add(b);
  const k=new THREE.Mesh(gC,mCab);k.position.set(0,1.45,-0.2);g.add(k);
  const s=new THREE.Mesh(gS,mStr);s.position.set(0,0.85,0);g.add(s);
  const rm=new THREE.MeshBasicMaterial({color:0xff2020}),bm=new THREE.MeshBasicMaterial({color:0x2060ff});
  const l1=new THREE.Mesh(gL,rm);l1.position.set(-0.4,1.9,-0.2);g.add(l1);
  const l2=new THREE.Mesh(gL,bm);l2.position.set(0.4,1.9,-0.2);g.add(l2);
  [[-1.05,1.4],[1.05,1.4],[-1.05,-1.4],[1.05,-1.4]].forEach(p=>{
    const w=new THREE.Mesh(gW,mTy);w.rotation.z=Math.PI/2;w.position.set(p[0],0.45,p[1]);g.add(w);
  });
  g.visible=false;S.add(g);
  return {g:g,rm:rm,bm:bm,x:0,z:0,h:0,sp:0,on:false,stuck:0,bust:0};
}
const pol=[];for(let n=0;n<6;n++)pol.push(mkPolice());
function rcOf(v){return cl(Math.round((v-40)/SP),-NB,NB-1)*SP+40}
function spawnPolice(p,px,pz){
  const d=70+Math.random()*50,sg=Math.random()<0.5?-1:1;
  if(Math.random()<0.5){p.x=rcOf(px);p.z=cl(pz+sg*d,-L+20,L-20)}
  else{p.z=rcOf(pz);p.x=cl(px+sg*d,-L+20,L-20)}
  p.h=Math.atan2(px-p.x,pz-p.z);p.sp=0;p.stuck=0;p.on=true;p.g.visible=true;
}
function polStep(p,dt,px,pz,maxSp){
  const dx=px-p.x,dz=pz-p.z,d=Math.hypot(dx,dz);
  let diff=Math.atan2(dx,dz)-p.h;
  while(diff>Math.PI)diff-=2*Math.PI;
  while(diff<-Math.PI)diff+=2*Math.PI;
  p.h+=cl(diff,-2.4*dt,2.4*dt);
  p.sp+=((d<5?0:maxSp)>p.sp?28:-40)*dt;
  p.sp=cl(p.sp,0,maxSp);
  p.x+=Math.sin(p.h)*p.sp*dt;p.z+=Math.cos(p.h)*p.sp*dt;
  let hit=false;
  for(const b of boxes){
    const ddx=p.x-b.x,ddz=p.z-b.z;
    if(Math.abs(ddx)>b.r+3||Math.abs(ddz)>b.r+3)continue;
    const qx=cl(ddx,-b.r,b.r),qz=cl(ddz,-b.r,b.r),ex=ddx-qx,ez=ddz-qz,d2=ex*ex+ez*ez;
    if(d2<4.84){
      const dd=Math.sqrt(d2);
      if(dd<1e-4)p.x+=Math.sign(ddx||1)*3;
      else{const pp=2.2-dd;p.x+=ex/dd*pp;p.z+=ez/dd*pp}
      hit=true;
    }
  }
  if(hit){p.sp*=0.6;p.stuck+=dt}
  else if(p.sp<2&&d>12)p.stuck+=dt;
  else p.stuck=Math.max(0,p.stuck-dt);
  p.x=cl(p.x,-L,L);p.z=cl(p.z,-L,L);
  p.g.position.set(p.x,0,p.z);p.g.rotation.y=p.h;
}
let heat=0,hitCd=0,msgT=0,fl=0,flip=false;
function doBust(){
  c.x=40;c.z=40;c.h=0;c.speed=0;c.y=0;c.vy=0;
  heat=0;star=0;
  pol.forEach(p=>{p.on=false;p.g.visible=false;p.bust=0;p.stuck=0});
  msg.textContent='TERTANGKAP!';msgT=2.5;
}

// ---------- loop ----------
const t2=window.tick;
window.tick=function(dt){
  if(t2)t2(dt);
  const st=window.__st?window.__st():{onFoot:false,state:'play',W:{x:0,z:0}};
  hour=(hour+dt*24/300)%24;
  daynight();
  const play=st.state==='play';
  const vis=play?'visible':'hidden';
  wd.style.visibility=vis;sndBtn.style.visibility=vis;colBtn.style.visibility=vis;
  if(!play){msg.style.visibility='hidden';audioStep(st,false);return}
  const px=st.onFoot?st.W.x:c.x,pz=st.onFoot?st.W.z:c.z;
  if(hitCd>0)hitCd-=dt;
  if(!st.onFoot&&hitCd<=0&&c.y<1.8&&Math.abs(c.speed)>8){
    for(const o of (window.__ai||[])){
      if(!o.g.visible)continue;
      if(Math.hypot(o.g.position.x-c.x,o.g.position.z-c.z)<4.6){heat=Math.min(100,heat+20);hitCd=1.5;break}
    }
  }
  star=heat>=95?5:heat>=75?4:heat>=55?3:heat>=35?2:heat>0?1:0;
  const want=star>0?Math.min(6,star+1):0;
  fl+=dt;if(fl>0.25){fl=0;flip=!flip}
  let md=1e9,busted=false;
  pol.forEach((p,n)=>{
    if(n<want){
      if(!p.on)spawnPolice(p,px,pz);
      polStep(p,dt,px,pz,26+star*3);
      p.rm.color.setHex(flip?0xff2020:0x300000);
      p.bm.color.setHex(flip?0x001030:0x2060ff);
      const d=Math.hypot(p.x-px,p.z-pz);
      md=Math.min(md,d);
      if(p.stuck>1.5)spawnPolice(p,px,pz);
      if(!st.onFoot&&d<3.8&&c.y<1.5){
        const nx=(c.x-p.x)/(d||1),nz=(c.z-p.z)/(d||1),ov=(3.8-d)*0.6;
        c.x+=nx*ov;c.z+=nz*ov;c.speed*=0.85;p.sp*=0.6;
        if(Math.abs(c.speed)<7)p.bust+=dt;else p.bust=Math.max(0,p.bust-dt*0.5);
        if(p.bust>2.2)busted=true;
      }else p.bust=Math.max(0,p.bust-dt);
    }else if(p.on){p.on=false;p.g.visible=false}
  });
  if(busted)doBust();
  else if(star>0){
    if(st.onFoot)heat-=10*dt;else if(md>60)heat-=5*dt;
    if(heat<0)heat=0;
  }
  if(msgT>0){msgT-=dt;msg.style.visibility='visible'}else msg.style.visibility='hidden';
  const dn=(window.__mapName&&window.__mapName(px,pz))||NAMES[district(Math.round(px/SP),Math.round(pz/SP))];
  wd.innerHTML='<span style="color:'+(star?'#ff4040':'#ccc')+'">'+'\u2605'.repeat(star)+'\u2606'.repeat(5-star)+'</span><br>'+pad(Math.floor(hour))+':'+pad(Math.floor((hour%1)*60))+' \u00b7 '+dn;
  audioStep(st,true);
};
})();
