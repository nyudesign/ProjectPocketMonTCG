/* ===== MENU, PILIH DECK, SUSUN DECK ===== */
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');/* nama deck dari input user → jangan masuk innerHTML mentah */
const store={mem:null,get(){try{const v=JSON.parse(localStorage.getItem('ptcg.decks.v1')||'null');if(v){v.forEach(d=>{const art=d.art=d.art||{};for(const k in art)if(typeof art[k]==='number')art[k]={[art[k]]:d.list[k]||0};   /* format lama: satu tema untuk semua salinan */
 for(const k in d.list){const nk=!CARDS[k]&&typeof CARD_ALIAS!=='undefined'&&CARD_ALIAS[k],id=+k.slice(1);if(!nk)continue;   /* kartu lama yang kini digabung: pindahkan, gambar lamanya jadi varian */
  d.list[nk]=(d.list[nk]||0)+d.list[k];if(id!==CARDS[nk].img&&(CARDS[nk].alt||[]).includes(id))art[nk]={...art[nk],[id]:((art[nk]||{})[id]||0)+d.list[k]};delete d.list[k]}
 for(const k in d.list)if(!CARDS[k])delete d.list[k];for(const k in art){for(const id in art[k])if(!d.list[k]||!(CARDS[k].alt||[]).includes(+id)||!(art[k][id]>0))delete art[k][id];if(!Object.keys(art[k]).length)delete art[k]}});/* kartu yang sudah dihapus dari CARDS */store.mem=v;return v}}catch(e){}return store.mem||[]},set(a){store.mem=a;try{localStorage.setItem('ptcg.decks.v1',JSON.stringify(a))}catch(e){}}};
const LOCAL=/^(localhost|\[::1\])$|^(127|10|192\.168|172\.(1[6-9]|2\d|3[01]))\.|\.local$/.test(location.hostname);   // deck bawaan hanya di dev lokal (localhost, IP LAN, *.local); GitHub Pages & host lain: kosong
const BUILTIN={id:'builtin',name:'Wishlist Deck 2',list:USER_DECK,ace:'sharpedo'},BUILTIN_TERA={id:'builtin-tera',name:'Terapagos ex',list:TERA_DECK,ace:'terapagos'},BUILTIN_DRAGA={id:'builtin-draga',name:'Dragapult ex',list:DRAGA_DECK,ace:'dragapult'},BUILTINS=LOCAL?[BUILTIN,BUILTIN_TERA,BUILTIN_DRAGA]:[],isBuiltin=id=>BUILTINS.some(b=>b.id===id);
const showScr=id=>{['menu','pre','db'].forEach(i=>$(i).classList.toggle('on',i===id));if(id==='menu')renderMenu();const f=$(id).querySelector(id==='menu'?'#m-battle':'.b.ib');if(f)f.focus({preventScroll:true})};
function seg(el,opts,cur,f){el.innerHTML='';opts.forEach(([k,l])=>{const b=document.createElement('button');b.textContent=l;b.className=k===cur?'on':'';b.setAttribute('aria-pressed',k===cur);b.onclick=()=>{f(k)};el.append(b)})}
/* ----- menu utama: kartu deck bawaan = main cepat ----- */
function renderMenu(){const sh=$('m-show');if(sh.childElementCount)return;
 BUILTINS.forEach(d=>{const c=CARDS[d.ace],b=document.createElement('button');b.className='qp';
  b.innerHTML=`<img src="${IMG[c.img]}" alt="" width="250" height="350"><span class="tag"><span><small>Deck Bawaan</small><b>${esc(d.name)}</b></span>${ic('play')}</span>`;
  b.setAttribute('aria-label',`Main cepat dengan deck ${d.name}`);b.onclick=()=>startBattle(d.list,'std');sh.append(b)})}
$('m-battle').onclick=()=>{PRE.fmt=PRE.fmt||'std';renderPre();showScr('pre')};$('m-deck').onclick=()=>{renderDB();showScr('db')};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
 if($('menu').classList.contains('on')&&!document.querySelector('.ov.on')){const b={1:'m-battle',2:'m-deck',3:'m-rules'}[e.key];if(b){e.preventDefault();$(b).click()}}
 else if(e.key==='Escape'&&!document.querySelector('.ov.on')&&($('pre').classList.contains('on')||$('db').classList.contains('on')))showScr('menu')});
/* ----- aturan main bergambar: satu gagasan per halaman. Nama, angka, dan tipe dibaca dari CARDS supaya selalu cocok dengan kartunya ----- */
const ATC={pika:'h18315',ex:'h15197',mega:'h16827',psy:'h16024',char:'h18294',mel:'h18295',bul:'h16488',squ:'h19149',en:'lenergy',en2:'renergy',item:'ultra',sup:'lillie',tool:'balloon',std:'h15809'};   // kartu contoh
const akr=(k,c='')=>{const d=CARDS[ATC[k]];return`<img class="kr ${c}" src="${imgOf(d)}" alt="${esc(d.ni||d.n)}" width="300" height="419">`},abk=n=>`<img class="kr" src="${backUrl()}" alt="" width="300" height="419">`.repeat(n),
 afg=(isi,l,c='')=>`<figure class="${c}">${isi}<figcaption>${l}</figcaption></figure>`,akoin=(h,t)=>`<span class="nb"><img class="kn" src="${coinUrl(h)}" alt="${h?'sisi depan':'sisi belakang'}"> = ${t}</span>`,akos=n=>'<i class="kosong"></i>'.repeat(n),apan=ic('chevR');
const ATUR=[
 ['Ambil 6 Kartu Point','Buat Pokémon lawan KO untuk mengambil Kartu Point. Enam lembar habis, kamu menang.','tj',()=>['pika','ex','mega'].map(k=>{const n=CARDS[ATC[k]].prize||1;return afg(`<div class="ko">${akr(k)}<b>KO!</b></div><div class="bk">${abk(n)}</div>`,`<b>${n}</b> Kartu Point`)}).join('')],
 ['Kenali arenanya','Hanya Pokémon Bertarung yang menyerang. Yang di Cadangan menunggu giliran maju.','ar',()=>`<div class="lwn">${akr('psy')}</div><span class="sisi">Pokémon Bot</span><i class="ln"></i>
${afg(`<div>${abk(6)}</div>`,'Kartu Point','pt')}${afg(akr('pika'),'Bertarung')}${afg(abk(1),'Deck')}${afg(akr('item'),'Trash')}${afg(`<div>${akr('char')}${akr('bul')}${akos(3)}</div>`,'Cadangan, paling banyak 5','bn')}${afg(`<div>${['en','sup','mel','en','tool'].map(k=>akr(k)).join('')}</div>`,'','tg')}`],
 ['Siapkan Pokémon Basic','Ambil 7 kartu. Taruh satu Basic di Bertarung, Basic lain boleh ke Cadangan. Tidak punya Basic? Kocok dan ambil 7 lagi.','sp',()=>`<div class="at">${afg(`<div class="p6">${abk(6)}</div>`,'6 Kartu Point')}${afg(akr('pika'),'Bertarung')}${afg(`<div class="c2">${akr('char')}${akos(1)}</div>`,'Cadangan')}</div>
<div class="tg">${['en','pika','item','sup','char','en','tool'].map(k=>k==='pika'||k==='char'?`<span class="pl">${ic('chevR')}${akr(k)}</span>`:akr(k)).join('')}</div>`],
 ['Ambil, mainkan, serang','Seret kartu ke Arena, lalu ketuk Pokémon Bertarung untuk menyerang. Serangan mengakhiri giliran. Yang jalan duluan belum boleh menyerang di giliran pertama.','gl3',()=>`${afg(`<div class="dk2">${abk(1)}${akr('en')}</div>`,'Ambil 1 kartu')}${apan}${afg(`<div class="sr">${akr('pika')}${akr('en')}${ic('pointer')}</div>`,'Seret kartu')}${apan}${afg(`<div class="kt">${akr('pika')}<b>${CARDS[ATC.pika].atk[1].dmg}</b>${ic('pointer')}</div>`,'Ketuk, lalu serang')}`],
 ['Sekali saja atau bebas','Energi, Supporter, Stadium, dan mundur hanya sekali tiap giliran. Sisanya boleh berkali-kali.','bt2',()=>`<section><h4>1× tiap giliran</h4>${afg(akr('en'),'Energi')}${afg(akr('sup'),'Supporter')}${afg(akr('std'),'Stadium')}${afg(`<div class="mu">${akr('char')}${akr('pika')}${ic('undo')}</div>`,'Mundur')}</section>
<section><h4>Bebas</h4>${afg(akr('char'),'Basic')}${afg(akr('mel'),'Evolusi')}${afg(akr('item'),'Item')}${afg(akr('tool'),'Tool')}</section>`],
 ['Serangan butuh Energi','Pasang Energi sesuai ikon di kiri nama serangan. Ikon bintang boleh diisi Energi apa saja.','sr2',()=>{const a=CARDS[ATC.pika].atk[1];return`${akr('pika','bs')}<div class="ps"><div class="e2">${[...a.cost].map((t,i)=>`<span>${akr(i?'en2':'en')}${ic('chevR')}</span>`).join('')}</div><div class="plt"><span class="cost">${costIcons(a.cost)}</span><b>${esc(a.n)}</b><b class="d">${a.dmg}</b></div></div>`}],
 ['Kelemahan: kerusakan ×2','Lihat Kelemahan di bawah kartu lawan. Kalau tipenya sama dengan penyerang, kerusakannya dua kali lipat.','lm2',()=>{const a=CARDS[ATC.pika],d=CARDS[ATC.psy],n=a.atk[1].dmg,s=d.hp-n*2;return`${afg(akr('pika'),`<span class="plt">Tipe ${costIcons(a.type)}</span>`)}<div class="kali"><span>${n}</span><span>×2</span><b>${n*2}</b>${apan}</div>${afg(`${akr('psy')}<div class="hpn"><i style="width:${s/d.hp*100}%"></i></div>`,`<span class="plt">Kelemahan ${costIcons(d.weak)} ×2</span><span>HP ${d.hp} jadi ${s}</span>`)}`}],
 ['Evolusi: tumpuk kartunya','Taruh kartu evolusi di atas Pokémon yang cocok. Pokémon yang baru masuk harus menunggu giliranmu berikutnya.','ev3',()=>['char','mel','mega'].map((k,i)=>`<div><span>${['Basic','Stage 1','Stage 2'][i]}</span>${akr(k)}</div>`).join('')],
 ['Kondisi Khusus','Koin emas = sisi depan, koin gelap = sisi belakang. Pindah ke Cadangan atau berevolusi menyembuhkan semuanya.','ks',()=>[['asleep','char',`Tidak bisa menyerang atau mundur. ${akoin(1,'bangun')}`],['paralyzed','psy','Tidak bisa menyerang atau mundur 1 giliran'],['confused','bul',`Saat menyerang, ${akoin(0,'gagal')} dan kena 30`],['poison','squ','Kena 10 tiap ganti giliran'],['burn','pika',`Kena 20 tiap ganti giliran. ${akoin(1,'pulih')}`]].map(([c,k,t])=>`<div><div class="sn">${akr(k)}</div><span class="bd ${c}" style="background:${BADGE[c][1]}">${ic(BADGE[c][0])}${CONDN[c]}</span><p>${t}</p></div>`).join('')]];
function showRules(){let i=0,x=0,y=0;const p=dlg(`<div class="atur"><h2>Aturan main</h2><div class="at-sc"><div id="at-sc"></div></div><div class="at-t" aria-live="polite"><h3 id="at-h"></h3><p id="at-d"></p></div>
<div class="at-p"><button class="b ghost" id="at-b" aria-label="Halaman sebelumnya">${ic('chevL')}</button><span id="at-i"></span><button class="b go" id="at-n" aria-label="Halaman berikutnya">${ic('chevR')}</button></div>
<details class="at-d"><summary>Aturan lengkap dan istilah</summary><div class="rules">
<p><b>Persiapan.</b> Lempar koin atau dadu: pemenangnya memilih jalan duluan atau kedua. Masing-masing mengambil 7 kartu. Pemain yang punya Pokémon Basic menaruh Pokémon Bertarung dan Cadangan secara tertutup lebih dulu. Pemain tanpa Basic melakukan mulligan (memperlihatkan kartu, mengocok, mengambil 7 lagi) sampai dapat Basic, lalu menaruh. Sesudahnya lawan boleh mengambil kartu ekstra sebanyak selisih mulligan, dan Basic yang terambil boleh ke Cadangan. Lalu masing-masing menaruh 6 Kartu Point dan semua kartu dibuka.</p>
<p><b>Giliran.</b> Ambil 1 kartu. Lalu dalam urutan bebas: taruh Pokémon Basic ke Cadangan, pasang 1 Energi, evolusi, mainkan Item dan Pokémon Tool, 1 Supporter, 1 Stadium, mundur sekali, pakai Ability. Serangan mengakhiri giliran. Pemain pertama tidak boleh menyerang atau memakai Supporter di giliran pertamanya. Tidak ada yang boleh evolusi di giliran pertamanya, atau pada Pokémon yang baru masuk giliran itu.</p>
<p><b>Kerusakan.</b> Damage dasar dan efek penyerang, lalu Kelemahan ×2, Resistansi −30, lalu efek pertahanan. Pokémon Cadangan tidak terkena Kelemahan dan Resistansi.</p>
<p><b>Kondisi Khusus.</b> Tidur, Pusing, dan Lumpuh saling menggantikan. Racun dan Luka Bakar bisa menyertai. Pindah ke Cadangan atau berevolusi memulihkan semuanya. Pemeriksaan Pokémon (Checkup) terjadi di antara giliran.</p>
<p><b>KO dan menang.</b> Pemain yang membuat KO memilih sendiri Kartu Point-nya: 1 lembar, 2 untuk Pokémon ex, 3 untuk Mega ex. Menang bila Kartu Point habis, lawan tak punya Pokémon di Arena, atau Deck lawan habis saat ia harus mengambil kartu. Bila keduanya menang bersamaan: Sudden Death dengan 1 Kartu Point.</p>
<p><b>Kontrol.</b> Seret kartu dari tangan ke arena; ketuk hanya untuk melihat. Ketuk Pokémon-mu untuk serangan, Ability, dan mundur.</p>
<table class="gl"><thead><tr><th>Di kartu Indonesia</th><th>Di TCG Live</th></tr></thead><tbody>
<tr><td>Pokémon Bertarung</td><td>Active Pokémon</td></tr><tr><td>Pokémon Cadangan</td><td>Bench</td></tr><tr><td>Kartu Point</td><td>Prize cards</td></tr><tr><td>Kartu Pegangan</td><td>Hand</td></tr>
<tr><td>Trash</td><td>Discard pile</td></tr><tr><td>Token Kerusakan</td><td>Damage counter</td></tr><tr><td>Sisi depan / belakang</td><td>Heads / Tails</td></tr>
<tr><td>Tidur, Pusing, Lumpuh, Racun, Luka Bakar</td><td>Asleep, Confused, Paralyzed, Poisoned, Burned</td></tr></tbody></table></div></details></div>`,[['Tutup',1,'ghost',1]]),n=ATUR.length,a=$('dlg-b').firstChild,
 ke=j=>{i=Math.max(0,Math.min(n-1,j));const[t,d,c,f]=ATUR[i];$('at-sc').className='at-in '+c;$('at-sc').innerHTML=f();$('at-h').textContent=t;$('at-d').textContent=d;$('at-i').textContent=`${i+1} / ${n}`;$('at-b').setAttribute('aria-disabled',!i);$('at-n').setAttribute('aria-disabled',i===n-1)};
 $('at-b').onclick=()=>ke(i-1);$('at-n').onclick=()=>ke(i+1);a.onkeydown=e=>{const s={ArrowLeft:-1,ArrowRight:1}[e.key];if(s)ke(i+s)};
 a.ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY};a.ontouchend=e=>{const t=e.changedTouches[0],dx=t.clientX-x;if(Math.abs(dx)>50&&Math.abs(dx)>1.5*Math.abs(t.clientY-y))ke(i-Math.sign(dx))};
 ke(0);$('at-n').focus({preventScroll:true});return p}
$('m-rules').onclick=showRules;
/* ----- pilih deck sebelum bertanding ----- */
const PRE={fmt:'std'};
function renderPre(){
 seg($('pre-fmt'),Object.entries(FORMATS).map(([k,v])=>[k,k==='std'?'Standard H-I-J':'Expanded']),PRE.fmt,k=>{PRE.fmt=k;renderPre()});$('pre-fmt').style.display=$('pre-fmt-l').style.display=FORMATS.exp?'':'none';
 const box=$('pre-decks');box.innerHTML='';const saved=store.get(),lbl=t=>{const h=document.createElement('div');h.className='lbl';h.textContent=t;box.append(h)};
 const item=(d,tag)=>{const lg=legal(d.list,PRE.fmt),b=document.createElement('button');b.className='dk';b.disabled=!lg.ok;
  b.innerHTML=`<span style="flex:1;min-width:0">${esc(d.name)}<small>${tag?tag+' · ':''}${lg.n} kartu · ${lg.ok?`<span class="ok">${ic('check')} Sah ${FORMATS[PRE.fmt].n}</span>`:`<span class="no">${ic('x')} ${lg.issues[0]}</span>`}</small></span>${lg.ok?`<span class="go1">Main ${ic('play')}</span>`:''}`;
  b.onclick=()=>startBattle(d.list,PRE.fmt,{art:d.art});box.append(b)};
 lbl('Deck tersimpan');
 if(saved.length)saved.forEach(d=>item(d,''));
 else{const e=document.createElement('div');e.className='empty-st';e.innerHTML=`<p class="note">Belum ada deck tersimpan. Susun deck sendiri, atau main dulu dengan deck ${BUILTINS.length?'bawaan':'acak'} di bawah.</p>`;
  const a=document.createElement('button');a.className='b go';a.innerHTML=ic('deck')+' Susun deck';a.onclick=()=>{DB.list={};DB.art={};DB.id=null;DB.name='';renderDB();showScr('db')};e.append(a);box.append(e)}
 if(BUILTINS.length){lbl('Deck bawaan');item(BUILTIN,'Mega Sharpedo ex');item(BUILTIN_TERA,'Archetype Tera');item(BUILTIN_DRAGA,'Archetype Dragapult')}
 lbl('Deck acak');const r=document.createElement('button');r.className='dk';r.innerHTML=`${ic('dice')}<span style="flex:1;min-width:0">Deck Acak<small>Pokémon acak, pola deck turnamen, selalu sah</small></span><span class="go1">Main ${ic('play')}</span>`;r.onclick=()=>startBattle(randomDeck(PRE.fmt),PRE.fmt);box.append(r)}
$('pre-back').onclick=()=>showScr('menu');
/* ----- susun deck ----- */
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});   // cache gambar kartu di perangkat (sw.js)
new MutationObserver(()=>{const z=$('zoom'),on=z.matches('.on.db:not(.pull):not(.out):not(.rel)');const d=$('db'),g=$('db-grid');if(d.classList.contains('zbuka')===on)return;if(on)DB.gs=g.scrollTop;d.classList.toggle('zbuka',on);
 if(!on){g.scrollTop=DB.gs||0;const t=DB.z&&$('t-'+DB.z.k);if(t)t.scrollIntoView({block:'nearest'})}}).observe($('zoom'),{attributes:true,attributeFilter:['class']});   // grid tertutup zoom: skeleton tile berhenti berdenyut (tanpa :has, yang memicu hitung ulang style seluruh dokumen tiap kelas #zoom berubah). Selama transisi buka (.rel), tarik (.pull), dan tutup (.out) grid tetap tampil: itulah yang terlihat di belakang kartu; kalau disembunyikan, yang tampak grid kosong dan tile bergeser (judul kategori kehilangan tinggi)
const SKIO=new IntersectionObserver(es=>{for(const e of es)e.target.classList.toggle('skv',e.isIntersecting)},{rootMargin:'300px 0px'});   // skeleton tile Susun Deck berdenyut hanya saat (hampir) terlihat
for(const t of['load','error'])document.addEventListener(t,e=>{const i=e.target;if(!i.classList||!i.classList.contains('sk'))return;if(t==='load'){i.classList.remove('sk');return}
 const n=+(i.dataset.ulang||0),u=i.getAttribute('src').split('#')[0];if(n<6){i.dataset.ulang=n+1;setTimeout(()=>{if(i.isConnected&&i.classList.contains('sk'))i.src=u+'#u'+(n+1)},1500*2**Math.min(n,4))}},true);   // skeleton kartu hilang begitu gambar siap; gagal (sinyal lemah) = skeleton tetap + coba ulang dengan jeda
const DB={list:{},art:{},id:null,fmt:'std',shut:new Set(),shutD:new Set(),only:false};   // list: total salinan per kartu; art: kunci kartu -> {id gambar varian lain: jumlah}, sisanya cetakan utama; shut/shutD: kategori yang dilipat di Semua kartu / Deck Anda; only: tampilan Deck Anda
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
/* tooltip bersama untuk + di tile grid (±1.700 tile: satu elemen, bukan satu per tile). Mouse: hover. HP: ketuk, hilang sendiri */
const gTip=(b,k,tap)=>{const t=$('gtip'),m=noAdd(k);clearTimeout(t.tm);if(!m)return gHide();t.textContent=m;t.classList.add('on');b.setAttribute('aria-describedby','gtip');
 const r=b.getBoundingClientRect(),w=t.offsetWidth,h=t.offsetHeight,top=r.top-h-8;t.style.left=Math.min(innerWidth-w-8,Math.max(8,r.left+r.width/2-w/2))+'px';t.style.top=(top<8?r.bottom+8:top)+'px';if(tap)t.tm=setTimeout(gHide,2500)};
const gHide=()=>{const t=$('gtip');clearTimeout(t.tm);t.classList.remove('on')};addEventListener('scroll',gHide,{capture:true,passive:true});   // posisi fixed: grid digulir = sembunyikan
const cpArt=a=>JSON.parse(JSON.stringify(a||{}));
function vAdd(k,v,d){if(d>0?!canAdd(k):!(vCnt(k,v)>0))return;
 DB.list[k]=(DB.list[k]||0)+d;if(!DB.list[k])delete DB.list[k];
 if(v!==CARDS[k].img){const a=DB.art[k]=DB.art[k]||{};a[v]=(a[v]||0)+d;if(!a[v])delete a[v];if(!Object.keys(a).length)delete DB.art[k]}
 updDB();if($('zoom').matches('.on.db'))zRender()}
function renderDB(){
 const g=$('db-grid');g.innerHTML='';
 for(const[name,fn]of CLUSTERS){const S=SUBS[name],sub=k=>S?S.findIndex(([t])=>t===CARDS[k].k):0,keys=Object.keys(CARDS).filter(k=>!CARDS[k].hide&&fn(CARDS[k])).sort((a,b)=>sub(a)-sub(b)||CARDS[a].img-CARDS[b].img);if(!keys.length)continue;   // urut ID kartu (gambar utama); kategori bersub-judul (SUBS) per jenis dulu
  const h=document.createElement('h3'),t=document.createElement('div'),shut=dbShut().has(name);t.className='tiles';h.className=shut?'shut':'';h.dataset.n=name;
  h.innerHTML=`<button aria-expanded="${!shut}"><span>${name}</span><span><b id="cc-${name}"></b> di deck</span>${ic('minus')}${ic('plus')}</button>`;g.append(h);
  h.firstChild.onclick=()=>{const s=!h.classList.contains('shut'),y=t.getBoundingClientRect().top-g.getBoundingClientRect().top-h.offsetHeight-8;   // kategori dilipat/dibuka; isinya tetap di DOM
   h.classList.toggle('shut',s);dbShut()[s?'add':'delete'](name);h.firstChild.setAttribute('aria-expanded',!s);if(s&&y<0)g.scrollTop+=y};   // dilipat saat judulnya menempel di atas: kembali ke awal kategori, supaya kategori berikutnya langsung terlihat
  keys.forEach((k,i)=>{if(S&&(!i||sub(keys[i-1])!==sub(k))){const s=document.createElement('h4');s.className='dbsub';s.textContent=(S[sub(k)]||['',''])[1];t.append(s)}   // sub-judul jenis
   const c=CARDS[k],d=document.createElement('div'),nA=(c.alt||[]).length;d.className='tile';d.id='t-'+k;d.innerHTML=`<img class="sk" src="${IMG[shownV(k)]}" alt="${cname(c)}" loading="lazy" width="250" height="350">${nA?`<button class="skb" aria-label="${esc(cname(c))}: ${nA+1} varian" title="Varian kartu">${ic('layers')}<b>${nA+1}</b></button>`:''}<div class="ctl"><button aria-label="Kurangi ${cname(c)}">${ic('minus')}</button><span aria-live="polite">0</span><button aria-label="Tambah ${cname(c)}">${ic('plus')}</button></div>`;
   d.querySelector('img').onclick=()=>dbZoom(k);if(nA)d.querySelector('.skb').onclick=()=>dbZoom(k);const[bm,,bp]=d.querySelectorAll('.ctl button, .ctl span');
   bm.onclick=()=>vAdd(k,shownV(k),-1);bp.onclick=()=>{const hv=matchMedia('(hover:hover)').matches;if(bp.getAttribute('aria-disabled')!=='true'){vAdd(k,shownV(k),1);if(hv&&bp.matches(':hover'))gTip(bp,k)}else if(!hv)gTip(bp,k,1)};   // klik yang membuat + penuh: kursor sudah di atas tombol (pointerenter tidak terpicu lagi), jadi alasan langsung tampil (rekaman user 10.51)
   bp.onpointerenter=e=>{if(e.pointerType==='mouse'&&bp.getAttribute('aria-disabled')==='true')gTip(bp,k)};bp.onpointerleave=e=>{if(e.pointerType==='mouse')gHide()};bp.onfocus=()=>{if(bp.matches(':focus-visible')&&bp.getAttribute('aria-disabled')==='true')gTip(bp,k)};bp.onblur=gHide;SKIO.observe(d.firstChild);t.append(d)});g.append(t)}
 g.insertAdjacentHTML('beforeend','<p class="note dbempty" hidden>Tidak ada kartu yang cocok. Ubah kata kunci atau filter.</p>');
 if(!$('db-t').options.length)$('db-t').innerHTML='<option value="">Semua tipe</option>'+Object.entries(TYPES).map(([k,v])=>`<option value="${k}">Pokémon ${v[0]}</option>`).join('')+'<option value="T">Trainer</option><option value="E">Energi</option>';
 seg($('db-view'),[['','Semua kartu'],['deck','Deck Anda']],'',k=>dbView(!!k));dbView(DB.only&&total()>0);   // masuk lagi dengan deck kosong: kembali ke Semua kartu
 seg($('db-fmt'),[['std','Standard'],['exp','Expanded']],DB.fmt,k=>{DB.fmt=k;renderDB()});$('db-fmt').style.display=FORMATS.exp?'':'none';
 const sel=$('db-load');sel.innerHTML='<option value="">Pilih deck…</option>';[...BUILTINS,...store.get()].forEach(d=>{const o=document.createElement('option');o.value=d.id;o.textContent=d.name+(isBuiltin(d.id)?' (bawaan)':'');sel.append(o)});sel.value=DB.id||'';
 $('db-name').value=DB.name||'';updDB()}
/* zoom susun deck: carousel kartu (urutan grid yang tampil), pilih varian, jumlah per varian; scroll/geser di kartu tengah = info efek */
function dbZoom(k,v){if(zOut)zEnd();const z=$('zoom'),open=z.matches('.on.db'),inf=open&&z.classList.contains('info'),r=!open&&!RMO&&$('t-'+k)?.querySelector('img')?.getBoundingClientRect();DB.z={k,v:v||shownV(k)};
 zoomCard({...CARDS[k],img:DB.z.v},1);z.classList.add('db');z.classList.toggle('info',inf);if(inf)zFit();$('zside').scrollTop=0;crSync(open);zRender();
 const t=$('t-'+k);if(t)t.scrollIntoView({block:'nearest'});if(!open){$('zx').focus({preventScroll:true});if(r)zFly(r,1)}}
function zRender(){const{k,v}=DB.z,c=CARDS[k],n=vCnt(k,v),vs=vars(k);
 $('zvar').innerHTML=vs.length>1?vs.map((id,i)=>{const q=vCnt(k,id),l=(c.altl||{})[id];return`<button data-v="${id}" class="${id===v?'on':''}" aria-pressed="${id===v}" aria-label="Varian ${i+1}${l?', '+esc(l):''}${q?`, ${q} di deck`:''}"${l?` title="${esc(l)}"`:''}>Varian ${i+1}${q?`<b>${q}</b>`:''}</button>`}).join(''):'';
 const no=noAdd(k);
 $('zn').textContent=n;$('zmin').disabled=!n;$('zplus').setAttribute('aria-disabled',!!no);$('ztip').textContent=no;if(!no)$('ztip').classList.remove('on');$('zdk').innerHTML=`<b>${total()}/60</b> kartu di deck`;zNav();   // + tidak memakai disabled: tombol mati tidak menerima hover/tap, padahal alasannya harus bisa dibaca (user 2026-11-22)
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
CR.el.addEventListener('contextmenu',e=>e.preventDefault());   // tekan lama di HP jangan membuka menu gambar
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
/* saring tile tanpa membuat ulang (ribuan kartu): cari nama/serangan/Ability dan tipe. Tampilan Deck Anda (DB.only) = semua kartu di deck: cari dan tipe diabaikan supaya rekapnya lengkap; kategori bisa dilipat, lipatannya terpisah dari Semua kartu (dbShut) */
const SRCH={};const srch=k=>SRCH[k]||(SRCH[k]=(()=>{const c=CARDS[k];return[c.ni,c.n,...(c.atk||[]).map(a=>a.n),c.ab?c.ab.n:''].join(' ').toLowerCase()})());
function dbFilter(){const only=DB.only,q=only?'':$('db-q').value.trim().toLowerCase(),t=only?'':$('db-t').value;let n=0;
 for(const h of $('db-grid').querySelectorAll('h3')){const box=h.nextElementSibling;let v=0;
  for(const d of box.querySelectorAll('.tile')){const k=d.id.slice(2),c=CARDS[k],ok=(!q||srch(k).includes(q))&&(!t||(t==='T'?isTrainer(c):t==='E'?isEn(c):c.k==='pokemon'&&c.type===t))&&(!only||DB.list[k]>0);d.hidden=!ok;if(ok)v++}
  for(const s of box.querySelectorAll('.dbsub')){let e=s.nextElementSibling,any=false;while(e&&e.tagName!=='H4'){if(!e.hidden)any=true;e=e.nextElementSibling}s.hidden=!any}
  h.hidden=box.hidden=!v;n+=v}
 $('db-n').textContent=only?'':`${n} kartu`;const e=$('db-grid').querySelector('.dbempty');if(e){e.hidden=n>0;e.textContent=only?'Deck masih kosong. Buka Semua kartu, lalu tekan + pada kartu.':'Tidak ada kartu yang cocok. Ubah kata kunci atau filter.'}}
['db-q','db-t'].forEach(i=>$(i).addEventListener('input',dbFilter));
function dbView(only){DB.only=only;[...$('db-view').children].forEach((b,i)=>{b.className=!!i===only?'on':'';b.setAttribute('aria-pressed',!!i===only)});
 $('db').classList.toggle('only',only);$('db-q').disabled=$('db-t').disabled=only;
 for(const h of $('db-grid').querySelectorAll('h3')){const s=dbShut().has(h.dataset.n);h.classList.toggle('shut',s);h.firstChild.setAttribute('aria-expanded',!s)}   // tiap tampilan memakai lipatannya sendiri
 dbFilter();$('db-grid').scrollTop=0}
function updDB(){
 for(const k of Object.keys(CARDS)){const t=$('t-'+k);if(!t)continue;const n=DB.list[k]||0,im=t.querySelector('img'),src=IMG[shownV(k)],sk=t.querySelector('.skb');if(im.getAttribute('src')!==src){im.classList.add('sk');im.src=src}if(sk)sk.classList.toggle('on',!!DB.art[k]);t.querySelector('span').textContent=n;t.classList.toggle('on',n>0);const[bm,bp]=t.querySelectorAll('.ctl button');bm.disabled=!n;bp.setAttribute('aria-disabled',!canAdd(k))}   // + tidak memakai disabled: alasannya harus bisa di-hover/ketuk
 for(const[name,fn]of CLUSTERS){const e=$('cc-'+name);if(e)e.textContent=Object.entries(DB.list).filter(([k])=>fn(CARDS[k])).reduce((a,[,v])=>a+v,0)}
 const n=total(),ok=legal(DB.list,DB.fmt).ok;let sum=`<div class="dcount"><b>${n}/60</b><span>kartu di deck</span><em class="${ok?'ok':'no'}">${ic(ok?'check':'x')} ${ok?'Sah':'Belum sah'}</em><button class="dtog" aria-controls="db-side" aria-expanded="${$('db-side').classList.contains('open')}">Kelola</button></div><div class="bar${n===60?' full':''}"><i style="width:${n/60*100}%"></i></div><div class="kinds">`;
 for(const[name,fn]of CLUSTERS){const v=Object.entries(DB.list).filter(([k])=>fn(CARDS[k])).reduce((a,[,q])=>a+q,0);sum+=`<span>${name}</span><b>${v}</b>`}
 $('db-sum').innerHTML=sum+'</div>';
 let chk='';for(const f of Object.keys(FORMATS)){const l=legal(DB.list,f);chk+=`<div class="chk"><div class="${l.ok?'ok':'no'}">${ic(l.ok?'check':'x')} ${l.ok?'Sah':'Belum sah'}: ${FORMATS[f].n}</div>${l.issues.map(i=>`<div class="no">· ${i}</div>`).join('')}${f===DB.fmt?l.warn.map(i=>`<div class="wn">${ic('alert')} ${i}</div>`).join(''):''}</div>`}
 $('db-chk').innerHTML=chk;
 $('db-rec').innerHTML=ic('spark')+(n?' Lengkapi otomatis':' Deck rekomendasi');$('db-rec').disabled=n>=60;
 $('db-del').disabled=!DB.id||isBuiltin(DB.id);$('db-clear').disabled=!n;if(DB.only)dbFilter()}
$('db-back').onclick=()=>showScr('menu');
$('db-side').addEventListener('click',e=>{const t=e.target.closest('.dtog');if(!t)return;t.setAttribute('aria-expanded',$('db-side').classList.toggle('open'))});   // HP: panel deck jadi bilah tipis (jumlah + sah/belum); Kelola membuka rincian, nama, simpan
$('db-rec').onclick=()=>{const d=!total()&&(buildRecDeck(DB.fmt)||buildGenDeck(DB.fmt)||buildDeck(DB.fmt));DB.list=d?d.L:recommend(DB.list);updDB();$('db-chk').insertAdjacentHTML('afterbegin',`<div class="chk ok">${ic('spark')} ${d?`Deck rekomendasi dimuat: ${esc(d.name)}.`:'Dilengkapi jadi 60 kartu: Trainer staple dan Energi.'}</div>`)};   // deck kosong: Pokémon acak, susunan mengikuti pola list turnamen Limitless (fx.js)
$('db-clear').onclick=()=>{DB.list={};DB.art={};DB.id=null;DB.name='';$('db-name').value='';$('db-load').value='';updDB()};
$('db-save').onclick=()=>{const name=$('db-name').value.trim();if(!name){$('db-name').focus();$('db-chk').insertAdjacentHTML('afterbegin','<div class="chk no">Isi nama deck dulu.</div>');return}
 const a=store.get();let id=DB.id&&!isBuiltin(DB.id)?DB.id:null;const rec={id:id||('d'+Date.now()),name,list:{...DB.list},art:cpArt(DB.art)};const i=a.findIndex(x=>x.id===rec.id);if(i>=0)a[i]=rec;else a.push(rec);store.set(a);DB.id=rec.id;DB.name=name;renderDB();
 $('db-chk').insertAdjacentHTML('afterbegin',`<div class="chk ok">${ic('save')} Tersimpan di perangkat ini: ${esc(name)}</div>`)};
$('db-del').onclick=async()=>{if(!DB.id||isBuiltin(DB.id))return;const d=store.get().find(x=>x.id===DB.id);if(!d)return;
 if(await dlg(`<h2>Hapus deck?</h2><p>Deck <b>${esc(d.name)}</b> dihapus dari perangkat ini dan tidak bisa dikembalikan.</p>`,[['Hapus deck','y','atk'],['Batal','n','ghost']])!=='y')return;
 store.set(store.get().filter(x=>x.id!==DB.id));DB.id=null;DB.name='';renderDB();$('db-chk').insertAdjacentHTML('afterbegin',`<div class="chk ok">${ic('check')} Deck dihapus: ${esc(d.name)}</div>`)};
$('db-load').onchange=e=>{const v=e.target.value;const d=[...BUILTINS,...store.get()].find(x=>x.id===v);if(d){DB.list={...d.list};DB.art=cpArt(d.art);DB.id=d.id;DB.name=isBuiltin(d.id)?'':d.name;$('db-name').value=DB.name;updDB()}};
renderMenu();
