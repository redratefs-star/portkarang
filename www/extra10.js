(function(){
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
function el(t,css,txt){const e=document.createElement(t);if(css)e.style.cssText=css;if(txt!=null)e.textContent=txt;return e}
function ls(k,d){try{return localStorage.getItem(k)||d}catch(e){return d}}
function lss(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function tap(e,fn){
  e.addEventListener('touchstart',ev=>{ev.stopPropagation();ev.preventDefault();fn()},{passive:false});
  e.addEventListener('click',fn);
}
const rr=(a,b)=>a+Math.random()*(b-a);
function fmt(t){const m=Math.floor(t/60),s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(1)}
const tst=el('div','position:fixed;left:0;right:0;top:34%;text-align:center;color:#ffd24a;font:900 24px sans-serif;text-shadow:0 3px 8px #000;pointer-events:none;visibility:hidden');
document.body.appendChild(tst);
let tT=0;
function toast(t){tst.textContent=t;tst.style.visibility='visible';tT=3}

// ============ UANG TERSIMPAN ============
(function(){
  const m0=parseInt(ls('pk_money','0'),10);
  if(m0>0&&window.__setMoney)window.__setMoney(m0);
})();

// ============ GARASI ============
const VEH=[
  {id:'mini',n:'Karang Mini',p:0,max:38,acc:26,turn:1.8,col:0xd8322b,sc:[1,1,1],sp:0,rk:0},
  {id:'camar',n:'Camar Jeep',p:2500,max:42,acc:30,turn:1.8,col:0x2bb04a,sc:[1.08,1.18,1.0],sp:0,rk:1},
  {id:'ombak',n:'Ombak Sport',p:3000,max:52,acc:36,turn:1.9,col:0x2b6fd8,sc:[1.02,0.88,1.1],sp:1,rk:0},
  {id:'badak',n:'Badak Truk',p:4500,max:34,acc:22,turn:1.5,col:0xf2c230,sc:[1.2,1.3,1.2],sp:0,rk:1},
  {id:'elang',n:'Elang Super',p:9000,max:64,acc:44,turn:2.0,col:0x222222,sc:[1.04,0.82,1.15],sp:1,rk:0}
];
let own=['mini'],curId='mini';
try{const o=JSON.parse(ls('pk_veh','{}'));if(o.o&&o.o.length)own=o.o;if(o.c)curId=o.c}catch(e){}
function saveVeh(){lss('pk_veh',JSON.stringify({o:own,c:curId}))}
const spoiler=new THREE.Mesh(new THREE.BoxGeometry(1.8,0.12,0.5),new THREE.MeshLambertMaterial({color:0x222222}));
spoiler.position.set(0,1.45,-2.0);spoiler.visible=false;car.add(spoiler);
const rack=new THREE.Mesh(new THREE.BoxGeometry(1.5,0.1,1.4),new THREE.MeshLambertMaterial({color:0x333333}));
rack.position.set(0,1.85,-0.2);rack.visible=false;car.add(rack);
function applyVeh(id){
  const v=VEH.find(x=>x.id===id)||VEH[0];
  car.scale.set(v.sc[0],v.sc[1],v.sc[2]);
  spoiler.visible=!!v.sp;rack.visible=!!v.rk;
  car.children[0].material.color.setHex(v.col);
  if(window.__setVeh)window.__setVeh(v.max,v.acc);
  window.__turn=v.turn;
}
applyVeh(curId);
window.__drawGarasi=function(scr){
  scr.innerHTML='';
  const w=el('div','padding:12px;font-size:13px;line-height:1.5');
  w.appendChild(el('div','font:bold 15px sans-serif','Garasi \u00b7 Uang $'+(window.__getMoney?window.__getMoney():0)));
  VEH.forEach(v=>{
    const has=own.indexOf(v.id)>=0,cur=curId===v.id;
    const card=el('div','background:#161b24;border-radius:10px;padding:10px;margin:8px 0');
    card.appendChild(el('div','font:bold 14px sans-serif',v.n));
    card.appendChild(el('div','font-size:12px;opacity:.75','Kecepatan '+Math.round(v.max*3.6)+' km/j \u00b7 Akselerasi '+v.acc+' \u00b7 Belok '+v.turn));
    const lab=cur?'Dipakai':has?'Pakai':'Beli $'+v.p;
    const b=el('div','margin-top:6px;padding:8px;text-align:center;border-radius:8px;font:bold 13px sans-serif;background:'+(cur?'#2a3040':has?'#1a8f5a':'#2b4cff'),lab);
    b.addEventListener('click',()=>{
      if(cur)return;
      if(has){curId=v.id;applyVeh(v.id);saveVeh();toast(v.n+' dipakai')}
      else if(window.__spend&&window.__spend(v.p)){
        own.push(v.id);curId=v.id;applyVeh(v.id);saveVeh();
        lss('pk_money',String(window.__getMoney()));toast('Dibeli: '+v.n);
      }else toast('Uang tidak cukup');
      window.__drawGarasi(scr);
    });
    card.appendChild(b);w.appendChild(card);
  });
  scr.appendChild(w);
};

// ============ BALAPAN ============
const TRACKS=[
  {n:'Keliling Kota',par:110,start:[40,40,0],pts:[[40,-200],[200,-200],[280,-40],[280,200],[120,280],[-120,280],[-200,120],[-200,-120],[-40,-200],[40,40]]},
  {n:'Sprint Hutan Zamrud',par:65,start:[300,40,Math.PI/2],pts:[[700,40],[1000,40],[700,40],[300,40]]},
  {n:'Sprint Gurun Karang',par:65,start:[40,300,0],pts:[[40,700],[40,1000],[40,700],[40,300]]},
  {n:'Sprint Pegunungan Salju',par:65,start:[-300,40,-Math.PI/2],pts:[[-700,40],[-1000,40],[-700,40],[-300,40]]}
];
let best={};try{best=JSON.parse(ls('pk_best','{}'))}catch(e){best={}}
const race={on:false,t:0,i:0,k:0};
const rmk=new THREE.Mesh(new THREE.CylinderGeometry(5,5,30,16,1,true),new THREE.MeshBasicMaterial({color:0x44ff88,transparent:true,opacity:0.4,side:THREE.DoubleSide,fog:false}));
rmk.visible=false;S.add(rmk);
function startRace(k){
  const st=window.__st?window.__st():null;
  if(!st||st.onFoot||window.__inside){toast('Naik mobil dulu');return}
  const T=TRACKS[k];
  c.x=T.start[0];c.z=T.start[1];c.h=T.start[2];c.speed=0;
  race.on=true;race.t=0;race.i=0;race.k=k;
  const p=T.pts[0];rmk.position.set(p[0],15,p[1]);rmk.visible=true;
  toast('Balapan dimulai!');
}
function finishRace(){
  const T=TRACKS[race.k],t=race.t;
  race.on=false;rmk.visible=false;
  const rw=500+Math.max(0,Math.round((T.par-t)*8));
  if(window.__addMoney)window.__addMoney(rw);
  let nb='';
  if(!best[T.n]||t<best[T.n]){best[T.n]=Math.round(t*10)/10;lss('pk_best',JSON.stringify(best));nb=' REKOR BARU!'}
  toast('SELESAI '+fmt(t)+' +$'+rw+nb);
}
window.__drawBalap=function(scr){
  scr.innerHTML='';
  const w=el('div','padding:12px;font-size:13px;line-height:1.5');
  w.appendChild(el('div','font:bold 15px sans-serif','Balapan Waktu'));
  w.appendChild(el('div','opacity:.7;font-size:12px;margin-bottom:8px','Lewati semua tiang hijau secepat mungkin. Hadiah $500, ditambah bonus kalau lebih cepat dari waktu target.'));
  TRACKS.forEach((T,k)=>{
    const card=el('div','background:#161b24;border-radius:10px;padding:10px;margin:6px 0');
    card.appendChild(el('div','font:bold 14px sans-serif',T.n));
    card.appendChild(el('div','font-size:12px;opacity:.75','Target '+fmt(T.par)+(best[T.n]?' \u00b7 Rekor '+fmt(best[T.n]):'')));
    const act=race.on&&race.k===k;
    const b=el('div','margin-top:6px;padding:8px;text-align:center;border-radius:8px;background:'+(act?'#8a2b2b':'#2b4cff')+';font:bold 13px sans-serif',act?'Batalkan':'Mulai');
    b.addEventListener('click',()=>{
      if(act){race.on=false;rmk.visible=false;toast('Balapan dibatalkan')}else startRace(k);
      window.__drawBalap(scr);
    });
    card.appendChild(b);w.appendChild(card);
  });
  scr.appendChild(w);
};

// ============ HUJAN ============
const NR=1400,rX=new Float32Array(NR),rY=new Float32Array(NR),rZ=new Float32Array(NR);
for(let i=0;i<NR;i++){rX[i]=rr(-40,40);rY[i]=rr(0,45);rZ[i]=rr(-40,40)}
const rg=new THREE.BufferGeometry();
rg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(NR*6),3));
const rain=new THREE.LineSegments(rg,new THREE.LineBasicMaterial({color:0xaec6e0,transparent:true,opacity:0,fog:false,depthWrite:false}));
rain.frustumCulled=false;rain.visible=false;S.add(rain);
let wx=0,wTarget=0,wTimer=rr(40,90),fog0=0,modded=false;

// ============ CHAT ============
const logEl=el('div','position:fixed;left:12px;bottom:190px;max-width:55vw;color:#fff;font:13px sans-serif;text-shadow:0 1px 3px #000;pointer-events:none;line-height:1.4;visibility:hidden');
document.body.appendChild(logEl);
const chat=[];
function renderChat(){
  logEl.innerHTML='';
  chat.forEach(m=>{const r=document.createElement('div');r.textContent=m.n+': '+m.m;logEl.appendChild(r)});
}
window.__chatIn=function(n,m){chat.push({n:n,m:m,t:10});if(chat.length>6)chat.shift();renderChat()};
const bar=el('div','position:fixed;left:50%;bottom:8px;transform:translateX(-50%);width:min(82vw,440px);z-index:45;display:none;gap:6px');
['touchstart','touchmove','touchend','touchcancel'].forEach(ev=>bar.addEventListener(ev,e=>e.stopPropagation(),{passive:true}));
const ci=el('input','flex:1;padding:10px;border-radius:10px;border:0;background:#1d2430;color:#fff;font-size:15px');
ci.maxLength=120;ci.placeholder='Ketik pesan...';
const cs=el('div','padding:10px 14px;border-radius:10px;background:#2b4cff;color:#fff;font:bold 14px sans-serif','Kirim');
function sendChat(){
  const t=ci.value.trim();
  if(t&&window.__mpSend)window.__mpSend({t:'m',m:t});
  ci.value='';bar.style.display='none';
}
cs.addEventListener('click',sendChat);
ci.addEventListener('keydown',e=>{if(e.key==='Enter')sendChat()});
bar.appendChild(ci);bar.appendChild(cs);document.body.appendChild(bar);
const cb=el('div','position:fixed;right:12px;top:354px;width:40px;height:40px;border-radius:50%;background:rgba(0,0,0,.45);box-shadow:inset 0 0 0 2px rgba(255,255,255,.8);color:#fff;font:bold 18px sans-serif;display:flex;align-items:center;justify-content:center;visibility:hidden','\uD83D\uDCAC');
document.body.appendChild(cb);
tap(cb,()=>{
  bar.style.display=bar.style.display==='none'?'flex':'none';
  if(bar.style.display==='flex')ci.focus();
});

// ============ LOOP ============
const hud2=el('div','position:fixed;left:50%;top:66px;transform:translateX(-50%);color:#fff;font:bold 13px sans-serif;text-shadow:0 1px 3px #000;pointer-events:none;visibility:hidden;text-align:center');
document.body.appendChild(hud2);
const t10=window.tick;let mt=0;
window.tick=function(dt){
  if(t10)t10(dt);
  if(tT>0){tT-=dt;if(tT<=0)tst.style.visibility='hidden'}
  // cuaca
  wTimer-=dt;
  if(wTimer<=0){wTarget=(wTarget===0&&Math.random()<0.5)?1:0;wTimer=rr(60,150)}
  wx+=(wTarget-wx)*Math.min(1,dt*0.25);
  window.__wx=wx;
  if(wx>=0.02){
    if(!modded){fog0=S.fog.far;modded=true}
    S.fog.far=fog0*(1-0.45*wx);S.fog.near=S.fog.far*0.2;
  }else if(modded){S.fog.far=fog0;S.fog.near=fog0*0.2;modded=false}
  if(wx>0.05&&!window.__inside){
    rain.visible=true;rain.material.opacity=0.55*wx;
    rain.position.set(cam.position.x,cam.position.y-12,cam.position.z);
    const a=rg.attributes.position.array;
    for(let i=0;i<NR;i++){
      let y=rY[i]-38*dt;if(y<0)y+=45;rY[i]=y;
      const o=i*6;
      a[o]=rX[i];a[o+1]=y;a[o+2]=rZ[i];a[o+3]=rX[i]+0.15;a[o+4]=y+1.2;a[o+5]=rZ[i];
    }
    rg.attributes.position.needsUpdate=true;
  }else rain.visible=false;
  // simpan uang
  mt+=dt;
  if(mt>3){mt=0;if(window.__getMoney)lss('pk_money',String(window.__getMoney()))}
  const st=window.__st?window.__st():null;
  if(!st)return;
  const play=st.state==='play';
  // balapan
  if(race.on){
    if(st.onFoot||window.__inside){race.on=false;rmk.visible=false;toast('Balapan dibatalkan')}
    else if(play){
      race.t+=dt;
      const T=TRACKS[race.k],p=T.pts[race.i];
      if(Math.hypot(c.x-p[0],c.z-p[1])<11){
        race.i++;
        if(race.i>=T.pts.length)finishRace();
        else{const q=T.pts[race.i];rmk.position.set(q[0],15,q[1])}
      }
    }
  }
  let line='';
  if(race.on)line='Balapan '+TRACKS[race.k].n+' \u00b7 '+race.i+'/'+TRACKS[race.k].pts.length+' \u00b7 '+fmt(race.t);
  if(wx>0.4)line+=(line?'   ':'')+'Hujan';
  hud2.textContent=line;
  hud2.style.visibility=(play&&line)?'visible':'hidden';
  // chat
  const mp=!!(window.__mpOn&&window.__mpOn());
  cb.style.visibility=(play&&mp)?'visible':'hidden';
  if(!(play&&mp))bar.style.display='none';
  const n0=chat.length;
  chat.forEach(m=>{m.t-=dt});
  while(chat.length&&chat[0].t<=0)chat.shift();
  if(chat.length!==n0)renderChat();
  logEl.style.visibility=(play&&mp&&chat.length)?'visible':'hidden';
};
})();
