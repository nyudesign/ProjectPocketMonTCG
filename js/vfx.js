/* ===== VFX serangan (hibrida Pocket + PTCGL) =====
   atkIntro (dipanggil FX.announce 'Jurus'): penyerang dipanggungkan di samping (terangkat, membesar, miring) + energi
   berkumpul, pita di celah antara kedua Active, kamera zoom sesaat. FX.strike: resep VFX per jurus (kode efek → kata kunci
   nama → tipe kartu); selesai tepat saat benturan agar angka damage muncul saat kena, lalu penyerang kembali ke slot. */
const V3=(x,y,z)=>new THREE.Vector3(x,y,z),VC=t=>parseInt((TYB[t]||TYB.C)[0].slice(1),16);
const VX={
 glow:ctex(128,128,(x)=>{const g=x.createRadialGradient(64,64,0,64,64,64);[[0,'#fff'],[.22,'#ffffffd8'],[.55,'#ffffff40'],[1,'#fff0']].forEach(([t,c])=>g.addColorStop(t,c));x.fillStyle=g;x.fillRect(0,0,128,128)}),
 streak:ctex(256,32,(x)=>{const g=x.createLinearGradient(0,0,256,0);g.addColorStop(0,'#fff0');g.addColorStop(.5,'#fff');g.addColorStop(1,'#fff0');x.fillStyle=g;x.shadowColor='#fff';x.shadowBlur=8;x.beginPath();x.ellipse(128,16,122,5,0,0,7);x.fill()}),
 star:ctex(128,128,(x)=>{x.fillStyle='#fff';x.shadowColor='#fff';x.shadowBlur=10;x.beginPath();x.moveTo(4,64);x.quadraticCurveTo(64,50,124,64);x.quadraticCurveTo(64,78,4,64);x.moveTo(64,4);x.quadraticCurveTo(78,64,64,124);x.quadraticCurveTo(50,64,64,4);x.fill()}),
 fang:ctex(256,128,(x)=>{const P=Array.from({length:9},(_,i)=>[8+i*30,16+Math.sin(i/8*Math.PI)*28]);   // rahang atas melengkung, taring tengah terpanjang
  x.fillStyle='#9f1239';x.beginPath();x.moveTo(0,0);x.lineTo(256,0);for(let i=8;i>=0;i--)x.lineTo(P[i][0],P[i][1]);x.closePath();x.fill();x.fillStyle='#fff';x.strokeStyle='#4c0519';x.lineWidth=4;
  for(let i=0;i<8;i++){const[a,b]=P[i],[c,d]=P[i+1];x.beginPath();x.moveTo(a,b);x.lineTo((a+c)/2,(b+d)/2+30+40*Math.sin((i+.5)/8*Math.PI));x.lineTo(c,d);x.closePath();x.fill();x.stroke()}}),
 hex:ctex(64,64,(x)=>{x.strokeStyle='#fff';x.lineWidth=5;x.shadowColor='#fff';x.shadowBlur=6;x.beginPath();for(let i=0;i<6;i++)x.lineTo(32+24*Math.cos(Math.PI/3*i),32+24*Math.sin(Math.PI/3*i));x.closePath();x.stroke()}),
 circ:ctex(128,128,(x)=>{x.strokeStyle='#fff';x.lineWidth=9;x.shadowColor='#fff';x.shadowBlur=10;x.beginPath();x.arc(64,64,50,0,7);x.stroke()}),
 arrow:ctex(256,64,(x)=>{x.fillStyle='#fff';x.shadowColor='#fff';x.shadowBlur=6;x.fillRect(30,28,170,8);x.beginPath();x.moveTo(250,32);x.lineTo(196,10);x.lineTo(208,32);x.lineTo(196,54);x.closePath();x.moveTo(34,32);x.lineTo(8,12);x.lineTo(48,30);x.closePath();x.moveTo(34,32);x.lineTo(8,52);x.lineTo(48,34);x.closePath();x.fill()}),
 puff:ctex(128,128,(x)=>{for(const[a,b,r]of[[64,70,40],[44,60,28],[86,58,30],[62,44,26]]){const g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,'#ffffffd0');g.addColorStop(1,'#fff0');x.fillStyle=g;x.beginPath();x.arc(a,b,r,0,7);x.fill()}}),
 swirl:ctex(128,128,(x)=>{x.strokeStyle='#fff';x.lineWidth=7;x.lineCap='round';x.shadowColor='#fff';x.shadowBlur=8;x.beginPath();for(let t=0;t<14;t+=.1)x.lineTo(64+Math.cos(t)*(4+t*3.8),64+Math.sin(t)*(4+t*3.8));x.stroke()}),
 rays:ctex(512,512,(x)=>{x.translate(256,256);x.filter='blur(3px)';const g=x.createRadialGradient(0,0,0,0,0,256);g.addColorStop(0,'#fff');g.addColorStop(.28,'#ffffffcc');g.addColorStop(.75,'#ffffff30');g.addColorStop(1,'#fff0');x.fillStyle=g;   // sunburst evolusi: 28 sinar runcing tak sama panjang
  for(let i=0;i<28;i++){const a=i/28*Math.PI*2,w=(i%2?.035:.06)+(i*37%7)*.004,r=(i%2?190:252)-(i*53%5)*14;x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(a-w)*r,Math.sin(a-w)*r);x.lineTo(Math.cos(a+w)*r,Math.sin(a+w)*r);x.closePath();x.fill()}}),
 arc:ctex(256,256,(x)=>{x.lineCap='round';x.shadowColor='#fff';x.shadowBlur=10;for(let i=0;i<24;i++){const a=i/24*2.2;x.strokeStyle=`rgba(255,255,255,${(i/24)**1.6})`;x.lineWidth=3+i*.35;x.beginPath();x.arc(128,128,104,a,a+.12);x.stroke()}}),   // lengkung cahaya berekor (heal)
 pillar:ctex(64,512,(x)=>{const g=x.createLinearGradient(0,0,64,0);g.addColorStop(0,'#fff0');g.addColorStop(.5,'#fff');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,64,512);   // pilar cahaya naik
  x.globalCompositeOperation='destination-in';const v=x.createLinearGradient(0,0,0,512);v.addColorStop(0,'#fff0');v.addColorStop(.35,'#fffc');v.addColorStop(1,'#fff');x.fillStyle=v;x.fillRect(0,0,64,512)})};
ren.initTexture(VX.rays);ren.initTexture(VX.pillar);ren.initTexture(VX.arc);   // unggah ke GPU sekarang: evolusi pertama tak tersendat
/* ---------- bentuk benturan per tipe, gaya TCG Pocket: runcing, inti pucat, tepi berwarna, pendar lembut (digambar sendiri; warna & urutan dari tcgp/ARENA_BATTLE_RESEARCH.md) ----------
   TVX: [inti, tepi, pendar, warna saat menua]. bt(nama,tipe) membuat tekstur sekali saja; siapTipe memanaskannya saat pita serangan tampil */
const TVX={C:['#ffffff','#ffe56f','#fdfab1',0xc9d5ce],G:['#ffffff','#a4fd00','#3bff00',0x4fbf1a],R:['#feffc9','#ff8a36','#ff4600',0xff5a14],W:['#ffffff','#61c5ff','#0088dd',0x2f8cff],L:['#ffffff','#ffd200','#ff9e00',0xffd200],
 P:['#ffffff','#b25aff','#8c40ff',0x8c40ff],F:['#ffffff','#ff9236','#ff7e06',0xd98a3a],D:['#000000','#1cffba','#008064',0x35c9a0],M:['#ffffff','#a2b2ad','#d0ffed',0x9aaca6],N:['#ffffff','#ffc234','#ffa500',0xe0a52a]};
const LUB=(w,h,jalur,[inti,tepi,pendar],lw=8,blur=22)=>ctex(w,h,x=>{x.translate(w/2,h/2);x.lineJoin='round';x.beginPath();jalur(x);x.closePath();x.shadowColor=pendar;x.shadowBlur=blur;x.strokeStyle=tepi;x.lineWidth=lw;x.stroke();x.stroke();x.shadowBlur=0;x.fillStyle=inti;x.fill('evenodd')});
const tajam=(x,T,dalam)=>{for(let i=0;i<=T.length;i++){const[a,r]=T[i%T.length],px=Math.cos(a)*r,py=Math.sin(a)*r;if(!i){x.moveTo(px,py);continue}const[b]=T[i-1],m=(b+a+(i===T.length?Math.PI*2:0))/2;x.quadraticCurveTo(Math.cos(m)*dalam,Math.sin(m)*dalam,px,py)}},   // ujung runcing dengan sisi melengkung ke dalam
 poli=(x,P)=>P.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b)),
 petirGaris=(x,a,L,n,s)=>{let r=0;x.moveTo(Math.cos(a)*6,Math.sin(a)*6);for(let i=1;i<=n;i++){r=L*i/n;const w=(((i*47+s*31)%19)/19-.5)*.5*(1.2-i/n*.6);x.lineTo(Math.cos(a+w)*r,Math.sin(a+w)*r);if(i===2&&L>70){const c=a+w+(s%2?.7:-.7);x.lineTo(Math.cos(a+w)*r+Math.cos(c)*L*.28,Math.sin(a+w)*r+Math.sin(c)*L*.28);x.moveTo(Math.cos(a+w)*r,Math.sin(a+w)*r)}}},
 pecah=(w,cabang,L)=>(warna,lebar)=>ctex(w,w,x=>{x.translate(w/2,w/2);x.lineJoin=x.lineCap='round';for(const[c,l,b]of[[warna[2],lebar*2.6,26],[warna[1],lebar*1.7,8],[warna[0],lebar*.75,0]]){x.strokeStyle=c;x.lineWidth=l;x.shadowColor=warna[2];x.shadowBlur=b;x.beginPath();for(let i=0;i<cabang;i++)petirGaris(x,i/cabang*Math.PI*2+(i%3)*.16,L*(.62+(i*37%11)/29),5,i);x.stroke()}});
const BNT={
 kilat:v=>LUB(256,256,x=>tajam(x,[[-2.72,112],[-1.9,56],[-1.12,96],[-.42,58],[.14,114],[1.02,64],[1.62,106],[2.4,62]],30),v),   // bintang benturan pertama
 cincin:v=>LUB(256,256,x=>{tajam(x,Array.from({length:18},(_,i)=>[i/18*Math.PI*2+(i%2?.1:0),i%2?74+(i*29%13):94+(i*41%22)]),60);x.closePath();for(let i=0;i<=26;i++){const a=-i/26*Math.PI*2,r=i%2?46:53;x[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}},v,6,16),   // cincin duri
 mahkota:v=>LUB(256,256,x=>{x.moveTo(-92,84);for(const[a,b,c,d]of[[-86,-8,-62,46],[-50,-62,-24,26],[6,-116,28,22],[56,-72,64,40],[88,-18,94,86]])x.quadraticCurveTo(a+2,b+46,a,b),x.quadraticCurveTo(a+3,b+44,c,d);x.quadraticCurveTo(70,62,58,104);x.quadraticCurveTo(40,58,8,74);x.quadraticCurveTo(-28,56,-48,106);x.quadraticCurveTo(-66,62,-92,84)},v),   // duri tegak
 sabet:v=>LUB(256,128,x=>poli(x,[[122,2],[18,-12],[34,-26],[-36,-20],[-30,-38],[-108,-44],[-58,-22],[-120,-8],[-44,2],[-84,18],[-22,14],[-52,38],[26,22],[20,12]]),v,6,14),   // goresan runcing
 kira:v=>LUB(256,256,x=>tajam(x,[[-Math.PI/2,122],[0,96],[Math.PI/2,122],[Math.PI,96]],12),v,5,26),
 petir:v=>ctex(256,96,x=>{x.translate(8,48);x.lineJoin=x.lineCap='round';for(const[c,l,b]of[[v[2],13,18],[v[1],8,6],[v[0],3.6,0]]){x.strokeStyle=c;x.lineWidth=l;x.shadowColor=v[2];x.shadowBlur=b;x.beginPath();poli(x,[[0,0],[42,-14],[62,10],[104,-20],[122,8],[168,-10],[188,14],[238,-4]]);x.moveTo(104,-20);x.lineTo(138,-38);x.lineTo(160,-32);x.moveTo(122,8);x.lineTo(150,32);x.stroke()}}),
 retak:v=>pecah(512,11,236)(v,6),
 daun:()=>ctex(128,128,x=>{const g=x.createLinearGradient(20,20,108,108);g.addColorStop(0,'#a4fd00');g.addColorStop(.5,'#3fd628');g.addColorStop(1,'#1c8a1c');x.fillStyle=g;x.beginPath();x.moveTo(64,4);x.quadraticCurveTo(122,52,64,124);x.quadraticCurveTo(6,52,64,4);x.fill();x.fillStyle='#0f6b1a55';x.beginPath();x.moveTo(64,4);x.quadraticCurveTo(122,52,64,124);x.closePath();x.fill();x.strokeStyle='#e6ffb0';x.lineWidth=4;x.beginPath();x.moveTo(64,12);x.lineTo(64,116);for(const y of[40,62,84]){x.moveTo(64,y+10);x.lineTo(40,y-6);x.moveTo(64,y+10);x.lineTo(88,y-6)}x.stroke()}),
 lidah:v=>LUB(128,128,x=>{x.moveTo(4,-58);x.bezierCurveTo(10,-36,30,-30,24,-4);x.bezierCurveTo(32,-8,34,-16,33,-24);x.bezierCurveTo(50,2,44,32,26,46);x.bezierCurveTo(10,58,-14,58,-28,44);x.bezierCurveTo(-46,26,-40,0,-26,-14);x.bezierCurveTo(-24,-4,-20,2,-14,4);x.bezierCurveTo(-18,-20,-12,-42,4,-58)},v,7,12),
 percik:v=>LUB(64,64,x=>{x.moveTo(2,-26);x.quadraticCurveTo(22,2,15,14);x.quadraticCurveTo(0,30,-15,14);x.quadraticCurveTo(-20,0,2,-26)},v,5,6),
 gelang:()=>ctex(512,512,x=>{x.strokeStyle='#fff';x.lineWidth=9;x.shadowColor='#fff';x.shadowBlur=16;x.beginPath();x.arc(256,256,226,0,7);x.stroke()}),   // cincin tipis
 gelembung:v=>ctex(256,256,x=>{const g=x.createRadialGradient(128,128,40,128,128,112);g.addColorStop(0,'#b8e9ff18');g.addColorStop(.72,'#61c5ff66');g.addColorStop(.93,'#ffffffee');g.addColorStop(1,'#61c5ff00');x.fillStyle=g;x.fillRect(0,0,256,256);x.fillStyle='#fffffff0';x.beginPath();x.ellipse(86,78,30,13,-.75,0,7);x.fill();x.beginPath();x.ellipse(176,182,15,7,-.75,0,7);x.fill()}),
 es:()=>bidang([[-14,-54],[30,-40],[46,18],[8,54],[-38,30]],[[[-14,-54],[30,-40],[4,-6]],[[-14,-54],[4,-6],[-38,30]],[[30,-40],[46,18],[4,-6]],[[46,18],[8,54],[4,-6]],[[8,54],[-38,30],[4,-6]]],['#eafcff','#9fe8ff','#3fc6ea','#1b8fc4','#5fd8f5'],'#ffffff'),
 batu:()=>bidang([[-30,-50],[34,-36],[44,20],[-4,54],[-42,8]],[[[-30,-50],[34,-36],[2,0]],[[-30,-50],[2,0],[-42,8]],[[34,-36],[44,20],[2,0]],[[44,20],[-4,54],[2,0]],[[-4,54],[-42,8],[2,0]]],['#f0c98a','#c9913f','#a1701f','#6d4a18','#8a5f22'],'#4a3010'),
 logam:()=>bidang([[-36,-44],[20,-54],[46,6],[14,50],[-44,22]],[[[-36,-44],[20,-54],[-8,2]],[[20,-54],[46,6],[-8,2]],[[46,6],[14,50],[-8,2]],[[14,50],[-44,22],[-8,2]],[[-44,22],[-36,-44],[-8,2]]],['#ffffff','#8b9a96','#35484b','#a2b2ad','#d9e6e2'],'#eafff7'),
 lendir:v=>ctex(128,128,x=>{const g=x.createRadialGradient(56,52,6,64,64,56);g.addColorStop(0,v[0]);g.addColorStop(1,v[1]);x.fillStyle=g;x.shadowColor=v[2];x.shadowBlur=10;x.beginPath();x.moveTo(60,14);x.bezierCurveTo(92,8,100,34,96,50);x.bezierCurveTo(122,64,112,92,88,92);x.bezierCurveTo(80,122,44,118,42,94);x.bezierCurveTo(12,90,10,58,30,48);x.bezierCurveTo(26,26,42,14,60,14);x.fill();x.shadowBlur=0;x.fillStyle='#ffffffb0';x.beginPath();x.ellipse(48,40,11,6,-.7,0,7);x.fill()}),   // Racun
 huruf:v=>ctex(128,128,x=>{x.lineJoin=x.lineCap='round';for(const[c,l,b]of[[v[2],26,16],[v[1],24,4],[v[0],15,0]]){x.strokeStyle=c;x.lineWidth=l;x.shadowColor=v[2];x.shadowBlur=b;x.beginPath();poli(x,[[32,30],[94,30],[34,98],[96,98]]);x.stroke()}}),   // Tidur
 zig:v=>ctex(256,64,x=>{x.lineJoin='miter';x.lineCap='round';for(const[c,l,b]of[[v[2],12,12],[v[1],9,4],[v[0],4.5,0]]){x.strokeStyle=c;x.lineWidth=l;x.shadowColor=v[2];x.shadowBlur=b;x.beginPath();poli(x,Array.from({length:13},(_,i)=>[14+i*19,i%2?18:46]));x.stroke()}}),   // Lumpuh
 uzu:v=>ctex(256,256,x=>{x.lineCap='round';for(const[c,l,b]of[[v[2],30,16],[v[1],26,0],[v[0],17,0]]){x.strokeStyle=c;x.lineWidth=l;x.shadowColor=v[2];x.shadowBlur=b;x.beginPath();for(let t=0;t<=15.7;t+=.12){const r=6+t*5.9;x.lineTo(128+Math.cos(t)*r,128+Math.sin(t)*r)}x.stroke()}}),   // Pusing
 kubah:()=>ctex(256,256,x=>{const g=x.createRadialGradient(128,128,20,128,128,126);g.addColorStop(0,'#2f88ff00');g.addColorStop(.6,'#2f88ff55');g.addColorStop(.94,'#58f2ff');g.addColorStop(1,'#58f2ff00');x.fillStyle=g;x.fillRect(0,0,256,256)}),
 pelangi:()=>ctex(512,512,x=>{x.filter='blur(3px)';['#ffda00','#99ff90','#29e9c0','#8ddbff','#8a5bff'].forEach((c,i)=>{x.strokeStyle=c;x.lineWidth=11;x.beginPath();x.arc(256,256,196+i*10,0,7);x.stroke()})}),
 debu:()=>awan('#efe4d6','#b79a78'),gumpal:()=>awan('#000000','#1cffba'),angin:()=>awan('#eef2f1cc','#c9d5ce66'),kabut:()=>awan('#59d23c99','#16931166'),jelaga:()=>awan('#3b2416cc','#71441e99')};
function bidang(luar,sisi,warna,tepi){return ctex(128,128,x=>{x.translate(64,64);sisi.forEach((s,i)=>{x.fillStyle=warna[i];x.beginPath();poli(x,s);x.closePath();x.fill();x.strokeStyle=warna[i];x.lineWidth=1;x.stroke()});x.lineJoin='round';x.strokeStyle=tepi;x.lineWidth=4;x.beginPath();poli(x,luar);x.closePath();x.stroke()})}   // pecahan bersisi: es, batu, logam
function awan(isi,tepi){return ctex(128,128,x=>{const B=[[46,72,28],[80,76,26],[64,50,30],[36,56,18],[92,54,18]];x.fillStyle=tepi;for(const[a,b,r]of B){x.beginPath();x.arc(a,b,r+5,0,7);x.fill()}x.globalCompositeOperation='destination-out';for(const[a,b,r]of B){x.beginPath();x.arc(a,b,r,0,7);x.fill()}x.globalCompositeOperation='source-over';x.beginPath();for(const[a,b,r]of B){x.moveTo(a+r,b);x.arc(a,b,r,0,7)}x.fillStyle=isi;x.fill()})}   // kepulan kartun bertepi
const BTX={},bt=(k,T)=>BTX[k+T]||(BTX[k+T]=(t=>(ren.initTexture(t),t))(BNT[k](TVX[T]||TVX.C)));
const TPK={C:['mahkota','angin'],G:['sabet','daun'],R:['lidah','mahkota','retak','jelaga'],W:['percik','gelembung','es'],L:['petir','mahkota','retak'],P:['sabet'],F:['sabet','batu','debu'],D:['sabet','gumpal','kira'],M:['logam','petir','mahkota'],N:['kira','lidah']},
 siapTipe=T=>['kilat','cincin','gelang',...TPK[T]||TPK.C].forEach(k=>bt(k,T));/* panas sebelum benturan pertama */
/* sprite FX: muncul setelah o.d ms, f(m,q) tiap frame (q 0..1); o.r rotasi layar, o.ar rasio tinggi/lebar, o.nb blending normal (asap), o.at di atas segalanya (kartu & papan tidak memotongnya) */
function vsp(tex,col,p,s,dur,f,o={}){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,color:col,transparent:true,depthWrite:false,rotation:o.r||0,depthTest:!o.at,blending:o.nb?THREE.NormalBlending:THREE.AdditiveBlending}));if(o.at)m.renderOrder=29+o.at;
 m.position.copy(p);m.scale.set(s,s*(o.ar||1),1);m.visible=!o.d;scene.add(m);FXL.push({o:m,t0:performance.now()+(o.d||0),dur,upd(q){if(q<0)return;m.visible=true;if(f)f(m,q)}});return m}
const above=(g,y=.6)=>g.position.clone().setY(g.position.y+y),
 sang=(a,b)=>{const p=a.clone().project(cam),q=b.clone().project(cam);return Math.atan2(q.y-p.y,(q.x-p.x)*cam.aspect)},   // sudut layar a→b
 SU=()=>V3(0,1,0).applyQuaternion(cam.quaternion),   // arah "atas layar" di dunia
 flashc=c=>{const f=$('flash');f.style.setProperty('--fc',c);f.classList.remove('on');void f.offsetWidth;f.classList.add('on')};
/* ---------- primitif ---------- */
/* sentuhan kecil di akhir resep; benturan sebenarnya (benturan) datang bersama angka kerusakan */
function boom(p,col,k=1){vsp(VX.glow,col,p,1.5*k,300,(m,q)=>{m.scale.setScalar(1.5*k*(.5+q));m.material.opacity=(1-q)*.8});shake(.05*k)}
function shot(a,b,o={}){const{tex=VX.glow,col=0xffffff,s=.55,dur=380,h=.6,trail=col,r=0,ar=1,wob=0,nb=0,put=0}=o;
 vsp(tex,col,a,s,dur,(m,q)=>{const e=q*(.6+.4*q);m.position.lerpVectors(a,b,e);m.position.y+=Math.sin(Math.PI*e)*h;if(wob)m.position.x+=Math.sin(q*16)*wob*(1-q);if(put)m.material.rotation=q*put;
  if(trail!=null)vsp(VX.glow,trail,m.position,s*.6,280,(t,k)=>{t.material.opacity=.75*(1-k);t.scale.setScalar(s*.6*(1-.7*k))})},{r:r?sang(a,b):0,ar,nb});
 return sleep(dur)}
function slash(p,col,ang,o={}){const{len=1.7,th=.26,dur=280,d=0}=o;vsp(VX.streak,col,p,1,dur,(m,q)=>{const g=Math.min(1,q*3.2);m.scale.set(len*g,th*(1-q*.6),1);m.material.opacity=q<.55?1:(1-q)/.45},{r:ang,d})}
function waves(a,b,cols,n=3,dur=520,gap=110){for(let i=0;i<n;i++)vsp(VX.circ,[].concat(cols)[i%[].concat(cols).length],a,.4,dur,(m,q)=>{m.position.lerpVectors(a,b,q);m.scale.setScalar(.4+q*1.4);m.material.opacity=q<.8?1:(1-q)/.2},{d:i*gap});return sleep(dur+(n-1)*gap)}
function spray(p,tex,col,n=14,o={}){const{sp=1.4,s=.32,dur=650,up=1,g=1,nb=0}=o;for(let i=0;i<n;i++){const v=V3((Math.random()-.5)*2*sp,Math.random()*up+.3,(Math.random()-.5)*2*sp),P=p.clone();
 vsp(tex,col,P,s,dur*(.7+Math.random()*.5),(m,q)=>{m.position.set(P.x+v.x*q,P.y+v.y*q-g*q*q,P.z+v.z*q);m.material.opacity=(nb?.85:1)*(1-q);m.material.rotation=q*3*(i%2?1:-1)},{nb})}}
function gather(g,col,n=18,dur=1300){for(let i=0;i<n;i++){const a=Math.random()*6.28,r=1.1+Math.random()*.7,o=V3(Math.cos(a)*r,Math.random()*.9-.3,Math.sin(a)*r);
 vsp(VX.glow,col,g.position,.26,520,(m,q)=>{const k=1-q*q;m.position.set(g.position.x+o.x*k,g.position.y+.35+o.y*k,g.position.z+o.z*k);m.material.opacity=Math.sin(Math.PI*q)},{d:Math.random()*(dur-520)})}}
function jaws(q,k=1){const s=2.1*k,u=SU();for(const d of[1,-1])vsp(VX.fang,0xffffff,q,s,440,(m,p)=>{const e=Math.min(1,p/.42);m.position.copy(q).addScaledVector(u,d*((1-e*e*e)*.62+.06)*s*.5);m.material.opacity=p<.7?1:(1-p)/.3;
  if(e>=1&&!m.userData.hit){m.userData.hit=1;shake(.08*k)}},{r:d>0?0:Math.PI,ar:.5})}
function bolt(a,b,col,seg=7){for(let r=0;r<3;r++){const pts=[a];for(let i=1;i<seg;i++){const p=a.clone().lerp(b,i/seg);p.x+=(Math.random()-.5)*.55;p.z+=(Math.random()-.5)*.55;pts.push(p)}pts.push(b);
 for(let i=0;i<seg;i++){const A=pts[i],B=pts[i+1];vsp(VX.streak,col,A.clone().lerp(B,.5),1,170,(m,k)=>{m.scale.set(A.distanceTo(B)*1.2,.17,1);m.material.opacity=(1-k)*(Math.random()<.75?1:.35)},{r:sang(A,B),d:r*80})}}}
const LTG=new THREE.PlaneGeometry(1,1),PTH=new THREE.Color(0xffffff),menua=(m,q,c)=>m.material.color.copy(PTH).lerp(m.userData.tua||(m.userData.tua=new THREE.Color(c)),Math.max(0,(q-.3)/.7)),keluar=q=>1-(1-q)**3;
/* alat gambar efek di titik p, skala k, warna tua: mekar (melebar di tempat), pancar (memancar), pusar (berputar menjauh), lontar (pecahan terlempar), lantai (di papan) */
function kuas(p,k,tua){const U=SU(),R=V3(1,0,0).applyQuaternion(cam.quaternion),A=o=>({nb:1,at:1,...o});
 const mekar=(tex,a,b,dur,o={})=>vsp(tex,o.w||0xffffff,p,a*k,dur,(m,q)=>{const s=k*(a+(b-a)*keluar(q));m.scale.set(s,s*(o.ar||1),1);m.material.rotation=(o.r||0)+(o.put||0)*q;m.material.opacity=(o.op||1)*(q<.5?1:(1-q)*2);if(!o.w)menua(m,q,tua)},A(o)),
  pancar=(tex,n,o={})=>{const{r0=.35,r1=1.25,len=.8,ar=.4,dur=420,d=110,kedip=0,mul=0}=o;for(let i=0;i<n;i++){const a=mul+(i+(i*37%7)/16)/n*Math.PI*2,u=R.clone().multiplyScalar(Math.cos(a)).addScaledVector(U,Math.sin(a)),l=len*(.75+(i*53%10)/18);   // memancar ke segala arah di bidang layar
   vsp(tex,0xffffff,p,1,dur,(m,q)=>{const e=keluar(q);m.position.copy(p).addScaledVector(u,k*(r0+(r1-r0)*e));m.scale.set(k*l*(.55+.45*e),k*l*ar*(1-q*.5),1);m.material.opacity=(q<.5?1:(1-q)*2)*(kedip&&Math.floor(q*9+i)%3===0?.15:1);menua(m,q,tua)},A({r:a,d:d+(i%3)*30}))}},
  pusar=(tex,n,o={})=>{const{r0=.3,r1=1.3,put=2.4,s=.34,dur=1100,d=120,naik=0,op=1}=o;for(let i=0;i<n;i++){const a0=i/n*Math.PI*2+(i*29%5)*.12,f=.75+(i*43%10)/20;   // berputar sambil menjauh
   vsp(tex,0xffffff,p,s*k,dur*f,(m,q)=>{const e=keluar(q),a=a0+put*e,r=k*(r0+(r1-r0)*e*f);m.position.copy(p).addScaledVector(R,Math.cos(a)*r).addScaledVector(U,Math.sin(a)*r*.8+naik*q*k);m.scale.setScalar(s*k*(.6+.4*e));m.material.rotation=a*1.6+i;m.material.opacity=op*Math.min(1,(1-q)*2)},A({d:d+i*14}))}},
  lontar=(tex,n,o={})=>{const{r1=1.4,s=.4,g=.6,dur=800,d=100,put=3,w,nb=1,at=1,tua:c=tua}=o;for(let i=0;i<n;i++){const a=(i+(i*37%7)/9)/n*Math.PI*2,u=R.clone().multiplyScalar(Math.cos(a)).addScaledVector(U,Math.sin(a)),f=.55+(i*53%10)/20;   // pecahan terlempar cepat lalu melambat; g>0 jatuh, g<0 naik
   vsp(tex,w||0xffffff,p,s*k,dur*(.8+f*.3),(m,q)=>{const e=1-(1-q)**4;m.position.copy(p).addScaledVector(u,k*(.2+r1*f*e)).addScaledVector(U,-g*k*q*q);m.scale.setScalar(s*k*(.8+f*.35)*Math.min(1,.5+q*4)*(q>.6?1-(q-.6)*.9:1));m.material.rotation=put?i+put*q*(i%2?1:-1):Math.sin(q*9+i)*.16;m.material.opacity=q<.6?1:(1-q)/.4;if(!w)menua(m,q,c)},{nb,at,d:d+(i%4)*18})}},
  lantai=(tex,s,dur)=>{const m=new THREE.Mesh(LTG,new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:0,depthWrite:false}));m.rotation.x=-Math.PI/2;m.rotation.z=1.1;m.position.set(p.x,.03,p.z);scene.add(m);   // retakan di papan, di bawah kartu
   FXL.push({o:m,t0:performance.now()+100,dur,upd(q){if(q<0)return;m.scale.setScalar(s*k*(.7+.3*keluar(Math.min(1,q*4))));m.material.opacity=q<.4?1:(1-q)/.6}})};
 return{A,mekar,pancar,pusar,lontar,lantai}}
/* benturan di kartu yang terkena, per tipe penyerang, urutan TCG Pocket: kilat (0-0,1 dtk), duri & cincin (0,1-0,2), ciri khas tipe (0,12-0,45), lalu memudar.
   besar: Pokémon ex mengenai Pokémon Bertarung lawan; selain itu versi kecil. Efek Ringkas: hanya kilat dan cincin */
function benturan(p,T,k=1,besar=0){if(!TVX[T])T='C';const[,,pendar,tua]=TVX[T],hex=c=>parseInt(c.slice(1),16),{A,mekar,pancar,pusar,lontar,lantai}=kuas(p,k,tua);
 vsp(VX.glow,hex(pendar),p,2.4*k,300,(m,q)=>{m.scale.setScalar(k*(1.4+q*1.6));m.material.opacity=1-q},{at:1});
 vsp(T==='D'?bt('kilat','_D'):bt('kilat',T),0xffffff,p,k,260,(m,q)=>{m.scale.setScalar(k*(besar?1.5:1.15)*(.8+.7*keluar(q)));m.material.opacity=q<.4?1:(1-q)/.6},A({r:.2}));
 mekar(bt('cincin',T),.7,besar?2.7:2,besar?560:460,{d:90,put:.35});if(RMO)return;
 if(besar&&BNT.mahkota&&TPK[T].includes('mahkota'))vsp(bt('mahkota',T),0xffffff,p,k,460,(m,q)=>{const e=keluar(q);m.center.set(.5,.2);m.scale.set(k*2.1*(.8+.2*e),k*2.5*(.35+.65*e),1);m.material.opacity=q<.5?1:(1-q)*2;menua(m,q,tua)},A({d:100}));
 const n=(a,b)=>besar?a:b;
 ({C(){pusar(bt('angin',T),n(8,5),{s:.75,r1:1.2,put:1.3,op:.7,dur:760});mekar(bt('gelang',T),.6,n(3.3,2.5),620,{d:130,w:0xffffff});mekar(VX.rays,1,n(3.4,2.4),420,{d:60,w:0xffe56f,nb:0,op:.35});pancar(bt('sabet',T),n(7,4),{len:.7,r1:n(1.5,1.2)})},
  G(){for(let i=0;i<n(4,3);i++)vsp(bt('sabet',T),0xffffff,p,1,300,(m,q)=>{const e=keluar(Math.min(1,q*2));m.scale.set(k*2.3*e,k*.75*(1-q*.6),1);m.material.opacity=q<.5?1:(1-q)*2;menua(m,q,tua)},A({r:[-.7,.55,-2.5,2.3][i],d:100+i*75}));pusar(bt('daun',T),n(18,10),{s:.46,r1:n(1.7,1.35),put:3,dur:1500})},
  R(){lontar(bt('lidah',T),n(14,8),{r1:n(1.5,1.1),g:-.55,s:.62,dur:820,put:0,tua:0xe42800});pancar(bt('sabet','R'),n(7,4),{len:.7,r1:1.4});pusar(bt('jelaga',T),n(6,3),{s:.7,op:.45,naik:.7,r1:1,put:.8,d:260});if(besar)lantai(bt('retak',T),3.4,1200)},
  W(){lontar(bt('percik',T),n(22,13),{r1:n(1.8,1.35),g:.7,s:.3,dur:760});mekar(bt('gelembung',T),.7,n(2.1,1.6),560,{d:110,op:.95,w:0xffffff});mekar(bt('gelang',T),.6,n(3.3,2.5),620,{d:190,w:0xb8e9ff,ar:.7});if(besar)lontar(bt('es',T),9,{r1:1.55,g:.5,s:.5,dur:900})},
  L(){pancar(bt('petir',T),n(8,5),{len:n(1.7,1.35),ar:.38,r0:.3,r1:1.05,dur:380,kedip:1});pancar(bt('petir',T),n(5,3),{len:.9,ar:.38,r0:.7,r1:1.2,dur:260,d:380,kedip:1,mul:.5});mekar(VX.rays,.8,n(2.4,1.7),300,{d:420,w:0xfffd00,nb:0,op:.8});if(besar)lantai(bt('retak',T),3.8,700)},
  P(){vsp(VX.glow,0x4a0f86,p,k,900,(m,q)=>{m.scale.setScalar(k*(2+1.4*keluar(q)));m.material.opacity=Math.sin(Math.PI*Math.min(1,.15+q*.85))},A({at:.5}));for(const[r,c,d]of[[.5,0xf3e8ff,130],[-.55,0xc77dff,210]])mekar(bt('gelang',T),.5,n(3.2,2.4),700,{r,d,w:c,ar:.42});pancar(bt('sabet',T),n(6,4),{len:.75,r1:1.3});for(const[w,m,d]of[[0xff5ae6,n(9,5),200],[0xc9a0ff,n(12,7),140]])lontar(VX.glow,m,{w,nb:0,d,r1:n(1.5,1.15),g:-.5,s:.3,dur:1000})},
  F(){pancar(bt('sabet',T),n(11,7),{len:n(1.25,1),ar:.42,r0:.45,r1:n(1.6,1.3),dur:340});mekar(bt('gelang',T),.6,n(3.3,2.4),420,{d:100,w:0xfff9ee});lontar(bt('batu',T),n(11,6),{r1:n(1.7,1.3),g:.7,s:.42,dur:860,tua:0xffffff});pusar(bt('debu',T),n(7,4),{s:.62,r0:.7,r1:n(1.7,1.35),put:.25,dur:800,op:.95})},
  D(){pusar(bt('gumpal',T),n(9,6),{s:.8,r0:.2,r1:n(1.05,.85),put:.7,dur:760,d:100});pancar(bt('sabet',T),n(9,6),{len:n(1.5,1.2),ar:.45,r0:.4,r1:n(1.5,1.2),dur:480});mekar(bt('kira',T),.7,n(2.1,1.6),380,{d:130})},
  M(){lontar(bt('logam',T),n(14,8),{r1:n(1.7,1.3),g:.5,s:.44,dur:860,put:5,tua:0xffffff});pancar(bt('petir','_M'),n(5,3),{len:1.2,ar:.38,dur:420,kedip:1});mekar(VX.rays,.8,n(2.4,1.7),320,{d:60,w:0xd0ffed,nb:0})},
  N(){mekar(bt('kira',T),.8,n(3.2,2.3),620,{d:110,put:.25});lontar(bt('lidah','_N'),n(11,7),{r1:n(1.25,.95),g:-1.2,s:.5,dur:1000,put:0,at:.5,tua:0xd9a520});mekar(VX.streak,1.5,n(4.6,3.2),460,{d:90,w:0xffe9b0,nb:0,ar:.12});lontar(VX.glow,n(12,6),{w:0xffc234,nb:0,d:200,r1:1.5,g:-.4,s:.26,dur:900})}})[T]()}
Object.assign(TVX,{_D:['#ffffff','#1cffba','#1cffba',0x35c9a0],_M:['#35484b','#0a1012','#d0ffed',0x788985],_N:['#fff4c9','#ffc234','#ffa500',0xe0a52a],
 poison:['#ffc4e8','#c25cf5','#7a2fe0',0x8a3ae0],burn:['#fff3b8','#ff8b00','#ff3100',0xf0501a],asleep:['#ffffff','#acfefe','#6bd3ff',0x7da2ff],paralyzed:['#ffffff','#ffd100','#ffa600',0xffd23a],confused:['#f3ffb5','#7fd66b','#169311',0x7cc47a],pulih:['#ffffff','#e2ff68','#c6f03a',0xd8f58a],sembuh:['#ffffff','#ffda00','#ffda00',0xffe680]});   // kilat putih bertepi hijau laut (Kegelapan), petir gelap (Logam), api emas (Naga)
/* evolusi, saat kartu baru sudah terangkat: garis putih tipis melesat dari luar ke arah kartu, lalu kartunya sendiri memutih. Hanya itu: arena di belakangnya tetap terlihat, seperti di TCG Pocket */
function cahayaEvolusi(g,d){const R=V3(1,0,0).applyQuaternion(cam.quaternion),U=SU();
 for(let i=0;i<18;i++){const a=(i+(i*7%5)/8)/18*6.283,j=(i*37%10)/10,x=Math.cos(a),y=Math.sin(a),tepi=Math.min(.5/Math.abs(x),.7/Math.abs(y));   // tepi: jarak dari tengah ke pinggir kartu di arah ini
  vsp(VX.streak,i%4?0xffffff:0x7ef6fc,g.position,.1,230,(m,q)=>{const s=g.scale.x,r=(tepi+.2+(.38+.25*j)*(1-q*q))*s;m.position.copy(g.position).addScaledVector(R,x*r).addScaledVector(U,y*r);
   m.scale.set(s*(.62-.34*q)*(.7+.5*j),s*.1,1);m.material.opacity=Math.min(1,q*9)*Math.min(1,(1-q)*3)},{at:1,nb:1,r:a,d:d+(i*5%18)*7})}
 cahayaKartu(g,'#2ff3ff',620,{puncak:.88,naik:.3,d:d+110,tipis:1})}
/* heal ala TCG Pocket: kartu menyala hijau, cahaya hijau membesar, dua lengkung cahaya berputar mengelilingi kartu, cincin pelangi melebar,
   bintik hijau naik, lalu bintang kecil di sekitarnya */
function healFx(g){const s=g.scale.x,A=()=>above(g,.25);
 const{mekar,lontar}=kuas(A(),s,TVX.sembuh[3]);cahayaKartu(g,'#4ade80',950,{puncak:.75,naik:.3,d:100});mekar(bt('pelangi','sembuh'),.5,2.8,1000,{d:260,w:0xffffff});
 vsp(VX.glow,0x4ade80,A(),1,1000,(m,q)=>{m.position.copy(A());m.scale.setScalar(s*(1.4+q*1.8));m.material.opacity=Math.sin(Math.PI*q)*.85},{d:80});
 for(const[d,dir,c]of[[0,1,0xbbf7d0],[60,-1,0xffffff]])vsp(VX.arc,c,A(),1,1100,(m,q)=>{m.position.copy(A());m.scale.setScalar(s*(1.5+q*.5));m.material.rotation=dir*q*5.5;m.material.opacity=Math.sin(Math.PI*q)},{d:250+d});
 for(let i=0;i<14;i++){const ox=(Math.random()-.5)*.9*s,oz=(Math.random()-.5)*1.2*s,up=SU();vsp(VX.glow,0x86efac,g.position,.2,900,(m,q)=>{m.position.set(g.position.x+ox,g.position.y+.1,g.position.z+oz).addScaledVector(up,q*1.3*s);m.scale.setScalar(s*.22*(1-q*.5));m.material.opacity=Math.sin(Math.PI*q)},{d:200+i*45})}
 lontar(bt('kira','sembuh'),11,{r1:1.2,g:-.35,s:.34,dur:1200,d:620,put:.8})}
/* pulih dari Kondisi Khusus: cincin dan kubah biru melebar, lalu bintang kecil; beberapa kondisi pulih bersamaan = satu kali saja */
function cleanseFx(g){const u=g.userData,n=performance.now();if(n-u.plh<300)return;u.plh=n;const s=g.scale.x,p=above(g,.3),{mekar,lontar}=kuas(p,s,TVX.pulih[3]);
 cahayaKartu(g,'#58f2ff',700,{puncak:.7,naik:.2});mekar(bt('kubah','pulih'),.5,2.1,800,{w:0xffffff,op:.9});mekar(bt('gelang','pulih'),.5,2.7,900,{d:120,w:0x58f2ff});
 lontar(bt('kira','pulih'),10,{r1:1.15,g:-.45,s:.3,dur:1200,d:380,put:.8});lontar(VX.glow,10,{w:0x8dfafe,nb:0,r1:1.2,g:-.4,s:.15,dur:1100,d:250})}
/* cahaya berbentuk kartu (inti putih, tepi berpendar warna c) yang menempel di kartu g; puncak: opasitas tertinggi, naik: bagian waktu untuk menyala */
const KCG=new THREE.PlaneGeometry(1.5,1.9),KCT={},kcTex=(c,tipis)=>KCT[c+!!tipis]||(KCT[c+!!tipis]=ctex(240,304,x=>{x.fillStyle='#fff';x.shadowColor=c;for(const b of tipis?[16,9]:[38,24,12]){x.shadowBlur=b;rr(x,40,40,160,224,12);x.fill()}}));
const BST=ctex(8,128,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ffffff40');g.addColorStop(1,'#fff');x.fillStyle=g;x.fillRect(0,0,w,h)});   // basuhan warna kondisi: pekat di bawah, tipis di atas
function cahayaKartu(g,c,dur,{puncak=.95,naik=.25,d=0,basuh=0,tipis=0}={}){const m=new THREE.Mesh(basuh?GEO:KCG,new THREE.MeshBasicMaterial({map:basuh?BST:kcTex(c,tipis),color:basuh?c:0xffffff,transparent:true,opacity:0,depthWrite:false}));m.renderOrder=28;scene.add(m);
 FXL.push({o:m,t0:performance.now()+d,dur,upd(p){if(p<0)return;m.position.copy(g.position);m.position.y+=.03;m.rotation.copy(g.rotation);m.scale.copy(g.scale);m.material.opacity=puncak*(p<naik?p/naik:1-(p-naik)/(1-naik))}})}
/* Energi dipasang = efp_Btl_EneRelease + battle_ui_icn_ene_attach TCG Pocket (tcgp/ARENA_BATTLE_RESEARCH.md "Energy attachment", analysis/battle_effects/effects.json, ui_animations.json):
   bola Energi pecah jadi kilat (,2 dtk) dan 4 titik cahaya; titiknya menyembur, melambat, sejak setengah umurnya tertarik ke slot ikon; tiap titik yang sampai memberi cincin dan cahaya; di ,5 dtk ikonnya memantul. Total 1,17 dtk.
   Beda dari Pocket: asalnya tempat kartu dilepas, bukan Energy Zone (permintaan user). Ukuran Pocket: kartu Bertarung = ,945 satuan. EPT: warna [titik, cincin, kilat awal, cahaya saat sampai] dari tepi redup ke inti terang; yang kosong sama dengan sebelumnya */
const EPT={C:['aabcc8 ffffff'],G:['1aad00 00f80f b5ff00 ffffff','00f80f b5ff00 ffffff'],R:['fd2800 ffa300 fffa13 ffffff'],W:['526aff 00fff6 ffffff','22c1fa 00fff6 ffffff'],L:['ffa300 fffa13 ffffff'],P:['a271ff edd0ff','4b00f3 9871ff edd0ff','9871ff f9efff','9871ff f6e8ff'],F:['b3744a ffba63 fae178','7b4038 ffba63 fae178','7b4038 ffba63 fae178','d29054 ffba63 fff1b6'],D:['427883 4b94a1 9fe5e9 ddfdff','385860 4b94a1 9fe5e9 ddfdff','4b94a1 9fe5e9 ddfdff'],M:['858fa4 aabcc8 d3dddd f4f7f7','858fa4 aabcc8 d3dddd ffffff']},ETX={},
 kunci=(K,t)=>{const i=K.findIndex(q=>q[0]>t);if(i<0)return K[K.length-1][1];if(!i)return K[0][1];const[a,x]=K[i-1],[b,y]=K[i];return x+(y-x)*(t-a)/(b-a)},   // nilai kurva berkunci [waktu, nilai] pada saat t
 enTex=T=>ETX[T]||(ETX[T]=(()=>{const[A,B=A,Kw=B,Sp=Kw]=EPT[T],SM=[[0,0],[1,1]],w=(L,b,O)=>{const c=L.split(' ').map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))),q=Math.min(.999,O===SM?b:b/.85)*(c.length-1),i=q|0;return`rgb(${c[i].map((v,j)=>Math.round(v+(c[i+1][j]-v)*(q-i))).join(' ')}/${kunci(O,b).toFixed(3)})`},   // terang b → warna di tanjakan L dan kepekatan di tanjakan O
  bulat=(L,O,K)=>ctex(256,256,x=>{const g=x.createRadialGradient(128,128,0,128,128,128);for(let i=0;i<=40;i++)g.addColorStop(i/40,w(L,kunci(K,i/40),O));x.fillStyle=g;x.fillRect(0,0,256,256)}),   // K: terang tekstur Pocket dari pusat ke tepi
  KL=[[0,1],[.05,.91],[.1,.75],[.15,.53],[.2,.38],[.25,.29],[.35,.24],[.5,.17],[.7,.09],[1,0]],
  R=[bulat(A,SM,[[0,1],[.08,1],[.15,.6],[.25,.38],[.4,.21],[.6,.11],[.8,.06],[1,0]]),   // titik
   bulat(B,[[0,0],[.62,.086],[.83,1]],[[0,.02],[.25,.06],[.5,.2],[.75,.45],[.975,.7],[1,0]]),   // cincin saat sampai
   ctex(64,16,x=>{for(let i=0;i<64;i++){const b=kunci([[0,1],[.4,.9],[1,0]],i/63),g=x.createLinearGradient(0,0,0,16);[[0,0],[.25,b*.55],[.5,b],[.75,b*.55],[1,0]].forEach(([r,q])=>g.addColorStop(r,w(A,q,SM)));x.fillStyle=g;x.fillRect(i,0,1,16)}}),   // ekor: kepala di kiri
   bulat(Kw,[[0,0],[.35,.086],[.83,1]],KL),bulat(Sp,[[0,0],[.45,.314],[.7,1]],KL)];   // kilat awal, cahaya saat sampai
  R.forEach(q=>ren.initTexture(q));return R})()),
 rad=K=>ctex(256,256,x=>{const g=x.createRadialGradient(128,128,0,128,128,128);for(let i=0;i<=80;i++)g.addColorStop(i/80,`rgb(255 255 255/${kunci(K,i/80).toFixed(3)})`);x.fillStyle=g;x.fillRect(0,0,256,256)}),
 /* gambar di sekitar ikon, digambar ulang dari ukuran tcgp/analysis/energy_icon_images; dijumlahkan ke layar seperti di Pocket (bukan ditimpa) */
 IKT=(()=>{const P=[[251,235,123],[255,199,113],[255,171,142],[253,140,123],[244,110,134],[227,112,142],[186,138,202],[133,201,255],[120,228,215],[126,253,142],[198,255,132],[255,255,112]],T={
  putih:rad([[0,1],[.98,1],[1,0]]),lembut:rad([[0,0],[.575,.01],[.65,.08],[.7,.17],[.75,.32],[.8,.51],[.85,.74],[.875,.81],[.9,.76],[.925,.44],[.95,.19],[1,0]]),tipis:rad([[0,0],[.94,0],[.96,.9],[.99,.9],[1,0]]),
  pelangi:ctex(256,256,x=>{for(let i=0;i<96;i++){const q=i/8,n=q|0,A=P[n],B=P[(n+1)%12];x.strokeStyle=`rgb(${A.map((v,j)=>Math.round(v+(B[j]-v)*(q-n))).join(' ')})`;x.lineWidth=40;x.beginPath();x.arc(128,128,112,i*Math.PI/48,(i+1.5)*Math.PI/48);x.stroke()}
   x.globalCompositeOperation='destination-in';x.drawImage(rad([[0,0],[.875,.02],[.9,.1],[.925,.41],[.95,.75],[.975,.95],[.99,.96],[1,0]]).image,0,0)}),
  kilau:ctex(256,256,x=>{for(const[a,b,r]of[[9,9,1.8],[96,25,3],[33,32,1.8],[103,40,1.8],[45,42,2.2],[90,50,1.8],[24,68,1.8],[107,69,3]]){const u=a/120*256,v=(1-b/84)*256,g=x.createRadialGradient(u,v,0,u,v,r*9);g.addColorStop(0,'#ffffc840');g.addColorStop(1,'#ffffc800');x.fillStyle=g;x.fillRect(0,0,256,256);
   x.fillStyle='#ffffc8';x.beginPath();x.moveTo(u-r*2.13,v);x.lineTo(u,v-r*3.05);x.lineTo(u+r*2.13,v);x.lineTo(u,v+r*3.05);x.fill()}})};Object.values(T).forEach(q=>ren.initTexture(q));return T})(),
 ELAJU=[[0,10],[.042,6.1],[.084,1.37],[.097,.96],[.211,.61],[.337,.34],[.506,.12],[.717,.01],[1,0]];   // kecepatan titik menurut umurnya
async function energiFx(k,s,fr,to,sl){const[titik,cincin,ekor,awal,sampai]=enTex(EPT[k]?k:'C'),U=s/.945,A={nb:1,at:1};
 vsp(awal,0xffffff,fr,3.26*U,200,(m,q)=>m.scale.setScalar(3.26*U*(1-q)),A);
 for(let j=0;j<4;j++){const L=400+Math.random()*100,z=(.2+Math.random()*.05)*U,v=V3(Math.cos(j*Math.PI/2)*.824,.566,Math.sin(j*Math.PI/2)*.824),p=fr.clone(),H=[fr.clone()],N=12;   // semburan kerucut 55,5°
  vsp(titik,0xffffff,fr,z,L,(m,q)=>{while(H.length*5<=q*L){const n=H.length,u=n*5/L;p.addScaledVector(v,kunci(ELAJU,u)*.005*U);if(n%4===0)p.lerp(to,Math.max(0,2*u-1));H.push(p.clone())}   // tarikannya bertumpuk tiap 20 md (FixedUpdate), jadi lintasannya melengkung
   m.position.copy(p);m.scale.setScalar(z*Math.min(1,(1-q)/.185))},{nb:1,at:2});
  const G2=new THREE.BufferGeometry(),P=new Float32Array(N*6),I=[],V=[];for(let i=0;i<N;i++){V.push(i/(N-1),0,i/(N-1),1);if(i)I.push(i*2-2,i*2-1,i*2,i*2-1,i*2+1,i*2)}G2.setAttribute('position',new THREE.BufferAttribute(P,3));G2.setAttribute('uv',new THREE.Float32BufferAttribute(V,2));G2.setIndex(I);
  const E=new THREE.Mesh(G2,new THREE.MeshBasicMaterial({map:ekor,transparent:true,depthWrite:false,depthTest:false,side:THREE.DoubleSide}));E.frustumCulled=false;E.renderOrder=30;scene.add(E);
  FXL.push({o:E,t0:performance.now(),dur:L,upd(q){const n=H.length-1,C=cam.getWorldDirection(V3(0,0,0)),pj=Math.min(n,L*.1);   // ekor = jejak selama setengah umur titik, menyempit sampai habis
   for(let i=0;i<N;i++){const x=n-pj*i/(N-1),h=H[Math.round(x)],d=H[Math.max(0,Math.round(x)-3)].clone().sub(H[Math.min(n,Math.round(x)+3)]).cross(C).normalize().multiplyScalar(.173*z*(1-i/(N-1))*Math.min(1,(1-q)/.185));P.set([h.x+d.x,h.y+d.y,h.z+d.z,h.x-d.x,h.y-d.y,h.z-d.z],i*6)}G2.attributes.position.needsUpdate=true}});setTimeout(()=>G2.dispose(),L+100);
  vsp(cincin,0xffffff,to,.01,350,(m,q)=>{m.scale.setScalar(.8*U*kunci([[0,0],[.1,.73],[1,1]],q));m.material.opacity=1-q},{...A,d:L});vsp(sampai,0xffffff,to,.01,350,(m,q)=>m.scale.setScalar(1.85*U*(1-q)),{...A,d:L})}
 await sleep(500);if(sl){const S0=sl.scale.clone(),D=.23*sl.getWorldScale(V3(0,0,0)).x,I=(tex,uk,al,g)=>vsp(tex,0xffffff,to,.01,430,(m,q)=>{const s=q*.43;m.scale.setScalar(D*kunci(uk,s));m.material.opacity=kunci(al,s);if(g){const e=Math.max(0,(s-.133)/.284);m.position.set(to.x-(.758+.067*e)*D,to.y,to.z+(.785+.106*e)*D)}},{at:2}),IS=[[0,1.3],[.017,1.5],[.117,1.15],[.183,1]];sl.visible=true;   // gerak ikon: detik → kali ukuran ikon / kepekatan
  FXL.push({o:new THREE.Object3D(),t0:performance.now(),dur:667,upd(q){sl.scale.copy(S0).multiplyScalar(kunci(IS,q*.667))}});
  I(IKT.putih,IS,[[0,1],[.117,1],[.183,0]]);I(IKT.pelangi,[[0,0],[.05,0],[.067,2],[.133,2.95],[.43,3]],[[0,0],[.017,0],[.05,1],[.117,.8],[.183,.17],[.417,0]]);
  I(IKT.tipis,[[0,1.7],[.1,1.7],[.133,2.4],[.183,2.7],[.417,3]],[[0,0],[.083,0],[.1,.5],[.417,0]]);I(IKT.lembut,[[0,1.2],[.117,1.2],[.183,2.44],[.35,2.91],[.43,3]],[[0,0],[.1,0],[.117,1],[.183,.2],[.417,0]]);
  I(IKT.kilau,[[0,1]],[[0,0],[.117,0],[.133,1],[.167,.96],[.2,.86],[.267,.54],[.333,.21],[.417,0]],1)}
 await sleep(667)}
/* mendarat sesudah evolusi: garis-garis cahaya tipis naik dari tepi kartu, lalu padam */
const DDG=(()=>{const P=[],N=6,r=.07,w=.5,h=.7;for(const[cx,cz,a0]of[[w-r,h-r,0],[-w+r,h-r,1],[-w+r,-h+r,2],[w-r,-h+r,3]])for(let i=0;i<=N;i++){const a=(a0+i/N)*Math.PI/2;P.push([cx+Math.cos(a)*r,cz+Math.sin(a)*r])}P.push(P[0]);
  const v=[],u=[],ix=[];let L=0;P.forEach(([x,z],i)=>{if(i)L+=Math.hypot(x-P[i-1][0],z-P[i-1][1]);v.push(x,0,z,x,1,z);u.push(L/3.7,0,L/3.7,1);if(i){const a=i*2;ix.push(a-2,a-1,a,a-1,a+1,a)}});
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(v,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));G.setIndex(ix);return G})(),
 DDT=ctex(1024,128,(x,w,h)=>{for(let i=0;i<58;i++){const l=2+i*37%6,t=h*(.45+(i*53%11)/20),g=x.createLinearGradient(0,h,0,h-t);g.addColorStop(0,'#fff');g.addColorStop(.35,'#ddfdfd');g.addColorStop(.7,'#26e0ffb0');g.addColorStop(1,'#2ff3ff00');x.fillStyle=g;x.fillRect(i*w/58+(i*29%9),h-t,l,t)}});   // garis tipis yang renggang, bukan dinding penuh
ren.initTexture(DDT);
function dindingCahaya(P,s){const m=new THREE.Mesh(DDG,new THREE.MeshBasicMaterial({map:DDT,transparent:true,depthWrite:false,side:THREE.DoubleSide}));m.position.copy(P);m.renderOrder=28;m.scale.set(s,.01,s);scene.add(m);
 FXL.push({o:m,t0:performance.now(),dur:480,upd(q){m.scale.set(s*1.02,s*2.3*keluar(Math.min(1,q*3)),s*1.02);m.material.opacity=q<.3?1:(1-q)/.7}});
 kuas(P,s,0x19ffff).lontar(VX.glow,6,{w:0xb4fafe,nb:0,r1:1.05,g:-.3,s:.1,dur:800})}
/* Kondisi Khusus baru saja kena, ala TCG Pocket: kartu dibasuh satu warna + simbol yang mudah dikenali; P = slotnya, d = giliran bila beberapa kondisi sekaligus */
function kondisiFx(k,g,P,s,d=0){const p=P.clone().setY(P.y+.35),{lontar,A}=kuas(p,s,TVX[k][3]),U=SU(),R=V3(1,0,0).applyQuaternion(cam.quaternion),di=(x,y)=>p.clone().addScaledVector(R,x*s).addScaledVector(U,y*s),tua=TVX[k][3];
 if(g)cahayaKartu(g,{poison:0x5a18c8,burn:0xc4210a,asleep:0x325ae2,paralyzed:0xffa600,confused:0x169311}[k],1700,{puncak:.72,naik:.2,d,basuh:1});
 ({poison(){for(let i=0;i<7;i++){const x=((i*5%7)/6-.5)*.8,y=.55-(i*3%7)/6*.9,b=.34+(i*37%10)/40;   // lendir menempel lalu meleleh turun
    vsp(bt('lendir',k),0xffffff,p,s,1500,(m,q)=>{const e=Math.min(1,q*6),w=1+.14*Math.sin(q*22+i)*(1-q);m.position.copy(di(x,y-.35*q*q));m.scale.set(s*b*e*w,s*b*e*(1.05/w+q*.5),1);m.material.opacity=q<.6?1:(1-q)/.4;menua(m,q,tua)},A({d:d+i*70}))}
   lontar(bt('percik',k),12,{r1:1.05,g:.35,s:.2,dur:1000,d:d+90})},
  burn(){for(let i=0;i<11;i++){const x=((i*7%11)/10-.5)*1.05,y=-.62+(i%3)*.3,b=.42+(i*37%10)/28;
    vsp(bt('lidah',k),0xffffff,p,s,950,(m,q)=>{const e=Math.min(1,q*5);m.position.copy(di(x+Math.sin(q*9+i)*.03,y+.75*q));m.scale.set(s*b*e*(1-q*.35),s*b*e*(1.25+.2*Math.sin(q*20+i)),1);m.material.rotation=Math.sin(q*8+i)*.12;m.material.opacity=q<.6?1:(1-q)/.4;menua(m,q,tua)},A({d:d+(i*5%11)*85}))}
   lontar(VX.glow,16,{w:0xffa23a,nb:0,r1:1.05,g:-.95,s:.15,dur:1200,d:d+100})},
  asleep(){for(let i=0;i<4;i++)vsp(bt('huruf',k),0xffffff,p,s,1500,(m,q)=>{m.position.copy(di(-.38+q*.95+Math.sin(q*7+i*2)*.1,-.05+q*.95));m.scale.setScalar(s*(.2+.42*q));m.material.rotation=-.2+Math.sin(q*5+i)*.22;m.material.opacity=Math.min(1,q*6)*(q<.6?1:(1-q)/.4);menua(m,q,tua)},A({d:d+i*400}));
   lontar(VX.glow,10,{w:0xbefdfc,nb:0,r1:.95,g:-.5,s:.2,dur:1500,d:d+80});for(let i=0;i<4;i++)vsp(bt('angin','C'),0xa9d8ff,p,s,1500,(m,q)=>{m.position.copy(di((i/3-.5)*.9+q*.12,-.45+(i%2)*.2));m.scale.setScalar(s*(.7+q*.3));m.material.opacity=.5*Math.sin(Math.PI*q)},A({d:d+i*60,at:.5}))},
  paralyzed(){for(let i=0;i<11;i++){const y=.6-(i*5%11)/10*1.2,x=((i*7%5)/4-.5)*.24,r=((i*29%9)/8-.5)*.7;
    vsp(bt('zig',k),0xffffff,di(x,y),s,150+(i%3)*50,(m,q)=>{m.scale.set(s*1.25,s*.3*(1-q*.4),1);m.material.opacity=Math.floor(q*6)%3===1?.35:1},A({r,d:d+i*125}))}
   for(let i=0;i<3;i++)vsp(VX.glow,0xffd84a,p,s,420,(m,q)=>{m.scale.setScalar(s*(1.5+q*.7));m.material.opacity=.55*(1-q)},{at:.5,d:d+i*450})},
  confused(){for(let i=0;i<5;i++)vsp(bt('kabut',k),0xffffff,p,s,1500,(m,q)=>{const a=i/5*6.28+q*1.6;m.position.copy(di(Math.cos(a)*.34,Math.sin(a)*.45));m.scale.setScalar(s*(.62+q*.2));m.material.opacity=.75*Math.sin(Math.PI*q)},A({at:.5,d:d+i*40}));
   for(const[x,y,b,e]of[[0,.05,.95,0],[-.4,.5,.42,220],[.42,-.42,.48,380]])vsp(bt('uzu',k),0xffffff,di(x,y),s,1450,(m,q)=>{m.scale.setScalar(s*b*Math.min(1,q*6)*(1+.07*Math.sin(q*14)));m.material.rotation=-q*9;m.material.opacity=q<.65?1:(1-q)/.35;menua(m,q,tua)},A({d:d+e}))}})[k]()}
/* devolusi: dua pusaran energi biru mengitari kartu yang membiru, kartu evolusinya lepas di 0,5 dtk, lalu garis tepi kartu tipis melebar */
function devolusiFx(g,P,s){const D=520,tepi=new THREE.Mesh(GEO,new THREE.MeshBasicMaterial({map:RG[0].material.map,color:0x95fff7,transparent:true,opacity:0,depthWrite:false})),biru=new THREE.Mesh(GEO,new THREE.MeshBasicMaterial({color:0x0f3fb8,transparent:true,opacity:0,depthWrite:false}));
 biru.renderOrder=28;tepi.renderOrder=28;scene.add(biru,tepi);const t0=performance.now();
 FXL.push({o:biru,t0,dur:1000,upd(q){biru.position.copy(g.position);biru.position.y+=.03;biru.rotation.copy(g.rotation);biru.scale.copy(g.scale);biru.material.opacity=.92*(q<.46?(q/.46)**1.5:q<.56?1:(1-q)/.44)}},
  {o:tepi,t0:t0+560,dur:1300,upd(q){if(q<0)return;tepi.position.set(P.x,P.y+.05,P.z);tepi.rotation.x=-Math.PI/2;tepi.scale.setScalar(s*(1.04+.2*keluar(q)));tepi.material.opacity=q<.2?q/.2:(1-q)/.8}});
 for(let u=0;u<2;u++)for(let i=0;i<24;i++){const f=i/23,a=u*Math.PI+f*7.5,r=s*(1.08-.42*f),at=x=>V3(P.x+Math.cos(x)*r,P.y+.12+f*.5*s,P.z+Math.sin(x)*r*1.12);   // dua untai, mengecil sambil naik
  vsp(VX.streak,[0x95fff7,0x6fa4eb,0x3b6fe0][i%3],at(a),s,D,(m,q)=>{const b=a+q*1.1,p=at(b);m.position.copy(p);m.material.rotation=sang(at(b-.1),at(b+.1));m.scale.set(s*.62*(1-q*.4),s*.2*(1-q*.6),1);m.material.opacity=Math.min(1,q*6)*(1-q)},{at:1,nb:i%2,d:f*430})}
 const{lontar}=kuas(P.clone().setY(P.y+.3),s,0x1c3174);lontar(VX.glow,14,{w:0x6fa4eb,nb:0,d:520,r1:1.15,g:-.35,s:.2,dur:1000})}
/* Ability dipakai (juga efek Stadium): kartu menyala kuning, kerucut sinar memancar, debu cahaya dua ukuran naik; 1,5 dtk. Efek Ringkas: kartunya saja yang menyala */
const KRT=ctex(256,128,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'#fff0');g.addColorStop(.3,'#ffffffd0');g.addColorStop(1,'#fff0');x.fillStyle=g;x.filter='blur(3px)';x.beginPath();x.moveTo(0,h/2-3);x.lineTo(w,6);x.lineTo(w,h-6);x.lineTo(0,h/2+3);x.fill()});
function abilityFx(g){const s=g.scale.x,p=above(g,.25);cahayaKartu(g,'#ffa600',1000,{puncak:.8,naik:.2});if(RMO)return;const{lontar,A}=kuas(p,s,0xffa600),U=SU(),R=V3(1,0,0).applyQuaternion(cam.quaternion);
 vsp(VX.glow,0xffd84a,p,1,1100,(m,q)=>{m.scale.setScalar(s*(2.3+q*.8));m.material.opacity=Math.sin(Math.PI*Math.min(1,q*1.2+.05))*.45},{at:.5});
 for(let i=0;i<10;i++){const a0=i/10*Math.PI*2+(i*37%5)*.09,l=s*(1.25+(i*53%10)/14);
  vsp(KRT,i%3?0xf7ff7c:0xffc400,p,1,1250,(m,q)=>{const a=a0+q*.35,e=keluar(Math.min(1,q*2.2)),u=R.clone().multiplyScalar(Math.cos(a)).addScaledVector(U,Math.sin(a));m.position.copy(p).addScaledVector(u,l*(.35+.3*e));m.scale.set(l*(.4+.6*e),s*.55,1);m.material.rotation=a;m.material.opacity=.8*Math.min(1,q*7)*(1-q)},{at:1,d:60+(i%3)*50})}
 lontar(VX.glow,14,{w:0xf7ff7c,nb:0,d:90,r1:1.25,g:-.5,s:.2,dur:1200});lontar(kcBulat(),9,{d:140,r1:1.05,g:-.65,s:.13,dur:1300,tua:0xc6ff3d})}
const kcBulat=()=>BTX.bulat||(BTX.bulat=ctex(64,64,x=>{x.fillStyle='#fff';x.shadowColor='#b6ff1a';x.shadowBlur=10;for(let i=0;i<3;i++){x.beginPath();x.arc(32,32,17,0,7);x.fill()}}));
/* kekuatan Pokémon naik/turun ala TCG Pocket (tools/ref/pocket-vfx-naik.jpg, -turun.jpg): kabut, garis cahaya, dan cincin tipis yang naik (emas) atau tenggelam (biru) sambil melebar; T = {x,y,z,s} kartunya */
const CDG=new THREE.RingGeometry(.485,.5,72);
function cahayaDaya(T,naik){const s=T.s,P=V3(T.x,T.y+.15,T.z),up=SU(),D=naik?850:950,W=naik?[0xff9a3c,0xffc861,0xfff1c4]:[0x3b82f6,0x38bdf8,0xc7e6ff];
 vsp(VX.glow,W[0],P.clone().addScaledVector(up,.2*s),1,D,(m,q)=>{m.scale.set(s*1.75,s*2.1,1);m.material.opacity=Math.sin(Math.PI*q)*.6});
 for(let i=0;i<16;i++){const ox=((i*7%16)/15-.5)*1.05*s,l=s*(.35+Math.random()*.5),a=(Math.random()*.5-.75)*s;
  vsp(VX.pillar,W[i%3],P,1,420+Math.random()*240,(m,q)=>{const e=naik?q:1-q;m.position.set(P.x+ox,P.y,P.z).addScaledVector(up,a+e*1.5*s);m.scale.set(s*.05,l,1);m.material.opacity=Math.sin(Math.PI*q)},{d:i*28,r:naik?0:Math.PI})}
 for(let i=0;i<(naik?3:2);i++){const m=new THREE.Mesh(CDG,new THREE.MeshBasicMaterial({color:naik?W[1+i%2]:[0x818cf8,0x60a5fa][i],transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;scene.add(m);
  FXL.push({o:m,t0:performance.now()+160+i*130,dur:D-160,upd(q){if(q<0)return;const e=1-(1-q)**2,k=s*(1.05+e*.85);m.position.set(P.x,P.y+.05+(naik?e:1-e)*.7*s,P.z).addScaledVector(up,naik?.15*s+e*.3*s:.4*s-e*.6*s);m.scale.set(k,k*.62,1);m.material.opacity=Math.sin(Math.PI*Math.min(1,q*1.15))*.95}})}}
const DOMEG=new THREE.IcosahedronGeometry(1,1);
function dome(g){const m=new THREE.Mesh(DOMEG,new THREE.MeshBasicMaterial({color:0xbae6fd,wireframe:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));scene.add(m);
 FXL.push({o:m,t0:performance.now(),dur:1500,upd(p){m.position.copy(g.position);m.scale.set(g.scale.x*.78,g.scale.x*.5,g.scale.x);m.rotation.y=p*1.6;m.material.opacity=Math.sin(Math.PI*p)*.9}})}
/* ---------- gerak penyerang: panggung (samping, menjauhi celah pita), terjang, kembali ---------- */
const setOff=(gs,x,z,o)=>gs.forEach(g=>{const u=g.userData;u.off.x=x;u.off.z=z;Object.assign(u,o)});
/* kartu serangan gagal: kanan, kiri, kanan, kiri, diam (detik → geser dalam lebar kartu, dari B_Card_fail) */
const GOY=[[0,0],[.033,.078],[.067,.134],[.1,.154],[.233,-.138],[.367,.127],[.5,-.053],[.6,0]],goyang=t=>{const i=Math.max(1,GOY.findIndex(k=>t<=k[0])),[a,x]=GOY[i-1],[b,y]=GOY[i],q=(t-a)/(b-a);return x+(y-x)*(i<4?q:(1-Math.cos(Math.PI*q))/2)};
const lekat=m=>[...m.en,...toolsOf(m)].map(c=>M.get(c.id)).filter(Boolean);   // kartu yang terpasang di bawah Pokémon
function stageAtk(a,sd){const g=M.get(a.id);if(!g)return;UI.lone=a.id;lekat(a).forEach(q=>q.visible=false);/* menyerang: hanya kartu Pokémon itu yang tampak (user) */const m=sd==='p'?1:-1,P=portrait(),st=[(P?1.1:1.95)*m,P?.45*m+1.2/Math.tan(ELEV):.65*m,.16*m];/* HP: kamera miring membuat kartu terangkat (1,2) tampak naik; geser balik supaya pita tidak menutupi nama & HP */const u=g.userData;u.stg=st;u.off.x=st[0];u.off.z=st[1];Object.assign(u,{lift:1.2,stz:st[2],dash:0})}
const restage=c=>c.gs.forEach(g=>{const u=g.userData,s=u.stg;if(s){u.off.x=s[0];u.off.z=s[1];Object.assign(u,{lift:1.2,stz:s[2]})}});
function homeAtk(c){c.gs.forEach(g=>{const u=g.userData;u.stg=null;u.off.x=u.off.z=0;Object.assign(u,{lift:0,stz:0,dash:1})});setTimeout(()=>{c.gs.forEach(g=>g.userData.dash=0);if(UI.lone===c.a.id){UI.lone=null;lekat(c.a).forEach(q=>q.visible=true)}},450)}
function dashAtk(c,f=.82,trail=1){const T=c.g.userData.t,tp=c.t.position,a=above(c.g,.3),b=above(c.t,.3);setOff(c.gs,(tp.x-T.x)*f,(tp.z-T.z)*f,{lift:.2,stz:0,dash:1});
 if(trail)FXL.push({o:new THREE.Object3D(),t0:performance.now(),dur:200,upd(){vsp(VX.streak,c.col,above(c.g,.3),1,240,(m,k)=>{m.scale.set(1.5,.3*(1-k),1);m.material.opacity=.7*(1-k)},{r:sang(a,b)})}});
 return sleep(190)}
/* ---------- resep per jurus (c: a=Pokémon penyerang, g/t=mesh penyerang/target, col=warna tipe, big=skala menurut damage) ---------- */
const APOS=c=>above(c.g,.45),TPOS=c=>above(c.t,.5);
const VR={
 ram:async c=>{await dashAtk(c);const q=TPOS(c);boom(q,c.col,c.big);spray(q,VX.puff,0xe5e7eb,5,{nb:1,sp:.9,up:.3,g:0,s:.55})},
 kick:async c=>{await dashAtk(c,.86);const q=TPOS(c);boom(q,c.col,c.big*1.15);slash(q,0xffffff,.6,{len:1.5,th:.34});spray(q,VX.puff,0xffffff,6,{nb:1,sp:.9,up:.4,g:0,s:.55})},
 slap:async c=>{await dashAtk(c,.8);const q=TPOS(c);slash(q,0xffffff,-.45,{len:2.2,th:.42,dur:300});slash(q,c.col,-.45,{len:2.5,th:.7,dur:360});boom(q,c.col,c.big)},
 enslap:async c=>{const a=APOS(c),q=TPOS(c);for(const e of c.a.en){const k=orbKey(e),b=orbMesh(k,1),s=c.g.scale.x*1.7;b.rotation.x=-Math.PI/2;scene.add(b);   // Energi yang terpasang dilempar satu per satu
   FXL.push({o:b,t0:performance.now(),dur:320,upd(p){b.position.lerpVectors(a,q,p);b.position.y+=Math.sin(Math.PI*p)*.9;b.scale.setScalar(s)}});setTimeout(()=>spray(q,VX.glow,AURAC[k]||0xffffff,6,{s:.22}),320);await sleep(160)}
  await sleep(160);await VR.slap(c)},
 bite:async c=>{const q=TPOS(c),n=c.at.fx==='jaw'&&c.a.dmg>0?2:1;dashAtk(c,.45,0);for(let i=0;i<n;i++){jaws(q,c.big);await sleep(i<n-1?260:200)}boom(q,0xff4d6d,c.big*.85)},
 wing:async c=>{await dashAtk(c,.86);const q=TPOS(c);slash(q,0xffffff,.85,{len:2});slash(q,0xbfe9ff,-.85,{len:2,d:70});boom(q,0xffffff,c.big*.9)},
 stab:async c=>{const q=TPOS(c),n=c.n||0,N=Math.max(1,n);for(let i=0;i<N;i++){await dashAtk(c,.72,0);   // tusukan sebanyak Kepala; 0 = meleset
   if(n){slash(q,0xffffff,-1.1+i*1.05,{len:1.3,th:.16,dur:220});vsp(VX.star,0xffffff,q,1,220,(m,k)=>m.material.opacity=1-k);shake(.05)}else spray(q,VX.puff,0xd1d5db,6,{nb:1,up:.3,g:0,s:.5});
   if(i<N-1){restage(c);await sleep(170)}}},
 landing:async c=>{const T=c.g.userData.t,tp=c.t.position;setOff(c.gs,tp.x-T.x,tp.z-T.z,{lift:3,stz:0,dash:0});await sleep(450);
  setOff(c.gs,(tp.x-T.x)*.95,(tp.z-T.z)*.95,{lift:0,dash:1});await sleep(150);const q=TPOS(c);boom(q,c.col,c.big*1.2);ring(q.x,q.z,0xffffff);spray(q,VX.puff,0xe5e7eb,9,{nb:1,sp:1.4,up:.3,g:0,s:.7})},
 psy:async c=>{const a=APOS(c),q=TPOS(c);c.g.userData.pop=.4;await waves(a,q,c.col,3,460,120);vsp(VX.glow,c.col,q,2.6,620,(m,k)=>m.material.opacity=.9*(1-k));spray(q,VX.hex,c.col,12,{sp:1,up:1.2,g:.4});shake(.06);
  if(c.at.fx==='conf')vsp(VX.swirl,0xffd6ff,q,1.4,950,(m,k)=>{m.material.rotation=-k*9;m.material.opacity=k<.7?1:(1-k)/.3})},
 fire:async c=>{const a=APOS(c),q=TPOS(c),F=bt('lidah','R');c.g.userData.pop=.5;await shot(a,q,{tex:F,s:.95,dur:420,h:.9,trail:0xff6a00,nb:1});boom(q,0xff7a1a,c.big)},
 arrow:async c=>{const a=APOS(c),q=TPOS(c);await shot(a,q,{tex:VX.arrow,col:0xe9d5ff,s:1.4,dur:300,h:.15,trail:0x7c3aed,r:1,ar:.25});slash(q,0xa855f7,.8,{len:1.7});slash(q,0xa855f7,-.8,{len:1.7,d:50});boom(q,0x9333ea,c.big)},
 explode:async c=>{c.g.userData.sh=1.6;vsp(VX.glow,0xff2d2d,APOS(c),2.6,520,(m,k)=>m.material.opacity=Math.sin(Math.PI*k));await sleep(380);const q=TPOS(c),F=stex('flame');   // marah: bergetar merah lalu bola ledakan
  await shot(APOS(c),q,{col:0xff3b1f,s:.85,dur:430,h:1.5,trail:0xff8a3d});[0xffffff,0xffb347,0xff3b1f].forEach((cl,i)=>vsp(VX.glow,cl,q,1,520+i*130,(m,k)=>{m.scale.setScalar((1.3+i*.9)*c.big*(.4+k));m.material.opacity=1-k}));
  spray(q,VX.puff,0x52525b,10,{nb:1,sp:1.6,up:1.2,g:0,s:.95,dur:950});spray(q,F,0xffa040,22,{sp:1.8,up:2,g:.6,s:.5});boom(q,0xff3b1f,c.big*1.4);shake(.32);flashc('#ff5a1f')},
 union:async c=>{const a=APOS(c);for(const m of G[c.sd].bench){const g=M.get(m.id);if(g)shot(above(g,.4),a,{col:0xfef3c7,s:.38,dur:440,h:.6,trail:0xfde68a})}await sleep(460);   // tiap Bench menyalurkan cahaya
  vsp(VX.glow,0xffffff,a,2.3,420,(m,k)=>m.material.opacity=1-k);const q=TPOS(c);await waves(a,q,[0xa5f3fc,0xf0abfc,0xfde68a],3,380,90);boom(q,0xfef3c7,c.big)},
 crystal:async c=>{const a=APOS(c),q=TPOS(c);[0xa5f3fc,0xf0abfc,0xfde68a,0xbbf7d0,0xc7d2fe].forEach((cl,i)=>shot(a,q,{tex:VX.hex,col:cl,s:.55,dur:400,h:.3+i*.18,trail:null}));await sleep(410);
  boom(q,0xe0f2fe,c.big);spray(q,VX.hex,0xe0f2fe,14,{sp:1.2,up:1.3});setTimeout(()=>dome(c.g),300)},
 call:async c=>{const a=APOS(c),S=G[c.sd],m=c.sd==='p'?1:-1;for(let i=0;i<3;i++)setTimeout(()=>ring(a.x,a.z,c.col),i*170);   // panggilan: bintang ke slot Bench kosong
  for(const i of kotakKosong(c.sd).slice(0,2)){const[x,z]=Z.ben(i,m);shot(a,V3(x,.4,z),{tex:stex('star'),col:0xfde68a,s:.55,dur:560,h:1.1,trail:0xfff7c2})}await sleep(600)},
 ghost:async c=>{const a=APOS(c),q=TPOS(c);await shot(a,q,{col:0xd8b4fe,s:.75,dur:560,h:.5,trail:0x6d28d9,wob:.3});vsp(VX.swirl,0xa855f7,q,1.2,620,(m,k)=>{m.material.rotation=k*6;m.material.opacity=1-k});boom(q,0x7c3aed,c.big*.85)},
 phantom:async c=>{const a=APOS(c),q=TPOS(c);await shot(a,q,{col:0xe9d5ff,s:1.15,dur:520,h:2.2,trail:0x7c3aed});boom(q,0x9333ea,c.big*1.2);
  const B=G[opp(c.sd)].bench.map(m=>M.get(m.id)).filter(Boolean);for(let i=0;i<6&&B.length;i++){const b=above(B[i%B.length],.4);setTimeout(()=>shot(q,b,{col:0xc4b5fd,s:.42,dur:380,h:.8,trail:0x7c3aed}).then(()=>spray(b,VX.glow,0xa78bfa,5,{s:.25,sp:.6})),120+i*70)}},
 slash:async c=>{await dashAtk(c,.6,0);const q=TPOS(c),u=V3(.2,0,.08);for(let i=-1;i<=1;i++)slash(q.clone().addScaledVector(u,i),c.col,-.95,{len:1.9,th:.24,d:(i+1)*55});boom(q,c.col,c.big*.9)},
 water:async c=>{const a=APOS(c),q=TPOS(c);for(let i=0;i<10;i++)setTimeout(()=>shot(a,q,{tex:bt('percik','W'),s:.4,dur:300,h:.3+i%3*.15,trail:i%2?0x61c5ff:null,nb:1,put:4}),i*35);await sleep(340);boom(q,0x38bdf8,c.big)},
 leaf:async c=>{const a=APOS(c),q=TPOS(c),F=bt('daun','G');for(let i=0;i<8;i++)setTimeout(()=>shot(a,q,{tex:F,s:.42,dur:460,h:.6,trail:null,wob:.35,nb:1,put:7}),i*45);await sleep(480);boom(q,0x22c55e,c.big)},
 zap:async c=>{const a=APOS(c),q=TPOS(c);bolt(a,q,0xfde047);await sleep(110);bolt(q.clone().add(V3(0,2.6,0)),q,0xffffff);boom(q,0xfacc15,c.big);await sleep(120)},
 /* serangan gagal ala TCG Pocket (AttackFailed, 1 dtk): panel HP hilang, kartu bergoyang di dtk 0,08-0,68, HP kembali di 0,52. Tanpa kilatan dan tanpa angka; pesannya dari log di engine.js (beserta alasannya) */
 fail:async c=>{homeAtk(c);if(RMO)return sleep(500);
  const o=OV.get(c.a.id),u=c.g.userData,s=u.t.s;if(o)o.g.visible=false;await sleep(80);
  FXL.push({o:new THREE.Object3D(),t0:performance.now(),dur:600,upd(p){u.goy=p<1?goyang(p*.6)*s:0}});await sleep(440);if(o)o.g.visible=true;await sleep(480)},
 buff:async c=>{vsp(VX.glow,c.col,APOS(c),2.2,500,(m,k)=>m.material.opacity=Math.sin(Math.PI*k));await sleep(420)}};
const VFX_FX={turbo:'fire',conf:'psy',draw2:'bite',jaw:'bite',arrow:'arrow',ledak:'explode',call:'call',en40:'enslap',union:'union',opal:'crystal',flip3:'stab',landing:'landing',dive:'phantom'},
 VFX_KW=[[/gigit|taring|kunyah|bite|fang|jaw/,'bite'],[/tendang|nendang|kick/,'kick'],[/tepuk|nepuk|tampar|nampar|pukul|mukul|tinju|slap|punch/,'slap'],[/sayap|wing/,'wing'],   // bentuk berimbuhan: menepuk, menyerang, menusuk...
  [/tusuk|nusuk|patuk|matuk|peck|stab/,'stab'],[/panah|arrow/,'arrow'],[/ledak|explo/,'explode'],[/dendam|grudge|hantu|phantom/,'ghost'],[/\bapi\b|flare|fire|blaze|bakar/,'fire'],[/psy|psiko/,'psy'],
  [/cakar|claw|tebas|nebas|sabet|slash/,'slash'],[/terjang|nerjang|serang|nyerang|sundul|nyundul|hantam|tabrak|nabrak|head|tackle|\bram\b/,'ram']],
 VFX_TY={D:'slash',M:'slash',P:'psy',R:'fire',W:'water',G:'leaf',L:'zap',F:'kick',N:'ram',C:'ram'};
const vfxOf=(card,at)=>VFX_FX[at.fx]||(VFX_KW.find(([r])=>r.test(at.n.toLowerCase()))||[])[1]||VFX_TY[card.type]||'ram';
const ATK={kena:null};   // id Pokémon Bertarung lawan yang sedang diserang Pokémon ex: benturannya versi besar (dipakai sekali oleh FX.hit)
/* serangan Pokémon ex di HP, ala TCG Pocket: kamera mendekat ±1,3 dtk, merebah 10° dan miring 3,4°; pil dan tombol disembunyikan (body.dekat). Layar tinggi (LAY.k): kartunya sudah lebih besar, jadi mendekat lebih sedikit; x: ke arah penyerang, supaya kartunya utuh di layar */
async function atkIntro(o){const a=o.mon,c=a.card,g=M.get(a.id),b=$('atkb');b.innerHTML=`<b>${o.name}</b><small>${cname(c)}</small>`;tyVars(b,c.type);b.style.setProperty('--by',(o.sd==='p'?-2:2)+'vh');   // geser sedikit ke arah bek
 siapTipe(c.type);if(g){stageAtk(a,o.sd);gather(g,VC(c.type))}!LAYMODE&&/ ex$/.test(c.n)?camFx(1.5-.2*LAY.k,0,{x:o.sd==='p'?.5:-.4,el:-.175,rl:.06,t:350}):camFx(1.13,0,{t:280});   // tanpa pelat aura di belakang kartu (user: tidak perlu)
 b.classList.remove('on');void b.offsetWidth;b.classList.add('on');/* pukulan mulai saat pita sedang keluar (85% animasinya), bukan sesudahnya */await sleep(1270);camFx();if(RMO)b.classList.remove('on');else b.onanimationend=()=>b.classList.remove('on');await sleep(60)}
Object.assign(FX,{
 /* Pokémon Tool bereaksi, ala TCG Pocket: papan menggelap kecuali di sekitar kotak Tool yang membesar, garis cahaya memusat ke situ lalu berkilat putih, label nama
    tampil; gelap hilang (±1,6 dtk), baru efeknya dijalankan mesin. att: Tool yang membalas dengan Token Kerusakan, duri melesat ke penyerang */
 toolspot:async(tool,mon,att)=>{const o=OV.get(mon.id),tb=()=>o&&o.tb&&o.tb[tool.id],ag=att&&M.get(att.id),l=$('tfx'),P=new THREE.Vector3(),besar=k=>{const b=tb();if(b){b.scale.setScalar(1+1.3*k);b.position.x=TBXY(0)[0]+.2*k;b.position.z=.05+.3*k}},t=showTag(`<b><em>Pokémon Tool</em>${cname(tool)}</b>`,M.get(mon.id),1);
  try{if(tb()){tb().getWorldPosition(P);const k=o.g.scale.x,[x,y]=px2(P.x+.2*k,P.y+.3*k,P.z),r=Math.max(46,Math.abs(px2(P.x+.3*k,P.y,P.z)[0]-px2(P.x-.3*k,P.y,P.z)[0]));
    if(!RMO)FXL.push({o:new THREE.Object3D(),t0:performance.now(),dur:1720,upd(p){besar(p<.13?bkOut(p/.13):p>.88?(1-p)/.12:1)}});
    l.style.cssText=`--x:${x}px;--y:${y}px;--r:${r}px`;const hw=t.offsetWidth/2,at=y-r*.95;t.style.left=Math.min(innerWidth-6-hw,Math.max(6+hw,x))+'px';t.style.top=(at-t.offsetHeight<6?y+r*.95+t.offsetHeight:at)+'px';l.innerHTML='<i></i>'+Array.from({length:14},(_,i)=>`<s style="--a:${i*360/14+(i%3)*7}deg;--d:${(i%4)*60}ms"></s>`).join('');l.className='on'}
   await sleep(RMO?700:1500);l.className='';await sleep(220);if(tb()&&ag){await shot(P,above(ag,.5),{tex:VX.star,col:0xfde68a,s:.75,dur:380,h:.9,trail:0xfcd34d});boom(above(ag,.5),0xfcd34d,.9)}await sleep(120)}
  finally{l.className='';besar(0);t.classList.remove('on','tool')}},
 strike:async o=>{const a=o.a,g=M.get(a.id);if(!g)return;const t=o.tgt&&M.get(o.tgt.id),
  c={a,g,t,gs:[g],sd:o.sd,at:o.at,n:o.n,col:VC(a.card.type),big:Math.min(1.7,.85+Math.max(0,(o.n||0)*10)/160)};   // n = damage akhir/10 (Kepala untuk flip3)
 const k=o.fail?'fail':t?vfxOf(a.card,o.at):'buff';ATK.kena=t&&/ ex$/.test(a.card.n)&&G[opp(o.sd)].active===o.tgt?o.tgt.id:null;
 try{await VR[k](c)}finally{homeAtk(c)}}});
