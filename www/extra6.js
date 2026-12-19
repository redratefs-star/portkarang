(function(){
function el(t,css,txt){const e=document.createElement(t);if(css)e.style.cssText=css;if(txt!=null)e.textContent=txt;return e}
function tap(e,fn){
  e.addEventListener('touchstart',ev=>{ev.stopPropagation();ev.preventDefault();fn()},{passive:false});
  e.addEventListener('click',fn);
}
function base(){
  let b='http://127.0.0.1:8080';
  try{b=localStorage.getItem('pk_srv')||b}catch(e){}
  return b.replace(/\/+$/,'');
}
function fmt(s){if(!isFinite(s))return '0:00';const m=Math.floor(s/60),x=Math.floor(s%60);return m+':'+(x<10?'0':'')+x}

const FR=el('div','position:fixed;right:64px;top:3vh;height:94vh;width:47vh;max-width:300px;z-index:40;display:none;flex-direction:column;background:#0c0f14;border-radius:26px;box-shadow:0 0 0 4px #2a2f38,0 8px 30px rgba(0,0,0,.6);overflow:hidden;font-family:sans-serif;color:#fff');
['touchstart','touchmove','touchend','touchcancel'].forEach(ev=>FR.addEventListener(ev,e=>e.stopPropagation(),{passive:true}));
const hdr=el('div','display:flex;justify-content:space-between;padding:10px 18px 4px;font:bold 12px sans-serif');
const clk=el('span','',''),ttl=el('span','opacity:.7','Port Game');
hdr.appendChild(clk);hdr.appendChild(ttl);FR.appendChild(hdr);
const scr=el('div','flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch');FR.appendChild(scr);
const hb=el('div','height:44px;display:flex;align-items:center;justify-content:center;font-size:22px;background:#12161d','\u2302');
FR.appendChild(hb);
document.body.appendChild(FR);
function tickClock(){const d=new Date();clk.textContent=(d.getHours()<10?'0':'')+d.getHours()+':'+(d.getMinutes()<10?'0':'')+d.getMinutes()}
tickClock();setInterval(tickClock,15000);

let view='home',songs=[],idx=-1,stat='Belum terhubung';
const au=new Audio();au.preload='none';
let npT=null,pf=null,ptxt=null,ppB=null;
const BTN='margin-top:10px;padding:10px;text-align:center;border-radius:10px;background:#2b4cff;font:bold 14px sans-serif';

function go(v){view=v;ttl.textContent={home:'Port Game',music:'Musik',srv:'Server',info:'Info',misi:'Misi',garasi:'Garasi',balap:'Balap'}[v];draw()}
function draw(){
  if(view==='home')drawHome();else if(view==='music')drawMusic();
  else if(view==='srv')drawSrv();else if(view==='misi'&&window.__drawMisi)window.__drawMisi(scr);else if(view==='garasi'&&window.__drawGarasi)window.__drawGarasi(scr);else if(view==='balap'&&window.__drawBalap)window.__drawBalap(scr);else drawInfo();
}
hb.addEventListener('click',()=>go('home'));

function drawHome(){
  scr.innerHTML='';
  const g=el('div','display:grid;grid-template-columns:repeat(3,1fr);gap:14px;padding:18px 14px');
  [['\uD83C\uDFB5','Musik','music','#7a2bff'],['\uD83D\uDCCD','Misi','misi','#b8741a'],['\uD83D\uDE97','Garasi','garasi','#1a8f5a'],['\uD83C\uDFC1','Balap','balap','#c0392b'],['\u2139\uFE0F','Info','info','#555a66']].forEach(a=>{
    const it=el('div','text-align:center;font-size:11px');
    it.appendChild(el('div','width:54px;height:54px;margin:0 auto 4px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:26px;background:'+a[3],a[0]));
    it.appendChild(el('div','',a[1]));
    it.addEventListener('click',()=>{go(a[2]);if(a[2]==='music'&&!songs.length)loadSongs()});
    g.appendChild(it);
  });
  scr.appendChild(g);
}

async function loadSongs(){
  stat='Menghubungkan...';if(view==='music')drawMusic();
  try{
    const ac=new AbortController(),to=setTimeout(()=>ac.abort(),5000);
    const r=await fetch('assets/songs/list.json',{signal:ac.signal});
    clearTimeout(to);
    songs=await r.json();try{songs=songs.concat(await window.__imp.list())}catch(e2){}
    stat=songs.length+' lagu di HP';
  }catch(e){songs=[];try{songs=await window.__imp.list()}catch(e2){}stat=songs.length?songs.length+' lagu di HP':'Daftar lagu tidak ditemukan'}
  if(view==='music')drawMusic();
}

function play(i){
  if(i<0||i>=songs.length)return;
  idx=i;
  au.src=songs[i].url||('assets/songs/'+encodeURIComponent(songs[i].file));
  au.play().catch(()=>{stat='Gagal memutar';if(view==='music')drawMusic()});
  if(window.__bgm)window.__bgm.mute(true);
  if(view==='music')drawMusic();
}
function next(){if(songs.length)play((idx+1)%songs.length)}
function prev(){if(songs.length)play((idx-1+songs.length)%songs.length)}
function toggle(){
  if(idx<0){play(0);return}
  if(au.paused)au.play().catch(()=>{});else au.pause();
}
au.addEventListener('play',()=>{if(ppB)ppB.textContent='\u23F8';if(window.__bgm)window.__bgm.mute(true)});
au.addEventListener('pause',()=>{if(ppB)ppB.textContent='\u25B6';if(!au.ended&&window.__bgm)window.__bgm.mute(false)});
au.addEventListener('ended',next);
au.addEventListener('timeupdate',()=>{
  if(view!=='music'||!pf)return;
  pf.style.width=(au.duration?au.currentTime/au.duration*100:0)+'%';
  ptxt.textContent=fmt(au.currentTime)+' / '+fmt(au.duration);
});

function drawMusic(){
  scr.innerHTML='';
  scr.appendChild(el('div','padding:6px 14px;font-size:12px;opacity:.75',stat));
  const card=el('div','margin:6px 12px;padding:12px;border-radius:16px;background:linear-gradient(135deg,#2b4cff,#7a2bff)');
  npT=el('div','font:bold 15px sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis',idx>=0&&songs[idx]?songs[idx].title:'Pilih lagu');
  card.appendChild(npT);
  const bar=el('div','height:8px;border-radius:4px;background:rgba(255,255,255,.3);margin:10px 0 4px');
  pf=el('div','height:100%;width:'+(au.duration?au.currentTime/au.duration*100:0)+'%;border-radius:4px;background:#fff');
  bar.appendChild(pf);
  bar.addEventListener('click',e=>{const r=bar.getBoundingClientRect();if(au.duration)au.currentTime=au.duration*(e.clientX-r.left)/r.width});
  card.appendChild(bar);
  ptxt=el('div','font-size:11px;opacity:.85',fmt(au.currentTime)+' / '+fmt(au.duration));
  card.appendChild(ptxt);
  const row=el('div','display:flex;justify-content:center;gap:22px;margin-top:6px;font-size:26px');
  const b1=el('div','','\u23EE'),b3=el('div','','\u23ED');
  ppB=el('div','',au.paused?'\u25B6':'\u23F8');
  b1.addEventListener('click',prev);ppB.addEventListener('click',toggle);b3.addEventListener('click',next);
  row.appendChild(b1);row.appendChild(ppB);row.appendChild(b3);
  card.appendChild(row);scr.appendChild(card);
  const rf=el('div','margin:4px 12px;padding:8px;text-align:center;border-radius:10px;background:#1d2430;font-size:13px','Segarkan daftar');
  rf.addEventListener('click',loadSongs);scr.appendChild(rf);const im=el('div','margin:4px 12px;padding:8px;text-align:center;border-radius:10px;background:#2b4cff;font-size:13px','+ Impor lagu dari HP');im.addEventListener('click',function(){window.__imp.pick(function(){loadSongs()})});scr.appendChild(im);
  songs.forEach((s,i)=>{
    const r=el('div','margin:4px 12px;padding:10px;border-radius:10px;display:flex;justify-content:space-between;align-items:center;font-size:14px;background:'+(i===idx?'#2a3550':'#161b24'));
    r.appendChild(el('span','overflow:hidden;text-overflow:ellipsis;white-space:nowrap',s.title));
    r.appendChild(el('span','font-size:11px;opacity:.6;margin-left:8px',(s.size/1048576).toFixed(1)+' MB'));
    if(s.key!==undefined){const xx=el('span','margin-left:10px;padding:0 6px;opacity:.7','\u2715');xx.addEventListener('click',function(e){e.stopPropagation();window.__imp.del(s.key,function(){loadSongs()})});r.appendChild(xx)}r.addEventListener('click',()=>play(i));
    scr.appendChild(r);
  });
}

function drawSrv(){
  scr.innerHTML='';
  const w=el('div','padding:14px');
  w.appendChild(el('div','font:bold 15px sans-serif;margin-bottom:8px','Alamat server'));
  const inp=el('input','width:100%;box-sizing:border-box;padding:10px;border-radius:10px;border:0;background:#1d2430;color:#fff;font-size:14px');
  inp.value=base();inp.setAttribute('autocapitalize','off');inp.setAttribute('autocorrect','off');inp.setAttribute('spellcheck','false');
  w.appendChild(inp);
  const tst=el('div','margin-top:10px;font-size:12px;opacity:.8',stat);
  const b=el('div',BTN,'Simpan dan tes');
  b.addEventListener('click',()=>{
    try{localStorage.setItem('pk_srv',inp.value.trim())}catch(e){}
    tst.textContent='Menghubungkan...';
    loadSongs().then(()=>{tst.textContent=stat});
  });
  w.appendChild(b);w.appendChild(tst);
  w.appendChild(el('div','margin-top:14px;font-size:11px;opacity:.6;line-height:1.5','Jalankan server di Termux:\npython ~/portkarang/server/server.py'));
  scr.appendChild(w);
}

function drawInfo(){
  scr.innerHTML='';
  const w=el('div','padding:16px;line-height:1.6;font-size:14px');
  w.appendChild(el('div','font:bold 17px sans-serif;margin-bottom:6px','Port Game Phone'));
  w.appendChild(el('div','','Lagu dibaca langsung dari dalam app'));
  w.appendChild(el('div','',stat));
  scr.appendChild(w);
}

const pBtn=el('div','position:fixed;right:12px;top:306px;width:40px;height:40px;border-radius:50%;background:rgba(0,0,0,.45);box-shadow:inset 0 0 0 2px rgba(255,255,255,.8);color:#fff;font:bold 18px sans-serif;display:flex;align-items:center;justify-content:center;visibility:hidden','\uD83D\uDCF1');
document.body.appendChild(pBtn);
tap(pBtn,()=>{
  if(FR.style.display==='none'){FR.style.display='flex';go('home')}
  else FR.style.display='none';
});

const t6=window.tick;
window.tick=function(dt){
  if(t6)t6(dt);
  const st=window.__st?window.__st():{state:'play'};
  const play=st.state==='play';
  pBtn.style.visibility=play?'visible':'hidden';
  if(!play&&FR.style.display!=='none')FR.style.display='none';
};
go('home');
})();
