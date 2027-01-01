/* ===== 3D: papan bertema, kartu, HP bar animasi, koin damage, VFX ===== */
const $=id=>document.getElementById(id);
const cvs=$('cv'),scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,1,1.5,90),ren=new THREE.WebGLRenderer({canvas:cvs,antialias:true});
ren.setClearColor(0x2a6fb0);
const ctex=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t};
const rr=(x,a,b,w,h,r)=>{x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()};
const FONT='ui-rounded,system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif';
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const TL=new THREE.TextureLoader(),TX={};
const cardTex=c=>{if(!TX[c.img]){const k=c.img,ok=()=>{for(const o of OV.values())if(o.img===k)drawHp(o)},t=TL.load(IMG[k],ok,undefined,()=>ulang(4));t.anisotropy=4;TX[k]=t;
  const ulang=n=>n&&setTimeout(()=>TL.load(IMG[k],x=>{t.image=x.image;t.needsUpdate=true;ok()},undefined,()=>ulang(n-1)),1500*(5-n))}return TX[c.img]};   // sinyal lemah: tekstur gagal dimuat dicoba ulang (jeda makin panjang)   // panel HP mengambil warna dari gambar ini
/* belakang kartu: gambar jadi dari tools/belakang-kartu.mjs (bola PBR, tulisan PocketMon melengkung) */
const BACKU=IMG.bk='assets/icons/belakang.webp',BACKT=cardTex({img:'bk'});
const GEO=new THREE.PlaneGeometry(1,1.4);
/* ---------- tata letak: HP (portrait, ala Pocket) & desktop (landscape) dipisah ---------- */
let BENCHN={1:5,'-1':5};   // slot Cadangan per sisi (m=1 kamu, m=-1 Bot)
/* HP: kamera TCG Pocket: 69° di semua HP, bidang pandang ±38° (layar pendek) sampai ±45° (layar tinggi). Layar pendek: papan mengecil sedikit sampai ruang pesan di atas Cadangan Bot cukup (fit) */
const L_PORT={k:0,get q(){return 1.155+.042*L_PORT.k},ta:.58,sc:.28,   // ta: garis tengah ke tepi Pokémon Bertarung, sc: Bertarung ke Cadangan (angka HP Cadangan menonjol ±.2); dirapatkan (dulu .745 dan .46) supaya Kartu Pegangan naik menjauhi garis Home iPhone dan lebih besar (user, 2026-12-31). q: Cadangan Bot digambar lebih besar karena lebih jauh dari kamera, sehingga di layar selebar Cadanganmu; angkanya hasil ukur di 360x640 sampai 430x932 (layar pendek butuh lebih kecil)
 as:()=>1.5+.6*L_PORT.k,az:()=>L_PORT.ta+.7*L_PORT.as(),act:m=>[0,L_PORT.az()*m,L_PORT.as()],ben:(i,m)=>{const n=BENCHN[m],big=n>5,q=m<0?L_PORT.q:1;return[(i-(n-1)/2)*(big?.74:1.205)*q,(L_PORT.ta+1.4*L_PORT.as()+L_PORT.sc+.784*q)*m,(big?.7:1.12)*q]},
 /* kolom di kiri-kanan Pokémon Bertarung, dari kotak Stadium sampai Cadangan, sengaja terpotong ±1/5 di tepi layar ala TCG Pocket (user, 2026-12-31; sisi Bot digeser lebih jauh karena tampak lebih kecil dari kamera): Kartu Point menurun di satu sisi, Deck lalu Trash di sisi lain (sisi Bot dicerminkan). Mulai dari ka (sedikit di bawah kotak Stadium) sampai .15 sebelum Cadangan */
 ka:.93,kt:()=>L_PORT.ta+1.4*L_PORT.as()+L_PORT.sc-.15-L_PORT.ka,ks:()=>(L_PORT.kt()-.16)/2.8,kx:m=>3.25-.3*L_PORT.ks()+(m<0?.27:0),pri:(i,m)=>{const s=L_PORT.ks(),t=L_PORT.kt();return[-m*L_PORT.kx(m),(L_PORT.ka+.1+.7*s+i*(t-.2-1.4*s)/5)*m,s]},dk:m=>[m*L_PORT.kx(m),(L_PORT.ka+.7*L_PORT.ks())*m,L_PORT.ks()],dis:m=>[m*L_PORT.kx(m),(L_PORT.ka+L_PORT.kt()-.7*L_PORT.ks())*m,L_PORT.ks()],stad:[-1.72,0,1.12],   // sebesar kotak Cadangan; batasnya tombol Akhiri di kiri dan Pokémon Bertarung di kanan (±6 px di layar 390)
 W:6.3,Hg:10.9,elev:1.204,tilt:Math.PI/2-1.204,get fov(){return 37.8+7.5*L_PORT.k},zc:.15,hs:1.56,ohs:1.15,ohy:.08,hvis:.9,hmin:.95,get jm(){return 1.12-.06*L_PORT.k},hsp:1.26,   // HP: tangan terlihat s/d hvis bila ada ruang kosong; papan naik sampai hmin tangan ada di atas zona Home, sejauh kipas Bot dan ruang petunjuk mengizinkan (fit)
 labels:T=>{for(const m of[1,-1]){T('ACTIVE',0,.36*m,'center',11);T('BENCH',-2.25,2.68*m,'center',11);T('PRIZE',-2.05,.7*m,'center',10);T('DECK',1.5,2.15*m,'center',10);T('DISCARD',2.4,2.1*m,'center',9);T('TRASH',2.4,2.28*m,'center',9)}T('STADIUM',2.35,0,'center',10)}};
const L_LAND={act:m=>[0,1.6*m,1.3],ben:(i,m)=>{const n=BENCHN[m],big=n>5;return[(i-(n-1)/2)*(big?.9:1.32),3.72*m,big?.82:1.06]},pri:(i,m)=>[-m*4.25,(2.05+i*.25)*m,.8],dk:m=>[m*4.25,1.95*m,.8],dis:m=>[m*4.25,3.4*m,.8],stad:[-1.45,0,1.06],   // Bench 8: lebih rapat
 W:10.6,Hg:10.5,elev:1.25,tilt:.15,fov:32,zc:.15,hs:1.7,ohs:.8,ohy:.4,hvis:.64,ovis:.5,hsp:1.3,
 labels:T=>{for(const m of[1,-1]){T('ACTIVE',-1.2,1.6*m,'right',13);T('BENCH',-3.75,3.72*m,'center',13);T('PRIZE',-4.05,.5*m,'center',12);T('DECK',4.25,1.28*m,'center',12);T('DISCARD',4.25,4.12*m,'center',11);T('TRASH',4.25,4.32*m,'center',11)}T('STADIUM',4.1,0,'center',12)}};
let LAY=L_PORT,LAYMODE=null;
const Z={act:m=>LAY.act(m),ben:(i,m)=>LAY.ben(i,m),pri:(i,m)=>LAY.pri(i,m),dk:m=>LAY.dk(m),dis:m=>LAY.dis(m)};
/* ---------- tema arena ---------- */
const LMC={};const LM=c=>LMC[c]||(LMC[c]=new THREE.MeshLambertMaterial({color:c}));
scene.add(new THREE.AmbientLight(0xffffff,.85));{const dl=new THREE.DirectionalLight(0xffffff,.55);dl.position.set(4,10,6);scene.add(dl)}
/* garis slot = geometri, bukan tekstur papan: tajam di semua layar (tekstur 50px/unit buram di HP) */
const SLM=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.38,depthWrite:false,side:THREE.DoubleSide}));SLM.position.y=.004;SLM.renderOrder=-2;scene.add(SLM);
const SLC=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.82,depthWrite:false,side:THREE.DoubleSide}));SLC.position.y=.004;scene.add(SLC);   // garis tengah & cincin Poké Ball: tetap tegas, slot diredupkan (papan tidak sesak)
const kotakAct=m=>[...Z.act(m).slice(0,2),1];   // kotak Bertarung tergambar seukuran kotak Cadangan ala TCG Pocket (user, 2026-12-30); kartu yang mendarat tetap sebesar Z.act, jadi sasaran, cincin, dan bola tengah memakai Z.act
function drawSlots(){
 const P=[],q=(a,b,c,d,e,f,g,h)=>P.push(a,0,b,c,0,d,e,0,f,a,0,b,e,0,f,g,0,h);
 const seg=(x0,z0,x1,z1,w)=>{const L=Math.hypot(x1-x0,z1-z0),nx=(z0-z1)/L*w/2,nz=(x1-x0)/L*w/2;q(x0+nx,z0+nz,x0-nx,z0-nz,x1-nx,z1-nz,x1+nx,z1+nz)};
 const dashEdge=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round((L+.18)/.46)),d=(L-(n-1)*.18)/n,ux=(x1-x0)/L,uz=(z1-z0)/L;for(let i=0;i<n;i++){const a=i*(d+.18),b=a+d;seg(x0+ux*a,z0+uz*a,x0+ux*b,z0+uz*b,.026)}};
 const R=([cx,cz,s])=>{const l=cx-s/2,r=cx+s/2,t=cz-.7*s,b=cz+.7*s;dashEdge(l,t,r,t);dashEdge(r,t,r,b);dashEdge(r,b,l,b);dashEdge(l,b,l,t)};
 const ring=(rad,w)=>{const i=rad-w/2,o=rad+w/2;for(let k=0;k<48;k++){const a=k*Math.PI/24,b=a+Math.PI/24,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);q(ca*i,sa*i,ca*o,sa*o,cb*o,sb*o,cb*i,sb*i)}};
 const F=m=>{const g=prizeBox(m);dashEdge(g.l,g.t,g.r,g.t);dashEdge(g.r,g.t,g.r,g.b);dashEdge(g.r,g.b,g.l,g.b);dashEdge(g.l,g.b,g.l,g.t)};   // Kartu Point = kolom dalam satu bingkai setinggi 6 kartu, kosong dari sisi luar saat berkurang
 for(const m of[1,-1]){R(kotakAct(m));for(let i=0;i<BENCHN[m];i++)R(Z.ben(i,m));R(Z.dk(m));R(Z.dis(m));F(m)}R(LAY.stad);
 const n0=P.length,hw=LAY.W/2+3,[sx,,ss]=LAY.stad,[,az,as]=LAY.act(1),br=az-.7*as-.22;seg(-hw,0,sx-ss/2,0,.045);seg(sx+ss/2,0,-br-.02,0,.045);seg(br+.02,0,hw,0,.045);ring(br,.045);ring(br*.3,.045);   // garis tengah terputus di kotak Stadium supaya tidak menimpa tulisannya; bola berjarak .2 dari kotak Bertarung
 for(const[M,A]of[[SLM,P.slice(0,n0)],[SLC,P.slice(n0)]]){M.geometry.dispose();M.geometry=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(A,3))}drawLabels()}
let propsG=null,themeCur=0;
/* nama slot kosong (istilah kartu Indonesia), rata di meja tepat di bawah posisi kartu: tertutup kartu begitu slot terisi.
   Teks putih dengan garis gelap tipis agar terbaca di arena terang maupun gelap */
const SLB=new THREE.Group();SLB.position.y=.005;scene.add(SLB);const SLT={};
const slTex=t=>SLT[t]||(SLT[t]=ctex(512,128,(x,w,h)=>{x.font='700 76px "Chakra Petch",'+FONT;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=12;x.strokeStyle='rgba(0,0,0,.3)';x.strokeText(t,w/2,h/2+4,w-28);x.fillStyle='rgba(255,255,255,.7)';x.fillText(t,w/2,h/2+4,w-28)}));
/* bingkai kolom Kartu Point sisi m (+ jarak kecil) */
const prizeBox=m=>{let l=1e9,r=-1e9,t=1e9,b=-1e9;for(let i=0;i<6;i++){const[x,z,s]=Z.pri(i,m);l=Math.min(l,x-s/2);r=Math.max(r,x+s/2);t=Math.min(t,z-.7*s);b=Math.max(b,z+.7*s)}return{l:l-.1,r:r+.1,t:t-.1,b:b+.1}};
/* sisa Kartu Point (ikon pemilik + titik kuning) tergambar di meja, menempel di kolomnya, jadi ikut arena apa pun gerakan kameranya. Desktop: di sudut dalam, memanjang ke sisi luar; HP: tegak di antara kolom dan Pokémon Bertarung, di tengah tinggi kolomnya (user, 2026-12-31).
   Digambar dalam px (24 × panjang), LAY.pu = satuan meja per px */
const PLT={},pilP=n=>31+11*n,pilTex=(m,l,n,r)=>PLT[[m,l,n,r]]||(PLT[[m,l,n,r]]=ctex((l?pilP(n):24)*6,(l?24:pilP(n))*6,x=>{const P=pilP(n),di=t=>l?[t,12]:[12,m>0?t:P-t];x.scale(6,6);x.fillStyle='rgb(17 18 20/.9)';x.beginPath();x.roundRect(0,0,l?P:24,l?24:P,9);x.fill();icDraw(x,m>0?'user':'bot',...di(13),14,m>0?'#7da2ff':'#ff6b70');
  for(let i=0;i<n;i++){const[a,b]=di(30+i*11),k=i<r?4:3.5;x.beginPath();x.roundRect(a-k,b-k,2*k,2*k,2.5);x.fillStyle=x.strokeStyle=i<r?'#ffd21f':'#6b6d75';i<r?x.fill():x.stroke()}})),
 PIL=Object.fromEntries([1,-1].map(m=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false}));o.rotation.x=-Math.PI/2;o.renderOrder=-1;o.visible=false;scene.add(o);return[m,o]}));
function pilUpd(){for(const m of[1,-1]){const o=PIL[m],on=!!(G&&G.p&&!G.hidden&&LAY.pu);o.visible=on;if(!on)continue;   // persiapan sebelum Kartu Point ditaruh (hidden): jangan tampil seperti "sudah habis"
 const l=LAYMODE,n=G.prizeN,u=LAY.pu,T=24*u,P=pilP(n)*u,g=prizeBox(m),t=pilTex(m,l,n,G[m>0?'p':'o'].prizes.length);if(o.material.map!==t){o.material.map=t;o.material.needsUpdate=true}
 o.scale.set(l?P:T,l?T:P,1);o.position.set((m>0?g.r:g.l)+m*(l?-P/2:.07+T/2),.012,l?(m>0?g.t:g.b)-m*(.06+T/2):(g.t+g.b)/2)}}
/* tanda mulligan di lingkaran tengah selama persiapan: jumlah mulligan tiap pemain (biru kamu, merah Bot), lalu "+n" warna pihak yang mengambil kartu ekstra. UI.mt = {p,o,x:[pihak,n]} */
const MTT={},mtTex=(sd,t)=>MTT[sd+t]||(MTT[sd+t]=ctex(256,256,x=>{const g=x.createLinearGradient(0,16,0,240);g.addColorStop(0,sd==='p'?'#4f83ff':'#ff5d63');g.addColorStop(1,sd==='p'?'#1d45c4':'#b3161f');x.shadowColor='rgb(0 0 0/.5)';x.shadowBlur=14;x.shadowOffsetY=6;x.beginPath();x.arc(128,126,108,0,7);x.fillStyle=g;x.fill();x.shadowColor='transparent';x.lineWidth=9;x.strokeStyle='#fff';x.stroke();
  icDraw(x,'layers',128,82,76,'#fff');x.fillStyle='#fff';x.font='700 88px "Chakra Petch",'+FONT;x.textAlign='center';x.textBaseline='middle';x.fillText(t,128,168)})),
 MTM=Object.fromEntries(['p','o'].map(sd=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false}));o.rotation.x=-Math.PI/2;o.position.y=.014;o.renderOrder=1;o.visible=false;scene.add(o);return[sd,o]}));
function mulTanda(){const mt=UI.mt||{},x=mt.x,A=['p','o'].filter(sd=>x?x[0]===sd:mt[sd]);for(const sd of['p','o']){const o=MTM[sd],on=A.includes(sd),t=on?mtTex(sd,x?'+'+x[1]:'×'+mt[sd]):null,k=(LAY.act(1)[1]-.7*LAY.act(1)[2])/.69,s=(A.length>1?.7:.96)*k;   // k: mengikuti celah antara dua Pokémon Bertarung (desktop = 1)
  if(!on){if(o.visible){if(RMO)o.visible=false;else FXL.push({o:new THREE.Object3D(),t0:performance.now(),dur:200,upd(p){o.material.opacity=1-p}}),setTimeout(()=>{if(!o.userData.t)o.visible=false},200)}o.userData.t=null;continue}
  o.position.z=A.length>1?(sd==='p'?.35:-.35)*k:0;o.scale.set(s,s,1);if(o.userData.t===t)continue;o.userData.t=t;o.material.map=t;o.material.opacity=1;o.material.needsUpdate=true;o.visible=true;
  if(!RMO){const k=q=>o.scale.set(s*q,s*q,1);k(.5);FXL.push({o:new THREE.Object3D(),t0:performance.now(),dur:320,upd(p){if(o.userData.t===t){k(.5+.5*bkOut(p));o.material.opacity=Math.min(1,p*2)}}});setTimeout(()=>{if(o.userData.t===t){k(1);o.material.opacity=1}},340)}}}
/* arti tandanya saat ditekan */
const mulTip=()=>{const{p=0,o=0}=UI.mt||{},d=o-p;return p||o?[o&&`Bot mulligan ${o} kali`,p&&`Kamu mulligan ${p} kali`,d?`${d>0?'Kamu':'Bot'} boleh mengambil ${Math.abs(d)} kartu ekstra`:'Tidak ada kartu ekstra'].filter(Boolean).join('\n'):''};
function drawLabels(){for(const c of[...SLB.children]){c.geometry.dispose();c.material.dispose();SLB.remove(c)}
 const L=(t,[cx,cz,s],k=.84)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(s*k,s*k/4),new THREE.MeshBasicMaterial({map:slTex(t),transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(cx,0,cz);m.userData={x:cx,z:cz,o:1};SLB.add(m)};
 for(const m of[1,-1]){L('BERTARUNG',kotakAct(m),.92);for(let i=0;i<BENCHN[m];i++)L('CADANGAN',Z.ben(i,m));L('DECK',Z.dk(m));L('TRASH',Z.dis(m));
  const g=prizeBox(m),s=Z.pri(0,m)[2];['KARTU','POINT'].forEach((t,i)=>L(t,[(g.l+g.r)/2,(g.t+g.b)/2+(i-.5)*.24*s,s]))}
 L('STADIUM',LAY.stad,.96)}
/* label slot kosong: tampil saat setup; saat main hanya slot sasaran drag (papan tidak sesak). Dipanggil tiap frame */
function slbUpd(){const all=!G||!G.p||G.phase==='setup',H=UI.drag?[UI.drag.hi,...(UI.drag.ks||[])].filter(Boolean):[];
 for(const c of SLB.children){const u=c.userData,t=all||H.some(h=>Math.abs(u.x-h.x)<.01&&Math.abs(u.z-h.z)<.01)?1:0;u.o+=(t-u.o)*.15;c.material.opacity=u.o;c.visible=u.o>.01}}
if(document.fonts)document.fonts.load('700 50px "Chakra Petch"').then(()=>{for(const k in SLT){SLT[k].dispose();delete SLT[k]}if(LAYMODE!==null)drawLabels()});   // gambar ulang setelah font termuat
/* ---- arena: tiap tema punya alas main yang tenang & cukup gelap (garis slot putih & kartu tetap kontras); ciri tema hanya di tepi.
   Kanvas 1500×1200 = meja 30×24 satuan (50 px/satuan), pusat (750,600); papan ±5,3×±5,5 satuan, jadi alas ±345×±450 px ---- */
const vign=(x,w,h,a)=>{const g=x.createRadialGradient(w/2,h/2,Math.min(w,h)*.34,w/2,h/2,Math.hypot(w,h)*.56);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,0,0,${a})`);x.fillStyle=g;x.fillRect(0,0,w,h)};
const glowC=(x,c,a,r=540)=>{const g=x.createRadialGradient(750,600,30,750,600,r);g.addColorStop(0,`rgba(${c},${a})`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(0,0,1500,1200)};
const grain=(x,r,n,c)=>{for(let i=0;i<n;i++){x.strokeStyle=`rgba(${c},${.035+r()*.07})`;x.lineWidth=1+r()*2;const y=r()*1200;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(450,y+r()*16-8,900,y+r()*16-8,1500,y+r()*12-6);x.stroke()}};
const stitch=(x,inset,col)=>{x.strokeStyle=col;x.lineWidth=3;x.setLineDash([12,9]);rr(x,750-345+inset,600-450+inset,690-2*inset,900-2*inset,22);x.stroke();x.setLineDash([])};
const pokeBall=(x,cx,cy,s)=>{x.beginPath();x.arc(cx,cy,s,0,7);x.stroke();x.beginPath();x.moveTo(cx-s,cy);x.lineTo(cx-s*.3,cy);x.moveTo(cx+s*.3,cy);x.lineTo(cx+s,cy);x.stroke();x.beginPath();x.arc(cx,cy,s*.3,0,7);x.stroke()};
const THEMES=[
 {n:'Meja Sekolah',clear:0x8f6236,draw:(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#c08b55');g.addColorStop(1,'#a46b39');x.fillStyle=g;x.fillRect(0,0,w,h);const r=rng(7);grain(x,r,300,'90,50,20');
   x.strokeStyle='rgba(60,32,12,.35)';x.lineWidth=3;for(const y of[150,1050]){x.beginPath();x.moveTo(0,y);x.lineTo(w,y);x.stroke()}   // sambungan papan meja
   const note=(cx,cy,rot)=>{x.save();x.translate(cx,cy);x.rotate(rot);x.shadowColor='rgba(0,0,0,.28)';x.shadowBlur=14;x.shadowOffsetY=6;x.fillStyle='#f7f4ea';x.fillRect(-120,-160,240,320);x.shadowColor='transparent';
    x.strokeStyle='rgba(70,120,200,.35)';x.lineWidth=2;for(let y=-120;y<160;y+=22){x.beginPath();x.moveTo(-120,y);x.lineTo(120,y);x.stroke()}x.strokeStyle='rgba(210,60,60,.45)';x.beginPath();x.moveTo(-82,-160);x.lineTo(-82,160);x.stroke();
    x.strokeStyle='rgba(60,60,72,.55)';x.lineWidth=3;pokeBall(x,22,8,46);x.restore()};   // buku tulis bergaris dgn coretan pensil Poké Ball
   note(190,330,-.18);note(1310,880,.14);
   x.fillStyle='#3a7654';rr(x,750-345,600-450,690,900,26);x.fill();const fr=rng(3);for(let i=0;i<5000;i++){x.fillStyle=fr()<.5?'rgba(0,0,0,.05)':'rgba(255,255,255,.03)';x.fillRect(405+fr()*688,155+fr()*888,2,2)}
   stitch(x,13,'rgba(230,243,233,.55)');glowC(x,'255,236,200',.1);vign(x,w,h,.45)}},
 {n:'Papan Tulis',clear:0x1d3329,draw:(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2b4a3e');g.addColorStop(1,'#1e352b');x.fillStyle=g;x.fillRect(0,0,w,h);const r=rng(13);
   for(let i=0;i<260;i++){const px=r()*w,py=r()*h;if(Math.abs(px-750)<390&&Math.abs(py-600)<480){r();r();r();continue}x.fillStyle=`rgba(255,255,255,${.012+r()*.035})`;x.beginPath();x.ellipse(px,py,30+r()*140,6+r()*18,r()*3,0,7);x.fill()}   // bekas hapusan, hanya di luar area main
   x.fillStyle='rgba(255,255,255,.15)';x.font='700 52px "Comic Sans MS",ui-rounded,system-ui';const dd=['E = mc²','2 + 2 = 4','a² + b² = c²','π ≈ 3,14','10 × 10'];
   for(let i=0;i<12;i++){const px=r()<.5?40+r()*250:w-300+r()*230,py=120+r()*(h-240);x.save();x.translate(px,py);x.rotate((r()-.5)*.35);x.fillText(dd[i%dd.length],0,0);x.restore()}
   x.strokeStyle='rgba(255,255,255,.17)';x.lineWidth=5;x.lineCap='round';for(const[cx,cy,s]of[[170,250,56],[1330,950,62],[1300,240,40],[205,990,44]])pokeBall(x,cx,cy,s);x.lineCap='butt';   // coretan kapur Poké Ball
   x.strokeStyle='#8a5a2d';x.lineWidth=46;x.strokeRect(0,0,w,h);vign(x,w,h,.4)}},
 {n:'Meja Cafe',clear:0x3b2416,draw:(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#6b4429');g.addColorStop(1,'#553420');x.fillStyle=g;x.fillRect(0,0,w,h);const r=rng(21);grain(x,r,260,'30,14,6');
   x.strokeStyle='rgba(20,10,4,.45)';x.lineWidth=3;for(let y=100;y<h;y+=200){x.beginPath();x.moveTo(0,y);x.lineTo(w,y);x.stroke()}   // papan meja kayu walnut
   x.save();x.translate(215,245);x.rotate(-.35);x.shadowColor='rgba(0,0,0,.3)';x.shadowBlur=12;x.shadowOffsetY=5;x.fillStyle='#f3ead8';x.fillRect(-150,-150,300,300);x.shadowColor='transparent';x.fillStyle='rgba(196,58,50,.38)';for(let i=-150;i<150;i+=30){x.fillRect(i,-150,15,300);x.fillRect(-150,i,300,15)}x.restore();   // serbet kotak-kotak terlipat
   x.strokeStyle='rgba(30,14,4,.4)';x.lineWidth=7;for(const[cx,cy,s]of[[1290,300,56],[1255,965,48],[235,985,52]]){x.beginPath();x.arc(cx,cy,s,.3,5.6);x.stroke()}   // bekas gelas kopi
   x.save();rr(x,750-345,600-450,690,900,30);x.fillStyle='#2c2f31';x.fill();x.clip();x.fillStyle='rgba(255,255,255,.025)';for(let i=400;i<1100;i+=4)x.fillRect(i,150,1,900);for(let j=150;j<1050;j+=4)x.fillRect(400,j,700,1);x.restore();   // tatakan linen arang
   stitch(x,14,'rgba(240,225,200,.45)');glowC(x,'255,214,160',.1);vign(x,w,h,.5)}},
 {n:'Meja Biliar',clear:0x150d08,draw:(x,w,h)=>{x.fillStyle='#150d08';x.fillRect(0,0,w,h);const wd=x.createLinearGradient(0,0,w,0);wd.addColorStop(0,'#5a3418');wd.addColorStop(.5,'#3d220f');wd.addColorStop(1,'#5a3418');x.fillStyle=wd;rr(x,750-470,600-420,940,840,44);x.fill();
   const g=x.createRadialGradient(750,600,140,750,600,560);g.addColorStop(0,'#17605f');g.addColorStop(1,'#0a3133');x.fillStyle=g;x.fillRect(750-412,600-362,824,724);const r=rng(31);
   for(let i=0;i<7000;i++){x.fillStyle=r()<.5?'rgba(0,0,0,.07)':'rgba(255,255,255,.035)';x.fillRect(750-412+r()*822,600-362+r()*722,2,2)}
   x.strokeStyle='rgba(0,0,0,.4)';x.lineWidth=12;x.strokeRect(750-406,600-356,812,712);x.fillStyle='#050505';for(const a of[-1,0,1])for(const b of[-1,1]){x.beginPath();x.arc(750+a*408,600+b*358,25,0,7);x.fill()}
   const dia=(px,py)=>{x.beginPath();x.moveTo(px,py-7);x.lineTo(px+5,py);x.lineTo(px,py+7);x.lineTo(px-5,py);x.closePath();x.fill()};x.fillStyle='rgba(236,226,204,.75)';   // titik bidik di bibir meja
   for(let i=1;i<8;i++)if(i!==4)for(const py of[209,991])dia(280+i*940/8,py);for(let j=1;j<4;j++)for(const px of[309,1191])dia(px,180+j*840/4);
   glowC(x,'255,240,200',.08,480);vign(x,w,h,.55)}},
 {n:'Mode Latihan',clear:0x0b111d,draw:(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0b111d');g.addColorStop(.5,'#121d33');g.addColorStop(1,'#0b111d');x.fillStyle=g;x.fillRect(0,0,w,h);
   const lines=(st,a,lw)=>{x.strokeStyle=`rgba(90,200,255,${a})`;x.lineWidth=lw;for(let i=0;i<=w;i+=st){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke()}for(let j=0;j<=h;j+=st){x.beginPath();x.moveTo(0,j);x.lineTo(w,j);x.stroke()}};lines(50,.06,1.5);lines(250,.12,2);
   rr(x,750-350,600-455,700,910,8);x.fillStyle='rgba(6,10,18,.74)';x.fill();   // panel area main: lebih gelap, grid meredup di bawah kartu
   const X0=400,X1=1100,Y0=145,Y1=1055,L=34;x.strokeStyle='rgba(120,220,255,.55)';x.lineWidth=4;for(const[px,py,dx,dy]of[[X0,Y0,1,1],[X1,Y0,-1,1],[X1,Y1,-1,-1],[X0,Y1,1,-1]]){x.beginPath();x.moveTo(px+dx*L,py);x.lineTo(px,py);x.lineTo(px,py+dy*L);x.stroke()}   // braket sudut
   x.fillStyle='rgba(140,220,255,.4)';x.font='600 16px "Chakra Petch",ui-sans-serif,sans-serif';x.textAlign='center';for(let i=-6;i<=6;i++){const px=750+i*50;x.fillRect(px-1,Y0-16,2,i%2?6:11);x.fillText(String(Math.abs(i)).padStart(2,'0'),px,Y0-24)}   // penggaris berangka
   for(const sx of[180,w-240]){x.save();x.beginPath();x.rect(sx,0,60,h);x.clip();x.fillStyle='#15120a';x.fillRect(sx,0,60,h);x.fillStyle='rgba(255,210,31,.5)';for(let y=-60;y<h;y+=48){x.beginPath();x.moveTo(sx,y);x.lineTo(sx+60,y+60);x.lineTo(sx+60,y+84);x.lineTo(sx,y+24);x.fill()}x.restore()}   // pita hazard di tepi jauh (layar lebar)
   x.fillStyle='rgba(140,220,255,.12)';x.font='700 80px "Chakra Petch",ui-sans-serif,sans-serif';x.fillText('MODE LATIHAN',750,108);x.fillText('MODE LATIHAN',750,1150);vign(x,w,h,.5)}}];
const mat=new THREE.Mesh(new THREE.PlaneGeometry(30,24),new THREE.MeshBasicMaterial({polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:2,depthWrite:false}));mat.rotation.x=-Math.PI/2;scene.add(mat);   // meja tak menulis depth: efek di balik kartu terangkat (sinar evolusi) tak terpotong permukaan meja
function buildProps(k,seed){
 const g=new THREE.Group(),r=rng(seed);
 const ok=(x,z)=>(Math.abs(x)>5.9||Math.abs(z)>10.9)&&!(x>5&&z<3.5);   // kanan atas-tengah = tempat tombol & pil HUD di desktop: tanpa properti
 const spot=(n,fn,xr=14,zr=11)=>{let c=0,t=0;while(c<n&&t++<n*40){const x=(r()*2-1)*xr,z=(r()*2-1)*zr;if(ok(x,z)){fn(x,z);c++}}};
 const add=(geo,m,x,y,z,rx,ry,rz)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);if(rx)o.rotation.x=rx;if(ry)o.rotation.y=ry;if(rz)o.rotation.z=rz;g.add(o);return o};
 const BM=c=>new THREE.MeshBasicMaterial({color:c});
 if(k==='Meja Sekolah'){
  spot(8,(x,z)=>{const a=r()*3;add(new THREE.CylinderGeometry(.07,.07,1.7,6),LM([0xf4c430,0x4aa3df,0xe0566b][r()*3|0]),x,.07,z,0,a,Math.PI/2);add(new THREE.ConeGeometry(.07,.25,6),LM(0xe8c9a0),x+Math.cos(a)*.98,.07,z-Math.sin(a)*.98,0,a,-Math.PI/2)});
  spot(5,(x,z)=>add(new THREE.BoxGeometry(.7,.22,.38),LM(0xf49ac2),x,.11,z,0,r()*3));
  spot(3,(x,z)=>add(new THREE.BoxGeometry(3,.05,.45),LM(0xe9e2cf),x,.03,z,0,r()*3));
  spot(3,(x,z)=>add(new THREE.BoxGeometry(1.9,.14,2.5),LM(r()<.5?0x3b6fb6:0xc2453d),x,.07,z,0,r()*.8-.4))}
 else if(k==='Papan Tulis'){
  spot(10,(x,z)=>add(new THREE.CylinderGeometry(.07,.07,.7,8),LM([0xffffff,0xffb3c7,0x9ed8ff,0xfff29a][r()*4|0]),x,.07,z,0,r()*3,Math.PI/2));
  spot(3,(x,z)=>{add(new THREE.BoxGeometry(1,.26,.5),LM(0x555a60),x,.13,z,0,r()*3);add(new THREE.BoxGeometry(1.02,.06,.52),LM(0x2c2f33),x,.02,z,0,0)})}
 else if(k==='Meja Cafe'){
  spot(4,(x,z)=>{add(new THREE.CylinderGeometry(.62,.5,.06,20),LM(0xffffff),x,.03,z);add(new THREE.CylinderGeometry(.34,.28,.42,16),LM(0xffffff),x,.28,z);add(new THREE.CylinderGeometry(.3,.3,.02,16),LM(0x4a2c17),x,.49,z);add(new THREE.TorusGeometry(.14,.04,6,12),LM(0xffffff),x+.4,.3,z,0,0,0)});
  spot(4,(x,z)=>{add(new THREE.CylinderGeometry(.75,.75,.04,20),LM(0xf8e3b8),x,.02,z);add(new THREE.CylinderGeometry(.22,.22,.08,10),LM(0xb8793a),x,.08,z)});
  spot(3,(x,z)=>{add(new THREE.CylinderGeometry(.3,.22,.38,10),LM(0xb5603a),x,.19,z);add(new THREE.SphereGeometry(.34,10,8),LM(0x3d9a54),x,.55,z)})}
 else if(k==='Meja Biliar'){
  spot(9,(x,z)=>add(new THREE.SphereGeometry(.27,16,12),LM([0xf2c230,0x2156c9,0xd23b3b,0x6b3fa0,0xf07f1e,0x23874f,0x7c2525,0x151515,0xf4f1e6][r()*9|0]),x,.27,z),7.6,6.8);
  spot(2,(x,z)=>add(new THREE.BoxGeometry(.24,.2,.24),LM(0x3b82c4),x,.1,z,0,r()*3),7.6,6.8)}
 else{
  spot(8,(x,z)=>{add(new THREE.ConeGeometry(.28,.6,12),LM(0xff7a1a),x,.3,z);add(new THREE.CylinderGeometry(.34,.34,.04,12),LM(0x222a3a),x,.02,z)});
  for(const sx of[-1,1])add(new THREE.BoxGeometry(.1,.04,14),BM(0x1e5f78),sx*7.6,.03,0);   // batas panggung latihan: redup, tak menyilaukan
  for(const sz of[-1,1])add(new THREE.BoxGeometry(18,.04,.1),BM(0x1e5f78),0,.03,sz*8.4)}
 return g}
let themeNow='';
function setTheme(i){themeCur=i%THEMES.length;const T=THEMES[themeCur];themeNow=T.n;
 const k=ren.capabilities.maxTextureSize>=3000?2:1,old=mat.material.map;mat.material.map=ctex(1500*k,1200*k,x=>{x.scale(k,k);T.draw(x,1500,1200)});mat.material.needsUpdate=true;if(old)old.dispose();ren.setClearColor(T.clear);   // 2x (100px/unit) agar latar tak buram di HP
 if(propsG)scene.remove(propsG);propsG=buildProps(T.n,i*977+Date.now()%1000);scene.add(propsG);return T.n}
/* ---------- kamera tetap (satu sudut, tanpa zoom; HP miring seperti Pocket) ---------- */
let pxDiam=null,ELEV=.95,cd=0,ct=0,cdT=0,ctT=0,camMode='all';
const portrait=()=>innerWidth/innerHeight<1.15;
function fit(jauh=1){const w=innerWidth,h=innerHeight,a=w/h,land=a>=1.15;
 const k=Math.max(0,Math.min(1,(h/w-1.78)/.38));if(land!==LAYMODE||!land&&k!==LAY.k){L_PORT.k=k;LAYMODE=land;LAY=land?L_LAND:L_PORT;ELEV=LAY.elev;cam.fov=LAY.fov;mat.scale.y=land?1:1.2;/* HP: alas sampai tepi layar, juga saat kamera mundur */drawSlots();if(G&&G.p)sync()}
 const f=Math.tan(cam.fov*Math.PI/360),sE=Math.sin(ELEV),cE=Math.cos(ELEV);ren.setPixelRatio(Math.min(devicePixelRatio||1,Math.max(3,Math.sqrt(3.6e6/(w*h)))));ren.setSize(w,h,false);cam.aspect=a;cam.updateProjectionMatrix();   // batas = anggaran piksel (±1290×2796), bukan rasio 3: zoom halaman Chrome HP menaikkan devicePixelRatio, cap 3 membuat kanvas blur
 const hh=1.4*LAY.hs,oh=1.4*LAY.ohs,tepi=m=>Math.abs(LAY.ben(0,m)[1])+.7*LAY.ben(0,m)[2],bb=tepi(1),bo=tepi(-1),cs=getComputedStyle(document.documentElement),sb=land?0:parseFloat(cs.paddingBottom)||0,st=land?0:parseFloat(cs.paddingTop)||0;   // HP: tanpa strip HUD bawah (info & tombol pindah ke kanan garis tengah), hanya safe-area
 cdT=Math.max(land?LAY.W/(2*f*a):3/(f*a)+(Z.ben(0,1)[1]+.69)*cE,LAY.Hg*sE/(2*f),land?0:(bb+bo+LAY.hvis*hh)/(1-(sb+10)/h)*sE/(2*f))*jauh;ctT=LAY.zc;   // HP: papan + tangan menyembul di tepi bawah harus muat (10px cadangan atas)
 if(land){LAY.handZ=Math.max(ctT+f*cdT/sE-LAY.hvis*hh+hh/2,bb+.18+hh/2);LAY.handW=LAY.W-1.3}
 let sempit=false;   // HP: tangan belum setinggi hmin; kamera mundur sampai jm (batas supaya Cadangan tidak mengecil)
 if(!land){/* HP ala Pocket: tangan menyembul hvis di atas strip HUD bawah, baris muat selebar layar; bila sempit, papan naik sampai Bench Bot mepet pil Bot */
  const cy=sE*cdT,ndc=(y,z)=>{const ry=y-cy,rz=z-cE*cdT-ctT;return(ry*cE-rz*sE)/((-ry*sE-rz*cE)*f)},zAt=(n,y)=>cE*cdT+ctT+(y-cy)/(cE*f*n-sE)*(-cE-sE*f*n);   // NDC-y titik (0,y,z) & kebalikannya
  const pz=(n,v)=>zAt(n,1)+v*hh/(sE-cE*f*n),nc=()=>ndc(0,bb)-12/h;   // tangan tegak lurus pandangan (LAY.tilt), sisinya lurus: pz = letak tengah kartu bila titik v×tinggi di atas tengahnya ada di NDC n; nc = 6px di bawah Cadangan
  /* papan naik: batasnya Cadangan Bot 104 px dari atas (petunjuk) dan kipas Bot utuh di bawah poni, dicari dengan bagi dua */
  const py=(y,z)=>(1-ndc(y,z))*h/2,muat=z=>py(0,z)>=104&&py(LAY.ohy,zAt(ndc(0,z)+34/h,LAY.ohy)-1.42*LAY.ohs)>=st+.5;let sA=0,sB=3;if(muat(-bo))for(let i=0;i<14;i++){const c=(sA+sB)/2;muat(-bo-c)?sA=c:sB=c}
  const mau=pz(nc(),.5)-pz(2*sb/h-1,.5-LAY.hmin),sh=Math.max(0,Math.min(mau,sA));sempit=mau>sA+.01;
  ctT+=sh;LAY.handZ=Math.max(pz(2*(sb+20)/h-1,.5-LAY.hvis),pz(nc(),.5));LAY.handW=2*((cy-1)*sE+(cE*cdT+ctT-LAY.handZ)*cE)*f*(a-12/h)-LAY.hs;   // lebar layar pada kedalaman tangan, margin 6px   // tangan naik 20px dari tepi bawah (zona usap Home sistem) bila ada ruang; papan tetap
  LAY.ohandZ=zAt(ndc(0,-bo)+34/h,LAY.ohy)-.72*LAY.ohs;   // kipas Bot ala Pocket: tepat di atas angka HP Cadangan Bot, juga dari kamera tegak lurus di sisi Bot (ohy rendah = tidak bergeser) (sela ±13px ke kartunya, ±4px ke angkanya)
  document.documentElement.style.setProperty('--hk',Math.min(1,(innerWidth*.35-22)/100).toFixed(2));   // layar sangat sempit atau halaman di-zoom: tombol & petunjuk mengecil agar tidak menutupi Pokémon Bertarung (papan tidak ikut zoom). .35 = ruang di sisi kartu, 100 = lebar tombol/titik
 }
 /* posisi layar titik (x,0,z): garis tengah (--mid, untuk tombol & pita giliran) */
 const pxAt=pxDiam=(x,z,y=0)=>{const ry=y-sE*cdT,rz=z-cE*cdT-ctT,d=-ry*sE-rz*cE;return[(1+x/(d*f*a))*w/2,(1-(ry*cE-rz*sE)/(d*f))*h/2]};
 document.documentElement.style.setProperty('--mid',Math.round(pxAt(0,0)[1])+'px');
 /* ukuran pil Kartu Point: 24 px layar; HP: dipersempit bila celah kolom ke kotak Tool Pokémon Bertarung kurang, atau bila ujungnya (97 px) menyentuh angka HP Cadangan, desktop: minimal seperti di layar 1440 */
 {const p=pxAt(1,0)[0]-pxAt(0,0)[0];LAY.pu=land?Math.max(.0108,.8/p):Math.min(1/p,(-prizeBox(1).r-.6*Z.act(1)[2]-.1)/24,(2*(Z.ben(0,1)[1]-.7*Z.ben(0,1)[2]-.3)-prizeBox(1).t-prizeBox(1).b)/97);pilUpd()}
 if(land)LAY.ohandZ=Math.min(ctT-f*cdT/sE+LAY.ovis*oh-oh/2,-(bo+.18+oh/2));LAY.oe=Math.atan2(sE*cdT-LAY.ohy,cE*cdT+ctT-LAY.ohandZ);   // oe: arah dari kartu pegangan Bot ke mata
 const cadb=Math.round(pxAt(0,-bo)[1]-10);if(!land&&jauh<1.2&&(cadb<94||pxAt(0,LAY.ohandZ-.7*LAY.ohs,LAY.ohy)[1]<st)||sempit&&jauh<LAY.jm)return fit(jauh+.01);   // 94 = petunjuk atau pesan (60) dari tepi atas + sela; st = kipas Bot utuh di bawah poni
 document.documentElement.style.setProperty('--cadb',cadb+'px');   // HP: tepi atas Cadangan Bot (termasuk angka HP): batas bawah petunjuk, pesan, Kembali ke kartu
 if(!cd){cd=cdT;ct=ctT}
 if(G&&G.p){if(UI.pan||UI.kita)camFx();sync()}}
/* letak kartu pegangan: e = maju ke arah mata supaya menutupi kartu di kirinya, up = naik di layar. Majunya sepanjang garis pandang kartu itu sendiri dan ukurannya mengecil sebanding, jadi di layar barisnya rata dan sama besar, tidak seperti anak tangga */
const tumpuk=(x,e,up)=>{const my=cdT*Math.sin(ELEV),mz=cdT*Math.cos(ELEV)+ctT,r=1-e/cdT,y=.95+(LAYMODE?0:up*Math.cos(ELEV)),z=LAY.handZ-up*(LAYMODE?1:Math.sin(ELEV));return{x:x*r,y:my+(y-my)*r,z:mz+(z-mz)*r,s:LAY.hs*r}},
 handTop=(dz=0)=>px2(0,.95+.7*LAY.hs*Math.sin(LAY.tilt),LAY.handZ-dz-.7*LAY.hs*Math.cos(LAY.tilt))[1];   // y layar tepi atas kartu pegangan
const setCam=()=>{};
/* zoom sinematik sesaat (pita serangan ala Pocket) + guncangan benturan; sudut kamera tetap, selalu kembali ke 1x. Mati bila reduced-motion */
/* RMO = efek ringkas: pilihan di Menu (ptcg.efek), kalau belum pernah dipilih mengikuti setelan sistem. Aturan CSS prefers-reduced-motion ikut dinyalakan/dimatikan */
let RMO=matchMedia('(prefers-reduced-motion: reduce)').matches;
function efekRingkas(on){RMO=on;for(const s of document.styleSheets){let R=[];try{R=s.cssRules}catch(e){}for(const r of R)if(r.media&&(r.rm||/prefers-reduced-motion/.test(r.media.mediaText))){r.rm=1;r.media.mediaText=on?'all':'not all'}}}
try{const v=localStorage.getItem('ptcg.efek');if(v)efekRingkas(v==='1')}catch(e){}
let czm=1,czmT=1,czo=0,czoT=0,czx=0,czxT=0,cev=0,cevT=0,crl=0,crlT=0,czk=0,czt=70,czp=null,CSH=0;
/* kamera di sisi Bot (UI.pan) = kamera "OpponentField" TCG Pocket (tcgp/ARENA_BATTLE_RESEARCH.md §4): tegak lurus, di garis tengah, titik tengah layarnya .56 jalan dari Pokémon Bertarung ke Cadangan, jaraknya 7,25/8,14 dari kamera biasa.
   Papan kita punya 5 kotak dan petunjuk di layar: kamera mundur secukupnya bila ada kartu Bot yang tidak muat, tidak pernah lebih dekat dari Pocket dan tidak pernah bergeser ke samping. Desktop: kartunya di bawah atau di kiri petunjuk */
const TEGAK=1.57,KITA=[0,.117,.543];   // KITA[UI.kita] = kamera TCG Pocket ke sisi kita, 1 "SelfField" dan 2 "MultiSelectSelfFields": titik tengah bergeser sekian jarak Bertarung-Cadangan ke arah kita; keduanya sejauh 7,78/8,14 dari kamera biasa dan 3° lebih tegak (kapan dipakai: sisiKita di js/ui.js)
function bingkai(){const f=Math.tan(cam.fov*Math.PI/360),w=innerWidth,h=innerHeight,A=Z.act(-1),K=[A,...kotak('o').flatMap((b,i)=>b?[Z.ben(i,-1)]:[])],
 r=Math.max(...K.map(k=>Math.abs(k[0])+.5*k[2]))+.15,t=Math.min(...K.map(k=>k[1]-.7*k[2]))-.35,b=Math.max(...K.map(k=>k[1]+.7*k[2]))+.1,
 e=$('pickbar'),on=e.classList.contains('on'),maks=h/(2*f*cdT*.891),muat=(x,y0,y1)=>({s:Math.min(maks,(x-w/2)/r,(y1-y0)/(b-t)),y0,y1}),q=[muat(w-8,on?e.offsetTop+e.offsetHeight+8:12,h-12)];   // x: batas kanan layar yang boleh dipakai
 if(on&&LAYMODE)q.push(muat(e.offsetLeft-12,12,h-12));const p=q.reduce((a,c)=>c.s>a.s?c:a),s=p.s;
 return{d:h/(2*f*s),z:Math.min(t-(p.y0-h/2)/s,Math.max(A[1]+(Z.ben(0,-1)[1]-A[1])*.56,b-(p.y1-h/2)/s,.5-9*mat.scale.y+h/(2*s)))}}   // batas terakhir: tepi alas (±9 satuan) tidak ikut terlihat
/* camFx(k,z,q) = zoom sesaat (q: geser x, sudut el, putar rl, tetapan waktu t ms); camFx() = kembali ke posisi diam: papan utuh, atau sisi Bot selama UI.pan (js/ui.js).
   Tanpa t = perpindahan antar kamera TCG Pocket: EaseOut tepat ,2 dtk (MainCameraBlends) */
const camFx=(k,z=ctT,q={})=>{if(RMO&&k)return;const B=!k&&(UI.pan?{...bingkai(),el:TEGAK-ELEV}:UI.kita&&{d:cdT*.956,z:ctT+KITA[UI.kita]*(Z.ben(0,1)[1]-Z.act(1)[1]),el:.052});czk=k;czt=q.t||70;czp=q.t?null:{u:0,a:[czm,czo,czx,cev,crl]};czmT=B?B.d/cdT:1/(k||1);czoT=(B?B.z:z)-ctT;czxT=q.x||0;cevT=B?B.el:q.el||0;crlT=q.rl||0;document.body.classList.toggle('dekat',!!q.el)},shake=a=>{if(!RMO)CSH=Math.max(CSH,a)};
let camT=0;
function camUpd(){const now=performance.now(),dt=now-camT;camT=now;   // menurut waktu, bukan jumlah frame: sama cepatnya di layar 60 dan 120 Hz
 if(czp&&!RMO){const u=czp.u=Math.min(1,czp.u+Math.min(50,dt)/200),e=1.4*u*(1-u)**2+u*u*(3-2*u),[a,b,c,d,f]=czp.a;czm=a+(czmT-a)*e;czo=b+(czoT-b)*e;czx=c+(czxT-c)*e;cev=d+(cevT-d)*e;crl=f+(crlT-f)*e;if(u===1)czp=null}
 else{const p=RMO?1:1-Math.exp(-Math.min(100,dt)/czt);czm+=(czmT-czm)*p;czo+=(czoT-czo)*p;czx+=(czxT-czx)*p;cev+=(cevT-cev)*p;crl+=(crlT-crl)*p}
 cd+=(cdT-cd)*.1;ct+=(ctT-ct)*.1;const d=cd*czm,z=ct+czo,el=ELEV+cev;cam.position.set(czx,Math.sin(el)*d,Math.cos(el)*d+z);cam.lookAt(czx,0,z);cam.rotateZ(crl);   // Efek Ringkas: langsung pindah, tanpa gerakan
 if(CSH>.003){cam.position.x+=(Math.random()-.5)*CSH;cam.position.z+=(Math.random()-.5)*CSH;CSH*=.86}}
const ukurLayar=()=>[innerWidth,innerHeight,devicePixelRatio].join();let ukurL=ukurLayar();addEventListener('resize',()=>{const u=ukurLayar();if(u!==ukurL){ukurL=u;fit()}});   // keyboard HP juga memicu resize tanpa mengubah ukuran: jangan hitung ulang arena (±0,2 dtk)

/* ---------- kartu ---------- */
const M=new Map(),PX=new Map(),OV=new Map(),PXM=new THREE.MeshBasicMaterial({visible:false,side:THREE.DoubleSide});let LI=new Map(),hov=null;
/* lencana jumlah kartu kembar di tangan, sudut kiri atas (bagian yang tidak tertutup kartu di kanannya) */
const LCG=new THREE.PlaneGeometry(.31,.23),LCT={},lencana=n=>LCT[n]||(LCT[n]=ctex(128,96,(x,w,h)=>{x.beginPath();x.moveTo(4,4);x.lineTo(w-22,4);x.lineTo(w-4,22);x.lineTo(w-4,h-4);x.lineTo(4,h-4);x.closePath();x.fillStyle='#ffd21f';x.fill();x.lineWidth=6;x.strokeStyle='#0d0e12';x.stroke();x.fillStyle='#0d0e12';x.font='700 60px "Chakra Petch",'+FONT;x.textAlign='center';x.textBaseline='middle';x.fillText('×'+n,w/2,h/2+4,w-20)}));
function newCardMesh(){const bm=()=>new THREE.MeshBasicMaterial({map:BACKT,alphaTest:.5}),g=new THREE.Group(),f=new THREE.Mesh(GEO,bm()),b=new THREE.Mesh(GEO,bm());b.rotation.x=Math.PI;   // sumbu yang sama dengan membalik kartu di meja: punggungnya tegak bagi yang melihat, bola merah di atas
 g.add(f,b);g.userData={f,b,off:{x:0,z:0},sh:0,fl:0,key:'',t:null,pop:0};return g}
/* Pokémon Tool terpasang = kotak gambar kecil di tepi kiri kartu, bergaris perak bergradasi dan berbayang lembut. Gambarnya potongan ilustrasi kartu Tool itu sendiri */
/* ikon efek ala TCG Pocket (efekMon/efekSisi di js/fx.js): cakram putih berbayang lembut, tanda bergradasi tegak. Digambar ulang dengan ukuran dan warna ikon aslinya (Buff, Debuff, OtherPositive, OtherNegative, FieldNegative, Prevent, Banned).
   Lapisan: [warna atas, warna bawah, bentuk di kotak 24, tebal sudut bulat]. Satu gambar untuk papan (tekstur) dan menu (SVG) */
const SEG6=r=>[[0,0],[0,-5.76],[0,5.76],[5,-2.88],[5,2.88],[-5,-2.88],[-5,2.88]].map(([x,y])=>`M${12+x-r} ${12+y}l${r/2} ${-r*.866}h${r}l${r/2} ${r*.866} ${-r/2} ${r*.866}h${-r}z`).join(''),
 BTG='M12.77  4.51C13.01 3.77  13.85 3.77  13.92  4.54C14.08  6.29  14.27  7.46  14.6  8.3C15.19  9.56  16.87  10.4  19.49  11.43C20.23  11.75  20.23  12.27  19.49  12.44C14.35  13.93  13.26  15.86  11.23  19.49C10.99  20.23  10.15  20.23  10.08  19.46C9.92  17.71  9.73  16.54  9.4  15.7C8.81  14.44  7.13  13.6  4.51  12.57C3.77  12.25 3.77  11.73  4.51  11.56C9.65  10.07  10.74  8.14  12.77  4.51z',
 EFP={naik:[['#ff8100','#ffc000','M12 6.9l6.4 8.7H5.6z',1.7]],turun:[['#13e1ff','#2b98ff','M12 17.1L5.6 8.4h12.8z',1.7]],baik:[['#ff8100','#ffc300',BTG,0]],buruk:[['#13e5ff','#29a1ff',BTG,0]],
  medan:[['#31b1ff','#2a5cff','M7.7 5.2h8.6l1 13.6H6.7z',2],['#5dedff','#4ebcff','M12.44  7.32C12.58 6.9  13.06 6.9  13.09  7.34C13.19  8.34  13.3  9.01  13.49  9.49C13.82  10.21  14.78  10.69  16.28  11.27C16.7  11.46  16.7  11.75  16.28  11.85C13.34  12.7  12.72  13.81  11.56  15.88C11.42  16.3  10.94  16.3  10.91  15.86C10.81  14.86  10.7  14.19  10.51  13.71C10.18  12.99  9.22  12.51  7.72  11.93C7.3  11.74 7.3  11.45  7.72  11.35C10.66  10.5  11.28  9.39  12.44  7.32z',0]],lindung:[['#0fcfff','#3fd2ff',SEG6(3.33),.1],['#5cdcff','#a8e8ff',SEG6(2.5),0]],
  larang:[['#f23e44','#f28593','M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM8.98 7.05A5.8 5.8 0 0 1 16.95 15.02zM15.02 16.95A5.8 5.8 0 0 1 7.05 8.98z',0]]},
 EFN={naik:'Menguat',turun:'Melemah',baik:'Efek baik',buruk:'Efek buruk',medan:'Efek buruk dari Stadium',lindung:'Terlindung',larang:'Dilarang'},EFT={},
 efSvg=k=>`<svg class="efi" viewBox="0 0 24 24" role="img" aria-label="${EFN[k]}"><circle cx="12" cy="12" r="11.6" fill="#f8fafc"/>${EFP[k].map(([a,b,d,w],i)=>`<defs><linearGradient id="ef-${k}${i}" gradientUnits="userSpaceOnUse" x1="0" y1="4" x2="0" y2="20"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><path d="${d}" fill="url(#ef-${k}${i})" stroke="url(#ef-${k}${i})" stroke-width="${w}" stroke-linejoin="round"/>`).join('')}</svg>`,
 cakram=(x,c)=>{x.scale(7,7);x.translate(1.7,1.4);x.save();x.shadowColor='rgb(15 23 42/.5)';x.shadowBlur=9;x.shadowOffsetX=3;x.shadowOffsetY=5;x.fillStyle=c;x.beginPath();x.arc(12,12,11.6,0,7);x.fill();x.restore()},
 efTex=k=>EFT[k]||(EFT[k]=ctex(192,192,x=>{cakram(x,'#f8fafc');
  for(const[a,b,d,w]of EFP[k]){const g=x.createLinearGradient(0,4,0,20),P=new Path2D(d);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=x.strokeStyle=g;x.fill(P);if(w){x.lineWidth=w;x.lineJoin='round';x.stroke(P)}}})),   // tepi kanvas 1,7 satuan: tempat bayangan
 efMesh=(p,s)=>{const m=new THREE.Mesh(PG,new THREE.MeshBasicMaterial({transparent:true,depthWrite:false}));m.userData.s=s;m.scale.set(s,s,1);p.add(m);return m},
 EFX=.42,EFY=.34,EFS=.31,   // letak & garis tengah ikon di kartu (lokal: lebar kartu = 1), di bawah panel HP, tepi kanan
 EFD={p:null,o:null},efDi=sd=>{const m=sd==='p'?1:-1,a=LAY.act(1);return LAYMODE?[2.45*m,1.9*m,innerHeight<520?.8:.62]:[(a[2]/2+LAY.kx(m)-LAY.ks()/2)/2*m,(a[1]+.7*a[2]-.36)*m,.68]};   // ikon sisi: di antara Pokémon Bertarung dan Deck
let EFSAMPAI=0;   // sampai kapan animasi efek berjalan (ditunggu FX.settle)
/* memasang Energi (FX.energy). ENBLM = Energi yang bolanya belum boleh tampak, ENMULAI = paling cepat kartu berikutnya bergerak, ENSAMPAI = bola terakhir selesai muncul (HP, ikon, dan aura menunggu ini), ENUSAI = efeknya juga selesai */
const ENBLM=new Set();let ENMULAI=0,ENSAMPAI=0,ENUSAI=0,BARU=-1e9,ASAL=new Map();   // ASAL: id kartu di Trash dan Deck → [x,z,ukuran,terbuka], dari sync terakhir. BARU: saat terakhir ada kartu keluar dari Deck
/* daftar efek berubah: pasang ikonnya; yang baru: cahaya (hanya naik/turun), ikon membesar lalu menciut ke tempatnya, dan artinya sebagai pesan */
function efBaru(o,L,t0,tx,cahaya){const now=performance.now();EFSAMPAI=Math.max(EFSAMPAI,t0+(RMO?300:1500));
 const mulai=()=>{say(tx,2600);if(cahaya&&!RMO)cahaya()};t0>now+20?setTimeout(mulai,t0-now):mulai();ikMuncul(o,[...new Set(L.map(e=>e.ic))],t0+(cahaya?380:0))}
const efDaftar=(o,L)=>{const k=efTeks(L);if(o.ek===k)return null;const lama=o.el;o.ek=k;o.el=L;o.ei=[...new Set(L.map(e=>e.ic))];return lama?L.filter(e=>!lama.some(q=>q.t===e.t&&q.st===e.st&&q.b===e.b)):[]};
function efPasang(o,mon,it){const lama=o.ei||[],baru=efDaftar(o,efekMon(mon));if(!baru)return;const pergi=lama.filter(k=>!o.ei.includes(k));if(pergi.length)ikLepas(o,pergi);
 if(!baru.length)return;const c=baru.find(e=>e.ic==='naik'||e.ic==='turun');efBaru(o,baru,Math.max(performance.now(),o.hold||0,ENSAMPAI)+(baru.some(e=>/^HP/.test(e.t))?500:120),`${cname(mon.card)}: ${efTeks(baru,'. ')}`,c&&(()=>{const T=LI.get(it.id);if(T)cahayaDaya(T,c.ic==='naik')}))}   // HP dari Tool: sesudah kartunya masuk ke kotak
/* efek satu sisi: aura di tiap Pokémon yang baru terkena (Bertarung dan Cadangan), seperti sasaran per Pokémon di TCG Pocket (ContinuousEffectDiff.GetValidOperationTargets). o.K = efek → Pokémon yang sudah kena.
   Efeknya sudah lama tetapi Pokémonnya baru: auranya saja, tanpa pesan */
const sinarDaya=A=>{for(const[m,naik]of A){const T=[...LI.values()].find(i=>i.mon===m);if(T)cahayaDaya(T,naik)}};
function efKena(o,L){const lama=o.K,A=new Map();o.K=new Map();for(const e of L)if(e.ic==='naik'||e.ic==='turun'){const k=e.b||e.st+e.t,d=lama&&lama.get(k)||[];o.K.set(k,e.K);if(lama)for(const m of e.K)if(!d.includes(m)&&!A.has(m))A.set(m,e.ic==='naik')}return A}
function efSisi(){let pesan=null;for(const sd of['p','o']){const o=EFD[sd]||(EFD[sd]={}),L=G.phase==='setup'?[]:efekSisi(sd),A=efKena(o,L),baru=efDaftar(o,L),[x,z,s]=efDi(sd),mulai=Math.max(performance.now()+700,ENSAMPAI);if(!o.em){o.em=efMesh(scene,s);o.em.rotation.x=-Math.PI/2}
  o.em.userData.s=s;o.em.position.set(x,.03,z);if(!baru||!baru.length){if(baru)o.em.scale.set(s,s,1);if(A.size&&!RMO)setTimeout(sinarDaya,mulai-performance.now(),A);continue}const tx=efTeks(baru,'. ');efBaru(o,baru,mulai,baru[0].st?tx:`${who(sd)}: ${tx}`,A.size&&(()=>sinarDaya(A)));if(tx===pesan)continue;pesan=tx}}   // 0,7 dtk: sesudah kartu Stadium/Trainer mendarat
/* satu tempat ikon, seperti BattleCardHudStatusEffectView TCG Pocket: Kondisi Khusus dan efek bergantian di sana, 1,5 dtk per ikon (_intervalTime), mulai dari yang terakhir timbul.
   o.tiba[k] = saat ikon k timbul, o.lepas = sampai kapan tempatnya dipakai ikon yang sedang lepas, o.ik = ikon yang sedang bergiliran */
function efGanti(now){const g=o=>{const m=o&&o.em;if(!m)return;const T=o.tiba||{},ada=o.ik||[],I=o.ik=[...(o.bset||[]),...(o.ei||[])].filter(k=>!(T[k]>now)||ada.includes(k));m.visible=I.length>0&&!(o.lepas>now);if(!m.visible)return;
  const w=k=>T[k]||0,a=I.reduce((p,k,i)=>w(k)>w(I[p])?i:p,0),t=ikTex(I[(a+Math.max(0,Math.floor((now-w(I[a]))/1500)))%I.length]);if(m.material.map!==t){m.material.map=t;m.material.needsUpdate=true}};for(const o of OV.values())g(o);g(EFD.p);g(EFD.o)}
/* efek di titik papan x,z: teks tooltip */
function efTip(x,z){if(UI.mt&&Math.hypot(x,z)<.7)return mulTip();for(const sd of['p','o']){const o=EFD[sd],[a,b,s]=efDi(sd);if(o&&o.el&&o.el.length&&Math.hypot(x-a,z-b)<s*.6)return efTeks(o.el)}
 for(const[id,o]of OV){const T=LI.get(id);if(T&&Math.hypot(x-T.x-EFX*T.s,z-T.z+EFY*T.s)<EFS*.6*T.s){const s=[...(o.bset||[]).map(k=>`${CONDN[k]}: ${ISTILAH.find(q=>q[1]===CONDN[k])[2]}`),efTeks(o.el||[])].filter(Boolean).join('\n');if(s)return s}}return''}
const TBW=.32,TBH=.226,TBXY=i=>[-.43,.14-i*.3],TBG=(()=>{const g=new THREE.PlaneGeometry(TBW,TBH),u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,.19+u.getX(i)*.62,.52+u.getY(i)*.313);return g})(),
 TBL=.1,TBP=new THREE.PlaneGeometry(TBW+2*TBL,TBH+2*TBL),TBT=ctex((TBW+2*TBL)*640|0,(TBH+2*TBL)*640|0,(x,w,h)=>{const u=640,k=(p,r)=>rr(x,(TBL-p)*u,(TBL-p)*u,(TBW+2*p)*u,(TBH+2*p)*u,r*u),g=x.createLinearGradient(0,0,w*.8,h);   // bingkai: bayangan, garis perak, lalu lubang untuk gambarnya
  [[.15,'#ffffff'],[.38,'#a3acb8'],[.52,'#f7f9fb'],[.72,'#8b95a3'],[.9,'#e3e7ec']].forEach(q=>g.addColorStop(...q));x.fillStyle=g;x.save();x.shadowColor='rgb(0 0 0/.6)';x.shadowBlur=26;x.shadowOffsetY=11;k(.024,.046);x.fill();x.restore();k(.024,.046);x.fill();
  x.lineWidth=2;x.strokeStyle='rgb(38 44 54/.55)';k(.024,.046);x.stroke();x.globalCompositeOperation='destination-out';x.fillStyle='#000';k(-.004,.02);x.fill();x.globalCompositeOperation='source-over';k(-.004,.02);x.stroke()});
function toolBox(c,i){const g=new THREE.Group(),p=new THREE.Mesh(TBG,new THREE.MeshBasicMaterial({map:cardTex(c),transparent:true,depthWrite:false}));b=new THREE.Mesh(TBP,new THREE.MeshBasicMaterial({map:TBT,transparent:true,depthWrite:false}));b.position.z=.006;g.add(p,b);g.position.set(...TBXY(i),.05);return g}
/* kotak Tool muncul (a: 0→1) atau hilang (1→0): membesar sambil memudar masuk, mengecil sambil memudar keluar */
function tbGerak(b,t0,dur,a,z){const set=v=>{b.scale.setScalar(.55+.45*(z?bkOut(v):v));for(const c of b.children)c.material.opacity=Math.min(1,v*1.6)};set(a);FXL.push({o:new THREE.Object3D(),t0,dur,upd(p){if(p>=0)set(z?p:1-p)}});setTimeout(()=>z?set(1):b.parent&&b.parent.remove(b),t0+dur-performance.now())}
const ETC={D:'#4c3b7a',P:'#9333ea',R:'#dc2626',C:'#64748b',G:'#16a34a',F:'#b45309',W:'#0284c7'};
const pillCache={};const pillTex=(t,c)=>pillCache[t+c]||(pillCache[t+c]=ctex(256,96,(x,w,h)=>{rr(x,4,4,w-8,h-8,40);x.fillStyle=c;x.fill();x.lineWidth=6;x.strokeStyle='#fff';x.stroke();x.fillStyle='#fff';x.font='900 46px '+FONT;x.textAlign='center';x.textBaseline='middle';x.shadowColor='#0008';x.shadowBlur=4;x.fillText(t,w/2,h/2+3,w-24)}));
/* damage counter ala kartu fisik: 10 kuning (kecil), 50 oranye, 100 merah (terbesar); 5×10 selalu digabung jadi 50 (coinsFor) */
const coinTex={};const coinT=v=>coinTex[v]||(coinTex[v]=ctex(128,128,(x,w,h)=>{const g=x.createRadialGradient(54,50,6,64,64,62);const c=v===100?['#fca5a5','#b91c1c']:v===50?['#fdba74','#ea580c']:['#fef08a','#d99a06'];g.addColorStop(0,c[0]);g.addColorStop(1,c[1]);
 x.shadowColor='#0007';x.shadowBlur=6;x.shadowOffsetY=3;x.fillStyle=g;x.beginPath();x.arc(64,62,56,0,7);x.fill();x.shadowColor='transparent';x.lineWidth=6;x.strokeStyle='#fff';x.stroke();
 x.fillStyle='#fff';x.strokeStyle='#0009';x.lineWidth=7;x.lineJoin='round';x.font='900 '+(v>=100?50:62)+'px '+FONT;x.textAlign='center';x.textBaseline='middle';x.strokeText(v,64,66);x.fillText(v,64,66)}));
const CG=new THREE.CircleGeometry(.5,28),PG=new THREE.PlaneGeometry(1,1),COINR={10:.17,50:.21,100:.25};
const coinsFor=d=>{const r=[];while(d>=100){r.push(100);d-=100}while(d>=50){r.push(50);d-=50}while(d>=10){r.push(10);d-=10}return r};
const tokXY=(i,tl)=>{const r=(i/5)|0;return[tl?-.18+i%5*.14+(r%2?.07:0):-.36+i%5*.18+(r%2?.09:0),.12-r*.17]};   // posisi lokal token damage ke-i di kartu: baris berisi 5, di kanan kotak Tool bila ada (tl)
/* panel HP di pojok kanan atas kartu: angka besar menyembul di atas kartu, bar tebal, ikon tipe; latar = warna bingkai kartu.
   HP berubah: angka menghitung naik/turun dgn ▲ hijau / ▼ merah, jejak merah muda menyusul bar yang turun, hijau muda mendahului saat pulih */
const ICT={},TYC2={G:'#22c55e',W:'#0ea5e9',F:'#b45309',L:'#facc15',M:'#9ca3af',N:'#7c3aed',D:'#3b2f5c',P:'#a855f7',R:'#ef4444',C:'#e5e7eb'};
const iconImg=src=>{if(!ICT[src]){const im=new Image();im.onload=()=>{for(const o of OV.values())if(o.ty&&ICONS.type[o.ty]===src)drawHp(o)};im.src=src;ICT[src]=im}return ICT[src]};
const HPW=544,HPH=352,HPT=96,HPK=1.7,HPA=.87;   // HPA: di Pokémon Bertarung lebih kecil, supaya angka dan barnya sebanding dengan TCG Pocket (dibanding lebar kartu).
// kanvas digambar 1024 px/unit, dipasang ×HPK (lebih besar dari contoh agar terbaca di HP); panel x 42-416, y 102-227 (+HPT): pojok kanan atasnya = pojok kartu, sisa kanvas atas/kanan untuk angka besar & ▲/▼
const hsl=([r,g,b])=>{const M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m,l=(M+m)/510,h=!d?0:M===r?(g-b)/d%6:M===g?(b-r)/d+2:(r-g)/d+4;return[h*60,d?d/255/(1-Math.abs(2*l-1)):0,l]},
 mixc=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),rgb=c=>`rgb(${c.map(Math.round)})`,W3=[255,255,255],
 BARC={g:[[146,228,144],[116,208,116]],y:[[232,212,152],[214,188,120]],r:[[230,108,106],[204,80,80]],k:[[190,195,202],[128,134,144]]},
 NUMC={up:[[170,255,204],[104,232,158]],dn:[[255,156,140],[236,98,84]]};
/* warna bingkai = kelompok warna terbanyak di baris HP gambar kartu (teks hampir hitam/putih dilewati), digelapkan seperti contoh (L×.65);
   kartu hampir putih jadi abu netral. Gambar belum termuat: null (digambar ulang oleh cardTex); kanvas ter-taint/kosong: warna cadangan */
const FRC={};
function frameCol(img){if(img in FRC)return FRC[img];const im=TX[img]&&TX[img].image;if(!im)return null;
 try{const w=im.width,h=im.height,sw=w*.255|0,sh=h*.05|0,x=document.createElement('canvas').getContext('2d');x.canvas.width=sw;x.canvas.height=sh;x.drawImage(im,w*.7,h*.03,sw,sh,0,0,sw,sh);
  const d=x.getImageData(0,0,sw,sh).data,B={};let b=null;
  for(let i=0;i<d.length;i+=4){const l=Math.max(d[i],d[i+1],d[i+2])+Math.min(d[i],d[i+1],d[i+2]);if(l<60||l>480)continue;
   const k=d[i]>>5<<6|d[i+1]>>5<<3|d[i+2]>>5,q=B[k]||(B[k]=[0,0,0,0]);q[0]++;q[1]+=d[i];q[2]+=d[i+1];q[3]+=d[i+2];if(!b||q[0]>b[0])b=q}
  const[H,S,L]=hsl(b.slice(1).map(v=>v/b[0]));return FRC[img]={h:H,s:S*Math.min(1,(1-L)*4),l:L*.65}}catch(e){return FRC[img]=null}}
function drawHp(o,now=performance.now()){
 const x=o.cx,a=o.a,T=o.hp/o.mx;let n=o.hp,f=T,gf=T,k=0,pop=1;
 if(a&&now<a.t0){n=a.n0;f=a.f0;gf=a.g0}   // ala Pocket: angka damage tampil dulu di tengah kartu, HP baru turun sesudahnya (FX.hit mengisi o.hold)
 else if(a){const t=now-a.t0,p=a.D?Math.min(1,t/a.D):1,e=1-Math.pow(1-p,3),q=a.D?Math.min(1,Math.max(0,(t-450)/450)):1;   // D=0: tanpa gerak (prefers-reduced-motion)
  n=a.n0+(o.hp-a.n0)*e;f=a.f0+(T-a.f0)*e;gf=a.dir<0?Math.max(f,a.g0+(T-a.g0)*q*q*(3-2*q)):a.dir>0?Math.max(f,T):f;
  const u=Math.min(1,t/120),v=Math.min(1,Math.max(0,(t-a.D)/260));o.z=a.D?(a.z0+(1-a.z0)*u*u*(3-2*u))*(1-v*v*(3-2*v)):0;pop=1+.25*o.z;   // angka membesar ×1.25 selama menghitung, lalu kembali
  k=Math.min(1,Math.max(0,1-(t-a.D-1000)/350));if(!k){o.a=null;n=o.hp;f=gf=T}}   // ▲/▼ bertahan 1 dtk lalu memudar
 o.n=n;o.f=f;o.gf=gf;
 const dead=o.hp<=0&&n<.5,bc=BARC[dead?'k':f>.55?'g':f>.28?'y':'r'],P=frameCol(o.img)||{h:205,s:.45,l:.2};
 x.setTransform(1,0,0,1,0,HPT);x.clearRect(0,-HPT,HPW,HPH);
 const pg=x.createRadialGradient(229,200,20,229,170,230);pg.addColorStop(0,`hsl(${P.h},${P.s*100}%,${P.l*112}%)`);pg.addColorStop(1,`hsl(${P.h},${P.s*100}%,${P.l*86}%)`);
 x.save();x.shadowColor='#0009';x.shadowBlur=10;x.shadowOffsetY=3;rr(x,42,102,374,125,30);x.fillStyle=pg;x.fill();x.restore();
 rr(x,66,147,225,36,18);x.fillStyle='#404040';x.fill();   // bar sejajar ikon tipe (pusat y 165), dekat angka
 if(gf>f+.002){rr(x,66,147,Math.max(36,225*gf),36,18);x.fillStyle=a&&a.dir>0?'#c9ffd6':'#ffd9d2';x.fill()}
 if(f>.004){const g=x.createLinearGradient(0,147,0,183);g.addColorStop(0,rgb(bc[0]));g.addColorStop(1,rgb(bc[1]));rr(x,66,147,Math.max(36,225*f),36,18);x.fillStyle=g;x.fill()}
 const src=ICONS.type[o.ty],im=src&&iconImg(src);
 if(im&&im.complete&&im.naturalWidth)x.drawImage(im,305,121,88,88);else{x.fillStyle=TYC2[o.ty]||'#64748b';x.beginPath();x.arc(349,165,44,0,7);x.fill()}
 const s=String(Math.round(n)),dc=a&&a.dir&&now>=a.t0?NUMC[a.dir>0?'up':'dn']:null,b0=dead?[226,228,232]:mixc(W3,bc[0],.18),b1=dead?[176,180,188]:mixc(W3,bc[1],.38);
 x.save();x.font='900 118px '+FONT;x.lineJoin='round';const tw=x.measureText(s).width;x.translate(56+tw*.625,108);x.scale(pop*1.25,pop*1.25);x.translate(-tw/2,0);   // angka ×1.25 (membesar dari tengahnya), dinaikkan agar digit ke-3 tak menabrak ikon tipe
 const g=x.createLinearGradient(0,-86,0,0);g.addColorStop(0,rgb(dc?mixc(b0,dc[0],k):b0));g.addColorStop(1,rgb(dc?mixc(b1,dc[1],k):b1));
 x.save();x.shadowColor='#000a';x.shadowBlur=8;x.shadowOffsetY=4;x.lineWidth=16;x.strokeStyle='#232722';x.strokeText(s,0,0);x.restore();x.fillStyle=g;x.fillText(s,0,0);
 if(dc&&k>0){x.globalAlpha=k;x.translate(tw+8,-84);x.beginPath();if(a.dir>0){x.moveTo(26,-22);x.lineTo(54,24);x.lineTo(-2,24)}else{x.moveTo(-2,-20);x.lineTo(54,-20);x.lineTo(26,26)}x.closePath();
  x.lineWidth=10;x.strokeStyle='#232722';x.stroke();x.fillStyle=rgb(dc[1]);x.fill()}
 x.restore();o.tex.needsUpdate=true}
function updHp(){const now=performance.now();efGanti(now);for(const o of OV.values())if(o.a)drawHp(o,now)}
/* bola Energi ala TCG Live: kubah pipih yang rebah di kartu (setengah elipsoid, tinggi .457 × jari-jari). Tanpa cahaya langsung: kilau, pantulan dan tepi berwarna ala shader EnergyBall TCG Pocket, simbol, dan lukisan Energi Spesial sudah ada di gambarnya
   (assets/icons/bola-*.webp, dilukis tools/bola-energi.mjs; dipakai juga di menu Pokémon) */
const AURAC={D:0x4cc4cf,P:0xe19be0,R:0xff8a6a,C:0xffffff,G:0x7fe070,F:0xfbab4c,W:0x6cd8ff,L:0xffeb6e,M:0xf1f3f5,prism:0xffffff,rocket:0xb04fa8,kabut:0xff5fae,bumerang:0x10b6c9,kaya:0xe8a800,duri:0x5b4dff,penyulut:0xff5a1f,neo:0x9fe05a,legasi:0xe0a040,tumbuh:0x7fe070,telepati:0xb070e0,bebatuan:0xfbab4c},NT={},
 SG=(()=>{const g=new THREE.SphereGeometry(.115,40,12,0,Math.PI*2,0,Math.PI/2).rotateX(Math.PI/2).scale(1,1,.457),p=g.attributes.position,u=g.attributes.uv;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),r=Math.min(1,Math.hypot(x,y)/.115),k=r?.495*(.92*r+.08*r**40)/r/.115:0;u.setXY(i,.5+x*k,.5+y*k)}return g})(),
 ORB_M={},orbM=k=>ORB_M[k]||(ORB_M[k]=new THREE.MeshBasicMaterial({map:Object.assign(TL.load('assets/icons/bola-'+k+'.webp',t=>ren.initTexture(t)),{anisotropy:4})})),
 HALO_T=ctex(128,128,(x,w)=>{const g=x.createRadialGradient(64,64,0,64,64,64);[[0,'#fff0'],[.5,'#fff0'],[.66,'#ffffffd0'],[.8,'#ffffff40'],[1,'#fff0']].forEach(([t,c])=>g.addColorStop(t,c));x.fillStyle=g;x.fillRect(0,0,w,w)}),
 AURA_M={},auraM=k=>AURA_M[k]||(AURA_M[k]=new THREE.SpriteMaterial({map:HALO_T,color:AURAC[k]||0xffffff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})),
 SHAD_M=new THREE.MeshBasicMaterial({map:ctex(64,64,(x,w)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#000c');g.addColorStop(.5,'#0008');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(0,0,w,w)}),transparent:true,depthWrite:false}),SHG=new THREE.PlaneGeometry(.34,.34),
 ORBS_M=new THREE.MeshBasicMaterial({map:ctex(64,64,(x,w)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(.86,'#0007');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(0,0,w,w)}),transparent:true,depthWrite:false}),ORBS_G=new THREE.PlaneGeometry(.262,.262);   // bayangan bola: cakram sedikit lebih lebar dari bolanya, turun sepersepuluh jari-jari
const cntTex=n=>NT[n]||(NT[n]=ctex(128,128,(x)=>{x.beginPath();x.arc(64,64,58,0,7);x.fillStyle='#0f2a43';x.fill();x.lineWidth=8;x.strokeStyle='#fff';x.stroke();x.font=`900 ${n>9?68:90}px `+FONT;x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText(String(n),64,70)}));   // jumlah Energi sejenis (badge)
/* Kondisi Khusus: cakram dua warna ala TCG Pocket, digambar ulang sebagai vektor menurut ukuran ikon aslinya (kotak 106, cakram r 51), berbingkai putih.
   KDP: [warna muda, warna tua, bentuk warna tua, garis warna muda, tebal garis]. Satu gambar untuk papan (tekstur) dan menu (SVG) */
const KDP={poison:['#d480b1','#69308d','M2.1 51C10 51 17.6 58 17.6 68a6 6 0 0 0 12 0V46.8a9.2 9.2 0 0 1 18.4 0V56.5a11 11 0 0 0 22 0V54.5a6 6 0 0 1 12 0V70.5a4 4 0 0 0 8 0V58C90 50 95.5 44.5 102.9 42.5A51 51 0 1 1 2.1 51z'],
 burn:['#f5ad54','#e50012','M7.5 76C8 64 13 54 22.2 47.5C22 55 23.5 62 26.3 67.5C35 64 40 56 39 48C39.2 44 38.8 41 38.3 37.7C58 40 70 52 74.3 71.7C80 67 83 58 81 53.5C80.5 51 80 49 79.2 47.5C90 53 97 63 98.5 76A51 51 0 0 1 7.5 76z'],
 asleep:['#87cee4','#006ebb','M9.6 79.7C24 84 40 82.5 56 74.7C70 67.6 86 65.8 100.5 71.5A51 51 0 0 1 9.6 79.7zM55.3 37.8H78V43.2L65.2 57.6H78V63H55.3V57.6L68.4 43.3H55.3zM29.7 50.2H48.2V56L39 65.5H48.2V71H29.7V65.2L38.7 55.8H29.7z'],
 confused:['#b4d580','#009640','M9.1 79A44 42.3 0 0 1 96.9 79A51 51 0 0 1 9.1 79z','M27.6 97.2Q21.5 91 21.5 82A31.2 31.2 0 0 1 52.7 50.8A29.5 29 0 0 1 82.2 79.8A22.5 21.6 0 0 1 59.7 101.4A23 19.6 0 0 1 36.7 81.8A16 15.5 0 0 1 52.7 66.3A14.1 12.5 0 0 1 66.8 78.8A7.5 8.7 0 0 1 59.3 87.5Q52.6 87 52.3 81.3',4.6],
 paralyzed:['#faee42','#eea800','M3.9 66.8L9.7 64.3 12.2 52.7 24.7 51.8 31.3 41.7 43 45 53 38 63 45 74.7 41.7 81.7 51.8 94.2 52.7 96.7 64.3 102.1 66.8A51 51 0 0 1 3.9 66.8z','M17.2 79.7L21.3 69.7 30.8 70.8 35.8 61.3 45.2 64.7 53 57.2 60.8 64.7 70.2 61.3 75.2 70.8 84.7 69.7 88.8 79.7M29.7 92.2L33 84.3 41 84.7 45.5 77.5 53 80.8 60.5 77.5 65 84.7 73 84.3 76.3 92.2',5]},
 KDK=10.8/51,KDT={},   // KDK: skala kotak 106 ke cakram di kotak 24
 kdSvg=k=>{const[a,b,d,g,w]=KDP[k];return`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#fff"/><g transform="translate(12 12) scale(${KDK}) translate(-53 -53)"><circle cx="53" cy="53" r="51" fill="${a}"/><path d="${d}" fill="${b}"/>${g?`<path d="${g}" fill="none" stroke="${a}" stroke-width="${w}"/>`:''}</g></svg>`},
 kdTex=k=>KDT[k]||(KDT[k]=ctex(192,192,x=>{const[a,b,d,g,w]=KDP[k];cakram(x,'#fff');x.translate(12,12);x.scale(KDK,KDK);x.translate(-53,-53);x.fillStyle=a;x.beginPath();x.arc(53,53,51,0,7);x.fill();x.fillStyle=b;x.fill(new Path2D(d));if(g){x.strokeStyle=a;x.lineWidth=w;x.stroke(new Path2D(g))}})),
 ikTex=k=>KDP[k]?kdTex(k):efTex(k);
/* ikon kondisi timbul dan lepas = klip battle_ui_status_icn_add_effect dan _disappear_effect TCG Pocket: [detik, skala] dan [detik, kepekatan] ikonnya, lalu lingkaran di sekitarnya (cincin putih tipis, tepi luarnya tajam) dan kilat putih di ikonnya. Dipakai Kondisi Khusus dan ikon efek */
const KDA=[[0,.7],[.017,1.12],[.033,1.54],[.05,1.87],[.067,2],[.1,1.96],[.133,1.86],[.167,1.74],[.2,1.64],[.233,1.6],[.567,1.6],[.6,1.43],[.633,1.18],[.667,1.07],[.717,1]],KDR=ctex(128,128,x=>{const g=x.createRadialGradient(64,64,0,64,64,63);for(const[r,a]of[[42,0],[44,.02],[46,.05],[48,.11],[50,.19],[52,.31],[53,.38],[54.2,.38],[55,0]])g.addColorStop(r/55,`rgb(255 255 255/${a})`);x.fillStyle=g;x.fillRect(0,0,128,128)}),KDG=new THREE.CircleGeometry(.42,32);
function ikGerak(b,t0,uk,ukC,alC,kilat,al){const m=(g,q)=>new THREE.Mesh(g,new THREE.MeshBasicMaterial({...q,transparent:true,opacity:0,depthWrite:false})),c=m(PG,{map:KDR}),p=m(KDG,{color:0xffffff});c.position.z=.002;p.position.z=.001;b.add(p,c);
 FXL.push({o:new THREE.Object3D(),t0,dur:800,upd(q){if(q<0)return;const t=q*.8,f=kunci(uk,t),s=b.userData.s*f,o=al?kunci(al,t):1;b.scale.set(s,s,1);b.material.opacity=o;p.material.opacity=o*kunci(kilat,t);c.scale.setScalar(.705*kunci(ukC,t)/f);c.material.opacity=kunci(alC,t)}});   // .705: lingkarannya 40/48 dari cakram ikon
 return()=>{const s=b.userData.s;b.scale.set(s,s,1);b.remove(c,p)}}
/* ikon baru K timbul di tempat ikon o pada t0; menunggu bila tempatnya sedang dipakai ikon lain yang timbul atau lepas. Penutupnya menjaga ukuran bila aplikasi sempat ditinggal */
function ikMuncul(o,K,t0){const now=performance.now(),T=o.tiba||(o.tiba={});if(!RMO){const S=o.sibuk=(o.sibuk||[]).filter(x=>x>now-800);let b;while((b=S.find(x=>Math.abs(x-t0)<800))!==undefined)t0=b+801;S.push(t0);
  setTimeout(ikGerak(o.em,t0,KDA,[[0,.7],[.067,2],[.1,2],[.133,2.7],[.65,3]],[[0,0],[.067,1],[.133,1],[.65,0]],[[0,.8],[.067,.3],[.417,0]]),t0-now+800)}
 for(const k of K)T[k]=RMO?now:t0}
/* ikon K lepas: yang sedang tampil berdenyut lalu memudar, sisanya bergiliran lagi sesudahnya */
function ikLepas(o,K){const now=performance.now();if(RMO||o.lepas>now)return;o.lepas=now+600;(o.sibuk||(o.sibuk=[])).push(now-100);const b=efMesh(o.g,EFS);b.position.copy(o.em.position);b.material.map=ikTex(K.find(k=>ikTex(k)===o.em.material.map)||K[0]);
 ikGerak(b,now,[[0,1],[.1,1.3],[.2,1],[.3,1.3],[.4,1],[.5,1.3]],[[.45,1.18],[.483,2.65],[.567,3.29],[.7,3.5]],[[0,0],[.449,0],[.45,1],[.517,.5],[.583,.2],[.7,0]],[[0,0],[.1,.8],[.2,0],[.3,.8],[.4,0],[.483,.8],[.583,0]],[[.4,1],[.467,.7],[.5,.43],[.533,.18],[.6,0]]);setTimeout(()=>o.g.remove(b),800)}
const ROTC=['asleep','confused','paralyzed'];
function orbList(mon){if(mon.en.length<=4)return mon.en.map(e=>[orbKey(e),0,ENBLM.has(e.id)]);const c=new Map();for(const e of mon.en){const k=orbKey(e);c.set(k,(c.get(k)||0)+!ENBLM.has(e.id))}return[...c].map(([k,n])=>[k,n,!n])}   // [gambar, jumlah, belum tampak]
function ovBuild(o,mon){
 if(!o.pill){const c=document.createElement('canvas');c.width=HPW;c.height=HPH;o.cx=c.getContext('2d');o.tex=new THREE.CanvasTexture(c);o.tex.anisotropy=4;o.pill=new THREE.Mesh(PG,new THREE.MeshBasicMaterial({map:o.tex,transparent:true,depthWrite:false}));o.g.add(o.pill);o.sub=new THREE.Group();o.g.add(o.sub);o.em=efMesh(o.g,EFS);o.em.position.set(EFX,EFY,.06)}   // panel .015 di atas kartu: di kamera miring (desktop) tak bergeser dari HP cetak kartu
 const tls=toolsOf(mon),lama=o.tb||{},muncul=o.tt||(o.tt={});if(o.tl&&!RMO)for(const t of tls)if(!o.tl.includes(t.id)){const w=muncul[t.id]=Math.max(performance.now(),ENMULAI)+SELIPL;ENMULAI=w+50;ENSAMPAI=Math.max(ENSAMPAI,w+260);EFSAMPAI=Math.max(EFSAMPAI,ENSAMPAI);ENUSAI=Math.max(ENUSAI,w+480);o.hold=Math.max(o.hold||0,ENSAMPAI)}   // Tool baru: diselipkan (tuck), kotaknya muncul, baru HP dan efeknya
 const v=Math.max(0,hp(mon)),mx=maxHp(mon);o.ty=mon.card.type;o.img=mon.card.img;
 if(o.hp===undefined){o.hp=o.n=v;o.mx=mx;o.f=o.gf=v/mx}
 else if(v!==o.hp||mx!==o.mx){o.a={t0:Math.max(performance.now(),o.hold||0),n0:o.n,f0:o.f,g0:o.gf,z0:o.z||0,D:RMO?0:500+Math.min(700,Math.abs(v-o.n)*3),dir:Math.sign(v-o.hp)};o.hp=v;o.mx=mx}
 drawHp(o);
 while(o.sub.children.length)o.sub.remove(o.sub.children[0]);
 const now=performance.now(),cd=o.hold>now&&o.cdmg!=null&&o.cdmg<mon.dmg?o.cdmg:mon.dmg;if(cd!==mon.dmg)setTimeout(()=>{o.key='';sync()},o.hold-now+30);o.cdmg=cd;   // token damage baru muncul saat HP mulai turun
 const bd=[];if(mon.sp)bd.push(mon.sp);if(mon.poison)bd.push('poison');if(mon.burn)bd.push('burn');
 const cg=M.get(mon.id);
 const baru=o.bset?bd.filter(k=>!o.bset.includes(k)):[];if(baru.length)say(`${cname(mon.card)} ${baru.some(k=>ROTC.includes(k))?'sekarang':'terkena'} ${baru.map(k=>CONDN[k]).join(' dan ')}`,2600);
 if(baru.length){ikMuncul(o,baru,now);if(!RMO){EFSAMPAI=Math.max(EFSAMPAI,now+2100);if(UI.pan&&!UI.want)panTahan(1900)}}   // permainan dan kamera menunggu efeknya
 for(const k of baru)if(!RMO){const T=cg&&cg.userData.t,q=T?new THREE.Vector3(T.x,T.y,T.z):cg?cg.position:o.g.position;/* slot tujuan: kartu yang baru ditarik mungkin masih terbang */const i=baru.indexOf(k);kondisiFx(k,cg,q,T?T.s:o.g.scale.x,i*500);if(cg)cg.userData.sh=.9}   // kondisi baru: efeknya (bergantian bila beberapa), kartu bergetar
 const pulih=(o.bset||[]).filter(k=>!bd.includes(k)&&!(ROTC.includes(k)&&bd.some(x=>ROTC.includes(x))));if(pulih.length){ikLepas(o,pulih);if(!RMO){EFSAMPAI=Math.max(EFSAMPAI,now+1700);if(cg)cleanseFx(cg)}   // pulih (bukan diganti kondisi rotasi lain)
  const nm=cname(mon.card)+' pulih dari ';if(!baru.length)susul(nm+pulih.map(k=>CONDN[k]).join(' dan '),nm)}
 o.bset=bd;
 o.tb={};tls.forEach((t,i)=>{const b=o.tb[t.id]=toolBox(t,i);o.sub.add(b);if(muncul[t.id]+260>now)tbGerak(b,Math.max(now,muncul[t.id]),260,0,1)});o.tl=tls.map(t=>t.id);
 if(!RMO)for(const id in lama)if(!o.tb[id]){o.g.add(lama[id]);tbGerak(lama[id],now,180,1,0)}   // Tool dilepas: kotaknya hilang dulu, kartunya terbang ke Trash
 coinsFor(cd).forEach((v,i)=>{const c=new THREE.Mesh(CG,new THREE.MeshBasicMaterial({map:coinT(v),transparent:true,depthWrite:false})),[tx,ty]=tokXY(i,tls.length);c.scale.setScalar(COINR[v]);c.position.set(tx,ty,.03+i*.001);o.sub.add(c)});   // baris berisi 5
 const OL=orbList(mon),st=Math.min(.25,.75/Math.max(1,OL.length-1));OL.forEach(([k,n,blm],i)=>{const px=-.375+i*st,sg=orbMesh(k);sg.visible=!blm;   // >4 kelompok: rapatkan supaya tetap di lebar kartu
sg.userData.slot=i;sg.position.set(px,-.55,0);o.sub.add(sg);
  if(n>1){const q=new THREE.Sprite(new THREE.SpriteMaterial({map:cntTex(n),depthWrite:false}));q.scale.setScalar(.18);q.position.set(.105,.1,.3);q.renderOrder=1;sg.add(q)}})}
/* satu bola Energi di titik 0,0; dipakai overlay & animasi Energi dibuang. Di kartu: bayangan; air=1 (bola terbang): halo cahaya */
function orbMesh(k,air){const sg=new THREE.Group(),b=new THREE.Mesh(SG,orbM(k)),x=air?new THREE.Sprite(auraM(k)):new THREE.Mesh(ORBS_G,ORBS_M);b.position.z=.03;
 if(air){x.position.z=.03;x.scale.setScalar(.36)}else x.position.set(0,-.0115,.02);sg.add(b,x);return sg}
/* Energi/Tool baru menempel: langsung di tempatnya. Energi diselipkan oleh FX.energy; Tool diselipkan di sini dengan gerakan yang sama, lalu kotaknya muncul (ovBuild) */
function tuck(g,it){const P=M.get(it.par.id),o=OV.get(it.par.id),now=performance.now(),w=o&&o.tt&&o.tt[it.id];if(P&&w>now){const t0=w-SELIPL,u=P.userData;g.userData.fly={t0,sx:it.x>.01?-1:1};u.ang=[u.ang&&u.ang[1]>now?u.ang[0]:t0+SELIP[0]-200,t0+SELIPL];return}
 g.scale.setScalar(it.s);g.position.set(it.x,it.y,it.z);g.rotation.set(-Math.PI/2,0,it.rz)}
/* kartu masuk discard/deck: terbang melengkung (bukan lerp lurus); h = tinggi lengkung, up = mendarat terbuka */
const flyTo=(g,t0,h)=>({t0,dur:640,from:g.position.clone(),s0:g.scale.x,r0:g.rotation.x,z0:g.rotation.z,h});
function flyStep(g,f,now,x,y,z,s,up){const p=(now-f.t0)/f.dur;if(p<0)return false;const q=Math.min(1,p),e=q<.5?4*q*q*q:1-Math.pow(-2*q+2,3)/2;
 g.position.set(f.from.x+(x-f.from.x)*e,f.from.y+(y-f.from.y)*e+Math.sin(Math.PI*q)*f.h,f.from.z+(z-f.from.z)*e);g.scale.setScalar(f.s0+(s-f.s0)*e);
 g.rotation.x=f.r0+((up?-Math.PI/2:Math.PI/2)-f.r0)*e;g.rotation.z=f.z0*(1-e)+Math.sin(Math.PI*q)*.35;return q>=1}
/* Energi diselipkan dari samping (user): kartunya memudar di tempat asalnya, lalu tampak lagi saat ±3/4-nya sudah di bawah Pokémon, dan sisanya didorong masuk. Gerak kita sendiri: di TCG Pocket Energi bukan kartu.
   sx = sisi datangnya (selalu yang menghadap tengah layar). Pokémonnya terangkat sedikit (d.ang), jadi kartunya lewat di bawahnya tanpa menembus. ms: [memudar, terbaca, didorong] */
const SELIP=[120,150,330],SELIPL=600,hls=q=>(q=Math.max(0,Math.min(1,q)))*q*(3-2*q);
function selipStep(g,f,now,x,y,z,s){const t=now-f.t0,[a,b,c]=SELIP,d=g.userData,q=hls((t-a-b)/c);if(!d.asli){d.asli=[d.f.material,d.b.material];for(const o of[d.f,d.b])o.material=new THREE.MeshBasicMaterial({map:o.material.map,transparent:true})}
 g.visible=true;d.f.rotation.z=0;d.f.material.opacity=d.b.material.opacity=t<a?1-hls(t/a):hls((t-a)/120);if(t>=a){g.rotation.set(-Math.PI/2,0,d.t.rz);g.scale.setScalar(s);g.position.set(x+f.sx*.32*s*(1-q),.3+(y-.3)*q,z)}
 if(t<a+b+c)return false;[d.f,d.b].forEach((o,i)=>{o.material.dispose();o.material=d.asli[i]});d.asli=null;d.f.rotation.z=d.t.balik?Math.PI:0;g.visible=!d.t.hide;d.rzb=d.t.rz;d.st=0;return true}
function sync(){
 if(!G||!G.p)return;{const a=bmax('p'),b=bmax('o');if(a!==BENCHN[1]||b!==BENCHN[-1]){BENCHN={1:a,'-1':b};drawSlots()}}
 const L=lay(),seen=new Set(),now=performance.now(),fly=[];LI=new Map();
 for(const it of L){seen.add(it.id);LI.set(it.id,it);let g=M.get(it.id),nw=0;
  if(!g){nw=1;if(it.zone!=='dk'&&it.zone!=='pz')BARU=now;g=newCardMesh();M.set(it.id,g);scene.add(g);const m=it.sd==='o'?-1:1,dp=Z.dk(m);g.position.set(dp[0],1.5,dp[1]);g.scale.setScalar(.3);g.rotation.x=Math.PI/2}
  const d=g.userData,pz=nw?null:d.t&&d.t.zone;if(d.die){d.die=0;d.fly=null}d.dest=null;d.t=it;d.id=it.id;g.visible=!it.hide;d.f.rotation.z=it.balik?Math.PI:0;
  if(pz&&pz!==it.zone){d.lift=d.stz=d.st=d.ko=d.big=0;d.off.x=d.off.z=0;if(it.zone==='dis'||it.zone==='dk')d.rzb=0}   // pindah zona: buang sisa efek KO/serangan (dulu kartu discard tetap miring & terangkat)
  if(it.zone==='att'&&pz!=='att'&&!it.hide&&it.up)tuck(g,it);
  if(it.zone==='dis'&&pz!=='dis')fly.push(g);
  const sf=it.up&&it.c,key=sf?'f'+it.c.img:'b';
  if(d.key!==key&&!(d.evoT>now)){d.key=key;d.f.material.map=sf?cardTex(it.c):BACKT;d.f.material.needsUpdate=true}   // evoT: FX.evolve menahan kartu lama
  if(it.n>1){if(!d.bd){d.bd=new THREE.Mesh(LCG,new THREE.MeshBasicMaterial({transparent:true,depthWrite:false}));d.bd.position.set(-.4,.75,.03);d.bd.renderOrder=6;g.add(d.bd)}if(d.bn!==it.n){d.bn=it.n;d.bd.material.map=lencana(it.n);d.bd.material.needsUpdate=true}d.bd.visible=true}else if(d.bd)d.bd.visible=false;
  let px=PX.get(it.id);if(!px){px=new THREE.Mesh(GEO,PXM);px.userData.id=it.id;PX.set(it.id,px);scene.add(px)}
  px.position.set(it.x,it.y,it.z);px.rotation.x=it.up?-Math.PI/2+(it.tilt||0):Math.PI/2;px.scale.setScalar(it.s);px.updateMatrixWorld();
  if(it.mon&&(it.zone==='act'||it.zone==='ben')&&it.up){let o=OV.get(it.id);if(!o){o={g:new THREE.Group(),key:''};o.g.rotation.x=-Math.PI/2;scene.add(o.g);OV.set(it.id,o)}
   o.g.visible=!it.hide;const m=it.mon,k=[m.card.type,hp(m),maxHp(m),m.sp,m.poison,m.burn,m.en.length,m.en.filter(e=>ENBLM.has(e.id)).length,toolsOf(m).map(t=>t.id)].join('|');if(o.key!==k){o.key=k;ovBuild(o,m)}const hk=HPK*(it.zone==='act'?HPA:1)/1024;o.pill.scale.set(HPW*hk,HPH*hk,1);o.pill.position.set(.5+(HPW/2-416)*hk,.7+(102+HPT-HPH/2)*hk,-.03);efPasang(o,m,it)}
  else{const o=OV.get(it.id);if(o)o.g.visible=false}
  cfSync(it.id,it.mon,!!(it.mon&&it.zone==='act'&&it.up))}
 efSisi();
 const dest=ASAL=new Map();for(const sd of['p','o']){const m=sd==='p'?1:-1;for(const c of G[sd].discard)dest.set(c.id,[...Z.dis(m),1]);for(const c of G[sd].deck)dest.set(c.id,[...Z.dk(m),0])}
 let st=0;   // KO: kartu Pokémon dulu, lalu Energi/Tool menyusul satu per satu
 for(const[id,g]of M)if(!seen.has(id)){const d=g.userData;d.dest=dest.get(id)||null;if(!d.die){d.die=1;d.dieT=now;d.f.rotation.z=0;d.fly=d.dest?flyTo(g,now+(st++)*90,d.dest[3]?1.1:.7):null}const q=PX.get(id);if(q){scene.remove(q);PX.delete(id)};const o=OV.get(id);if(o){scene.remove(o.g);OV.delete(id)}cfDrop(id)}
 for(const g of fly)g.userData.fly=flyTo(g,now+(st++)*90,1.1);
 hud()}
const spin=mon=>mon.sp==='asleep'?Math.PI/2:mon.sp==='paralyzed'?-Math.PI/2:mon.sp==='confused'?Math.PI:0;
/* kartu Trainer yang sedang dimainkan: melayang di antara Active & garis tengah, sisi kanan (ala PTCGL di samping Active) */
const playSpot=()=>LAYMODE?[1.6,1,1/Math.tan(ELEV)-.3,1.1]:[1.5,1,1/Math.tan(ELEV),.95];   // kartu Trainer kedua pihak: di garis tengah, kanan bola (HP: di antara bola dan tombol Menu; Stadium di kiri bola). z: kartu terangkat 1 tampak tepat di garis
/* kotak Cadangan sisi sd: [mon|undefined, ...]. Tiap Pokémon punya nomor kotaknya sendiri (mon.bx) dan tetap di situ; S.bench tetap daftar rapat untuk aturan.
   Yang belum bernomor (atau kotaknya sudah hilang): kotak pilihan pemain (UI.bx), kalau tidak ada kotak kosong pertama; Bot memilih acak */
function kotak(sd){const n=BENCHN[sd==='p'?1:-1],isi=Array(n).fill(),baru=G[sd].bench.filter(b=>{if(b.bx<n&&!isi[b.bx]){isi[b.bx]=b;return false}return true});
 for(const b of baru){const K=isi.flatMap((q,i)=>q?[]:[i]);b.bx=!K.length?isi.length:sd==='o'?K[Math.random()*K.length|0]:K.includes(UI.bx)?UI.bx:K[0];if(sd==='p')UI.bx=null;isi[b.bx]=b}
 return isi}
const kotakKosong=sd=>kotak(sd).flatMap((q,i)=>q||i>=BENCHN[sd==='p'?1:-1]?[]:[i]);
function lay(){
 const L=[],add=(id,c,o)=>L.push({id,c,up:1,y:.06,s:1,x:0,z:0,...o});
 for(const sd of['p','o']){
  const S=G[sd],m=sd==='p'?1:-1,hid=G.phase==='setup';
  const mons=[],pergi=UI.amLook?null:UI.amf;if(S.active)mons.push([S.active,Z.act(m),'act']);kotak(sd).forEach((b,i)=>{if(b)mons.push([b,Z.ben(i,m),'ben'])});
  for(const[mon,[x0,z0,s0],zone]of mons){
   const x=x0,z=z0,s=s0,y=.12,rz=spin(mon);   // kartu sumber damage counter tetap di slotnya (koinnya melayang di atasnya, lihat trayPos di ui.js)
   add(mon.id,mon.card,{sd,zone,mon,x,z,s,y,up:!hid,rz,hide:pergi===mon.id});   // pergi: kartunya sedang jadi menu serangan (amTerbang), kotaknya kosong
   const n=mon.en.length,st=Math.min(m<0?.024:.035,.14/Math.max(n,1))*s,hide=UI.lone===mon.id||pergi===mon.id;   // Energi: hanya tepi tipisnya yang terlihat (jenis & jumlahnya sudah ada di bola Energi). lone: sedang menyerang, hanya kartu Pokémon-nya yang tampak
   mon.en.forEach((e,i)=>add(e.id,e,{sd,zone:'att',par:mon,x:x-Math.sin(rz)*m*(i+1)*st,z:z-Math.cos(rz)*m*(i+1)*st,s,y:.09-i*.011,up:!hid,rz,hide,balik:m<0}));   // rz: Tidur/Lumpuh/Pusing memutar seluruh tumpukan, bukan Pokémonnya saja (user 2027-01-01). balik: di sisi Bot yang mengintip tepi bawah kartu; gambarnya diputar 180° supaya yang tampak lis polos, bukan teks hak cipta
   toolsOf(mon).forEach((t,i)=>add(t.id,t,{sd,zone:'att',par:mon,x,z,s,y:.03,up:!hid,rz,hide}))}   // Tool: tepat di bawah Pokémon, yang terlihat kotak gambarnya (toolBox)
  [...S.prizes].sort((a,b)=>!!a.up-!!b.up).forEach((c,i)=>{const[x,z,s]=Z.pri(i,m);add(c.id,c,{sd,zone:'pz',x,z,s,y:.06+i*.003,up:c.up?1:0})});   // Prize tertutup, kecuali yang dibuka efek kartu (Cresselia, Robot Pengganggu): ditaruh paling atas kipas supaya terlihat
  for(let i=0;i<Math.min(4,Math.ceil(S.deck.length/12));i++){const[x,z,s]=Z.dk(m);add('dk'+sd+i,null,{sd,zone:'dk',x,z,s,up:0,y:.06+i*.05})}
  const t=S.discard[S.discard.length-1];if(t){const[x,z,s]=Z.dis(m);add(t.id,t,{sd,zone:'dis',x,z,s})}
  const n=S.hand.length,D=UI.deal&&UI.deal[sd],MU=UI.mull&&UI.mull.sd===sd;
  /* tangan pemain: kartu kembar (kartu & cetakan sama) ditumpuk di satu tempat dengan lencana ×N. Tiap lembar tetap punya posisi sendiri; top = lembar yang disentuh, n = jumlah yang tampak (yang sedang diseret/ditunjukkan tidak dihitung).
     UI.urut = urutan tumpukan yang sudah tampak: tumpukan tetap di tempatnya walau lembar pertamanya dimainkan, kartu baru masuk di ujung kanan */
  if(sd==='p'){const T=new Map(),jenis=c=>c.key+'|'+c.img,sp0=c=>UI.drag&&UI.drag.id===c.id||UI.handHide&&UI.handHide.has(c.id);
   S.hand.forEach((c,i)=>{const k=D||UI.placeOnly?c.id:jenis(c);T.has(k)?T.get(k).push([c,i]):T.set(k,[[c,i]])});
   const P=D?[]:UI.urut||[],r=g=>{const i=P.indexOf(jenis(g[0][0]));return i<0?1e3:i},K=[...T.values()].sort((a,b)=>r(a)-r(b));UI.urut=D?[]:[...new Set(K.map(g=>jenis(g[0][0])))];
   const ng=T.size,sp=Math.min(LAY.hsp,LAY.handW/Math.max(ng-1,1)),buka=ng>7?Math.max(0,.83*LAY.hs-sp):0;let gi=0;   // buka: tambahan jarak antar tumpukan selama jari menyentuh tangan yang penuh (loop, js/ui.js)
   for(const g of K){const ada=g.filter(q=>!sp0(q[0])),top=ada[0]||g[0];let j=0;
    for(const q of g){const[c,i]=q,b=q===top?0:Math.min(++j,2);   // b: lembar di bawahnya mengintip sedikit di kiri atas
     add(c.id,c,{sd,zone:'hand',idx:i,gi,ng,sp,buka,top:top[0].id,n:q===top?ada.length:0,...tumpuk((gi-(ng-1)/2)*sp-b*.05,gi*.03-b*.008,b*.05),tilt:LAY.tilt,dl:D?{t1:D.hold?1e15:D.t0+i*85}:null,hide:MU||!!(UI.handHide&&UI.handHide.has(c.id))})}   // hide: selama ditunjukkan menghadap layar (mulligan, handShow)
    gi++}}
  else{const st=n>1?Math.min(.1,.64/(n-1)):0,R=st&&Math.min(.62*LAY.ohs,(LAY.W-2)/n)/st;   // kartu Bot: kipas ala Pocket, porosnya di luar layar (sisi Bot), kartu tengah paling rendah
   S.hand.forEach((c,i)=>{const a=(i-(n-1)/2)*st,e=i*.02;   // e: lembar berikutnya maju ke arah mata, bukan ke atas (di kamera miring itu tampak seperti tangga)
   const dl=D?{t1:D.hold?1e15:D.t0+i*85}:null;   // kartu Bot: tunggu di deck lalu keluar satu per satu
   add(c.id,c,{sd,zone:'ohand',up:0,x:R*Math.sin(a),z:(LAY.ohandZ||-5)-R*(1-Math.cos(a))+e*Math.cos(LAY.oe),s:LAY.ohs,y:LAY.ohy+e*Math.sin(LAY.oe),rz:-a,dl,hide:MU||!!(UI.handHide&&UI.handHide.has(c.id))})})}}
 if(G.limbo&&UI.limbo&&UI.limbo.c===G.limbo){const l=UI.limbo,P=playSpot(l.sd);add(l.c.id,l.c,{sd:l.sd,zone:'limbo',x:P[0],y:P[1],z:P[2],s:P[3],up:1,hide:l.pos==='hidden'})}
 if(G.stadium){const[x,z,s]=LAY.stad;add(G.stadium.card.id,G.stadium.card,{sd:G.stadium.owner,zone:'stad',x,z,s,y:.1,up:1})}
 if(UI.attach){const ls=UI.attach.list,n=ls.length,sp=Math.min(LAY.hsp,LAY.handW/Math.max(n-1,1)),nk=LAYMODE&&!UI.drag?((1-LAY.hvis)*1.4*LAY.hs+.3)*.6:0;   // Energi dari efek (Akamatsu): menggantikan Kartu Pegangan selama dipasang, tempat dan ukurannya sama. Desktop: muncul sebagian, lalu turun selama satu kartu diseret supaya Cadangan (sasarannya) tidak tertutup
  ls.forEach((c,i)=>{const t=tumpuk((i-(n-1)/2)*sp,i*.03,0);add(c.id,c,{sd:'p',zone:'pend',idx:i,...t,z:t.z-nk,tilt:LAY.tilt,up:1})})}
 return L}
/* ---------- VFX ---------- */
const FXL=[],shufT={p:0,o:0};
function burst(x,z,col,n=40,up=2.2,sz=.16){const geo=new THREE.BufferGeometry(),pos=new Float32Array(n*3),vel=[];for(let i=0;i<n;i++){pos[i*3]=x;pos[i*3+1]=.5;pos[i*3+2]=z;const a=Math.random()*6.28,r=Math.random()*1.6;vel.push([Math.cos(a)*r,Math.random()*up+.6,Math.sin(a)*r])}
 geo.setAttribute('position',new THREE.BufferAttribute(pos,3));const mt=new THREE.PointsMaterial({size:sz,color:col,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}),o=new THREE.Points(geo,mt);scene.add(o);
 FXL.push({o,t0:performance.now(),dur:1100,upd(p){const q=geo.attributes.position;for(let i=0;i<n;i++){q.array[i*3]+=vel[i][0]*.016;q.array[i*3+1]+=vel[i][1]*.016-.02*p;q.array[i*3+2]+=vel[i][2]*.016}q.needsUpdate=true;mt.opacity=1-p}})}
function ring(x,z,col,k=1){const r=new THREE.Mesh(new THREE.RingGeometry(.55,.7,40),new THREE.MeshBasicMaterial({color:col,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));r.rotation.x=-Math.PI/2;r.position.set(x,.2,z);scene.add(r);
 FXL.push({o:r,t0:performance.now(),dur:900,upd(p){r.scale.setScalar((.6+p*3.2)*k);r.material.opacity=1-p}})}
/* bayangan arena selama Pokémon di arena dipilih (Perintah Bos, Mundur, pengganti setelah KO, sasaran serangan; Pocket: BattleInputSelectFieldActionState memasang tirai yang sama, terang = yang boleh dipilih) dan selama kartu, Token Kerusakan, atau Pokémon Cadangan yang maju diseret, ala TCG Pocket (BattleInputHandDragState memasang BattleFieldDirectionCurtainView di semua kotak, kecuali sasarannya): seluruh arena meredup kecuali kotak yang boleh diisi.
   d.tr = yang tetap terang: kotak lepas Trainer di tengah (hw, hh = setengah ukurannya), Pokémon penerima Tool, Energi, atau token, Pokémon yang bisa berevolusi, atau kotak Bertarung untuk yang maju; d.ks = kotak Cadangan kosong. Bisa keduanya (Klinklang).
   Gelap .396 dalam ,2 dtk dan hilang ,17 dtk = tirai Ability Pocket; angka tirai arenanya sendiri tidak terbaca. Bidang berlubang setinggi .55: di atas kartu papan, di bawah kartu tangan. Diskalakan ke arah mata kamera, jadi lubangnya selalu tepat di sasarannya (u.y = tinggi sasarannya: cincin sorot, atau kotak lepas Trainer yang melayang).
   Tepi terang = tepi luar cincin sorot, tidak melebihinya (user 2026-12-31).
   UI.abg = Pokémon yang sedang memakai Ability: arena gelap, kartunya terang (Pocket: BattleTimeline_AbilityCutIn; user 2027-01-01); Tidur/Lumpuh = lubangnya ikut rebah */
const CINCIN=1.14,CINY=.2,CINW=56.5/128*CINCIN,CINH=82.5/180*1.4*CINCIN,CINR=16.5/128*CINCIN;   // cincin sorot: skala terhadap kartu, tinggi dari meja, lalu setengah lebar, setengah tinggi, dan jari-jari sudut tepi luarnya (dari gambar di RG)
const TRA=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0,depthWrite:false}));TRA.rotation.x=-Math.PI/2;TRA.renderOrder=5;TRA.frustumCulled=false;TRA.visible=false;scene.add(TRA);
function tiraiUpd(now){const d=UI.drag,T=d?[...d.tr||[],...d.ks||[]]:[],a=UI.abg&&LI.get(UI.abg),W=a?[Math.sin(a.rz)**2>.5?{...a,hw:CINH*a.s,hh:CINW*a.s}:a]:UI.want&&!UI.wl?UI.want.mons.map(m=>LI.get(m.id)).filter(Boolean):[],K=T.length?T:d&&d.card&&G.phase==='setup'&&d.hi&&d.hi.ok?[d.hi]:W.length?W:null,u=TRA.userData,dt=now-(u.t||now),A=.396,o=TRA.material;u.t=now;
 if(K){u.y=K[0].hw?K[0].y:CINY;const key=K.map(k=>[k.x,k.z,k.s,k.hw]).join('|');if(u.key!==key){u.key=key;const S=new THREE.Shape([[-30,-30],[30,-30],[30,30],[-30,30]].map(p=>new THREE.Vector2(...p)));
  for(const k of K){const w=k.hw||CINW*k.s,h=k.hh||CINH*k.s,r=k.r||CINR*k.s,x=k.x,y=-k.z,H=new THREE.Path();H.absarc(x+w-r,y+h-r,r,0,Math.PI/2);H.absarc(x-w+r,y+h-r,r,Math.PI/2,Math.PI);H.absarc(x-w+r,y-h+r,r,Math.PI,Math.PI*1.5);H.absarc(x+w-r,y-h+r,r,Math.PI*1.5,Math.PI*2);S.holes.push(H)}   // lubang tidak boleh bertumpuk (merusak bentuk bidangnya); cincin di semua tata letak tidak bersentuhan
  TRA.geometry.dispose();TRA.geometry=new THREE.ShapeGeometry(S,6)}}
 o.opacity=RMO?K?A:0:K?Math.min(A,o.opacity+A*dt/200):Math.max(0,o.opacity-A*dt/170);TRA.visible=o.opacity>0;
 if(TRA.visible){const P=cam.position,k=(P.y-.55)/(P.y-u.y);TRA.scale.setScalar(k);TRA.position.set(P.x*(1-k),.55,P.z*(1-k))}}
const RG=(()=>{const t=ctex(128,180,(x)=>{x.shadowColor='#fff';x.shadowBlur=14;rr(x,12,12,104,156,12);x.lineWidth=9;x.strokeStyle='#fff';x.stroke()});
 return Array.from({length:14},()=>{const m=new THREE.Mesh(GEO,new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,color:0xfcd34d}));m.rotation.x=-Math.PI/2;m.visible=false;m.renderOrder=-1;scene.add(m);return m})})();   // cincin sorot: di atas garis slot, di bawah panel HP, tanda kondisi, dan token
/* muka koin (koin 3D penentu giliran & koin overlay ala Pocket): Kepala = bingkai emas, cincin gelap, muka krem + petir; Ekor = koin arang dgn lambang bola timbul */
const coinArt=(h,S=256)=>{const c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),r=S/2,k=S/256;let g=x.createLinearGradient(0,0,S,S);
 (h?[[0,'#fff2a6'],[.5,'#e3a21a'],[1,'#8c5a05']]:[[0,'#c7ccd4'],[.5,'#5d6573'],[1,'#22262d']]).forEach(([t,cl])=>g.addColorStop(t,cl));x.fillStyle=g;x.beginPath();x.arc(r,r,r-1,0,7);x.fill();
 if(h){x.fillStyle='#231c16';x.beginPath();x.arc(r,r,r*.87,0,7);x.fill();g=x.createRadialGradient(r*.8,r*.7,4,r,r,r*.82);g.addColorStop(0,'#fffdf2');g.addColorStop(1,'#efdca8');x.fillStyle=g;x.beginPath();x.arc(r,r,r*.8,0,7);x.fill();
  x.save();x.translate(r,r);x.scale(k,k);x.beginPath();[[14,-74],[-34,6],[-4,6],[-16,74],[38,-12],[6,-12],[24,-74]].forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.lineJoin='round';x.lineWidth=12;x.strokeStyle='#231c16';x.stroke();
  g=x.createLinearGradient(0,-74,0,74);g.addColorStop(0,'#ffe46b');g.addColorStop(1,'#f5a300');x.fillStyle=g;x.fill();x.restore()}
 else{g=x.createRadialGradient(r*.75,r*.65,4,r,r,r*.9);g.addColorStop(0,'#5b6472');g.addColorStop(1,'#15181e');x.fillStyle=g;x.beginPath();x.arc(r,r,r*.9,0,7);x.fill();
  const em=(o,cl)=>{x.strokeStyle=cl;x.lineWidth=10*k;x.beginPath();x.arc(r+o,r+o,r*.5,0,7);x.moveTo(r*.5+o,r+o);x.lineTo(r*.85+o,r+o);x.moveTo(r*1.15+o,r+o);x.lineTo(r*1.5+o,r+o);x.stroke();x.beginPath();x.arc(r+o,r+o,r*.15,0,7);x.stroke()};
  em(2*k,'#0b0d11');em(-1.5*k,'#9aa3af')}
 return c};
/* koin & dadu 3D penentu giliran: gerak dihitung dulu dgn fisika sederhana (lempar dari sisimu, berputar, memantul di meja, koin bergoyang ala Euler disk,
   dadu menggelinding lalu rebah). Hasil dipaksa dgn menukar tekstur sisi yang akhirnya menghadap atas, jadi gerakannya tetap alami */
const rs=a=>(Math.random()*2-1)*a;
const COIN=(()=>{const R=1.05,H=.12,tx=h=>{const t=new THREE.CanvasTexture(coinArt(h,512));t.anisotropy=8;return t},
 edge=ctex(256,16,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#7a4f06');g.addColorStop(.5,'#f2c14e');g.addColorStop(1,'#7a4f06');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#0004';for(let i=0;i<w;i+=4)x.fillRect(i,0,2,h)}),
 ph=(map,c)=>new THREE.MeshPhongMaterial({map,color:c||0xb4b4b4,specular:0x9a7a3a,shininess:70}),HM=ph(tx(1)),TM=ph(tx(0)),m=new THREE.Mesh(new THREE.CylinderGeometry(R,R,H,64),[ph(edge,0xc4c4c4),HM,TM]),g=new THREE.Group(),
 sh=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:SHAD_M.map,transparent:true,depthWrite:false}));
 m.rotation.y=Math.PI/2;sh.rotation.x=-Math.PI/2;g.add(m);g.visible=sh.visible=false;scene.add(g,sh);return{g,m,sh,R,H,HM,TM}})();
function simCoin(){const C=COIN,F=[],dt=1/120;let x=rs(.25),y=.05,z=2.6,vx=rs(.35),vy=10.4+Math.random()*.8,vz=-2.4,th=0,w=(19+Math.random()*7)*(Math.random()<.5?1:-1),b=0,lo=0;
 for(let t=0;t<4;t+=dt){vy-=24*dt;x+=vx*dt;y+=vy*dt;z+=vz*dt;th+=w*dt;lo=y-(C.R*Math.abs(Math.sin(th))+C.H/2*Math.abs(Math.cos(th)));
  if(lo<0){y-=lo;if(vy<0){b++;vy=-vy*.4;vx*=.55;vz*=.5;w=w*.45+rs(3)}}F.push([x,y,z,th,0,0]);if(b>=2&&vy<2&&lo<.03)break}
 const tt=Math.round(th/Math.PI)*Math.PI,a0=th-tt,b0=.16+Math.random()*.06;let ph=Math.random()*6;   // rebah ke sisi terdekat, lalu goyang mengecil sambil berputar makin cepat
 for(let t=0;t<.2;t+=dt){const a=a0*(1-(t/.2)**2);F.push([x,C.R*Math.abs(Math.sin(a))+C.H/2*Math.cos(a),z,tt+a,0,0])}
 for(let t=0;t<1;t+=dt){const be=b0*Math.exp(-t*3.2)*(1-t);ph+=(5+1.4/(be+.03))*dt;F.push([x,C.R*Math.sin(be)+C.H/2*Math.cos(be),z,tt,be,ph])}
 F.push([x,C.H/2,z,tt,0,ph]);return{F,up:Math.round(tt/Math.PI)%2===0}}
const DIE=(()=>{const S=.95,r=.15,geo=new THREE.BoxGeometry(S,S,S,8,8,8),P=geo.attributes.position,v=new THREE.Vector3(),c=new THREE.Vector3(),h=S/2-r;
 for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);c.set(Math.max(-h,Math.min(h,v.x)),Math.max(-h,Math.min(h,v.y)),Math.max(-h,Math.min(h,v.z)));v.sub(c).normalize().multiplyScalar(r).add(c);P.setXYZ(i,v.x,v.y,v.z)}   // sudut membulat
 geo.computeVertexNormals();
 const PIP={1:[[.5,.5]],2:[[.27,.27],[.73,.73]],3:[[.25,.25],[.5,.5],[.75,.75]],4:[[.27,.27],[.73,.27],[.27,.73],[.73,.73]],5:[[.26,.26],[.74,.26],[.5,.5],[.26,.74],[.74,.74]],6:[[.28,.22],[.72,.22],[.28,.5],[.72,.5],[.28,.78],[.72,.78]]},
  F=[0,1,2,3,4,5,6].map(n=>n&&new THREE.MeshPhongMaterial({color:0xc8c8c8,specular:0x222222,shininess:40,map:ctex(256,256,x=>{const g=x.createRadialGradient(110,100,20,128,128,190);g.addColorStop(0,'#fffdf6');g.addColorStop(1,'#ece5d3');x.fillStyle=g;x.fillRect(0,0,256,256);
   PIP[n].forEach(([a,b])=>{const q=x.createRadialGradient(a*256+5,b*256+6,2,a*256,b*256,n===1?30:22);q.addColorStop(0,'#000');q.addColorStop(.75,n===1?'#7f1d1d':'#141821');q.addColorStop(1,'#6b7280');x.fillStyle=q;x.beginPath();x.arc(a*256,b*256,n===1?28:21,0,7);x.fill()})})})),   // titik cekung; angka 1 merah tua
  m=new THREE.Mesh(geo,[1,6,2,5,3,4].map(n=>F[n])),sh=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:SHAD_M.map,transparent:true,depthWrite:false}));
 sh.rotation.x=-Math.PI/2;m.visible=sh.visible=false;scene.add(m,sh);return{m,sh,S,F}})();
/* dadu dalam pertandingan: dadu & fisika yang sama dengan penentuan jalan duluan, satu per lemparan; LAP = lapisan gelap di atas kartu tempat dadunya bergulir */
const DADU=[DIE],dadu=i=>{if(!DADU[i]){const m=DIE.m.clone(),sh=DIE.sh.clone();sh.material=sh.material.clone();scene.add(m,sh);DADU[i]={...DIE,m,sh}}return DADU[i]},LAPY=.5,
 LAP=(()=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(80,80),new THREE.MeshBasicMaterial({color:0x0a0b0f,transparent:true,opacity:0,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=LAPY;m.renderOrder=90;m.visible=false;scene.add(m);return m})(),
 daduTutup=()=>{for(const D of DADU)D.m.visible=D.sh.visible=false;LAP.visible=false;LAP.material.opacity=0};
function simDie(v,D=DIE){const F=[],dt=1/120,h=D.S/2*.94,q=new THREE.Quaternion().setFromEuler(new THREE.Euler(rs(3),rs(3),rs(3))),w=new THREE.Vector3(rs(9),rs(5),rs(9)),p=new THREE.Vector3(rs(.5),1.1,3.2),vl=new THREE.Vector3(rs(.9),4.2,-4.2),
  C=[-1,1].flatMap(a=>[-1,1].flatMap(b=>[-1,1].map(c=>new THREE.Vector3(a*h,b*h,c*h)))),tmp=new THREE.Vector3(),dq=new THREE.Quaternion();let b=0;
 for(let t=0;t<4;t+=dt){vl.y-=22*dt;p.addScaledVector(vl,dt);const wl=w.length();if(wl>1e-4){dq.setFromAxisAngle(tmp.copy(w).divideScalar(wl),wl*dt);q.premultiply(dq)}
  let lo=1e9;for(const c of C){const y=tmp.copy(c).applyQuaternion(q).y+p.y;if(y<lo)lo=y}
  if(lo<0){p.y-=lo;if(vl.y<0){b++;vl.y=-vl.y*.36;vl.x*=.7;vl.z*=.7;w.multiplyScalar(.55).add(tmp.set(vl.z,rs(2),-vl.x).multiplyScalar(2.2/D.S))}}   // memantul + menggelinding searah gerak
  F.push([p.x,p.y,p.z,q.x,q.y,q.z,q.w]);if(b>=3&&vl.length()<1.1&&lo<.02)break}
 const used=[],ax=[new THREE.Vector3(1,0,0),new THREE.Vector3(0,1,0)].map(a=>{a.applyQuaternion(q);let i=-1;for(let k=0;k<3;k++)if(!used.includes(k)&&(i<0||Math.abs(a.getComponent(k))>Math.abs(a.getComponent(i))))i=k;used.push(i);return new THREE.Vector3().setComponent(i,Math.sign(a.getComponent(i))||1)});   // rebah ke orientasi tegak lurus terdekat (sumbu tak boleh kembar)
 ax.push(new THREE.Vector3().crossVectors(ax[0],ax[1]));const qt=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(...ax)),q0=q.clone(),y0=p.y;
 for(let t=0;t<.45;t+=dt){const e=1-Math.pow(1-t/.45,3);q.copy(q0).slerp(qt,e);p.x+=vl.x*dt*(1-e);p.z+=vl.z*dt*(1-e);F.push([p.x,y0+(D.S/2-y0)*e,p.z,q.x,q.y,q.z,q.w])}
 const N=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],top=N.findIndex(n=>new THREE.Vector3(...n).applyQuaternion(qt).y>.9),rest=[1,2,3].filter(a=>a!==Math.min(v,7-v)).sort(()=>Math.random()-.5),vals=[];
 vals[top]=v;vals[top^1]=7-v;[0,1,2].filter(k=>k!==top>>1).forEach((k,j)=>{const a=rest[j],f=Math.random()<.5;vals[2*k]=f?a:7-a;vals[2*k+1]=f?7-a:a});   // sisi atas = hasil, sisi berlawanan berjumlah 7
 D.m.material=vals.map(n=>DIE.F[n]);return F}
let CS=null,DS=null;
const XA=new THREE.Vector3(1,0,0),TA=new THREE.Vector3(),QB=new THREE.Quaternion();
function poseShadow(sh,x,y,z,r){sh.position.set(x,.013,z);sh.scale.setScalar(r*(1+y*.35));sh.material.opacity=.62/(1+y*.9)}
function coinPose(f){const C=COIN;C.g.position.set(f[0],f[1],f[2]);C.g.quaternion.setFromAxisAngle(XA,f[3]);if(f[4])C.g.quaternion.premultiply(QB.setFromAxisAngle(TA.set(Math.cos(f[5]),0,-Math.sin(f[5])),f[4]));poseShadow(C.sh,f[0],f[1],f[2],C.R*2.7)}
function diePose(f,D=DIE,o){const k=o?o.k:1,x=f[0]+(o?o.x:0),y=f[1]*k,z=f[2]+(o?o.z:0),l=o?LAPY:0;D.m.position.set(x,y+l,z);D.m.scale.setScalar(k);D.m.quaternion.set(f[3],f[4],f[5],f[6]);if(o&&o.m){const d=cam.getWorldDirection(TA);D.m.quaternion.premultiply(QB.setFromAxisAngle(XA,o.m*.8*Math.atan2(-d.z,-d.y)))}   // sudah rebah: sisi atas (hasilnya) ditengadahkan ke kamera
 poseShadow(D.sh,x,y,z,D.S*2.3*k);D.sh.position.y+=l;D.sh.renderOrder=o?91:0}   // o: geser & skala untuk lemparan dalam pertandingan (di atas LAP)
/* ---------- VFX kondisi khusus ---------- */
const STX={};const stex=k=>STX[k]||(STX[k]=ctex(64,64,(x)=>{
 if(k==='flame'){const g=x.createRadialGradient(32,40,2,32,36,30);g.addColorStop(0,'#fff');g.addColorStop(.35,'#ffd24a');g.addColorStop(.7,'#ff6a00aa');g.addColorStop(1,'#f000');x.fillStyle=g;x.beginPath();x.moveTo(32,2);x.quadraticCurveTo(58,34,44,54);x.quadraticCurveTo(32,66,20,54);x.quadraticCurveTo(6,34,32,2);x.fill()}
 else{x.fillStyle='#fff';x.beginPath();for(let i=0;i<10;i++){const r=i%2?11:28,a=-Math.PI/2+i*Math.PI/5;x.lineTo(32+Math.cos(a)*r,32+Math.sin(a)*r)}x.closePath();x.fill()}}));
/* sisa yang menyala terus sesudah kondisiFx: simbol yang sama, sedikit dan tenang, supaya kartunya terbaca */
const EMK={poison:{tex:'lendir',n:7,size:.2,rate:.3},burn:{tex:'lidah',n:9,size:.34,rate:.7},asleep:{tex:'huruf',n:4,size:.36,rate:.22},confused:{tex:'uzu',n:3,size:.34,rate:.4},paralyzed:{tex:'zig',n:5,size:.4,rate:2.4}},
 STC={poison:0x9333ea,burn:0xf97316,asleep:0x1e3a8a,confused:0x16a34a,paralyzed:0xfacc15};   // warna tint & bingkai kartu per kondisi
const CF=new Map();
function mkEm(kind){const k=EMK[kind],n=k.n,geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));geo.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*4).fill(1),4));   // 4 angka: warna + tembus pandang tiap titik
 const p=new THREE.Points(geo,new THREE.PointsMaterial({size:k.size,map:bt(k.tex,kind),vertexColors:true,transparent:true,depthWrite:false}));p.frustumCulled=false;scene.add(p);
 const o={p,kind,t0:performance.now(),seed:Array.from({length:n},()=>[Math.random(),Math.random(),Math.random()])};   // t0: aura memudar masuk (cfUpdate)
 if(kind==='paralyzed'){const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(3*2*8*3),3));o.bolt=new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0xfff27a,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));o.bolt.frustumCulled=false;scene.add(o.bolt)}
 return o}
/* per kartu berkondisi: emitter partikel per kondisi + tint warna di atas gambar kartu + bingkai bercahaya (warna bergantian bila >1 kondisi) */
const cfVis=()=>{const t=new THREE.Mesh(GEO,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false})),f=new THREE.Mesh(GEO,new THREE.MeshBasicMaterial({map:RG[0].material.map,color:0xffffff,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));t.renderOrder=f.renderOrder=-.5;scene.add(t,f);return{t,f}};   // -.5: di bawah panel HP, ikon, dan token, supaya warnanya tidak ikut pudar
function cfSync(id,mon,on){   // kondisi yang hilang tak langsung dihapus: memudar keluar (out) di cfUpdate
 let cf=CF.get(id);const want=[],now=performance.now();if(on){if(mon.sp)want.push(mon.sp);if(mon.poison)want.push('poison');if(mon.burn)want.push('burn')}
 if(!cf){if(!want.length)return;cf={};CF.set(id,cf)}
 for(const k of Object.keys(cf))if(k!=='_v'){if(want.includes(k))cf[k].out=0;else if(!cf[k].out)cf[k].out=now}
 for(const k of want)if(!cf[k])cf[k]=mkEm(k);
 if(want.length){if(!cf._v)cf._v={...cfVis(),t0:now};cf._v.out=0}else if(cf._v&&!cf._v.out)cf._v.out=now}
function cfDrop(id){const cf=CF.get(id);if(!cf)return;for(const k of Object.keys(cf)){if(k==='_v'){scene.remove(cf._v.t,cf._v.f);continue}scene.remove(cf[k].p);if(cf[k].bolt)scene.remove(cf[k].bolt)}CF.delete(id)}
function cfUpdate(t){
 for(const[id,cf]of CF){const g=M.get(id);if(!g)continue;const s=g.scale.x,P=g.position,ada=!LI.get(id)?.hide;for(const k in cf)for(const o of k==='_v'?[cf._v.t,cf._v.f]:[cf[k].p])o.visible=ada;   // kartunya sedang jadi menu serangan: efeknya ikut hilang dari kotaknya, tanpa diulang dari awal
  const now=performance.now(),gone=x=>x.out?Math.max(0,1-(now-x.out)/(RMO?1:700)):1;   // memudar keluar setelah pulih
  for(const k of Object.keys(cf))if(k!=='_v'&&cf[k].out&&!gone(cf[k])){scene.remove(cf[k].p);if(cf[k].bolt)scene.remove(cf[k].bolt);delete cf[k]}
  if(cf._v&&cf._v.out&&!gone(cf._v)){scene.remove(cf._v.t,cf._v.f);delete cf._v}
  const V=cf._v,ks=Object.keys(cf).filter(k=>k!=='_v'),kv=ks.filter(k=>!cf[k].out),kl=kv.length?kv:ks;
  if(!ks.length&&!V){CF.delete(id);continue}
  if(V&&kl.length){const k=kl[Math.floor(t/1.4)%kl.length],fd=(RMO?1:Math.min(1,(now-V.t0)/1200))*gone(V),pl=.5+.5*Math.sin(t*3.2),fl=k==='paralyzed'&&Math.floor(t*14)%5===0?.4:1;
   V.t.material.color.setHex(STC[k]);V.t.position.set(P.x,P.y+.006,P.z);V.t.rotation.copy(g.rotation);V.t.scale.copy(g.scale);V.t.material.opacity=fd*fl*(k==='asleep'?.34+.08*pl:.16+.12*pl);   // tint: kartu jelas berwarna kondisi
   V.f.material.color.setHex(STC[k]===0x1e3a8a?0x60a5fa:STC[k]);V.f.position.set(P.x,P.y+.012,P.z);V.f.rotation.copy(g.rotation);V.f.scale.copy(g.scale).multiplyScalar(1.12+.02*pl);V.f.material.opacity=fd*fl*(.55+.4*pl)}   // bingkai bercahaya berdenyut
  for(const kind of ks){const em=cf[kind],K=EMK[kind],pos=em.p.geometry.attributes.position,col=em.p.geometry.attributes.color,n=K.n,fd=(RMO?1:Math.min(1,(now-em.t0)/1800)**2)*gone(em);
   for(let i=0;i<n;i++){const[a,b,c]=em.seed[i],ph=(t*K.rate+i/n)%1;let x=0,y=0,z=0,f=1;
    if(kind==='poison'){x=(a-.5)*.95;z=(b-.5)*1.35;y=.1+ph*.85;f=Math.sin(Math.PI*ph);x+=Math.sin(t*3+i)*.05}
    else if(kind==='burn'){x=(a-.5)*.85+Math.sin(t*8+i)*.04;z=.5+b*.2;y=.08+ph*.8;f=Math.min(1,(1-ph)*1.4)}
    else if(kind==='asleep'){x=.3+ph*.55+(a-.5)*.1;z=-.45-ph*.25;y=.25+ph*1.05;f=Math.sin(Math.PI*ph)}
    else if(kind==='confused'){const an=t*2.6+i*Math.PI*2/n;x=Math.cos(an)*.5;z=-.62+Math.sin(an)*.16;y=.5+Math.sin(an)*.08}
    else{const sd=a>.5?1:-1;x=sd*(.4+(b-.5)*.2)+(Math.random()-.5)*.08;z=(c-.5)*1.4;y=.12+Math.random()*.3;f=ph<.5?1:.15}
    pos.array[i*3]=P.x+x*s;pos.array[i*3+1]=P.y+.06+y*s;pos.array[i*3+2]=P.z+z*s;col.array[i*4+3]=f*fd}
   pos.needsUpdate=true;col.needsUpdate=true;em.p.material.size=K.size*Math.max(.6,s);
   if(em.bolt){const q=em.bolt.geometry.attributes.position;let w=0;const fl=Math.floor(t*14)%4;for(let b=0;b<3;b++){let px=(b-1)*.3,pz=-.7;for(let k=0;k<8;k++){const nx=(b-1)*.3+(Math.sin(fl*7+b*3+k*1.7)*.12),nz=-.7+(k+1)*.2;q.array[w++]=P.x+px*s;q.array[w++]=P.y+.1;q.array[w++]=P.z+pz*s;q.array[w++]=P.x+nx*s;q.array[w++]=P.y+.1;q.array[w++]=P.z+nz*s;px=nx;pz=nz}}
    q.needsUpdate=true;em.bolt.visible=ada&&fl!==3;em.bolt.material.opacity=fd}}}}
/* cahaya giliran kini overlay CSS #tl (style.css), tak lagi bidang 3D */
setTheme(0);fit();
/* ---------- kotak mainkan Trainer & koin damage yang diseret ---------- */
const DZH=.72,   // setengah tinggi kotak lepas. Isinya (hijau atau merah) hampir menutup arena dan Stadium (user, 2026-12-31); garis putusnya lebih terang
 DZ=new THREE.Mesh(new THREE.PlaneGeometry(4.6,2*DZH),new THREE.MeshBasicMaterial({map:ctex(512,160,(x,w,h)=>{x.fillStyle='rgb(206 206 206/.9)';rr(x,6,6,w-12,h-12,28);x.fill();x.setLineDash([22,14]);x.lineWidth=7;x.strokeStyle='#fff';rr(x,6,6,w-12,h-12,28);x.stroke();x.setLineDash([])}),transparent:true,depthWrite:false,color:0x4dff88}));
DZ.rotation.x=-Math.PI/2;DZ.position.set(0,.24,0);DZ.visible=false;scene.add(DZ);
const dropX=()=>LAYMODE?[0,2.3]:[0,2.28];   // kotak lepas: [tengah, setengah lebar]. HP: melingkupi Stadium di kiri dan tempat Trainer di kanan, di antara tombol Akhiri dan Menu
const dcTex=v=>ctex(256,256,(x)=>{const g=x.createRadialGradient(128,128,10,128,128,120);g.addColorStop(0,'#fef08a');g.addColorStop(1,'#ca8a04');x.fillStyle=g;x.beginPath();x.arc(128,128,120,0,7);x.fill();x.lineWidth=12;x.strokeStyle='#fff';x.stroke();x.fillStyle='#fff';x.strokeStyle='#0008';x.lineWidth=10;x.font='900 120px '+FONT;x.textAlign='center';x.textBaseline='middle';x.strokeText(String(v),128,134);x.fillText(String(v),128,134)});
/* koin damage counter 3D (tebal, tepi emas) untuk diseret & dilempar. Tiap koin punya bayangan di meja dan jejak emas saat terbang; geraknya di coinsUpd (ui.js) */
const DQ=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.PI/2),TRN=8,DCF=new THREE.MeshBasicMaterial({map:dcTex(10),transparent:true}),DCE=new THREE.MeshBasicMaterial({color:0xa16207}),DDOT=ctex(32,32,(x,w)=>{const g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'#fff');g.addColorStop(.35,'#ffffffb0');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,w,w)});   // DDOT: titik jejak bulat lembut. DQ: angka "10" di tutup silinder tegak menghadap kamera
const DCS=Array.from({length:6},()=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.32,.32,.06,40),[DCE,DCF,DCF]),u=m.userData,tg=new THREE.BufferGeometry(),c=new Float32Array(TRN*3);m.quaternion.copy(DQ);m.visible=false;u.k=1;
 u.shd=new THREE.Mesh(SHG,new THREE.MeshBasicMaterial({map:SHAD_M.map,transparent:true,depthWrite:false}));u.shd.rotation.x=-Math.PI/2;u.shd.visible=false;
 for(let j=0;j<TRN;j++){const f=(1-j/TRN)**1.5;c.set([f,.82*f,.3*f],j*3)}tg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(TRN*3),3));tg.setAttribute('color',new THREE.BufferAttribute(c,3));
 u.trl=new THREE.Points(tg,new THREE.PointsMaterial({map:DDOT,size:.3,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));u.trl.visible=false;u.trl.frustumCulled=false;scene.add(m,u.shd,u.trl);return m});

const ZH=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:ctex(256,256,(x,w,h)=>{x.fillStyle='#ffffff55';rr(x,6,6,w-12,h-12,34);x.fill();x.lineWidth=9;x.strokeStyle='#ffffffe0';x.stroke()}),transparent:true,depthWrite:false,color:0x4dff88}));
ZH.rotation.x=-Math.PI/2;ZH.position.y=.22;ZH.visible=false;scene.add(ZH);

/* ===== Pilih Deck: deck box 3D: kotak berdiri dengan satu lidah tutup dari atas sampai hampir ke dasar muka.
   Skin rancangan sendiri (user 2026-12-31: jangan mirip TCG Live): semua garis miring searah potongan huruf logo. Lidah berwarna Energi dengan tepi bawah miring, ilustrasi Pokémon utama jadi sabuk miring selebar lidah,
   tulisan PocketMon di bawahnya, dan kaki kotak gelap yang garis batasnya menyambung ke sisi; sisi: bola Energi. Cahaya dan bintik bahannya dilukis di tekstur: PBR sungguhan diukur 2x lebih berat per frame dan menahan layar ~1 dtk saat pertama tampil.
   Memakai kanvas arena: selama #pre tampil, loop() menggambar adegan ini lewat KT.render. Latar = scene.background, jadi warna dan setelan arena tidak tersentuh.
   rupa = {w: warna kotak, m: gambar kartu (dipotong sabuk miring), s: tekstur bola sisi, e: bola itu juga di muka, t: kartu Tera (pita teks di atas ilustrasinya tidak ikut)} */
const KT=(()=>{const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(24,1,.5,80),amb=new THREE.AmbientLight(0xffffff,.6),kiri=new THREE.DirectionalLight(0xffffff,.46),kanan=new THREE.DirectionalLight(0xffffff,.3);
 S.background=new THREE.Color(0x111214);kiri.position.set(-3,6,8);kanan.position.set(8,3,2);S.add(amb,kiri,kanan);
 const W=2.5,D=1.57,H=3.46,LW=2.43,LB=.17,TB=.05,GY=2.04,ST=.7,MR=.3,NK=LB+LW*MR,SUDUT=-.52,LY=H-LB,
  sudut=(o,P)=>{P.forEach(([x,y,r],i)=>{const n=P.length,a=P[(i+n-1)%n],b=P[(i+1)%n],p=(q)=>{const d=Math.hypot(q[0]-x,q[1]-y)||1;return[x+(q[0]-x)*r/d,y+(q[1]-y)*r/d]},[c,e]=p(a),[f,g]=p(b);i?o.lineTo(c,e):o.moveTo(c,e);if(r)o.quadraticCurveTo(x,y,f,g)});o.closePath();return o},   // segi banyak bersudut bulat [x, y, jari-jari]; o = THREE.Shape atau kanvas 2D
  LIDAH=[[-LW/2,LY,0],[-LW/2,0,.2],[LW/2,LW*MR,.2],[LW/2,LY,0]],SG=GY-LB,SABUK=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[a*(LW/2-.03),SG+b*ST+a*(LW/2-.03)*MR,0]);   // L*: lidah (lebar, jarak dari dasar, tinggi); TB tebalnya; MR kemiringan semua garis; NK tinggi kaki gelap di rusuk depan; GY, ST: tengah dan setengah tinggi sabuk ilustrasi
 const lam=o=>new THREE.MeshLambertMaterial(o),petaUv=(g,fn)=>{const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,...fn(p.getX(i),p.getY(i)));return g};
 const mR=new THREE.MeshBasicMaterial({color:0x0b0c0e});
 /* dua kotak: yang tampil dan yang sedang bergeser keluar */
 const bikin=()=>{const mT=lam({color:0xffffff}),mL=lam({color:0xffffff}),mK=lam({color:0xffffff}),mF=lam({color:0xffffff}),mP=lam({color:0x2a2d33}),mM=lam({map:BACKT}),mS=lam({map:BACKT,transparent:true}),mE=lam({map:BACKT,transparent:true});
 const kotak=new THREE.Group(),putar=new THREE.Group(),pasangMesh=(g,m,x,y,z,ry=0,induk=kotak)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.y=ry;induk.add(o);return o};
 /* tutup berengsel di tepi belakang atas, lidah muka berengsel di tepi depannya; keduanya hanya bergerak saat kotak dibuka */
 const tutup=new THREE.Group(),lidah=new THREE.Group();tutup.name='tutup';lidah.name='lidah';tutup.position.set(0,H,-D/2);lidah.position.set(0,0,D+TB);tutup.add(lidah);kotak.add(tutup);
 pasangMesh(new THREE.BoxGeometry(W,H,D),[mK,mT,mT,mT,mF,mT],0,H/2,0);
 {const y=LY,l=sudut(new THREE.Shape(),LIDAH);   // y=0: ujung terbawah lidah
  pasangMesh(new THREE.ExtrudeGeometry(l,{depth:TB,bevelEnabled:false,curveSegments:10}),mP,0,LB-H,-TB,0,lidah);pasangMesh(petaUv(new THREE.ShapeGeometry(l,10),(a,b)=>[a/LW+.5,b/y]),mL,0,LB-H,.002,0,lidah);
  pasangMesh(new THREE.BoxGeometry(LW,.04,D+TB),mT,0,.02,(D+TB)/2,0,tutup);pasangMesh(new THREE.PlaneGeometry(W-.14,D-.14),mR,0,H+.003,0).rotation.x=-Math.PI/2}   // mR: rongga gelap, tertutup tutup
 const gM=new THREE.ShapeGeometry(sudut(new THREE.Shape(),SABUK)),potong=(v,r)=>{const k=r/(ST+LW/2*MR);petaUv(gM,(a,b)=>[.5+a*k,v+(b-SG)*k/1.4]);gM.attributes.uv.needsUpdate=true};   // sabuk = tengah ilustrasi kartu
 pasangMesh(gM,mM,0,LB-H,.006,0,lidah);
 pasangMesh(new THREE.CircleGeometry(ST*.86,56),mE,0,GY-H,.01,0,lidah);   // deck tanpa Pokémon: bola Energi besar
 pasangMesh(new THREE.CircleGeometry(.5,40),mS,W/2+.006,GY,0,Math.PI/2);
 const cermin=kotak.clone();cermin.scale.y=-1;putar.add(kotak,cermin);putar.rotation.y=SUDUT;S.add(putar);   // pantulan lantai: salinan terbalik, material yang sama
 return{g:putar,buka(f,t){for(const o of[kotak,cermin]){o.getObjectByName('lidah').rotation.x=-3.5*f;o.getObjectByName('tutup').rotation.x=-1.85*t}},pasang(r){const q=bidang(r.w);mT.color.set(warna(r.w,-.12));mL.map=q.l;mK.map=q.k;mF.map=q.d;mM.map=r.m;mS.map=mE.map=r.s;mE.visible=!!r.e;r.t?potong(.68,.215):potong(.71,.25)}}};
 let depan=bikin(),lalu=bikin();
 const lt=ctex(512,512,(x,w,h)=>{const g=x.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'rgba(50,51,58,.74)');g.addColorStop(.3,'rgba(36,37,42,.84)');g.addColorStop(1,'rgb(17,18,20)');x.fillStyle=g;x.fillRect(0,0,w,h)});
 lt.repeat.set(5,5);lt.offset.set(-2,-2);   // lantai 60×60, gradasinya hanya 12 di tengah; tepinya sewarna latar
 const lantai=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.MeshBasicMaterial({map:lt,transparent:true,depthWrite:false}));lantai.rotation.x=-Math.PI/2;S.add(lantai);
 const TUTUP={C:'#8b93a1',D:'#5b4a94',L:'#eab308'},khusus={},cetakan={},warna=(c,q)=>'#'+new THREE.Color(c).lerp(new THREE.Color(q>0?0xffffff:0x0b0c10),Math.abs(q)).getHexString();
 /* cetakan: dasar = warna + cahaya jatuh dari kiri atas + bintik bahan; garis = lis miring di batas dua warna; satuan gambarnya satuan kotak (y ke atas) */
 const BINTIK=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');for(let i=0;i<5200;i++){x.fillStyle=i%2?'rgba(255,255,255,.055)':'rgba(0,0,0,.075)';x.fillRect(Math.random()*128|0,Math.random()*128|0,1+(i%3>1),1)}return c})(),LOGO=(()=>{const c=document.createElement('canvas'),x=c.getContext('2d'),j=q=>[...document.querySelectorAll('.wm '+q)].map(e=>new Path2D(e.getAttribute('d')));c.width=683;c.height=120;x.translate(10,10);x.strokeStyle='#fff';x.lineWidth=15;j('.w2 path').forEach(p=>x.stroke(p));x.globalCompositeOperation='destination-out';x.lineWidth=5.5;j('mask>path[stroke]').slice(0,1).forEach(p=>x.stroke(p));return c})();   // huruf PocketMon dari judul menu (tanpa TCG), beserta potongan miringnya
 const bidangCetak=(lb,tg,f)=>ctex(Math.round(lb*210),Math.round(tg*210),(x,w,h)=>{x.setTransform(210,0,0,-210,0,h);f(x,lb,tg);x.setTransform(1,0,0,1,0,0);x.fillStyle=x.createPattern(BINTIK,'repeat');x.fillRect(0,0,w,h)}),
  isi=(x,P,c)=>{x.beginPath();x.fillStyle=c;sudut(x,P);x.fill()},pita=(x,lb,y,t,c)=>isi(x,[[0,y,0],[lb,y+lb*MR,0],[lb,y+t+lb*MR,0],[0,y+t,0]],c),   // pita miring selebar bidang, y = tinggi tepi bawahnya di kiri
  turun=(x,tg,a,b)=>{const g=x.createLinearGradient(0,tg,0,0);g.addColorStop(0,a);g.addColorStop(1,b);return g},
  kilau=(x,lb,tg)=>{for(const[y,t,a]of[[tg*.5,.5,.1],[tg*.5+.62,.12,.08]])pita(x,lb,y,t,`rgba(255,255,255,${a})`)},   // pantulan jendela di lapisan pelindung
  kaki=(x,lb,y)=>{isi(x,[[0,0,0],[lb,0,0],[lb,y+lb*MR,0],[0,y,0]],turun(x,y+lb*MR,'#33363d','#1c1e23'))};
 const cetakLidah=c=>bidangCetak(LW,LY,(x,w,h)=>{const s0=SG-ST-LW/2*MR,s1=s0+2*ST;x.fillStyle=turun(x,h,warna(c,.08),warna(c,-.34));x.fillRect(0,0,w,h);kilau(x,w,h);
   for(let i=0;i<4;i++)pita(x,w,s1+.2+i*.2,.1-i*.02,warna(c,-.16));   // garis senada yang menipis ke atas
   pita(x,w,s0-.13,2*ST+.26,'#17181c');pita(x,w,s1+.05,.035,warna(c,.6));pita(x,w,s0-.085,.035,warna(c,.6));
   x.save();x.transform(1,MR,0,1,0,0);x.scale(1,-1);x.globalAlpha=.88;x.drawImage(LOGO,.26,-s0+.27,1.66,.292);x.restore();
   x.lineWidth=.05;x.strokeStyle=warna(c,.34);x.beginPath();sudut(x,LIDAH.map(([a,b,r])=>[a+w/2,b,r]));x.stroke()}),
  cetakSisi=c=>bidangCetak(D,H,(x,w,h)=>{x.fillStyle=turun(x,h,warna(c,-.06),warna(c,-.42));x.fillRect(0,0,w,h);kilau(x,w,h);kaki(x,w,NK);pita(x,w,NK+.06,.05,warna(c,.45));pita(x,w,NK+.17,.022,warna(c,.3));
   x.beginPath();x.arc(w/2,GY,.6,0,7);x.fillStyle='#17181c';x.fill();x.lineWidth=.035;x.strokeStyle=warna(c,.55);x.beginPath();x.arc(w/2,GY,.555,0,7);x.stroke()}),
  cetakMuka=c=>bidangCetak(W,H,(x,w,h)=>{x.fillStyle=turun(x,h,'#33363d','#1c1e23');x.fillRect(0,0,w,h);for(let i=0;i<3;i++)pita(x,w,-.02-i*.13,.05,warna(c,i?-.45:-.1))});
 const bidang=c=>cetakan[c]||(cetakan[c]={l:cetakLidah(c),k:cetakSisi(c),d:cetakMuka(c)});   // l: lidah, k: sisi, d: muka di balik lidah
 const muka=t=>khusus[t]=khusus[t]||ctex(500,700,(x,w)=>{x.fillStyle='#17181c';x.fillRect(0,0,w,700);x.fillStyle='#ffd21f';x.font='700 190px "Chakra Petch",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,w/2,211)});   // tanda di titik yang sama dengan ilustrasi kartu
 const siap=r=>[r.m,r.s].every(t=>{const i=t.image;return!!i&&i.complete!==false&&i.naturalWidth!==0});
 const bidik=(a,H,L,naik=0,y=1.32)=>{const d=Math.max(H/2,L/2/a)/Math.tan(C.fov*Math.PI/360)*(1+.25*naik);C.aspect=a;C.position.set(0,y+d*(.2+.2*naik),d*(.98-.06*naik));C.lookAt(0,y+1.25*naik,0);C.updateProjectionMatrix();return d};   // y: tinggi yang jatuh di tengah bidang
 /* panggung besar. HP: 95 px terbawah untuk Panduan Bermain (44) dan alasan belum bisa main (41), 8 px di atas kosong; kotak (tinggi tampaknya 3,95, tengahnya di 1,6) mengisi dan berada di tengah sisanya, jadi di HP pendek mengecil, bukan tertutup */
 const HPP=matchMedia('(max-width:760px) and (max-aspect-ratio:23/20)'),bidikPre=({width:w,height:h},naik=0)=>{const a=w/h;if(!HPP.matches)return bidik(a,5.2,3.7,naik);const t=Math.max(5.2,3.95*h/Math.max(120,h-103));return bidik(a,t,3.7,naik,1.6-87*Math.max(t/2,1.85/a)/h)};
 /* carousel cekung: kotak berdiri di lingkaran berjari-jari R yang mengelilingi penonton; a = 0 di tengah (paling jauh), makin ke samping makin dekat dan tetap menghadap ke pusat lingkaran */
 const BUSUR=Math.PI/3,taruh=(k,a,R)=>{k.g.position.set(R*Math.sin(a),0,R*(1-Math.cos(a)));k.g.rotation.y=SUDUT-a};
 /* kotak dibuka (diketuk, atau Ubah Deck): berputar menghadap layar, lidah dan tutup terangkat, kartunya terbang keluar dari atas layar. bk = {t: ms berjalan, K: kartu, selesai} */
 const PUTAR=400,ANGKAT=280,LAMA=520,KARTU=640,SELA=50,NAIK=620,lancar=u=>(u=Math.max(0,Math.min(1,u)),u*u*(3-2*u)),RK=new THREE.Raycaster();let bk=null;
 const tutupLagi=()=>{const b=bk;if(!b)return;bk=null;for(const o of b.K){S.remove(o);o.material.dispose()}depan.buka(0,0);C.clearViewOffset();b.selesai()};
 let kini=null,mau=null,usai=null,t0=0,tl=0,c=1,arah=0;const antre=[];
 function potret({k,r}){const w=k.clientWidth,h=k.clientHeight,p=ren.getPixelRatio(),x=Math.floor(w*p),y=Math.floor(h*p);depan.pasang(r);taruh(depan,0,0);depan.g.visible=true;lalu.g.visible=false;bidik(w/h,4.3,3.3);ren.setViewport(0,0,w,h);ren.render(S,C);k.width=x;k.height=y;k.getContext('2d').drawImage(cvs,0,cvs.height-y,x,y,0,0,x,y);k.parentNode&&k.parentNode.classList.add('siap')}
 return{rupa:(t,img,tera)=>({t:tera,w:TUTUP[t]||TYC2[t]||TUTUP.C,e:!img,m:img?cardTex({img}):muka(''),s:orbM('CDFGLMPRW'.includes(t)?t:'prism').map}),khusus:(t,w)=>({w,m:muka(t),s:orbM('prism').map}),
  tampil(r){mau=r;t0=performance.now()},kecil(k,r){antre.push({k,r})},kosongkan(){antre.length=0},
  buka(imgs,selesai){if(bk)return;if(!kini)return selesai();c=1;   // kotaknya belum sempat tampil (gambar masih dimuat): langsung pindah
   if(mau!==kini)kini=mau;bk={t:0,selesai,K:imgs.map((img,i,L)=>{const t=cardTex({img}),o=new THREE.Mesh(GEO,new THREE.MeshBasicMaterial({map:BACKT,transparent:true,depthWrite:false,side:THREE.DoubleSide}));o.renderOrder=1+i;o.userData={t,z:L.length<2?0:-.5+i/(L.length-1)};   // yang di belakang keluar dulu; digambar berurutan supaya kartu tidak saling memotong
   o.scale.setScalar(2.15);o.visible=false;S.add(o);return o})}},
  lewati:tutupLagi,
  /* titik layar (px) mengenai kotak besar? pantulannya di lantai tidak dihitung */
  kena(x,y){const b=$('pre-st').getBoundingClientRect();if(!kini||bk||c<1)return false;RK.setFromCamera({x:(x-b.left)/b.width*2-1,y:1-(y-b.top)/b.height*2},C);const q=RK.intersectObject(depan.g,true)[0];return!!q&&q.point.y>0},
  lihat:()=>({buka:bk&&bk.t,kartu:bk?bk.K.filter(o=>o.visible).length:0,c,sama:mau===kini,antre:antre.length,x:depan.g.position.x,z:depan.g.position.z,ry:depan.g.rotation.y-SUDUT}),
  render(now){const el=$('pre');if(!el.classList.contains('on')){kini=null;c=1;tutupLagi();return false}
   const dt=Math.min(50,now-tl);tl=now;const i=bk?-1:antre.findIndex(q=>siap(q.r));if(i>=0)potret(antre.splice(i,1)[0]);   // satu kotak kecil per frame, digambar di pojok kanvas lalu disalin
   // ganti deck: lingkaran berputar, kotak lama keluar dan yang baru masuk dari sisi letaknya di deretan (r.i); klik beruntun menunggu geseran selesai lalu langsung ke pilihan terakhir
   if(c<1)c=RMO?1:Math.min(1,c+dt/600);
   if(c===1&&mau!==kini&&(siap(mau)||now-t0>2500)){arah=kini&&!RMO?Math.sign(mau.i-kini.i):0;if(arah){[depan,lalu]=[lalu,depan];usai=kini;c=0}kini=mau}
   const b=$('pre-st').getBoundingClientRect(),e=c<.5?4*c*c*c:1-Math.pow(2-2*c,3)/2,R=2.6*b.width/Math.max(1,b.height)+2;   // R: setengah lebar panggung + setengah kotak, jadi di ujung busur kotak sudah di luar layar
   depan.g.visible=!!kini;lalu.g.visible=c<1;taruh(depan,arah*BUSUR*(1-e),R);taruh(lalu,-arah*BUSUR*e,R);if(kini)depan.pasang(kini);if(c<1)lalu.pasang(usai);
   if(bk&&b.width&&b.height){const t=bk.t+=dt,n=bk.K.length,a=b.width/b.height,d=bidikPre(b,lancar((t-120)/700)),v=2*d*Math.tan(C.fov*Math.PI/360),atas=2.57+v*(.5+b.top/b.height)+2.6,lebar=Math.min(3.4,v*a*.24),u=(t-ANGKAT)/LAMA;   // atas: tinggi kartu saat sudah lewat tepi atas layar
    depan.g.rotation.y=SUDUT*(1-lancar(t/PUTAR));depan.buka(lancar(u/.7),lancar((u-.25)/.75));
    bk.K.forEach((o,i)=>{const p=(t-KARTU-i*SELA)/NAIK,{t:g,z}=o.userData;o.visible=p>0&&p<1;if(!o.visible)return;if(o.material.map!==g&&siap({m:g,s:g}))o.material.map=g;const e=Math.pow(p,1.6),y=1.7+(atas-1.7)*e,s=Math.max(0,y-1.9-H/2)/(atas-1.9-H/2),x=s*lebar*Math.sin(i*2.4+.6);o.position.set(x,y,z-s*.6);o.rotation.set(0,s*Math.cos(i*2.4)*1.1,-x*.16)});   // s: baru menyebar setelah lewat bibir kotak
    C.setViewOffset(b.width,b.height,-b.left,-b.top,innerWidth,innerHeight);ren.setViewport(0,0,cvs.clientWidth,cvs.clientHeight);ren.render(S,C);if(t>KARTU+Math.max(0,n-1)*SELA+(n?NAIK:0))tutupLagi();return true}
   if(b.width&&b.height){bidikPre(b);ren.setViewport(b.left,cvs.clientHeight-b.bottom,b.width,b.height);ren.render(S,C)}
   ren.setViewport(0,0,cvs.clientWidth,cvs.clientHeight);return true}}})();
