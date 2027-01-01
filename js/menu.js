/* ===== MENU, PILIH DECK, SUSUN DECK ===== */
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');/* nama deck dari input user → jangan masuk innerHTML mentah */
const store={mem:null,get(){try{const v=JSON.parse(localStorage.getItem('ptcg.decks.v1')||'null');if(v){v.forEach(d=>{const art=d.art=d.art||{};for(const k in art)if(typeof art[k]==='number')art[k]={[art[k]]:d.list[k]||0};   /* format lama: satu tema untuk semua salinan */
 for(const k in d.list){const nk=!CARDS[k]&&typeof CARD_ALIAS!=='undefined'&&CARD_ALIAS[k],id=+k.slice(1);if(!nk)continue;   /* kartu lama yang kini digabung: pindahkan, gambar lamanya jadi varian */
  d.list[nk]=(d.list[nk]||0)+d.list[k];if(id!==CARDS[nk].img&&(CARDS[nk].alt||[]).includes(id))art[nk]={...art[nk],[id]:((art[nk]||{})[id]||0)+d.list[k]};delete d.list[k]}
 for(const k in d.list)if(!CARDS[k])delete d.list[k];for(const k in art){for(const id in art[k])if(!d.list[k]||!(CARDS[k].alt||[]).includes(+id)||!(art[k][id]>0))delete art[k][id];if(!Object.keys(art[k]).length)delete art[k]}});/* kartu yang sudah dihapus dari CARDS */store.mem=v;return v}}catch(e){}return store.mem||[]},set(a){store.mem=a;try{localStorage.setItem('ptcg.decks.v1',JSON.stringify(a))}catch(e){}}};
const LOCAL=/^(localhost|\[::1\])$|^(127|10|192\.168|172\.(1[6-9]|2\d|3[01]))\.|\.local$/.test(location.hostname);   // deck bawaan hanya di dev lokal (localhost, IP LAN, *.local); GitHub Pages & host lain: kosong
const BUILTIN={id:'builtin',name:'Wishlist Deck 2',list:USER_DECK,ace:'sharpedo'},BUILTIN_TERA={id:'builtin-tera',name:'Terapagos ex',list:TERA_DECK,ace:'terapagos'},BUILTIN_DRAGA={id:'builtin-draga',name:'Dragapult ex',list:DRAGA_DECK,ace:'dragapult'},BUILTINS=LOCAL?[BUILTIN,BUILTIN_TERA,BUILTIN_DRAGA]:[],isBuiltin=id=>BUILTINS.some(b=>b.id===id);
/* riwayat pertandingan pemain, hanya di perangkat ini: bahan gayaMain (js/fx.js). 100 terakhir */
const riwayat={get(){try{const v=JSON.parse(localStorage.getItem('ptcg.riwayat')||'[]');return Array.isArray(v)?v.filter(r=>r&&r.s):[]}catch(e){return[]}},set(a){try{a.length?localStorage.setItem('ptcg.riwayat',JSON.stringify(a.slice(-100))):localStorage.removeItem('ptcg.riwayat')}catch(e){}}},
 catatMain=r=>{if(UI.last&&!G.dicatat){G.dicatat=1;riwayat.set([...riwayat.get(),{w:Date.now(),d:UI.last.nama||'Deck',h:r,m:+(G.why==='menyerah'),g:G.p.tn,s:G.srg||{}}])}};
/* garis fokus kuning untuk keyboard saja: sesudah layar disentuh atau diklik tidak ada garis sampai Tab atau panah ditekan (.jari di style.css) */
addEventListener('pointerdown',()=>document.documentElement.classList.add('jari'),true);addEventListener('keydown',e=>{if(/^(Tab|Arrow)/.test(e.key))document.documentElement.classList.remove('jari')},true);
const petakSimpan=document.createElement('div');   // petak Susun Deck selama layarnya tidak tampil: di luar halaman, supaya pemantau posisi ±1.700 gambar tidak membebani pertandingan
const showScr=id=>{if(id!=='db')petakSimpan.append(...$('db-grid').childNodes);['menu','pre','db'].forEach(i=>$(i).classList.toggle('on',i===id));const f=[...$(id).querySelectorAll(id==='menu'?'#m-battle':'.b.ib')].find(e=>e.offsetParent);if(f)f.focus({preventScroll:true});if(id==='pre')pasNama()};
function seg(el,opts,cur,f){el.innerHTML='';opts.forEach(([k,l])=>{const b=document.createElement('button');b.textContent=l;b.className=k===cur?'on':'';b.setAttribute('aria-pressed',k===cur);b.onclick=()=>{f(k)};el.append(b)})}
const kePilih=()=>{PRE.fmt=PRE.fmt||'std';renderPre();showScr('pre');setTimeout(cicilDB,600)};/* layar mulai -> Pilih Deck: pudar keluar lalu pudar masuk ala layar judul TCG Pocket (ScreenFader; lamanya pilihan kita). Tirainya juga menahan ketukan ganda */
$('m-battle').onclick=()=>{if(RMO)return kePilih();if(document.querySelector('.pudar'))return;const t=document.body.appendChild(document.createElement('div'));t.className='pudar';
 t.animate([{opacity:0},{opacity:1}],{duration:200,easing:'ease-in',fill:'forwards'}).onfinish=()=>{kePilih();requestAnimationFrame(()=>requestAnimationFrame(()=>{t.animate([{opacity:1},{opacity:0}],{duration:300,easing:'ease-out',fill:'forwards'}).onfinish=()=>t.remove()}))}};if(matchMedia('(hover:hover) and (pointer:fine)').matches)$('m-battle').firstChild.textContent='Klik untuk memulai';   // mouse: "sentuh layar" tidak nyambung
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
 if(e.key==='Escape'&&!document.querySelector('.ov.on')){if($('pre').classList.contains('on'))showScr('menu');else if($('db').classList.contains('on'))keluarDB()}});
/* ----- aturan main: satu gagasan per halaman. Teks = klip assets/aturan/<nama>.mp4, direkam dari permainannya sendiri (tools/anim/rekam-aturan.mjs; rekam ulang bila tampilan arena berubah); fungsi = gambar kartu ----- */
const ATC={pika:'h18315',psy:'h16024',char:'h18294',mel:'h18295',bul:'h16488',squ:'h19149',en:'lenergy',item:'ultra',sup:'lillie',tool:'balloon',std:'h15809',ev0:'dreepy',ev1:'drakloak',ev2:'dragapult',ace:'prime'};   // kartu contoh
const akr=k=>{const d=CARDS[ATC[k]];return`<img class="kr" src="${imgOf(d)}" alt="${esc(d.ni||d.n)}" width="300" height="419">`},afg=(isi,l)=>`<figure>${isi}<figcaption>${l}</figcaption></figure>`,
 abr=(g,l,p,c='')=>`<div>${g}<span class="bd ${c}">${l}</span><p>${p}</p></div>`,asn=k=>`<div class="sn">${akr(k)}</div>`,aik=k=>`<div class="sn ik">${ic(k)}</div>`,   // satu baris: gambar, label, penjelasan
 akoin=(h,t)=>`<span class="nb"><img class="kn" src="${coinUrl(h)}" alt="${h?'sisi depan':'sisi belakang'}"> = ${t}</span>`;
const ATUR=[
 ['Ambil 6 Kartu Point','KO-kan Pokémon lawan untuk mengambil 1 Kartu Point (ex 2, Mega ex 3). Enam terambil, kamu menang. Menang juga kalau lawan kehabisan Pokémon, atau Deck-nya kosong saat harus mengambil kartu.','point'],
 ['Kenali arenanya','Hanya Pokémon Bertarung yang menyerang. Yang di Cadangan menunggu giliran maju, paling banyak 5.','arena'],
 ['Siapkan Pokémon Basic','Ambil 7 kartu. Seret satu Basic ke Bertarung, Basic lain boleh ke Cadangan. Tidak punya Basic? Kocok dan ambil 7 lagi, lalu lawan boleh menambah 1 kartu.','persiapan'],
 ['Ambil, mainkan, serang','Ambil 1 kartu, seret kartu ke Arena, lalu ketuk Pokémon Bertarung untuk menyerang. Serangan mengakhiri giliran. Yang jalan duluan belum boleh menyerang di giliran pertama.','giliran'],
 ['Sekali saja atau bebas','Energi, Supporter, Stadium, dan mundur hanya sekali tiap giliran. Sisanya boleh berkali-kali.','bt2',()=>`<section><h3>1× tiap giliran</h3>${afg(akr('en'),'Energi')}${afg(akr('sup'),'Supporter')}${afg(akr('std'),'Stadium')}${afg(`<div class="mu">${akr('char')}${akr('pika')}${ic('undo')}</div>`,'Mundur')}</section>
<section><h3>Bebas</h3>${afg(akr('char'),'Basic')}${afg(akr('mel'),'Evolusi')}${afg(akr('item'),'Item')}${afg(akr('tool'),'Tool')}</section>`],
 ['Serangan butuh Energi','Pasang Energi sesuai ikon di kiri nama serangan. Ikon bintang boleh diisi Energi apa saja.','energi'],
 ['Kelemahan: kerusakan ×2','Kalau tipe penyerang sama dengan Kelemahan di bawah kartu lawan, kerusakannya dua kali lipat.','kelemahan'],
 ['Evolusi: tumpuk kartunya','Seret kartu evolusi ke Pokémon yang cocok. Pokémon yang baru masuk harus menunggu giliranmu berikutnya.','evolusi'],
 ['Koin atau dadu','Alat yang menentukan siapa jalan duluan dipakai sampai pertandingan selesai. Dadu genap = sisi depan, ganjil = sisi belakang.','koin'],
 ['Kondisi Khusus','Koin emas atau dadu genap = sisi depan. Pindah ke Cadangan atau berevolusi menyembuhkan semuanya.','ks',()=>[['asleep','char',`Tidak bisa menyerang atau mundur. ${akoin(1,'bangun')}`],['paralyzed','psy','Tidak bisa menyerang atau mundur 1 giliran'],['confused','bul',`Saat menyerang, ${akoin(0,'gagal')} dan kena 30`],['poison','squ','Kena 10 tiap ganti giliran'],['burn','pika',`Kena 20 tiap ganti giliran. ${akoin(1,'pulih')}`]].map(([c,k,t])=>abr(asn(k),kdSvg(c)+CONDN[c],t,c)).join('')]];
/* pengenalan deck: tanpa video (user). Angka 19/32/9 = nilai tengah META_POLA.cnt, 4-4-3 = lini terbanyak di META_POLA.sh; syarat = legal() di js/engine.js */
const DEKA=[
 ['Apa itu Deck?','Deck adalah 60 kartu pilihanmu untuk bertanding. Sebelum mulai deck dikocok, lalu kamu mengambil 1 kartu tiap giliran.','dk3',()=>afg(akr('pika'),'<b>Pokémon</b>Menyerang lawan')+afg(akr('item'),'<b>Trainer</b>Mencari kartu dan membantu Pokémon')+afg(akr('en'),'<b>Energi</b>Dibutuhkan untuk menyerang')],
 ['Syarat Deck','Deck yang belum memenuhi semua syarat tidak bisa dimainkan. Ceklisnya ada di Susun Deck.','ks du',()=>abr(`<div class="sn"><img class="kr" src="${BACKU}" alt="belakang kartu"></div>`,'60 Kartu','Tidak kurang dan tidak lebih')+abr(asn('char'),'Minimal 1 Basic','Tanpa Pokémon Basic, pertandingan tidak bisa dimulai')+abr(asn('item'),'Maksimal 4','Untuk kartu yang namanya sama. Energi Dasar boleh lebih')+abr(asn('ace'),'1 ACE SPEC','Kartu istimewa bertanda ACE SPEC, paling banyak 1 di deck')],
 ['Evolusi: bawa satu keluarga','Stage 1 ditaruh di atas Basic, lalu Stage 2 di atas Stage 1. Susunan 4-4-3 ini paling sering dipakai di turnamen.','dk3',()=>afg(akr('ev0'),'<b>4 Dreepy</b>Basic')+afg(akr('ev1'),'<b>4 Drakloak</b>Stage 1')+afg(akr('ev2'),'<b>3 Dragapult ex</b>Stage 2')],
 ['Empat jenis Trainer','Supporter dan Stadium hanya sekali tiap giliran. Item dan Tool boleh berkali-kali.','ks du',()=>abr(asn('item'),'Item','Dipakai, lalu langsung dibuang')+abr(asn('sup'),'Supporter','Efeknya besar, misalnya mengambil banyak kartu')+abr(asn('std'),'Stadium','Berlaku untuk kedua pemain selama ada di arena')+abr(asn('tool'),'Tool','Dipasang di Pokémon, satu untuk tiap Pokémon')],
 ['Energi sesuai serangan','Lihat ikon di kiri nama serangan, lalu masukkan Energi tipe itu. Makin sedikit tipe Energi di deck, makin mudah menyerang.','dk3',()=>afg(akr('pika'),'<b>Voltase Mini</b>Butuh 1 Energi Listrik dan 1 Energi apa saja')+afg(akr('en'),'<b>Energi Listrik</b>Bisa untuk keduanya')],
 ['Berapa banyak tiap jenis?','Ini isi yang lazim di deck turnamen, tidak wajib diikuti. Mulai dari sini, lalu ubah setelah mencoba bermain.','dk3',()=>afg(akr('char'),'<b>19</b>Pokémon')+afg(akr('sup'),'<b>32</b>Trainer')+afg(akr('en'),'<b>9</b>Energi')],
 ['Buat deck pertamamu','Deck yang tersimpan muncul di Pilih Deck dan bisa diubah kapan saja.','ks',()=>abr(aik('plus'),'Tambah Deck','Geser ke kotak terakhir di Pilih Deck, lalu tekan Susun Deck')+abr(aik('spark'),'Deck Rekomendasi','Mengisi 60 kartu sekaligus. Kalau deck sudah berisi, tombolnya menjadi Lengkapi Otomatis')+abr(aik('save'),'Simpan Deck','Beri nama, lalu simpan')]];
const panduan=async()=>{const v=await dlg('<h2>Panduan Bermain</h2>',[[`${ic('deck')} Pengenalan Deck`,1,'ghost'],[`${ic('swords')} Pengenalan Arena`,2,'ghost'],['Tutup',0,'go',1]]);if(v)v===1?showRules(DEKA,'Pengenalan Deck'):showRules(ATUR,'Pengenalan Arena')};
function showRules(L=ATUR,nama='Aturan main'){let i=0,x=0,y=0;const n=L.length,B=$('dlg-b'),p=dlg(`<div class="atur"><h2 id="at-h" aria-live="polite"></h2><div class="at-sc"><div id="at-sc"></div></div><p id="at-d" aria-live="polite"></p>
<button class="at-c" id="at-b" aria-label="Halaman sebelumnya">${ic('chevL')}</button><button class="at-c" id="at-n" aria-label="Halaman berikutnya">${ic('chevR')}</button></div>`,[[`${ic('x')} <span>Tutup</span>`,1,'ghost at-x',1]],'atl'),
 henti=()=>{const v=B.querySelector('.at-v video');if(v){v.pause();v.removeAttribute('src');v.load()}},
 putar=()=>{const e=B.querySelector('.at-v'),v=e.firstChild,rupa=()=>{e.classList.toggle('jeda',v.paused);e.setAttribute('aria-label',v.paused?'Putar video':'Jeda video')},main=()=>v.play().catch(rupa);v.muted=true;v.onplay=v.onpause=rupa;e.onclick=()=>v.paused?main():v.pause();if(RMO)rupa();else main()},   // efek ringkas atau pemutaran ditolak: poster + tombol putar
 ke=j=>{henti();i=Math.max(0,Math.min(n-1,j));const[t,d,c,f]=L[i],u=k=>`assets/aturan/${k}`,S=$('at-sc'),lj=L[i+1];S.className=f?'at-in '+c:'';S.innerHTML=f?f():`<button class="at-v"><video src="${u(c)}.mp4" poster="${u(c)}.jpg" width="780" height="1200" muted loop playsinline></video>${ic('play')}</button>`;$('at-h').textContent=t;$('at-d').textContent=d;
  $('at-b').setAttribute('aria-disabled',!i);$('at-n').setAttribute('aria-disabled',i===n-1);if(!f)putar();if(lj&&!lj[3])new Image().src=u(lj[2])+'.jpg'};
 $('dlg').setAttribute('aria-label',nama);$('at-b').onclick=()=>ke(i-1);$('at-n').onclick=()=>ke(i+1);B.onkeydown=e=>{const s={ArrowLeft:-1,ArrowRight:1}[e.key];if(s)ke(i+s)};
 B.ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY};B.ontouchend=e=>{const t=e.changedTouches[0],dx=t.clientX-x;if(Math.abs(dx)>50&&Math.abs(dx)>1.5*Math.abs(t.clientY-y))ke(i-Math.sign(dx))};
 ke(0);$('at-n').focus({preventScroll:true});return p.then(r=>{henti();B.onkeydown=B.ontouchstart=B.ontouchend=null;return r})}
$('pre-rules').onclick=panduan;
/* ----- pilih deck: satu deck box besar di panggung gelap, deretan kotak kecil di bawahnya (KT, js/scene3d.js) ----- */
const PRE={fmt:'std',L:[],id:null};   // L: pilihan yang tampil; id: pilihan terakhir
/* Pokémon di muka kotak: ace deck bawaan, selain itu tahap akhir yang paling banyak, ex, dan paling keras serangannya */
function utamaDeck(d){if(d.ace)return d.ace;const ms=Object.keys(d.list).filter(k=>CARDS[k]&&isMon(CARDS[k])),dasar=new Set(ms.map(k=>CARDS[k].from)),nl=k=>{const c=CARDS[k];return Math.min(d.list[k],3)*100+(c.prize>1?80:0)+c.stage*60+Math.max(0,...(c.atk||[]).map(a=>a.dmg||0))/4};
 return ms.filter(k=>!dasar.has(CARDS[k].n)).sort((a,b)=>nl(b)-nl(a))[0]||ms[0]}
function rupaDeck(d,u){const n={},v=u&&(d.art||{})[u]||{},lain=Object.values(v).reduce((a,b)=>a+b,0);for(const k in d.list)if(CARDS[k]&&CARDS[k].k==='energy')n[CARDS[k].t]=(n[CARDS[k].t]||0)+d.list[k];
 return KT.rupa(Object.keys(n).sort((a,b)=>n[b]-n[a])[0]||(u?CARDS[u].type:'C'),u&&(lain&&lain>=d.list[u]?+Object.keys(v)[0]:CARDS[u].img),u&&CARDS[u].tera)}   // warna = Energi terbanyak; gambar = varian yang dipilih pemain
function renderPre(){
 seg($('pre-fmt'),Object.entries(FORMATS).map(([k,v])=>[k,k==='std'?'Standard H-I-J':'Expanded']),PRE.fmt,k=>{PRE.fmt=k;renderPre()});$('pre-fmt').style.display=FORMATS.exp?'':'none';
 const saved=store.get(),deck=d=>{const lg=legal(d.list,PRE.fmt),j=f=>Object.keys(d.list).reduce((a,k)=>a+(CARDS[k]&&f(CARDS[k])?d.list[k]:0),0);
  return{id:d.id,n:d.name,r:rupaDeck(d,utamaDeck(d)),ok:lg.ok,d,sp:[['Pokémon',j(isMon)],['Trainer',j(isTrainer)],['Energi',j(isEn)]],why:lg.ok?'':lg.n!==60?`Belum lengkap (${lg.n}/60)`:`Belum lengkap: ${(lg.cek.find(c=>!c[0])||[])[1]||''}`,main:()=>startBattle(d.list,PRE.fmt,{art:d.art,nama:d.name})}};
 PRE.L=[...saved.map(deck),...BUILTINS.map(deck),
  {id:'acak',n:'Deck Acak',r:KT.khusus('?','#ffd21f'),ok:1,sub:'Pokémon, Trainer, dan Energi diacak',main:()=>startBattle(randomDeck(PRE.fmt),PRE.fmt,{nama:'Deck Acak',acak:1})},
  {id:'susun',n:'Tambah Deck',buka:1,r:KT.khusus('+','#8b93a1'),ok:1,tb:'Susun Deck',sub:saved.length?'Buat deck baru':'Belum ada deck tersimpan',main:()=>bukaKotak()}];
 const R=$('pre-row');R.innerHTML='';KT.kosongkan();
 PRE.L.forEach((e,i)=>{const b=document.createElement('button'),k=document.createElement('canvas');b.className='kb'+(e.ok?'':' blm');b.setAttribute('aria-label',e.n+(e.ok?'':', belum lengkap'));k.setAttribute('aria-hidden','true');b.append(k);e.r.i=i;b.onclick=()=>pilihKotak(i);R.append(b);KT.kecil(k,e.r)});
 pilihKotak(Math.max(0,PRE.L.findIndex(e=>e.id===PRE.id)))}
function pilihKotak(i){const e=PRE.L[i],R=$('pre-row'),b=R.children[i],go=$('pre-go');if(!e)return;PRE.id=e.id;KT.tampil(e.r);[...R.children].forEach((x,j)=>x.setAttribute('aria-pressed',j===i));
 $('pre-nm').innerHTML=`<h3>${esc(e.n)}</h3>${e.sub?`<p>${esc(e.sub)}</p>`:''}`;$('pre-sp').innerHTML=e.sp?`<dl>${e.sp.map(([a,n])=>`<div><dt>${a}</dt><dd>${n}</dd></div>`).join('')}</dl>`:'';{const s=$('pre-st');s.disabled=!(e.d||e.buka);s.style.cursor='';s.setAttribute('aria-label',e.buka?'Buat deck baru':'Lihat isi deck '+e.n)}$('pre-why').textContent=e.why||'';pasNama();
 go.innerHTML=`${ic(e.tb?'deck':'swords')}<b>${e.tb||'Main'}</b>`;go.disabled=!e.ok;go.onclick=e.main;R.scrollTo({left:b.offsetLeft-(R.clientWidth-b.offsetWidth)/2,behavior:RMO?'auto':'smooth'})}
const preGeser=s=>{const i=PRE.L.findIndex(e=>e.id===PRE.id)+s;if(i<0||i>=PRE.L.length)return;const f=$('pre-row').contains(document.activeElement);pilihKotak(i);if(f)$('pre-row').children[i].focus({preventScroll:true})};
addEventListener('keydown',e=>{if(/^Arrow(Left|Right)$/.test(e.key)&&$('pre').classList.contains('on')&&!document.querySelector('.ov.on')&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();preGeser(e.key==='ArrowLeft'?-1:1)}});
$('pre-back').onclick=()=>showScr('menu');
/* kotak besar diketuk: kotaknya terbuka, kartunya terbang keluar, lalu mendarat di isi decknya (dbLihat). Ketuk atau tombol apa pun = lewati; Efek Ringkas = langsung pindah */
function bukaKotak(){const e=PRE.L.find(e=>e.id===PRE.id),P=$('pre');if(!e||!(e.d||e.buka)||P.classList.contains('buka'))return;if(RMO)return masukDB(e.d,1);
 const K=e.d?CLUSTERS.flatMap(([,fn])=>Object.keys(e.d.list).filter(k=>CARDS[k]&&fn(CARDS[k]))):[],img=k=>+Object.keys((e.d.art||{})[k]||{})[0]||CARDS[k].img,sisa=K.flatMap(k=>Array(e.d.list[k]-1).fill(k)),
  lewati=q=>{q.preventDefault();q.stopPropagation();if(!q.repeat)KT.lewati()};   // Enter yang ditahan tidak langsung melewati
 P.classList.add('buka');addEventListener('click',lewati,true);addEventListener('keydown',lewati,true);
 KT.buka([...K,...sisa].slice(0,12).map(img),()=>{removeEventListener('click',lewati,true);removeEventListener('keydown',lewati,true);P.classList.remove('buka');masukDB(e.d,1);if(e.d)mendarat()})}
/* kartu yang terlihat di isi deck jatuh ke tempatnya, melanjutkan kartu yang tadi terbang */
function mendarat(){const g=$('db-grid').getBoundingClientRect();let i=0;for(const m of $('db-grid').querySelectorAll('.tile.on img')){const r=m.getBoundingClientRect();if(r.top>g.bottom)break;if(r.width)m.animate([{transform:`translateY(${g.top-r.bottom-20}px) rotate(${i%2?5:-5}deg)`},{transform:'none'}],{duration:420,delay:i++*30,easing:'cubic-bezier(.2,.8,.3,1)',fill:'backwards'})}}
{const P=$('pre-st');let a=null;P.onpointerdown=e=>a=[e.clientX,e.clientY];P.onclick=e=>{if(!e.detail||a&&Math.hypot(e.clientX-a[0],e.clientY-a[1])<10&&KT.kena(e.clientX,e.clientY))bukaKotak()};   // detail 0 = Enter/Spasi
 P.onpointermove=e=>{if(e.pointerType==='mouse')P.style.cursor=PRE.id==='acak'||!KT.kena(e.clientX,e.clientY)?'':'pointer'}}
/* HP tegak: nama deck sebaris dengan jumlah kartu dan selalu utuh, tanpa "…". Satu baris dulu, lalu dua baris, hurufnya mengecil seperlunya (nama lama boleh lebih dari NAMA_MAX) */
function pasNama(){const h=$('pre-nm').firstChild;if(!h)return;h.removeAttribute('style');if(matchMedia('(min-aspect-ratio:23/20)').matches)return;
 for(const[s,n]of[[parseFloat(getComputedStyle(h).fontSize),1],[21,1],[21,2],[18,2],[15,2],[13,3]]){h.style.fontSize=s+'px';if(h.scrollWidth<=h.clientWidth&&h.offsetHeight<=s*1.12*n+2)return}
 h.style.overflowWrap='anywhere'}
addEventListener('resize',()=>{if($('pre').classList.contains('on'))pasNama()});
/* ----- susun deck ----- */
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});   // cache gambar kartu di perangkat (sw.js)
new MutationObserver(()=>{const z=$('zoom'),on=z.matches('.on.db:not(.pull):not(.out):not(.rel)');const d=$('db'),g=$('db-grid');if(d.classList.contains('zbuka')===on)return;if(on)DB.gs=g.scrollTop;d.classList.toggle('zbuka',on);
 if(!on){g.scrollTop=DB.gs||0;const t=DB.z&&$('t-'+DB.z.k);if(t)t.scrollIntoView({block:'nearest'})}}).observe($('zoom'),{attributes:true,attributeFilter:['class']});   // grid tertutup zoom: skeleton tile berhenti berdenyut (tanpa :has, yang memicu hitung ulang style seluruh dokumen tiap kelas #zoom berubah). Selama transisi buka (.rel), tarik (.pull), dan tutup (.out) grid tetap tampil: itulah yang terlihat di belakang kartu; kalau disembunyikan, yang tampak grid kosong dan tile bergeser (judul kategori kehilangan tinggi)
const SKIO=new IntersectionObserver(es=>{for(const e of es)e.target.classList.toggle('skv',e.isIntersecting)},{rootMargin:'300px 0px'});   // skeleton tile Susun Deck berdenyut hanya saat (hampir) terlihat
for(const t of['load','error'])for(const w of[document,petakSimpan])w.addEventListener(t,e=>{const i=e.target;if(!i.classList||!i.classList.contains('sk'))return;if(t==='load'){i.classList.remove('sk');return}
 const n=+(i.dataset.ulang||0),u=i.getAttribute('src').split('#')[0];if(n<6){i.dataset.ulang=n+1;setTimeout(()=>{if(i.isConnected&&i.classList.contains('sk'))i.src=u+'#u'+(n+1)},1500*2**Math.min(n,4))}},true);   // skeleton kartu hilang begitu gambar siap; gagal (sinyal lemah) = skeleton tetap + coba ulang dengan jeda
const DB={list:{},art:{},id:null,fmt:'std',shut:new Set(),shutD:new Set(),only:false,asal:'',tipe:new Set(),lain:null};   // tipe: filter yang aktif, kosong = semua; asal: isi terakhir yang tersimpan (kunciDB); list: total salinan per kartu; art: kunci kartu -> {id gambar varian lain: jumlah}, sisanya cetakan utama; shut/shutD: kategori yang dilipat di Semua kartu / Deck Anda; only: tampilan Deck Anda; lain: pencarian dan filter tampilan yang sedang tidak dibuka
const dbShut=()=>DB.only?DB.shutD:DB.shut;   // lipatan per tampilan: melipat Pokémon di Semua kartu jangan membuat rekap Deck Anda tampil tidak lengkap
const copiesByName=(n)=>Object.entries(DB.list).filter(([k])=>CARDS[k].n===n).reduce((a,[,v])=>a+v,0);
const total=()=>countDeck(DB.list);
function maxFor(k){const c=CARDS[k];if(c.k==='energy')return 60;if(c.ace){const other=Object.keys(DB.list).some(x=>DB.list[x]&&CARDS[x].ace&&x!==k);return other?0:1}return 4}
/* varian = cetakan (reprint) kartu yang sama. Batas 4 lembar dihitung per nama, jadi varian boleh dicampur (TCG Tournament Handbook §4 & §4.1.3) */
const vars=k=>[CARDS[k].img,...(CARDS[k].alt||[])];
const vCnt=(k,v)=>{const a=DB.art[k]||{};return v===CARDS[k].img?(DB.list[k]||0)-Object.values(a).reduce((s,n)=>s+n,0):a[v]||0};
const shownV=k=>DB.list[k]&&vars(k).find(v=>vCnt(k,v)>0)||CARDS[k].img;   // tile: varian pertama yang ada di deck
const canAdd=k=>{const c=CARDS[k];return total()<60&&(DB.list[k]||0)<maxFor(k)&&(c.k==='energy'||copiesByName(c.n)<4)};
const noAdd=k=>canAdd(k)?'':total()>=60?'Deck sudah penuh (60 kartu).':CARDS[k].ace?'ACE SPEC maks. 1 per deck.':'Maks. 4 kartu bernama sama per deck, termasuk varian.';   // alasan + tidak bisa (zoom dan tile grid)
/* tooltip bersama: + di tile grid (±1.700 tile: satu elemen, bukan satu per tile). Mouse: hover. HP: ketuk, hilang sendiri */
const gTip=(b,m,tap)=>{const t=$('gtip');clearTimeout(t.tm);if(!m)return gHide();t.textContent=m;t.classList.add('on');b.setAttribute('aria-describedby','gtip');
 const r=b.getBoundingClientRect(),w=t.offsetWidth,h=t.offsetHeight,top=r.top-h-8;t.style.left=Math.min(innerWidth-w-8,Math.max(8,r.left+r.width/2-w/2))+'px';t.style.top=(top<8?r.bottom+8:top)+'px';if(tap)t.tm=setTimeout(gHide,2500)};
const gHide=()=>{const t=$('gtip');clearTimeout(t.tm);t.classList.remove('on')};addEventListener('scroll',gHide,{capture:true,passive:true});
/* elemen ber-data-tip: hover mouse dan fokus keyboard di sini; ketuk di HP lewat penangan klik elemennya */
const tipEl=e=>e.target.closest&&e.target.closest('[data-tip]');
addEventListener('pointerover',e=>{const b=e.pointerType==='mouse'&&tipEl(e);if(b)gTip(b,b.dataset.tip)});addEventListener('pointerout',e=>{if(e.pointerType==='mouse'&&tipEl(e))gHide()});
addEventListener('focusin',e=>{const b=tipEl(e);if(b&&b.matches(':focus-visible'))gTip(b,b.dataset.tip)});addEventListener('focusout',e=>{if(tipEl(e))gHide()});   // posisi fixed: grid digulir = sembunyikan
const cpArt=a=>JSON.parse(JSON.stringify(a||{}));
function vAdd(k,v,d){if(d>0?!canAdd(k):!(vCnt(k,v)>0))return;
 DB.list[k]=(DB.list[k]||0)+d;if(!DB.list[k])delete DB.list[k];
 if(v!==CARDS[k].img){const a=DB.art[k]=DB.art[k]||{};a[v]=(a[v]||0)+d;if(!a[v])delete a[v];if(!Object.keys(a).length)delete DB.art[k]}
 updDB();if($('zoom').matches('.on.db'))zRender()}
/* petak ±1.700 kartu dibuat sekali lalu dipakai terus: dicicil selama di Pilih Deck (kePilih), sisanya diselesaikan renderDB. Dibuat sekaligus tiap masuk = layar membeku 0,2-0,8 dtk di akhir animasi deck box */
function* bangunDB(){
 const g=$('db-grid');let nP=0;
 for(const[name,fn]of CLUSTERS){const S=SUBS[name],sub=k=>S?S.findIndex(([t])=>t===CARDS[k].k):0,keys=Object.keys(CARDS).filter(k=>!CARDS[k].hide&&fn(CARDS[k])).sort((a,b)=>sub(a)-sub(b)||CARDS[a].img-CARDS[b].img);if(!keys.length)continue;   // urut ID kartu (gambar utama); kategori bersub-judul (SUBS) per jenis dulu
  const h=document.createElement('h3'),t=document.createElement('div'),shut=dbShut().has(name);t.className='tiles';h.className=shut?'shut':'';h.dataset.n=name;
  h.innerHTML=`<button aria-expanded="${!shut}"><span>${name}</span><span><b id="cc-${name}"></b> di deck</span>${ic('minus')}${ic('plus')}</button>`;petakSimpan.append(h,t);
  h.firstChild.onclick=()=>{const s=!h.classList.contains('shut'),y=t.getBoundingClientRect().top-g.getBoundingClientRect().top-h.offsetHeight-8;   // kategori dilipat/dibuka; isinya tetap di DOM
   h.classList.toggle('shut',s);dbShut()[s?'add':'delete'](name);h.firstChild.setAttribute('aria-expanded',!s);if(s&&y<0)g.scrollTop+=y};   // dilipat saat judulnya menempel di atas: kembali ke awal kategori, supaya kategori berikutnya langsung terlihat
  for(const[i,k]of keys.entries()){if(S&&(!i||sub(keys[i-1])!==sub(k))){const s=document.createElement('h4');s.className='dbsub';s.textContent=(S[sub(k)]||['',''])[1];t.append(s)}   // sub-judul jenis
   const c=CARDS[k],d=document.createElement('div'),nA=(c.alt||[]).length;d.className='tile';d.id='t-'+k;d.innerHTML=`<img class="sk" src="${IMG[shownV(k)]}" alt="${cname(c)}" loading="lazy" decoding="async" width="250" height="350">${nA?`<button class="skb" aria-label="${esc(cname(c))}: ${nA+1} varian" title="Varian kartu">${ic('layers')}<b>${nA+1}</b></button>`:''}<div class="ctl"><button aria-label="Kurangi ${cname(c)}" disabled>${ic('minus')}</button><span aria-live="polite">0</span><button aria-label="Tambah ${cname(c)}" aria-disabled="false">${ic('plus')}</button></div>`;
   d.querySelector('img').onclick=()=>dbZoom(k);if(nA)d.querySelector('.skb').onclick=()=>dbZoom(k);const[bm,,bp]=d.querySelectorAll('.ctl button, .ctl span');
   bm.onclick=()=>vAdd(k,shownV(k),-1);bp.onclick=()=>{const hv=matchMedia('(hover:hover)').matches;if(bp.getAttribute('aria-disabled')!=='true'){vAdd(k,shownV(k),1);if(hv&&bp.matches(':hover'))gTip(bp,noAdd(k))}else if(!hv)gTip(bp,noAdd(k),1)};   // klik yang membuat + penuh: kursor sudah di atas tombol (pointerenter tidak terpicu lagi), jadi alasan langsung tampil (rekaman user 10.51)
   bp.onpointerenter=e=>{if(e.pointerType==='mouse'&&bp.getAttribute('aria-disabled')==='true')gTip(bp,noAdd(k))};bp.onpointerleave=e=>{if(e.pointerType==='mouse')gHide()};bp.onfocus=()=>{if(bp.matches(':focus-visible')&&bp.getAttribute('aria-disabled')==='true')gTip(bp,noAdd(k))};bp.onblur=gHide;d._ada=[0,IMG[shownV(k)],false,true].join();SKIO.observe(d.firstChild);t.append(d);if(++nP%10===0)yield}}
 petakSimpan.insertAdjacentHTML('beforeend','<p class="note dbempty" hidden>Tidak ada kartu yang cocok. Ubah kata kunci atau filter.</p>')}
const petakDB=bangunDB(),cicilDB=()=>{if(!$('pre').classList.contains('on'))return;const t=performance.now();while(performance.now()-t<5)if(petakDB.next().done)return;setTimeout(cicilDB,16)};
function renderDB(){while(!petakDB.next().done);$('db-grid').append(...petakSimpan.childNodes);
 for(const i of $('db-grid').querySelectorAll('img.sk[data-ulang]')){delete i.dataset.ulang;i.src=i.getAttribute('src').split('#')[0]}   // gambar yang gagal dimuat dicoba lagi tiap masuk
 seg($('db-view'),[['','Semua kartu'],['deck','Deck Anda']],'',k=>dbPindah(!!k));dbView(DB.only&&total()>0);   // masuk lagi dengan deck kosong: kembali ke Semua kartu
 seg($('db-fmt'),[['std','Standard'],['exp','Expanded']],DB.fmt,k=>{DB.fmt=k;renderDB()});$('db-fmt').style.display=FORMATS.exp?'':'none';
 $('db-name').value=DB.name||'';namaSalah();updDB()}
/* satu-satunya jalan mengisi Susun Deck: deck tersimpan/bawaan, atau kosong (tanpa d) */
const kunciDB=()=>JSON.stringify([Object.entries(DB.list).sort(),Object.entries(DB.art).sort(),$('db-name').value.trim()]);
function bukaDeck(d){DB.list=d?{...d.list}:{};DB.art=cpArt(d&&d.art);DB.id=d?d.id:null;DB.name=d&&!isBuiltin(d.id)?d.name:'';$('db-name').value=DB.name;namaSalah();DB.asal=kunciDB();updDB()}
const masukDB=(d,lihat)=>{const g=$('db-grid');g.classList.add('awal');setTimeout(()=>g.classList.remove('awal'),350);dbBuka(false);dbCari(false);bukaDeck(d);DB.only=!!d;if(lihat)DB.shutD.clear();dbLihat(lihat&&total()?d.name:'');renderDB();showScr('db')};
/* isi deck dari Pilih Deck (nama terisi): hanya kartunya dan tombol Ubah Deck, layarnya tetap Susun Deck supaya kartu yang diketuk memakai zoom geser yang sama */
const dbLihat=n=>{$('db').classList.toggle('lihat',!!n);$('db-h').textContent=n||'Susun Deck';menuDB(false);clearTimeout(dbTm);$('db-q').value='';DB.lain=null;DB.tipe.clear();tipeSync()},isiDeck=()=>$('db').classList.contains('lihat');   // pencarian selalu mulai kosong: yang di dalam deck tidak terbawa ke Semua kartu, dan sebaliknya
$('db-ubah').onclick=()=>{dbCari(false);dbLihat('');dbView(true);$('db-back').focus({preventScroll:true})};
/* kembali ke Pilih Deck; perubahan yang belum disimpan tidak hilang diam-diam */
async function keluarDB(){if(total()&&kunciDB()!==DB.asal&&!await dlg('<h2>Keluar tanpa menyimpan?</h2><p>Perubahan di deck ini belum disimpan dan akan hilang.</p>',[['Keluar',1,'atk'],['Lanjut menyusun',0,'ghost',1]]))return;
 if(DB.id)PRE.id=DB.id;kePilih()}
/* zoom susun deck: carousel kartu (urutan grid yang tampil), pilih varian, jumlah per varian; scroll/geser di kartu tengah = info efek */
function dbZoom(k,v){if(zOut)zEnd();const z=$('zoom'),open=z.matches('.on.db'),inf=open&&z.classList.contains('info'),r=!open&&!RMO&&$('t-'+k)?.querySelector('img')?.getBoundingClientRect();DB.z={k,v:v||shownV(k)};
 zoomCard({...CARDS[k],img:DB.z.v},1);z.classList.add('db');z.classList.toggle('info',inf);if(inf)zFit();$('zside').scrollTop=0;crSync(open);zRender();
 const t=$('t-'+k);if(t)t.scrollIntoView({block:'nearest'});if(!open){$('zx').focus({preventScroll:true});if(r)zFly(r,1)}}
function zRender(){const{k,v}=DB.z,c=CARDS[k],n=vCnt(k,v),vs=vars(k);
 $('zvar').innerHTML=vs.length>1?vs.map((id,i)=>{const q=vCnt(k,id),l=(c.altl||{})[id];return`<button data-v="${id}" class="${id===v?'on':''}" aria-pressed="${id===v}" aria-label="Varian ${i+1}${l?', '+esc(l):''}${q?`, ${q} di deck`:''}"${l?` title="${esc(l)}"`:''}>Varian ${i+1}${q?`<b>${q}</b>`:''}</button>`}).join(''):'';
 const no=noAdd(k);
 $('zn').textContent=n;$('zmin').disabled=!n;$('zplus').setAttribute('aria-disabled',!!no);$('ztip').textContent=no;if(!no)$('ztip').classList.remove('on');$('zdk').innerHTML=$('db').classList.contains('lihat')?`<b>${DB.list[k]}</b> lembar di deck`:`<b>${total()}/60</b> kartu di deck`;zNav();   // + tidak memakai disabled: tombol mati tidak menerima hover/tap, padahal alasannya harus bisa dibaca (user 2026-11-22)
 const s=$('zvar').querySelector('.on');if(s)s.scrollIntoView({block:'nearest',inline:'nearest'})}
$('zvar').onclick=e=>{const b=e.target.closest('button');if(!b)return;DB.z.v=+b.dataset.v;crSync(true);zRender()};
$('zmin').onclick=()=>vAdd(DB.z.k,DB.z.v,-1);
$('zplus').onclick=()=>{const t=$('ztip');if($('zplus').getAttribute('aria-disabled')!=='true')return vAdd(DB.z.k,DB.z.v,1);if(matchMedia('(hover:hover)').matches)return;t.classList.add('on');clearTimeout(t.tm);t.tm=setTimeout(()=>t.classList.remove('on'),2500)};   // + yang tidak bisa: ketuk = tampilkan alasan (HP tidak punya hover)
$('zprev').onclick=()=>crStep(-1);$('znext').onclick=()=>crStep(1);
const zInfo=on=>{if(on&&!$('zoom').classList.contains('info')){zFit();CR.wh=null;if(CR.raf)crSnap(0)}$('zoom').classList.toggle('info',on);zNav()};   // info terbuka = kartu terkunci (permintaan user): sisa putaran roda tidak boleh memindah kartu
const zNav=()=>{const inf=$('zoom').classList.contains('info');$('zprev').disabled=inf||CR.i<=0;$('znext').disabled=inf||CR.i>=CR.keys.length-1};   // ‹ › (juga panah kiri/kanan keyboard, yang menekan tombol ini) mati selama info terbuka   // panel diukur hanya saat akan tampil: mengukur saat buka zoom / geser kartu dengan info tertutup = tata letak paksa yang membuat animasi tersendat
/* carousel: versi sendiri dari prototipe inertia-scroll jhey.dev dengan setelan user (snap, damping 50, flick 1; coverflow perspective 800, depth 80, rotate 0; skala .4 dan pudar 1.1 = kartu samping kecil dan gelap).
   Track digerakkan transform dan hanya indeks ±3 yang punya elemen, karena daftar bisa 1.500+ kartu. pos/tgt dalam px, satu kartu = CR.step.
   Zona: kartu tengah = periksa (tahan = holo, roda vertikal = info / tarik untuk menutup); di luar itu = jelajah (seret/lempar, roda horizontal atau Shift+roda, klik kartu samping). Roda vertikal tidak pernah menjelajah */
const CR={el:$('ztrack'),keys:[],sl:new Map(),i:0,pos:0,tgt:0,v:0,raf:0,t:0,W:0,step:1,pd:null,drag:null,wh:null,cap:null};
const crMv=on=>$('zoom').classList.toggle('mv',on);   // #zoom.mv = sedang digeser lewat seret/roda: tombol memudar sampai carousel diam (‹ ›, panah keyboard, klik kartu samping tidak memudarkan)
const crClamp=i=>Math.min(CR.keys.length-1,Math.max(0,i)),crDamp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt)),crIdle=()=>!CR.raf&&!CR.drag;
function crSize(){CR.W=CR.el.clientWidth;CR.step=CR.W+Math.max(12,CR.W*.04);CR.pos=CR.tgt=CR.i*CR.step;CR.v=0;crDraw()}
function crOpen(k){const ks=[...$('db-grid').querySelectorAll('.tile')].filter(t=>!t.hidden&&t.offsetParent).map(t=>t.id.slice(2));   // daftar = tile yang tampil sekarang (filter ikut, kategori yang dilipat tidak)
 CR.keys=ks.includes(k)?ks:[k];CR.i=CR.keys.indexOf(k);CR.sl.forEach(e=>e.remove());CR.sl.clear();CR.pd=CR.drag=CR.wh=null;crMv(false);crSize();zWBack();removeEventListener('wheel',zWEat,true);zW.t=performance.now();zWL(0)}   // aliran roda yang sudah berjalan saat zoom dibuka (sisa gulir grid) diabaikan: tidak menutup, tidak menjelajah
function crSync(open){const k=DB.z.k;if(!open)crOpen(k);else if(CR.keys[CR.i]!==k){const i=CR.keys.indexOf(k);if(i<0)crOpen(k);else crGo(CR.i=i)}
 const im=CR.sl.get(CR.i)?.querySelector('img');if(im&&im.getAttribute('src')!==IMG[DB.z.v]){im.classList.add('sk');im.src=IMG[DB.z.v]}}   // slide aktif menampilkan varian yang dipilih
function crDraw(){const{el,sl,keys,step,W}=CR,c=Math.round(CR.pos/step),half=(innerWidth+W)/2;
 for(const[i,e]of sl)if(Math.abs(i-c)>3){e.remove();sl.delete(i)}
 for(let i=Math.max(0,c-3);i<=Math.min(keys.length-1,c+3);i++){let e=sl.get(i);const k=keys[i];
  if(!e){e=document.createElement('div');e.className='zs';e.dataset.i=i;e.innerHTML=`<div class="zc"><img class="sk" draggable="false" alt="${esc(cname(CARDS[k]))}" src="${IMG[i===CR.i&&DB.z.k===k?DB.z.v:shownV(k)]}"></div>`;el.append(e);sl.set(i,e)}
  const d=i*step-CR.pos,a=Math.min(1,Math.abs(d)/half),pf=800/(800+80*a),o=Math.max(0,1-1.1*a);   // coverflow 2D: makin jauh dari tengah makin kecil, rapat ke tengah, dan gelap. Gelap lewat brightness (kartu tetap pekat, tekstur latar tidak tembus); opacity hanya untuk yang hampir keluar layar
  e.style.transform=`translate3d(${(d*pf).toFixed(2)}px,0,0) scale(${(pf*(1-.4*a)).toFixed(4)})`;e.style.opacity=Math.min(1,o/.2).toFixed(3);e.style.filter=o<.995?`brightness(${o.toFixed(3)})`:'';e.style.visibility=o>.04?'':'hidden';e.style.zIndex=Math.round(100-40*a);   // kartu yang sudah tak terlihat jangan bisa diklik
  e.classList.toggle('act',i===CR.i);e.setAttribute('aria-hidden',i!==CR.i)}}
const crSnap=v=>{CR.tgt=crClamp(Math.round((CR.tgt+v)/CR.step))*CR.step;CR.v=0};   // flick 1: sasaran = posisi + kecepatan x 1 dtk, dibulatkan ke kartu
const crRun=()=>{if(!CR.raf){CR.t=performance.now();CR.raf=requestAnimationFrame(crTick)}};
const crGo=i=>{CR.tgt=crClamp(i)*CR.step;crRun()},crStep=d=>crGo(Math.round(CR.tgt/CR.step)+d);
function crTick(t){if(!$('zoom').matches('.on.db:not(.out)')){CR.raf=0;CR.pd=CR.drag=CR.wh=null;crMv(false);return}   // zoom ditutup saat bergerak: berhenti, jangan sampai dbZoom membukanya lagi
 const dt=Math.min((t-CR.t)/1e3,1/30),end=(CR.keys.length-1)*CR.step,w=CR.wh;CR.t=t;
 if(w&&!CR.drag&&t-w.t>60){CR.wh=null;crSnap(w.v*.5*w.fl);if(Math.round(CR.tgt/CR.step)===w.i&&Math.abs(w.sum)>=w.min)CR.tgt=crClamp(w.i+Math.sign(w.sum))*CR.step}   // putaran roda selesai: minimal pindah 1 kartu
 const rb=CR.drag?5:30;if(CR.tgt<0)CR.tgt=crDamp(CR.tgt,0,rb,dt);else if(CR.tgt>end)CR.tgt=crDamp(CR.tgt,end,rb,dt);   // karet di ujung daftar
 CR.pos=CR.drag||RMO?CR.tgt:crDamp(CR.pos,CR.tgt,50,dt);
 const i=crClamp(Math.round(CR.tgt/CR.step));if(i!==CR.i){CR.i=i;dbZoom(CR.keys[i])}   // info, varian, jumlah ikut kartu sasaran
 const done=!CR.drag&&!CR.wh&&CR.tgt>-.1&&CR.tgt<end+.1&&Math.abs(CR.pos-CR.tgt)<.15;if(done){CR.pos=CR.tgt;crMv(false)}crDraw();CR.raf=done?0:requestAnimationFrame(crTick)}
function crWheel(d,min,fl){const now=performance.now(),w=CR.wh||(CR.wh={i:Math.round(CR.tgt/CR.step),sum:0,v:0,t:0,min,fl}),dt=(now-w.t)/1e3;   // fl = pakai proyeksi kecepatan (flick) saat putaran selesai
 w.v=w.t&&dt>0&&dt<.2?w.v+(d/dt-w.v)*.5:d/.11;w.t=now;w.sum+=d;if(!CR.raf)CR.tgt=CR.pos;CR.tgt+=d;crMv(true);crRun()}
const crEat=e=>{e.stopPropagation();e.preventDefault()};
const crMid=e=>{const m=CR.el.getBoundingClientRect();return e.clientX>=m.left&&e.clientX<=m.right&&e.clientY>=m.top&&e.clientY<=m.bottom};   // zona tengah = kotak kartu tengah di layar, bukan slide aktif: saat bergerak slide aktif bisa masih di samping
const crStop=()=>{cancelAnimationFrame(CR.raf);CR.raf=0;CR.wh=null;CR.v=0;CR.pos=CR.tgt=CR.i*CR.step;crMv(false);crDraw()};
function crUp(e){if(e.type==='lostpointercapture'&&e.target!==CR.cap)return;   // sentuh: capture bawaan di gambar ikut lepas saat capture dipindah, itu bukan jari diangkat
 clearTimeout(HL.tm);HL.tm=0;if(HL.to){HL.to=0;$('zoom').classList.remove('hold')}
 const p=CR.pd;if(!p||p.id!==e.pointerId)return;CR.pd=null;if(!p.on)return;if(p.on===2)return zPullEnd(e,p);   // belum jadi seret: biarkan klik biasa (kartu samping = lompat, latar = tutup)
 CR.drag=null;crSnap(e.timeStamp-p.t>80?0:CR.v*.5);crRun();
 addEventListener('click',crEat,{capture:true,once:true});requestAnimationFrame(()=>requestAnimationFrame(()=>removeEventListener('click',crEat,true)))}   // klik sisa seret jangan menutup zoom
$('zoom').addEventListener('pointerdown',e=>{const z=$('zoom');if(e.button||!z.classList.contains('db')||z.classList.contains('pull')||z.classList.contains('info')||HL.to||CR.pd||e.target.closest('button,#zside,#zdb'))return;   // info terbuka: tidak ada seret carousel
 const act=e.target.closest('.zs.act'),touch=e.pointerType==='touch';
 if(act&&CR.raf&&crMid(e))crStop();   // menekan kartu tengah saat sisa gerak/momentum: hentikan di kartu itu supaya holo tetap seketika
 if(act&&crIdle()&&!z.classList.contains('info')){HL.r=act.getBoundingClientRect();hlAim(e);   // kartu tengah yang diam: holo. Mouse seketika; sentuh setelah diam 130 md
  if(!touch)return hlGo(act,e.pointerId);HL.tm=setTimeout(hlGo,130,act,e.pointerId)}
 CR.pd={id:e.pointerId,x:e.clientX,x0:e.clientX,y0:e.clientY,t:e.timeStamp,on:0}});
$('zoom').addEventListener('pointermove',e=>{if(HL.to)return hlAim(e);const p=CR.pd;if(!p||p.id!==e.pointerId)return;if(HL.tm)hlAim(e);
 if(!p.on){const ax=Math.abs(e.clientX-p.x0),ay=Math.abs(e.clientY-p.y0);if(Math.max(ax,ay)<=(e.pointerType==='touch'?10:8))return;
  clearTimeout(HL.tm);HL.tm=0;if(ay>ax){if(e.pointerType==='touch'&&e.clientY>p.y0&&!$('zoom').classList.contains('info'))return zPullGo(e,p);CR.pd=null;return}   // gerak vertikal bukan seret carousel. HP: ke bawah = tarik untuk menutup, ke atas = buka info (touchend)
  p.on=1;zT=null;CR.drag=p;CR.wh=null;CR.v=0;CR.tgt=CR.pos;p.x=e.clientX;p.t=e.timeStamp;(CR.cap=$('zoom')).setPointerCapture(p.id);crMv(true);return crRun()}
 if(p.on===2)return zPullMv(e,p);const dx=e.clientX-p.x,dt=(e.timeStamp-p.t)/1e3;CR.tgt-=dx;if(dt>0&&dt<.1)CR.v+=(-dx/dt-CR.v)*.4;p.x=e.clientX;p.t=e.timeStamp;e.preventDefault()});
/* HP: tarik kartu ke bawah untuk menutup. Kartu ikut jari dan sedikit mengecil; latar, tombol, dan kartu samping memudar sebanding jarak (--zp 0..1, css #zoom.pull).
   Dilepas cukup jauh atau dilempar ke bawah: kartu meluncur turun sambil hilang lalu zoom tertutup. Kurang dari itu: kembali ke tengah. Gerak sesudah dilepas = transisi css (.rel) */
let zPT=0;
const zPullSet=(y,k,o=1)=>{const s=$('zoom').style;s.setProperty('--zy',y.toFixed(1)+'px');s.setProperty('--zp',k.toFixed(3));s.setProperty('--zop',o)};
function zPullGo(e,p){clearTimeout(zPT);$('zoom').classList.remove('rel');p.on=2;p.ys=p.y0+10;p.h=[[p.t,p.y0],[e.timeStamp,e.clientY]];p.y=e.clientY;zT=null;   // dihitung dari titik sentuh + ambang: lemparan cepat (gerak pertama sudah jauh) tidak kehilangan jarak dan kecepatannya
 (CR.cap=$('zoom')).setPointerCapture(p.id);$('zoom').classList.add('pull');const y=Math.max(0,p.y-p.ys);zPullSet(y,Math.min(1,y/(innerHeight*.35)))}
function zPullMv(e,p){const h=p.h;h.push([e.timeStamp,e.clientY]);while(h.length>2&&e.timeStamp-h[0][0]>100)h.shift();p.y=e.clientY;   // titik 100 md terakhir: kecepatan lempar
 const y=Math.max(0,p.y-p.ys);zPullSet(y,Math.min(1,y/(innerHeight*.35)));e.preventDefault()}
function zPullEnd(e,p){const y=Math.max(0,p.y-p.ys),[t0,y0]=p.h[0],[t1,y1]=p.h[p.h.length-1],v=e.timeStamp-t1>80?0:t1>t0?(y1-y0)/((t1-t0)/1e3):y1>y0?1e4:0,shut=e.type!=='pointercancel'&&(y>innerHeight*.18||v>700&&y>16);zPullFin(shut,y,v)}   // jari sempat diam sebelum diangkat: tidak dihitung lemparan
function zPullFin(shut,y,v){const z=$('zoom');   // lepas tarikan (sentuh dan roda): meluncur turun lalu tutup, atau kembali ke tengah
 if(RMO){if(shut)zEnd();else{z.classList.remove('pull');z.style.cssText=''}return}   // gerak dikurangi: langsung, tanpa luncuran
 z.classList.add('rel');if(shut){z.classList.add('out');zPullSet(y+Math.max(140,Math.min(v*.2,innerHeight*.5)),1,0);zOut=setTimeout(zEnd,280)}   // zOut: dbZoom saat masih meluncur menyelesaikan tutupnya dulu
 else{zPullSet(0,0);zPT=setTimeout(()=>z.classList.remove('pull','rel'),300)}}
/* desktop: roda/trackpad arah "tarik ke bawah" (deltaY<0) di kartu tengah = tarik untuk menutup. Satu aliran roda (event berjeda <200 md) = satu langkah:
   aliran yang dimulai saat info terbuka, carousel bergerak, holo ditahan, atau sebelum zoom dibuka tidak pernah menarik (sisa inersia trackpad tidak boleh menutup info lalu zoom sekaligus) */
const zW={t:0,m:1,lk:0,pk:0,fl:0,ar:0,pv:0,d:'',p:0,y:0,n:0,x:0,v:0,tm:0};   // t = event terakhir, m 2 = aliran boleh menarik, 1 = tidak boleh menarik, 0 = aliran dari sebelum zoom dibuka, lk = waktu dikunci, pk/fl/ar/pv = puncak, sudah turun, usapan baru terdeteksi, besar event sebelumnya; d = perangkat aliran, p = sedang menarik, y = jarak, n = jumlah event/takik, x/v = total |dX|/|dY| selama tarikan
const zWL=m=>{zW.m=m;zW.lk=performance.now();zW.pk=zW.fl=zW.ar=0};
const jenisRoda=e=>e.deltaMode===1||e.deltaX===0&&e.wheelDeltaY&&Math.abs(e.wheelDeltaY)%120===0&&e.wheelDeltaY!==-3*e.deltaY?'mouse':'trackpad';   // shortcut: trik umum yang belum diukur di perangkat user, setel dari tools/anim/roda-cek.html. Ragu = trackpad (trackpad terbaca mouse = tertutup terlalu cepat)
const zWBack=()=>{clearTimeout(zW.tm);zW.p=0;if($('zoom').matches('.on.db.pull:not(.out)'))zPullFin(false,0,0)};
const zWRise=g=>{if(!zW.fl){zW.pk=Math.max(zW.pk,g);zW.fl=g<zW.pk*.5}else if(g>zW.pv*1.25+1)zW.ar=1;zW.pv=g};   // usapan baru di tengah sisa inersia (tanpa jeda): inersia hanya meluruh, usapan baru mulai kecil lalu membesar. Sudah turun ke separuh puncak lalu naik lagi = jari mengusap lagi
const zWEat=e=>{const t=e.timeStamp,s=Math.sign(e.deltaY);zWRise(Math.abs(e.deltaX)+Math.abs(e.deltaY));
 if(t-zW.t>200||zW.ar||s&&s!==zW.s||t-zW.lk>1000)return removeEventListener('wheel',zWEat,true);zW.t=t;e.preventDefault()};   // sisa usapan yang menutup zoom jangan menggulir grid (rekaman user). Lepas saat jeda, usapan baru, arah berbalik, atau 1 dtk: penelan versi pertama hanya lepas saat jeda, jadi menelan semua gulir grid
function zWPull(e){const z=$('zoom'),H=innerHeight,ms=zW.d==='mouse';clearTimeout(zW.tm);clearTimeout(zPT);if(!zW.p){zW.p=1;zW.y=zW.n=zW.x=zW.v=0}zW.n++;
 if(ms){if(e.deltaY>0)return zWBack();zW.y=H*.06}else zW.y=Math.max(0,zW.y-e.deltaY*(e.deltaMode===1?100/3:e.deltaMode===2?100:1));   // mouse: hitung takik, bukan piksel (takik Mac 4 px dan Windows 100 px sama-sama 1). Trackpad: ikut 1:1
 const y=ms?zW.y:Math.max(0,zW.y-10),shut=zW.n>1&&(ms||y>=H*.12);   // zona mati 10 px. Takik ke-2 dalam satu putaran, atau tarikan 12% tinggi layar = tutup. Satu event tidak pernah menutup
 if(y&&(!z.classList.contains('pull')||z.classList.contains('rel')!==ms)){z.classList.add('pull');z.classList.toggle('rel',ms)}   // .pull baru sesudah zona mati (sentuhan kecil tidak membuka-tutup grid). Mouse: takik meluncur halus; trackpad ikut tanpa transisi
 if(shut){zW.p=0;zWL(1);zW.s=Math.sign(e.deltaY)||-1;addEventListener('wheel',zWEat,{capture:true,passive:false});return zPullFin(true,y,0)}
 if(z.classList.contains('pull'))zPullSet(y,Math.min(1,y/(H*.35)));zW.tm=setTimeout(zWBack,ms?250:200)}   // aliran berhenti sebelum ambang: kembali ke tengah
/* buka/tutup dari/ke tile-nya di grid (shared element): #ztrack di-transform supaya tepat menimpa gambar tile (--fx/--fy/--fs), latar dan tombol pudar (#zoom.fly).
   Buka: mulai di tile lalu transisi ke tengah. Tutup (closeZoom): transisi ke tile. Tile tidak terlihat: skala + pudar di tempat */
let zFT=0;
function zFly(r,enter){const z=$('zoom'),s=z.style,m=CR.el.getBoundingClientRect(),ok=r&&r.width>0&&r.bottom>0&&r.top<innerHeight;   // m = kartu tengah tanpa transform
 s.setProperty('--fx',ok?(r.left+r.width/2-m.left-m.width/2).toFixed(1)+'px':'0px');s.setProperty('--fy',ok?(r.top+r.height/2-m.top-m.height/2).toFixed(1)+'px':'0px');
 s.setProperty('--fs',ok?(r.width/m.width).toFixed(4):'.94');s.setProperty('--fo',ok?1:0);clearTimeout(zFT);
 if(!enter)return z.classList.add('rel','fly');z.classList.add('fly','nt');z.offsetWidth;z.classList.remove('fly','nt');z.classList.add('rel');zFT=setTimeout(()=>z.classList.remove('rel'),320)}   // titik awal (di tile) dipasang tanpa transisi (.nt) lalu dihitung (offsetWidth), baru transisi ke tengah. Tanpa .nt tombol yang sudah punya transisi ikut memudar lalu berbalik, jadi tampak penuh sejak awal
for(const n of['pointerup','pointercancel','lostpointercapture'])$('zoom').addEventListener(n,crUp);   // lepas, batal, atau zoom ditutup
CR.el.addEventListener('click',e=>{const s=e.target.closest('.zs');if(s&&!s.classList.contains('act')&&!$('zoom').classList.contains('info'))crGo(+s.dataset.i)});
addEventListener('resize',()=>{if($('zoom').matches('.on.db'))crSize()});
$('zoom').addEventListener('wheel',e=>{const z=$('zoom');if(!z.classList.contains('db'))return;const t=e.timeStamp,inf=z.classList.contains('info');
 const nw=t-zW.t>200,g=Math.abs(e.deltaX)+Math.abs(e.deltaY);if(nw)zW.d=jenisRoda(e);else if(zW.d==='mouse'&&jenisRoda(e)!=='mouse')zW.d='trackpad';   // aliran baru = jeda >200 md. Mouse hanya dari event pertama aliran; boleh turun ke trackpad, tidak pernah naik
 if(zW.m<2)zWRise(g);else zW.pv=g;
 if(!zW.p&&(nw||zW.m<2&&t-zW.lk>(zW.ar?700:1500)))zWL(inf||HL.to||!crIdle()||z.matches('.out,.fly')?1:2);zW.t=t;   // lepas kunci (rekaman user 2026-11-22: tanpa ini kunci tidak pernah lepas): jeda, usapan baru + 0,7 dtk, atau 1,5 dtk. Pengaman 1,5 dtk: inersia 0,967/frame dari 30-60 px/frame sudah tak sanggup menempuh 97-118 px (zona mati + 12% layar) sesudah 1,0-1,45 dtk
 if(HL.to||!zW.m||z.classList.contains('out'))return e.preventDefault();   // holo ditahan: carousel dibekukan (momentum trackpad masih datang). Aliran dari sebelum zoom dibuka, atau sedang meluncur keluar: abaikan
 const ax=Math.abs(e.deltaX),ay=Math.abs(e.deltaY),hor=ax>ay||e.shiftKey,zv=e.target.closest('#zvar');
 if(zW.p){zW.x+=ax;zW.v+=ay;if(!e.shiftKey&&(zW.x<=10||zW.x<=zW.v)){e.preventDefault();if(e.deltaY)zWPull(e);return}zWBack();zWL(1)}   // sedang menarik: ikut tarikan. Batal hanya bila total gerak samping >10 px dan melebihi gerak vertikal (satu event miring di usapan vertikal tidak membatalkan)
 if(zv){if(!hor){zv.scrollLeft+=e.deltaY;e.preventDefault()}return}   // roda mouse biasa menggeser baris varian
 if(inf){const inP=e.target.closest('#zside');   // info terbuka: kartu terkunci, roda/trackpad tidak menggeser carousel. Roda ke atas di panel/kartu menutup info
  if(!hor&&inP&&(e.deltaY>0||$('zside').scrollTop>0))return;   // panel yang (jarang) masih perlu gulir: gulir isinya dulu
  e.preventDefault();if(!hor&&e.deltaY<0&&(inP||crMid(e))){zInfo(false);zWL(1)}return}   // sisa aliran ini tidak boleh lanjut menutup zoom
 if(!hor&&(e.target.closest('#zside')||crMid(e))){e.preventDefault();if(e.deltaY<0){if(zW.m===2&&crMid(e))zWPull(e)}else if(e.deltaY>0){zInfo(true);zWL(1)}return}   // kartu tengah: deltaY>0 = info, deltaY<0 (dua jari turun di trackpad, seperti tarik ke bawah) = tutup zoom
 if(!hor){e.preventDefault();if(e.deltaY<0&&zW.m===2)return zWPull(e);return zWL(1)}   // gulir atas-bawah di luar kartu tengah tidak menjelajah (inersia trackpad melompati puluhan kartu). Dua jari turun / 2 takik mouse di mana saja = tutup (pilihan A user 2026-11-22; mouse ganti kartu lewat klik samping, ‹ ›, panah, Shift+roda)
 const d=(ax>ay?e.deltaX:e.deltaY)*(e.deltaMode===1?100/3:e.deltaMode===2?100:1),nk=ay>=ax||e.shiftKey,u=CR.step/100;if(Math.abs(d)<.5)return;
 e.preventDefault();nk?crWheel(d*u,3.5*u,0):crWheel(d,30,1)},{passive:false});   // Shift+roda (gaya mouse): 100 px = 1 kartu dan takik kecil pun pindah 1 kartu. Geser horizontal trackpad: ikut jari 1:1 lalu snap
let zT=null;$('zoom').addEventListener('touchstart',e=>{zT=$('zoom').classList.contains('db')&&e.target.closest('.zs.act,#zside')?[e.touches[0].clientY,$('zside').scrollTop]:null},{passive:true});
$('zoom').addEventListener('touchend',e=>{if(!zT)return;const dy=e.changedTouches[0].clientY-zT[0];if(dy<-40)zInfo(true);else if(dy>40&&zT[1]<=0)zInfo(false);zT=null});   // info tertutup: geser ke bawah = tarik untuk menutup (zPullGo)
addEventListener('keydown',e=>{if(!$('zoom').matches('.on.db')||e.ctrlKey||e.metaKey||e.altKey||HL.to&&e.key!=='Escape')return;   // G kosong di layar ini, jadi Escape dari ui.js tidak berlaku
 const f={Escape:closeZoom,ArrowLeft:()=>$('zprev').click(),ArrowRight:()=>$('znext').click(),ArrowDown:()=>zInfo(true),ArrowUp:()=>zInfo(false)}[e.key];if(f){e.preventDefault();f()}});
/* holo per rarity: tekan-tahan kartu tengah. Tiga lapisan .hl dipindah ke kartu aktif saat holo mulai; selama ditahan (#zoom.hold) tombol dan kartu lain memudar.
   --mx/--my = posisi pointer di kartu (0..1), --o = kuat efek (0..1); tampilannya per rarity ada di css (data-r dari js/rar.js) */
const HL={el:null,ly:[...$('zleft').querySelectorAll('.hl')],x:.5,y:.5,tx:.5,ty:.5,o:0,to:0,raf:0,tm:0};
function zHolo(L){const{k,v}=DB.z,c=CARDS[k];if(HL.el&&HL.el!==L)HL.el.style.setProperty('--o',0);HL.el=L;L.append(...HL.ly);
 L.dataset.r=RAR[v]||'';L.dataset.f=c.k==='pokemon'?c.stage?'v':'p':isEn(c)?'e':'t';L.style.setProperty('--img',`url("${new URL(IMG[v],location.href).href}")`)}
function hlTick(){const h=HL,s=h.el.style;h.x+=(h.tx-h.x)*.2;h.y+=(h.ty-h.y)*.2;h.o+=(h.to-h.o)*.14;if(!h.to&&h.o<.004)h.o=0;
 s.setProperty('--mx',h.x.toFixed(4));s.setProperty('--my',h.y.toFixed(4));s.setProperty('--o',h.o.toFixed(3));h.raf=h.o||h.to?requestAnimationFrame(hlTick):0}
const hlAim=e=>{const r=HL.r;HL.tx=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width));HL.ty=Math.min(1,Math.max(0,(e.clientY-r.top)/r.height))};
function hlGo(act,pid){HL.tm=0;CR.pd=null;zT=null;zHolo(act.firstChild);HL.to=1;$('zoom').classList.add('hold');(CR.cap=act).setPointerCapture(pid);if(!HL.raf)hlTick()}   // zT=null: tahan bukan geser, jangan buka info saat dilepas
/* saring tile tanpa membuat ulang (ribuan kartu): cari nama/serangan/Ability dan tipe. Tampilan Deck Anda (DB.only) menyaring di dalam deck itu saja, dengan pencarian dan filternya sendiri (DB.lain) supaya kata kunci dari Semua kartu tidak membuat deck tampak kurang; kategori bisa dilipat, lipatannya terpisah dari Semua kartu (dbShut) */
const SRCH={};const srch=k=>SRCH[k]||(SRCH[k]=(()=>{const c=CARDS[k];return[c.ni,c.n,...(c.atk||[]).map(a=>a.n),c.ab?c.ab.n:''].join(' ').toLowerCase()})());
const tipeKena=(c,t)=>t==='T'?isTrainer(c):t==='E'?isEn(c):c.k==='pokemon'&&c.type===t,tipeAda=t=>!DB.only||Object.keys(DB.list).some(k=>DB.list[k]>0&&tipeKena(CARDS[k],t));   // Deck Anda: hanya tipe yang ada di deck
function dbFilter(){const only=DB.only,kosong=only&&!total(),q=$('db-q').value.trim().toLowerCase(),T=[...DB.tipe];let n=0;$('db').classList.toggle('kosong',kosong);$('db-q').disabled=$('db-t').disabled=kosong;
 for(const h of $('db-grid').querySelectorAll('h3')){const box=h.nextElementSibling;let v=0;
  for(const d of box.querySelectorAll('.tile')){const k=d.id.slice(2),c=CARDS[k],ok=(!q||srch(k).includes(q))&&(!T.length||T.some(t=>tipeKena(c,t)))&&(!only||DB.list[k]>0);d.hidden=!ok;if(ok)v++}
  for(const s of box.querySelectorAll('.dbsub')){let e=s.nextElementSibling,any=false;while(e&&e.tagName!=='H4'){if(!e.hidden)any=true;e=e.nextElementSibling}s.hidden=!any}
  h.hidden=box.hidden=!v;n+=v}
 const isi=!!(q||T.length);$('db-cb').classList.toggle('isi',isi);$('db-mb').classList.toggle('isi',isi);$('db-mb').setAttribute('aria-label','Menu deck'+(isi?', pencarian sedang aktif':''));
 const e=$('db-grid').querySelector('.dbempty');if(e){e.hidden=n>0;e.textContent=kosong?'Deck masih kosong. Buka Semua kartu, lalu tekan + pada kartu.':'Tidak ada kartu yang cocok. Ubah kata kunci atau filter.'}}
const dbAtas=()=>{$('db-grid').scrollTop=0};   // hasil cari dan filter selalu mulai dari atas, walau daftarnya sudah digulir
let dbTm=0;$('db-q').addEventListener('input',()=>{clearTimeout(dbTm);dbTm=setTimeout(()=>{dbFilter();dbAtas()},120)});   // menunggu jeda mengetik: tiap saringan menata ulang ±2.000 petak
/* HP: lingkaran cari melebar jadi isian + Filter; diketuk lagi (atau Escape) menciut, kata kunci dan filternya tetap berlaku (titik kuning) */
const dbTop=$('db-back').parentNode;
function dbCari(on){dbTop.classList.toggle('cr',on);const b=$('db-cb');b.setAttribute('aria-expanded',on);b.setAttribute('aria-label',on?'Ciutkan pencarian':'Cari dan filter'+(b.classList.contains('isi')?', sedang aktif':''));if(!on)$('db-q').blur()}   // dibuka tanpa fokus: keyboard HP baru muncul saat kolomnya disentuh (user, 2026-12-31)
$('db-cb').onclick=()=>dbCari(!dbTop.classList.contains('cr'));
/* Chrome Android: saat kolom teks atau tombol kembali (fokus balik sesudah dialog "Lanjut menyusun") difokuskan, browser menelusuri semua elemen fokus di halaman, dan tiap petak di luar layar ditata paksa: macet ±12 dtk di Galaxy A36. Tombol lain diukur dan tidak memicunya.
   Petak dikeluarkan dari penelusuran hanya selama tugas itu (kelas .ketik), jadi tidak pernah tergambar kosong */
$('db').addEventListener('focusin',e=>{if(!e.target.matches('input,#db-back'))return;const d=$('db'),g=$('db-grid'),y=g.scrollTop;d.classList.add('ketik');setTimeout(()=>{d.classList.remove('ketik');if(g.scrollTop!==y)g.scrollTop=y})});
$('db-q').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&matchMedia('(pointer:coarse)').matches)e.target.blur()});   // tombol cari di keyboard HP: tutup keyboard supaya hasilnya terlihat
dbTop.addEventListener('keydown',e=>{if(e.key==='Escape'&&dbTop.classList.contains('cr')&&hpKecil.matches){e.preventDefault();e.stopPropagation();dbCari(false);$(isiDeck()?'db-mb':'db-cb').focus({preventScroll:true})}else if(e.key==='Escape'&&menuBuka()){e.stopPropagation();menuDB(false);$('db-mb').focus({preventScroll:true})}});
/* isi deck di HP: lingkaran menu (Cari Kartu, Ubah Deck, Hapus Deck). Ketukan di luar hanya menutup menunya */
const menuBuka=()=>$('db-mb').getAttribute('aria-expanded')==='true';function menuDB(on){$('db-mb').setAttribute('aria-expanded',on)}
$('db-mb').onclick=()=>menuDB(!menuBuka());$('db-cr').onclick=()=>{dbCari(true);$('db-cb').focus({preventScroll:true})};
$('db').addEventListener('click',e=>{if(!menuBuka()||e.target.closest('#db-mb'))return;menuDB(false);if(!e.target.closest('#db-mn')){e.preventDefault();e.stopPropagation()}},true);
/* ketukan selagi daftar masih meluncur: Chrome Android hanya menghentikan gulirnya dan membuang kliknya (Galaxy A36: 0 dari 6 kena). Tombol yang mengambang di atas daftar tetap menjalankannya; klik asli yang ternyata datang juga ditelan supaya tidak dua kali. Kartu sengaja tidak: di situ ketukan memang untuk berhenti */
{const D=$('db'),kena=e=>e.target.closest('.dbtop :is(button,input),#db-peg,#db-sum');let gT=-1e9,p=null,sudah=null;$('db-grid').addEventListener('scroll',()=>gT=performance.now(),{passive:true});
 D.addEventListener('pointerdown',e=>{const b=e.pointerType==='touch'&&e.isPrimary&&performance.now()-gT<150&&kena(e);p=b&&!b.disabled?{b,x:e.clientX,y:e.clientY}:null});D.addEventListener('pointercancel',()=>p=null);
 D.addEventListener('pointerup',e=>{const q=p;p=null;if(!q||kena(e)!==q.b||Math.hypot(e.clientX-q.x,e.clientY-q.y)>12)return;q.b.matches('input')?q.b.focus({preventScroll:true}):q.b.click();sudah={...q,t:performance.now()}});
 addEventListener('click',e=>{if(e.isTrusted&&sudah&&performance.now()-sudah.t<400&&Math.hypot(e.clientX-sudah.x,e.clientY-sudah.y)<12){e.preventDefault();e.stopPropagation()}},true)}   // di window, bukan di tombolnya: dialog yang baru terbuka bisa sudah menutupinya
/* tinggi mengambangnya: di atas lembar deck; saat mengetik, di atas keyboard bila keyboard lebih tinggi */
const amanBawah=()=>parseFloat(getComputedStyle(document.documentElement).paddingBottom)||0;   // garis beranda iPhone
let dbPenuh=0;   // tinggi lembar bila terbuka penuh
const dbNaik=()=>{const d=$('db'),s=$('db-side'),h=s.offsetHeight,a=s.querySelector('.dcount b'),v=window.visualViewport,k=v&&document.activeElement===$('db-q')?d.getBoundingClientRect().top+d.clientTop+d.clientHeight-amanBawah()-v.offsetTop-v.height:0;dbTop.style.setProperty('--naik',Math.max(h+8,k)+'px');
 if(!h||!a||!hpKecil.matches)return;const t=dbTutupH();s.style.setProperty('--jml',a.offsetLeft+a.offsetWidth+'px');s.style.setProperty('--buka',Math.max(0,Math.min(1,(h-t)/(dbPenuh-t||1))))};   // Kosongkan menempel ke angkanya dan memudar mengikuti tarikan
new ResizeObserver(dbNaik).observe($('db-side'));if(window.visualViewport)for(const n of['resize','scroll'])visualViewport.addEventListener(n,dbNaik);for(const n of['focus','blur'])$('db-q').addEventListener(n,()=>requestAnimationFrame(dbNaik));   // ditunda: bila bilah turun di tengah ketukan, klik di Filter atau › jatuh ke latar
/* popup Filter: tiap pilihan langsung menyaring grid di belakangnya, boleh lebih dari satu */
function tipeSync(){for(const t of DB.tipe)if(!tipeAda(t))DB.tipe.delete(t);const n=DB.tipe.size;$('db-t').lastElementChild.innerHTML='Filter'+(n?` <b>${n}</b>`:'');$('db-t').parentNode.classList.toggle('ada',n>0);for(const b of document.querySelectorAll('.tpf button'))b.setAttribute('aria-pressed',DB.tipe.has(b.dataset.t));const h=$('dlg-b').querySelector('.tpx');if(h)h.disabled=!n;dbFilter()}
$('db-t').onclick=()=>{const p=dlg(`<i class="peg" aria-hidden="true"></i><div class="tph"><h2>Filter Tipe</h2><button class="tpx">${ic('trash')} Hapus filter</button></div><div class="tpf" role="group" aria-label="Tipe kartu">${[...Object.entries(TYPES).map(([k,v])=>[k,v[0],`<img src="${ICONS.type[k]}" alt="">`]),['T','Trainer',ic('swords')],['E','Energi',ic('zap')]].filter(([k])=>tipeAda(k)).map(([k,l,g])=>`<button data-t="${k}">${g}${l}</button>`).join('')}</div>`,[['Selesai',1,'go',1]],'low');
 const D=$('dlg'),r=$('db-t').getBoundingClientRect();D.classList.add('flt');D.style.setProperty('--ft',r.bottom+10+'px');D.style.setProperty('--fr',innerWidth-r.right+'px');   // desktop: popup tepat di bawah tombolnya; HP: lembar bawah
 $('dlg-b').querySelector('.tpf').onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;const t=b.dataset.t;DB.tipe[DB.tipe.has(t)?'delete':'add'](t);tipeSync();dbAtas()};$('dlg-b').querySelector('.tpx').onclick=()=>{DB.tipe.clear();tipeSync();dbAtas()};tipeSync();return p};
/* lembar bawah HP. tarik = tarikan tegak pada pegangannya: gerak(dy) selama jari turun-naik, lepas(dy, kecepatan px/md) saat diangkat; ketukan biasa tetap klik */
const hpKecil=matchMedia('(max-width:760px)'),layarSentuh=matchMedia('(max-width:760px),(pointer:coarse)');
function tarik(el,boleh,gerak,lepas){let p=null;
 el.addEventListener('pointerdown',e=>{if(!e.button&&e.isPrimary&&hpKecil.matches&&boleh(e.target))p={id:e.pointerId,y:e.clientY,h:[[e.timeStamp,e.clientY]]}});
 el.addEventListener('pointermove',e=>{if(!p||e.pointerId!==p.id)return;const d=e.clientY-p.y;if(!p.on){if(Math.abs(d)<8)return;p.on=1;el.setPointerCapture(p.id)}p.h.push([e.timeStamp,e.clientY]);while(p.h.length>2&&e.timeStamp-p.h[0][0]>100)p.h.shift();gerak(d)});
 for(const n of['pointerup','pointercancel'])el.addEventListener(n,e=>{const q=p;p=null;if(!q||!q.on)return;const[t0,y0]=q.h[0],[t1,y1]=q.h[q.h.length-1];
  addEventListener('click',crEat,{capture:true,once:true});requestAnimationFrame(()=>requestAnimationFrame(()=>removeEventListener('click',crEat,true)));   // klik sisa tarikan
  lepas(y1-q.y,e.timeStamp-t1>80||t1===t0||n==='pointercancel'?0:(y1-y0)/(t1-t0))})}
/* rincian deck di HP: mengambang di atas grid, jadi membukanya tidak menghitung ulang ±1.700 tile. Tertutup = jumlah kartu terpilih saja */
const dbTutupH=()=>{const b=$('db-sum').querySelector('.bar');return b.offsetTop+b.offsetHeight+12};
function dbBuka(on){const s=$('db-side'),a=s.offsetHeight;s.getAnimations().forEach(x=>x.cancel());s.classList.remove('gerak');s.classList.toggle('open',on);s.style.maxHeight='';$('db-peg').setAttribute('aria-expanded',on);const z=s.offsetHeight;if(on)dbPenuh=z;if(RMO||!hpKecil.matches||!a||a===z)return;
 s.classList.add('gerak');s.animate([{maxHeight:a+'px'},{maxHeight:z+'px'}],{duration:240,easing:'cubic-bezier(.2,.8,.2,1)'}).onfinish=()=>s.classList.remove('gerak')}
{const s=$('db-side'),kepala=t=>t.closest('#db-peg,#db-sum');let h0=0;
 s.addEventListener('click',e=>{if(hpKecil.matches&&kepala(e.target))dbBuka(!s.classList.contains('open'))});
 tarik(s,kepala,d=>{if(!s.style.maxHeight){h0=s.offsetHeight;s.getAnimations().forEach(a=>a.cancel());s.classList.add('gerak');dbPenuh=s.offsetHeight}s.style.maxHeight=Math.max(dbTutupH(),Math.min(s.parentNode.clientHeight-84-amanBawah(),h0-d))+'px'},(d,v)=>dbBuka(Math.abs(v)>.4?v<0:Math.abs(d)>60?d<0:s.classList.contains('open')))}
/* lembar Filter di HP: ditarik ke bawah atau disentuh di luarnya = Selesai */
{const D=$('dlg'),b=$('dlg-b'),flt=()=>D.classList.contains('flt'),selesai=()=>{b.style.transform='';b.querySelector('[data-esc]').click()};
 D.addEventListener('click',e=>{if(e.target===D&&flt()&&layarSentuh.matches)selesai()});
 tarik(D,t=>flt()&&t.closest('.peg,.tph')&&!t.closest('button'),d=>{b.style.transform=`translateY(${d>0?d:d/6}px)`},(d,v)=>{const tutup=Math.abs(v)>.4?v>0:d>b.offsetHeight*.25,ke=tutup?'translateY(110%)':'none';if(RMO)return tutup?selesai():b.style.transform='';
  b.animate([{transform:b.style.transform||'none'},{transform:ke}],{duration:180,easing:'ease-out'}).onfinish=()=>tutup?selesai():b.style.transform=''})}
/* Semua kartu <-> Deck Anda: tombolnya, atau di HP layarnya digeser ke kiri/kanan */
function dbPindah(on){const beda=on!==DB.only;dbBuka(false);dbView(on);if(beda&&hpKecil.matches&&!RMO)$('db-grid').animate([{transform:`translateX(${on?32:-32}px)`,opacity:0},{transform:'none',opacity:1}],{duration:180,easing:'ease-out'})}
{const D=$('db');let x=null,y=0;D.addEventListener('touchstart',e=>{const t=e.touches[0];x=e.touches.length>1||!hpKecil.matches||isiDeck()||e.target.closest('#db-side,.cari')?null:t.clientX;y=t.clientY},{passive:true});D.addEventListener('touchcancel',()=>x=null);
 D.addEventListener('touchend',e=>{if(x===null)return;const t=e.changedTouches[0],dx=t.clientX-x;x=null;if(Math.abs(dx)>50&&Math.abs(dx)>1.5*Math.abs(t.clientY-y)&&dx<0!==DB.only)dbPindah(dx<0)})}
/* layar melebar (HP diputar): pencarian di isi deck tidak punya tempat, jadi dilepas */
hpKecil.addEventListener('change',()=>{if(!hpKecil.matches&&isiDeck()){dbCari(false);dbLihat(DB.name||$('db-h').firstChild.textContent.trim())}});
function dbView(only){if(only!==DB.only){const s=DB.lain||{q:'',tipe:new Set()};DB.lain={q:$('db-q').value,tipe:DB.tipe};$('db-q').value=s.q;DB.tipe=s.tipe;clearTimeout(dbTm);dbCari(false)}DB.only=only;[...$('db-view').children].forEach((b,i)=>{b.className=!!i===only?'on':'';b.setAttribute('aria-pressed',!!i===only)});
 $('db').classList.toggle('only',only);
 for(const h of $('db-grid').querySelectorAll('h3')){const s=dbShut().has(h.dataset.n);h.classList.toggle('shut',s);h.firstChild.setAttribute('aria-expanded',!s)}   // tiap tampilan memakai lipatannya sendiri
 tipeSync();dbAtas()}
/* legal(): "A butuh B (tidak ada di deck)[, kecuali lewat Ability]" jadi judul + penjelasan */
const kartuPeringatan=t=>{const[,a,b,x]=/^(.+) butuh (.+?) \(tidak ada di deck\)(.*)$/.exec(t);return`<div class="wn">${ic('alert')}<b>${a} butuh ${b}</b><p>${b} belum ada di deck${x?`. ${a} tetap bisa masuk lewat Ability-nya.`:`, jadi ${a} tidak bisa berevolusi dari ${b}.`}</p></div>`};
function updDB(){
 for(const k of Object.keys(CARDS)){const t=$('t-'+k);if(!t)continue;const n=DB.list[k]||0,src=IMG[shownV(k)],art=!!DB.art[k],bisa=canAdd(k),ada=[n,src,art,bisa].join();if(t._ada===ada)continue;t._ada=ada;   /* petak yang tidak berubah dilewati; keadaan awalnya ditulis bangunDB */const im=t.querySelector('img'),sk=t.querySelector('.skb');if(im.getAttribute('src')!==src){im.classList.add('sk');im.src=src}if(sk)sk.classList.toggle('on',art);t.querySelector('span').textContent=n;t.classList.toggle('on',n>0);const[bm,bp]=t.querySelectorAll('.ctl button');bm.disabled=!n;bp.setAttribute('aria-disabled',!bisa)}   // + tidak memakai disabled: alasannya harus bisa di-hover/ketuk
 for(const[name,fn]of CLUSTERS){const e=$('cc-'+name);if(e)e.textContent=Object.entries(DB.list).filter(([k])=>fn(CARDS[k])).reduce((a,[,v])=>a+v,0)}
 const n=total();let sum=`<div class="dcount"><b>${n}/60</b><span>Kartu Terpilih</span></div><div class="bar${n===60?' full':''}"><i style="width:${n/60*100}%"></i></div><div class="kinds">`;
 for(const[name,fn]of CLUSTERS){const v=Object.entries(DB.list).filter(([k])=>fn(CARDS[k])).reduce((a,[,q])=>a+q,0);sum+=`<span>${name}</span><b>${v}</b>`}
 $('db-sum').innerHTML=sum+'</div>';
 let chk='';for(const f of Object.keys(FORMATS)){const l=legal(DB.list,f);chk+=`<div class="chk"><ul class="cek">${l.cek.slice(1).map(([ok,t])=>`<li class="${ok?'on':''}"><i>${ok?ic('check'):''}</i>${t}<span class="sr">, ${ok?'terpenuhi':'belum terpenuhi'}</span></li>`).join('')}</ul>${f===DB.fmt?l.warn.map(kartuPeringatan).join(''):''}</div>`}
 $('db-chk').innerHTML=chk;   // tanpa syarat pertama (60 kartu): angkanya sudah di atas (user, 2026-12-31)
 $('db-rec').innerHTML=ic('spark')+(n?' Lengkapi otomatis':' Deck rekomendasi');$('db-rec').disabled=n>=60;
 $('db-del').disabled=$('db-hps').disabled=!DB.id||isBuiltin(DB.id);$('db-clear').disabled=!n;dbNaik();if(DB.only)tipeSync()}
$('db-back').onclick=keluarDB;
$('db-rec').onclick=()=>{const d=!total()&&(buildRecDeck(DB.fmt,null,gayaMain(riwayat.get()).bobot)||buildGenDeck(DB.fmt)||buildDeck(DB.fmt)),e=$('db-name');DB.list=d?d.L:recommend(DB.list,DB.fmt);if(d&&!e.value.trim())e.value=pendek(d.name);namaSalah();updDB();say('Deck sudah jadi. Silakan cek di Deck Anda.',3200,'good')};   // deck kosong: Pokémon acak condong ke cara main pemain, susunan mengikuti pola list turnamen Limitless (fx.js)
$('db-clear').onclick=async()=>{if(await dlg(`<h2>Kosongkan deck?</h2><p><b>${total()} kartu</b> dikeluarkan dari susunan ini. Deck yang sudah disimpan tidak berubah.</p>`,[['Kosongkan','y','atk'],['Batal','n','ghost',1]])==='y')bukaDeck()};
/* nama deck: keterangan salah (t) di bawah isian, penghitung huruf di kanan judulnya; dipakai juga oleh Simpan Deck di layar hasil. Batas 16 = muat di samping jumlah kartu di Pilih Deck HP */
const NAMA_MAX=16,namaSalah=(t,e=$('db-name'))=>{const s=e.nextElementSibling,n=e.previousElementSibling.lastElementChild;t?e.setAttribute('aria-invalid','true'):e.removeAttribute('aria-invalid');s.textContent=t||'';n.textContent=`${e.value.length}/${NAMA_MAX}`;n.className=e.value.length>NAMA_MAX?'lebih':''},
 pendek=n=>{if(n.length>NAMA_MAX)n=n.split(' + ')[0];return n.length>NAMA_MAX?n.slice(0,NAMA_MAX+1).replace(/\s+\S*$/,'').slice(0,NAMA_MAX):n},   // nama deck rekomendasi: dipotong di batas kata
 namaDeck=e=>{const n=e.value.trim(),t=!n?'Isi nama deck dulu':n.length>NAMA_MAX?`Pendekkan jadi ${NAMA_MAX} huruf`:'';namaSalah(t,e);if(t)e.focus();return t?'':n};   // satu-satunya syarat simpan
$('db-name').maxLength=NAMA_MAX;$('db-name').addEventListener('input',()=>namaSalah());
$('db-save').onclick=()=>{const name=namaDeck($('db-name'));if(!name)return;
 const a=store.get();let id=DB.id&&!isBuiltin(DB.id)?DB.id:null;const rec={id:id||('d'+Date.now()),name,list:{...DB.list},art:cpArt(DB.art)};const i=a.findIndex(x=>x.id===rec.id);if(i>=0)a[i]=rec;else a.push(rec);store.set(a);DB.id=rec.id;DB.name=name;renderDB();DB.asal=kunciDB();
 $('db-chk').insertAdjacentHTML('afterbegin',`<div class="chk ok">${ic('save')} Tersimpan di perangkat ini: ${esc(name)}${legal(DB.list,DB.fmt).ok?'':'. Tidak Sah'}</div>`)};
$('db-del').onclick=$('db-hps').onclick=async()=>{if(!DB.id||isBuiltin(DB.id))return;const d=store.get().find(x=>x.id===DB.id);if(!d)return;
 if(await dlg(`<h2>Hapus deck?</h2><p>Deck <b>${esc(d.name)}</b> dihapus dari perangkat ini dan tidak bisa dikembalikan.</p>`,[['Hapus deck','y','atk'],['Batal','n','ghost']])!=='y')return;
 store.set(store.get().filter(x=>x.id!==DB.id));if(isiDeck()){kePilih();return say(`Deck dihapus: ${d.name}`,2600,'good')}DB.id=null;DB.name='';renderDB();DB.asal=kunciDB();$('db-chk').insertAdjacentHTML('afterbegin',`<div class="chk ok">${ic('check')} Deck dihapus: ${esc(d.name)}</div>`)};
