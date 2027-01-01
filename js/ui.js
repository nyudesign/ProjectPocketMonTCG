/* ===== INTERAKSI & ALUR UI ===== */
/* gambar tidak bisa disalin, disimpan, atau diseret keluar lewat menu browser (klik kanan, tekan lama, seret); kolom tulis tetap punya menunya. Di iPhone: -webkit-touch-callout di css. Bukan pengaman mutlak: alat pengembang dan tangkapan layar tetap bisa */
for(const n of['contextmenu','dragstart'])document.addEventListener(n,e=>{if(!e.target.closest?.('input'))e.preventDefault()});
const px2=(wx,wy,wz)=>{const v=new THREE.Vector3(wx,wy,wz).project(cam);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]};
/* Trainer lawan ala PTCGL: kartu meluncur pelan dari tangan lawan (atas, miring, memudar masuk), tampil besar sesaat di tengah layar,
   lalu mengecil tepat ke tempat kartu dimainkan (playSpot). Dibuat pelan agar tidak mengagetkan (permintaan user) */
/* gambar kartu harus sudah siap sebelum tampil (tidak ada kartu kosong). Sinyal lemah: coba ulang dengan jeda; hasilnya masuk cache browser + Service Worker (sw.js) */
const muatGambar=(u,n=3)=>new Promise(r=>{const i=new Image();i.onload=()=>i.decode().then(r,r);i.onerror=()=>n?setTimeout(()=>muatGambar(u,n-1).then(r),1200*(4-n)):r();i.src=u}),
 imgReady=(urls,ms=2500)=>Promise.race([Promise.all([...new Set(urls)].map(u=>muatGambar(u))),sleep(ms)]);   // lewat batas waktu: tampil skeleton kartu (img.sk), bukan bingkai kosong
async function cardFlyIn(c,sd){await imgReady([imgOf(c)]);
 const box=$('cfx'),cf=document.createElement('div');cf.className='cf';cf.innerHTML=`<div class="face fr"><img class="sk" src="${imgOf(c)}" alt="${cname(c)}"></div>`;box.append(cf);box.style.display='block';
 const P=playSpot(sd),[sx,sy]=px2(0,LAY.ohy,LAY.ohandZ||-5),[tx,ty]=px2(P[0],P[1],P[2]),th=Math.abs(px2(P[0],P[1],P[2]+.7*P[3])[1]-px2(P[0],P[1],P[2]-.7*P[3])[1]),
  ch=cf.offsetHeight||400,cx=innerWidth/2,cy=innerHeight/2;
 const A=(kf,o)=>cf.animate(kf,{fill:'forwards',...o}).finished;
 await A([{transform:`translate(${sx-cx}px,${sy-cy}px) scale(.16) rotate(-12deg)`,opacity:0},{transform:`translate(${(sx-cx)*.45}px,${(sy-cy)*.45}px) scale(.55) rotate(-6deg)`,opacity:.85,offset:.4},{transform:'translate(0,-8px) scale(1.02) rotate(1deg)',opacity:1,offset:.82},{transform:'translate(0,0) scale(1) rotate(0)',opacity:1}],{duration:1100,easing:'cubic-bezier(.45,.05,.3,1)'});
 await sleep(1250);
 await A([{transform:'translate(0,0) scale(1)'},{transform:`translate(${tx-cx}px,${ty-cy}px) scale(${th/ch})`}],{duration:650,easing:'cubic-bezier(.5,0,.3,1)'});
 cf.remove();box.style.display='none'}
/* kartu diperlihatkan menghadap layar (DOM, selalu lurus ke layar): terbang dari 'from' sambil berbalik, berjajar besar di tengah
   (HP: 3 per baris, desktop: 2 baris bila >5), lalu terbang ke 'to' sambil berbalik lagi menjadi punggung kartu */
async function cardShow(cards,from,to,hold,o={}){await imgReady(cards.map(imgOf));const box=$('cfx'),n=cards.length,cx=innerWidth/2,cy=innerHeight/2;box.style.display='block';   // to: [x,y] (kembali tertutup) atau i=>({x,y,h}) (tetap terbuka, tinggi h px); o.dy/o.hk: geser & batas tinggi grid
 const els=cards.map(c=>{const e=document.createElement('div');e.className='cf';e.innerHTML=`<div class="face fr"><img class="sk" src="${imgOf(c)}" alt="${cname(c)}"></div><div class="face bk"><img src="${BACKU}" alt=""></div>`;box.append(e);return e}),
  ch=els[0].offsetHeight||400,w=ch*5/7,cols=portrait()?Math.min(n,3):n>5?Math.ceil(n/2):n,rows=Math.ceil(n/cols),k=Math.min(1,(innerWidth-40)/(cols*(w+12)),innerHeight*(o.hk||.78)/(rows*(ch+12))),
  X=i=>{const r=(i/cols)|0,m=Math.min(cols,n-r*cols);return(i%cols-(m-1)/2)*(w+12)*k},Y=i=>(((i/cols)|0)-(rows-1)/2)*(ch+12)*k+(o.dy||0),F=i=>typeof from==='function'?from(i):from,T=i=>typeof to==='function'?to(i):{x:to[0],y:to[1],h:ch*.12,back:1};
 await Promise.all(els.map((e,i)=>e.animate([{transform:`translate(${F(i)[0]-cx}px,${F(i)[1]-cy}px) scale(.14) rotateY(${F(i)[2]?0:180}deg)`},{transform:`translate(${X(i)}px,${Y(i)}px) scale(${k}) rotateY(0)`}],{duration:560,delay:i*90,easing:'cubic-bezier(.2,.8,.25,1)',fill:'both'}).finished));
 await sleep(hold);
 await Promise.all(els.map((e,i)=>{const t=T(i);return e.animate([{transform:`translate(${X(i)}px,${Y(i)}px) scale(${k}) rotateY(0)`},{transform:`translate(${t.x-cx}px,${t.y-cy}px) scale(${t.h/ch}) rotateY(${t.back?180:0}deg)`,opacity:t.back?.7:1}],{duration:460,delay:i*60,easing:'ease-in',fill:'forwards'}).finished}));
 els.forEach(e=>e.remove());box.style.display='none'}
const TRC={item:0x3b82f6,supporter:0xf97316,stadium:0x22c55e,tool:0xa855f7};
/* kartu mendarat di tempat main: cincin + percikan warna jenis kartu (tanpa kilat layar: user, tidak enak di mata) */
function playSplash(c,sd){const P=playSpot(sd),col=c.ace?0xec4899:TRC[c.k]||0x3b82f6;ring(P[0],P[2],col);burst(P[0],P[2],col,60,2.4,.2);burst(P[0],P[2],0xffffff,24,1.6)}
/* MULAI! sebagai logo garis bersudut potong (selaras Chakra Petch), 3 lapis jalur yang sama: merah & kuning tipis memimpin, putih tebal menyusul ("!" putihnya kuning) */
/* logo garis (MULAI, MENANG, KALAH, SERI): hanya katanya, tanpa teks lain (user): tiap huruf = [lebar, goresan...], disusun berjarak 40 (31 setelah huruf yang terbuka di kanan) */
const HURUF={M:[110,'M0 100V33L24 9H86L110 33V100','M55 9V100'],U:[102,'M0 0V67L24 91H78L102 67V0'],L:[87,'M0 0V67L24 91H87'],A:[102,'M0 100V33L24 9H78L102 33V100','M0 60H102'],I:[0,'M0 0V100'],
 E:[87,'M87 9H24L0 33V67L24 91H87','M0 50H74'],N:[102,'M0 100V33L24 9H78L102 33V100'],G:[102,'M102 33L78 9H24L0 33V67L24 91H78L102 67V52H62'],K:[92,'M0 0V100','M0 50H30L92 0','M30 50L92 100'],H:[102,'M0 0V100','M102 0V100','M0 50H102'],S:[98,'M98 9H24L0 26V33L24 50H74L98 67V74L74 91H0'],R:[102,'M0 100V9H78L102 26V42L78 59H0','M54 59L102 100']},
 goSvg=kata=>{let x=9;const P=[...kata].flatMap(h=>{const[w,...d]=HURUF[h],x0=x;x+=w+('LE'.includes(h)?31:40);return d.map(q=>[q,x0])});
  return`<svg class="gm" viewBox="0 0 ${x-31} 100" role="img" aria-label="${kata}">${['r','y','w'].map(c=>`<g class="${c}">${P.map(([d,x0],i)=>`<path d="${d}" transform="translate(${x0} 0)" pathLength="1" style="--i:${i}"/>`).join('')}</g>`).join('')}</svg>`},
 goPita=(kata,cls='')=>{const go=$('go');go.innerHTML=`<i class="gs o"></i><i class="gs y"></i><i class="gs p"></i><div class="gw">${goSvg(kata)}</div>`;go.className='';void go.offsetWidth;go.className='on '+cls};
/* pita judul di atas layar (mis. mulligan Bot): masuk dari kiri dgn kilau berjalan; fungsi kembalian mengeluarkannya ke kanan */
function banner(html,sd='o'){const e=$('ban');e.innerHTML=`<div class="rb">${html}</div>`;e.className='';void e.offsetWidth;e.className='on '+sd;return()=>{e.classList.add('out');setTimeout(()=>{if(e.classList.contains('out'))e.className=''},380)}}
/* kartu baru di tanganmu (awal, sesudah mulligan, Lillie, Iris, dll): tampil tegak menghadap layar, lalu turun tepat ke slot tangan.
   Kartu 3D-nya disembunyikan selama itu (UI.handHide) lalu langsung ditaruh di slotnya (snapHand) */
async function handShow(cards){if(!cards.length)return;const dk=Z.dk(1);UI.handHide=new Set(cards.map(c=>c.id));sync();
 if(!RMO)await cardShow(cards,px2(dk[0],.1,dk[1]),i=>{const it=LI.get(cards[i].id);if(!it)return{x:innerWidth/2,y:innerHeight,h:60};const[x,y]=px2(it.x,it.y,it.z);return{x,y,h:Math.abs(px2(it.x,it.y,it.z+.7*it.s)[1]-px2(it.x,it.y,it.z-.7*it.s)[1])}},1100);
 UI.handHide=null;sync();snapHand(cards)}
/* tempat kartu di layar saat ini: {x, y, h tinggi px, back tertutup}. Yang tidak digambar (isi Deck dan Trash) memakai tempat tumpukannya; yang sedang dipegang efek = tangan pemiliknya */
const letak=(c,sd)=>{const it=LI.get(c.id),q=ASAL.get(c.id),[x,y,z,s,up]=it?[it.x,it.y,it.z,it.s,it.up]:q?[q[0],.1,...q.slice(1)]:sd==='o'?[0,LAY.ohy,LAY.ohandZ||-5,LAY.ohs,0]:[0,.95,LAY.handZ||5,LAY.hs,1],[a,b]=px2(x,y,z);return{x:a,y:b,h:Math.abs(px2(x,y,z+.7*s)[1]-px2(x,y,z-.7*s)[1]),back:!up}};
async function tunjuk(cards,hold,sd='p'){const A=cards.map(c=>letak(c,sd));UI.handHide=new Set(cards.map(c=>c.id));sync();   // A: sebelum sync = tempat asalnya
 await cardShow(cards,i=>[A[i].x,A[i].y,!A[i].back],i=>letak(cards[i],sd),hold);UI.handHide=null;sync();snapHand(cards.filter(c=>G.p.hand.includes(c)))}
const snapHand=cards=>{for(const c of cards){const g=M.get(c.id),T=LI.get(c.id);if(g&&T){g.position.set(T.x,T.y,T.z);g.scale.setScalar(T.s);g.rotation.set(-Math.PI/2+(T.tilt||0),0,0);g.userData.die=0;g.userData.fly=null}}};
const UI={limbo:null,want:null,panel:null,drag:null,dn:null,last:null,stage:null,themeI:Math.random()*3|0,hp:null};
const say=(t,ms=2600,kind)=>{const m=$('msg');say.t0=performance.now();say.tx=t;kind=kind||'info';if(t.startsWith('⛔')){kind='warn';t=t.replace(/^⛔\s*/,'')}   // awalan ⛔ = peringatan
 m.className=kind;m.innerHTML=`<i>${ic({warn:'warn',bot:'bot',good:'spark'}[kind]||'info')}</i><span>${iconize(t)}</span>`;void m.offsetWidth;m.classList.add('on');clearTimeout(say.t);say.t=setTimeout(()=>m.classList.remove('on'),ms)};
/* pesan susulan: menunggu pesan yang baru tampil terbaca dulu. Dilewati bila isinya (awal kalimat q) baru saja disampaikan, atau sudah terlambat */
const susul=(t,q,t0=performance.now())=>setTimeout(()=>{const now=performance.now(),w=(say.t0||0)+1300-now;if(w<=0)say(t);else if(!say.tx.startsWith(q)&&now-t0<4000)setTimeout(susul,w,t,q,t0)},0);
const gantiAktif=()=>{const w=UI.want;return!!(w&&w.mons.length&&/promote|retreat/.test(w.ctx)&&w.mons.every(m=>ownerOf(m)==='p'))},   // memilih pengganti Pokémon Bertarung kita: Mundur, KO, atau efek tukar
 tanganTurun=()=>gantiAktif()?3*LAY.hs:UI.lempar||UI.stage||UI.pan||UI.attach||UI.am&&!UI.amLook?1.7*LAY.hs:0;   // sejauh apa kartu pegangan turun (gantiAktif lebih jauh: kameranya ikut turun ke Cadangan): langkah koin, pasang Energi dari efek (kartu Energinya mengambil tempat Kartu Pegangan), menu Pokémon: kartu pegangan dan area sentuhnya turun keluar layar
const canAct=()=>G&&G.phase==='play'&&G.cur==='p'&&!G.busy&&!G.over&&!UI.want&&!UI.panel&&!UI.stage&&!UI.attach&&!UI.am&&!UI.tfx&&!LMH.kunci;   // tfx: pita giliran masih tampil, kartu awal giliran belum diambil
const run=async fn=>{const r=await act(fn);if(typeof r==='string')say('⛔ '+r)};
const imgOf=c=>IMG[c.img];
/* --- HUD --- */
function hud(){
 if(!G||!G.p)return;const o=G.o,p=G.p;lemahCek();   // paling awal: kunci labelnya ikut dihitung canAct di bawah
 pilUpd();for(const[id,S,w]of[['hudt',o,'Bot'],['hudb',p,'Kamu']]){const e=$(id),x=G.hidden?'':`${w}: ${S.prizes.length} Kartu Point tersisa`;if(e.textContent!==x)e.textContent=x}   // teks untuk pembaca layar; yang terlihat = pil di meja (PIL, js/scene3d.js)
 const setup=G.phase==='setup',be=$('b-end');if(setup&&UI.placing&&!UI.placeOnly&&$('pk-t').textContent!==setupTxt())pickShow(setupTxt(),null);
 if(be.dataset.s!==String(setup)){be.dataset.s=setup;be.innerHTML=setup?`Siap ${ic('play')}`:`Akhiri<span class="lg"> giliran</span>`}be.hidden=setup?!UI.placing:G.cur!=='p';   // hanya ada saat kamu yang bermain
 be.disabled=setup?(!p.active||!!UI.panel||!UI.placing):!canAct();
 be.classList.toggle('habis',!setup&&!be.disabled&&!stepsLeft('p'));be.classList.toggle('ready',setup&&!be.disabled);   // Siap menyala kuning begitu Pokémon Bertarung sudah ditaruh
 UI.abl=canAct()?ownMons().filter(it=>it.mon.card.ab&&!it.mon.card.ab.passive&&!it.mon.card.ab.setup&&!abWhy('p',it.mon)).map(it=>it.id):[];UI.stl=canAct()&&stUseOf()&&!whyStadium('p')?G.stadium.card.id:null;UI.atk=canAct()&&p.active&&atkList(p.active).some((a,k)=>!whyAttack('p',k))?p.active.id:null}   // stl: Stadium yang efeknya bisa dipakai ikut menyala
$('b-end').onclick=e=>{if(!LAYMODE&&G.stadium&&G.phase!=='setup'&&e.detail&&e.clientX>$('b-end').getBoundingClientRect().right-8)return tap(G.stadium.card.id);   // HP: Stadium tepat di kanan tombol ini. Sentuhan di tepi kanannya dianggap meleset dari Stadium, jangan sampai giliran berakhir
 if(G.phase==='setup'){if(UI.placing&&G.p.active){const r=UI.placing;UI.placing=null;r();hud()}}else if(canAct())confirmEnd()};
const lsGet=(k,d)=>{try{const v=localStorage.getItem(k);return v===null?d:v}catch(e){return d}},lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
async function confirmEnd(){const pend=pendingActions('p');if(!pend.length||lsGet('ptcg.confirmEnd','1')!=='1')return finishTurn();
 const v=await dlg(`<h2>Akhiri giliran?</h2><ul class="todo">${pend.map(t=>`<li><span>${ic('todo')}</span>${t}</li>`).join('')}</ul><label class="skip"><input type="checkbox" id="ce-skip"> Jangan tanya lagi (bisa dinyalakan lagi di Menu)</label>`,[['Akhiri giliran','y','go'],['Lanjut main','n','ghost',1]]);
 if($('ce-skip').checked)lsSet('ptcg.confirmEnd','0');if(v==='y'&&canAct())finishTurn()}
/* layar penuh, layar tetap menyala, getar: hanya bila perangkat mendukung, gagal = diam saja */
const bisaPenuh=()=>!!document.fullscreenEnabled&&matchMedia('(pointer:coarse)').matches,
 layarPenuh=on=>{if(!bisaPenuh()||!!document.fullscreenElement===on)return;(on?document.documentElement.requestFullscreen({navigationUI:'hide'}):document.exitFullscreen()).catch(()=>{})},
 getar=p=>{if(!RMO&&navigator.vibrate)navigator.vibrate(p)};
let KUNCI=null;const layarNyala=async on=>{try{if(!on){const k=KUNCI;KUNCI=null;if(k)await k.release()}else if(navigator.wakeLock&&!(KUNCI&&!KUNCI.released))KUNCI=await navigator.wakeLock.request('screen')}catch(e){}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&G&&!G.over&&document.body.classList.contains('bt'))layarNyala(true)});   // kunci layar dilepas browser saat pindah aplikasi
/* tempo pertandingan, satu untuk semua (diukur dari video TCG Pocket & PTCG Live): angka kerusakan 1 dtk, lalu HP turun, lalu jeda; langkah berikutnya mulai ±2,3 dtk sesudah pukulan */
const TEMPO={angka:1000,langkah:650,bot:1400,giliran:700};let TENANG=-1e9;FX.pause=async()=>{await FX.enWait();await Promise.all([sleep(TEMPO.bot),lmhTunggu()])};   // langkah: jeda antar langkah; bot: jeda antar tindakan Bot; TENANG: saat animasi terakhir selesai
/* Menu: pengaturan berubah langsung di tempat (tanpa menutup dialog); aksi di bawahnya */
$('b-menu').onclick=async()=>{if(!G)return;const on=lsGet('ptcg.confirmEnd','1')==='1';
 const p=dlg(`<h2>Menu</h2><div class="set"><span>Efek animasi</span><div class="seg" id="mn-fx"></div></div>${bisaPenuh()?`<label class="tgl">Layar penuh<input type="checkbox" id="mn-fs"${document.fullscreenElement?' checked':''}></label>`:''}<label class="tgl">Tanya dulu sebelum akhiri giliran<input type="checkbox" id="mn-ce"${on?' checked':''}></label>`,[[`${ic('log')} Battle Log`,'log','ghost'],[`${ic('rules')} Aturan main`,'rules','ghost'],[`${ic('flag')} Menyerah`,'conc','atk'],['Tutup',0,'go',1]]);
 const ef=()=>seg($('mn-fx'),[[0,'Penuh'],[1,'Ringkas']],+RMO,k=>{lsSet('ptcg.efek',String(k));efekRingkas(!!k);ef()});ef();if($('mn-fs'))$('mn-fs').onchange=e=>layarPenuh(e.target.checked);$('mn-ce').onchange=e=>lsSet('ptcg.confirmEnd',e.target.checked?'1':'0');
 const v=await p;if(v==='log')showLog();else if(v==='rules')showRules();else if(v==='conc')askConcede()};
/* --- Battle Log ala PTCG Live, dibuka dari Menu saja (user): giliran dan aksi terbaru di atas, biru = kamu, merah = Bot; panah membuka rincian aksi, gambar kartu membuka zoom --- */
let LGA=[],LGC=[];
const lgPem=e=>(/^\P{L}*(Kamu|Bot)\b/u.exec(e.t[0])||[])[1],lgWho=e=>{const w=lgPem(e);return w?w==='Bot'?'o':'p':/^1 kartu/.test(e.t[0])?'o':(e.t.find(x=>x.id)||{}).own||''},   // pelaku: awal kalimat, kalau tidak ada pemilik kartu pertama
 lgTx=t=>t.map((x,i)=>x.id?`<b class="${x.own||''}">${cname(x)}</b>`:iconize(i?x:x.replace(/^[^\p{L}\d]+/u,'')).replace(/\b(Kamu|Bot)\b/g,(w)=>`<b class="${w==='Bot'?'o':'p'}">${w}</b>`)).join(''),
 lgIm=c=>`<button class="lgc" data-z="${LGC.push(c)-1}" aria-label="Perbesar ${cname(c)}"><img class="sk" src="${imgOf(c)}" alt=""></button>`;
function lgIsi(){const T=[];LGA=[];LGC=[];
 for(const e of G.lg||[]){if(e.k===3||!T.length)T.push({h:e.k===3?e:null,a:[]});if(e.k===3)continue;const A=T[T.length-1].a;if(e.k||!A.length)A.push({e,s:[]});else A[A.length-1].s.push(e)}
 $('lg-b').innerHTML=T.map((g,i)=>{const o=g.h&&/Bot$/.test(g.h.t[0]);return`<section class="lgg ${g.h?o?'o':'p':''}"><h3><span>${g.h?i+(T[0].h?1:0):''}</span>${g.h?o?'Giliran Bot':'Giliranmu':'Persiapan'}</h3>${g.a.reverse().map(({e,s})=>{
  let t=e.t;const k=e.k===2?s.findIndex(x=>x.t.length===3&&/^ menerima \d+ kerusakan$/.test(x.t[2])):-1;if(k>=0){t=[...t,' ke ',s[k].t[1],` (${parseInt(s[k].t[2].slice(10))} kerusakan)`];s=s.filter((_,j)=>j!==k)}   // serangan: sasaran dan kerusakannya sebaris
  const c=t.find(x=>x.id),n=LGA.push(e)-1,gb=c?lgIm(c):/^(Bot mengambil 1 kartu|1 kartu masuk)/.test(t[0])?`<img class="lgc" src="${BACKU}" alt="">`:'';
  return`<div class="lga ${lgWho(e)}">${gb}${s.length?`<button class="lgt" data-a="${n}" aria-expanded="${!!e.x}"><span>${lgTx(t)}</span><i></i></button>`:`<p class="lgt"><span>${lgTx(t)}</span></p>`}${s.length&&e.x?`<div class="lgs">${s.map(q=>{const C=q.t.filter(x=>x.id);return`<p>${lgTx(q.t)}</p>${C.length?`<div>${C.map(lgIm).join('')}</div>`:''}`}).join('')}</div>`:''}</div>`}).join('')}</section>`}).reverse().join('')||'<p class="empty">Belum ada aksi di pertandingan ini.</p>'}
function showLog(){lgIsi();$('lg').classList.add('on');$('lg-b').scrollTop=0;$('lg-x').focus({preventScroll:true})}
const lgTutup=()=>{$('lg').classList.remove('on');$('b-menu').focus({preventScroll:true})};
$('lg').onclick=e=>{const z=e.target.closest('[data-z]'),a=e.target.closest('[data-a]');if(z)zoomCard(LGC[z.dataset.z]);else if(a){const n=a.dataset.a;LGA[n].x=!LGA[n].x;lgIsi();$('lg-b').querySelector(`[data-a="${n}"]`).focus({preventScroll:true})}else if(e.target.id==='lg'||e.target.closest('#lg-x'))lgTutup()};
async function askConcede(){const v=await dlg(`<h2>Menyerah?</h2><p>Pertandingan ini akan dihitung <b>kalah</b>.</p>`,[['Menyerah','y','atk'],['Lanjut main','n','ghost',1]]);if(v==='y'&&G&&!G.over){closeAll();concede('p')}}
/* Escape: tutup lapisan teratas; dialog hanya bila punya tombol batal (data-esc) */
addEventListener('keydown',e=>{if(e.key!=='Escape')return;
 if($('dlg').classList.contains('on')){const b=$('dlg-b').querySelector('[data-esc]');if(b){b.click();e.stopImmediatePropagation()}return}   // juga di menu & Susun Deck (belum ada G); hentikan supaya layar di bawahnya tidak ikut kembali ke menu
 if(!G)return;
 if($('zoom').classList.contains('on'))return closeZoom();if($('lg').classList.contains('on'))return lgTutup();if($('disc').classList.contains('on'))return $('disc').classList.remove('on');
 if(UI.am===1)return closeAm(false,1);if(UI.amLook)return amLook(0);if(UI.wl)return wantLook(0);
 if($('panel').classList.contains('look'))return $('pback').click();
 if($('panel').classList.contains('on')&&$('p-cancel').style.display!=='none')return $('p-cancel').click();
 if(UI.pkcb&&$('pk-x').style.display!=='none')$('pk-x').click()});
function closeAll(){UI.poin=0;UI.mt=null;mulTanda();if(UI.wl)wantLook(0);if(UI.lempar){UI.lempar=0;DS=null;daduTutup()}UI.lone=null;pdOff();lmhOff();UI.candy=null;UI.placeOnly=null;UI.handHide=null;closeAm();$('flp').className='';$('ban').className='';$('go').className='';$('dlg-b').classList.remove('mlw');UI.deal=null;UI.mull=null;UI.attach=null;$('cfx').style.display='none';UI.want=null;if(UI.pan)pan(false);UI.stage=null;UI.limbo=null;UI.drag=null;DCS.forEach(m=>m.visible=false);pickHide();['panel','zoom','disc','lg','dlg'].forEach(i=>$(i).classList.remove('on'));UI.panel=null;$('pback').style.display='none';$('ann').classList.remove('on');$('abt').classList.remove('on');$('turn').className=''}
FX.log=(t,q)=>{if($('lg').classList.contains('on'))lgIsi();if(!q&&!/^(Kamu|Giliran \d)/.test(t))say(t,2400,/^Bot/.test(t)||G.cur==='o'?'bot':'info')};   // aksi Bot & hasil efek tampil sebagai pesan singkat
FX.sync=()=>{sync();const d=UI.disc;if($('disc').classList.contains('on')&&G[d.sd].discard.length!==d.n)discIsi(d.sd,d.f)};
/* --- Zoom --- */
const spChip=m=>conds(m).map(k=>`${kdSvg(k)} ${CONDN[k]}`);
const KIND={item:'Item',supporter:'Supporter',tool:'Pokémon Tool',stadium:'Stadium',energy:'Energi Dasar',senergy:'Energi Spesial'};
/* deskripsi kartu untuk orang awam (zoom Susun Deck + zoom pertandingan), dengan pola menu Pokémon (#am: .amh, .amr/.amt): tiap bagian kartu diberi kalimat biasa, lalu arti istilah yang muncul di kartu itu.
   Teks efek resmi tidak diubah. Arti Kondisi Khusus mengikuti engine.js (Pemeriksaan Pokémon; serangan saat Pusing) */
const KINDTX={item:'boleh dimainkan berapa pun dalam satu giliran.',supporter:'hanya 1 per giliran. Pemain pertama tidak boleh memakainya di giliran pertama.',tool:'dipasang ke Pokémon. Satu Pokémon hanya memegang 1 Tool.',
 stadium:'tetap di arena sampai diganti Stadium lain. Hanya 1 per giliran.',energy:'dipasang ke Pokémon untuk membayar serangan. Hanya 1 Energi per giliran.',senergy:'Energi dengan efek tambahan. Dipasang seperti Energi biasa, 1 per giliran.'};
const ISTILAH=[[/\bTidur\b/,'Tidur','tidak bisa menyerang atau Mundur. Tiap pergantian giliran lempar koin, sisi depan = bangun'],
 [/\bPusing\b/,'Pusing','saat menyerang lempar koin. Sisi belakang = serangan gagal dan Pokémon itu kena 3 Token Kerusakan'],
 [/\bLumpuh\b/,'Lumpuh','tidak bisa menyerang atau Mundur, pulih di akhir giliran pemiliknya berikutnya'],
 [/\bRacun\b/,'Racun','kena 1 Token Kerusakan tiap pergantian giliran'],
 [/\bLuka Bakar\b/,'Luka Bakar','kena 2 Token Kerusakan tiap pergantian giliran, lalu lempar koin, sisi depan = pulih'],
 [/\bKondisi Khusus\b/,'Kondisi Khusus','Tidur, Pusing, Lumpuh, Racun, atau Luka Bakar'],
 [/\bToken Kerusakan\b/,'Token Kerusakan','penanda kerusakan, 1 token = 10 kerusakan'],
 [/\bKartu Point\b/,'Kartu Point','6 kartu hadiah, diambil tiap membuat Pokémon lawan KO. Habis = menang'],
 [/\b(Pokémon|Arena) Bertarung\b/,'Pokémon Bertarung','Pokémon di depan, yang menyerang dan diserang'],
 [/\bCadangan\b/,'Cadangan','Pokémon yang menunggu di belakang'],
 [/\bArena\b(?! Bertarung)/,'Arena','Pokémon Bertarung dan semua Pokémon Cadangan'],
 [/\bKO\b/,'KO','tumbang saat kerusakan mencapai HP, lalu masuk Trash'],
 [/\bKartu Pegangan\b/,'Kartu Pegangan','kartu di tangan'],
 [/\bTrash\b/,'Trash','tumpukan kartu buangan'],
 [/\bMundur\b/,'Mundur','tukar Pokémon Bertarung dengan Pokémon Cadangan, bayar dengan membuang Energi'],
 [/\bPeraturan\b/,'Peraturan','aturan khusus Pokémon ex dan sejenisnya, misalnya lawan mengambil Kartu Point lebih banyak'],
 [/\bPersiapan Bermain\b/,'Persiapan Bermain','sebelum giliran pertama, tiap pemain menaruh Pokémon Basic tertutup'],
 [/\bTerastal\b/,'Terastal','tidak menerima kerusakan serangan selama di Cadangan'],
 [/\bPokémon Basic\b/,'Pokémon Basic','Pokémon tahap awal, bisa langsung dimainkan'],
 [/\bevolusi\b/i,'Evolusi','kartu Stage 1 atau 2 ditaruh di atas Pokémon sebelumnya. Energi dan kerusakannya tetap ikut'],
 [/\bEnergi Dasar\b/,'Energi Dasar','Energi biasa satu tipe, tanpa efek tambahan'],
 [/\bEnergi Spesial\b/,'Energi Spesial','Energi dengan efek tambahan'],
 [/\bPokémon Tool\b/,'Pokémon Tool','kartu alat yang dipasang ke Pokémon, 1 per Pokémon'],
 [/\bSupporter\b/,'Supporter','kartu Trainer kuat, hanya 1 per giliran'],
 [/\bStadium\b/,'Stadium','kartu lapangan yang berlaku untuk kedua pemain']];   // urutan = prioritas, paling banyak 4 per kartu, tanpa istilah jenis kartu itu sendiri
const TOK={Bening:'C',Air:'W',Api:'R',Daun:'G',Kegelapan:'D',Listrik:'L',Logam:'M',Petarung:'F',Psychic:'P',Naga:'N'};
const cardTx=t=>String(t||'').replace(/\{(\w+)\}/g,(m,k)=>TOK[k]?costIcons(TOK[k]):k==='ex'||k==='V'?k:m);   // simbol di teks resmi: {Api} = ikon Energi, {ex}/{V} = tulisan biasa
const costTx=cost=>{const g={};[...cost].forEach(t=>g[t]=(g[t]||0)+1);const ks=Object.keys(g).sort((x,y)=>(x==='C')-(y==='C')),nm=t=>t==='C'?'apa saja':(TYPES[t]||['?'])[0];
 return!cost.length?'Tanpa Energi.':ks.length===1?`Butuh ${cost.length} Energi ${nm(ks[0])}.`:`Butuh Energi: ${ks.map(t=>g[t]+' '+nm(t)).join(' + ')}.`};
function cardText(c){const P=c.k==='pokemon',T=P?TYB[c.type]||TYB.C:c.k==='energy'?TYB[c.t]||TYB.C:['#363a44','#252830','#f2efe8'],
  rule=(i,b,t)=>`<p class="zr">${ic(i)}<span><b>${b}:</b> ${t}</span></p>`,tx=t=>t?`<p>${cardTx(t)}</p>`:'',
  head=`<h2 class="amh" style="--b1:${T[0]};--b2:${T[1]};--tt:${T[2]};--hk:${T[2]==='#fff'?18:0}%"><b>${cname(c)}</b><span>${P?'HP '+c.hp+costIcons(c.type):c.k==='energy'||c.k==='senergy'?'Energi'+(c.t?costIcons(c.t):''):'Trainer'}</span></h2>`;
 let h;
 if(!P)h=`<div class="zid">${head}${rule('rules',KIND[c.k]||c.k,KINDTX[c.k]||'')}${c.ace?rule('rules','ACE SPEC','hanya 1 kartu ACE SPEC per deck.'):''}</div>${c.tx?`<div class="amr info">${tx(c.tx)}</div>`:''}`;
 else h=`<div class="zid">${head}<p class="zj">Pokémon ${(TYPES[c.type]||[''])[0]} · ${c.stage?`Stage ${c.stage}${c.from?`, evolusi dari ${c.from}`:''}`:'Basic, langsung dimainkan'}</p>`+
  (c.prize>1?rule('ko',c.mega?'Mega ex':'Pokémon ex',`saat KO, lawan mengambil ${c.mega?3:c.prize} Kartu Point.`):'')+(c.tera?rule('shield','Terastal','selama di Cadangan, tidak menerima kerusakan dari serangan.'):'')+'</div><div class="zmv">'+
  (c.ab?`<div class="amr ab info"><span class="amt"><em>Ability</em><b>${c.ab.n}</b></span><p class="zk">Kemampuan khusus, bukan serangan.</p>${tx(c.ab.tx)}</div>`:'')+
  c.atk.map(a=>`<div class="amr info"><span class="amt"><span class="cost">${costIcons(a.cost)}</span><b>${a.n}</b><i>${a.dmg?a.dmg+(a.plus?'+':a.times?'×':''):''}</i></span><p class="zk">${costTx(a.cost)}${a.dmg?` Memberi ${a.dmg} kerusakan${a.plus?' atau lebih':a.times?' dikali jumlah di teks':''}.`:''}</p>${tx(a.tx)}</div>`).join('')+'</div>';
 const plain=h.replace(/<[^>]+>/g,' '),g=ISTILAH.filter(([re,t])=>t!==KIND[c.k]&&re.test(plain)).slice(0,4),W=c.weak,R=c.res,n=c.retreat,
  st=(l,v,k)=>`<div><dt>${l}</dt><dd><span>${v}</span>${k?`<small>${k}</small>`:''}</dd></div>`;
 return h+(P?`<dl class="zst">${st('Kelemahan',W?costIcons(W)+'×2':'–',W?'kena 2× kerusakan':'tidak ada')}${st('Resistansi',R?costIcons(R)+'−30':'–',R?'kena −30 kerusakan':'tidak ada')}${st('Mundur',n>2?costIcons('C')+'×'+n:n?costIcons('C'.repeat(n)):'Gratis',n?`buang ${n} Energi`:'tanpa Energi')}</dl>`:'')+
  (g.length?`<div class="zg"><p class="zl">Arti istilah</p><dl>${g.map(([,t,d])=>`<div><dt>${t}:</dt><dd>${d}</dd></div>`).join('')}</dl></div>`:'')}
function zFit(){const s=$('zside'),z=$('zinfo'),Z=$('zoom'),g=[...z.querySelectorAll('.zg dl>div')],sm=[...z.querySelectorAll('.zst small')],box=z.querySelector('.zg'),over=()=>s.scrollHeight>s.clientHeight+1,
  ph=matchMedia('(max-width:760px)').matches,db=Z.classList.contains('db');   // deskripsi tanpa scroll: langkah demi langkah sampai muat. Teks resmi tidak pernah dipotong
 z.style.zoom='';s.style.bottom=s.style.maxHeight='';Z.style.removeProperty('--zih');[...g,...sm].forEach(d=>d.hidden=false);if(box)box.hidden=false;
 if(ph&&db){const c=CR.el,cb=c.offsetParent.getBoundingClientRect().top+c.offsetTop+c.offsetHeight,x=$('zdk').getBoundingClientRect();s.style.bottom=innerHeight-cb+8+'px';s.style.maxHeight=cb-x.bottom-16+'px'}   // HP, Susun Deck: lembar selebar layar dari bawah jumlah kartu (#zdk) sampai dasar kartu. Dasar kartu dari kotak tata letak (offset*), bukan getBoundingClientRect: saat animasi buka #ztrack masih di-transform
 const hide=d=>()=>{d.hidden=true;if(!box.querySelector('dl>div:not([hidden])'))box.hidden=true};
 for(const f of[()=>z.style.zoom=.95,()=>z.style.zoom=.9,...(ph&&!db?['36dvh','28dvh'].map(v=>()=>Z.style.setProperty('--zih',v)):[]),...g.reverse().map(hide),...(ph&&!db?[()=>Z.style.setProperty('--zih','22dvh')]:[]),()=>z.style.zoom=.85,()=>z.style.zoom=.8,()=>sm.forEach(e=>e.hidden=true)]){if(!over())break;f()}}   // urutan: huruf 95/90%, gambar zoom pertandingan HP mengecil, arti istilah paling bawah disembunyikan, gambar mengecil sekali lagi, huruf 85/80%, catatan Kelemahan/Resistansi/Mundur. shortcut: di layar sangat pendek (HP mendatar) bisa tetap tidak muat, overflow:auto jadi cadangan
addEventListener('resize',()=>{const z=$('zoom');if(z.classList.contains('on')&&(!z.classList.contains('db')||z.classList.contains('info')))zFit()});
function zoomCard(c,db){if(zOut)zEnd();{const z=$('zimg'),u=imgOf(c);if(z.getAttribute('src')!==u){z.classList.add('sk');z.src=u}}$('zimg').alt=cname(c);$('zinfo').innerHTML=cardText(c);$('zbtn').innerHTML='';$('zoom').classList.remove('db','info');$('zoom').classList.add('on');if(!db)zFit()}   // db: dbZoom memasang kembali .db/.info lalu memanggil zFit sendiri. Mengukur di sini (tanpa .db) memicu transisi pudar panel = berkedip tiap ganti kartu   // kartu tangan/discard/Stadium; Pokémon di arena: monMenu
let zOut=0;const zEnd=()=>{clearTimeout(zOut);zOut=0;const z=$('zoom');z.classList.remove('on','out','pull','rel','fly');z.style.cssText=''};   // style = sisa tarik-untuk-menutup / terbang ke tile (--zy/--zp/--zop/--f*)
const closeZoom=()=>{if(!$('zoom').matches('.on.db')||RMO)return zEnd();if(zOut)return;$('zoom').classList.add('out');zOut=setTimeout(zEnd,240);
 requestAnimationFrame(()=>{if(!zOut)return;const i=$('t-'+DB.z.k)?.querySelector('img');zFly(i&&i.getBoundingClientRect())})};   // zoom Susun Deck: kartu kembali mengecil ke tile-nya lalu ditutup. rAF: grid baru tampil lagi (observer zbuka, microtask) sebelum tile diukur
$('zx').onclick=closeZoom;$('zoom').onclick=e=>{if(e.target.id==='zoom'&&!$('zoom').classList.contains('db'))closeZoom()};   // zoom Susun Deck hanya ditutup lewat ✕ atau Escape: latarnya dipakai untuk menyeret carousel
/* --- Trash: laci kiri ala PTCG Live (arena tetap terlihat). Semua = urutan buang, terbaru dulu; tab jenis = kartu kembar ditumpuk --- */
const DJ=[['Semua',()=>true],['Pokémon',isMon],['Trainer',c=>!isMon(c)&&!isEn(c)],['Energi',isEn]];
function discIsi(sd,f){
 const D=G[sd].discard,tb=(el,l,on,go,n)=>{const b=document.createElement('button');b.innerHTML=l+(n==null?'':`<b>${n}</b>`);b.className=on?'on':'';b.setAttribute('aria-pressed',on);b.onclick=()=>{const i=[...el.children].indexOf(b);go();el.children[i].focus({preventScroll:true});$('disc-b').scrollTop=0};el.append(b)};   // tab dibuat ulang tiap ganti: fokus dikembalikan, gulir ke atas
 UI.disc={sd,f,n:D.length};$('disc').className=`on ${sd}`;['disc-tabs','disc-f','disc-b'].forEach(i=>$(i).innerHTML='');
 [['p','Kamu'],['o','Bot']].forEach(([k,l])=>tb($('disc-tabs'),l,k===sd,()=>discIsi(k,f)));
 DJ.forEach(([l,t],i)=>tb($('disc-f'),l,i===f,()=>discIsi(sd,i),D.filter(t).length));
 const L=D.filter(DJ[f][1]).reverse(),mp=new Map();L.forEach((c,i)=>{const k=f?c.key:i,e=mp.get(k)||{c,n:0};e.n++;mp.set(k,e)});
 if(!L.length)$('disc-b').innerHTML=`<p class="empty">${f?`Belum ada ${DJ[f][0]} di Trash.`:'Trash masih kosong. Kartu yang dibuang atau Pokémon yang KO masuk ke sini.'}</p>`;
 mp.forEach(({c,n})=>{const d=document.createElement('button');d.className='dc';d.setAttribute('aria-label',cname(c)+(n>1?`, ${n} lembar`:''));d.innerHTML=`<img class="sk" src="${imgOf(c)}" alt="" draggable="false">${n>1?`<i>${n}</i>`:''}`;d.onclick=()=>zoomCard(c);$('disc-b').append(d)})}
function openDisc(sd){discIsi(sd,0);$('disc-b').scrollTop=0;$('disc').firstElementChild.focus({preventScroll:true})}
$('disc-x').onclick=()=>$('disc').classList.remove('on');$('disc').onclick=e=>{if(e.target.id==='disc')$('disc').classList.remove('on')};
/* HP: geser laci ke kiri = tutup (pengganti ✕, user 2026-12-29); mouse tidak, cukup klik di luarnya. Hanya itu fungsinya: geser ke kanan diam, geser tegak tetap menggulung daftar */
{const L=$('disc').firstElementChild;let p=null;
 L.onpointerdown=e=>{if(e.pointerType==='touch'&&e.isPrimary)p={x:e.clientX,y:e.clientY,t:e.timeStamp,d:0}};
 L.onpointermove=e=>{if(!p||!e.isPrimary)return;const dx=e.clientX-p.x;if(!p.on){if(Math.abs(e.clientY-p.y)>10||dx>10)return p=null;if(dx>-10)return;p.on=1;L.setPointerCapture(e.pointerId);L.style.transition='none'}p.d=Math.min(0,dx);L.style.transform=`translateX(${p.d}px)`};
 L.onpointerup=L.onpointercancel=e=>{const q=p;p=null;if(!q||!q.on)return;const pergi=e.type==='pointerup'&&(q.d<-L.offsetWidth*.25||q.d<-24&&q.d/(e.timeStamp-q.t)<-.4),habis=()=>{if(pergi)$('disc').classList.remove('on');L.style.transition=L.style.transform=''};
  if(RMO)return habis();L.style.transition='transform .18s ease-out';L.style.transform=pergi?'translateX(-110%)':'none';setTimeout(habis,190)}}
/* --- Dialog --- */
const dlgRupa=c=>{$('dlg').classList.remove('low','pzf','atl','flt');if(c)$('dlg').classList.add(c)};   // low = lembar bawah, pzf = layar penuh (Kartu Point), atl = layar penuh (Aturan)
function dlg(html,btns,rupa){return new Promise(res=>{dlgRupa(rupa);const b=$('dlg-b'),back=document.activeElement;b.innerHTML=html;btns.forEach(([l,v,cls,esc])=>{const e=document.createElement('button');e.className='b '+(cls||'go');e.innerHTML=l;if(esc)e.dataset.esc=1;e.onclick=()=>{$('dlg').classList.remove('on');if(back&&back.focus)back.focus({preventScroll:true});res(v)};b.append(e)});$('dlg').classList.add('on');
 const h=b.querySelector('h2');$('dlg').setAttribute('aria-label',h?h.textContent.trim():'Dialog');(b.querySelector('.b')||b).focus({preventScroll:true})})}   // label tombol dari kode (boleh berisi ikon); esc = tombol untuk tombol Escape
/* --- Panel pilih kartu ala PTCG Live: deretan kartu di atas, pita perintah, slot tujuan di bawah.
   Seret kartu ke slot atau ketuk; dari slot diseret/diketuk untuk dikembalikan. Kaca pembesar = baca kartunya. --- */
function panelOpen(card,title){UI.panel=1;$('pflt').innerHTML=$('pcar').innerHTML=$('pslot').innerHTML='';{const b=$('pimg');b.style.display=card?'':'none';if(card){b.firstChild.src=imgOf(card);b.setAttribute('aria-label','Perbesar '+cname(card));b.onclick=()=>zoomCard(card)}}$('ptitle').textContent=title;
 $('p-cancel').style.display='none';$('panel').classList.remove('look');$('pback').style.display='none';$('panel').classList.add('on');hud()}
function panelClose(){pdOff();UI.panel=null;$('panel').classList.remove('on','look');$('pback').style.display='none';hud()}
$('p-look').onclick=()=>{$('panel').classList.add('look');$('pback').style.display='block'};$('pback').onclick=()=>{if(UI.wl)return wantLook(0);if(UI.amLook)return amLook(0);$('panel').classList.remove('look');$('pback').style.display='none'};
/* geser deretan: ‹ ›, roda mouse; di layar sentuh cukup diusap */
const pNav=()=>{const c=$('pcar'),m=c.scrollWidth-c.clientWidth;$('p-prev').disabled=c.scrollLeft<4;$('p-next').disabled=c.scrollLeft>m-4;c.parentNode.classList.toggle('muat',m<4)};
$('pcar').onscroll=pNav;addEventListener('resize',pNav);
[['p-prev',-1],['p-next',1]].forEach(([i,k])=>$(i).onclick=()=>$('pcar').scrollBy({left:k*$('pcar').clientWidth*.75,behavior:RMO?'auto':'smooth'}));
$('pcar').addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();$('pcar').scrollLeft+=e.deltaMode?e.deltaY*40:e.deltaY}},{passive:false});
/* seret kartu di panel. Sentuh: usap searah deretan = gulir (touch-action), tarik ke bawah/atas = angkat kartu */
let PD=null,pdT=-1e9;const pdKlik=()=>performance.now()-pdT<120;   // klik susulan sesudah seret diabaikan
const pkHantu=(src,r)=>{const g=new Image();g.src=src;g.alt='';g.className='pk-g';g.style.cssText=`left:${r.x}px;top:${r.y}px;width:${r.width}px;height:${r.height}px`;document.body.append(g);return g};
const pkTerbang=(src,a,z)=>{if(RMO||!z||!z.width)return;const g=pkHantu(src,a);g.animate([{transform:'none'},{transform:`translate(${z.x-a.x}px,${z.y-a.y}px) scale(${z.width/a.width})`}],{duration:200,easing:'cubic-bezier(.22,1,.36,1)'}).onfinish=()=>g.remove()};
/* dilepas di slot: gerakan TCG Live (PlayCardToUISlot + MatchAnimParameters_Portrait): .2 dtk InCirc ke 80% ukuran slot, .05 dtk OutCubic ke 104%, .05 dtk InCubic ke 100% */
const pkMasuk=(src,a,z)=>{const k=n=>{const s=z.width/a.width*n;return`translate(${z.x+(z.width-a.width*s)/2-a.x}px,${z.y+(z.height-a.height*s)/2-a.y}px) scale(${s})`},g=pkHantu(src,a);
 g.animate([{transform:'none',easing:'cubic-bezier(.55,0,1,.45)'},{transform:k(.8),offset:2/3,easing:'cubic-bezier(.33,1,.68,1)'},{transform:k(1.04),offset:5/6,easing:'cubic-bezier(.32,0,.67,0)'},{transform:k(1)}],300).onfinish=()=>g.remove()};
function pdDown(e,el,done){if(PD||e.button)return;PD={id:e.pointerId,x:e.clientX,y:e.clientY,el,done}}
function pdOff(){const d=PD;PD=null;if(d&&d.g){d.g.remove();d.el.classList.remove('ang');$('panel').classList.remove('srt','kena')}}
const pdDi=(d,e)=>{const r=d.r,di=(x,y)=>{const q=document.elementFromPoint(x,y);return q&&q.closest('.pk-bot')?q:null};return di(e.clientX,e.clientY)||di(r.x+r.width/2+e.clientX-d.x,r.y+r.height/2+e.clientY-d.y)};   // sasaran: seluruh baris slot, dari jari atau dari tengah kartu dalam ukuran asalnya (kalau ikut menyusut, tengahnya bergeser dan kartu berkedip di tepi baris)
addEventListener('pointermove',e=>{const d=PD;if(!d||e.pointerId!==d.id)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;
 if(!d.g){if(Math.hypot(dx,dy)<8||e.pointerType==='touch'&&Math.abs(dy)<=Math.abs(dx))return;d.r=d.el.getBoundingClientRect();d.g=pkHantu(d.el.querySelector('img').src,d.r);d.g.style.transformOrigin=`${d.x-d.r.x}px ${d.y-d.r.y}px`;d.el.classList.add('ang');$('panel').classList.add('srt')}
 const di=!!pdDi(d,e);d.g.style.translate=`${dx}px ${dy}px`;d.g.style.scale=di?$('pslot').firstChild.offsetWidth/d.r.width:1;$('panel').classList.toggle('kena',di)});   // slot menyala: kartu menyusut ke ukuran slot
addEventListener('pointerup',e=>{const d=PD;if(!d||e.pointerId!==d.id)return;if(!d.g){PD=null;return}pdT=performance.now();const q=pdDi(d,e),r=d.g.getBoundingClientRect(),el=d.el;pdOff();if(!d.done(q,r))pkTerbang(el.querySelector('img').src,r,el.getBoundingClientRect())});   // done: true = kartu berpindah; selain itu terbang kembali
addEventListener('pointercancel',e=>{if(PD&&e.pointerId===PD.id)pdOff()});
function panelPick(o){return new Promise(res=>{
 const{cards,min=0,max,card,title,cost,order}=o,valid=new Set(cards.filter(o.pick||(()=>true))),nPick=valid.size,sel=new Set(),all=o.all&&o.all.length>cards.length?[...o.all].sort(byKind):null,
  slotMax=Math.min(max,nPick),laci=slotMax>6,jns=new Set([...valid].map(c=>KIND[c.k]||'Pokémon')),label=jns.size===1?[...jns][0]:[...valid].every(isEn)?'Energi':'Kartu';   // laci: pilihan sangat banyak, slot bertambah satu per satu
 panelOpen(card,title+(max>1&&min!==max&&!/s\/d /.test(title)?` (maks ${max})`:''));   // "s/d N" di judul sudah menyebut batasnya
 const car=$('pcar'),fl=$('pflt'),sl=$('pslot'),done=$('p-done'),cancel=$('p-cancel'),tile=c=>[...car.querySelectorAll('.cc')].find(d=>d._c===c),slot=c=>[...sl.children].find(e=>e._c===c),kotak=e=>e&&e.getBoundingClientRect();
 const upd=()=>{
  car.querySelectorAll('.cc').forEach(d=>d.hidden=sel.has(d._c));
  const ar=[...sel],n=laci?Math.min(slotMax,ar.length+1):slotMax;sl.innerHTML='';sl.style.setProperty('--n',n);sl.classList.toggle('laci',laci);sl.classList.toggle('penuh',ar.length>=max);
  for(let i=0;i<n;i++){const c=ar[i],e=document.createElement(c?'button':'div');e._c=c;e.className='sl'+(c?' isi':'');
   if(c){e.setAttribute('aria-label','Kembalikan '+cname(c));e.innerHTML=`<img src="${imgOf(c)}" alt="" draggable="false"><b>${order?i+1:ic('x')}</b>`;e.onclick=()=>{if(!pdKlik())balik(c)};e.onpointerdown=ev=>pdDown(ev,e,(q,r)=>!q&&(balik(c,r),true))}else e.innerHTML=`<span>${order?i+1:label}</span>`;
   sl.append(e)}
  if(laci)sl.scrollLeft=1e6;const ok=sel.size>=min&&sel.size<=max;done.disabled=!ok;const lewat=!sel.size&&!min&&!cost&&!o.okTx&&nPick>0;done.classList.toggle('atk',lewat);done.classList.toggle('go',!lewat);   // merah = melewatkan kartu yang bisa diambil; biru bila memang tidak ada yang cocok (user)
  done.textContent=o.okTx?(min?`${o.okTx} ${sel.size}/${min}`:`${o.okTx} (${sel.size})`):cost?`Buang ${sel.size}/${min}`:(sel.size?(max>1?`Ambil ${sel.size}/${max}`:'Ambil 1 kartu'):(min?'Pilih kartu':'Selesai tanpa memilih'));pNav()};
 /* d: petak di deretan; r: posisi asal kartu di layar; q: elemen tempat dilepas. Slot penuh: kartu di slot itu ditukar, bila hanya diketuk tidak terjadi apa-apa (kecuali pilihan tunggal: diganti) */
 const ambil=(d,r,q)=>{const c=d._c,fok=d.contains(document.activeElement);if(sel.has(c))return false;let ar=[...sel];
  if(ar.length>=max){const e=q&&q.closest('.sl'),g=max===1?ar[0]:e&&e._c;if(!g)return false;ar=ar.map(x=>x===g?c:x)}else ar.push(c);
  sel.clear();ar.forEach(x=>sel.add(x));getar(8);upd();const e=slot(c);if(q&&e&&!RMO)pkMasuk(imgOf(c),r,kotak(e));else pkTerbang(imgOf(c),r,kotak(e));if(e&&!RMO)e.classList.add(q?'lepas':'baru');
  if(fok&&d.hidden){const t=[...car.querySelectorAll('.cc:not(.no)')].filter(x=>!x.hidden),i=t.findIndex(x=>d.compareDocumentPosition(x)&4);(t.length?t[i<0?t.length-1:i].firstChild:done).focus({preventScroll:true})}return true},
  balik=(c,r)=>{r=r||kotak(slot(c));sel.delete(c);upd();const d=tile(c);if(d){pkTerbang(imgOf(c),r,kotak(d));d.firstChild.focus({preventScroll:true})}};
 /* filter ala PTCGL: "Sesuai" = kartu yang boleh dipilih, "Semua" = seluruh isi Deck/discard (yang tak sesuai diredupkan, tak bisa dipilih) */
 const render=list=>{car.innerHTML=list.length?'':'<div class="empty">Tidak ada kartu yang cocok.</div>';car.scrollLeft=0;
  for(const c of list){const ok=valid.has(c),d=document.createElement('div');d.className='cc'+(ok?'':' no');d._c=c;
   d.innerHTML=`<button class="ck" aria-label="${cname(c)}"${ok?'':' aria-disabled="true" title="Tidak bisa dipilih"'}><img class="sk" src="${imgOf(c)}" alt="" draggable="false"></button><button class="cz" aria-label="Perbesar ${cname(c)}">${ic('zoom')}</button>`;
   d.lastChild.onclick=()=>zoomCard(c);const b=d.firstChild;if(ok){b.onclick=()=>{if(!pdKlik())ambil(d,kotak(b))};b.onpointerdown=e=>pdDown(e,b,(q,r)=>!!q&&ambil(d,r,q))}
   car.append(d)}
  upd()};
 if(all){fl.innerHTML=`<button class="on" data-m="">Sesuai <b>${valid.size}</b></button><button data-m="1">Semua <b>${all.length}</b></button>`;fl.querySelectorAll('button').forEach(b=>b.onclick=()=>{fl.querySelectorAll('button').forEach(q=>q.classList.toggle('on',q===b));render(b.dataset.m?all:urut)})}
 const urut=order?cards:[...cards].sort(byKind);render(urut);
 if(cost){cancel.style.display='';cancel.onclick=()=>{panelClose();res(null)}}
 done.onclick=async()=>{
  if(!cost&&!o.okTx&&sel.size<max&&nPick>sel.size){const v=await dlg(`<h2>Ambil lebih sedikit?</h2><p>Kamu memilih <b>${sel.size}</b> dari maksimal <b>${max}</b>, dan masih ada kartu yang cocok.</p>`,[[`Lanjut dengan ${sel.size} kartu`,'y','go'],['Pilih lagi','n','ghost',1]]);if(v!=='y')return}
  panelClose();res([...sel])}})}
const KORD={pokemon:0,supporter:1,item:2,tool:3,stadium:4,senergy:5,energy:6},byKind=(a,b)=>(KORD[a.k]-KORD[b.k])||(a.stage||0)-(b.stage||0)||cname(a).localeCompare(cname(b));
const panelPay=o=>panelPick({cards:o.mon.en,min:o.cost,max:o.cost,cost:true,card:o.mon.card,title:`Mundur ke ${cname(o.to.card)}. Pilih ${o.cost} Energi untuk dibuang ke Trash.`});
/* --- Label Kelemahan ala TCG Pocket: tampil sebentar di sisi yang berhadapan tiap kali pasangan Pokémon Bertarung berubah (awal main, evolusi, ganti Pokémon).
   Selama label ditunggu dan tampil, kartu dan tombol terkunci (canAct) dan Bot menunggu (FX.pause, akhir turnstart), sama seperti Pocket yang menjalankannya sebagai perintah tersendiri (BattleCommandAdvantageGuidePresenter) --- */
const LMH={k:'',t:0,kunci:0,p:null,r:null},lmhBuka=()=>{if(!LMH.kunci)return;LMH.kunci=0;LMH.r()},lmhOff=()=>{clearTimeout(LMH.t);$('lmh').className='';lmhBuka()},
 lmhTunggu=()=>LMH.kunci?Promise.race([LMH.p,sleep(5000)]):0;   // 5 dtk: Trash atau zoom yang dibuka pemain menunda labelnya, jangan sampai Bot ikut berhenti
const lmhTg=(m,w,z,s)=>{const it=LI.get(m.id);if(!it||!w&&(!z||!LAYMODE))return'';const[l,t]=pxDiam(it.x-(s<0||!LAYMODE?.5:0)*it.s,it.z+s*(s>0?.7:LAYMODE?.9:1.035)*it.s,it.y),x=LAYMODE?l:Math.max(l,pxDiam(LAY.stad[0]+LAY.stad[2]/2,0)[0]+4);return`<span class="${w?'lw':'lw adv'} ${s<0?'at':LAYMODE||z?'ba':'bw'}" style="left:${x}px;top:${t}px">${w?`<i></i><i></i>Kelemahan ${costIcons(w.t)}×${w.x}`:'<i></i>Unggul'}</span>`};   // w: kelemahan m, z: kelemahan lawannya, s: -1 tepi atas (kamu), 1 tepi bawah (Bot). HP: hanya Kelemahan, di celah antara kedua kartu (kanan Stadium) dengan panah ke Pokémon yang lemah, supaya Energi tidak tertutup
/* menu serangan terbuka: label di Pokémon Bot tetap tampil sampai menu ditutup */
const lmhMenu=()=>{const b=G.o.active,y=b&&lemah(G.p.active,b,'o');clearTimeout(LMH.t);$('lmh').innerHTML=y?lmhTg(b,y,null,1):'';$('lmh').className=y?'on':''};
const lmhSibuk=()=>UI.tfx||UI.stage||UI.drag||document.querySelector('.ov.on,#disc.on,#turn.on,#go.on,#am.on,#atkb.on,#abt.on,#ann.on,#ban.on,.dmg')||[...M.values()].some(g=>g.userData.fly||g.userData.evoT>performance.now());
function lemahCek(){
 const a=G.phase==='play'&&!G.hidden&&!G.over&&G.p.active,b=a&&G.o.active,x=b&&lemah(b,a,'p'),y=b&&lemah(a,b,'o'),k=b?[a.id,a.card.id,b.id,b.card.id,x&&x.t,y&&y.t].join():'';   // x: Pokémon-mu yang lemah, y: Pokémon Bot
 if(k===LMH.k)return;LMH.k=k;clearTimeout(LMH.t);$('lmh').className='';if(!x&&!y)return lmhBuka();let sepi=0,n=0;
 if(!LMH.kunci){LMH.kunci=1;LMH.p=new Promise(r=>LMH.r=r)}
 const lepas=()=>{lmhBuka();if(G){sync();hud()}},coba=()=>{sepi=lmhSibuk()?0:sepi+1;if(sepi<3){if(!UI.tfx&&!document.querySelector('.ov.on,#disc.on')&&++n>60)return lepas();LMH.t=setTimeout(coba,120);return}   // n: pengaman, papan yang tak kunjung tenang (7 dtk) tidak boleh mengunci permainan
    // tunggu pita giliran, evolusi, dan kartu terbang selesai
  $('lmh').innerHTML=lmhTg(b,y,x,1)+lmhTg(a,x,y,-1);$('lmh').className='on';LMH.t=setTimeout(()=>{$('lmh').className='on pergi';LMH.t=setTimeout(()=>{$('lmh').className='';lepas()},100)},2100)};
 LMH.t=setTimeout(coba,120)}
/* --- Pickbar (petunjuk + tombol Batal di dalam pop-up, bukan di arena) --- */
const attachTxt=()=>{const a=UI.attach;if(a)pickShow(`${cname(a.card)}: seret Energi ke Pokémon yang menyala (${a.total-a.list.length}/${a.total})`,null)};   // penghitung pasang Energi dari efek
function pickShow(t,cb,st){const mg=$('msg');if(!mg.classList.contains('warn'))mg.classList.remove('on');   // prompt jadi satu-satunya petunjuk; peringatan tetap tampil
 $('pk-ok').style.display='none';$('pk-t').textContent=t;$('pickbar').classList.add('on');$('pk-x').style.display=cb?'':'none';UI.pkcb=cb;const s=$('pk-st');
 if(st){s.style.display='inline-flex';let k=st.k;const upd=()=>{$('pk-k').textContent='×'+k;st.onK&&st.onK(k)};$('pk-m').onclick=()=>{if(k>1){k--;upd()}};$('pk-p').onclick=()=>{if(k<st.max){k++;upd()}};upd()}else s.style.display='none';
 $('pickbar').classList.remove('dua')}
function pickHide(){const pb=$('pickbar');pb.classList.remove('on','near','dua');pb.style.left=pb.style.top='';$('pk-ok').style.display='none';UI.pkcb=null}
$('pk-x').onclick=()=>{const cb=UI.pkcb;pickHide();if(cb)cb()};
/* --- Keputusan pemain (dipanggil mesin) --- */
/* kamera ke sisi Bot selama yang dipilih hanya Pokémon Bot (tarik Cadangan, sasaran kerusakan, buang Energi, dst), ala Cyrus & Water Shuriken di TCG Pocket. Kelas .pan (CSS): pil & tombol yang menempel ke posisi papan disembunyikan sampai kamera kembali */
let panT=0;const pan=on=>{clearTimeout(panT);UI.pan=on;if(on)document.body.classList.add('pan');else panT=setTimeout(()=>document.body.classList.remove('pan'),450);if(!czk)camFx()},panTahan=ms=>{clearTimeout(panT);panT=setTimeout(pan,ms,false)};
function wantStart(o,drag){return new Promise(res=>{const gs=o.mons.length>0&&o.mons.every(m=>ownerOf(m)==='o');if(gs||UI.pan)pan(gs);UI.want={mons:o.mons,drag,sd:o.sd,ctx:o.ctx,cancel:o.cancel,res};
 pickShow(`${o.title}. ${drag?'Seret ke Arena Bertarung yang menyala.':'Ketuk Pokémon yang menyala.'}`,o.cancel?()=>wantEnd(null):null);if(gs){$('pickbar').classList.add('dua');camFx()}hud()})}   // kamera dibingkai lagi sesudah petunjuknya tampil: kartunya tidak boleh tertutup
/* Lihat arena saat memilih Pokémon Bot: kamera ke papan utuh, ketuk kartu = zoom, pilihannya tetap menunggu */
function wantLook(on){UI.wl=on;$('pickbar').classList.toggle('on',!on);const pb=$('pback');pb.lastElementChild.textContent=on?'Kembali memilih':'Kembali ke kartu';pb.style.display=on?'block':'none';pan(!on);hud();(on?pb:$('pk-l')).focus({preventScroll:true})}
$('pk-l').onclick=()=>wantLook(1);
function wantEnd(v){const w=UI.want;if(!w)return;UI.want=null;UI.drag=null;pickHide();if(UI.pan)v?panTahan(650):pan(false);hud();w.res(v)}   // terpilih: kamera menunggu Pokémonnya maju dulu
/* kamera ke sisi kita, seperti TCG Pocket. 1 = sedikit mendekat: kartu dari pegangan diseret ke Pokémon atau kotak kita (Basic, evolusi, Energi, Tool; bukan Trainer yang dilepas di tengah, d.dz), atau efek meminta memilih Pokémon sendiri. 2 = bergeser ke Cadangan: memilih pengganti saat Mundur atau setelah KO. Dilepas, dibatalkan, atau terpilih = kembali. Dicek tiap frame, jadi semua jalan keluar tercakup */
const sisiKita=()=>{const d=UI.drag,w=UI.want,k=RMO||UI.pan?0:gantiAktif()?2:w&&w.mons.length&&w.mons.every(m=>ownerOf(m)==='p')?1:d&&d.card&&!d.pend&&(d.dz===0||d.candy)?1:0,a=UI.kita||0;if(k===a)return;
 UI.kita=k;if(!czk)camFx();if(UI.pan)return;clearTimeout(panT);if(k===2)document.body.classList.add('pan');else if(a===2)panT=setTimeout(()=>document.body.classList.remove('pan'),450)};
const setupTxt=()=>G.p.active?'Cadangan boleh diisi. Tekan Siap bila selesai.':'Seret Pokémon Basic ke Arena Bertarung.';   // satu langkah, satu baris
/* pemilih angka berbentuk drum (wheel picker): gulir, seret mouse, ketuk, atau panah; berhenti pas di satu angka. Tanpa kemiringan di Efek Ringkas.
   Kemiringan dipasang di <span>, bukan di tombolnya: scroll-snap menghitung letak tombol termasuk transform-nya */
function drum(el,v,ganti){const B=[...el.children],T=B[0].offsetHeight,TH=.36,R=T/TH;let k=-1;
 const gambar=()=>{const s=el.scrollTop/T,i=Math.max(0,Math.min(B.length-1,Math.round(s)));B.forEach((b,j)=>{const d=Math.max(-4,Math.min(4,j-s)),a=d*TH;b.firstChild.style.transform=RMO?'':`translateY(${(R*Math.sin(a)-d*T).toFixed(1)}px) perspective(420px) rotateX(${(-a*57.3).toFixed(1)}deg)`;b.firstChild.style.opacity=Math.max(.12,1-Math.abs(d)*.32).toFixed(2)});
   if(i===k)return;const awal=k<0;k=i;B.forEach((b,j)=>{b.classList.toggle('on',j===i);b.setAttribute('aria-checked',j===i);b.tabIndex=j===i?0:-1});if(!awal){getar(6);ganti(i)}},
  ke=(i,fokus)=>{i=Math.max(0,Math.min(B.length-1,i));el.scrollTo({top:i*T,behavior:RMO?'auto':'smooth'});if(fokus)B[i].focus({preventScroll:true})};
 B.forEach((b,i)=>b.onclick=()=>{if(!geser)ke(i,1)});el.onkeydown=e=>{const d={ArrowDown:k+1,ArrowRight:k+1,ArrowUp:k-1,ArrowLeft:k-1,Home:0,End:B.length-1}[e.key];if(d===undefined)return;e.preventDefault();ke(d,1)};
 let y0=null,s0=0,geser=0;el.onpointerdown=e=>{if(e.pointerType==='mouse'){y0=e.clientY;s0=el.scrollTop;geser=0}};
 el.onpointermove=e=>{if(y0===null)return;const d=y0-e.clientY;if(!geser&&Math.abs(d)<5)return;if(!geser){geser=1;el.setPointerCapture(e.pointerId);el.style.scrollSnapType='none'}el.scrollTop=s0+d};
 el.onpointerup=el.onpointercancel=()=>{if(y0===null)return;y0=null;if(geser){ke(k);setTimeout(()=>{geser=0;el.style.scrollSnapType=''},320)}};
 el.onscroll=gambar;el.scrollTop=v*T;gambar();B[v].focus({preventScroll:true})}
const UIDEC={
 mon:o=>wantStart(o,['promote','retreat','gust'].includes(o.ctx)),
 cards:o=>panelPick({...o,max:o.max,min:o.min||0}),
 pay:o=>panelPay(o),
 cond:o=>dlg(`<h2>Pulihkan kondisi mana?</h2><p>${cname(o.mon.card)} sedang ${o.conds.map(k=>CONDN[k]).join(' dan ')}.</p>`,o.conds.map(k=>[`${kdSvg(k)} ${CONDN[k]}`,k,'go'])),   // Lumiose Galette
 abNow:o=>new Promise(res=>monMenu(o.mon,'p',res)),   // Ability "saat dimainkan dari tangan" (E-05/E-06: diputuskan saat itu juga): menu miring, hanya Pakai/Lewati
 confirm:o=>dlg(`<h2>${o.title}</h2><p>${cardTx(o.tx)}</p>`,[['Pakai',true,'go'],['Lewati',false,'ghost',1]]),
 choice:o=>dlg(`<h2>${o.title}</h2>${o.tx?`<p>${cardTx(o.tx)}</p>`:''}`,o.opts.map((t,i)=>[t,i,i?'ghost':'go'])),   // kartu "pilih salah satu efek"
 num:async o=>dlg(`<h2>${o.title}</h2>`,Array.from({length:o.max-o.min+1},(_,i)=>[String(o.min+i),o.min+i])),
 moveDmg:async o=>{
  const src=await wantStart({title:'Pilih Pokémon-mu yang Token Kerusakan-nya mau dipindah',mons:o.srcs,sd:'p',ctx:'target',cancel:true},false);
  if(!src)return null;
  return new Promise(res=>{const mx=Math.min(o.max,src.dmg/10);
   coinStage({mon:src,at:src,max:mx,tgts:o.tgts,res,moved:0,tgt:null,apply:o.apply},`Seret token ke Pokémon lawan yang menyala (0/${mx})`,()=>{UI.stage=null;DCS.forEach(m=>m.visible=false);sync();res(null)})})},
 placeDmg:o=>new Promise(res=>coinStage({mon:null,at:o.from,max:o.n,tgts:o.tgts,res,moved:0,tgt:null,apply:o.apply,spread:1},`Seret token ke Pokémon Cadangan lawan yang menyala (0/${o.n})`,null)),   // spread: token boleh dibagi ke beberapa Pokémon
 attachEnergies:o=>new Promise(res=>{UI.attach={list:[...o.energies],tgts:o.targets,apply:o.apply,res,card:o.card,total:o.energies.length};attachTxt();sync()}).then(FX.enWait),
 mullDraw:o=>new Promise(res=>{let v=o.max;if(UI.mt){UI.mt.x=['p',v];mulTanda()}   // ala PTCGL "Pick a number"
  const p=dlg(`<div class="mlh p"><small>Mulligan lawan</small><b>Kartu ekstra</b></div><p>Bot mulligan ${o.theirs} kali${o.mine?`, kamu ${o.mine} kali`:''}. Kamu boleh mengambil sampai <b>${o.max}</b> kartu. Pokémon Basic yang terambil boleh ditaruh ke Cadangan.</p><div class="whl"><div class="whs" role="radiogroup" aria-label="Jumlah kartu">${Array.from({length:o.max+1},(_,i)=>`<button role="radio"><span>${i}</span></button>`).join('')}</div></div>`,[[`Ambil ${v} kartu`,1,'sel']]);
  const b=$('dlg-b'),ok=b.querySelector('.b.sel');drum(b.querySelector('.whs'),v,i=>{v=i;ok.textContent=v?`Ambil ${v} kartu`:'Tidak mengambil'});
  p.then(()=>res(v))}),
 prizes:o=>o.n>=o.prizes.length?Promise.resolve([...o.prizes]):   // sisa Kartu Point sama dgn jumlah yang diambil: langsung ambil semua, tanpa memilih
  new Promise(res=>{UI.poin=1;hideHv();const n=o.prizes.length,k=o.n,back=BACKU,b=$('dlg-b'),sel=[];
  b.innerHTML=`<h2>${ic('gift')} Ambil Kartu Point</h2><p>Pilih <b>${k}</b> dari ${n} Kartu Point.</p><div class="pzg" style="--pk:${n>3?3:n}"></div>`;
  const grid=b.querySelector('.pzg'),ok=document.createElement('button'),upd=()=>{ok.disabled=sel.length!==k;ok.textContent=sel.length===k?`Ambil ${k} kartu`:`Pilih ${k-sel.length} lagi`};ok.className='b go';
  o.prizes.forEach((c,i)=>{const e=document.createElement('button');e.className='pz';e.setAttribute('aria-pressed','false');e.innerHTML=`<img src="${c.up?imgOf(c):back}" alt=""><span>${c.up?cname(c):'Kartu '+(i+1)}</span>`;e.onclick=()=>{const j=sel.indexOf(c);if(j>=0){sel.splice(j,1);e.classList.remove('sel')}else if(sel.length<k){sel.push(c);e.classList.add('sel')}else if(k===1){grid.querySelectorAll('.pz').forEach(q=>{q.classList.remove('sel');q.setAttribute('aria-pressed','false')});sel.length=0;sel.push(c);e.classList.add('sel')}e.setAttribute('aria-pressed',e.classList.contains('sel'));upd()};grid.append(e)});
  ok.onclick=()=>{$('dlg').classList.remove('on');res([...sel])};b.append(ok);upd();$('dlg').setAttribute('aria-label','Ambil Kartu Point');dlgRupa('pzf');$('dlg').classList.add('on');
  if(!RMO)grid.querySelectorAll('img').forEach((im,i)=>{const T=LI.get(o.prizes[i].id),R=im.getBoundingClientRect();if(!T||!R.width)return;const[x,y]=px2(T.x,T.y,T.z),k=Math.abs(px2(T.x+T.s/2,T.y,T.z)[0]-px2(T.x-T.s/2,T.y,T.z)[0])/R.width;   // terbang dari tempatnya di papan
   im.animate([{transform:`translate(${x-R.x-R.width/2}px,${y-R.y-R.height/2}px) scale(${k})`},{transform:'none'}],{duration:420,delay:i*45,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'})});
  grid.querySelector('.pz').focus({preventScroll:true})}),
 /* persiapan: petunjuk menetap (bukan toast yang hilang) sampai Siap ditekan */
 place:async()=>{UI.placing=null;pickShow(setupTxt(),null);await new Promise(r=>{UI.placing=r;hud()});pickHide();say('Menunggu Bot bersiap…',1400)},
 /* Basic dari kartu ekstra mulligan: boleh ke Cadangan (Pokémon Bertarung tetap), lalu Siap */
 benchExtra:async o=>{UI.placeOnly=new Set(o.cards.map(c=>c.id));sync();pickShow(`Pokémon Basic dari kartu ekstra (${o.cards.map(cname).join(', ')}) boleh diseret ke Cadangan. Tekan Siap bila selesai.`,null);
  await new Promise(r=>{UI.placing=r;hud()});pickHide();UI.placeOnly=null},
 /* Permen Langka: tanpa pop-up, seret kartu Stage 2 dari tanganmu ke Pokémon Basic yang menyala */
 candy:o=>new Promise(res=>{UI.candy={...o,res};pickShow(`Seret ${o.cards.map(cname).join(' / ')} dari tangan ke Pokémon Basic yang menyala.`,()=>{UI.candy=null;sync();res(null)});sync();hud()}),
 turn:async()=>{}};
DEC.p=UIDEC;DEC.o={...BOT,turn:s=>botTurn(s)};
/* --- Efek visual / FX dari mesin --- */
/* warna pita/label mengikuti bingkai kartu per tipe: [atas, bawah, teks] */
const TYB={D:['#2f9ea3','#13585d','#fff'],C:['#f1f5f9','#b8c0cc','#1e293b'],P:['#c084fc','#7e22ce','#fff'],R:['#f87171','#b91c1c','#fff'],G:['#86efac','#15803d','#fff'],W:['#7dd3fc','#0369a1','#fff'],L:['#fde047','#eab308','#1e293b'],F:['#d6a26a','#92400e','#fff'],M:['#e2e8f0','#94a3b8','#1e293b'],N:['#e6c65a','#a07c1c','#fff']};
const tyVars=(el,t)=>['--b1','--b2','--tt'].forEach((k,i)=>el.style.setProperty(k,(TYB[t]||TYB.C)[i]));
/* label #abt (Ability / Pokémon Tool) di atas kartu g; bila terpotong tepi atas layar pindah ke bawah kartu; dijepit di dalam layar */
const showTag=(html,g,tool)=>{const t=$('abt');t.innerHTML=html;t.classList.remove('on','lepas');t.classList.toggle('tool',!!tool);void t.offsetWidth;t.classList.add('on');
 if(!g){t.style.left='50%';t.style.top='16%';return t}const p=g.position,sy=z=>(1-p.clone().setZ(z).project(cam).y)/2*innerHeight,y=sy(p.z-.9*g.scale.x),hw=t.offsetWidth/2;
 t.style.left=Math.min(innerWidth-6-hw,Math.max(6+hw,(p.clone().project(cam).x+1)/2*innerWidth))+'px';t.style.top=(y-t.offsetHeight<6?sy(p.z+.8*g.scale.x)+t.offsetHeight:y)+'px';return t};
Object.assign(FX,{
 /* kocok ala PTCGL: kartu deck berhamburan sambil berputar di sekitar deck, lalu dirapikan lagi */
 shuffle:async sd=>{await FX.enWait();sync();const w=BARU+480-performance.now();if(w>0&&!RMO)await sleep(w);   // kartu yang diambil sampai di tempatnya dulu, baru Deck dikocok
  const[x,z,s0]=Z.dk(sd==='p'?1:-1),t0=performance.now(),D=RMO?200:950;shufT[sd]=t0+D;
  if(!RMO)for(let i=0;i<10;i++){const c=new THREE.Mesh(GEO,new THREE.MeshBasicMaterial({map:BACKT,alphaTest:.5,side:THREE.DoubleSide})),a0=Math.random()*6.28,r=(.3+Math.random()*.6)*s0,sw=(Math.random()<.5?-1:1)*(1+Math.random()),rz=rs(1.1),h=.12+i*.035;c.rotation.x=-Math.PI/2;scene.add(c);
   FXL.push({o:c,t0,dur:D,upd(p){const u=p<.3?p/.3:p>.7?(1-p)/.3:1,e=u*u*(3-2*u),a=a0+sw*p*2.4;c.position.set(x+Math.cos(a)*r*e,.1+h*e,z+Math.sin(a)*r*e*.8);c.rotation.z=rz*e+sw*p*1.5;c.scale.setScalar(s0*(1+.06*e))}})}
  await sleep(D+40)},
 /* kena serangan ala Pocket: kilatan & semburan warna tipe, angka damage besar diam di tengah kartu 1 dtk, baru sesudahnya HP menghitung turun (o.hold) */
 hit:(id,d,type,ctr,tag)=>{const o=OV.get(id);if(o)o.hold=performance.now()+(RMO?0:TEMPO.angka);sync();const g=M.get(id);if(!g)return;if(UI.pan&&!UI.want)panTahan(1450);/* angka terkunci di posisi layar: kamera kembali sesudah angkanya hilang */   // ctr: damage counter dari koin (efek mendaratnya di coinsUpd): getaran ringan, tanpa kilat layar
  g.userData.sh=ctr?.6:1.2;g.userData.fl=ctr?.45:1;shake(ctr?.04:d&&Math.min(.28,.05+d/500));const T=g.userData.t,p=T?new THREE.Vector3(T.x,T.y,T.z):g.position.clone(),besar=!ctr&&ATK.kena===id;if(besar)ATK.kena=null;   // posisi slot, bukan kartu yang masih menerjang: damage ke diri sendiri tampil di penyerang
  if(type&&!ctr)benturan(p.clone().setY(p.y+.4),type,g.scale.x,besar);
  if(ctr&&!d)return;   // KO karena efek: tanpa angka. Angka 0 hanya untuk serangan yang kerusakannya memang 0
  const[cx,cy]=px2(p.x,p.y,p.z),w=Math.abs(px2(p.x+.5*g.scale.x,p.y,p.z)[0]-px2(p.x-.5*g.scale.x,p.y,p.z)[0]),e=document.createElement('div');e.className='dmg';e.innerHTML=(tag?`<small class="${tag}">${tag==='weak'?'Kelemahan':CONDN[tag]}</small>`:'')+d;
  e.style.cssText=`left:${cx}px;top:${cy}px;--fs:${Math.round(Math.max(30,Math.min(110,w*.42)))}px`;document.body.append(e);setTimeout(()=>e.remove(),1450)},
 /* Bot menaruh/memindahkan damage counter: koin melompat dari kartu sumber lalu dilempar ke slot token sasaran (coinThrow); selesai saat mendarat */
 dmgThrow:(from,to)=>new Promise(res=>{const m=DCS.find(c=>!c.visible),g=from&&M.get(from.id);if(!m||!g||!OV.get(to.id))return res();
  const P=g.position.clone();P.y+=.35;if(!RMO)burst(P.x,P.z,0xffd54a,10,.9,.08);coinThrow(m,to,res,P)}),
 /* heal ala Pocket: angka hijau besar di tengah kartu 1 dtk + healFx, baru HP menghitung naik (o.hold) */
 heal:(id,n)=>{const o=OV.get(id);if(o)o.hold=performance.now()+(RMO?0:TEMPO.angka);sync();const g=M.get(id);if(!g)return;if(!RMO)healFx(g);
  const T=g.userData.t,p=T?new THREE.Vector3(T.x,T.y,T.z):g.position,[cx,cy]=px2(p.x,p.y,p.z),w=Math.abs(px2(p.x+.5*g.scale.x,p.y,p.z)[0]-px2(p.x-.5*g.scale.x,p.y,p.z)[0]),e=document.createElement('div');
  e.className='dmg heal';setTimeout(()=>e.remove(),1450);e.textContent=n;e.style.cssText=`left:${cx}px;top:${cy}px;--fs:${Math.round(Math.max(30,Math.min(110,w*.42)))}px`;document.body.append(e)},
 /* memasang Energi, langkah demi langkah seperti di TCG Pocket (AttachEnergyUnitPresenter: tiap langkah menunggu yang sebelumnya): kartunya diselipkan ke bawah Pokémon, cahaya Energi dan bolanya muncul, baru efeknya (HP, ikon, aura).
    Beberapa Energi sekaligus: mulai bergantian tiap 0,65 dtk */
 energy:async(m,e)=>{if(RMO){sync();const g=M.get(m.id);if(g)g.userData.pop=.35;return}
  const now=performance.now(),t0=Math.max(now,ENMULAI),t1=t0+SELIPL,a=M.get(e.id),q=ASAL.get(e.id),o=OV.get(m.id);
  const dari=a?{from:a.position.clone(),s0:a.scale.x,r0:a.rotation.x,z0:a.rotation.z}:q&&{from:new THREE.Vector3(q[0],.3,q[1]),s0:q[2],r0:q[3]?-Math.PI/2:Math.PI/2,z0:0};   // sebelum sync: tempat kartunya sekarang
  ENMULAI=t0+650;ENSAMPAI=Math.max(ENSAMPAI,t1+1420);EFSAMPAI=Math.max(EFSAMPAI,ENSAMPAI);ENBLM.add(e.id);if(o)o.hold=Math.max(o.hold||0,ENSAMPAI);sync();ENUSAI=Math.max(ENUSAI,EFSAMPAI);
  const g=M.get(e.id),P=M.get(m.id),batal=()=>{ENBLM.delete(e.id);sync()},bola=()=>{const O=OV.get(m.id),k=orbKey(e),i=m.en.length<=4?m.en.indexOf(e):orbList(m).findIndex(x=>x[0]===k);return O&&O.sub.children.find(c=>c.userData.slot===i)};if(!g||!P)return batal();const sx=LI.get(m.id).x>.01?-1:1;
  if(dari){g.position.copy(dari.from);g.scale.setScalar(dari.s0);g.rotation.set(dari.r0,0,dari.z0);g.userData.fly={t0,sx};const u=P.userData;u.ang=[u.ang&&u.ang[1]>now?u.ang[0]:t0+SELIP[0]-200,t1]}   // beberapa Energi: tetap terangkat sampai yang terakhir masuk

  await sleep(t1-now);const b=bola();if(M.get(m.id)!==P||!b)return M.size?batal():0;
  OV.get(m.id).g.updateMatrixWorld(true);const s=P.scale.x;await energiFx(orbKey(e),s,new THREE.Vector3(P.position.x+sx*.45*s,P.position.y+.35,P.position.z),b.localToWorld(new THREE.Vector3(0,0,.08)),()=>{batal();return bola()});await FX.enWait()},
 enWait:async()=>{for(let w;(w=ENUSAI-performance.now())>0;)await sleep(w)},
 /* KO: kartu berkilat merah & bergetar, meredup abu-abu lalu terangkat miring; sesudahnya terbang melengkung ke discard (flyTo), Energi/Tool menyusul */
 ko:async id=>{const o=OV.get(id);if(o&&o.a&&!RMO)await sleep(Math.max(0,o.a.t0+o.a.D-performance.now())+200);   // tunggu angka damage & HP turun ke 0 dulu (ala Pocket)
  const g=M.get(id);if(!g){await sleep(300);return}const u=g.userData,p=g.position;u.sh=1.6;u.fl=1;shake(.22);getar([25,40,55]);ring(p.x,p.z,0xff4d4d);burst(p.x,p.z,0xffffff,40,2.4);burst(p.x,p.z,0xff5a3c,50,2.2,.2);flashc('#ff3b3b');
  await sleep(RMO?100:420);u.ko=1;u.lift=.8;u.stz=(Math.random()<.5?-1:1)*.35;await sleep(RMO?100:430)},
 /* evolusi ala TCG Pocket, satu timeline tanpa jeda (evoCurve di loop): kartu evolusi langsung meluncur menumpuk di atas Pokémon (0-0,3 dtk),
    kartu baru terangkat & membesar tanpa efek, garis tipis melesat ke arahnya dan kartunya memutih, turun lagi ke slot (s/d 1,35 dtk) lalu
    garis cahaya tipis naik dari kartu dan bingkainya memudar. Warnanya cyan untuk semua tipe; layar bergetar hanya untuk Pokémon bernilai lebih dari 1 Kartu Point. HP baru berubah sesudah mendarat (o.hold) */
 evolve:async id=>{const T0=performance.now(),o=OV.get(id);if(o)o.hold=T0+(RMO?0:1380);sync();const g=M.get(id),it=LI.get(id),mon=it&&it.mon;if(!g||!mon)return;
  const u=g.userData,nc=mon.card,oc=mon.under[mon.under.length-1],P=new THREE.Vector3(it.x,it.y,it.z),col=0x2ff3ff;
  if(RMO||!oc){ring(P.x,P.z,0xfcd34d);u.pop=1;return}
  const hm=M.get(nc.id),a=hm?hm.position.clone():P.clone().setY(P.y+1.6),r0=hm?hm.rotation.x:-Math.PI/2,s0=hm?hm.scale.x:it.s;if(hm){scene.remove(hm);M.delete(nc.id)}
  u.evoT=1e15;u.f.material.map=cardTex(oc);u.f.material.needsUpdate=true;u.key='';u.evo={t0:T0};   // kartu lama tetap tampil di bawah sampai ditukar
  const gh=newCardMesh();gh.userData.f.material.map=cardTex(nc);gh.position.copy(a);gh.rotation.x=r0;gh.scale.setScalar(s0);scene.add(gh);
  FXL.push({o:gh,t0:T0,dur:300,upd(p){const e=1-(1-p)**3;gh.position.set(a.x+(P.x-a.x)*e,a.y+(P.y+.03-a.y)*e,a.z+(P.z-a.z)*e);gh.rotation.x=r0+(-Math.PI/2-r0)*e;gh.scale.setScalar(s0+(it.s-s0)*e)}});
  const halo=(c,dur,f,d=0)=>{const m=new THREE.Mesh(GEO,new THREE.MeshBasicMaterial({map:RG[0].material.map,color:c,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));m.rotation.x=-Math.PI/2;scene.add(m);
   FXL.push({o:m,t0:performance.now()+d,dur,upd(p){if(p<0)return;m.position.set(P.x,.21,P.z);f(m,p)}})};
  await sleep(300);u.evoT=0;sync();cahayaEvolusi(g,330);   // kartu baru sudah menutupi yang lama: langsung terangkat, cahayanya menyusul di puncak
  await sleep(1060);dindingCahaya(P,it.s);halo(col,560,(m,p)=>{m.scale.setScalar(it.s*(1.05+p*.07));m.material.opacity=p<.15?p/.15:1-(p-.15)/.85});if((nc.prize||1)>1)shake(.1);
  await sleep(380);u.evo=null},
 /* devolusi: kartu lama ditahan (evoT) sampai pusaran menutupinya di 0,5 dtk; lepas = kartu evolusi yang kembali ke tangan, melayang dari Pokémonnya */
 devolve:async(id,lepas=[])=>{const g=M.get(id),it=LI.get(id);if(!g||!it||RMO){sync();return}const P=new THREE.Vector3(it.x,it.y,it.z);
  g.userData.evoT=performance.now()+500;devolusiFx(g,P,it.s);await sleep(510);sync();for(const c of lepas){const h=M.get(c.id);if(h){h.position.copy(P);h.position.y+=.4;h.scale.setScalar(it.s*.9)}}await sleep(800)},
 stadpakai:()=>{const g=G.stadium&&M.get(G.stadium.card.id);if(g&&!RMO)abilityFx(g)},
 announce:async o=>{const c=o.mon.card;if(o.sd==='p'&&o.kind==='Jurus'){const s=G.srg=G.srg||{};s[c.key]=(s[c.key]||0)+1}   // bahan riwayat main (catatMain)
 
  if(o.kind==='Jurus')return atkIntro(o);
  /* Ability: kartu menyala kuning dengan sinar dan debu cahaya, label nama menempel di atas kartu sampai efeknya selesai (abend) */
  const g=M.get(o.mon.id),t=showTag(`<b><em>Ability</em><span>${o.name}</span></b>`,g);tyVars(t,c.type);t.style.setProperty('--sx',o.sd==='p'?1:-1);
  if(g){abilityFx(g);g.userData.pop=.6}
  UI.abg=o.mon.id;await sleep(1100);UI.abg=null},
 abend:()=>{const t=$('abt'),c=t.classList;if(c.contains('on')&&!RMO&&!c.contains('tool')){c.add('lepas');t.onanimationend=e=>{if(e.animationName==='abo')c.remove('lepas')}}c.remove('on')},
 revealPrizes:async(sd,ch)=>{if(sd!=='p'){await sleep(500);return}   // kartu Prize di meja tetap tertutup; hanya ditampilkan di depan layar
  UI.poin=1;hideHv();  $('ann').innerHTML=`<div class="prz" style="--n:${ch.length};--k:${ch.length<3?ch.length:ch.length<5?2:3};--r:${ch.length<3?1:2}">${ch.map(c=>`<img class="sk" src="${imgOf(c)}" alt="${cname(c)}">`).join('')}</div><b>Kartu Point yang kamu ambil</b>`;$('ann').classList.add('on');await sleep(2400);$('ann').classList.remove('on');await sleep(250);UI.poin=0},
 /* kartu diperlihatkan ke lawan (kamu maupun Bot): diambil dari tempatnya, berjajar besar di tengah, lalu masuk ke tempatnya yang baru */
 reveal:async(sd,cards,src)=>{say(`${who(sd)} memperlihatkan ${cards.length>3?cards.length+' kartu':cards.map(cname).join(', ')} (${cname(src)})`,3400,sd==='p'?'info':'bot');await tunjuk(cards,sd==='p'&&G.p.hand.includes(cards[0])?1100:2400,sd)},
 lihat:cards=>tunjuk(cards,2400),   // hanya kamu yang melihat
 flips:(sd,rs,why,tx)=>pocketFlips(sd,rs,why,tx),
 /* efek "Lihat Kartu Pegangan lawan": kartu Bot ditunjukkan menghadap layar lalu kembali */
 lookHand:async cards=>{if(!cards.length){say('Kartu Pegangan Bot kosong',1800,'bot');return}say(`Kartu Pegangan Bot: ${cards.length} kartu`,2600,'bot');const P=px2(0,LAY.ohy,LAY.ohandZ||-5);await cardShow(cards,P,P,2600)},
 /* kartu Trainer dimainkan: kartumu langsung ke tempat main di arena (tanpa pop-up; Bos/Prime Catcher langsung seret di arena), kartu Bot meluncur ala PTCGL */
 playcard:async(c,sd)=>{UI.limbo={c,sd,pos:sd==='p'?'side':'hidden'};sync();
  if(sd==='p'){playSplash(c,sd);await sleep(420)}
  else{say(`Bot memakai ${cname(c)}`,4200,'bot');await cardFlyIn(c,sd);UI.limbo.pos='side';sync();playSplash(c,sd);await sleep(500)}},
 endcard:async(c,sd,cancelled)=>{if(!cancelled)await sleep(sd==='p'?350:900);UI.limbo=null;sync()},   // lalu terbang ke discard (flyTo)
 /* bagi 7 kartu awal ala PTCGL: punyamu tampil tegak menghadap layar (grid 4+3) lalu turun ke tangan (dealShow); punya Bot keluar dari deck satu per satu ke tangannya */
 deal:async sides=>{const t0=performance.now()+150,me=sides.includes('p');UI.deal=UI.deal||{};sides.forEach(sd=>{if(sd!=='p')UI.deal[sd]={t0};else delete UI.deal.p});sync();
  const w=sleep(RMO?300:150+7*85+600);if(me)await handShow([...G.p.hand]);await w;sides.forEach(sd=>delete UI.deal[sd]);sync()},
 /* kartu dari efek (Lillie, Iris, Taring Rakus, kartu ekstra mulligan, Kartu Merah dari Bot): punyamu ditunjukkan menghadap layar dulu */
 drawn:async(sd,cards)=>{if(sd==='p')await handShow(cards);else{sync();if(G.phase==='setup')await sleep(900)}},
 mullExtra:async(sd,n)=>{if(UI.mt){UI.mt.x=[sd,n];mulTanda()}if(sd==='o')await sleep(1000);say(sd==='o'?`Bot mengambil ${n} kartu ekstra karena kamu mulligan`:`Kamu mengambil ${n} kartu ekstra karena Bot mulligan`,3600,sd==='o'?'bot':'info');if(sd==='o')await sleep(1100)},
 mullWait:async sd=>{say(sd==='o'?'Bot tidak punya Pokémon Basic. Kamu bersiap dulu, sesudah itu Bot mulligan.':'Kamu tidak punya Pokémon Basic. Bot bersiap dulu, sesudah itu kamu mulligan.',3600,sd==='o'?'bot':'info');await sleep(900)},
 /* mulligan: tangan dibuka berjajar di tengah, lalu terbang kembali ke deck (mesin) dan dikocok; kartu baru ditahan di deck sampai dibagi */
 /* mulligan (kamu & Bot sama): pita MULLIGAN! (biru = kamu, merah = Bot) + tangan ditunjukkan lurus menghadap layar, lalu masuk ke deck */
 mullShow:async(sd,k)=>{if(sd==='o')await sleep(1500);   // Bot menunggu: kartu barumu selesai dibagi dan sempat kamu pegang dulu
  const me=sd==='p',m=me?1:-1,dk=Z.dk(m),D=px2(dk[0],.1,dk[1]);UI.mull={sd};sync();   // kartu 3D tangan disembunyikan selama ditunjukkan
  const hb=banner(`<i>${ic(me?'user':'bot')}</i><span><b>MULLIGAN!</b><small>${me?'Kamu':'Bot'} tidak punya Pokémon Basic${k>1?` · ke-${k}`:''}</small></span>`,sd);
  await cardShow(G[sd].hand,me?px2(0,.95,LAY.handZ||5):px2(0,LAY.ohy,LAY.ohandZ||-5),D,1700,{dy:innerHeight*.06,hk:.7});hb();UI.mull=null;(UI.mt||(UI.mt={}))[sd]=k;mulTanda()},
 mulligan:async(sd,hands)=>{const me=sd==='p',bx=$('dlg-b');bx.classList.add('mlw');   // panel lebar; daftar kartu bergulir sendiri, tombol Selesai selalu terlihat
  await dlg(`<div class="mlh ${sd}"><small>${me?'Kamu':'Bot'}</small><b>Mulligan ${hands.length}×</b></div><p>${me?'Kamu':'Bot'} mulligan ${hands.length} kali sebelum mendapat Pokémon Basic. Ini kartu yang diperlihatkan:</p><div class="mlsc">${hands.map((h,i)=>`<section class="lgg ${sd}"><h3><span>${i+1}</span>Mulligan</h3><div class="mlg">${h.map(c=>`<img class="sk" src="${imgOf(c)}" alt="${cname(c)}">`).join('')}</div></section>`).join('')}</div>`,[['Lanjut',1,'go']]);bx.classList.remove('mlw')},
 dealPrizes:async()=>{UI.mt=null;mulTanda();say(`Menaruh ${G.prizeN} Kartu Point…`,1500);await sleep(900)},
 /* pertandingan dimulai: logo garis MULAI! dirakit di pita HUD pada garis tengah + garis kecepatan + lampu samping dua warna (merah Bot, biru kamu); turnstart menggantinya */
 revealSetup:async()=>{const l=$('tl'),go=$('go');l.className='';void l.offsetWidth;l.className='start';
  goPita('MULAI');
  for(const sd of['p','o']){const a=G[sd].active;if(a){const g=M.get(a.id);if(g)ring(g.position.x,g.position.z,0x7dd3fc)}}await sleep(RMO?700:2100);go.className=''},
 /* tunggu angka damage, HP turun, efek kondisi, & kartu terbang selesai (efek serangan/Checkup), lalu jeda ms; tanpa animasi yang baru selesai = langsung lanjut */
 settle:async(ms=TEMPO.langkah)=>{for(let i=0;i<120;i++){const now=performance.now();let busy=!!document.querySelector('.dmg');for(const o of OV.values())if(o.a&&now<o.a.t0+o.a.D+120)busy=true;if(now<EFSAMPAI)busy=true;for(const g of M.values())if(g.userData.fly)busy=true;if(!busy)break;TENANG=now;await sleep(50)}const w=TENANG+ms-performance.now();if(w>0&&!RMO)await sleep(w)},
 /* pita giliran di garis tengah ~1,9 dtk; selama itu kartu belum boleh dimainkan (UI.tfx) karena kartu awal giliran belum diambil */
 turnstart:async sd=>{UI.lone=null;UI.tfx=1;sync();hud();await FX.settle(TEMPO.giliran);{const w=Math.max(0,...[...OV.values()].map(o=>o.lepas||0))-performance.now();if(w>0)await sleep(w+200)}/* ikon efek yang habis di giliran tadi lepas dulu sampai cahayanya padam, baru pitanya */closeAm();const l=$('tl');l.className='';void l.offsetWidth;l.className='on '+sd;const t=$('turn'),S=G[sd],first=sd==='p'&&S.tn===1;
  const note=first?(G.first==='p'?'Giliran pertama: belum boleh menyerang, memakai Supporter, atau evolusi':'Giliran pertama: belum boleh evolusi'):'';
  t.innerHTML=`<div class="tb"><small>Giliran ke-${S.tn}</small><b>${sd==='p'?'Kamu':'Bot'}</b>${note?`<span>${note}</span>`:''}</div>`;t.className='on '+sd;
  if(first)say('Seret kartu dari tangan ke arena. Pokémon bertepi kuning punya Ability yang bisa dipakai.',5200,'good');
  if(!LAYMODE&&G.p.tn+G.o.tn>1){camFx(.92,ctT,{t:300});setTimeout(()=>{if(czk===.92)camFx()},1000)}   // HP: kamera mundur sejenak saat giliran berganti, ala TCG Pocket
  await sleep(RMO?1200:1900);t.className='';UI.tfx=0;hud();await lmhTunggu()},
 end:r=>{catatMain(r);const g=G,masih=()=>G===g&&document.body.classList.contains('bt');setTimeout(async()=>{if(!masih())return;closeAm();hideHv();   // masih: pemain belum keluar atau mulai pertandingan lain
  goPita(r==='p'?'MENANG':r==='o'?'KALAH':'SERI',r==='o'?'kalah':'');await sleep(RMO?900:2100);if(!masih())return;$('go').className='';showEnd(r)},700)},
 /* siapa jalan duluan: satu dialog (tebak sisi koin / ganjil-genap), lempar 3D, lalu pemenang memilih urutan */
 decideFirst:async()=>{
  const coin=Math.random()<.5;let win;G.dadu=!coin;   // semua lemparan sepanjang pertandingan memakai alat yang sama (permintaan user)
  const call=await dlg(coin?`<h2>${ic('coin')} Siapa jalan duluan?</h2><p>Lempar koin. Tebak sisinya; pemenangnya memilih jalan duluan atau kedua.</p>`:`<h2>${ic('dice')} Siapa jalan duluan?</h2><p>Lempar dadu. Tebak hasilnya ganjil atau genap; pemenangnya memilih jalan duluan atau kedua.</p>`,
   coin?[[`<img class="ic" src="${coinUrl(1)}" alt=""> Sisi depan`,1],[`<img class="ic" src="${coinUrl(0)}" alt=""> Sisi belakang`,0]]:[['Ganjil',1],['Genap',0]],'low');
  if(coin){const heads=Math.random()<.5;await tossCoin(heads);win=heads===!!call?'p':'o';say(`${heads?'Sisi depan':'Sisi belakang'}. ${win==='p'?'Kamu menang lemparan.':'Bot menang lemparan.'}`,2500)}
  else{const v=1+rnd(6);await rollDice(v);win=(v%2===1)===!!call?'p':'o';say(`Dadu ${v} (${v%2?'ganjil':'genap'}). ${win==='p'?'Kamu menang lemparan.':'Bot menang lemparan.'}`,2500)}
  await sleep(900);let first='o';
  if(win==='p')first=await dlg('<h2>Kamu menang lemparan</h2><p>Pilih urutan. Pemain pertama tidak boleh menyerang atau memakai Supporter di giliran pertamanya.</p>',[['Jalan duluan','p','go'],['Jalan kedua','o','ghost']],'low');else say('Bot memilih jalan duluan',2000);
  return{first,msg:`${coin?'Koin':'Dadu'}: ${win==='p'?'kamu':'Bot'} menang, ${first==='p'?'kamu':'Bot'} jalan duluan`}}
});
const showRes=t=>{const e=$('res');e.textContent=t;e.classList.remove('on');void e.offsetWidth;e.classList.add('on')};
/* koin/dadu 3D: gerak hasil simulasi fisika (simCoin/simDie) diputar ulang per frame di loop; label hasil muncul saat benda diam */
const tossCoin=heads=>new Promise(res=>{const S=simCoin(),C=COIN,top=S.up===heads;C.m.material[1]=top?C.HM:C.TM;C.m.material[2]=top?C.TM:C.HM;coinPose(S.F[0]);C.g.visible=C.sh.visible=true;
 CS={t0:performance.now(),F:S.F,res:()=>{showRes(heads?'Sisi depan':'Sisi belakang');setTimeout(()=>{C.g.visible=C.sh.visible=false;CS=null;res()},1500)},done:0}});
const rollDice=v=>new Promise(res=>{const F=simDie(v),D=DIE;diePose(F[0]);D.m.visible=D.sh.visible=true;DS={t0:performance.now(),F,res:()=>{showRes(String(v));setTimeout(()=>{D.m.visible=D.sh.visible=false;DS=null;res()},1500)},done:0}});
/* alasan menang dari keadaan akhir (bukan teks karangan): Kartu Point habis, Arena kosong, Deck habis, atau menyerah */
function endWhy(r){if(G.why==='menyerah')return r==='p'?'Bot menyerah':'Kamu menyerah';if(r==='tie')return'Kedua pemain memenuhi syarat menang bersamaan';
 const w=G[r],l=G[opp(r)];return!w.prizes.length?`${who(r)} mengambil semua Kartu Point`:!inPlay(l).length?`${who(opp(r))} tidak punya Pokémon di Arena`:`Deck ${who(opp(r))} habis saat harus mengambil kartu`}
/* Deck Acak dapat disimpan dari layar hasil: tombolnya berganti menjadi isian nama. Sesudah tersimpan, Main lagi memakai deck bernama itu */
function simpanAcak(tb){const L=UI.last,f=document.createElement('form');f.className='smp';
 f.innerHTML=`<label class="fld"><span>Nama Deck<i aria-hidden="true"></i></span><input id="end-nm" placeholder="Contoh: ${esc(cname(CARDS[utamaDeck(L)]))}" maxlength="${NAMA_MAX}" autocomplete="off" enterkeyhint="done" aria-describedby="end-nm-e"><small id="end-nm-e" role="alert"></small></label><button class="b go">${ic('save')} Simpan</button>`;
 tb.replaceWith(f);const i=$('end-nm');i.oninput=()=>namaSalah('',i);i.oninput();i.focus({preventScroll:true});f.scrollIntoView({block:'nearest'});
 f.onsubmit=e=>{e.preventDefault();const name=namaDeck(i);if(!name)return;
  store.set([...store.get(),{id:'d'+Date.now(),name,list:{...L.list},art:cpArt(L.art)}]);L.nama=name;L.acak=0;
  const p=document.createElement('p');p.className='smpok';p.setAttribute('role','status');p.innerHTML=`${ic('check')} Tersimpan: ${esc(name)}`;f.replaceWith(p);$('end-b').querySelector('.b').focus({preventScroll:true})}}
function showEnd(r){layarNyala(false);const b=$('end-b'),t=r==='p'?'Kamu menang':r==='o'?(G.why==='menyerah'?'Kamu menyerah':'Bot menang'):'Seri';
 b.innerHTML=`<div class="endh ${r==='tie'?'':r}"><small>Hasil pertandingan</small><b>${t}</b></div>${endWhy(r)===t?'':`<p>${endWhy(r)}.</p>`}<ul class="endl"><li>Kartu Point tersisa: kamu ${G.p.prizes.length}, Bot ${G.o.prizes.length}</li><li>Giliran dimainkan: kamu ${G.p.tn}, Bot ${G.o.tn}</li></ul>`;
 const add=(l,cls,f)=>{const e=document.createElement('button');e.className='b '+cls;e.textContent=l;e.onclick=()=>{$('end').classList.remove('on');f()};b.append(e);return e},lagi=o=>{const{list,fmt,art,nama,acak}=UI.last;startBattle(list,fmt,{art,nama,acak,...o})};
 if(r==='tie')add('Sudden Death (1 Kartu Point)','atk',()=>lagi({prizes:1,bot:UI.last.bot}));
 add('Main lagi','go',()=>lagi());if(UI.last?.acak){const e=add('Simpan deck','ghost');e.onclick=()=>simpanAcak(e)}add('Ganti deck','ghost',()=>{toMenu();renderPre();showScr('pre')});add('Menu utama','ghost',()=>toMenu());$('end').classList.add('on');b.querySelector('.b').focus({preventScroll:true})}
/* --- Lempar koin dalam permainan ala TCG Pocket: layar meredup, teks aturan di atas, pil jumlah Kepala/Ekor + jumlah lemparan.
   Koin pertama dilempar dari bawah ke tengah lalu pindah ke slotnya; koin berikutnya dilempar langsung di slotnya (3 per baris); hasil ditahan sebentar lalu tutup (tanpa layar biru muda: permintaan user) --- */
const coinUrl=(()=>{const U={};return h=>U[h]||(U[h]=coinArt(h,256).toDataURL())})();
/* tempo sama dengan lemparan jalan duluan (tossCoin): mendarat ±2,4 dtk, hasil terakhir ditahan 1,5 dtk */
/* dadu (jalan duluan memakai dadu): genap = sisi depan, ganjil = sisi belakang (kebiasaan resmi turnamen). Dadu 3D & fisika penentuan jalan duluan, dilempar satu per satu, hasilnya berjajar di atas papan yang meredup */
const flpIsi=(sd,why,tx,n,dd)=>`<div class="ftx"><small>${dd?'Dadu':'Koin'} ${sd==='p'?'kamu':'Bot'} · ${why}</small>${cardTx(tx)}</div><div class="fpill"><span>${dd?'Genap':`<img src="${coinUrl(1)}" alt="Sisi depan">`}<b class="fh">0</b></span><span>${dd?'Ganjil':`<img src="${coinUrl(0)}" alt="Sisi belakang">`}<b class="ft">0</b></span><em>Lempar <b>${n}</b> kali${dd?'. Genap = sisi depan':''}</em></div>`,
 flpHitung=(o,c,v)=>{const b=o.querySelector('.'+c);if(!b)return;b.textContent=v;b.classList.remove('pu');void b.offsetWidth;b.classList.add('pu')};
async function diceFlips(sd,rs,why,tx){const g=G,o=$('flp'),n=rs.length,batal=()=>G!==g||!UI.lempar;UI.lempar=1;sync();o.innerHTML=flpIsi(sd,why,tx,n,1);o.className='on dadu '+sd;LAP.visible=true;
 const kol=n>9?5:3,br=Math.ceil(n/kol),k=Math.min(1,2.6/br,n>9?.72:1),px=Math.abs(px2(.5,LAPY,0)[0]-px2(-.5,LAPY,0)[0]),atas=Math.max(innerHeight*(br>1?.4:.5),o.querySelector('.fpill').getBoundingClientRect().bottom+px*.75*k+10);
 let z0=-5;while(z0<4&&px2(0,LAPY,z0)[1]<atas)z0+=.05;const slot=i=>{const b=i/kol|0,m=Math.min(kol,n-b*kol);return[(i%kol-(m-1)/2)*1.4*k,z0+b*1.35*k]};   // baris pertama tepat di bawah pil jumlah
 let hN=0,tN=0;await sleep(350);for(let i=0;i<n;i++){if(batal())return;const D=dadu(i),F=simDie(2*rnd(3)+(rs[i]?2:1),D),e=F[F.length-1],[x,z]=slot(i),off={x:x-e[0],z:z-e[2],k};diePose(F[0],D,off);D.m.visible=D.sh.visible=true;
  await new Promise(res=>DS={t0:performance.now(),F,D,o:off,res,done:0});DS=null;if(batal())return;rs[i]?flpHitung(o,'fh',++hN):flpHitung(o,'ft',++tN);getar(8);await sleep(i<n-1?350:1500)}
 if(batal())return;UI.lempar=0;daduTutup();o.className='';o.innerHTML='';sync()}
async function pocketFlips(sd,rs,why,tx){if(G.dadu){closeAm();await sleep(350);return diceFlips(sd,rs,why,tx)}closeAm();await sleep(350);const o=$('flp'),n=rs.length,W=innerWidth,H=innerHeight,D=Math.round(Math.min(W*.27,H*.2,190)),gp=Math.round(D*.18),A=(e,kf,ms,ez)=>e.animate(kf,{duration:ms,easing:ez||'ease-out',fill:'forwards'}).finished;
 o.innerHTML=flpIsi(sd,why,tx,n);
 o.className='on '+sd;let hN=0,tN=0;const y0a=Math.max(H*.42,o.querySelector('.fpill').getBoundingClientRect().bottom+D*.5+14);   // layar pendek: baris pertama tidak menutupi pil jumlah
 const slot=i=>n===1?[W/2,Math.max(H*.5,y0a)]:[W/2+(i%3-1)*(D+gp),y0a+((i/3)|0)*(D+gp)],pos=(x,y,k=1)=>`translate(${x-D/2}px,${y-D/2}px) scale(${k})`;
 for(let i=0;i<n;i++){const h=rs[i],el=document.createElement('div'),[x1,y1]=i?slot(i):[W/2,Math.max(H*.5,y0a)],[x0,y0]=i?[x1,y1+D*.7]:[W/2,H*.86],end=(4+i%2)*360+(h?0:180);
  el.className='fc';el.style.cssText=`width:${D}px;height:${D}px;--t:${Math.max(5,Math.round(D*.07))}px;transform:${pos(x0,y0,.75)}`;
  el.innerHTML=`<div class="fcn"><i class="fa" style="background-image:url(${coinUrl(1)})"></i>${'<i class="ed"></i>'.repeat(5)}<i class="fb" style="background-image:url(${coinUrl(0)})"></i></div><s class="fsh"></s>`;o.append(el);if(!i)await sleep(600);   // koin diam dulu di bawah, baru dilempar
  A(el,[{transform:pos(x0,y0,.75)},{transform:pos((x0+x1)/2,Math.min(y0,y1)-D*1.1,1.3),offset:.48},{transform:pos(x1,y1,1)}],2160,'cubic-bezier(.3,.6,.4,1)');   // naik lalu jatuh (makin dekat = makin besar)
  await A(el.firstChild,[{transform:'rotateX(0deg)'},{transform:`rotateX(${end+14}deg)`,offset:.86},{transform:`rotateX(${end-7}deg)`,offset:.94},{transform:`rotateX(${end}deg)`}],2400,'cubic-bezier(.2,.7,.3,1)');   // berputar, mendarat sedikit memantul
  if(!i&&n>1){await sleep(600);const[x2,y2]=slot(0);await A(el,[{transform:pos(x1,y1)},{transform:pos(x2,y2)}],450,'ease-in-out')}
  h?flpHitung(o,'fh',++hN):flpHitung(o,'ft',++tN);await sleep(200)}
 await sleep(1300);o.className='';o.innerHTML=''}
/* --- Menu Pokémon ala PTCGL (pengganti zoom lama): kartu besar + tumpukan (Stage 2/1 → Basic, Energi, Tool; ketuk untuk melihat) + panel Ability,
   serangan (biaya, nama, damage), kelemahan/resistansi, mundur. Tombol aksi hanya untuk Pokémon-mu di giliranmu; selain itu panel info.
   Desktop: di tengah layar; HP: di atas posisi Pokémon (dijepit di layar) --- */
const costIcons=c=>[...c].map(t=>`<img class="ci" src="${ICONS.type[t]||ICONS.type.C}" alt="${(TYPES[t]||['Normal'])[0]}">`).join('');
/* menu serangan memakai sudut TCG Live (AttackOverlay: kamera tegak lurus setinggi 70, kartu di 56): rotateY 19,35° lalu rotateX 23,4°, jarak pandang 2,121 tinggi kartu, titik lenyap di kanan atas kartu; sama dengan .tilt di css.
   AMQ: titik kartu (x kanan, y bawah, z ke depan; 0 = tengah kartu, satuan tinggi kartu) -> letaknya di layar dari tengah kartu */
const AMQ=(x,y,z=0)=>{const p=[.9435*x+.1316*y+.3041*z,.9178*y-.3971*z,-.3313*x+.3747*y+.8659*z],k=2.121/(2.121-p[2]);return[.142+(p[0]-.142)*k,-.345+(p[1]+.345)*k]};
/* kartunya sendiri yang terbang dari kotaknya sampai jadi menu serangan, ala TCG Live (AttackOverlay; user 2027-01-01): terangkat ,1 dtk, lalu melengkung ±,24 dtk; pelatnya menumpang di kartu dan membuka ke atas sambil terbang. Ditutup: pulang ,15 dtk.
   AMJ = jalur menurut kotak asal: [laju di 4 titik Bezier, tarikan awal & akhir ke arah pemain (kartu = 8,8 satuan), pangkat pembesaran]. UI.amf = Pokémon yang kotaknya sedang kosong, UI.amt = ketukan diabaikan sampai kartunya tiba */
const AMJ={act:[[8,8,8,10],10,0,1],ben:[[4,10,10,10],5,5,3]},AMS='cubic-bezier(.333,0,.667,1)',bz=([a,b,c,d],p)=>(1-p)**3*a+3*(1-p)**2*p*b+3*(1-p)*p*p*c+p**3*d,
 amPose=(x,y,k,rx,ry,rz)=>`translate(${x}px,${y}px) scale3d(${k},${k},${k}) rotateY(${ry}deg) rotateX(${rx}deg) rotateZ(${rz}deg)`,
 amKotak=(w,id)=>{const g=M.get(id),a=w.querySelector('.am3'),r=w.getBoundingClientRect(),P=g.position,s=g.scale.x/2,[x,y]=px2(P.x,P.y,P.z);   // letak kartu di arena, dihitung dari tempat kartu di menu
  return[x-r.left-a.offsetLeft-a.offsetWidth/2,y-r.top-a.offsetTop-a.offsetHeight/2,(px2(P.x+s,P.y,P.z)[0]-px2(P.x-s,P.y,P.z)[0])/a.offsetWidth,90-ELEV*180/Math.PI,0,-g.rotation.z*180/Math.PI]},
 amPudar=(w,ms,masuk)=>{const f=[{opacity:0},{opacity:1}],o={duration:ms,easing:AMS,fill:'backwards'};if(!masuk){f.reverse();o.fill='both'}for(const e of w.querySelectorAll('.ampw,.amx,.amefs'))e.animate(f,o);
  $('am').animate(f,{...o,duration:masuk?500:ms,easing:masuk?'cubic-bezier(.333,.913,.667,1)':AMS,pseudoElement:'::before'})},
 amBuka=(w,ms,ez,masuk)=>{const e=w.querySelector('.ampw'),u=w.querySelector('.am3').offsetHeight/8.8,h=e.offsetHeight,f=[{clipPath:`inset(${h-.3*u}px -90px -90px)`},{clipPath:'inset(-20px -90px -90px)'}];e.animate(masuk?f:f.reverse(),{duration:ms*Math.min(1,(h/u-.3)/3.7),easing:ez,fill:masuk?'none':'both'})};
function amTerbang(w,mon){UI.amf=mon.id;const g=M.get(mon.id);if(RMO||!g)return sync();
 const a=w.querySelector('.am3'),[x0,y0,k0,r0,,z0]=amKotak(w,mon.id),H=a.offsetHeight,[v,t1,t2,pk]=AMJ[LI.get(mon.id)?.zone]||AMJ.ben,u=k0*H/8.8,y1=y0-2*u*Math.cos(ELEV),k1=k0*1.03,r1=r0-20,m=w.classList.contains('tilt')?1:0,K=[];
 for(let i=0;i<6;i++){const e=(i/6)**3;K.push([i*100/6,amPose(x0,y0+(y1-y0)*e,k0+(k1-k0)*e,r0-20*e,0,z0)])}
 let p=0,t=100;for(let i=0;p<1;i++){if(!(i%4))K.push([t,amPose(bz([x0,x0,0,0],p),bz([y1,y1+t1*u,t2*H/11,0],p),k1+(1-k1)*p**pk,r1+(23.4*m-r1)*p,19.35*m*p,z0*(1-p))]);p+=.5*bz(v,p)/240;t+=1000/240}   // t2: satuan di dekat kamera (kartu menu 1,25x kartu meja)
 K.push([t,amPose(0,0,1,23.4*m,19.35*m,0)]);a.animate(K.map(([o,transform])=>({offset:o/t,transform})),t);UI.amt=performance.now()+t;
 amBuka(w,300,'cubic-bezier(.333,0,.667,.333)',1);amPudar(w,250,1);sync()}
const amSelesai=()=>{if(!UI.amf)return;UI.amf=null;for(const a of $('am').getAnimations({subtree:true}))a.cancel();$('am').classList.remove('pulang');sync()};   // kartunya kembali tampak di arena
function amPulang(){const el=$('am'),w=el.firstChild,a=w.querySelector('.am3');el.classList.add('pulang');amBuka(w,150,'cubic-bezier(.333,.667,.667,1)');amPudar(w,150);
 a.animate([{transform:getComputedStyle(a).transform},{transform:amPose(...amKotak(w,UI.amf))}],{duration:150,easing:'cubic-bezier(.333,1,.667,1)',fill:'both'}).onfinish=()=>{if(w.isConnected&&el.classList.contains('pulang'))amSelesai()}}   // menu lain sudah dibuka: abaikan
/* crossorigin di gambar kartunya: sama dengan pemuat tekstur three.js, jadi gambar yang sudah ada di memori langsung tampil di bingkai pertama (tanpa itu dimuat ulang dan kartunya sempat kosong) */
function monMenu(mon,sd,q){amSelesai();const c=mon.card,el=$('am'),me=sd==='p',my=me&&canAct(),isAct=G[sd].active===mon,setup=me&&G.phase==='setup'&&UI.placing&&(!UI.placeOnly||!isAct&&UI.placeOnly.has(c.id)),
  dm=a=>a.dmg?a.dmg+(a.plus?'+':a.times?'×':''):'',T=TYB[c.type]||TYB.C,sc=spChip(mon),
  ab=c.ab&&!c.ab.passive&&!c.ab.setup,abw=my&&ab?abWhy('p',mon):null,rw=my&&isAct?whyRetreat('p'):null,rc=rcost(mon),
  act=q||(my&&isAct&&atkList(mon).some((a,k)=>!whyAttack('p',k)))||(abw!==null&&!abw),   // ada Ability/serangan yang menyala: menu miring; selain itu tampilan lihat kartu (ala PTCG Live)
  dmk=a=>{const n=my&&isAct?kiraDmg('p',a):null;return n===null||String(n)===dm(a)?`<i>${dm(a)}</i>`:`<i class="kira" aria-label="${dm(a)?dm(a)+', jadi ':''}${n} kerusakan">${dm(a)?`<s>${dm(a)}</s>${ic('chevR')}`:''}${n}</i>`},   // angka yang akan diterima Pokémon Bertarung lawan, hanya bila pasti dan berbeda dari yang tercetak
  efs=q?[]:efekMon(mon),efr=L=>L.map(e=>`<div class="amef">${efSvg(e.ic)}<b>${e.t}</b>${e.k?`<small>${e.k}</small>`:''}</div>`).join(''),   // efek yang sedang berlaku: ikon yang sama dengan di kartunya
  row=(a,k)=>{const w=my&&isAct?whyAttack('p',k):null,h=`<span class="amt"><span class="cost">${costIcons(a.cost)}</span><b>${a.n}</b>${dmk(a)}</span>${a.src?`<p>Dari ${esc(a.src)}</p>`:''}${a.tx?`<p>${cardTx(a.tx)}</p>`:''}`;   // a.src: serangan Pokémon Cadangan (Mew ex)
   return w===null?`<div class="amr info">${h}</div>`:`<button class="amr${w?' off':''}" data-a="${k}"${w?' disabled':''}>${h}${w?`<small>${w}</small>`:''}</button>`},
  info=(tag,cls,n,tx)=>`<div class="amr info amtl"><span class="amt"><em class="${cls}">${tag}</em><b>${n}</b>${tx?`<button class="amtg" aria-expanded="false" aria-label="Efek ${esc(n)}">${ic('plus')}${ic('minus')}</button>`:''}</span>${tx?`<p>${cardTx(tx)}</p>`:''}</div>`,   // amtl: pelat Tool/Energi Spesial, teks efek bisa diringkas (.cmp) bila ruang kurang
  sp=[...mon.en.filter(e=>e.k==='senergy').reduce((g,e)=>{const k=cname(e),o=g.get(k);o?o.n++:g.set(k,{e,n:1});return g},new Map()).values()],
  orb=e=>`<img class="orb" src="assets/icons/bola-${orbKey(e)}.webp" alt="${cname(e)}">`;
 const mundurBtn=biaya=>`<button class="amret" data-a="ret"${rw?` aria-disabled="true" data-tip="${esc(rw)}"`:''}>Mundur${biaya}</button>`;   // belum bisa mundur: tombol abu-abu, alasannya di tooltip (user); tanpa disabled supaya tetap bisa di-hover/ketuk
 let w,p=null,lay=null;
 if(act){
 el.innerHTML=`<div class="amw"${q?` role="dialog" aria-modal="true" aria-label="Pakai Ability ${esc(c.ab.n)}?"`:''}><div class="am3"><div class="amc"><img class="sk" decoding="sync" crossorigin="anonymous" src="${imgOf(c)}" alt="${cname(c)}"></div>
 <canvas class="amhpc" width="${HPW}" height="${HPH}" role="img" aria-label="HP ${Math.max(0,hp(mon))} dari ${maxHp(mon)}"></canvas>${sc.length?`<div class="amchips">${sc.map(q=>`<span class="chip">${q}</span>`).join('')}</div>`:''}
 <div class="ampw">${q?`<button class="b ghost amlook" data-look>${ic('eye')} Lihat arena</button>`:''}<div class="amp" style="--b1:${T[0]};--b2:${T[1]};--tt:${T[2]};--hk:${T[2]==='#fff'?18:0}%">
 ${c.ab?(abw===null?`<div class="amr ab info${q?' q':''}"><span class="amt"><em>Ability</em><b>${c.ab.n}</b></span><p>${cardTx(c.ab.tx)}</p></div>`:`<button class="amr ab${abw?' off':''}" data-a="ab"${abw?' disabled':''}><span class="amt"><em>Ability</em><b>${c.ab.n}</b></span><p>${cardTx(c.ab.tx)}</p>${abw?`<small>${abw}</small>`:''}</button>`):''}
 ${q?'':toolsOf(mon).map(t=>info('Tool','tg-tool',cname(t),t.tx)).join('')}${q?'':sp.map(({e,n})=>info('Energi','tg-en',cname(e)+(n>1?' ×'+n:''),e.tx)).join('')}
 ${q?'':(isAct?atkList(mon):c.atk).map(row).join('')}
 ${setup?`<button class="b ghost" data-a="back">${ic('undo')} Kembalikan ke tangan</button>`:''}${my&&c.fossil?`<button class="b ghost" data-a="fout"${whyFossilOut('p',mon)?' disabled':''}>${ic('x')} Buang fosil ke Trash</button>`:''}
 <div class="amcue" aria-hidden="true">${ic('chevR')}</div>${q?`<div class="amf amq"><button class="b go" data-q="1">Pakai</button><button class="b ghost" data-q="">Lewati</button></div>`:`<div class="amf"><span>Kelemahan <u>${c.weak?costIcons(c.weak)+'×2':'–'}</u></span><span>Resistansi <u>${c.res?costIcons(c.res)+'−30':'–'}</u></span>${rw===null?`<span class="amri">Mundur ${rc?costIcons('C'.repeat(rc)):'gratis'}</span>`:mundurBtn(rc?`<u>${costIcons('C'.repeat(rc))}</u>`:'')}</div>`}</div></div>
 ${mon.en.length?`<div class="amen">${mon.en.map(orb).join('')}</div>`:''}</div>${efs.length?`<div class="amefs">${efs.map(e=>`<button data-tip="${esc(efTeks([e]))}" aria-label="${esc(efTeks([e]))}">${efSvg(e.ic)}</button>`).join('')}</div>`:''}${q?'':`<button class="amx" aria-label="Tutup">${ic('x')}</button>`}</div>`;   // amefs: efek yang berlaku, ikon besar di samping kartu ala Pocket, artinya di tooltip; kartu selalu Pokémon itu sendiri; Energi = bola 3D, Tool & Energi Spesial = pelat info (tidak bisa diklik)
 el.classList.remove('ins');el.classList.add('on');UI.am=q?2:1;if(my&&isAct&&!q)lmhMenu();UI.abq=q||null;document.body.classList.toggle('amq',!!q);hideHv();if(q)hud();   // amq: LOG/MENU tetap bisa dipakai di atas menu
 w=el.firstChild;p=w.querySelector('.amp');const cs=getComputedStyle(document.documentElement),mid=parseFloat(cs.getPropertyValue('--mid'))||innerHeight/2,bot=innerHeight-8-(parseFloat(cs.paddingBottom)||0),eb=mon.en.length?12:0,
  mr=innerWidth-16-58,tp=Math.max(70+(parseFloat(cs.paddingTop)||0),LAYMODE?(o=>pxDiam(o[0],o[1]+.7*o[2],.05)[1]+10)(Z.ben(0,-1)):0),ch=Math.max(150,LAYMODE?Math.min(innerHeight*.66,600,(bot-tp-eb)/1.05):Math.min((bot-mid-4-eb)/1.05,(mr-8)/.89)),cw=ch*5/7,pw=Math.max(cw,Math.min(250,mr*.86)),kn=AMQ((pw-cw/2)/ch,.4625,.182)[0]*ch;   // separuh bawah (sisi kita): papan lawan tetap terlihat; mr = batas kanan sebelum tombol tutup. Kartu miring tampak setinggi 1,05 ch; kn = tepi kanan pelat dari tengah kartu
 w.style.setProperty('--amch',ch+'px');p.style.width=pw+'px';w.style.gap=Math.max(10,kn-cw/2+8)+'px';w.classList.toggle('tilt',!!q||!!w.querySelector('button.amr:not(:disabled)'));   // miring 3D hanya bila ada Ability/serangan yang menyala
 {const cv=w.querySelector('.amhpc'),k=cw*.35/374,chp=w.querySelector('.amchips');cv.style.width=HPW*k+'px';cv.style.left=cw*.97-416*k+'px';cv.style.top=ch*.025-(102+HPT)*k+'px';if(chp)chp.style.top=ch*.025+125*k+4+'px';drawHp({cx:cv.getContext('2d'),hp:Math.max(0,hp(mon)),mx:maxHp(mon),img:c.img,ty:c.type,a:null,tex:{}})}   // panel HP sama dengan di papan, tapi hanya menutupi area HP & tipe (pelat ±35% lebar kartu, user): nama & gambar Pokémon tetap terlihat
 {const en=w.querySelector('.amen'),mx=Math.max(2,Math.floor((cw-12)/28));if(en&&mon.en.length>mx)en.innerHTML=mon.en.slice(0,mx-1).map(orb).join('')+`<b class="orbn">+${mon.en.length-mx+1}</b>`}   // bola Energi tidak melewati lebar kartu (tombol tutup tetap bisa diketuk)
 const mh=ch*.44;p.style.maxHeight=mh+'px';
 if(p.scrollHeight>p.clientHeight+1)for(const s of['rapat',.92,'cmp','tinggi']){if(s==='tinggi')p.style.maxHeight=ch*.525/.92+'px';else if(s==='cmp'||s==='rapat')p.classList.add(s);else{p.style.zoom=s;p.style.width=pw/s+'px';p.style.maxHeight=mh/s+'px'}if(p.scrollHeight<=p.clientHeight+1)break}
 {p.style.setProperty('--fh',(p.querySelector('.amf')?.offsetHeight||0)+'px');const up=()=>p.classList.toggle('more',p.scrollTop+p.clientHeight<p.scrollHeight-2);up();p.onscroll=up}   // penanda masih ada isi di bawah (pudar + panah) di atas pelat dasar
 // pelat hanya di area serangan kartu (gambar Pokémon tidak tertutup, user); ruang kurang: biaya sebaris dengan nama (.rapat), huruf 92%, efek Tool/Energi diringkas, lalu pelat setinggi aslinya di TCG Live (sedikit menutup gambar), sisanya digulir
 {p.scrollTop=9;const sisa=p.scrollTop;p.scrollTop=0;if(sisa<4){p.style.maxHeight=parseFloat(p.style.maxHeight)+sisa+'px';p.classList.add('pas')}   // sisa pembulatan: jangan sampai pelat bergulir 1-3 px
  const b0=Z.ben(0,1),bl=pxDiam(b0[0]-b0[2]/2,b0[1],.05)[0];/* pxDiam: posisi untuk kamera diam, walau kamera masih kembali dari sisi Bot */w.style.left=(LAYMODE?Math.min(270,Math.max(110,innerWidth*.15)):Math.max(8+ch*.03,Math.min(innerWidth-8-w.offsetWidth,bl)))+'px';w.style.top=(LAYMODE?tp-ch*.04:Math.max(8,bot-eb-ch*1.094))+'px'}   // HP: tepi kiri kartu = tepi kiri papan (condong kiri, user); desktop: kiri & ukuran seperti pratinjau hover #hv, atas di bawah Cadangan lawan (arena lawan tidak tertutup)
 amTerbang(w,mon);
 }else{const H=Math.max(0,hp(mon)),M=maxHp(mon),pc=Math.max(0,Math.min(100,H/M*100)),TL=toolsOf(mon),K=[c,...[...mon.under].reverse(),...TL,...mon.en],   // K: tumpukan kartu Pokémon ini, dari yang teratas
  ar=my&&isAct&&atkList(mon).length?whyAttack('p',0):'',cost=rc?costIcons('C'.repeat(rc)):'Gratis',   // ar: alasan Pokémon Arena sendiri belum bisa menyerang
  baik=efs.filter(e=>/naik|lindung/.test(e.ic)),buruk=efs.filter(e=>!baik.includes(e)),kd=conds(mon),
  gen=[...mon.en.reduce((g,e)=>g.set(orbKey(e),[e,(g.get(orbKey(e))||[0,0])[1]+1]),new Map()).values()],
  hal=(p,isi)=>`<section class="insp" data-p="${p}">${isi}</section>`,jdl=t=>`<h3 class="insc">${t}</h3>`,panah=(p,t,isi,n)=>`<button class="inst ${p}" data-pg="${p}" aria-label="${t}" data-tip="${t} (${isi}): ${n?n+' aktif':'tidak ada'}"${n?'':' aria-disabled="true"'}><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4.6L21 19H3z"/><path class="sisi" d="M12 4.6V14L21 19z"/><path class="sisi b" d="M3 19l9-5 9 5z"/></svg></button>`;
 el.innerHTML=`<div class="amw ins" role="dialog" aria-label="${cname(c)}"><div class="amc${K.length>1?' tmp':''}"><div class="pile">${K.map(k=>`<img class="sk" src="${imgOf(k)}" alt="${cname(k)}" draggable="false">`).join('')}</div>${K.length>1?`<button class="pnv" data-nv="-1" aria-label="Kartu sebelumnya">${ic('chevL')}</button><button class="pnv" data-nv="1" aria-label="Kartu berikutnya">${ic('chevR')}</button>`:''}</div><div class="insq">
 ${ar||setup||my&&c.fossil?`<div class="insa">${ar?`<small class="amri">Belum bisa menyerang: ${ar}</small>`:''}${setup?`<button class="b ghost" data-a="back">${ic('undo')} Kembalikan ke tangan</button>`:''}${my&&c.fossil?`<button class="b ghost" data-a="fout"${whyFossilOut('p',mon)?' disabled':''}>${ic('x')} Buang fosil ke Trash</button>`:''}</div>`:''}
 <div class="ains" data-pg="info" style="--b1:${T[0]};--b2:${T[1]};--tt:${T[2]}"><div class="insv">
 ${hal('info',`<div class="insc insh"><b>${cname(c)}</b><span>${H}/<b>${M}</b>${costIcons(c.type||'C')}</span><div class="hpb"><i style="width:${pc}%;background:${pc>50?'#22e322':pc>25?'#ffff40':'#ff2626'}"></i></div></div>
 <div class="insc insr instl${TL.length?'':' nol'}"><span>Tool</span>${TL.length?`<em>×<b>${TL.length}</b></em><b>${TL.map(t=>`<button class="insg" data-ks="${K.indexOf(t)}" aria-label="${cname(t)}" style="background-image:url(${imgOf(t)})"></button>`).join('')}</b>`:'<b>–</b>'}</div>
 <div class="insc insr${gen.length?'':' nol'}"><span>Energi</span>${gen.length?`<em>×<b>${mon.en.length}</b></em><b class="insen">${gen.map(([e,n])=>`<i>${orb(e)}${n>1?`<u>${n}</u>`:''}</i>`).join('')}</b>`:'<b>–</b>'}</div>
 <div class="insc insr">${rw!==null?mundurBtn(''):'<span>Mundur</span>'}<b>${cost}</b></div>
 <div class="insw"><div class="insc insr${c.weak?'':' nol'}"><span>Kelemahan</span><b>${c.weak?costIcons(c.weak)+' ×2':'–'}</b></div><div class="insc insr${c.res?'':' nol'}"><span>Resistansi</span><b>${c.res?costIcons(c.res)+' −30':'–'}</b></div></div>`)}
 ${hal('tumpuk',`${jdl('Kartu Terpasang')}<div class="insk">${K.map((k,i)=>`<button data-ks="${i}" aria-pressed="${!i}" aria-label="${cname(k)}"><img src="${imgOf(k)}" alt="" draggable="false"></button>`).join('')}</div>`)}
 ${hal('naik',jdl('Efek Baik')+efr(baik))}${hal('turun',jdl('Efek Buruk')+kd.map(k=>`<div class="amef">${kdSvg(k)}<b>${CONDN[k]}</b></div>`).join('')+efr(buruk))}</div>
 <div class="insb">${panah('naik','Efek baik','misalnya kerusakan naik atau terlindung',baik.length)}${panah('turun','Efek buruk','misalnya Kondisi Khusus atau kerusakan turun',buruk.length+kd.length)}<button class="amx" aria-label="Tutup">${ic('x')}</button><button class="inst" data-pg="tumpuk" aria-label="Kartu terpasang">${ic('layers')}${K.length>1?`<u>${K.length}</u>`:''}</button><button class="inst" data-pg="info" aria-label="Info"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" d="M12 2.6a9.4 9.4 0 1 1-4.6 17.6L3 21.4l1.2-4.3A9.4 9.4 0 0 1 12 2.6z"/><path fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" d="M12 11.4v5M12 7.4v.1"/></svg></button></div></div></div></div>`;   // lihat kartu, tata letak dari berkas TCG Live (StackedCardOverlay, kanvas selebar 1440 satuan = 1440 × --u): kartu utuh, pelat info, dan tombol bawah: efek baik/buruk, tutup, kartu terpasang, info
 el.classList.add('on','ins');UI.am=1;hideHv();
 w=el.firstChild;const sh=w.querySelector('.ains'),pl=w.querySelector('.pile'),im=[...pl.children],n=im.length;
 lay=()=>{const cs=getComputedStyle(document.documentElement),pt=parseFloat(cs.paddingTop)||0,pb=Math.max(parseFloat(cs.paddingBottom)||0,22),W=LAYMODE?Math.min(440,innerWidth*.46):Math.min(innerWidth,560),u=W/1440,at=w.querySelector('.insa');
  w.style.setProperty('--u',u+'px');
  if(LAYMODE){w.style.setProperty('--amch',Math.min(innerHeight-60,620,(innerWidth-36-W-(n>1&&matchMedia('(hover:hover)').matches?120:0))/(5/7+(n>1?.0643:0)))+'px');/* jendela sempit: sisa lebar sesudah panel, sela, dan tempat tombol ‹ › (60 px per sisi) */w.style.left=Math.max(8,(innerWidth-w.offsetWidth)/2)+'px';w.style.top=Math.max(8+pt,(innerHeight-w.offsetHeight)/2)+'px'}
  else{w.style.paddingTop=pt+'px';w.style.setProperty('--pb',pb+'px');w.style.setProperty('--amch',Math.max(150,Math.min((innerWidth-(sh.dataset.pg?200*u:24))*1.4,(innerWidth-24)*1.4/(n>1?1.09:1),innerHeight-pt-pb-(sh.dataset.pg?943:170)*u-(at?at.offsetHeight:0)-28))+'px')}};   // HP: panel penuh di dasar layar; diciutkan = kartu membesar. pb minimal 22 px: browser yang melaporkan area aman 0 (tab Safari, pratinjau iPhone) tetap tidak menabrakkan tombol ke garis bawah iPhone
 /* tumpukan ala TCG Live (CyclicStackMover): kartu makin ke belakang ,957 kali lebih kecil, kartu teratas keluar 67% lebar kartu sambil miring 5° lalu masuk ke belakang, 0,2 + 0,2 dtk. Arah kiri/kanan dan tepi kartu yang mengintip di kanan = pilihan kita */
 let ik=0,tk=0;const susun=()=>im.forEach((e,j)=>{const d=(j-ik+n)%n,q=Math.min(d,3),s=.957**q;e.classList.toggle('atas',!d);e.setAttribute('aria-hidden',!!d);e.style.cssText=`z-index:${n-d};opacity:${d<4?1:0};transform:${d?`translateX(${50+3*q-50*s}%) scale(${s})`:'none'};filter:brightness(${1-.14*q})`}),
  lihat=(i,ar=Math.sign(i-ik))=>{clearTimeout(tk);const e=im[ar>0?ik:i];ik=i;susun();if(ar&&!RMO){e.style.cssText=`z-index:${ar>0?n+1:0};transform:translateX(-67%) rotate(-5deg)`;tk=setTimeout(susun,200)}w.querySelectorAll('.insk button').forEach((b,j)=>{b.setAttribute('aria-pressed',j===i);if(j===i)b.scrollIntoView({block:'nearest',inline:'center'})})},
  pg=p=>{sh.dataset.pg=p;w.querySelectorAll('.inst').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pg===p));if(p&&p!=='tumpuk')lihat(0);lay()};pg('info');w.pg=pg;w.lihat=lihat;w.nav=ar=>{const i=(ik+ar+n)%n;if(sh.dataset.pg)pg('tumpuk');lihat(i,ar)};
 {let x0=null,y0=0;if(n>1){pl.onpointerdown=e=>{x0=e.clientX;pl.setPointerCapture(e.pointerId)};pl.onpointermove=e=>{if(x0===null)return;const d=(e.clientX-x0)/pl.offsetWidth,x=d<0?Math.max(d,-.67):d*.3;im[ik].style.transition='none';im[ik].style.transform=`translateX(${x*100}%) rotate(${x*7.5}deg)`};   // kartu mengikuti jari; ke kiri = berikutnya, ke kanan = sebelumnya
   pl.onpointerup=pl.onpointercancel=e=>{if(x0===null)return;const d=e.clientX-x0;x0=null;im[ik].style.transition='';if(e.type==='pointerup'&&Math.abs(d)>30)w.nav(d<0?1:-1);else susun()}}
  if(!LAYMODE){sh.ontouchstart=e=>{y0=e.target.closest('.insk,.amef')?null:e.touches[0].clientY};sh.ontouchend=e=>{if(y0===null)return;const dy=e.changedTouches[0].clientY-y0;if(Math.abs(dy)>36)pg(dy>0?'':'info')}}}}   // HP: geser panel ke bawah = ciutkan, ke atas = buka lagi
 if(q)w.querySelector('[data-q]').focus({preventScroll:true});
 el.onclick=e=>{if(performance.now()<UI.amt)return;if(p&&e.target.closest('.amp')){const r=p.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom)return}   // Chrome: baris ber-clip-path tetap 'terkena' di luar pelat setelah digulir; abaikan agar serangan tersembunyi tidak terpicu
  if(q){if(e.target.closest('[data-look]'))return amLook(1);const b=e.target.closest('[data-q]');if(b)closeAm(!!b.dataset.q);return}   // tanpa ✕, ketuk di luar tidak menutup
  if(e.target.closest('.amx'))return closeAm(false,1);{const v=e.target.closest('[data-nv]');if(v)return w.nav(+v.dataset.nv)}{const k=e.target.closest('[data-ks]'),g=e.target.closest('.inst');if(k){w.pg('tumpuk');return w.lihat(+k.dataset.ks)}if(g){if(g.dataset.tip)gTip(g,g.dataset.tip,1);return g.getAttribute('aria-disabled')?0:w.pg(g.getAttribute('aria-pressed')==='true'?'':g.dataset.pg)}}const tl=e.target.closest('.amtl');if(tl&&p&&p.classList.contains('cmp')){const on=tl.classList.toggle('buka');tl.querySelector('.amtg').setAttribute('aria-expanded',on);if(on)for(const q of[tl,tl.querySelector('p')])q.scrollIntoView({block:'nearest'});return}
  const b=e.target.closest('[data-a]'),ef=e.target.closest('.amefs button');if(ef)return gTip(ef,ef.dataset.tip,1);if(!b){if(!e.target.closest('.amp,.amc,.amhp,.amchips,.amen,.ains,.insa'))closeAm(false,1);return}if(b.disabled)return;if(b.dataset.tip)return gTip(b,b.dataset.tip,1);const a=b.dataset.a;closeAm();
  if(a==='back')setupRemove('p',mon);else if(a==='fout')run(()=>actFossilOut('p',mon));else if(a==='ab')run(()=>actAbility('p',mon));else if(a==='ret')run(()=>actRetreat('p'));else run(()=>actAttack('p',+a))}}
addEventListener('keydown',e=>{const s={ArrowLeft:-1,ArrowRight:1}[e.key],w=$('am').firstChild;if(s&&w&&w.nav&&$('am').classList.contains('ins')&&!document.querySelector('.ov.on')&&w.querySelector('.pnv')&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();w.nav(s)}});   // info kartu: panah keyboard = kartu sebelumnya/berikutnya di tumpukan
const closeAm=(v=false,pulang)=>{const ada=UI.am;gHide();if(UI.am===1)$('lmh').className='';$('am').classList.remove('on','ins','look');UI.am=0;if(UI.amLook)amLook(0);document.body.classList.remove('amq');if(pulang&&UI.amf&&!RMO&&M.get(UI.amf))amPulang();else amSelesai();const q=UI.abq;UI.abq=null;if(q)q(v);if(ada)hud()};   // hud: canAct ikut melihat UI.am, tanpa ini tombol Akhiri tetap mati bila papan sempat disinkronkan selagi menu terbuka. pulang: ditutup tanpa aksi, kartunya terbang kembali; dengan aksi: langsung ada di kotaknya. Jalur tutup lain (closeAll) = Lewati, agar mesin tidak menunggu selamanya
/* Lihat arena saat konfirmasi Ability (pola panel Trainer): menu disembunyikan, papan & tangan terlihat, ketuk Pokémon = zoom; Kembali ke kartu / Escape = menu lagi */
const amLook=on=>{const pb=$('pback');UI.amLook=on?1:0;sync();$('am').classList.toggle('look',!!on);pb.style.display=on?'block':'none';
 if(on){const r=$('am').querySelector('[data-look]').getBoundingClientRect();if(LAYMODE){pb.style.right='auto';pb.style.left=Math.max(8,Math.min(innerWidth-8-pb.offsetWidth,r.right-pb.offsetWidth))+'px';pb.style.top=Math.max(8,Math.min(innerHeight-8-pb.offsetHeight,r.top+r.height/2-pb.offsetHeight/2))+'px'}pb.focus({preventScroll:true})}   // desktop: Kembali ke kartu di tempat Lihat arena; HP: di bawah kipas Bot (CSS)
 else{pb.style.left=pb.style.top=pb.style.right='';hideHv();$('tip').style.display='none';UI.hp=null;$('am').querySelector('[data-look]').focus({preventScroll:true})}};
/* --- Drag & drop + tap + pratinjau --- */
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2(),PL=new THREE.Plane(new THREE.Vector3(0,1,0),-.9),PT=new THREE.Vector3();
const aim=e=>{ndc.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);ray.setFromCamera(ndc,cam)};
function hitId(e){aim(e);const h=ray.intersectObjects([...PX.values()].filter(o=>{const it=LI.get(o.userData.id);return!it||it.zone!=='att'}),false)[0];if(h){const id=h.object.userData.id,it=LI.get(id);return it&&it.top||id}/* tumpukan kartu kembar: selalu lembar teratas */   // Energi/Tool yang menempel tidak bisa diklik/di-hover: hanya Pokémon
 const gp=G&&G.p&&ray.ray.intersectPlane(PL0,PT),sl=gp&&slotAt(gp.x,gp.z),it=sl&&LI.get(sl.mon?sl.mon.id:sl.id);return it&&!it.hide?it.id:null}   // tepi kartu (masih di dalam slot) = kartu Pokémon/Stadium itu: pratinjau + klik detail, bukan tooltip/notif slot
const hitCoin=e=>{if(!UI.stage||UI.stage.end)return -1;aim(e);const h=ray.intersectObjects(DCS.filter(m=>m.visible&&!m.userData.fl&&!m.userData.st),false)[0];return h?DCS.indexOf(h.object):-1};   // koin yang sedang terbang/menempel tak bisa diambil
const ownMons=()=>[...LI.values()].filter(it=>it.sd==='p'&&(it.zone==='act'||it.zone==='ben'));
/* sasaran kartu yang diseret: yang tertutup kartunya dulu, lalu yang disentuh jari (d.jz). Di HP kartu melayang di atas jari, jadi tanpa jari kotak kecil (Cadangan 8) menolak jari yang tepat di tengahnya */
const overMon=(d,list)=>{for(const z of[d.z,d.jz]){const m=list.find(it=>Math.abs(d.x-it.x)<.5*it.s+.12&&Math.abs(z-it.z)<.7*it.s+.12);if(m)return m}};
function showHv(c){if(UI.poin)return;/* Kartu Point sedang dipilih atau diperlihatkan */$('hv-i').src=imgOf(c);$('hv').classList.add('on')}const hideHv=()=>$('hv').classList.remove('on');
const canPrev=it=>it&&it.c&&!it.hide&&(it.up||it.sd==='p')&&!(G.hidden&&it.sd==='o')&&!['dk','ohand'].includes(it.zone)&&!(it.zone==='pz'&&!it.up);
/* kartu yang boleh ditaruh saat persiapan (juga menentukan kartu tangan mana yang diredupkan) */
const bolehTaruh=c=>(isBasic(c)||!!(c.ab&&c.ab.setup&&!G.p.active))&&(!UI.placeOnly||UI.placeOnly.has(c.id));
/* Pokémon-mu yang sah menerima kartu ini: dihitung sekali saat kartu diangkat, semuanya menyala selama diseret */
const sasaran=c=>G.phase!=='play'?null:isEn(c)?ownMons().filter(q=>!whyEnergy('p',q.mon)):c.k==='tool'?ownMons().filter(q=>!whyTool('p',c,q.mon)):c.k==='pokemon'&&c.stage>0?ownMons().filter(q=>!whyEvolve('p',c,q.mon)):null;
function startDrag(it){
 if(it.zone==='hand'){const c=G.p.hand[it.idx];if(!c)return;if(!(UI.candy?UI.candy.cards.includes(c):G.phase==='setup'?UI.placing&&!UI.panel:canAct()))return;UI.drag={id:it.id,card:c,x:it.x,z:it.z,hi:null,txt:'',candy:!!UI.candy,tg:UI.candy?null:sasaran(c)};hov=null;if(it.n>1)sync()}
 else if(it.zone==='pend'&&UI.attach){UI.drag={id:it.id,card:UI.attach.list[it.idx],pend:1,x:it.x,z:it.z,hi:null,txt:''};if(LAYMODE)sync()}
 else if(UI.want&&!UI.wl&&UI.want.drag&&it.mon&&UI.want.mons.includes(it.mon)){UI.drag={id:it.id,mon:it.mon,x:it.x,z:it.z,hi:null,txt:''}}
 if(UI.drag){cvs.style.cursor='grabbing';hideHv();UI.hp=null;UI.handUp=false;$('tip').style.display='none'}}
function moveDrag(e){
 aim(e);const p=ray.ray.intersectPlane(PL,PT);if(!p)return;const d=UI.drag;d.x=p.x;d.jz=p.z;d.z=p.z-(e.pointerType==='touch'?.55+.75/Math.tan(ELEV):.2);d.hi=null;d.zone=null;let txt='';
 if(d.coin){const opp=[...LI.values()].filter(it=>it.sd==='o'&&(it.zone==='act'||it.zone==='ben')&&UI.stage.tgts.includes(it.mon)&&(!UI.stage.tgt||it.mon===UI.stage.tgt)),ov=overMon(d,opp);d.tr=opp;d.tgt=ov?ov.mon:null;d.hi=ov?{x:ov.x,z:ov.z,s:ov.s,ok:1}:null;txt=ov?`Lepas: 1 Token Kerusakan ke ${cname(ov.mon.card)}`:'Seret token ke Pokémon lawan yang menyala'}
 else if(d.pend){const tg=[...LI.values()].filter(q=>q.sd==='p'&&(q.zone==='ben'||q.zone==='act')&&UI.attach.tgts.includes(q.mon)),ov=overMon(d,tg);d.ov=ov;d.tr=tg;d.hi=ov?{x:ov.x,z:ov.z,s:ov.s,ok:1}:null;txt=ov?`Lepas: pasang ${cname(d.card)} ke ${cname(ov.mon.card)}`:'Seret Energi ke Pokémon yang menyala'}
 else if(d.candy){const tg=ownMons().filter(q=>UI.candy.mons.includes(q.mon)&&UI.candy.ok(d.card,q.mon)),ov=overMon(d,tg);d.ov=ov;d.tr=tg;d.hi=ov?{x:ov.x,z:ov.z,s:ov.s,ok:1}:null;
  txt=ov?`Lepas: ${cname(ov.mon.card)} berevolusi jadi ${cname(d.card)}`:`Seret ${cname(d.card)} ke Pokémon Basic yang menyala`}
 else if(d.mon){const w=UI.want,m=w.sd==='p'?1:-1,[ax,az]=Z.act(m);const over=Math.abs(d.x-ax)<1&&Math.abs(d.z-az)<1.2;d.over=over;d.hi={x:ax,z:az,s:Z.act(m)[2],ok:1};d.tr=[d.hi];txt=over?`Lepas: ${cname(d.mon.card)} maju ke Arena Bertarung`:'Seret ke Arena Bertarung yang menyala'}
 else{const c=d.card,S=G.p,mons=ownMons(),ov=overMon(d,mons);d.ov=ov;d.act=0;d.dz=0;d.tr=d.tg;
  const az=Z.act(1)[1],as=Z.act(1)[2],nb=Z.ben(BENCHN[1]-1,1),K=kotakKosong('p').map(i=>[i,Z.ben(i,1)]),jarak=q=>Math.abs(d.x-q[1][0]),kd=K.reduce((a,q)=>!a||jarak(q)<jarak(a)?q:a,null),benZone=!!kd&&Math.abs(d.x)<nb[0]+nb[2]*.5+.2&&[d.z,d.jz].some(z=>Math.abs(z-nb[1])<nb[2]*.7+.25),actZone=Math.abs(d.x)<as*.5+.3&&Math.abs(d.z-az)<as*.7+.3;
  /* Cadangan: semua kotak kosong menyala lembut (ks), yang terdekat dengan jari menyala penuh; lepas di antara kotak atau di kotak terisi = kotak kosong terdekat */
  const keBen=ok=>{d.kb=benZone&&ok?kd[0]:null;d.ks=ok?K.map(([,p])=>({x:p[0],z:p[1],s:p[2]})):[];const p=ok?benZone&&kd[1]:K[0]&&K[0][1];d.hi=p?{x:p[0],z:p[1],s:p[2],ok}:null};d.ks=null;d.kb=null;
  if(G.phase==='setup'){const wantAct=!S.active,elig=bolehTaruh(c),sl=Z.act(1);   // placeOnly: hanya Basic dari kartu ekstra
   if(wantAct)d.hi={x:sl[0],z:sl[1],s:sl[2],ok:elig};else keBen(elig);d.act=elig&&(wantAct?actZone:benZone)?1:0;
   txt=!elig?(UI.placeOnly?'Hanya Pokémon Basic dari kartu ekstra yang boleh ditaruh':'Hanya Pokémon Basic yang bisa ditaruh'):d.act?(wantAct?'Lepas di Arena Bertarung (tertutup)':'Lepas di Cadangan (tertutup)'):(wantAct?'Seret ke Arena Bertarung yang menyala':'Seret ke kotak Cadangan yang menyala')}
  else if(c.k==='pokemon'&&c.stage>0&&(ov||!canBench('p',c))||isEn(c)||c.k==='tool'){
   if(ov){const w=c.k==='pokemon'?whyEvolve('p',c,ov.mon):isEn(c)?whyEnergy('p',ov.mon):whyTool('p',c,ov.mon);d.act=w?0:1;d.hi={x:ov.x,z:ov.z,s:ov.s,ok:!w};txt=w?'⛔ '+w:'Lepas: '+(c.k==='pokemon'?'evolusikan':isEn(c)?'pasang Energi ke':'pasang Tool ke')+' '+cname(ov.mon.card)}
   else if(d.tg&&d.tg.length)txt=c.k==='pokemon'?`Seret ke ${c.from} yang menyala`:'Seret ke Pokémon yang menyala';
   else{const m=c.k==='pokemon'?mons.find(q=>q.mon.card.n===c.from):mons[0],w=isEn(c)?whyEnergy('p',m&&m.mon):m?(c.k==='tool'?whyTool('p',c,m.mon):whyEvolve('p',c,m.mon)):`Tidak ada ${c.from} di Arena`;txt='⛔ '+w}}
  else if(c.k==='pokemon'||c.fossil){const w=c.fossil?whyFossil('p',c):whyBasic('p',c);d.act=!w&&benZone?1:0;keBen(!w);txt=w?'⛔ '+w:benZone?'Lepas di Cadangan':'Seret ke kotak Cadangan yang menyala'}
  else{const w=whyTrainer('p',c),[dc,dw]=dropX(),inZ=Math.abs(d.x-dc)<dw&&Math.abs(d.z)<DZH;d.dz=1;d.tr=w?null:[{x:dc,z:0,s:1,hw:dw*.985,hh:DZH-.028,r:.275,y:DZ.position.y}];d.act=!w&&inZ?1:0;d.dzc=w?0xff5a5a:inZ?0x4dff88:0xb6ffcc;txt=w?'⛔ '+w:inZ?'Lepas untuk memainkan kartu':'Seret ke kotak yang menyala di tengah arena'}}
 if(txt!==d.txt){d.txt=txt;say(txt,6000)}}
function drop(){
 const d=UI.drag;UI.drag=null;cvs.style.cursor='';
 if(d.coin){const st=UI.stage,m=DCS[d.ci];
  st.ht=performance.now()+3000;   // isyarat seret muncul lagi bila 3 dtk tanpa aksi (hanya selama belum ada koin dilempar)
  if(d.tgt&&st.tgt&&st.tgt!==d.tgt){say('⛔ Semua token harus ke Pokémon lawan yang sama',2600);coinBack(m);return}
  if(d.tgt){const t=d.tgt;if(!st.spread)st.tgt=t;st.moved++;st.fly=(st.fly||0)+1;
   coinThrow(m,t,()=>{st.apply(st.mon,t,1);st.fly--;if(!st.fly&&(st.end||st.moved>=st.max))finishStage()});   // damage diterapkan saat koin mendarat
   if(st.moved>=st.max)pickHide();else if(st.spread)pickShow(`Seret token ke Pokémon Cadangan lawan yang menyala (${st.moved}/${st.max})`,null);else{pickShow(`Seret token lagi ke ${cname(st.tgt.card)}, atau tekan Selesai (${st.moved}/${st.max})`,null);$('pk-ok').style.display='';$('pk-ok').onclick=finishStage}}
  else{say('Token kembali',1500);coinBack(m)}return}
 if(d.pend){if(d.ov){const a=UI.attach;a.list.splice(a.list.indexOf(d.card),1);a.apply(d.card,d.ov.mon);if(!a.list.length){UI.attach=null;pickHide();sync();a.res()}else{attachTxt();sync()}}else say('Energi kembali. Seret ke Pokémon yang menyala.');return}
 if(d.mon){if(d.over)wantEnd(d.mon);else say('Kartu kembali. Seret tepat ke Arena Bertarung yang menyala.');return}
 if(d.candy){const k=UI.candy;if(d.ov&&k){UI.candy=null;pickHide();k.res({card:d.card,mon:d.ov.mon})}else say('Kartu kembali. Seret ke Pokémon Basic yang menyala.',2600);sync();return}
 const c=d.card;if(!d.act){say(d.txt&&d.txt.startsWith('⛔')?d.txt:'Kartu kembali ke tangan. Lepas di tempat yang menyala.',2600);sync();return}
 UI.bx=d.kb;getar(12);if(G.phase==='setup'){const r=setupPlace('p',c,!G.p.active?'active':'bench');if(r)say('⛔ '+r);return}
 if(c.k==='pokemon'&&c.stage>0&&d.ov)run(()=>actEvolve('p',c,d.ov.mon));
 else if(c.k==='pokemon'||c.fossil)run(()=>c.fossil?actFossil('p',c):actBasic('p',c)).then(()=>UI.bx=null);
 else if(isEn(c))run(()=>actEnergy('p',c,d.ov.mon));
 else if(c.k==='tool')run(()=>actTool('p',c,d.ov.mon));
 else run(()=>actTrainer('p',c))}
/* selesai: koin di baki disembunyikan; bila masih ada koin di udara, tunggu semuanya mendarat (damage-nya diterapkan saat mendarat) baru lanjut */
function finishStage(){const st=UI.stage;if(!st)return;st.end=1;pickHide();DCS.forEach(m=>{const u=m.userData;if(!u.st&&!(u.fl&&!u.fl.back))m.visible=false});if(st.fly)return;
 UI.stage=null;sync();st.res({src:st.mon,tgt:st.tgt,k:st.moved,applied:true})}
/* --- damage counter dilempar ala koin ---
   baki: melayang & bergoyang pelan. Diseret: membesar, miring mengikuti arah seret. Dilempar (coinThrow): lintasan balistik melengkung sambil berputar (topspin),
   mengecil ke ukuran token lalu mendarat tepat di slot token kartu sasaran: stempel memantul, percikan & gelombang emas; koin menempel di kartu sampai token
   aslinya muncul saat HP mulai turun (o.hold). Lepas di luar sasaran: kembali melengkung ke baki. Bayangan di meja menunjukkan tinggi koin, jejak emas saat terbang */
const RES={},CV=new THREE.Vector3(),CA=new THREE.Vector3(),bkOut=x=>1+2.7*(x-1)**3+1.7*(x-1)**2;   // RES: damage yang masih di udara per Pokémon, agar koin berikutnya menuju slot token berikutnya
function coinThrow(m,mon,land,from){const u=m.userData;RES[mon.id]=(RES[mon.id]||0)+10;u.st=null;m.visible=true;
 u.fl={t0:performance.now(),D:RMO?1:from?520:420,P:(from||m.position).clone(),k:from?0:u.k,pop:!!from,mon,land,L:tokXY(coinsFor(mon.dmg+RES[mon.id]).length-1,toolsOf(mon).length)}}   // from: Bot, koin melompat keluar dari kartu sumber
const coinBack=m=>{const u=m.userData;u.fl={t0:performance.now(),D:RMO?1:300,P:m.position.clone(),k:u.k,back:1}};
/* posisi melayang koin ke-i: di atas kartu asalnya (UI.stage.at), 1 baris (≤3 koin) atau 2 baris; tanpa kartu asal: baki lama di dekat tangan */
function trayPos(i,s,v){const st=UI.stage,it=st&&st.at&&LI.get(st.at.id),b=1.6+Math.sin(s*3+i)*.07;if(!it)return v.set(-(LAY.W/2-.9)+i*.75,b,(LAY.handZ||5)-1.4);
 const n=st.max,c=n>3?Math.ceil(n/2):n,r=(i/c)|0,w=(c-1)*.35,cx=Math.max(-LAY.W/2+.75+w,Math.min(LAY.W/2-.75-w,it.x));
 return v.set(cx+(i%c-(c-1)/2)*.7,b,it.z+(n>3?(r-.5)*.7:-.15))}
/* mulai langkah koin: koin melompat dari token damage kartu asal (Adrenaline Brain) atau dari tengah kartu (Phantom Dive) lalu melayang di atasnya.
   Petunjuk singkat menempel di bawah koin (#pickbar.near), kartu tangan turun selama langkah ini (loop), isyarat seret menyusul (stageUI) */
function coinStage(st,txt,cancel){const a=st.at,o=a&&OV.get(a.id),g=a&&M.get(a.id),nt=a?coinsFor(a.dmg).length:0,now=performance.now();UI.stage=st;
 DCS.forEach((m,i)=>{const u=m.userData;u.st=null;m.visible=i<st.max;if(!m.visible)return;
  const P=o&&nt?o.g.localToWorld(new THREE.Vector3(...tokXY(Math.min(i,nt-1),toolsOf(a).length),.07)):g?g.position.clone().setY(.4):trayPos(i,0,new THREE.Vector3());
  u.fl={t0:now+i*80,D:RMO?1:360,P,k:.2,back:1}});
 st.ht=now+(RMO?0:700+st.max*80);$('pickbar').classList.add('near');pickShow(txt,cancel);stageUI(now);sync()}
/* langkah koin: petunjuk menempel tepat di bawah kumpulan koin. Isyarat seret (garis putus-putus + tangan) dari koin ke sasaran pertama
   selama belum ada koin dilempar: tampil 1,8 dtk lalu diulang tiap 3 dtk tanpa aksi (st.ht) */
const DH=(()=>{const NS='http://www.w3.org/2000/svg',sv=document.createElementNS(NS,'svg'),p=document.createElementNS(NS,'path'),h=document.createElement('div');
 sv.id='dhint';sv.setAttribute('aria-hidden','true');sv.append(p);h.id='dhand';h.setAttribute('aria-hidden','true');h.innerHTML=ic('pointer');document.body.append(sv,h);return{sv,p,h}})(),V1=new THREE.Vector3(),V2=new THREE.Vector3();
function stageUI(now){const st=UI.stage,pb=$('pickbar'),ab=$('abt');
 if(st&&!st.end&&st.at&&pb.classList.contains('near')){trayPos(0,0,V1);trayPos(st.max-1,0,V2);const[x,y]=px2((V1.x+V2.x)/2,1.6,V2.z+.45),w=pb.offsetWidth,h=pb.offsetHeight;
  pb.style.left=Math.min(innerWidth-w/2-8,Math.max(w/2+8,x))+'px';pb.style.top=Math.min(innerHeight-h-8,Math.max(8,y))+'px';
  const r1=pb.getBoundingClientRect(),r2=ab.getBoundingClientRect();ab.style.visibility=r1.left<r2.right&&r2.left<r1.right&&r1.top<r2.bottom&&r2.top<r1.bottom?'hidden':''}   // label Ability yang tertimpa petunjuk (HP) disembunyikan
 else if(ab.style.visibility)ab.style.visibility='';
 const p=st?now-st.ht:-1,show=st&&!st.end&&!st.moved&&!UI.drag&&p>=0&&p%4800<1800,m=show&&DCS.find(c=>c.visible&&!c.userData.fl&&!c.userData.st),t=show&&st.tgts.map(x=>LI.get(x.id)).find(Boolean);
 DH.sv.classList.toggle('on',!!(m&&t));DH.h.classList.toggle('on',!!(m&&t));if(!(m&&t))return;
 const f=p%4800,[x0,y0]=px2(m.position.x,m.position.y,m.position.z),[x1,y1]=px2(t.x,.12,t.z),cx=(x0+x1)/2+(y1-y0)*.2,cy=(y0+y1)/2-(x1-x0)*.2,
  e=RMO?.5:Math.min(1,Math.max(0,(f-300)/1000)),q=e*e*(3-2*e),u=1-q,a=Math.min(1,f/200,(1800-f)/300);
 DH.p.setAttribute('d',`M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}`);DH.sv.style.opacity=DH.h.style.opacity=a;
 DH.h.style.transform=`translate(${u*u*x0+2*u*q*cx+q*q*x1-15}px,${u*u*y0+2*u*q*cy+q*q*y1-4}px) scale(${f<300||f>1300?.85:1})`}
function coinsUpd(s,now){DCS.forEach((m,i)=>{const u=m.userData,P=m.position;
 if(!m.visible){u.shd.visible=u.trl.visible=false;u.st=u.fl=null;return}
 const tray=()=>trayPos(i,s,CV),dr=UI.drag&&UI.drag.coin&&UI.drag.ci===i;let k=1,an=0;CA.set(1,0,0);
 if(u.st){const o=OV.get(u.st.mon.id);if(!o||now>Math.max(u.st.until,o.hold||0)){m.visible=false;return}   // token asli sudah tampil: koin lenyap
  const t=Math.min(1,(now-u.st.t0)/260);P.copy(o.g.localToWorld(CV.set(u.st.L[0],u.st.L[1],.07)));k=u.st.k*(1+.55*(1-t)**2*Math.cos(t*7))}   // stempel: memantul lalu diam, ikut kartu yang bergetar
 else if(u.fl){const f=u.fl,q=Math.max(0,Math.min(1,(now-f.t0)/f.D)),o=!f.back&&OV.get(f.mon.id),W=f.back?tray():o?o.g.localToWorld(CV.set(f.L[0],f.L[1],.07)):P.clone(),
   dx=W.x-f.P.x,dz=W.z-f.P.z,dd=Math.hypot(dx,dz),ks=f.back?1:o?.5*COINR[10]*o.g.scale.x/.32:.3,h=f.back?.35:Math.min(1.6,.95+dd*.14);
  P.set(f.P.x+dx*q,f.P.y+(W.y-f.P.y)*q+4*h*q*(1-q),f.P.z+dz*q);   // maju rata, tinggi parabola
  k=f.pop?(q<.2?bkOut(q/.2):1+(ks-1)*((q-.2)/.8)**1.3):f.k+(ks-f.k)*q**1.3;
  if(!f.back){an=4*Math.PI*(1-(1-q)**2);if(dd>1e-3)CA.set(dz/dd,0,-dx/dd)}   // 2 putaran topspin yang melambat, berakhir telentang
  if(q>=1){u.fl=null;if(!f.back){RES[f.mon.id]-=10;u.st={mon:f.mon,L:f.L,k:ks,t0:RMO?now-260:now,until:now+800};if(!RMO){burst(W.x,W.z,0xffd54a,16,1.1,.1);ring(W.x,W.z,0xfde047,.22)}if(f.land)f.land()}}}
 else if(dr){const d=UI.drag,vx=u.px==null?0:d.x-u.px,vz=u.px==null?0:d.z-u.pz,sp=Math.hypot(u.vx=(u.vx||0)*.7+vx*.3,u.vz=(u.vz||0)*.7+vz*.3);u.px=d.x;u.pz=d.z;
  P.set(d.x,1.8,d.z);k=1.22;if(sp>1e-4){an=-Math.min(.65,sp*6);CA.set(u.vz/sp,0,-u.vx/sp)}}   // miring mengikuti arah seret
 else{P.copy(tray());an=Math.sin(s*2.2+i*1.3)*.14}
 if(!dr)u.px=u.pz=u.vx=u.vz=null;
 u.k=u.fl||u.st?k:u.k+(k-u.k)*.25;m.scale.setScalar(Math.max(.001,u.k));
 if(an)m.quaternion.setFromAxisAngle(CA,an).multiply(DQ);else m.quaternion.copy(DQ);
 u.shd.visible=!u.st;if(!u.st){const hg=Math.max(0,P.y-.17);u.shd.position.set(P.x,.17,P.z+hg*.08);u.shd.scale.setScalar(Math.max(.001,u.k)*(2+hg*.45));u.shd.material.opacity=Math.max(.12,.6-hg*.18)}
 if(u.fl&&!u.fl.back&&!RMO){const a=u.trl.geometry.attributes.position;if(!u.trl.visible){for(let j=0;j<TRN;j++)a.array.set([P.x,P.y,P.z],j*3);u.trl.visible=true}
  a.array.copyWithin(3,0,(TRN-1)*3);a.array.set([P.x,P.y,P.z],0);a.needsUpdate=true}else u.trl.visible=false})}
function tap(id){
 const it=LI.get(id);if(!it||!G)return;
 if(UI.wl)return canPrev(it)&&zoomCard(it.c);
 if(UI.want){const m=it.mon||it.par;if(!UI.want.drag&&m&&UI.want.mons.includes(m))wantEnd(m);else say(UI.want.drag?'Seret Pokémon yang menyala ke Arena Bertarung':'Ketuk Pokémon yang menyala');return}
 if(UI.attach)return say('Seret Energi ke Pokémon tujuan');
 if(UI.candy&&it.zone!=='hand')return say('Seret kartu Stage 2 dari tangan ke Pokémon Basic yang menyala');
 if(UI.panel&&$('panel').classList.contains('look')&&canPrev(it))return zoomCard(it.c);   // Lihat arena dari panel kartu: ketuk = zoom, pilihan tetap menunggu
 if(UI.panel||UI.stage||G.over)return;
 if(G.hidden&&it.sd==='o')return say('Pokémon Bot masih tertutup',1500);
 if(it.zone==='hand')return zoomCard(it.c);
 if(it.mon)return UI.amLook?zoomCard(it.mon.card):monMenu(it.mon,it.sd);   // sedang Lihat arena: zoom saja, menu konfirmasi tetap menunggu
 if(it.zone==='stad'){zoomCard(it.c);if(canAct()&&stUseOf()){const w=whyStadium('p');$('zbtn').innerHTML=`<button class="b go"${w?' disabled':''}>${ic('play')} Pakai efek Stadium</button>${w?`<small>${w}</small>`:''}`;zFit();if(!w)$('zbtn').querySelector('button').onclick=()=>{closeZoom();run(()=>actStadium('p'))}}return}   // Stadium yang bisa dipakai
 if(it.zone==='dis')return openDisc(it.sd);
 if(it.zone==='ohand')return say(`Kartu Pegangan Bot: ${G.o.hand.length}`,1500);
 if(it.zone==='dk')return say(`Deck ${it.sd==='p'?'kamu':'Bot'}: ${G[it.sd].deck.length} kartu`,1500);
 if(it.zone==='pz')return say(`Kartu Point ${it.sd==='p'?'kamu':'Bot'}: ${G[it.sd].prizes.length} tersisa`,1500)}
const PL0=new THREE.Plane(new THREE.Vector3(0,1,0),-.06);
function slotAt(px,pz){const hit=p=>Math.abs(px-p[0])<=p[2]/2+.07&&Math.abs(pz-p[1])<=.7*p[2]+.07;
 for(const m of[1,-1]){const sd=m===1?'p':'o',nm=m===1?'kamu':'Bot',S=G[sd],nmon=mn=>mn&&!(G.hidden&&sd==='o')?`: ${cname(mn.card)}`:'';
  if(hit(Z.act(m)))return{t:`Arena Bertarung ${nm}${nmon(S.active)}\nPokémon yang sedang bertarung`,p:Z.act(m),mon:S.active};
  const B=kotak(sd);for(let i=0;i<BENCHN[m];i++)if((m>0||B[i])&&hit(Z.ben(i,m)))return{t:`Cadangan ${nm} ${i+1}/${BENCHN[m]}${nmon(B[i])}`,p:Z.ben(i,m),mon:B[i]};
  if(hit(Z.dk(m)))return{t:`Deck ${nm}: ${S.deck.length} kartu`,p:Z.dk(m)};
  if(hit(Z.dis(m)))return{t:`Trash ${nm}: ${S.discard.length} kartu${S.discard.length?'\nKlik untuk melihat isinya':''}`,p:Z.dis(m)};
  const g=prizeBox(m);if(px>g.l&&px<g.r&&pz>g.t&&pz<g.b)return{t:`Kartu Point ${nm}: ${S.prizes.length} tersisa\nDiambil saat membuat KO`,p:Z.pri(Math.max(0,S.prizes.length-1),m)}}
 if(hit(LAY.stad))return{t:G.stadium?`Stadium: ${cname(G.stadium.card)}\nBerlaku untuk kedua pemain`:'Stadium (kosong)\nStadium berlaku untuk kedua pemain',p:LAY.stad,id:G.stadium&&G.stadium.card.id};return null}
const tanganPx=()=>(innerWidth-12)/(LAY.handW+LAY.hs);   // px layar per satuan di kedalaman tangan (kebalikan LAY.handW di fit)
cvs.addEventListener('pointerdown',e=>{
 UI.dn={i:hitId(e),x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY};try{cvs.setPointerCapture(e.pointerId)}catch(_){}
 {const ci=hitCoin(e);if(ci>=0){UI.drag={coin:1,ci,x:0,z:0,hi:null,txt:'',tgt:null};cvs.style.cursor='grabbing';UI.dn.coin=1;return}}

 const dn=UI.dn;if(!UI.drag)hideHv();
 {const it0=dn.i!==null&&LI.get(dn.i);if(it0&&it0.zone==='hand'&&e.pointerType==='touch'&&G&&!UI.panel){hov=dn.i;showHv(it0.c);dn.lpOn=1;dn.br=1;return}}
 if(dn.i!==null)dn.lp=setTimeout(()=>{if(UI.dn===dn&&!UI.drag&&G){const it=LI.get(dn.i);if(canPrev(it)){showHv(it.c);dn.lpOn=1}}},420)});
cvs.addEventListener('pointermove',e=>{
 if(UI.drag)return moveDrag(e);
 const dn=UI.dn;
 if(dn){const mv=Math.hypot(e.clientX-dn.x,e.clientY-dn.y);
  if(dn.br){   // jari di kartu tangan (HP): menyamping = lihat kartu lain ala Pocket, naik = seret kartu yang sedang dilihat
   const up=dn.y-e.clientY;if(dn.br===1&&mv<=9)return;if(dn.br===1&&up<Math.abs(e.clientX-dn.x))dn.br=2;
   if(dn.br===1||up>28||e.clientY<handTop()-6){dn.br=0;dn.lpOn=0;dn.pan=1;hideHv();const it=LI.get(hov);if(it){startDrag(it);if(UI.drag)return moveDrag(e)}hov=null;return}
   const T0=LI.get(dn.i);if(T0&&T0.gi>=0&&Math.abs(e.clientX-dn.lx)>=Math.abs(e.clientY-dn.ly)){   // gerak yang lebih tegak = sedang mengangkat kartu, pilihan tidak bergeser
    /* seluruh tangan terjangkau dalam setengah lebar layar (user, 2026-12-30: jari cukup di tengah): tiap `st` px = satu kartu, kartu terpilih tetap di bawah jari karena barisnya ikut bergeser berlawanan arah (loop) */
    const st=Math.max(18,Math.min(T0.sp*tanganPx(),.5*innerWidth/Math.max(1,T0.ng-1))),u=T0.gi+(e.clientX-dn.x)/st,q=Math.max(0,Math.min(T0.ng-1,u));dn.x+=(u-q)*st;dn.u=q;dn.gx=(e.clientX-dn.x)/tanganPx();   // lewat ujung: titik awal ikut maju, jadi berbalik arah langsung terasa
    const it=[...LI.values()].find(t=>t.zone==='hand'&&t.gi===Math.round(q)&&t.top===t.id);if(it&&it.id!==hov){hov=it.id;showHv(it.c)}}
   dn.lx=e.clientX;dn.ly=e.clientY;dn.pan=1;return}
  if(mv>9){clearTimeout(dn.lp);if(dn.lpOn){hideHv();dn.lpOn=0}}
  if(mv>9&&dn.i!==null&&!dn.pan){const it=LI.get(dn.i);if(it&&G){startDrag(it);if(UI.drag)return moveDrag(e)}dn.pan=1}
  if(mv>9)dn.pan=1;return}
 if(e.pointerType==='mouse'&&G&&G.p){const onCoin=hitCoin(e)>=0,i=onCoin?null:hitId(e),it=i!==null&&LI.get(i);hov=it&&it.zone==='hand'?i:null;cvs.style.cursor=onCoin?'grab':'';   // koin damage counter ada di atas kartu: tanpa pratinjau/tooltip kartu di bawahnya
  let overHand=false;
  if(LAYMODE&&!UI.drag&&!UI.stage&&!UI.attach&&!UI.panel){const bz=Z.ben(2,1),by=px2(0,.06,bz[1]+.7*bz[2])[1],sh=(1-LAY.hvis)*1.4*LAY.hs+.3,topY=handTop(sh);
   if(!UI.handUp&&e.clientY>by+2)UI.handUp=true;else if(UI.handUp&&e.clientY<topY-6)UI.handUp=false;overHand=UI.handUp&&e.clientY>topY}else UI.handUp=false;
  if(canPrev(it)&&!UI.panel&&!$('zoom').classList.contains('on'))showHv(it.c);else hideHv();
  const tip=$('tip');let tt='',rg=null;
  if(it&&it.zone==='ohand'){tt=`Kartu Pegangan Bot: ${G.o.hand.length}`}
  else if(!(it&&it.zone==='hand')&&!overHand&&!onCoin){aim(e);const gp=ray.ray.intersectPlane(PL0,PT),sl=gp&&slotAt(gp.x,gp.z);if(sl){rg={x:sl.p[0],z:sl.p[1],s:sl.p[2],ok:3};if(!(canPrev(it)&&(it.mon||it.zone==='stad'))){tt=sl.t;if(sl.mon&&UI.abl&&UI.abl.includes(sl.mon.id))tt+=`\nAbility siap dipakai: ${sl.mon.card.ab.n}`}}}   // Pokémon/Stadium yang sedang dipratinjau: tanpa tooltip slot (membingungkan), cincin sorot tetap
  if(!overHand&&!onCoin&&!(it&&it.zone==='hand')){aim(e);const gp=ray.ray.intersectPlane(PL0,PT);tt=gp&&efTip(gp.x,gp.z)||tt}   // ikon efek: artinya
  if(tt){tip.innerHTML=iconize(tt);tip.style.display='block';tip.style.left=Math.min(e.clientX+14,innerWidth-270)+'px';tip.style.top=e.clientY+16+'px'}else tip.style.display='none';UI.hp=rg}});
const endDn=()=>{const dn=UI.dn;if(dn){clearTimeout(dn.lp);if(dn.lpOn){hideHv();if(hov===dn.i||dn.br)hov=null}}};
cvs.addEventListener('pointerup',e=>{
 if(UI.drag){endDn();UI.dn=null;return drop()}
 const dn=UI.dn;endDn();UI.dn=null;if(!dn||dn.pan||dn.lpOn)return;if(Math.hypot(e.clientX-dn.x,e.clientY-dn.y)<=9){if(dn.i===null&&G&&G.stadium&&!LAYMODE){const r=$('b-end').getBoundingClientRect();if(e.clientX>=r.right&&e.clientX<px2(LAY.stad[0],0,0)[0]&&e.clientY>r.top-4&&e.clientY<r.bottom+4)dn.i=G.stadium.card.id}   /* celah antara Akhiri dan Stadium: dihitung Stadium */
  if(dn.i!==null)tap(dn.i);else if(G&&G.p&&!UI.want&&!UI.panel&&!UI.stage){aim(e);const gp=ray.ray.intersectPlane(PL0,PT),ef=gp&&efTip(gp.x,gp.z),sl=gp&&slotAt(gp.x,gp.z);if(ef)say(ef.replace(/\n/g,'. '),3600);else if(sl)say(sl.t.replace(/\n/g,'. '),2600)}}});
cvs.addEventListener('pointercancel',()=>{endDn();UI.dn=null;if(UI.drag){UI.drag=null;cvs.style.cursor='';sync()}});
cvs.addEventListener('pointerleave',()=>{UI.handUp=false;$('tip').style.display='none';UI.hp=null;if(!UI.dn)hideHv()});
cvs.addEventListener('touchend',e=>e.preventDefault(),{passive:false});   // tanpa click sintetis dari ketukan papan: menu/zoom yang terbuka saat jari dilepas tidak ikut terklik (Ability jalan sendiri)
/* --- cincin sorot --- */
function glows(){const L=[];if(!G||!G.p)return L;const dr=UI.drag,hi=dr&&dr.hi,nyala=m=>{const it=LI.get(m.id);if(it&&!(hi&&hi.x===it.x&&hi.z===it.z))L.push({x:it.x,z:it.z,s:it.s,ok:1})};   // sasaran di bawah kartu sudah diwakili dr.hi
 if(hi)L.push(hi);if(dr&&dr.tg)dr.tg.forEach(nyala);if(dr&&dr.ks)for(const k of dr.ks)if(!(hi&&hi.x===k.x&&hi.z===k.z))L.push({...k,ok:1,redup:1});
 if(UI.want&&!UI.wl&&!(dr&&dr.mon))for(const m of UI.want.mons){const it=LI.get(m.id);if(it)L.push({x:it.x,z:it.z,s:it.s,ok:1})}
 if(UI.stage&&!UI.stage.end&&(!dr||dr.coin))(UI.stage.tgt?[UI.stage.tgt]:UI.stage.tgts).forEach(nyala);
 if(UI.stage&&!UI.stage.end&&UI.stage.at){const it=LI.get(UI.stage.at.id);if(it)L.push({x:it.x,z:it.z,s:it.s,ok:3})}   // kartu asal koin: cahaya biru muda (sasaran tetap kuning)
 if(UI.attach&&(!dr||dr.pend))UI.attach.tgts.forEach(nyala);   // pasang Energi dari efek: sasaran menyala
 if(UI.candy&&(!dr||dr.candy))UI.candy.mons.filter(m=>!dr||UI.candy.ok(dr.card,m)).forEach(nyala);   // Permen Langka: Basic sasaran
 if(!UI.drag)for(const id of[...(UI.abl||[]),...(UI.stl?[UI.stl]:[])]){const it=LI.get(id);if(it)L.push({x:it.x,z:it.z,s:it.s,ok:1})}   // Ability siap: cahaya tepi kuning ala Pocket (tak saat drag, agar tak tertukar dgn sasaran)
 if(UI.atk&&!UI.drag&&!UI.lone){const it=LI.get(UI.atk);if(it)L.push({x:it.x,z:it.z,s:it.s*1.08,ok:4})}   // bisa menyerang: cincin cyan ala Pocket (ketuk = menu serangan), sedikit lebih besar dari cincin Ability
 if(UI.hp)L.push(UI.hp);
 return L}
/* lift & skala tambahan kartu yang berevolusi menurut waktu t (dtk): diam saat kartu baru menumpuk, naik (ease-out-back), melayang, turun (ease-in-out) */
function evoCurve(t){const ob=x=>1+2.2*(x-1)**3+1.2*(x-1)**2,io=x=>x<.5?2*x*x:1-(-2*x+2)**2/2;
 if(t<.3)return[0,0];if(t<.75){const e=ob((t-.3)/.45);return[1.3*e,.45*e]}if(t<1.05)return[1.3+.05*Math.sin((t-.75)*12),.45];if(t<1.35){const e=1-io((t-1.05)/.3);return[1.3*e,.45*e]}return[0,0]}
/* --- loop render --- */
function loop(t){
 requestAnimationFrame(loop);const s=t/1000,now=performance.now(),jr=UI.dn&&UI.dn.br&&LI.get(hov);camUpd();   // jr: kartu tangan yang sedang disentuh jari
 for(const[id,g]of M){const d=g.userData,T=d.t;if(!T)continue;
  if(d.die){
   if(d.fly&&d.dest){const[dx,dz,ds,up]=d.dest;if(flyStep(g,d.fly,now,dx,.08,dz,ds*.95,up)){scene.remove(g);M.delete(id)}}
   else if(d.dest){const[dx,dz,ds]=d.dest;g.position.x+=(dx-g.position.x)*.13;g.position.z+=(dz-g.position.z)*.13;g.position.y+=(.5-g.position.y)*.13;g.scale.x+=(ds*.95-g.scale.x)*.13;g.scale.y=g.scale.z=g.scale.x;g.rotation.x+=(Math.PI/2-g.rotation.x)*.1;
    if((Math.hypot(g.position.x-dx,g.position.z-dz)<.18&&g.rotation.x>1.2)||now-d.dieT>1600){scene.remove(g);M.delete(id)}}
   else{g.scale.multiplyScalar(.86);g.position.y+=.03;if(g.scale.x<.04){scene.remove(g);M.delete(id)}}
   continue}
  if(d.fly){if(now>=d.fly.t0&&(d.fly.sx?selipStep:flyStep)(g,d.fly,now,T.x,T.y,T.z,T.s,1))d.fly=null;continue}   // sedang terbang melengkung ke discard, atau Energi yang diselipkan
  const dr=UI.drag&&UI.drag.id===id,hv=hov===id&&T.zone==='hand',ev=d.evo&&evoCurve((now-d.evo.t0)/1000),k=dr?.4:d.dash?.32:T.dl?.22:.17,ky=ev?1:k,lf=ev?ev[0]:(d.lift||0)+(d.ang?.42*Math.min(hls((now-d.ang[0])/250),1-hls((now-d.ang[1])/300)):0);   // ang: terangkat selama Energi diselipkan ke bawahnya. ev: timeline evolusi (tanpa lerp = tanpa jeda)
  let tx=T.x+d.off.x,tz=T.z+d.off.z-(hv?(T.s*.55):0)-((UI.handUp&&!UI.drag&&T.zone==='hand')?((1-LAY.hvis)*1.4*LAY.hs+.3):0)+(T.zone==='hand'?tanganTurun():0),ty=T.y+(hv?.9:0)+lf*1.1,ts=T.s*(1+d.pop*.25+lf*.12+(ev?ev[1]:d.big||0)),rx=T.up?-Math.PI/2+(T.tilt||0)+(hv&&LAYMODE?.1:0):Math.PI/2;
  if(jr&&T.gi>=0&&jr.gi>=0){const g0=LI.get(UI.dn.i)?.gi??jr.gi,u=UI.dn.u??g0;tx+=(UI.dn.gx||0)+(g0-u)*T.sp+(T.gi-u)*T.buka}   // seperti tangan TCG Pocket: kartu yang disentuh diam di bawah jari, tetangganya membuka, yang terjauh boleh lewat tepi layar
  if(T.zone==='dk'&&shufT[T.sd]>t){const i=+id.slice(3);tx+=Math.sin(t/60+i*2)*.5;tz+=Math.cos(t/55+i)*.18;ty+=.12*Math.abs(Math.sin(t/90+i))}
  if(UI.candy&&T.zone==='hand'&&!dr&&UI.candy.cards.includes(T.c)){ty+=.35;tz-=.3;ts*=1.04+Math.sin(s*6)*.025}   // Permen Langka: kartu Stage 2 yang bisa dipakai terangkat & berdenyut
  if(T.dl&&!dr&&now<T.dl.t1){const P=Z.dk(T.sd==='p'?1:-1);tx=P[0];tz=P[1];ty=.14;ts=P[2];rx=Math.PI/2}   // bagi kartu awal: tunggu di deck
  if(dr){tx=UI.drag.x;tz=UI.drag.z;ty=1.6;ts=1.2;rx=-Math.PI/2+Math.max(.3,LAY.tilt)}
  else if(UI.drag&&UI.drag.hi&&T.mon&&Math.abs(T.x-UI.drag.hi.x)<.01&&Math.abs(T.z-UI.drag.hi.z)<.01)ts*=1.07+Math.sin(s*8)*.015;
  g.position.x+=(tx+(d.sh>.02?(Math.random()-.5)*.25*d.sh:0)-g.position.x)*k;if(d.goy)g.position.x=tx+d.goy;g.position.z+=(tz-g.position.z)*k;g.position.y+=(ty-g.position.y)*ky;
  g.scale.x+=(ts-g.scale.x)*ky;g.scale.y=g.scale.z=g.scale.x;g.rotation.x+=(rx-g.rotation.x)*(dr?.3:.14);d.rzb=(d.rzb??g.rotation.z)+((T.rz||0)-(d.rzb??g.rotation.z))*.12;d.st=(d.st||0)+((d.stz||0)-(d.st||0))*.12;g.rotation.z=d.rzb+d.st;
  d.sh*=.9;d.fl*=.92;d.pop*=.9;const c=d.fl>.02?1-d.fl*.7:1;if(d.fl>.02||d.glow){d.f.material.color.setRGB(1,d.glow?1:c,d.glow?Math.min(1,c+.2):c);if(d.fl<=.02)d.glow=0}else if(d.ko)d.f.material.color.setRGB(.6,.52,.56);else if(T.zone==='hand'&&UI.placing&&G&&G.phase==='setup'&&T.c&&!bolehTaruh(T.c))d.f.material.color.setRGB(.4,.41,.45);/* persiapan: kartu yang belum bisa ditaruh diredupkan */else d.f.material.color.setRGB(1,1,1);   // KO: meredup
  if(d.bd)d.bd.material.color.copy(d.f.material.color);   // lencana ×N ikut redup/terang bersama kartunya
  const o=OV.get(id);if(o){o.g.position.set(g.position.x,g.position.y+.045*g.scale.x,g.position.z);o.g.scale.setScalar(g.scale.x);o.g.rotation.x=g.rotation.x;o.g.rotation.z=d.st||0}   // ikut miring & skala kartu (stage ×1.5), kalau tidak panel HP tertutup kartu
  if(T.zone==='hand'){const q=PX.get(id);if(q){q.position.z=T.z-((UI.handUp&&!UI.drag)?((1-LAY.hvis)*1.4*LAY.hs+.3):0)+tanganTurun();q.updateMatrixWorld()}}}
 updHp();cfUpdate(s);tiraiUpd(now);
 for(const k in AURA_M)AURA_M[k].opacity=.55+Math.sin(s*3)*.2;
 ZH.visible=false;slbUpd();
 sisiKita();const dzv=!!(UI.drag&&UI.drag.dz);DZ.visible=dzv;if(dzv){const[dc,dw]=dropX();DZ.position.x=dc;DZ.scale.x=dw/2.3;DZ.material.color.setHex(UI.drag.dzc||0x4dff88);DZ.material.opacity=.95+Math.sin(s*7)*.05}
 coinsUpd(s,now);stageUI(now);
 const gl=glows();RG.forEach((m,i)=>{const g=gl[i];if(!g){m.visible=false;return}m.visible=true;m.position.set(g.x,CINY,g.z);m.scale.setScalar(g.s*CINCIN);m.material.color.setHex(g.ok===4?0x38d9ff:g.ok===3?0x9bdcff:g.ok?0xfcd34d:0xfb7185);m.material.opacity=(.7+Math.sin(s*9)*.3)*(g.redup?.5:1)});
 if(CS){const i=Math.min(CS.F.length-1,((now-CS.t0)*.12)|0);coinPose(CS.F[i]);if(i>=CS.F.length-1&&!CS.done){CS.done=1;CS.res()}}   // simulasi 120 langkah/dtk
 if(LAP.visible)LAP.material.opacity=Math.min(.72,LAP.material.opacity+.06);
 if(DS){const i=Math.min(DS.F.length-1,((now-DS.t0)*.12)|0);if(DS.o){const q=Math.max(0,1-(DS.F.length-1-i)/54);DS.o.m=q*q*(3-2*q)}diePose(DS.F[i],DS.D,DS.o);if(i>=DS.F.length-1&&!DS.done){DS.done=1;DS.res()}}
 for(let i=FXL.length-1;i>=0;i--){const f=FXL[i],p=(now-f.t0)/f.dur;if(p>=1){scene.remove(f.o);FXL.splice(i,1)}else f.upd(p)}

 KT.render(now)||ren.render(scene,cam)}
requestAnimationFrame(loop);
/* --- mulai / akhir pertandingan --- */
function resetScene(){for(const o of[EFD.p,EFD.o])if(o){o.ek=o.el=undefined;o.ei=[]}EFSAMPAI=ENMULAI=ENSAMPAI=ENUSAI=0;ENBLM.clear();for(const g of M.values())scene.remove(g);for(const g of PX.values())scene.remove(g);for(const o of OV.values())scene.remove(o.g);for(const id of [...CF.keys()])cfDrop(id);M.clear();PX.clear();OV.clear();LI=new Map();DCS.forEach(m=>m.visible=false);DZ.visible=PIL[1].visible=PIL[-1].visible=false;$('tl').className='';COIN.g.visible=COIN.sh.visible=DIE.m.visible=DIE.sh.visible=false;CS=DS=null}
const botRecent=add=>{let a=[];try{a=JSON.parse(localStorage.getItem('ptcg.botRecent')||'[]')}catch(e){}if(!Array.isArray(a))a=[];   // nama deck Bot terakhir, terbaru di depan
 if(add){a=[add,...a.filter(x=>x!==add)].slice(0,3);try{localStorage.setItem('ptcg.botRecent',JSON.stringify(a))}catch(e){}}return a};
async function startBattle(list,fmt,opt){layarNyala(true);
 UI.last={list,fmt,art:opt&&opt.art,nama:opt&&opt.nama,acak:opt&&opt.acak};closeAll();resetScene();UI.placing=null;
 ['menu','pre','db'].forEach(i=>$(i).classList.remove('on'));$('end').classList.remove('on');
 document.body.classList.add('bt');
 UI.themeI=(UI.themeI+1+rnd(2))%THEMES.length;const tn=setTheme(UI.themeI);
 DEC.p=UIDEC;DEC.o={...BOT,turn:s=>botTurn(s)};
 const bd=opt?.bot||botDeck(fmt,botRecent().slice(0,2+rnd(2)));if(!opt?.bot)botRecent(bd.name);UI.last.bot=bd;say(`Arena: ${tn} · Deck Bot: ${esc(bd.name)}`,3400);   // deck Bot 2-3 pertandingan terakhir tidak diulang; Sudden Death memakai deck yang sama
 const ids=[...new Set([[list,opt&&opt.art],[bd.L]].flatMap(([L,A])=>Object.keys(L).filter(k=>CARDS[k]).flatMap(k=>[CARDS[k].img,...Object.keys((A||{})[k]||{}).map(Number)])))];for(const k of new Set([list,bd.L].flatMap(L=>Object.keys(L))))if(/energy/.test(CARDS[k]?.k))orbM(orbKey({...CARDS[k],key:k}));   // gambar bola Energi kedua deck
 let ok=0;const t0=Date.now(),tm=setInterval(()=>{if(Date.now()-t0>700)say(`Memuat gambar kartu ${ok}/${ids.length+1}…`,1200)},700);
 await Promise.race([Promise.all([BACKU,...ids.map(i=>IMG[i])].map(u=>muatGambar(u).then(()=>ok++))),sleep(30000)]);clearInterval(tm);   // semua gambar kartu kedua deck diunduh dulu (maks 30 dtk), jadi tak ada kartu kosong di tengah pertandingan
 try{await setup(list,bd.L,opt)}catch(e){console.error(e);say('⛔ Terjadi galat: '+e.message,8000)}}
function toMenu(){layarNyala(false);closeAll();document.body.classList.remove('bt');resetScene();G=null;showScr('menu')}
