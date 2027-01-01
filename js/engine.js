/* ===== MESIN ATURAN (tanpa DOM/Three.js) ===== */
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),opp=s=>s==='p'?'o':'p',rnd=n=>Math.random()*n|0;
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
let UID=0,G=null;const FX={},DEC={p:null,o:null};
const fx=async(k,...a)=>FX[k]?FX[k](...a):undefined,ask=(sd,k,o)=>DEC[sd][k](o);
const mk=key=>({...CARDS[key],key,id:++UID}),rm=(a,x)=>{const i=a.indexOf(x);if(i>=0)a.splice(i,1)};
const isMon=c=>c.k==='pokemon',isBasic=c=>c.k==='pokemon'&&c.stage===0,isEn=c=>c.k==='energy'||c.k==='senergy',rule=c=>(c.prize||1)>1;
const inPlay=S=>[S.active,...S.bench].filter(Boolean),hp=m=>maxHp(m)-m.dmg,NC=[],cname=c=>{NC.push(c);if(NC.length>64)NC.splice(0,32);return c.ni||c.n};   // maxHp (js/fx.js): HP cetak + bonus Tool/Energi/Stadium
const mkMon=(card,sd)=>({id:card.id,card,under:[],dmg:0,en:[],tool:null,sp:null,poison:0,burn:0,x:{},t:G[sd].tn,evo:-1,used:{},paraTn:0});
/* catatan: kalimat (G.log) dan baris Battle Log (G.lg): t = potongan teks & objek kartu berselang-seling; kartunya diambil dari cname (NC) yang baru dipanggil saat kalimat disusun, dibaca dari belakang.
   k: 0 rincian aksi sebelumnya, 1 aksi, 2 serangan, 3 kepala giliran. q: tanpa pesan di arena */
const log=(t,k=0,q)=>{const P=[];let r=t;for(let i=NC.length;i--&&r;){const n=NC[i].id&&(NC[i].ni||NC[i].n),j=n?r.lastIndexOf(n):-1;if(j<0)continue;P.unshift(NC[i],r.slice(j+n.length));r=r.slice(0,j)}
 NC.length=0;(G.lg=G.lg||[]).push({k,t:[r,...P]});G.log.push(t);fx('log',t,q)};
const who=sd=>sd==='p'?'Kamu':'Bot';
function newSide(sd,list,art){/*S.stad: Stadium sudah dimainkan giliran ini; art: kunci kartu -> {id gambar varian: jumlah salinan}, sisa salinan memakai cetakan utama*/const deck=shuf(Object.entries(list).flatMap(([k,q])=>{const im=Object.entries((art||{})[k]||{}).flatMap(([id,n])=>Array(n).fill(+id));return Array.from({length:q},(_,i)=>{const c=mk(k);c.own=sd;if(im[i])c.img=im[i];return c})}));
 return{sd,deck,hand:[],prizes:[],discard:[],active:null,bench:[],tn:0,en:0,sup:0,ret:0,used:{},koMark:0,koFlag:0,mull:0,ready:0,stad:0}}
/* ---------- energi & biaya ---------- */
/* token Energi: huruf tipe, '*' = semua tipe, 'P|D' = salah satu dari tipe itu (Energi Spesial umum: senProv di js/fx.js) */
const provides=m=>{const d=G&&G.p?(inPlay(G[ownerOf(m)]).map(x=>pab(x,'pEnDouble')).find(Boolean)||{}).t:null;   // Meganium: Energi Dasar tipe itu = 2 Energi (tidak berlipat)
 return m.en.flatMap(c=>c.k==='senergy'?(c.g?senProv(c,m):[m.card.stage===0?'*':'C']):c.t===d?[c.t,c.t]:[c.t])};
function afford(m,cost){cost=atkCost(m,cost);const p=provides(m);let wild=p.filter(x=>x==='*').length;const pool=p.filter(x=>x.length===1&&x!=='*'),multi=p.filter(x=>x.includes('|'));
 for(const n of [...cost].filter(x=>x!=='C')){const k=pool.indexOf(n);if(k>=0){pool.splice(k,1);continue}const j=multi.findIndex(t=>t.split('|').includes(n));if(j>=0){multi.splice(j,1);continue}if(wild>0)wild--;else return false}
 return pool.length+multi.length+wild>=[...cost].filter(x=>x==='C').length}
const hasType=(m,t)=>provides(m).some(x=>x===t||x==='*'||x.split('|').includes(t));
/* Ability/Tool umum (kartu H/I/J): langkah pasif di g; Stadium bisa mematikan Tool (toolsOff) atau Ability tipe tertentu (abOff) */
const pab=(m,op)=>{const a=m&&m.card.ab,s=a&&a.passive&&a.g&&a.g.find(s=>s.op===op);return s&&!abOff(m)&&(!s.if||!!(G&&G.p)&&gCond(s.if,ownerOf(m),m,s))?s:undefined},ptool=(m,op)=>tOps(m,op)[0];
/* Pokémon 2 tipe (pDual) & kata "Pokémon {X}" untuk Pokémon di Arena */
const mTypes=m=>{const q=pab(m,'pDual');return q?q.ts:[m.card.type]},isT=(m,t)=>m.card.type===t||mTypes(m).includes(t);
const rcost=m=>{let r=m.card.retreat-(toolsOf(m).some(t=>t.key==='balloon')&&!toolsOff()?2:0);const tr=ptool(m,'toolRet'),tf=ptool(m,'toolRetFree');if(tr)r-=tr.n;
 const S=G&&G.p&&(G.p.active===m?G.p:G.o&&G.o.active===m?G.o:null);if(S&&!pab(m,'pNoAbEff'))for(const x of inPlay(G[opp(S.sd)])){const q=pab(x,'pOppRetUp');if(q&&(!q.evo||m.card.stage>0))r+=q.n}
 r=retMod(m,r);if(S)for(const b of S.bench){const q=pab(b,'pBenchRet');if(q)r-=q.n}
 if(tf&&hp(m)<=tf.hp||pab(m,'pFreeRet')&&!m.en.length||S&&inPlay(S).some(x=>{const q=pab(x,'pTeamFreeRet');return q&&hasType(m,q.enT)}))r=0;   // "tidak membutuhkan Energi untuk Mundur" menang atas penambah biaya
 return Math.max(0,r)};
/* ---------- primitif ---------- */
function draw(sd,n){const S=G[sd];let k=0;while(k<n&&S.deck.length){S.hand.push(S.deck.pop());k++}return k}
async function shuffleDeck(sd){shuf(G[sd].deck);await fx('shuffle',sd)}
/* ambil kartu karena efek: kartu baru ditunjukkan dulu (fx 'drawn', untukmu menghadap layar) */
async function drawShow(sd,n){const k=draw(sd,n);if(k){fx('sync');await fx('drawn',sd,G[sd].hand.slice(-k))}return k}
/* semua lempar koin lewat fx('flips'): satu layar untuk 1 atau banyak koin (ala TCG Pocket); tx = teks aturan yang ditampilkan */
async function flips(sd,n,why,tx){const rs=Array.from({length:n},()=>Math.random()<.5);await fx('flips',sd,rs,why,tx);log(`${G.dadu?'🎲':'🪙'} ${why}: ${rs.map(r=>r?'sisi depan':'sisi belakang').join(', ')}`);return await reflip(sd,rs)?flips(sd,n,why,tx):rs}
const flip=async(sd,why,tx)=>(await flips(sd,1,why,tx))[0];
async function enforceBench(sd){const S=G[sd];while(S.bench.length>bmax(sd)){const ex=S.bench.length-bmax(sd);
 const m=await ask(sd,'mon',{title:`Cadangan melebihi batas ${bmax(sd)}. Pilih Pokémon yang dibuang (${ex} lagi)`,mons:S.bench,ctx:'target',sd,pref:x=>-mval(x)});discardMon(sd,m);log(`${cname(m.card)} dibuang karena Cadangan melebihi batas`);fx('sync')}}
/* pemilik Stadium membuang kelebihan Bench lebih dulu (teks Gua Besar Zero) */
async function enforceBoth(first){const f=first||(G.stadium?G.stadium.owner:G.cur);await enforceBench(f);await enforceBench(opp(f))}
function swapActive(sd,m){const S=G[sd],a=S.active;if(a){a.sp=null;a.poison=0;a.burn=0;a.opal=0;a.x={};a.bx=m.bx;S.bench.push(a)}S.bench=S.bench.filter(x=>x!==m);S.active=m;m.inTn=G.cur===sd?S.tn:-1;if(G.cur===sd&&G.phase==='play'){(G.moved=G.moved||[]).push({sd,out:a,in:m});if(a)swapFx(sd,a,m)}fx('sync')}   // G.moved: dibaca moveFx (Ability "saat masuk/kembali dari Arena Bertarung")
function discardMon(sd,m,hand){const S=G[sd];(hand?S.hand:S.discard).push(...m.under,m.card);S.discard.push(...m.en,...toolsOf(m));if(S.active===m)S.active=null;S.bench=S.bench.filter(x=>x!==m)}
const sideMons=sd=>inPlay(G[sd]);
const bmax=sd=>{const st=G.stadium&&G.stadium.card;return st&&st.bench8&&inPlay(G[sd]).some(m=>m.card.tera)?8:5};
const firstTurn=sd=>G.first===sd&&G[sd].tn===1;
/* ---------- damage, KO, prize ---------- */
/* Kelemahan yang berlaku saat att menyerang def (Bertarung di sisi defSd): {t: tipe, x: pengali} atau null. Dipakai calcDmg dan label di papan */
function lemah(att,def,defSd){const asd=opp(defSd),wt=def.x&&def.x.weakTo;
 let t=(inPlay(G[asd]).map(x=>pab(x,'pWeakTo')).find(s=>s&&isT(def,s.from))||{}).to||def.card.weak;   // Clefairy Lillie ex: Kelemahan Pokémon Naga lawan jadi Psikis
 if(wt&&G[wt.sd].tn<=wt.tn)t=wt.t;if(def.x&&def.x.noWeak===G[asd].tn&&G.cur===asd)t=null;   // efek serangan: Kelemahan diganti / dihapus sementara
 return t&&isT(att,t)?{t,x:([...inPlay(G.p),...inPlay(G.o)].map(x=>pab(x,'pWeakX')).find(Boolean)||{x:2}).x}:null}   // pWeakX: Illumise + Volbeat, 3 kali lipat
/* kerusakan serangan sesudah semua efek pasif: tanpa lempar koin dan tanpa mengubah papan, jadi juga dipakai perkiraan di menu serangan.
   why = alasan kerusakannya jadi 0; berry = Tool pengurang yang terpakai */
function calcDmg(att,def,defSd,base,X=G.gx||{ign:{}}){   // X: serangan umum yang sedang berjalan (abaikan Kelemahan/Resistansi/efek)
 let d=base,lw=null;const D=G[defSd],isAct=D.active===def,asd=opp(defSd),now=G[asd].tn,byOpp=!!(att&&G.cur===asd),nm=cname(def.card),nol=why=>({d:0,why});
 if(!isAct&&def.card.tera)return nol(`${nm} (Terastal di Cadangan) tidak menerima kerusakan serangan`);
 if(!isAct&&byOpp&&pab(def,'pBenchSafe'))return nol(`${nm} (di Cadangan) tidak menerima kerusakan serangan`);
 if(!isAct&&byOpp&&inPlay(D).some(x=>{const s=pab(x,'pBenchGuard');return s&&(!s.norule||!rule(def.card))}))return nol(`${nm} (di Cadangan) terlindung dari kerusakan serangan`);   // Shaymin, Rabsca
 if(isAct&&att&&def.opal&&G.cur===opp(defSd)&&G[G.cur].tn===def.opal&&att.card.stage===0&&att.card.type!=='C')return nol(`Crown Opal: ${nm} tidak menerima kerusakan dari Pokémon Basic`);
 const ign=X.ign.eff||isAct&&byOpp&&!!pab(att,'pIgnEff'),kebal=!!pab(att,'pNoAbEff');   // kebal: penyerang tidak terpengaruh efek Ability lawan
 if(byOpp&&att===G[asd].active&&att.tool&&!kebal)for(const x of inPlay(D)){const q=pab(x,'pOppToolDown');if(q)d=Math.max(0,d-q.n)}   // Garbodor
 if(att&&att.x&&att.x.weak&&att.x.weak.tn===now&&G.cur===asd)d=Math.max(0,d-att.x.weak.n);   // efek pada penyerang: sebelum Kelemahan
 if(isAct&&byOpp){for(const s of tOps(att,'toolBoost'))if((!s.ex||rule(def.card))&&(!s.norule||!rule(att.card))&&(!s.poisoned||att.poison)&&(!s.name||att.card.n===s.name)&&ownerIs(att.card,s.o))d+=s.n;
  for(const s of stOps('stBoost'))if(ownerIs(att.card,s.o))d+=s.n;
  for(const b of G[asd].boost||[])if(b.tn===now&&(!b.ex||rule(def.card))&&(!b.t||att.card.type===b.t)&&(!b.norule||!rule(att.card)))d+=b.n;   // Trainer "pada giliran ini"
  if(att.x&&att.x.boost&&att.x.boost.tn===now)d+=att.x.boost.n;const ra=pab(D.active,'pRedAll');if(ra&&att===G[asd].active&&!kebal)d=Math.max(0,d-ra.n);
  const pb=pab(att,'pBoost');if(pb)d+=pb.per?pb.n*gCount(pb.per,asd,att,pb):pb.n;
  const once=new Set();for(const x of inPlay(G[asd])){const s=pab(x,'pTeamBoost');if(!s||s.once&&once.has(x.card.ab.n))continue;   // Snorlax Hop (tidak berlipat), Iron Crown ex (Pokémon Futur), Victini
   if(ownerIs(att.card,s.o)&&(!s.futur||att.card.tag==='futur'&&att.card.n!==s.not)&&(!s.ts||s.ts.some(t=>isT(att,t)))&&(!s.evo||att.card.stage>0)&&(!s.vsEvo||def.card.stage>0)){d+=s.n;once.add(x.card.ab.n)}}}
 if(isAct&&att){lw=X.ign.weak?null:lemah(att,def,defSd);if(lw)d*=lw.x;if(def.card.res&&isT(att,def.card.res)&&!X.ign.res)d=Math.max(0,d-30)}
 if(isAct&&att&&def.x&&G.cur===asd&&!ign){if(def.x.vuln&&def.x.vuln.tn===now)d+=def.x.vuln.n;const sh=def.x.shield;if(sh&&sh.tn===now&&(!sh.basic||att.card.stage===0)&&(!sh.exOnly||rule(att.card))&&(!sh.upto||d<=sh.upto)&&(!sh.evo||att.card.stage>0)&&(!sh.ab||att.card.ab&&!abOff(att))&&(!sh.burned||att.burn)&&(!sh.tag||att.card.tag===sh.tag))return nol(`${nm} tidak menerima kerusakan (efek sebelumnya)`);if(def.x.red&&def.x.red.tn===now&&(!def.x.red.evo||att.card.stage>0))d=Math.max(0,d-def.x.red.n)}
 let berry=null;
 if(byOpp&&!ign){if(pab(def,'pNoEx')&&rule(att.card))return nol(`${nm} tidak menerima kerusakan dari Pokémon ex`);
  if(pab(def,'pNoDmgFromAb')&&att.card.ab&&!abOff(att))return nol(`${nm} tidak menerima kerusakan dari Pokémon yang memiliki Ability`);
  if(stOp('stNeutral')&&!rule(def.card)&&rule(att.card))return nol(`${nm} tidak menerima kerusakan dari Pokémon ex (Stadium)`);
  const nd=pab(def,'pNoDmg'),ts=D.active&&D.active.x&&D.active.x.teamShield;if(nd&&!nd.ge&&(!nd.ex||rule(att.card))&&(!nd.basic||att.card.stage===0)&&(!nd.tera||att.card.tera)&&(!nd.sen||att.en.some(e=>e.k==='senergy')))return nol(`${def.card.ab.n}: ${nm} tidak menerima kerusakan`);
  if(ts&&ts.tn===now&&def.card.tag===ts.tag&&rule(att.card))return nol(`${nm} tidak menerima kerusakan dari Pokémon ex (Protect Code)`);
  if(inPlay(D).some(x=>{const q=pab(x,'pTeamNoDmg');return q&&x!==D.active&&att.en.length<=q.enLE}))return nol(`${nm} tidak menerima kerusakan dari Pokémon dengan Energi sedikit`);   // Bastiodon di Cadangan
  const rd=pab(def,'pRed');let pr=(rd&&(!rd.from||rd.from.some(t=>isT(att,t)))?rd.n:0)+((pab(D.active,'pTeamRed')||{}).n||0);
  const ar=new Set();for(const x of inPlay(D)){const q=pab(x,'pAllRed');if(!q||q.once&&ar.has(x.card.ab.n)||q.pos==='bench'&&x===D.active||q.two&&inPlay(D).filter(y=>y.card.n===x.card.n).length<2||q.p&&!gm(defSd,q.p)(def)||q.enT&&!hasType(def,q.enT))continue;ar.add(x.card.ab.n);pr+=q.n}   // Ability yang melindungi Pokémon sendiri   // pTeamRed: Ability Pokémon Bertarung melindungi semua Pokémon sendiri
  for(const s of tOps(def,'toolRed'))if((!s.from||s.from.includes(att.card.type))&&(!s.ht||isT(def,s.ht))&&(!s.fromAb||att.card.ab&&!abOff(att)))pr+=s.n;
  for(const s of stOps('stRed'))if(s.t?isT(def,s.t):ownerIs(def.card,s.o))pr+=s.n;for(const g of D.guard||[])if(g.tn===now&&(!g.t||isT(def,g.t)))pr+=g.n;
  berry=d>0&&tOps(def,'berry').find(s=>isT(att,s.t));if(berry)pr+=berry.n;if(pr)d=Math.max(0,d-pr);if(nd&&nd.ge&&d>=nd.ge)return nol(`${def.card.ab.n}: ${nm} tidak menerima kerusakan ${nd.ge} atau lebih`)}
 return{d,berry,ign,lw}}
async function hitMon(att,def,defSd,base){
 const X=G.gx||{ign:{}},r=calcDmg(att,def,defSd,base,X),isAct=G[defSd].active===def,asd=opp(defSd),now=G[asd].tn,byOpp=!!(att&&G.cur===asd),berry=r.berry;let d=r.d;const pakai=berry?[berry.tl]:[];if(r.why){log(r.why);fx('hit',def.id,0,att&&att.card.type);return 0}
 if(d>0&&!r.ign&&(def.card.key==='cinccino'&&!abOff(def)||pab(def,'pFlipNoDmg'))&&await flip(defSd,def.card.ab.n,def.card.ab.tx)){log(`${def.card.ab.n} mencegah kerusakan`);d=0}
 if(d>0&&byOpp&&def.dmg===0&&d>=hp(def)){const tsv=tOps(def,'survive')[0],sv=pab(def,'pSurvive')||tsv;   // HP masih penuh: bertahan dgn sisa HP
  if(sv){d=hp(def)-sv.n;log(`${cname(def.card)} bertahan dengan sisa HP ${sv.n}`);if(sv===tsv)pakai.push(sv.tl)}}
 const sf=d>0&&byOpp&&d>=hp(def)&&pab(def,'pSurviveFlip');   // Annihilape: lempar koin, sisi depan = tidak KO, sisa HP 10
 if(sf&&await flip(defSd,def.card.ab.n,def.card.ab.tx)){d=Math.max(0,hp(def)-sf.n);log(`${cname(def.card)} bertahan dengan sisa HP ${sf.n}`)}
 if(d>0){def.dmg+=d;if(byOpp&&hp(def)<=0)def.koByAtk=1;if(G.gx&&isAct)G.gx.dealt=d;fx('hit',def.id,d,att&&att.card.type,0,r.lw&&'weak');log(`${cname(def.card)} menerima ${d} kerusakan`)}else fx('hit',def.id,0,att&&att.card.type);   // damage 0 bukan serangan gagal: serangannya tetap tampil, angkanya 0
 if(d>0&&byOpp&&isAct&&def.x&&def.x.reflect===now){att.dmg+=d;fx('hit',att.id,d,null,1);log(`${cname(att.card)} menerima ${d/10} Token Kerusakan (efek serangan sebelumnya)`)}
 if(d>0&&byOpp){if(def.hitT!==now){def.hitT=now;def.hitD=0}def.hitD+=d;const sp=def.x&&def.x.spiky;if(isAct&&sp&&sp.tn===now){await fx('settle');att.dmg+=10*sp.n;fx('hit',att.id,10*sp.n,null,1);log(`${cname(att.card)} menerima ${sp.n} Token Kerusakan`)}}   // catatan damage per giliran lawan
 for(const tl of pakai){await fx('settle');await fx('toolspot',tl,def);dropTool(defSd,def,tl);log(`${cname(tl)} ${berry&&tl===berry.tl?'mengurangi kerusakan lalu ':''}dibuang`);fx('sync')}   // Beri & Penyokong Bertahan Hidup
 if(d>0&&byOpp&&!pab(att,'pNoAbEff')){const pc=pab(def,'pCtrAtk'),ps=isAct&&pab(def,'pStatusAtk'),bal=async(n,ab)=>{if(!n)return;await fx('settle');att.dmg+=10*n;fx('hit',att.id,10*n,null,1);log(`${ab.n}: ${cname(att.card)} menerima ${n} Token Kerusakan`)};   // Ability pasif: membalas penyerang
  if(pc&&(isAct||pc.any))await bal(pc.per?pc.n*gCount(pc.per,defSd,def,pc):pc.n,def.card.ab);
  if(isAct)for(const x of inPlay(G[defSd])){const q=pab(x,'pTeamCtr');if(q&&(!q.t||isT(def,q.t))&&(!q.names||q.names.includes(def.card.n)))await bal(q.n,x.card.ab)}   // Spiritomb, Wishiwashi
  if(isAct&&pab(def,'pHitDiscEn')&&att.en.length){await fx('settle');const[e]=await chooseEn(defSd,att,1,`Pilih 1 Energi ${cname(att.card)} untuk dibuang`,def.card);rm(att.en,e);G[asd].discard.push(e);log(`${def.card.ab.n}: Energi ${cname(att.card)} dibuang`);fx('sync')}
  if(ps){await fx('settle');if(ps.s==='poison')att.poison=1;else if(ps.s==='burn')att.burn=1;else setSp(att,asd,ps.s);log(`${def.card.ab.n}: ${cname(att.card)} menjadi ${CONDN[ps.s]}`);fx('sync')}}
 if(d>0&&byOpp&&isAct){const q=pab(def,'pHitCall');if(q)await hitCall(def,defSd,q);await onHitFx(def,defSd,att,d)}   // Tool & Energi Spesial yang bereaksi saat terkena
 if(d>0&&att&&isAct&&toolsOf(def).some(t=>t.key==='helmet')&&isT(def,'D')&&!toolsOff()){await fx('settle');await fx('toolspot',toolsOf(def).find(t=>t.key==='helmet'),def,att);att.dmg+=40;fx('hit',att.id,40,def.card.type);log(`Helm Punk: ${cname(att.card)} menerima 4 Token Kerusakan`)}
 return d}
const winnersNow=()=>{const w=[];for(const sd of['p','o']){if(G[sd].prizes.length===0)w.push(sd);if(inPlay(G[opp(sd)]).length===0&&!w.includes(sd))w.push(sd)}return w};
async function resolveKO(){
 const kos=[];for(const sd of['p','o'])for(const m of inPlay(G[sd]))if(hp(m)<=0)kos.push({sd,m,act:G[sd].active===m});
 if(!kos.length)return await fixTools()?resolveKO():undefined;
 const byAtk=k=>!!(G.atk&&G.atk.sd!==k.sd&&k.m.koByAtk);   // KO karena kerusakan serangan lawan (hitMon); bukan Token Kerusakan yang ditaruh, Checkup, atau efek sendiri
 const A=G.atk&&G.atk.a;for(const k of kos)Object.assign(k,koCount(k,byAtk(k),A));   // potongan & tambahan Kartu Point dihitung sebelum ada yang dibuang
 for(const k of kos){const{sd,m}=k;log(`💥 ${cname(m.card)} (${who(sd)}) KO!`,1);await fx('ko',m.id);if(byAtk(k))await koPre(k);discardMon(sd,m,k.hand);if(sd!==G.cur&&!G.inCheck){G[sd].koMark=1;(G[sd].koCards=G[sd].koCards||[]).push(m.card);if(byAtk(k)){G[sd].koMarkAtk=1;(G[sd].koAtkCards=G[sd].koAtkCards||[]).push(m.card)}}/* KO saat Checkup = di antara giliran, bukan di giliran lawan */fx('sync');if(byAtk(k)){await onKOFx(m,sd);await koAfter(k,A);if(A&&hp(A)<=0&&inPlay(G[G.atk.sd]).includes(A)&&!kos.some(q=>q.m===A))kos.push({sd:G.atk.sd,m:A,act:G[G.atk.sd].active===A,cut:0})}}   // penyerang ikut KO karena Ability Pokémon yang KO
 await sleep(0);
 for(const sd of[G.cur,opp(G.cur)]){let n=kos.filter(k=>k.sd===opp(sd)).reduce((a,k)=>a+Math.max(0,(k.m.card.prize||1)-k.cut)+((b=>b&&b.sd===sd&&b.tn===G[sd].tn?b.n:0)(k.m.x&&k.m.x.bounty)),0);
  if(n&&G.atk&&G.atk.sd===sd&&G.atk.tera&&G[sd].briar===G[sd].tn&&kos.some(k=>k.m===G.atk.act&&byAtk(k))){n++;log('Briar: +1 Kartu Point')}
  if(n&&G.atk&&G.atk.sd===sd&&G.atk.plus&&kos.some(k=>k.sd===opp(sd)&&byAtk(k))){n+=G.atk.plus;log(`Efek serangan: +${G.atk.plus} Kartu Point`)}   // Unown
  for(const k of n?kos.filter(k=>k.sd===opp(sd)):[]){if(k.plus){n+=k.plus;log(`Efek kartu: +${k.plus} Kartu Point`)}if(k.flip&&await flip(sd,k.flip.n,k.flip.tx)){n++;log(`${k.flip.n}: +1 Kartu Point`)}}
  if(n)await takePrizes(sd,n)}
 const w=winnersNow();if(w.length)return endGame(w.length>1?'tie':w[0]);
 for(const sd of[G.cur,opp(G.cur)]){const S=G[sd];if(!S.active&&S.bench.length){
   const m=await ask(sd,'mon',{title:'Pokémon Bertarung-mu KO. Majukan pengganti dari Cadangan',mons:S.bench,ctx:'promote',sd});swapActive(sd,m);log(`${who(sd)} memajukan ${cname(m.card)}`,1)}}
 await enforceBoth();fx('sync');if(await fixTools())await resolveKO()}   // Tool kedua yang hilang bisa menurunkan HP maksimum
async function takePrizes(sd,n){const S=G[sd],k=Math.min(n,S.prizes.length);if(!k)return;if(G.cur===sd&&!G.inCheck)S.tookNow=(S.tookNow||0)+k;   // Kartu Point yang diambil di giliran sendiri (dibaca lawan di giliran berikutnya)
 const ch=await ask(sd,'prizes',{prizes:S.prizes,n:k});
 await fx('revealPrizes',sd,ch);
 for(const c of ch){S.prizes.splice(S.prizes.indexOf(c),1);delete c.up;S.hand.push(c);log(`${who(sd)} mengambil 1 Kartu Point (${S.prizes.length} tersisa)`,1);log(sd==='p'?`${cname(c)} masuk ke tanganmu`:'1 kartu masuk ke tangan Bot',1,1)}fx('sync')}
function endGame(r){if(G.over)return;G.over=r;log(r==='tie'?'Seri!':`🏆 ${who(r)} menang!`,1);fx('end',r);if(G.turnResolve)G.turnResolve()}
/* ---------- Pokémon Checkup ---------- */
async function checkup(){
 const sides=['p','o'];let any=0;await fx('settle');   // efek serangan selesai terlihat dulu
 if(stOp('stNoCondEn'))for(const sd of sides)for(const m of inPlay(G[sd]))if(condBlocked(m)&&conds(m).length){m.sp=null;m.poison=0;m.burn=0;log(`${cname(m.card)} pulih dari semua Kondisi Khusus (Stadium)`)}
 const sp=stOp('stPoison');
 for(const sd of sides){const m=G[sd].active;if(m&&m.poison){const n=10*m.poison+(sp&&m.card.type!==sp.not?10*sp.n:0)+10*((pab(G[opp(sd)].active,'pPoisonUp')||{}).n||0);m.dmg+=n;any=1;fx('hit',m.id,n,null,0,'poison');log(`☠️ ${cname(m.card)} terkena Racun (+${n})`,1)}}   // m.poison = jumlah Token Kerusakan per Checkup (biasanya 1); pPoisonUp: Pecharunt lawan di Arena Bertarung
 if(any)await fx('settle');   // HP turun karena Racun dulu, baru Luka Bakar & lempar koin
 for(const sd of sides){const m=G[sd].active;if(m&&m.burn){const n=20+(pab(m,'pNoAbEff')?0:10*inPlay(G[opp(sd)]).reduce((k,x)=>k+(pab(x,'pBurnUp')||{n:0}).n,0));m.dmg+=n;any=1;fx('hit',m.id,n,null,0,'burn');log(`🔥 ${cname(m.card)} terkena Luka Bakar (+${n})`,1);await fx('settle');if(await flip(sd,'Luka Bakar','Pemeriksaan Pokémon: Luka Bakar. Sisi depan = pulih.')){m.burn=0;log(`${cname(m.card)} pulih dari Luka Bakar`)}}}
 for(const sd of sides){const m=G[sd].active;if(m&&m.sp==='asleep'){if(await flip(sd,'Tidur','Pemeriksaan Pokémon: Tidur. Sisi depan = bangun.')){m.sp=null;log(`${cname(m.card)} bangun`,1)}else if(pab(m,'pSleepHeal'))heal(sd,m,m.dmg)}}
 for(const sd of sides){const m=G[sd].active;if(m&&m.sp==='paralyzed'&&sd===G.cur&&G[sd].tn>m.paraTn){m.sp=null;log(`${cname(m.card)} pulih dari Lumpuh`,1)}}
 checkCtr();fx('sync');G.inCheck=1;try{await resolveKO()}finally{G.inCheck=0}void any}
/* pulihkan HP (Obat Luka, Lumiose Galette): fx 'heal' = angka hijau & cahaya ala Pocket; kembalikan jumlah yang benar-benar dipulihkan */
function heal(sd,m,n){if(m.dmg>0&&G[sd].active===m&&!pab(m,'pNoAbEff')&&inPlay(G[opp(sd)]).some(x=>pab(x,'pNoHeal'))){log(`${cname(m.card)} tidak bisa dipulihkan (Ability lawan)`);return 0}   // Yveltal
 const h=Math.min(n,m.dmg);if(h>0){m.dmg-=h;m.healTn=G[sd].tn;fx('heal',m.id,h);log(`💚 ${cname(m.card)} memulihkan ${h} HP`)}return h}
const CONDN={asleep:'Tidur',confused:'Pusing',paralyzed:'Lumpuh',poison:'Racun',burn:'Luka Bakar'},conds=m=>[m.sp,m.poison&&'poison',m.burn&&'burn'].filter(Boolean);   // nama resmi di kartu Indonesia
function cureOne(m,k){if(k==='poison')m.poison=0;else if(k==='burn')m.burn=0;else if(m.sp===k)m.sp=null;log(`${cname(m.card)} pulih dari ${CONDN[k]}`);fx('sync')}
const setSp=(m,sd,s)=>{if(condBlocked(m,s)){log(`${cname(m.card)} tidak bisa menjadi ${CONDN[s]}`);return}m.sp=s;m.confN=0;if(s==='paralyzed')m.paraTn=G[sd].tn;log(`${cname(m.card)} menjadi ${CONDN[s]}`);fx('sync')};
/* ---------- aturan boleh/tidak ---------- */
function whyTrainer(sd,c){const S=G[sd],E=G[opp(sd)];if(c.k==='item'&&S.noItem===S.tn)return'Efek serangan lawan: tidak bisa memainkan Item giliran ini';if(locked(sd,c.k))return'Ability lawan: kartu ini tidak bisa dimainkan';
 if(c.ace&&inPlay(E).some(m=>m.tool&&pab(m,'pAceLock')))return'Ability lawan: kartu ACE SPEC tidak bisa dimainkan';   // Genesect yang mengenakan Pokémon Tool
 if(S.endNow)return'Giliran sudah berakhir';if(c.k==='stadium'){if(S.noStad===S.tn)return'Efek serangan lawan: tidak bisa memasang Stadium giliran ini';const on=(c.g||[]).find(s=>s.op==='stOn');if(on&&!(G.stadium&&cname(G.stadium.card)===on.name))return`Butuh Stadium ${on.name} di Arena`;if(S.stad&&!(on&&S.stadN===on.name))return'Sudah memainkan Stadium giliran ini';if(G.stadium&&G.stadium.card.n===c.n)return'Stadium dengan nama yang sama sedang aktif'}
 if(c.fossil)return'Seret ke Cadangan: fosil dimainkan sebagai Pokémon Basic';
 if(c.k==='supporter'){if(S.noSup===S.tn)return'Efek serangan lawan: tidak bisa memainkan Supporter giliran ini';if(firstTurn(sd)&&!(c.g&&c.g.some(s=>s.op==='firstOk')))return'Pemain pertama tidak boleh memakai Supporter di giliran pertama';if(S.sup)return'Sudah memakai Supporter giliran ini'}
 switch(c.key){
  case'poffin':if(S.bench.length>=bmax(sd))return'Cadangan penuh';break;
  case'eretrieval':if(!S.discard.some(x=>x.k==='energy'))return'Tidak ada Energi Dasar di Trash';break;
  case'stretcher':if(!S.discard.some(x=>isMon(x)||x.k==='energy'))return'Tidak ada Pokémon atau Energi Dasar di Trash';break;
  case'prime':case'boss':if(!E.bench.length)return'Lawan tidak punya Pokémon Cadangan';if(!gustT(sd,c).length)return'Pokémon lawan terlindung dari efek kartu ini';break;
  case'redcard':if(E.prizes.length>3)return'Kartu Point lawan masih lebih dari 3';break;
  case'ultra':if(S.hand.length<3)return'Butuh 2 kartu lain di tangan untuk dibuang';break;
  case'iris':if(S.hand.length<2)return'Butuh 1 kartu lain di tangan untuk dibuang';break;
  case'briar':if(E.prizes.length!==2)return'Hanya bisa saat Kartu Point lawan tersisa 2';break;
  case'pokegear':if(!S.deck.length)return'Deck kosong';break;
  case'potion':if(!inPlay(S).some(m=>m.dmg>0))return'Tidak ada Pokémon-mu yang terkena kerusakan';break;
  case'galette':if(!S.active||!(S.active.dmg>0||conds(S.active).length))return'Pokémon Bertarung tidak terkena kerusakan atau Kondisi Khusus';break;
  case'candy':if(S.tn<2)return'Tidak boleh di giliran pertamamu';if(!S.hand.some(h=>inPlay(S).some(m=>candyOk(sd,h,m))))return'Tidak ada Stage 2 di tangan untuk Pokémon Basic di Arena';break}
 if(c.g&&!EFF[c.key])return genWhy(sd,c);   // Trainer H/I/J umum (js/fx.js)
 return''}
/* kunci dari Ability Pokémon Bertarung lawan: jenis Trainer (Tyranitar, Jellicent ex, Copperajah), Pokémon ber-Ability dari tangan (Arbok) */
const locked=(sd,k)=>(q=>!!q&&q.ks.includes(k))(pab(G[opp(sd)].active,'pLock')),noAbMon=(sd,c)=>{const q=c&&isMon(c)&&c.ab&&pab(G[opp(sd)].active,'pNoAbMon');return!!q&&!ownerIs(c,q.not)};
const ABMON='Ability lawan: Pokémon yang memiliki Ability tidak bisa dimainkan dari tangan';
const candyOk=(sd,c,m)=>c.stage===2&&!noAbMon(sd,c)&&m.card.stage===0&&G[sd].noEvoHand!==G[sd].tn&&m.t!==G[sd].tn&&m.noEvo!==G[sd].tn&&Object.values(CARDS).some(s=>s.n===c.from&&s.from===m.card.n);
const whyEvolve=(sd,c,m)=>{const S=G[sd],ex=pab(m,'pEvoExFrom'),pe=pab(m,'pEvoEarly'),early=!!pe&&(pe.any||S.active===m);if(c.only)return'Hanya bisa masuk lewat Ability Palafin';if(noAbMon(sd,c))return ABMON;   // Eevee ex: jadi Pokémon ex evolusi Eevee; Eevee: boleh di giliran pertama & giliran masuk
 if(c.from!==m.card.n&&!(ex&&c.from===ex.name&&/ ex$/.test(c.n)))return`Hanya bisa dari ${c.from}`;if(m.noEvo===S.tn)return'Tingkat evolusinya baru diturunkan giliran ini';
 const now=stOps('stEvoNew').some(s=>m.card.type===s.t&&c.type===s.t);   // Hutan Vitalitas: boleh di giliran Pokémon itu dimainkan, termasuk yang baru berevolusi
 if(S.noEvoHand===S.tn)return'Efek serangan lawan: tidak bisa berevolusi dari tangan giliran ini';if(S.tn<2&&!early)return'Tidak boleh evolusi di giliran pertamamu';if(m.t===S.tn&&!early&&!now)return'Pokémon ini baru masuk Arena giliran ini';if(m.evo===S.tn&&!now&&!early)return'Sudah berevolusi giliran ini';return''};
const whyEnergy=(sd,m)=>G[sd].en?'Sudah memasang Energi giliran ini':m&&m.x&&m.x.noEn===G[sd].tn?'Efek serangan lawan: Pokémon ini tidak bisa dipasangi Energi dari tangan giliran ini':'';   // m: Pokémon tujuan (boleh kosong)
const whyTool=(sd,c,m)=>locked(sd,'tool')?'Ability lawan: Pokémon Tool tidak bisa dipasang':m.tool&&(m.tool2||!twoTools(m))?'Pokémon ini sudah memakai Pokémon Tool':'';
const whyBasic=(sd,c)=>G[sd].bench.length>=bmax(sd)?`Cadangan penuh (maks ${bmax(sd)})`:noAbMon(sd,c)?ABMON:'';
const canBench=(sd,c)=>isBasic(c)||!!(c.ab&&c.ab.hand&&inPlay(G[opp(sd)]).some(m=>m.card.stage===2));   // ab.hand: Klinklang, dari tangan ke Cadangan bila ada Stage 2 lawan
const whyRetreat=sd=>{const S=G[sd],a=S.active;if(!a)return'Tidak ada Pokémon Bertarung';if(S.ret)return'Sudah mundur giliran ini';if(a.sp==='asleep'||a.sp==='paralyzed')return`Pokémon yang ${CONDN[a.sp]} tidak bisa mundur`;if(a.x&&a.x.noRet===S.tn)return'Efek serangan lawan: tidak bisa mundur giliran ini';if(a.poison&&S.noRetP===S.tn)return'Pokémon yang Racun tidak bisa mundur giliran ini';if(!S.bench.length)return'Cadangan kosong';if(a.card.fossil)return'Fosil tidak bisa mundur';if(a.en.length<rcost(a))return`Butuh ${rcost(a)} Energi untuk mundur`;return''};
/* serangan yang bisa dipakai: milik Pokémon ini + serangan Pokémon Cadangan sendiri bila Ability-nya mengizinkan (Mew ex; Energi tetap dari Pokémon ini) */
const atkList=m=>{const S=G&&G.p&&G[ownerOf(m)];if(!S||S.active!==m)return m.card.atk;const L=[...m.card.atk],isi=(c,src,ok)=>L.push(...(c.atk||[]).filter(t=>t.fx!=='todo'&&(!ok||ok(t))).map(t=>({...t,src})));
 if(pab(m,'pBenchAtk'))S.bench.forEach(b=>isi(b.card,`${cname(b.card)} di Cadangan`,t=>!(t.g||[]).some(x=>x.op==='copyAtk')));
 if(m.under.length&&inPlay(S).some(x=>pab(x,'pPrevAtk')))m.under.filter(isMon).forEach(c=>isi(c,`${cname(c)}, sebelum evolusi`));   // Relicanth
 for(const ta of tOps(m,'toolAtk'))if(!ta.name||m.card.n===ta.name)isi(ta.tl,cname(ta.tl));   // MJ Fluorite, Memori Inti
 return L};
const atCost=(m,at)=>{const s=(at.g||[]).find(x=>x.op==='altCost');return s&&gCond(s.if,ownerOf(m),m,s)?s.cost:at.cost};   // "jika ..., serangan ini dapat digunakan dengan 1 Energi"
const whyAttack=(sd,k)=>{const S=G[sd],a=S.active;if(!a)return'Tidak ada Pokémon Bertarung';const at=atkList(a)[k];if(!at)return'Serangan tidak tersedia';if(firstTurn(sd)&&!(at.g||[]).some(s=>s.op==='atkFirstOk')&&!pab(a,'pAtkFirst'))return'Pemain pertama tidak boleh menyerang di giliran pertama';if(S.endNow)return'Giliran sudah berakhir';if(S.noAtkAll===S.tn)return'Efek serangan sebelumnya: Pokémon-mu tidak bisa menyerang giliran ini';if(S.noAtkEnLE&&S.noAtkEnLE.tn===S.tn&&a.en.length<=S.noAtkEnLE.k)return`Efek serangan lawan: Pokémon dengan ${S.noAtkEnLE.k} Energi atau kurang tidak bisa menyerang`;if(a.sp==='asleep')return'Pokémon yang Tidur tidak bisa menyerang';if(a.sp==='paralyzed')return'Pokémon yang Lumpuh tidak bisa menyerang';if(at.g&&at.g.some(s=>s.op==='onlyFirst2')&&!(G.first!==sd&&S.tn===1))return'Hanya di giliran pertama Pemain Kedua';if((at.fx==='union'||at.g&&at.g.some(s=>s.op==='notFirst2'))&&G.first!==sd&&S.tn===1)return'Tidak bisa di giliran pertama Pemain Kedua';
 if(a.x&&a.x.noAtk===S.tn)return'Pokémon ini tidak bisa menyerang giliran ini';if(a.x&&a.x.noAtkN&&a.x.noAtkN.tn===S.tn&&a.x.noAtkN.n===at.n)return`${at.n} tidak bisa dipakai giliran ini`;if(a.x&&a.x.noAtkEver===at.n)return`${at.n} baru bisa dipakai lagi setelah Pokémon ini meninggalkan Arena Bertarung`;
 if(pab(a,'pAtkNeedEx')&&!inPlay(G[opp(sd)]).some(m=>rule(m.card)))return'Hanya bisa menyerang bila ada Pokémon ex di Arena lawan';const nu=(at.g||[]).find(s=>s.op==='needUsed');if(nu&&!(a.atkBy&&a.atkBy[S.tn-1]===nu.name))return`Butuh ${nu.name} di giliranmu sebelumnya`;
 const pn=pab(a,'pAtkNeed');if(pn&&inPlay(S).filter(m=>ownerIs(m.card,pn.o)).length<pn.n)return`Butuh ${pn.n} Pokémon ${pn.o} di Arena`;   // Mewtwo Tim Roket ex
 if(at.g&&at.g.some(s=>s.op==='notAfter'&&S.lastAtk&&S.lastAtk.tn===S.tn-1&&S.lastAtk.n===s.name))return`${at.n} tidak bisa dipakai dua giliran berturut-turut`;   // Sylveon ex
 if(!afford(a,atCost(a,at)))return'Energi belum cukup';return''};
const hasDark=m=>m.en.some(c=>c.t==='D')||(m.card.stage===0&&m.en.some(c=>c.key==='prism'));
/* bola Energi: Energi dasar menurut tipenya, tiap Energi Spesial punya gambar sendiri seperti di TCG Live (assets/icons/bola-*.webp). ORBT: tipe dasar gambar khusus, untuk warna efek pasang Energi.
   Energi Spesial baru yang belum punya gambar: tipe dari op prov ("semua tipe" = prism, tipe ganda = tipe pertama) */
const ORBN={'Energi Kabut':'kabut','Energi Bumerang':'bumerang','Energi Kaya':'kaya','Energi Duri':'duri','Energi Penyulut':'penyulut','Energi Teratas Neo':'neo','Energi Legasi':'legasi','Energi Daun Tumbuh':'tumbuh','Energi Psychic Telepati':'telepati','Energi Petarung Bebatuan':'bebatuan'},ORBT={tumbuh:'G',telepati:'P',bebatuan:'F'};
const orbKey=e=>e.key==='prism'?'prism':e.t||ORBN[e.n]||(/Tim Roket/.test(e.n)?'rocket':0)||(p=>p.some(s=>s.t==='*')?'prism':((p.find(s=>s.op==='prov')||{}).t||'C').split('|')[0])((e.g||[]).filter(s=>/^prov/.test(s.op)&&s.t));
const AB={
 adr:{why:(sd,m)=>m.used.adr?'Sudah dipakai giliran ini':!hasDark(m)?'Butuh Energi Kegelapan di Pokémon ini':!sideMons(sd).some(x=>x.dmg>0)?'Tidak ada Token Kerusakan untuk dipindah':
  [...inPlay(G.p),...inPlay(G.o)].some(x=>pab(x,'pNoCtrMove'))?'Token Kerusakan tidak bisa dipindah (Ability Patrat)':'',
  async run(sd,m){
   const apply=(src,tgt,n)=>{src.dmg-=10*n;tgt.dmg+=10*n;fx('hit',tgt.id,10*n,null,1);log(`${who(sd)} memindahkan ${n} Token Kerusakan dari ${cname(src.card)} ke ${cname(tgt.card)}`);fx('sync')};
   const r=await ask(sd,'moveDmg',{srcs:sideMons(sd).filter(x=>x.dmg>0),tgts:sideMons(opp(sd)),max:3,card:m.card,apply});
   if(!r||!r.k)return'cancel';if(!r.applied)for(let i=0;i<r.k;i++){await fx('dmgThrow',r.src,r.tgt);apply(r.src,r.tgt,1)}   // Bot: tiap counter dilempar dari Pokémon sumber
   m.used.adr=1;await resolveKO()}},
 chance:{why:(sd,m)=>G[sd].used.chance?'Ability ini sudah dipakai giliran ini':!G[sd].koFlag?'Tidak ada Pokémon-mu yang KO di giliran lawan sebelumnya':'',
  async run(sd,m){G[sd].used.chance=1;m.used.chance=1;const n=await drawShow(sd,3);log(`${who(sd)} mengambil ${n} kartu (Kesempatan dalam Kesempitan)`)}},
 chain:{why:(sd,m)=>G[sd].used.chain?'Ability ini sudah dipakai giliran ini':!G[sd].bench.some(x=>x.card.type==='D'&&x.card.key!=='pecharunt')?'Tidak ada Pokémon Kegelapan di Cadangan':'',
  async run(sd,m){const S=G[sd];S.used.chain=1;
   const t=await ask(sd,'mon',{title:'Majukan Pokémon Kegelapan dari Cadangan',mons:S.bench.filter(x=>x.card.type==='D'&&x.card.key!=='pecharunt'),ctx:'promote',sd});
   swapActive(sd,t);t.poison=1;log(`${cname(t.card)} maju dan terkena Racun`)}},
 upper:{why:(sd,m)=>m.used.upper?'Sudah dipakai giliran ini':!G[sd].deck.some(c=>c.k==='energy'&&c.t==='D')?'Tidak ada Energi Dasar Kegelapan di Deck':!G[sd].bench.some(x=>x.card.type==='D')?'Tidak ada Pokémon Kegelapan di Cadangan':'',
  async run(sd,m){const S=G[sd];m.used.upper=1;const e=S.deck.find(c=>c.k==='energy'&&c.t==='D');
   const t=await ask(sd,'mon',{title:'Pilih Pokémon Kegelapan di Cadangan untuk menerima Energi',mons:S.bench.filter(x=>x.card.type==='D'),ctx:'target',sd,pref:x=>x.card.hp-x.dmg});
   S.deck.splice(S.deck.indexOf(e),1);t.en.push(e);await fx('energy',t,e);await shuffleDeck(sd);t.dmg+=20;fx('hit',t.id,20);log(`${who(sd)} memasang Energi ke ${cname(t.card)} (+20 kerusakan)`);await resolveKO()}}};
const isTrainer=x=>['item','supporter','tool','stadium'].includes(x.k);
/* kartu ke tangan: diambil, diperlihatkan ke lawan, masuk tangan, baru Deck dikocok. rahasia = "kartu sesukanya": teksnya tidak menyuruh memperlihatkan */
async function toHand(sd,src,r,rahasia){r.forEach(x=>G[sd].hand.push(x));if(r.length&&rahasia){await fx('drawn',sd,r)}else if(r.length){log(`${who(sd)} memperlihatkan ${r.map(cname).join(', ')}`);await fx('reveal',sd,r,src)}}
AB.fan={why:(sd,m)=>G[sd].tn!==1?'Hanya di giliran pertamamu':G[sd].used.fan?'Fan Call sudah dipakai giliran ini':!G[sd].deck.some(x=>isMon(x)&&x.type==='C'&&x.hp<=100)?'Tidak ada Pokémon Normal HP ≤100 di Deck':'',
 async run(sd,m){const S=G[sd];S.used.fan=1;const r=await pickDeck(sd,m.card,{title:'Pilih s/d 3 Pokémon Normal (HP ≤100) untuk tangan',pred:x=>isMon(x)&&x.type==='C'&&x.hp<=100,max:3,pref:wantPoke(sd)});await toHand(sd,m.card,r);log(`${who(sd)} mengambil ${r.length} Pokémon (Fan Call)`);await shuffleDeck(sd)}};
AB.jewel={why:()=>'Hanya saat berevolusi dari tangan',
 async run(sd,m){const S=G[sd],pref=x=>x.k==='supporter'?(S.hand.some(h=>h.k==='supporter')?1:3):x.k==='stadium'?(G.stadium?.5:2.5):x.key==='ultra'||x.key==='poffin'?2:1;
  const r=await pickDeck(sd,m.card,{title:'Mencari Permata: pilih s/d 2 Trainer untuk tangan',pred:isTrainer,max:2,pref});await toHand(sd,m.card,r);log(`${who(sd)} mengambil ${r.length} Trainer (Mencari Permata)`);await shuffleDeck(sd)}};
AB.recon={why:(sd,m)=>m.used.recon?'Sudah dipakai giliran ini':!G[sd].deck.length?'Deck kosong':'',
 async run(sd,m){const S=G[sd],top=S.deck.slice(-2).reverse(),pref=x=>x.k==='supporter'&&!S.hand.some(h=>h.k==='supporter')?5:x.stage===2?4:x.key==='candy'?3:isEn(x)?2:1;
  const r=await ask(sd,'cards',{title:'Perintah Rekonaisans: ambil 1 ke tangan, sisanya ke bawah Deck',cards:top,min:1,max:1,card:m.card,pref,from:'deck'});if(!r||!r.length)return'cancel';
  m.used.recon=1;top.forEach(x=>S.deck.splice(S.deck.indexOf(x),1));S.hand.push(r[0]);S.deck.unshift(...top.filter(x=>x!==r[0]));log(`${who(sd)} mengambil 1 kartu dan menaruh sisanya ke bawah Deck`)}};
const abWhy=(sd,m)=>{const a=m.card.ab;if(!a||a.passive||a.setup)return'Tidak ada Ability yang bisa dipakai';if(G.cur!==sd)return'Bukan giliranmu';if(abOff(m))return'Ability tidak aktif karena efek kartu lain';return AB[a.key].why(sd,m)};
/* ---------- efek Trainer ---------- */
async function pickDeck(sd,c,o){const S=G[sd],pool=S.deck.filter(o.pred);if(!pool.length||!o.max)return[];
 const r=await ask(sd,'cards',{title:o.title,cards:pool,all:S.deck,max:o.max,card:c,pref:o.pref,from:'deck'});r.forEach(x=>S.deck.splice(S.deck.indexOf(x),1));return r}   // all: filter "Semua" di panel (seluruh isi Deck terlihat)
const wantPoke=(sd)=>x=>{const S=G[sd],pl=inPlay(S);let v=x.hp/100;if(x.stage>0&&pl.some(m=>m.card.n===x.from)&&!S.hand.some(h=>h.n===x.n))v+=30;if(isBasic(x)&&!inPlay(S).length)v+=50;if(x.prize>1)v+=5;return v};
const EFF={
 async stadium(sd,c){const old=G.stadium;G.stadOld=old&&old.owner;if(old){G[old.owner].discard.push(old.card);log(`${cname(old.card)} dibuang ke Trash (diganti)`)}G.stadium={card:c,owner:sd};G[sd].stad=1;G[sd].stadN=cname(c);log(`${who(sd)} memasang Stadium ${cname(c)}`);fx('sync')},
 async poffin(sd,c){const S=G[sd],r=await pickDeck(sd,c,{title:'Pilih s/d 2 Pokémon Basic (HP ≤70) untuk Cadangan',pred:x=>isBasic(x)&&x.hp<=70,max:Math.min(2,bmax(sd)-S.bench.length),pref:x=>x.hp});
  r.forEach(x=>toBench(sd,x));log(`${who(sd)} menaruh ${r.length} Pokémon ke Cadangan`);await shuffleDeck(sd)},
 async eretrieval(sd,c){const S=G[sd],pool=S.discard.filter(x=>x.k==='energy');const r=await ask(sd,'cards',{title:'Ambil s/d 2 Energi Dasar dari Trash',cards:pool,all:S.discard,max:2,card:c,pref:()=>1,from:'discard'});r.forEach(x=>S.discard.splice(S.discard.indexOf(x),1));await toHand(sd,c,r);log(`${who(sd)} mengambil ${r.length} Energi dari Trash`)},
 async stretcher(sd,c){const S=G[sd],pool=S.discard.filter(x=>isMon(x)||x.k==='energy');const r=await ask(sd,'cards',{title:'Ambil 1 Pokémon atau Energi Dasar dari Trash',cards:pool,all:S.discard,max:1,card:c,pref:x=>isMon(x)?x.hp/100+1:.5,from:'discard'});r.forEach(x=>S.discard.splice(S.discard.indexOf(x),1));await toHand(sd,c,r);log(`${who(sd)} mengambil ${r.length?cname(r[0]):'tidak ada'} dari Trash`)},
 async pad(sd,c){const S=G[sd],r=await pickDeck(sd,c,{title:'Pilih 1 Pokémon (tanpa Rule Box) untuk tangan',pred:x=>isMon(x)&&!rule(x),max:1,pref:wantPoke(sd)});await toHand(sd,c,r);log(`${who(sd)} mencari ${r.length?'1 Pokémon':'tapi tidak mengambil apa pun'}`);await shuffleDeck(sd)},
 async prime(sd,c){const S=G[sd],E=G[opp(sd)];
  const t=await ask(sd,'mon',{title:'Tarik 1 Pokémon Cadangan lawan',mons:gustT(sd,c),ctx:'gust',sd:opp(sd),cancel:true,pref:x=>hp(x)<=0?1:(100-hp(x)/10)+(x.card.prize||1)*20});if(!t)return'cancel';
  swapActive(opp(sd),t);log(`${cname(t.card)} ditarik ke Arena Bertarung lawan`);
  if(S.bench.length){const m=await ask(sd,'mon',{title:'Majukan 1 Pokémon Cadangan-mu',mons:S.bench,ctx:'promote',sd});swapActive(sd,m)}},
 async boss(sd,c){const t=await ask(sd,'mon',{title:'Tarik 1 Pokémon Cadangan lawan',mons:gustT(sd,c),ctx:'gust',sd:opp(sd),cancel:true,pref:x=>(100-hp(x)/10)+(x.card.prize||1)*20});if(!t)return'cancel';swapActive(opp(sd),t);log(`${cname(t.card)} ditarik ke Arena Bertarung lawan`)},
 async redcard(sd,c){const E=G[opp(sd)],o=opp(sd);E.deck.unshift(...shuf(E.hand.splice(0)));fx('sync');await fx('shuffle',o);await drawShow(o,3);log(`${who(o)} mengocok tangan ke bawah Deck dan mengambil 3 kartu`)},
 async ultra(sd,c){const S=G[sd];const d=await ask(sd,'cards',{title:'Buang 2 kartu lain dari tangan',cards:S.hand.filter(x=>x!==c),min:2,max:2,card:c,cost:true,pref:x=>isEn(x)?3:isMon(x)?(x.stage>0?1:2):(x.k==='item'?2:1)});
  if(!d||d.length<2)return'cancel';d.forEach(x=>{S.hand.splice(S.hand.indexOf(x),1);S.discard.push(x)});log(`${who(sd)} membuang ${d.map(cname).join(', ')}`);fx('sync');await fx('settle');   // buangan terlihat masuk Trash dulu, baru mencari
  const r=await pickDeck(sd,c,{title:'Pilih 1 Pokémon untuk tangan',pred:isMon,max:1,pref:wantPoke(sd)});await toHand(sd,c,r);log(`${who(sd)} mencari ${r.length} Pokémon`);await shuffleDeck(sd)},
 async hilda(sd,c){const S=G[sd],a=await pickDeck(sd,c,{title:'Pilih 1 Pokémon Evolusi',pred:x=>isMon(x)&&x.stage>0,max:1,pref:wantPoke(sd)}),b=await pickDeck(sd,c,{title:'Pilih 1 Energi',pred:isEn,max:1,pref:x=>x.k==='energy'?2:1});
  await toHand(sd,c,[...a,...b]);log(`${who(sd)} mengambil ${a.length+b.length} kartu dengan Hilda`);await shuffleDeck(sd)},
 async iris(sd,c){const S=G[sd];const d=await ask(sd,'cards',{title:'Buang 1 kartu lain dari tangan',cards:S.hand.filter(x=>x!==c),min:1,max:1,card:c,cost:true,pref:x=>isEn(x)?3:isMon(x)&&x.stage===0?1:2});
  if(!d||!d.length)return'cancel';S.hand.splice(S.hand.indexOf(d[0]),1);S.discard.push(d[0]);fx('sync');await fx('settle');const n=await drawShow(sd,Math.max(0,6-S.hand.length));log(`${who(sd)} membuang 1 kartu dan mengambil ${n} kartu`)},
 async briar(sd,c){G[sd].briar=G[sd].tn;log('Briar aktif: KO Pokémon Bertarung lawan oleh serangan Pokémon Terastal-mu giliran ini memberi 1 Kartu Point tambahan')},
 async pokegear(sd,c){const S=G[sd],top=S.deck.slice(-7).reverse();
  const r=await ask(sd,'cards',{title:'Pokégear 3.0: 7 kartu teratas. Ambil 1 Supporter',cards:top,pick:x=>x.k==='supporter',max:1,card:c,pref:()=>1,from:'deck'});
  r.forEach(x=>S.deck.splice(S.deck.indexOf(x),1));await toHand(sd,c,r);log(`${who(sd)} melihat 7 kartu teratas dan ${r.length?'mengambil 1 Supporter':'tidak mengambil Supporter'}`);await shuffleDeck(sd)},
 async candy(sd,c){const S=G[sd],pl=inPlay(S),cards=S.hand.filter(h=>pl.some(m=>candyOk(sd,h,m)));
  const r=await ask(sd,'candy',{cards,mons:pl.filter(m=>cards.some(h=>candyOk(sd,h,m))),ok:(h,m)=>candyOk(sd,h,m),card:c,pref:x=>(x===S.active?2:1)+x.en.length});if(!r)return'cancel';
  await evolveMon(sd,r.card,r.mon)},
 async potion(sd,c){const S=G[sd],t=await ask(sd,'mon',{title:'Obat Luka: pilih Pokémon-mu yang dipulihkan 30 HP',mons:inPlay(S).filter(m=>m.dmg>0),ctx:'target',sd,cancel:true,pref:m=>Math.min(30,m.dmg)+(m===S.active?15:0)+(m.card.prize||1)*5});if(!t)return'cancel';heal(sd,t,30)},
 async galette(sd,c){const a=G[sd].active;if(heal(sd,a,20))await fx('settle');const cs=conds(a);if(cs.length){const k=cs.length>1?await ask(sd,'cond',{conds:cs,mon:a}):cs[0];cureOne(a,k)}},
 async lillie(sd,c){const S=G[sd];S.deck.push(...S.hand.splice(0));fx('sync');await shuffleDeck(sd);const n=await drawShow(sd,S.prizes.length===6?8:6);log(`${who(sd)} mengocok tangan ke Deck dan mengambil ${n} kartu`)}};
/* ---------- aksi pemain/bot ---------- */
async function act(fn){if(!G||G.busy||G.over)return;const g=G;g.busy=1;try{const r=await fn();await fx('enWait');return r}finally{g.busy=0;if(G===g)fx('sync')}}   // enWait: Energi dari efek kartu selesai dipasang dulu; g: pertandingan bisa ditinggalkan selama menunggu
const rmHand=(S,c)=>S.hand.splice(S.hand.indexOf(c),1);
const toBench=(sd,c)=>{const m=mkMon(c,sd);G[sd].bench.push(m);benchPlaced(sd,m);return m};   // semua jalur masuk Cadangan (Stadium Reruntuhan)
/* fosil (Item): dimainkan ke Cadangan sebagai Pokémon Basic; boleh dibuang dari Arena di giliran sendiri (tanpa Kartu Point untuk lawan) */
const whyFossil=(sd,c)=>G.cur!==sd?'Bukan giliranmu':G[sd].noItem===G[sd].tn||locked(sd,'item')?'Item tidak bisa dimainkan giliran ini':whyBasic(sd);
function actFossil(sd,c){const w=whyFossil(sd,c);if(w)return w;const S=G[sd];rmHand(S,c);toBench(sd,c);log(`${who(sd)} memainkan ${cname(c)} sebagai Pokémon Basic`,1);fx('sync')}
const whyFossilOut=(sd,m)=>G.cur!==sd?'Bukan giliranmu':!m.card.fossil?'Bukan fosil':G[sd].active===m&&!G[sd].bench.length?'Butuh Pokémon Cadangan sebagai pengganti':'';
async function actFossilOut(sd,m){const w=whyFossilOut(sd,m);if(w)return w;const S=G[sd],wasAct=S.active===m;discardMon(sd,m);log(`${who(sd)} membuang ${cname(m.card)} dari Arena`,1);fx('sync');
 if(wasAct){const t=await ask(sd,'mon',{title:'Pilih Pokémon Cadangan yang maju',mons:S.bench,ctx:'promote',sd});swapActive(sd,t)}await moveFx();await resolveKO()}
/* Ability yang terpicu (masuk dari tangan, evolusi, masuk/kembali dari Arena Bertarung): ditawarkan saat itu juga */
async function trigAb(sd,m){const c=m.card;if(!await ask(sd,'abNow',{mon:m}))return;if(DEC[sd].bot){await fx('settle',0);await pause()}   // Bot: kartunya mendarat dulu, lalu jeda seperti antar tindakan lain
 log(`${who(sd)} memakai Ability ${c.ab.n} (${cname(c)})`,1);await fx('announce',{mon:m,name:c.ab.n,tx:c.ab.tx,sd,kind:'Ability'});await AB[c.ab.key].run(sd,m);fx('abend')}
async function moveFx(){while(G.moved&&G.moved.length&&!G.over){const{sd,out,in:m}=G.moved.shift(),S=G[sd];if(G.cur!==sd)continue;
 for(const[x,k]of[[m,'onIn'],[out,'onOut'],...inPlay(S).filter(x=>x.card.ab&&x.card.ab.onMate===m.card.n).map(x=>[x,'onMate'])])if(x&&x.card.ab&&x.card.ab[k]&&inPlay(S).includes(x)&&(k==='onIn'?S.active===x:k==='onOut'?S.active!==x:S.active===m)&&!AB.gen.why(sd,x))await trigAb(sd,x)}}
async function actBasic(sd,c){const w=canBench(sd,c)?whyBasic(sd,c):'Hanya Pokémon Basic';if(w)return w;const S=G[sd];rmHand(S,c);const m=toBench(sd,c);log(`${who(sd)} menaruh ${cname(c)} ke Cadangan`,1);fx('sync');
 if(c.ab&&c.ab.onBench&&!AB.gen.why(sd,m,1)){await trigAb(sd,m);await moveFx();await resolveKO()}}   // Ability saat masuk Cadangan dari tangan
async function actEnergy(sd,c,m){const w=whyEnergy(sd,m);if(w)return w;const S=G[sd];rmHand(S,c);m.en.push(c);S.en=1;log(`${who(sd)} memasang ${cname(c)} ke ${cname(m.card)}`,1);const g=G;await fx('energy',m,c);if(G!==g)return;await handAtt(sd,m,c);await afterAttach(sd,m);await resolveKO()}   // g: pertandingan ditinggalkan selama animasinya
function actTool(sd,c,m){const w=whyTool(sd,c,m);if(w)return w;const S=G[sd],pas=()=>{m[m.tool?'tool2':'tool']=c;log(`${who(sd)} memasang ${cname(c)} ke ${cname(m.card)}`,1);fx('sync')};rmHand(S,c);if(S.trFlip!==S.tn)return pas();return trOk(sd,c).then(ok=>{if(ok)pas()})}
/* Seismitoad: tiap Trainer dari tangan butuh koin sisi depan, kalau tidak kartunya langsung dibuang dan dianggap tidak dimainkan */
async function trOk(sd,c){const S=G[sd];if(S.trFlip!==S.tn||await flip(sd,'Tinju Mengguncang','Efek serangan lawan: sisi belakang = kartu ini tidak dipakai dan langsung dibuang.'))return true;S.discard.push(c);log(`${cname(c)} dibuang tanpa dipakai`);fx('sync');return false}
async function actEvolve(sd,c,m){const w=whyEvolve(sd,c,m);if(w)return w;await evolveMon(sd,c,m);await moveFx();await resolveKO()}
async function evolveMon(sd,c,m,dek){/*dek: kartu dari Deck, jadi Ability "saat dimainkan dari tangan" tidak jalan*/const S=G[sd];rmHand(S,c);m.under.push(m.card);m.card=c;m.evo=S.tn;if(!(stOp('stKeepConf')&&m.sp==='confused'))m.sp=null;m.poison=0;m.burn=0;m.x={};log(`✨ ${who(sd)} mengevolusikan ${cname(m.under[m.under.length-1])} menjadi ${cname(c)}`,dek||G.limbo?0:1);const ev=fx('evolve',m.id);fx('sync');await ev;   // FX.evolve dulu: menahan HP & kartu lama sebelum sync
 if(!dek&&c.ab&&c.ab.key==='jewel'&&!abOff({card:c})&&inPlay(S).some(x=>x.card.tera))await trigAb(sd,m);
 if(!dek&&c.ab&&c.ab.onEvo&&!AB.gen.why(sd,m,1))await trigAb(sd,m);   // Ability umum "saat berevolusi dari tangan"
 const q=!dek&&inPlay(G[opp(sd)]).map(x=>pab(x,'pEvoCtr')).find(Boolean);if(q&&inPlay(S).includes(m)&&!pab(m,'pNoAbEff')){m.dmg+=10*q.n;fx('hit',m.id,10*q.n,null,1);log(`${cname(m.card)} menerima ${q.n} Token Kerusakan (Ability lawan)`)}}   // Ampharos Tim Roket
async function actTrainer(sd,c){const w=whyTrainer(sd,c);if(w)return w;const S=G[sd];rmHand(S,c);G.limbo=c;fx('sync');
 log(`${who(sd)} memakai ${cname(c)}`,1);await fx('playcard',c,sd);if(S.trFlip===S.tn&&!await trOk(sd,c)){G.limbo=null;return await fx('endcard',c,sd,false)}
 const r=await(EFF[c.key]||(c.g&&c.k!=='stadium'?genTrainer:EFF[c.k]))(sd,c);G.limbo=null;
 if(r==='cancel'){S.hand.push(c);log('Dibatalkan');await fx('endcard',c,sd,true);return}
 if(c.k==='supporter'){S.sup=1;S.supPlayed=c}const back=c.g&&c.g.find(s=>s.op==='selfDeckIf');   // "tidak dibuang, dikocok kembali ke Deck" bila Stadium tertentu ada
 if(back&&G.stadium&&cname(G.stadium.card)===back.name){S.deck.push(c);shuf(S.deck);log(`${cname(c)} dikocok kembali ke Deck`)}else if(c.k!=='stadium')S.discard.push(c);await fx('endcard',c,sd,false);
 if(c.k==='stadium')await enforceBoth(G.stadOld);await moveFx();await resolveKO();if(S.endNow&&!DEC[sd].bot&&!G.over){log('Giliran berakhir karena efek kartu');finishTurn()}}   // resolveKO: HP maksimum bisa turun, Token Kerusakan bisa terpasang
async function actAbility(sd,m){const w=abWhy(sd,m);if(w)return w;log(`${who(sd)} memakai Ability ${m.card.ab.n} (${cname(m.card)})`,1);await fx('announce',{mon:m,name:m.card.ab.n,tx:m.card.ab.tx,sd,kind:'Ability'});const rr_=await AB[m.card.ab.key].run(sd,m);fx('abend');if(rr_==='cancel')return log('Ability dibatalkan');await moveFx();await resolveKO()}
async function actRetreat(sd){const w=whyRetreat(sd);if(w)return w;const S=G[sd],a=S.active,gd=!pab(a,'pNoAbEff')&&inPlay(G[opp(sd)]).find(x=>pab(x,'pRetFlip'));   // Goodra
 const m=await ask(sd,'mon',{title:'Mundur: pilih Pokémon Cadangan yang maju',mons:S.bench,ctx:'retreat',sd,cancel:true,pref:x=>atkList(x).some(at=>afford(x,at.cost))?100+hp(x):hp(x)});if(!m)return;
 const cost=rcost(a);let pay=[];
 if(cost>0){pay=await ask(sd,'pay',{mon:a,cost,to:m,cancel:true});if(!pay)return}
 if(gd&&!await flip(sd,gd.card.ab.n,gd.card.ab.tx)){S.ret=1;log(`${cname(a.card)} gagal mundur`,1);return}
 pay.forEach(c=>{a.en.splice(a.en.indexOf(c),1);S.discard.push(c)});swapActive(sd,m);S.ret=1;log(`${who(sd)} mundur: ${cname(a.card)} → ${cname(m.card)}`,1);await moveFx();await resolveKO()}
const bestTarget=(sd,pref)=>{const l=sideMons(sd);return l.sort((a,b)=>pref(b)-pref(a))[0]};
/* kerusakan dasar sebelum langkah efek umum (genPre); juga dipakai kiraDmg */
function dasarSerang(sd,a,at){const S=G[sd],bn=a.x&&a.x.boostN;let b=at.dmg;if(bn&&bn.tn===S.tn&&bn.name===at.n)b=bn.set?bn.n:b+bn.n;   // efek giliran sebelumnya: kerusakan serangan ini bertambah/menjadi N
 return at.fx==='ledak'?60*(G.prizeN-G[opp(sd)].prizes.length):at.fx==='en40'?40*a.en.length:at.fx==='union'?30*S.bench.length:at.fx==='jaw'&&a.dmg>0?b+150:at.fx==='landing'&&!G.stadium?0:b}
async function actAttack(sd,k,second){const w=whyAttack(sd,k);if(w)return w;   // second: serangan kedua Orkes Festival
 const S=G[sd],E=G[opp(sd)],a=S.active,o=opp(sd);let at=atkList(a)[k];
 log(`⚔️ ${cname(a.card)} memakai ${at.n}`,2);await fx('announce',{mon:a,name:at.n,tx:at.tx,sd,kind:'Jurus'});
 if(a.sp==='confused'){const h=await flip(sd,'Pusing','Pusing: sisi belakang = serangan gagal dan Pokémon ini menerima 3 Token Kerusakan.');if(!h){log('Serangan gagal');await fx('strike',{a,at,sd,fail:1});const cn=10*(a.confN||3);a.dmg+=cn;fx('hit',a.id,cn);log(`${cname(a.card)} melukai dirinya sendiri (${cn})`);await resolveKO();return finishTurn()}}
 if(a.x&&a.x.atkFlip===S.tn&&!(await flips(sd,a.x.atkFlipK||1,'Efek serangan lawan','Sisi belakang = serangan gagal.')).every(Boolean)){log('Serangan gagal');await fx('strike',{a,at,sd,fail:1});return finishTurn()}   // efek serangan lawan sebelumnya
 const cp=(at.g||[]).find(s=>s.op==='copyAtk');   // Slowking, Mimikyu Tim Roket: serangan kartu lain dipakai sebagai serangan ini
 if(cp){const c2=await copyPick(sd,a,cp,at);if(!c2){log('Tidak ada serangan yang bisa ditiru');await fx('strike',{a,at,sd,fail:1});return finishTurn()}at=c2;log(`${cname(a.card)} memakai ${at.n}`);await fx('announce',{mon:a,name:at.n,tx:at.tx,sd,kind:'Jurus'})}
 let base=dasarSerang(sd,a,at),tgt=E.active;
 if(at.fx==='flip3'){G.atk={sd,a};G.gx={ign:{}};/* agar Lencana Ulang bisa melempar ulang */base=10*(await flips(sd,3,at.n,at.tx)).filter(Boolean).length;G.gx=null}
 G.atk={sd,a,tera:!!a.card.tera,act:E.active};(S.atks=S.atks||[]).push({tn:S.tn,id:a.id,tag:a.card.tag});S.lastAtk={tn:S.tn,n:at.n};(a.atkBy=a.atkBy||{})[S.tn]=at.n;   // lastAtk: serangan yang tak boleh dipakai 2 giliran berturut-turut
 if(at.fx==='landing'&&!G.stadium){log('Tidak ada Stadium: serangan gagal');await fx('strike',{a,at,sd,fail:1});G.atk=null;fx('sync');return finishTurn()}
 if(at.fx==='arrow'){tgt=await ask(sd,'mon',{title:'Pilih Pokémon lawan yang terkena 100 kerusakan',mons:sideMons(o),ctx:'target',sd:o,pref:x=>hp(x)<=100?1000+(x.card.prize||1)*10:-hp(x)})}
 const GX=at.g?{base,tgt,fail:0,ign:{},dealt:0}:null;   // kartu H/I/J: langkah efek umum (js/fx.js)
 if(GX){G.gx=GX;await genPre(sd,a,at,GX);base=GX.base;tgt=GX.tgt;if(GX.fail){log('Serangan gagal');await fx('strike',{a,at,sd,fail:1});G.gx=null;G.atk=null;fx('sync');if(!G.over)finishTurn();return}}
 await fx('strike',{a,at,sd,tgt,n:base/10});
 if((at.fx==='arrow'||base>0)&&tgt)await hitMon(a,tgt,o,at.fx==='arrow'?100:base);else if(tgt&&berAngka(at)){fx('hit',tgt.id,0,a.card.type);log(`${cname(tgt.card)} menerima 0 kerusakan`)}   // hasil dasar 0 (0 sisi depan, kelipatan 0): angkanya 0, bonus Tool/efek tidak diterapkan
 if(GX){await genPost(sd,a,at,GX);G.gx=null}
 if(['conf','dive','draw2','call','turbo'].includes(at.fx))await fx('settle');
 switch(at.fx){
  case'conf':if(E.active&&hp(E.active)>0&&!effBlocked(E.active))setSp(E.active,o,'confused');break;   // effBlocked (js/fx.js): Pokémon yang terlindung dari efek serangan
  case'self10':await fx('settle');a.dmg+=10;fx('hit',a.id,10);break;   // damage ke diri sendiri sesudah damage ke lawan selesai tampil
  case'opal':a.opal=G[o].tn+1;log(`${cname(a.card)} terlindung dari Pokémon Basic di giliran lawan berikutnya`);break;
  case'dive':{const ts=E.bench.filter(t=>!effBlocked(t));if(ts.length&&!stOp('stBenchSafe'))await ask(sd,'placeDmg',{tgts:ts,n:6,card:a.card,from:a,apply:(_,t,n)=>{t.dmg+=10*n;fx('hit',t.id,10*n,null,1);log(`${cname(t.card)} menerima ${n} Token Kerusakan`)}});break}
  case'draw2':{const n=await drawShow(sd,2);log(`${who(sd)} mengambil ${n} kartu`);break}
  case'call':{const r=await pickDeck(sd,a.card,{title:'Pilih s/d 2 Pokémon Basic untuk Cadangan',pred:isBasic,max:Math.min(2,bmax(sd)-S.bench.length),pref:x=>x.hp});r.forEach(x=>toBench(sd,x));log(`${who(sd)} memanggil ${r.length} Pokémon ke Cadangan`);await shuffleDeck(sd);break}
  case'turbo':{let r=await pickDeck(sd,a.card,{title:'Ambil s/d 3 Energi Dasar dari Deck',pred:x=>x.k==='energy',max:S.bench.length?3:0,pref:()=>1});
   if(r.length){await ask(sd,'attachEnergies',{energies:r,targets:S.bench,card:a.card,apply:(en,t)=>{t.en.push(en);fx('energy',t,en)}});
    for(const en of r)if(!S.bench.some(b=>b.en.includes(en)))S.bench[0].en.push(en)}
   if(r.length)log(`${who(sd)} memasang ${r.length} Energi ke Cadangan`);await shuffleDeck(sd);break}}
 await moveFx();fx('sync');await sleep(0);await resolveKO();G.atk=null;if(G.over)return;
 const tw=!second&&S.active===a&&pab(a,'pTwice');   // Orkes Festival: dengan Stadium itu di Arena, serang sekali lagi (sesudah pengganti yang KO maju)
 if(tw&&G.stadium&&cname(G.stadium.card)===tw.st&&E.active){const ks=a.card.atk.map((_,i)=>i).filter(i=>!whyAttack(sd,i));
  if(ks.length){const i=await ask(sd,'choice',{title:`${a.card.ab.n}: serang sekali lagi?`,tx:a.card.ab.tx,opts:[...ks.map(i=>a.card.atk[i].n),'Tidak'],pref:()=>0});if(i<ks.length)return actAttack(sd,ks[i],1)}}
 finishTurn()}
function finishTurn(){if(G.turnResolve){const r=G.turnResolve;G.turnResolve=null;r()}}
/* ---------- Bot ---------- */
const mval=m=>m.card.hp/50+(m.card.prize||1)*3+m.en.length+(m.card.stage||0);
const dmgOf=(m,k)=>{const at=atkList(m)[k];if(at.g)return genDmg(m,at,G.cur);return at.fx==='jaw'?at.dmg+(m.dmg>0?150:0):at.fx==='en40'?40*m.en.length:at.fx==='ledak'?60*(G.prizeN-G[opp(G.cur)].prizes.length):at.fx==='arrow'?100:at.fx==='union'?30*G[G.cur].bench.length:at.fx==='flip3'?15:at.fx==='landing'?(G.stadium?70:0):at.dmg};
const BOT={bot:true,
 async cards({cards,max,min=0,pref,pick}){const p=pref||(()=>1);let r=cards.filter(pick||(()=>true)).map(c=>[c,p(c)]).sort((a,b)=>b[1]-a[1]);if(min)r=r.slice(0,min);else r=r.filter(x=>x[1]>0).slice(0,max);return r.map(x=>x[0])},
 async mon({mons,pref}){const p=pref||(m=>mval(m)+(m.card.atk.some(a=>afford(m,a.cost))?20:0));return[...mons].sort((a,b)=>p(b)-p(a))[0]},
 async pay({mon,cost}){return[...mon.en].sort((a,b)=>(a.key==='prism')-(b.key==='prism')).slice(0,cost)},
 async prizes({prizes,n}){return shuf([...prizes]).slice(0,n)},
 async num({max}){return max},
 async confirm(){return true},async abNow({mon}){const S=G[ownerOf(mon)];return!(mon.card.ab.g||[]).some(s=>s.op==='healFullDisc')||inPlay(S).reduce((n,m)=>n+m.dmg-20*m.en.length,0)>=60},   // pulih penuh tapi semua Energi hilang: hanya bila untung
 async choice({pref}){return pref?pref():0},
 async attachEnergies({energies,targets,apply}){for(const en of energies){const t=[...targets].sort((a,b)=>(b.card.hp/100-b.en.length)-(a.card.hp/100-a.en.length))[0];apply(en,t)}await fx('enWait')},
 async moveDmg({srcs,tgts,max}){const src=[...srcs].sort((a,b)=>b.dmg-a.dmg)[0],k=Math.min(max,src.dmg/10),tgt=[...tgts].sort((a,b)=>(hp(a)<=k*10?1000:(a.card.prize||1)*20-hp(a)/10)<(hp(b)<=k*10?1000:(b.card.prize||1)*20-hp(b)/10)?1:-1)[0];return{src,tgt,k}},
 async placeDmg({tgts,n,apply,from}){for(let i=n;i>0;i--){const p=x=>hp(x)<=0?-999:(hp(x)<=10*i?1000:0)+(x.card.prize||1)*20-hp(x)/10,t=[...tgts].sort((a,b)=>p(b)-p(a))[0];await fx('dmgThrow',from,t);apply(null,t,1)}},
 async mullDraw({max}){return max},
 async cond({conds}){return['paralyzed','asleep','confused','burn','poison'].find(k=>conds.includes(k))},
 async benchExtra({cards,sd}){for(const c of cards)if(G[sd].bench.length<bmax(sd))setupPlace(sd,c,'bench')},
 async candy({cards,mons,ok,pref}){const m=[...mons].sort((a,b)=>pref(b)-pref(a))[0],c=m&&cards.find(h=>ok(h,m));return m&&c?{card:c,mon:m}:null},
 async place(sd){const S=G[sd],bs=S.hand.filter(isBasic).sort((a,b)=>b.hp-a.hp);let act=bs.find(c=>!rule(c))||bs[0];setupPlace(sd,act,'active');
  bs.filter(c=>c!==act).slice(0,bmax(sd)).forEach(c=>setupPlace(sd,c,'bench'))},
 async turn(sd){return botTurn(sd)}};
const pause=async()=>{fx('sync');await fx('pause')};
async function botTurn(sd){
 const S=G[sd],E=G[opp(sd)],g=G;let c,guard=0;   // g: pertandingan giliran ini; bila G diganti (pertandingan baru) giliran Bot berhenti, tidak menyentuh pertandingan baru
 const find=k=>S.hand.find(x=>x.key===k);
 const tryT=async k=>{const x=G===g&&find(k);if(x&&!whyTrainer(sd,x)){await actTrainer(sd,x);await pause();return true}return false};
 if(S.active&&AB.chance&&S.active)for(const m of inPlay(S))if(m.card.ab&&m.card.ab.key==='chance'&&!abWhy(sd,m)){await actAbility(sd,m);await pause()}
 for(const m of inPlay(S))if(m.card.ab&&['fan','recon'].includes(m.card.ab.key)&&!abWhy(sd,m)){await actAbility(sd,m);await pause()}
 for(const m of inPlay(S))if(m.card.ab&&m.card.ab.key==='gen'&&!abWhy(sd,m)&&genUseful(sd,{g:m.card.ab.g})){await actAbility(sd,m);await pause();if(G.over)return}   // Ability umum H/I/J
 const cap=()=>inPlay(S).some(m=>m.card.tera)?bmax(sd):Math.min(4,bmax(sd));
 if(!S.sup&&!firstTurn(sd)&&!S.hand.some(x=>x.k==='supporter'))await tryT('pokegear');
 // Supporter
 const needCards=S.hand.length<=3;
 if(!S.sup&&!firstTurn(sd)){
  const pl=inPlay(S);const ready=a=>pl.some(m=>m.card.atk.some(t=>afford(m,t.cost)));
  const killBench=E.bench.find(b=>S.active&&Math.max(...atkList(S.active).map((t,k)=>afford(S.active,t.cost)?dmgOf(S.active,k):0))>=hp(b)&&hp(b)<hp(E.active||b)+1&&(b.card.prize||1)>1);
  if(find('briar')&&S.active&&S.active.card.tera&&E.active&&await tryT('briar'));
  else if(find('boss')&&killBench&&await tryT('boss'));
  else if(S.hand.length<=4&&find('lillie')&&await tryT('lillie'));
  else if(find('hilda')&&(S.hand.filter(isMon).every(x=>x.stage===0)||!S.hand.some(isEn))&&await tryT('hilda'));
  else if(S.hand.length<=3&&find('iris')&&await tryT('iris'));
  else if(find('lillie')&&S.hand.length<=5&&await tryT('lillie'));}
 // Item
 for(const st of S.hand.filter(x=>x.k==='stadium'))if((!st.bench8||inPlay(S).some(m=>m.card.tera))&&await tryT(st.key))break;
 if(S.bench.length<cap())await tryT('poffin');
 if(find('pad')&&S.deck.some(x=>isMon(x)&&!rule(x))&&(S.bench.length<3||S.hand.filter(isMon).length===0))await tryT('pad');
 if(S.hand.length>=5&&find('ultra')&&(S.bench.length<2||!S.hand.some(x=>x.stage>0)))await tryT('ultra');
 if(find('stretcher')&&S.discard.some(x=>isMon(x)&&x.prize>1)&&S.hand.length<6)await tryT('stretcher');
 if(find('eretrieval')&&S.discard.filter(x=>x.k==='energy').length>=2)await tryT('eretrieval');
 if(find('redcard')&&E.hand.length>=5)await tryT('redcard');
 if(find('galette')&&S.active&&(conds(S.active).some(k=>k!=='poison')||S.active.dmg>=20&&conds(S.active).length))await tryT('galette');
 while(G===g&&find('potion')&&inPlay(S).some(m=>m.dmg>=30)&&await tryT('potion'));
 for(const x of S.hand.filter(h=>h.g&&(h.k==='item'||h.k==='supporter')&&!EFF[h.key]&&!h.fossil))if(S.hand.includes(x)&&!whyTrainer(sd,x)&&genUseful(sd,x)){await actTrainer(sd,x);await pause();if(G.over)return}   // Trainer H/I/J umum
 // Bench & evolve
 if(stUseOf()&&!whyStadium(sd)&&genUseful(sd,{g:stUseOf().g})){await actStadium(sd);await pause();if(G.over)return}   // efek Stadium
 while(G===g&&!G.over&&S.bench.length<cap()&&(c=S.hand.find(x=>isMon(x)&&canBench(sd,x)&&!whyBasic(sd,x)))){await actBasic(sd,c);await pause()}if(G!==g)return;
 for(const f of S.hand.filter(x=>x.fossil))if(S.bench.length<cap()&&[...S.hand,...S.deck].some(h=>isMon(h)&&h.from===f.n)&&!whyFossil(sd,f)){actFossil(sd,f);await pause()}   // fosil hanya bila evolusinya ada
 while(await tryT('candy'));
 for(const h of S.hand.filter(x=>isMon(x)&&x.stage>0)){const t=inPlay(S).sort((a,b)=>(b===S.active)-(a===S.active)).find(m=>!whyEvolve(sd,h,m));if(t){await actEvolve(sd,h,t);await pause()}}
 // Energi
 if(!S.en&&(c=S.hand.find(x=>isEn(x)&&inPlay(S).some(m=>fitFor(x,m))&&!(x.g&&x.g.some(s=>s.op==='endDisc'))))){
  const pl=inPlay(S),sc=m=>{const need=Math.max(...m.card.atk.map(a=>a.cost.length));let v=(m===S.active?4:0)+(m.card.stage>0||m.card.prize>1?3:0)+(m.card.tera?4:0)+(m.en.length<need?5-m.en.length:-3);if(c.k==='energy'&&(m.card.type===c.t||m.card.atk.some(a=>a.cost.includes(c.t))))v+=3;if(c.key==='prism'&&m.card.stage===0&&m.card.atk.some(a=>/P/.test(a.cost)))v+=4;return v};
  const t=pl.filter(m=>fitFor(c,m)).sort((a,b)=>sc(b)-sc(a))[0];if(t){await actEnergy(sd,c,t);await pause()}}
 // Tool
 for(const tl of S.hand.filter(x=>x.k==='tool')){const t=tl.key==='helmet'?inPlay(S).find(m=>m.card.type==='D'&&!m.tool&&m===S.active)||inPlay(S).find(m=>m.card.type==='D'&&!m.tool):tl.g&&!tl.g.some(s=>/^toolRet/.test(s.op))?inPlay(S).filter(m=>!m.tool&&fitFor(tl,m)).sort((a,b)=>(b===S.active)-(a===S.active))[0]:inPlay(S).filter(m=>!m.tool&&m.card.retreat>=1).sort((a,b)=>b.card.retreat-a.card.retreat)[0];if(t&&!whyTool(sd,tl,t)){await actTool(sd,tl,t);await pause()}}
 // Ability
 for(const m of inPlay(S))if(m.card.ab&&['adr','upper','chain'].includes(m.card.ab.key)&&!abWhy(sd,m)){
  if(m.card.ab.key==='chain'&&!(S.active&&!S.active.card.atk.some(a=>afford(S.active,a.cost))))continue;
  if(m.card.ab.key==='adr'&&!sideMons(opp(sd)).length)continue;
  await actAbility(sd,m);await pause();if(G.over)return}
 // Gust jika bisa KO
 const bestAtk=()=>{const a=S.active;if(!a)return null;let b=null;atkList(a).forEach((t,k)=>{if(!whyAttack(sd,k)){const d=dmgOf(a,k);if(!b||d>b.d)b={k,d}}});return b};
 let b=bestAtk();
 if(b&&!S.sup&&find('boss')&&!whyTrainer(sd,find('boss'))){const t=E.bench.find(x=>hp(x)<=b.d&&(x.card.prize||1)>=(E.active.card.prize||1));if(t&&hp(E.active)>b.d){await actTrainer(sd,find('boss'));await pause()}}
 if(b&&find('prime')&&!whyTrainer(sd,find('prime'))){const t=E.bench.find(x=>hp(x)<=b.d&&(x.card.prize||1)>1);if(t&&hp(E.active)>b.d){await actTrainer(sd,find('prime'));await pause()}}
 // Mundur
 if(S.active&&!bestAtk()&&!whyRetreat(sd)&&S.bench.some(m=>m.card.atk.some(t=>afford(m,t.cost)))){await actRetreat(sd);await pause()}
 b=bestAtk();
 if(b&&!G.over&&G===g){await actAttack(sd,b.k);return}
 await pause()}
/* ---------- persiapan & alur permainan ---------- */
function setupPlace(sd,c,spot){const S=G[sd];if(spot==='active'&&S.active)return'Pokémon Bertarung sudah ada';if(spot==='bench'&&(S.bench.length>=bmax(sd)||!S.active))return S.active?'Cadangan penuh':'Taruh Pokémon Bertarung dulu';
 if(!(isBasic(c)||(spot==='active'&&c.ab&&c.ab.setup)))return'Hanya Pokémon Basic';rmHand(S,c);const m=mkMon(c,sd);m.t=0;if(spot==='active')S.active=m;else S.bench.push(m);fx('sync')}
function setupRemove(sd,m){const S=G[sd];if(S.active===m){S.bench.forEach(b=>S.hand.push(b.card));S.bench=[];S.active=null}else S.bench=S.bench.filter(x=>x!==m);S.hand.push(m.card);fx('sync')}
async function setup(deckP,deckO,opt={}){
 G={p:newSide('p',deckP,opt.art),o:newSide('o',deckO),cur:null,first:null,phase:'setup',over:0,log:[],limbo:null,stadium:null,busy:0,prizeN:opt.prizes||6,hidden:1};fx('sync');
 const g=G,X={},chk=()=>{if(G!==g||g.over)throw X};   // pertandingan ini: persiapan berhenti bila pemain menyerah atau pertandingan baru dimulai saat masih menunggu (tanpa ini alur lama ikut membagi kartu ke pertandingan baru)
 try{
 const d=await fx('decideFirst')||{first:Math.random()<.5?'p':'o'};chk();G.first=d.first;log(d.msg||`${who(G.first)} jalan duluan`,1);
 const mull={p:0,o:0},mh={p:[],o:[]},hasB=sd=>G[sd].hand.some(isBasic);
 for(const sd of['p','o'])for(let i=0;i<7;i++)G[sd].hand.push(G[sd].deck.pop());
 for(const sd of['p','o']){log(`${who(sd)} mengambil 7 kartu pembuka`,1,1);if(sd==='p')log(G.p.hand.map(cname).join(', '),0,1)}   // isi tangan Bot tidak dibuka
 await fx('deal',['p','o']);chk();
 /* mulligan (rulebook, Advanced Rules "Full details of taking a mulligan"): bila keduanya tanpa Basic, keduanya membuka tangan & mulai ulang;
    bila hanya satu, pemain itu menunggu lawannya selesai bersiap, baru membuka tangan & mengulang sampai dapat Basic */
 const redo=async sd=>{const S=G[sd];mull[sd]++;mh[sd].push([...S.hand]);log(`⚠️ ${who(sd)} mulligan #${mull[sd]} (tidak ada Pokémon Basic)`,1);
  await fx('mullShow',sd,mull[sd]);chk();S.deck.push(...S.hand.splice(0));shuf(S.deck);fx('sync');await fx('shuffle',sd);chk();for(let i=0;i<7;i++)S.hand.push(S.deck.pop());await fx('deal',[sd]);chk()};
 while(!hasB('p')&&!hasB('o')){await redo('p');await redo('o')}
 const late=['p','o'].find(sd=>!hasB(sd)),order=late?[opp(late),late]:['o','p'];
 if(late){log(`${who(late)} tidak punya Pokémon Basic: menunggu ${who(opp(late))} selesai bersiap`,1);await fx('mullWait',late);chk()}
 for(const sd of order){while(!hasB(sd))await redo(sd);if(mull[sd]){await fx('mulligan',sd,mh[sd]);chk()}fx('sync');await ask(sd,'place',sd);chk()}
 /* kartu ekstra (Tournament Handbook 7.4.1): baru boleh diambil sesudah pemain yang mulligan menaruh Active, jumlahnya diumumkan dulu,
    Active pengambil tidak berubah, dan Pokémon Basic yang terambil boleh ditaruh ke Bench */
 for(const sd of order){const ex=mull[opp(sd)]-mull[sd];if(ex>0){const n=await ask(sd,'mullDraw',{max:ex,opp:opp(sd),mine:mull[sd],theirs:mull[opp(sd)]});chk();
  if(n>0){await fx('mullExtra',sd,Math.min(n,G[sd].deck.length));const S=G[sd],k=await drawShow(sd,n);chk();log(`${who(sd)} mengambil ${k} kartu ekstra karena mulligan lawan`,1);const bs=S.hand.slice(-k).filter(isBasic);
   if(bs.length&&S.bench.length<bmax(sd)){await ask(sd,'benchExtra',{cards:bs,sd});chk()}}}}
 for(const sd of['p','o']){G[sd].prizes=G[sd].deck.splice(-G.prizeN)}fx('sync');await fx('dealPrizes');chk();
 G.hidden=0;G.phase='play';for(const sd of order){log(`${who(sd)} menaruh ${cname(G[sd].active.card)} ke Arena Bertarung`,1,1);for(const m of G[sd].bench)log(`${who(sd)} menaruh ${cname(m.card)} ke Cadangan`,1,1)}log('Semua Pokémon dibuka. Pertandingan dimulai!',1);fx('sync');await fx('revealSetup');chk();
 }catch(e){if(e===X)return g.over;throw e}
 G.cur=G.first;   // perulangan berhenti bila pertandingan baru dimulai (G diganti)
 while(G===g&&!G.over){const sd=G.cur,S=G[sd];S.tn++;S.en=S.sup=S.ret=S.stad=S.tookNow=0;S.stadN='';G.moved=[];S.used={};S.koFlag=S.koMark;S.koMark=0;S.koLastC=S.koCards||[];S.koCards=[];S.koAtk=S.koMarkAtk;S.koMarkAtk=0;S.koLastAtkC=S.koAtkCards||[];S.koAtkCards=[];S.endNow=0;S.supPlayed=null;inPlay(S).forEach(m=>m.used={});
  await fx('turnstart',sd);if(G!==g)return;
  if(!S.deck.length){endGame(opp(sd));break}
  S.hand.push(S.deck.pop());log(`Giliran ${S.tn} · ${who(sd)}`,3);const l0=G.lg.length;log(sd==='p'?`Kamu mengambil ${cname(S.hand[S.hand.length-1])}`:'Bot mengambil 1 kartu',1,1);fx('sync');await sleep(0);   // format ini dikenali FX.log di UI (TURNHDR)
  await new Promise(async res=>{G.turnResolve=res;try{await DEC[sd].turn(sd);if(DEC[sd].bot)finishTurn()}catch(e){console.error(e);res()}});if(G!==g)return;if(!G.over&&!G.lg.slice(l0).some(e=>e.k===2))log(`${who(sd)} mengakhiri giliran`,1,1);
  if(S.endHand&&S.endHand.tn===S.tn&&S.hand.length>=S.endHand.n){S.discard.push(...S.hand.splice(0));log(`${who(sd)} membuang semua Kartu Pegangan (efek Supporter)`,1);fx('sync')}
  for(const m of inPlay(S))for(const e of[...m.en])if(e.g&&e.g.some(s=>s.op==='endDisc')){m.en.splice(m.en.indexOf(e),1);S.discard.push(e);log(`${cname(e)} dibuang di akhir giliran`,1);fx('sync')}for(const m of inPlay(S))for(const s of tOps(m,'endDisc')){dropTool(sd,m,s.tl);log(`${cname(s.tl)} dibuang di akhir giliran`,1);fx('sync')}   // Energi Penyulut, MJ Fluorite
  if(G.over)break;await fx('settle');await endTurnFx(sd);if(G!==g)return;if(G.over)break;await checkup();if(G!==g)return;if(G.over)break;S.koFlag=S.koAtk=0;G.cur=opp(sd)}   // efek serangan selesai dulu, lalu Checkup, baru giliran berikutnya (turnstart menunggu lagi)
 return g.over}
/* ---------- deck: validasi, rekomendasi, acak ---------- */
function countDeck(l){return Object.values(l).reduce((a,b)=>a+b,0)}
/* cek = syarat deck berurutan: [terpenuhi, teks]. Dua yang pertama selalu ada, sisanya hanya bila dilanggar */
function legal(list,fmt){const issues=[],warn=[],n=countDeck(list),byName={};let basics=0,ace=0;
 for(const[k,q]of Object.entries(list)){const c=CARDS[k];if(!q)continue;byName[c.n]=(byName[c.n]||0)+q;if(c.k==='pokemon'&&c.stage===0)basics+=q;if(c.ace)ace+=q;if(!FORMATS[fmt].ok(c))issues.push(`${c.n} tidak sah di format ${FORMATS[fmt].n}`)}
 for(const[nm,q]of Object.entries(byName)){if(q>4&&!Object.keys(list).some(k=>CARDS[k].n===nm&&CARDS[k].k==='energy'))issues.push(`${nm}: maksimal 4 lembar (ada ${q})`)}
 if(ace>1)issues.push('ACE SPEC maksimal 1 per deck');
 for(const[k,q]of Object.entries(list)){const c=CARDS[k];if(q&&c.k==='pokemon'&&c.stage>0&&!Object.keys(list).some(x=>list[x]&&CARDS[x].n===c.from))warn.push(`${c.n} butuh ${c.from} (tidak ada di deck)${c.ab&&c.ab.setup?', kecuali lewat Ability':''}`)}
 const cek=[[n===60,`60 kartu (${n}/60)`],[basics>0,'Minimal 1 Pokémon Basic'],...issues.map(t=>[false,t])];return{ok:cek.every(([ok])=>ok),cek,warn,n}}
/* deck kustom cadangan (bila buildGenDeck di js/fx.js gagal): disusun sendiri dari seluruh pool, bukan hanya archetype. 1 lini penyerang utama + 0-2 pendamping
   yang cocok, Trainer staple sesuai isi deck (Permen Langka hanya bila ada Stage 2, Gua Besar Zero & Briar hanya bila ada Terastal, Helm Punk
   hanya bila ada Pokémon Kegelapan), Energi Dasar sesuai biaya serangan. Kadang memakai archetype bawaan. Selalu sah (dicek legal()) */
const DLINE={sharpedo:[['carvanha',4],['sharpedo',3]],toxtricity:[['toxel',3],['toxtricity',3]],cinccino:[['minccino',4],['cinccino',3]],dragapult:[['dreepy',4],['drakloak',3],['dragapult',3]],
 noctowl:[['hoothoot',3],['noctowl',3]],terapagos:[['terapagos',3]],fezan:[['fezan',1]],pecharunt:[['pecharunt',1]],munkidori:[['munkidori',2]],fanrotom:[['fanrotom',2]]},
 DMAIN={sharpedo:['toxtricity','munkidori','fezan','pecharunt','cinccino'],toxtricity:['sharpedo','pecharunt','munkidori','fezan'],cinccino:['toxtricity','sharpedo','fezan','munkidori'],
  dragapult:['fezan','munkidori','noctowl','fanrotom'],terapagos:['noctowl','fanrotom','fezan','dragapult'],pecharunt:['sharpedo','toxtricity','munkidori','fezan']};
function buildDeck(fmt='std'){
 const arch=[[TERA_DECK,'Terapagos ex (archetype)'],[DRAGA_DECK,'Dragapult ex (archetype)'],[USER_DECK,'Mega Sharpedo ex (archetype)']];
 if(Math.random()<.2){const[a,n]=arch[rnd(arch.length)];return{L:{...a},name:n}}
 if(typeof buildGenDeck==='function'&&Math.random()<.6){const d=buildGenDeck(fmt);if(d)return d}   // sering memakai kartu H/I/J (js/fx.js)
 const EK={D:'denergy',G:'genergy',W:'wenergy',L:'lenergy',R:'renergy',P:'penergy'};
 for(let tries=0;tries<30;tries++){const L={},q=(k,n)=>{L[k]=Math.max(0,Math.min(CARDS[k].k==='energy'?60:4,(L[k]||0)+n));if(!L[k])delete L[k]},cnt=f=>Object.keys(L).filter(k=>f(CARDS[k])).reduce((a,k)=>a+L[k],0),
   main=Object.keys(DMAIN)[rnd(6)],parts=shuf([...DMAIN[main]]).slice(0,1+rnd(2)),rest=DMAIN[main].filter(p=>!parts.includes(p)),line=(p,sec)=>DLINE[p].forEach(([k,n],i,a)=>q(k,sec&&a.length>1?Math.max(2,n-1):n));
  line(main);if(DLINE[main].length===1)q(DLINE[main][0][0],2);parts.forEach(p=>line(p,1));
  while(cnt(isMon)<12&&rest.length){const p=rest.splice(rnd(rest.length),1)[0];parts.push(p);line(p,1)}   // minimal 12 Pokémon
  if(L.hoothoot&&!Object.keys(L).some(k=>CARDS[k].tera)){delete L.hoothoot;delete L.noctowl}   // Noctowl hanya berguna bersama Pokémon Terastal
  const has=f=>Object.keys(L).some(k=>f(CARDS[k])),tera=has(c=>c.tera),st2=has(c=>c.stage===2),evo=has(c=>c.stage>0),dark=has(c=>c.type==='D'),small=has(c=>isBasic(c)&&c.hp<=70),plain=has(c=>isMon(c)&&!rule(c));
  q('ultra',3+rnd(2));q('lillie',3+rnd(2));q('boss',2);q('iris',1+rnd(2));q('stretcher',1+rnd(2));
  if(small)q('poffin',2+rnd(3));if(plain)q('pad',1+rnd(3));if(evo)q('hilda',1+rnd(2));if(st2)q('candy',3+rnd(2));
  if(tera){q('zero',2+rnd(2));q('briar',1+rnd(2))}if(dark&&Math.random()<.6)q('helmet',1+rnd(2));
  if(Math.random()<.5)q('pokegear',1+rnd(2));if(Math.random()<.4)q('balloon',1+rnd(2));if(Math.random()<.3)q('redcard',1);if(Math.random()<.7)q('prime',1);if(Math.random()<.35)q('potion',1+rnd(2));if(Math.random()<.25)q('galette',1+rnd(2));if(Math.random()<.5)q('prism',1);
  /* Energi: tipe dari biaya serangan (selain ✱) + kebutuhan Ability; semua ✱ → satu tipe acak. Jumlah Energi Dasar 9-14, sisa slot ke staple/Pokémon */
  const need={};for(const k of Object.keys(L)){const c=CARDS[k];if(isMon(c))for(const a of c.atk)for(const t of a.cost)if(EK[t])need[t]=(need[t]||0)+(c.stage===2||c.prize>1?2:1)}
  if(L.munkidori)need.D=(need.D||0)+1;if(L.toxtricity)need.D=(need.D||0)+2;if(!Object.keys(need).length)need[Object.keys(EK)[rnd(6)]]=1;
  const opt=['redcard','balloon','pokegear','helmet','iris','stretcher','hilda','pad','poffin'],cap={ultra:4,lillie:4,poffin:small?4:0,pad:plain?3:0,iris:3,pokegear:2,stretcher:2,boss:3,eretrieval:1};
  while(60-countDeck(L)<9){const k=opt.find(x=>L[x]);if(!k)break;q(k,-1)}
  for(const k of Object.keys(cap))while(60-countDeck(L)>14&&(L[k]||0)<cap[k])q(k,1);
  for(const k of Object.keys(L))while(60-countDeck(L)>14&&isMon(CARDS[k])&&L[k]<(CARDS[k].stage===0?4:3))q(k,1);
  const types=Object.keys(need),tot=types.reduce((a,t)=>a+need[t],0),E=60-countDeck(L);let left=E;
  types.sort((a,b)=>need[b]-need[a]).forEach((t,i)=>{const n=i===types.length-1?left:Math.min(left,Math.max(2,Math.round(E*need[t]/tot)));q(EK[t],n);left-=n});
  if(countDeck(L)!==60||!legal(L,fmt).ok)continue;
  const top=[main,...parts].map(k=>DLINE[k][DLINE[k].length-1][0]).filter(k=>L[k]).map(k=>CARDS[k].ni);return{L,name:top.join(' + ')}}
 return{L:{...DRAGA_DECK},name:'Dragapult ex (archetype)'}}
const randomDeck=fmt=>(buildRecDeck(fmt)||buildGenDeck(fmt)||buildDeck(fmt)).L;   // tombol Deck acak: Pokémon acak, susunan mengikuti pola semua list turnamen Limitless (META_POLA, buildRecDeck di js/fx.js)
/* list juara 1-3 turnamen dari limitlesstcg.com (js/decks-meta.js) yang semua kartunya sudah bisa dimainkan dan sah */
const metaDecks=fmt=>(typeof META_DECKS==='undefined'?[]:META_DECKS).filter(d=>Object.keys(d.L).every(k=>CARDS[k]&&!CARDS[k].hide)&&legal(d.L,fmt).ok);
/* Deck Bot: list juara (50%), racikan sendiri dengan pola list juara (25%), atau 100% acak. Deck yang dipakai 2-3 pertandingan terakhir (`recent`)
   tidak dipakai lagi, dihitung per archetype: dua list Dragapult dari turnamen berbeda tetap "deck yang sama" */
const archOf=n=>n.replace(/ \((Juara [^)]*|racikan Bot|acak)\)$/,'');
function botDeck(fmt='std',recent=[]){const r=Math.random(),ra=recent.map(archOf),ok=metaDecks(fmt).filter(d=>!ra.includes(archOf(d.name)));
 if(ok.length&&r<.5){const as=[...new Set(ok.map(d=>archOf(d.name)))],a=as[rnd(as.length)],ds=ok.filter(d=>archOf(d.name)===a),d=ds[rnd(ds.length)];return{L:{...d.L},name:d.name}}   // archetype dulu: Dragapult (banyak list) tidak mendominasi
 for(let i=0;i<9;i++){const g=r<.75&&buildRecDeck(fmt),d=g?{L:g.L,name:g.name+' (racikan Bot)'}:(x=>({L:x.L,name:x.name+' (acak)'}))(buildGenDeck(fmt)||buildDeck(fmt));
  if(!ra.includes(archOf(d.name)))return d}
 const d=buildGenDeck(fmt)||buildDeck(fmt);return{L:d.L,name:d.name+' (acak)'}}

function concede(sd){if(!G||G.over)return;log(`🏳️ ${who(sd)} menyerah`,1);G.why='menyerah';endGame(opp(sd))}

/* pertanyaan "Akhiri giliran?": hanya lima hal utama (permintaan user) */
function pendingActions(sd){const S=G[sd],L=[];
 if(!S.en&&S.hand.some(isEn)&&inPlay(S).length)L.push('Belum pasang Energi');
 if(!S.sup&&S.hand.some(c=>c.k==='supporter'&&!whyTrainer(sd,c)))L.push('Belum pakai Supporter');
 if(S.hand.some(c=>c.k==='item'&&!whyTrainer(sd,c)))L.push('Belum pakai Item');
 if(S.active&&atkList(S.active).some((_,k)=>!whyAttack(sd,k)))L.push('Belum menyerang');
 if(stUseOf()&&!whyStadium(sd))L.push('Belum pakai efek Stadium');
 return L}
/* masih ada langkah penting? tidak = tombol Akhiri bercincin. Tool dan Mundur sengaja tidak dihitung (hampir selalu bisa) */
function stepsLeft(sd){const S=G[sd],mons=inPlay(S);
 return pendingActions(sd).length>0||!S.stad&&S.hand.some(c=>c.k==='stadium'&&!whyTrainer(sd,c))
  ||mons.some(m=>m.card.ab&&!m.card.ab.passive&&!m.card.ab.setup&&!abWhy(sd,m))
  ||S.hand.some(c=>canBench(sd,c)&&!whyBasic(sd,c)||isMon(c)&&c.stage>0&&mons.some(m=>!whyEvolve(sd,c,m)))}
