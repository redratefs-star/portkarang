(function(){
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
function el(t,css,txt){const e=document.createElement(t);if(css)e.style.cssText=css;if(txt!=null)e.textContent=txt;return e}
function ls(k,d){try{return localStorage.getItem(k)||d}catch(e){return d}}
function lss(k,v){try{localStorage.setItem(k,v)}catch(e){}}
const r2=v=>Math.round(v*100)/100;
function aLerp(a,b,k){let d=b-a;d=((d+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;return a+d*k}

// ---------- avatar pemain lain ----------
function tagTex(name){
  const c2=document.createElement('canvas');c2.width=256;c2.height=64;
  const g=c2.getContext('2d');
  g.fillStyle='rgba(0,0,0,.55)';g.fillRect(0,8,256,48);
  g.fillStyle='#fff';g.font='bold 30px sans-serif';g.textAlign='center';g.textBaseline='middle';
  g.fillText(name,128,33);
  return new THREE.CanvasTexture(c2);
}
function makeTag(name){
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tagTex(name),transparent:true}));
  s.scale.set(4,1,1);s.visible=false;return s;
}
function mkRemote(p){
  const o={id:p.id,t:null,init:false,cx:0,cz:0,cy:0,ch:0,wx:0,wz:0,wy:0,wh:0,ph:0,lwx:0,lwz:0};
  const cg=car.clone(true);
  const lights=[];cg.traverse(n=>{if(n.isLight)lights.push(n)});
  lights.forEach(n=>n.parent.remove(n));
  const body=cg.children[0];
  body.material=body.material.clone();
  cg.rotation.order='YXZ';
  S.add(cg);o.car=cg;o.body=body;
  const pg=new THREE.Group();
  const sk=new THREE.MeshLambertMaterial({color:0xe0ac82}),sh=new THREE.MeshLambertMaterial({color:0x2b6fd8}),pn=new THREE.MeshLambertMaterial({color:0x2a3342});
  o.shirt=sh;
  const bd=new THREE.Mesh(new THREE.BoxGeometry(.5,.7,.3),sh);bd.position.y=1.25;pg.add(bd);
  const hd=new THREE.Mesh(new THREE.SphereGeometry(.14,8,6),sk);hd.position.y=1.75;pg.add(hd);
  o.legs=[-1,1].map(s=>{
    const lg=new THREE.Group();lg.position.set(s*.12,.9,0);
    const m=new THREE.Mesh(new THREE.BoxGeometry(.18,.85,.2),pn);m.position.y=-.42;lg.add(m);pg.add(lg);return lg;
  });
  pg.visible=false;S.add(pg);o.pg=pg;
  o.tag=makeTag(p.name);o.tagName=p.name;S.add(o.tag);
  return o;
}
function setTag(o,name){
  S.remove(o.tag);
  if(o.tag.material.map)o.tag.material.map.dispose();
  o.tag.material.dispose();
  o.tag=makeTag(name);o.tagName=name;S.add(o.tag);
}
function killRemote(o){
  S.remove(o.car);S.remove(o.pg);S.remove(o.tag);
  if(o.tag.material.map)o.tag.material.map.dispose();
  o.tag.material.dispose();
}
function updRemote(o,dt){
  const t=o.t;if(!t)return;
  const k=o.init?Math.min(1,dt*10):1;
  o.cx+=(t.x-o.cx)*k;o.cz+=(t.z-o.cz)*k;o.cy+=(t.y-o.cy)*k;o.ch=aLerp(o.ch,t.h,k);
  o.wx+=(t.wx-o.wx)*k;o.wz+=(t.wz-o.wz)*k;o.wy+=(t.wy-o.wy)*k;o.wh=aLerp(o.wh,t.wh,k);
  o.init=true;
  o.car.position.set(o.cx,o.cy,o.cz);o.car.rotation.y=o.ch;
  const foot=t.f&&!t.i;
  o.pg.visible=!!foot;
  const col=t.c|0;
  o.body.material.color.setHex(col);o.shirt.color.setHex(col);
  if(foot){
    o.pg.position.set(o.wx,o.wy,o.wz);o.pg.rotation.y=o.wh;
    const v=Math.min(9,Math.hypot(o.wx-o.lwx,o.wz-o.lwz)/Math.max(dt,0.001));
    o.ph+=v*dt*1.7;const a=Math.min(1,v/4)*0.75;
    o.legs[0].rotation.x=Math.sin(o.ph)*a;o.legs[1].rotation.x=-Math.sin(o.ph)*a;
    o.tag.position.set(o.wx,o.wy+2.4,o.wz);
  }else{
    o.tag.position.set(o.cx,o.cy+3.4,o.cz);
  }
  o.lwx=o.wx;o.lwz=o.wz;
}

// ---------- koneksi ----------
let ws=null,myId=0,online=0,names=[],remote={},connTimer=0;window.__mpSend=function(o){if(ws&&ws.readyState===1)ws.send(JSON.stringify(o))};window.__mpOn=function(){return !!(ws&&ws.readyState===1)};
let statusEl=null,listEl=null;
function setStatus(s){if(statusEl)statusEl.textContent=s}
function refreshList(){if(listEl)listEl.textContent=names.length?'Pemain: '+names.join(', '):''}
function cleanup(){
  for(const id in remote)killRemote(remote[id]);
  remote={};online=0;names=[];myId=0;refreshList();
}
function disconnect(){
  clearTimeout(connTimer);
  if(ws){try{ws.onclose=null;ws.close()}catch(e){}ws=null}
  cleanup();setStatus('Belum terhubung');
}
function connect(url,name){
  disconnect();
  try{ws=new WebSocket(url)}catch(e){setStatus('Alamat tidak valid');ws=null;return}
  setStatus('Menghubungkan...');
  const me=ws;
  connTimer=setTimeout(()=>{
    if(me.readyState!==1){try{me.onclose=null;me.close()}catch(e){}if(ws===me)ws=null;setStatus('Gagal terhubung. Cek alamat dan pastikan server jalan.')}
  },6000);
  me.onopen=()=>{clearTimeout(connTimer);me.send(JSON.stringify({t:'j',n:name}));setStatus('Terhubung')};
  me.onmessage=e=>{
    let d;try{d=JSON.parse(e.data)}catch(x){return}
    if(d.t==='hi'){myId=d.id}else if(d.t==='c'){if(window.__chatIn)window.__chatIn(d.n,d.m)}
    else if(d.t==='w'){
      online=d.p.length;
      const seen={};
      d.p.forEach(p=>{
        if(p.id===myId)return;
        seen[p.id]=1;
        let o=remote[p.id];
        if(!o)o=remote[p.id]=mkRemote(p);
        if(o.tagName!==p.name)setTag(o,p.name);
        o.t=p;
      });
      for(const id in remote)if(!seen[id]){killRemote(remote[id]);delete remote[id]}
      names=d.p.map(p=>p.name+(p.id===myId?' (kamu)':''));
      setStatus('Terhubung \u00b7 '+online+' pemain');refreshList();
    }
  };
  me.onclose=()=>{if(ws===me){ws=null;cleanup();setStatus('Terputus dari server')}};
  me.onerror=()=>{if(ws===me&&me.readyState!==1)setStatus('Gagal terhubung. Cek alamat dan pastikan server jalan.')};
}

// ---------- panel menu multiplayer ----------
const pn=el('div','position:fixed;left:0;top:0;right:0;bottom:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.7);font-family:sans-serif;color:#fff');
['touchstart','touchmove','touchend','touchcancel'].forEach(ev=>pn.addEventListener(ev,e=>e.stopPropagation(),{passive:true}));
const bx=el('div','width:min(92vw,420px);max-height:92vh;overflow-y:auto;background:#12161d;border-radius:18px;padding:16px;box-shadow:0 0 0 2px #2a3040');
const INP='width:100%;box-sizing:border-box;padding:10px;border-radius:10px;border:0;background:#1d2430;color:#fff;font-size:15px;margin:4px 0 10px';
const BT='flex:1;text-align:center;padding:10px;border-radius:10px;font:bold 14px sans-serif;';
bx.appendChild(el('div','font:900 22px sans-serif;margin-bottom:10px','MULTIPLAYER'));
bx.appendChild(el('div','font-size:12px;opacity:.7','Nama pemain'));
const nameI=el('input',INP);nameI.value=ls('pk_mp_name','Pemain'+(100+Math.floor(Math.random()*900)));nameI.maxLength=16;
bx.appendChild(nameI);
bx.appendChild(el('div','font-size:12px;opacity:.7','Alamat server'));
const urlI=el('input',INP);urlI.value=ls('pk_mp_url','ws://127.0.0.1:8081');
[nameI,urlI].forEach(i=>{i.setAttribute('autocapitalize','off');i.setAttribute('autocorrect','off');i.setAttribute('spellcheck','false')});
bx.appendChild(urlI);
statusEl=el('div','font:bold 14px sans-serif;margin:4px 0','Belum terhubung');bx.appendChild(statusEl);
listEl=el('div','font-size:12px;opacity:.75;margin-bottom:8px;line-height:1.5','');bx.appendChild(listEl);
const row=el('div','display:flex;gap:8px;margin-top:6px');
const bJ=el('div',BT+'background:#2b4cff','Gabung');
const bD=el('div',BT+'background:#8a2b2b','Putuskan');
bJ.addEventListener('click',()=>{
  const nm=nameI.value.trim()||'Pemain',u=urlI.value.trim();
  lss('pk_mp_name',nm);lss('pk_mp_url',u);connect(u,nm);
});
bD.addEventListener('click',disconnect);
row.appendChild(bJ);row.appendChild(bD);bx.appendChild(row);
const bC=el('div',BT+'background:#2a3040;margin-top:8px','Tutup');
bC.addEventListener('click',()=>{pn.style.display='none'});
bx.appendChild(bC);
bx.appendChild(el('div','margin-top:12px;font-size:11px;opacity:.65;line-height:1.6','Host: jalankan server di Termux, lalu gabung ke ws://127.0.0.1:8081.\nTeman: isi ws://IP-HOST:8081 (satu WiFi atau hotspot host). Alamat IP ada di log server.'));
bx.lastChild.style.whiteSpace='pre-line';
pn.appendChild(bx);document.body.appendChild(pn);

function addMenuBtn(){
  const ov=Array.from(document.body.children).find(e=>e.style&&e.style.zIndex==='50'&&e.style.position==='fixed');
  const b=el('div','min-width:200px;text-align:center;padding:12px 20px;margin:6px;border-radius:12px;background:rgba(255,255,255,.2);box-shadow:inset 0 0 0 2px rgba(255,255,255,.7);font:bold 18px sans-serif;color:#fff','MULTIPLAYER');
  b.addEventListener('click',()=>{pn.style.display='flex'});
  if(ov&&ov.children.length>=4)ov.insertBefore(b,ov.children[3]);
  else if(ov)ov.appendChild(b);
  else{b.style.cssText+=';position:fixed;left:12px;bottom:12px;z-index:55';document.body.appendChild(b)}
}
addMenuBtn();

// ---------- HUD dan loop ----------
const hud=el('div','position:fixed;left:50%;bottom:8px;transform:translateX(-50%);color:#fff;font:bold 13px sans-serif;text-shadow:0 1px 3px #000;pointer-events:none;visibility:hidden');
document.body.appendChild(hud);
const t8=window.tick;let sendT=0;
window.tick=function(dt){
  if(t8)t8(dt);
  const st=window.__st?window.__st():null;
  for(const id in remote)updRemote(remote[id],dt);
  const on=ws&&ws.readyState===1;
  hud.style.visibility=(on&&st&&st.state==='play')?'visible':'hidden';
  if(!on)return;
  hud.textContent='Online: '+online;
  sendT+=dt;
  if(sendT>0.1){
    sendT=0;
    const W=st?st.W:{x:0,z:0,h:0,y:0};
    ws.send(JSON.stringify({t:'s',x:r2(c.x),z:r2(c.z),h:r2(c.h),y:r2(c.y),v:r2(c.speed),
      f:st&&st.onFoot?1:0,i:window.__inside?1:0,wx:r2(W.x),wz:r2(W.z),wh:r2(W.h),wy:r2(W.y),
      c:car.children[0].material.color.getHex()}));
  }
};
})();
