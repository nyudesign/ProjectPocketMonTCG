/* ===== EFEK UMUM KARTU H/I/J =====
   Tiap serangan/Trainer hasil tools/gen-cards.py membawa daftar langkah `g` (dibaca dari teks resmi Indonesia).
   Serangan: langkah "pra" mengubah damage/sasaran sebelum kena (koin, kelipatan, pilih sasaran), langkah lain dijalankan sesudah damage.
   Efek "giliran berikutnya" disimpan di m.x dan hilang saat Pokémon pindah ke Cadangan atau berevolusi (aturan resmi). */
const GPRE=new Set(['flipN','flipUntilN','mulHeads','setBase','failUnless','addLastHit','millCount','atkFirstOk','onlyFirst2','notFirst2','flipMul','flipAddPer','flipUntilMul','flipUntilAdd','flipAdd','flip2Add','flipFail','addPer','mul','addIf','snipe','gustFirst','discToolOpp','ignoreEff','ignoreRes','failIfNot','flipMulEn','optBoost','prizePlus','optDiscBoost','discEnAnyMul','discBenchEnAdd','discHandMul','ignoreWeak','discMul','selfCtrMul','costHand','costToolSelf','costStadium','optStadBoost','optHandBoost','optEnBoost','setIf','flipOppBenchTails','stripOppPre','revealMul','attachPre','optPrizeUp','snipeFlip','altCost','needUsed']);
const mx=m=>m.x||(m.x={});
/* lempar koin umum: X.fl = hasil lemparan; cabang ifFlip & jumlah "tiap lemparan sisi depan" membacanya */
const heads=X=>(X.fl||[]).filter(Boolean).length,flipOk=(X,s)=>{const n=(X.fl||[]).length,h=heads(X);return s.c==='h'||s.c==='all'?n>0&&h===n:s.c==='t'||s.c==='allT'?h===0:s.c==='any'?h>0:s.c==='ge'?h>=s.k:s.c==='eq'?h===s.k:false};
const ctrs=m=>m?m.dmg/10:0;
/* hitungan untuk addPer/mul */
const typeN=(m,t)=>provides(m).filter(x=>x===t||x==='*'||x.split('|').includes(t)).length,nmHas=(c,w)=>[].concat(w).some(x=>cname(c).includes(x));
/* hitungan & syarat tambahan (batch G): satu baris per frasa kartu; cnt_of/cond_of di tools/gen-cards.py memetakan teksnya ke sini */
const GC={selfBen:x=>x.a.en.filter(e=>e.k==='energy').length,allEn:x=>[...inPlay(x.S),...inPlay(x.E)].reduce((n,m)=>n+m.en.length,0),myNameIn:x=>inPlay(x.S).filter(m=>x.s.names.includes(m.card.n)).length,
 allTools:x=>[...inPlay(x.S),...inPlay(x.E)].flatMap(toolsOf).length,allNameHas:x=>[...inPlay(x.S),...inPlay(x.E)].filter(m=>nmHas(m.card,x.s.w)).length,myNameHasDmg:x=>inPlay(x.S).filter(m=>m.dmg>0&&nmHas(m.card,x.s.w)).length,
 benchCtr:x=>x.S.bench.filter(gm(x.sd,x.s.p)).reduce((n,m)=>n+ctrs(m),0),oppDisc:x=>x.E.discard.filter(gp(x.sd,x.s.p)).length,oppSenAll:x=>inPlay(x.E).reduce((n,m)=>n+m.en.filter(e=>e.k==='senergy').length,0),
 myDiscAtk:x=>x.S.discard.filter(c=>isMon(c)&&c.atk.some(t=>t.n===x.s.name)).length,myEnTypes:x=>new Set(inPlay(x.S).flatMap(m=>m.en.filter(e=>e.k==='energy').map(e=>e.t))).size,
 myEnAllTO:x=>inPlay(x.S).filter(m=>ownerIs(m.card,x.s.o)).reduce((n,m)=>n+m.en.filter(e=>e.t===x.s.t).length,0),benchDmgMons:x=>x.S.bench.filter(m=>m.dmg>0).length,benchEnT:x=>x.S.bench.filter(m=>hasType(m,x.s.t)).length,
 benchHasN:x=>x.S.bench.filter(gm(x.sd,x.s.p)).length,myHandP:x=>x.S.hand.filter(gp(x.sd,x.s.p)).length,oppHandP:x=>x.E.hand.filter(gp(x.sd,x.s.p)).length,myEvo:x=>inPlay(x.S).filter(m=>m.card.stage>0).length,oppTookLast:x=>x.E.tookNow||0,myDiscNamed:x=>x.S.discard.filter(c=>cname(c)===x.s.name).length,
 myMons:x=>inPlay(x.S).filter(gm(x.sd,x.s.p)).length,selfTyp:x=>typeN(x.a,x.s.t),benchMaxHp:x=>x.S.bench.filter(m=>maxHp(m)===x.s.hp).length};
const GQ={benchNamedDmg:x=>x.S.bench.some(m=>m.card.n===x.s.name&&m.dmg>0),oppTera:x=>x.d&&x.d.card.tera,oppRet0:x=>x.d&&rcost(x.d)===0,oppRetGE:x=>x.d&&rcost(x.d)>=x.s.k,benchEnNamed:x=>x.S.bench.some(m=>m.en.some(e=>cname(e)===x.s.name)),
 selfCtrGE:x=>ctrs(x.a)>=x.s.k,selfHasAny:x=>conds(x.a).some(c=>x.s.cs.includes(c)),selfEnTGE:x=>typeN(x.a,x.s.t)>=x.s.k,oppRes:x=>x.d&&x.d.card.res===x.s.t,benchNamedAll:x=>x.s.names.every(n=>x.S.bench.some(m=>m.card.n===n)),
 discNamed:x=>x.S.discard.some(c=>cname(c)===x.s.name),myEnTGE:x=>inPlay(x.S).reduce((n,m)=>n+typeN(m,x.s.t),0)>=x.s.k,myDiscGE:x=>x.S.discard.filter(gp(x.sd,x.s.p)).length>=x.s.k,benchHas:x=>x.S.bench.some(gm(x.sd,x.s.p)),
 myStadium:x=>G.stadium&&G.stadium.owner===x.sd,enMore:x=>x.d&&x.a.en.length>x.d.en.length,handSame:x=>x.S.hand.length===x.E.hand.length,oppBenchGE:x=>x.E.bench.length>=x.s.k,myBenchGE:x=>x.S.bench.length>=x.s.k,
 supNamed:x=>x.S.supPlayed&&cname(x.S.supPlayed)===x.s.name,supHas:x=>x.S.supPlayed&&cname(x.S.supPlayed).includes(x.s.w),evoFromNow:x=>x.a.evo===x.S.tn&&x.a.under.some(c=>c.n===x.s.name),
 usedLast:x=>x.a.atkBy&&x.a.atkBy[x.S.tn-1]===x.s.name,deckLE:x=>x.S.deck.length<=x.s.k,selfHpLE:x=>hp(x.a)<=x.s.k,myPrizeEq:x=>x.S.prizes.length===x.s.k,oppSen:x=>x.d&&x.d.en.some(e=>e.k==='senergy'),oppCtrEq:x=>x.d&&ctrs(x.d)===x.s.k,
 supTag:x=>x.S.supPlayed&&x.S.supPlayed.tag===x.s.tag,oppHasP:x=>inPlay(x.E).some(gm(x.sd,x.s.p)),myNamed:x=>inPlay(x.S).some(m=>x.s.names.includes(m.card.n)),myNamedAll:x=>x.s.names.every(n=>inPlay(x.S).some(m=>m.card.n===n)),
 myMega:x=>inPlay(x.S).some(m=>m.card.mega&&(!x.s.t||isT(m,x.s.t))),myTera:x=>inPlay(x.S).some(m=>m.card.tera),selfCond:x=>conds(x.a).length>0,selfSen:x=>x.a.en.some(e=>e.k==='senergy'),selfEnGE:x=>x.a.en.length>=x.s.k,
 oppAb:x=>x.d&&x.d.card.ab&&!abOff(x.d),oppHandEq:x=>x.E.hand.length===x.s.k,handEmpty:x=>!x.S.hand.length,selfToolNamed:x=>toolsOf(x.a).some(t=>cname(t)===x.s.name),tnGE:x=>x.S.tn>=x.s.k,deckGE:x=>x.S.deck.length>=x.s.k,discHas:x=>x.S.discard.some(gp(x.sd,x.s.p)),benchRoom:x=>x.S.bench.length<bmax(x.sd),oppHasEvo:x=>inPlay(x.E).some(m=>m.under.some(isMon)&&!effBlocked(m)),oppActEn:x=>x.d&&x.d.en.length>0,oppHandGE:x=>x.E.hand.length>=x.s.k,
 lastAtkTag:x=>(x.S.atks||[]).some(q=>q.tn===x.S.tn-1&&q.tag===x.s.tag&&q.id!==x.a.id)};
function gCount(of,sd,a,s){const S=G[sd],E=G[opp(sd)],d=E.active;if(GC[of])return GC[of]({S,E,a,s,sd,d});
 return of==='selfEn'?a.en.length:of==='oppEn'?(d?d.en.length:0):of==='selfCtr'?ctrs(a):of==='oppCtr'?ctrs(d):of==='myBench'?S.bench.length:of==='oppBench'?E.bench.length:of==='allBench'?S.bench.length+E.bench.length:
  of==='myInPlay'?inPlay(S).length:of==='myEnAll'?inPlay(S).reduce((n,m)=>n+m.en.length,0):of==='myTools'?inPlay(S).flatMap(toolsOf).length:of==='myHand'?S.hand.length:of==='oppHand'?E.hand.length:
  of==='oppTaken'?G.prizeN-E.prizes.length:of==='selfEnT'?a.en.filter(e=>e.t===s.t||e.k==='senergy').length:of==='oppEnAll'?inPlay(E).reduce((n,m)=>n+m.en.length,0):of==='myTaken'?G.prizeN-S.prizes.length:
  of==='oppConds'?(d?conds(d).length:0):of==='oppRetreat'?(d?rcost(d):0):of==='bothActEn'?a.en.length+(d?d.en.length:0):of==='myDiscEn'?S.discard.filter(isEn).length:
  of==='oppAllCtr'?inPlay(E).reduce((n,m)=>n+ctrs(m),0):of==='myEnAllT'?inPlay(S).reduce((n,m)=>n+m.en.filter(e=>e.t===s.t).length,0):of==='oppEnAllT'?inPlay(E).reduce((n,m)=>n+m.en.filter(e=>e.t===s.t).length,0):
  of==='myTypeMons'?inPlay(S).filter(m=>isT(m,s.t)).length:of==='myStage'?inPlay(S).filter(m=>m.card.stage===s.k).length:of==='myDmgMons'?inPlay(S).filter(m=>m.dmg>0).length:of==='selfSen'?a.en.filter(e=>e.k==='senergy').length:
  of==='myDisc'?S.discard.filter(gp(sd,s.p)).length:of==='atkNamed'?inPlay(S).filter(m=>m.card.atk.some(t=>t.n===s.name)).length:of==='benchNamed'?S.bench.filter(m=>m.card.n===s.name).length:
  of==='oppExMons'?inPlay(E).filter(m=>rule(m.card)).length:of==='myOwner'?inPlay(S).filter(m=>ownerIs(m.card,s.o)).length:0}
function gCond(c,sd,a,s={},at){const S=G[sd],E=G[opp(sd)],d=E.active;if(GQ[c])return!!GQ[c]({S,E,a,s,sd,d,at});
 return c==='oppEx'?!!(d&&rule(d.card)):c==='oppDmg'?!!(d&&d.dmg>0):c==='selfDmg'?a.dmg>0:c==='benchDmg'?S.bench.some(m=>m.dmg>0):c==='koLast'?!!S.koFlag:c==='koLastAtk'?!!S.koAtk:c==='oppCond'?!!(d&&conds(d).length):c==='oppPoison'?!!(d&&d.poison):
  c==='oppBasic'?!!(d&&d.card.stage===0):c==='oppEvo'?!!(d&&d.card.stage>0):c==='stadium'?!!G.stadium:c==='oppHas'?!!(d&&conds(d).includes(s.c)):c==='movedIn'?a.inTn===S.tn:
  c==='extraEn'?a.en.length>=(at?at.cost.length:0)+s.k:c==='selfTool'?!!a.tool:c==='selfEnT'?a.en.some(e=>e.t===s.t):c==='benchType'?S.bench.some(m=>m.card.type===s.t):c==='oppPrizeLE'?E.prizes.length<=s.k:
  c==='behind'?S.prizes.length>E.prizes.length:c==='oppHandLE'?E.hand.length<=s.k:c==='oppStage'?!!(d&&d.card.stage===s.k):
  c==='oppActType'?!!(d&&d.card.type===s.t):c==='oppHasType'?inPlay(E).some(m=>m.card.type===s.t):c==='selfNoDmg'?a.dmg===0:c==='oppTool'?!!(d&&d.tool):c==='benchNamed'?S.bench.some(m=>m.card.n===s.name):
  c==='enEqual'?!!(d&&a.en.length===d.en.length):c==='myEnGE'?inPlay(S).reduce((n,m)=>n+m.en.length,0)>=s.k:c==='allBenchDmg'?S.bench.length>0&&S.bench.every(m=>m.dmg>0):
  c==='sameType'?inPlay(S).some(m=>inPlay(E).some(q=>q.card.type===m.card.type)):c==='healedNow'?a.healTn===S.tn:c==='handEq'?S.hand.length===s.k:
  c==='oppPrizeIn'?s.v.includes(E.prizes.length):c==='koLastO'?(S.koLastAtkC||[]).some(x=>ownerIs(x,s.o)):c==='selfEnNamed'?a.en.some(e=>cname(e)===s.name):
  c==='discAbGE'?S.discard.filter(x=>isMon(x)&&x.ab&&x.ab.n===s.ab).length>=s.k:c==='always'}
async function flipsUntil(sd,why,tx){const rs=[];while(rs.length<40&&Math.random()<.5)rs.push(true);rs.push(false);await fx('flips',sd,rs,why,tx);log(`${G.dadu?'🎲':'🪙'} ${why}: ${rs.filter(Boolean).length} sisi depan sebelum sisi belakang`);return await reflip(sd,rs)?flipsUntil(sd,why,tx):rs.filter(Boolean).length}
/* Lencana Ulang: koin karena serangan Pokémon {Bening} pemakainya boleh dilempar ulang, sekali per giliran */
async function reflip(sd,rs){const S=G&&G[sd],a=G&&G.gx&&G.atk&&G.atk.sd===sd&&G.atk.a,s=a&&rs.length&&!S.used.reflip&&isT(a,'C')&&tOps(a,'reflip')[0];
 if(!s||!(DEC[sd].bot?rs.filter(Boolean).length*2<rs.length:await ask(sd,'confirm',{title:`Lempar ulang ${G.dadu?'dadu':'koin'}? Hasil: ${rs.filter(Boolean).length} sisi depan`,tx:s.tl.tx,card:s.tl})))return false;S.used.reflip=1;log(`${cname(s.tl)}: dilempar ulang`);return true}
/* langkah sebelum kerusakan yang hasilnya pasti (tanpa koin, pilihan, atau perubahan papan): dipakai genPre dan kiraDmg. true = sudah dikerjakan */
function praPasti(s,sd,a,at,X){const E=G[opp(sd)],d=E.active;switch(s.op){
  case'addPer':X.base+=s.per*gCount(s.of,sd,a,s);return true;
  case'mul':X.base=s.per*gCount(s.of,sd,a,s);return true;
  case'addIf':X.lastIf=gCond(s.if,sd,a,s,at);if(X.lastIf)X.base+=s.add;return true;   // lastIf: dibaca langkah "Pada kondisi tersebut, ..."
  case'setIf':if(gCond(s.if,sd,a,s,at))X.base=s.n;return true;
  case'setBase':X.base=(!s.ex||d&&rule(d.card))&&(!s.dmgd||d&&d.dmg>0)?s.n:0;return true;   // "kepada semua Pokémon (ex) lawan": Bertarung lewat damage biasa, Cadangan di benchDmgAll
  case'addLastHit':if(a.hitT===E.tn)X.base+=a.hitD||0;return true;   // damage serangan yang diterima di giliran lawan sebelumnya (dicatat hitMon)
  case'failIfNot':if(!gCond('oppHas',sd,a,s))X.fail=1;return true;
  case'failUnless':if(!gCond(s.if,sd,a,s,at)===!s.not)X.fail=1;return true;   // not: gagal bila syaratnya justru terpenuhi
  case'ignoreEff':X.ign.eff=1;return true;
  case'ignoreRes':X.ign.res=1;if(s.weak)X.ign.weak=1;return true;
  case'ignoreWeak':X.ign.weak=1;return true}return false}
const berAngka=at=>at.dmg>0||(at.g||[]).some(s=>s.op==='mul');   // serangan yang memang memberi kerusakan (bukan hanya efek)
/* kerusakan yang pasti diterima Pokémon Bertarung lawan, untuk menu serangan. null = tergantung koin, pilihan, sasaran lain, atau kartu tertutup */
const TANPA_ANGKA=new Set(['atkFirstOk','onlyFirst2','notFirst2','prizePlus','altCost','needUsed']);   // langkah GPRE yang tidak mengubah kerusakan
function kiraDmg(sd,at){const a=G[sd].active,o=opp(sd),d=G[o].active,X={ign:{},fail:0};if(!a||!d||G.cur!==sd||a.sp==='confused'||a.x&&a.x.atkFlip===G[sd].tn||['flip3','arrow'].includes(at.fx))return null;   // Pusing & efek "lempar koin untuk menyerang": serangan bisa gagal
 X.base=dasarSerang(sd,a,at);
 for(const s of at.g||[]){if(s.op==='copyAtk'||s.of==='oppHandP'||s.op==='ifFlip'&&s.then.some(t=>GPRE.has(t.op)))return null;
  if(!GPRE.has(s.op)||TANPA_ANGKA.has(s.op))continue;if(!praPasti(s,sd,a,at,X))return null;if(X.fail)return 0}
 if(X.base<=0)return berAngka(at)?0:null;   // serangan tanpa kerusakan: tidak ada angka
 const n=calcDmg(a,d,o,X.base,X).d;
 return n>0&&!X.ign.eff&&(d.card.key==='cinccino'&&!abOff(d)||pab(d,'pFlipNoDmg'))||n>=hp(d)&&(pab(d,'pSurviveFlip')||d.dmg===0&&(pab(d,'pSurvive')||tOps(d,'survive')[0]))?null:n}
/* pra: X={base,tgt,fail,ign} */
async function genPre(sd,a,at,X){const o=opp(sd),E=G[o],list=X.post=[...at.g];   // X.post: langkah sesudah damage (cabang koin yang lolos ikut disisipkan)
 if(/^Perlihatkan/.test(at.tx)){const cs=(list[0].of==='myHandP'?G[sd].hand:G[sd].discard).filter(gp(sd,list[0].p));if(cs.length){log(`${who(sd)} memperlihatkan ${cs.map(cname).join(', ')}`);await fx('reveal',sd,cs,a.card)}}   // Kyogre, Sinistcha ex (Trash), Doublade (tangan): diperlihatkan dulu, baru damage
 for(let i=0;i<list.length;i++){const s=list[i];if(s.op==='ifFlip'){if(flipOk(X,s))list.splice(i+1,0,...s.then);continue}if(!GPRE.has(s.op))continue;if(praPasti(s,sd,a,at,X)){if(X.fail)return;continue}
  switch(s.op){
   case'flipFail':X.fl=[await flip(sd,at.n,at.tx)];if(!X.fl[0]){X.fail=1;return}break;
   case'flipMul':X.fl=await flips(sd,s.n,at.n,at.tx);X.base=s.per*heads(X);break;   // semua lemparan dicatat di X.fl untuk cabang "Jika ..."
   case'flipAddPer':X.fl=await flips(sd,s.n,at.n,at.tx);X.base+=s.per*heads(X);break;
   case'flipUntilMul':X.fl=Array(await flipsUntil(sd,at.n,at.tx)).fill(true);X.base=s.per*heads(X);break;
   case'flipUntilAdd':X.fl=Array(await flipsUntil(sd,at.n,at.tx)).fill(true);X.base+=s.per*heads(X);break;
   case'flipAdd':X.fl=[await flip(sd,at.n,at.tx)];if(X.fl[0])X.base+=s.add;break;
   case'flip2Add':X.fl=await flips(sd,2,at.n,at.tx);if(heads(X)===2)X.base+=s.add;break;
   case'flipMulEn':X.fl=a.en.length?await flips(sd,a.en.length,at.n,at.tx):[];X.base=s.per*heads(X);break;
   case'optBoost':{const d=E.active,kill=d&&hp(d)>X.base&&hp(d)<=X.base+s.add,ok=sd==='p'?await ask(sd,'confirm',{title:`Tambah ${s.add} kerusakan?`,tx:`${cname(a.card)} juga menerima ${s.self} kerusakan.`,card:a.card}):kill&&hp(a)>(s.self||0);if(ok){X.base+=s.add;X.optSelf=s.self;X.optThen=s.then}break}
   case'costHand':{const S=G[sd],pool=S.hand.filter(gp(sd,s.p));if(pool.length<s.n){X.fail=1;return}   // "buang N ... dari tangan; jika tidak dapat, serangan gagal"
    const r=pool.length>s.n?await ask(sd,'cards',{title:`Buang ${s.n} kartu dari tangan untuk menyerang`,cards:pool,min:s.n,max:s.n,card:a.card,cost:true,pref:()=>1}):pool;r.slice(0,s.n).forEach(c=>{S.hand.splice(S.hand.indexOf(c),1);S.discard.push(c)});fx('sync');log(`${who(sd)} membuang ${s.n} kartu dari tangan`);break}
   case'costToolSelf':{if(!a.tool){X.fail=1;return}const tl=await pickTool(sd,a,a.card);dropTool(sd,a,tl);log(`${cname(tl)} dibuang dari ${cname(a.card)}`);fx('sync');break}
   case'costStadium':if(!G.stadium){X.fail=1;return}await dropStadium();break;
   case'optStadBoost':if(G.stadium&&(DEC[sd].bot?G.stadium.owner!==sd:await ask(sd,'confirm',{title:`Buang Stadium untuk +${s.add} kerusakan?`,tx:at.tx,card:a.card}))){await dropStadium();X.base+=s.add}break;
   case'optHandBoost':{const S=G[sd],d=E.active;if(S.hand.length&&(DEC[sd].bot?!!(d&&hp(d)>X.base&&hp(d)<=X.base+s.add):await ask(sd,'confirm',{title:`Buang semua Kartu Pegangan untuk +${s.add} kerusakan?`,tx:at.tx,card:a.card}))){S.discard.push(...S.hand.splice(0));fx('sync');X.base+=s.add;log(`${who(sd)} membuang semua Kartu Pegangan`)}break}
   case'optEnBoost':{const S=G[sd],d=E.active,es=a.en.filter(e=>!s.t||e.t===s.t),k=s.all?es.length:s.n;if(!k||es.length<k)break;   // "Pemain dapat membuang/mengembalikan Energi: kerusakan bertambah"
    if(!(DEC[sd].bot?!!(d&&hp(d)>X.base&&hp(d)<=X.base+s.add):await ask(sd,'confirm',{title:`${s.to==='hand'?'Kembalikan ke tangan':s.to==='deck'?'Kocok ke Deck':'Buang'} ${s.all?'semua':k} Energi untuk +${s.add} kerusakan?`,tx:at.tx,card:a.card})))break;
    const r=s.all?es:await chooseEn(sd,{en:es},k,`Pilih ${k} Energi`,a.card);r.forEach(e=>{a.en.splice(a.en.indexOf(e),1);(s.to==='hand'?S.hand:s.to==='deck'?S.deck:S.discard).push(e)});if(s.to==='deck')await shuffleDeck(sd);fx('sync');X.base+=s.add;break}
   case'flipOppBenchTails':X.fl=E.bench.length?await flips(o,E.bench.length,at.n,at.tx):[];X.base=s.per*(X.fl.length-heads(X));break;
   case'stripOppPre':stripOpp(E,[E.active].filter(Boolean),s);break;
   case'discMul':{const S=G[sd],d=E.active,okE=e=>(!s.t||e.t===s.t)&&(!s.basic||e.k==='energy');   // buang Energi (tangan / Pokémon ini / Cadangan / Arena sendiri): kerusakan per lembar
    const pool=s.from==='hand'?S.hand.filter(c=>isEn(c)&&okE(c)).map(e=>({e})):(s.from==='self'?[a]:s.from==='bench'?S.bench:inPlay(S)).flatMap(m=>m.en.filter(okE).map(e=>({e,m}))),lim=Math.min(s.max||pool.length,pool.length);let pick;
    if(s.all)pick=pool;else if(DEC[sd].bot)pick=pool.sort((x,y)=>(x.m===a)-(y.m===a)).slice(0,Math.max(s.mode==='add'?0:Math.min(1,lim),Math.min(lim,d?Math.ceil((hp(d)-(s.mode==='add'?X.base:0))/s.per):lim)));   // Bot: secukupnya untuk KO
    else{const r=lim?await ask(sd,'cards',{title:`Buang s/d ${lim} Energi: ${s.per} kerusakan per lembar`,cards:pool.map(x=>x.e),max:lim,card:a.card,okTx:'Buang',pref:()=>1}):[];pick=pool.filter(x=>r.includes(x.e))}
    pick.forEach(({e,m})=>{if(m)m.en.splice(m.en.indexOf(e),1);else S.hand.splice(S.hand.indexOf(e),1);S.discard.push(e)});fx('sync');if(pick.length)log(`${who(sd)} membuang ${pick.length} Energi`);
    if(s.mode==='add')X.base+=s.per*pick.length;else X.base=s.per*pick.length;
    if(s.snipe){const ms=inPlay(E);X.tgt=ms.length&&X.base?await ask(sd,'mon',{title:`Pilih Pokémon lawan yang terkena ${X.base} kerusakan`,mons:ms,ctx:'target',sd:o,pref:x=>hp(x)<=X.base?1000+(x.card.prize||1)*10:-hp(x)}):null}break}
   case'selfCtrMul':{const d=E.active,safe=Math.max(0,Math.floor((hp(a)-10)/10)),k=DEC[sd].bot?Math.min(s.max,safe,d?Math.ceil(hp(d)/s.per):s.max):await ask(sd,'choice',{title:`Taruh berapa Token Kerusakan pada ${cname(a.card)}?`,tx:at.tx,opts:Array.from({length:s.max+1},(_,i)=>`${i} Token`),pref:()=>0});
    if(k){a.dmg+=10*k;fx('hit',a.id,10*k,null,1);log(`${cname(a.card)} menerima ${k} Token Kerusakan`)}X.base=s.per*k;break}
   case'discToolOpp':if(E.active&&E.active.tool&&!effBlocked(E.active)){X.did=1;const tl=await pickTool(sd,E.active,a.card);dropTool(o,E.active,tl);log(`${cname(tl)} dibuang dari ${cname(E.active.card)}`);fx('sync')}break;
   case'gustFirst':{const ms=effBlocked(E.active)?[]:E.bench.filter(t=>!effBlocked(t));if(ms.length){const t=await ask(sd,'mon',{title:'Tarik 1 Pokémon Cadangan lawan',mons:ms,ctx:'gust',sd:o,pref:x=>(100-hp(x)/10)+(x.card.prize||1)*20});swapActive(o,t);X.base+=s.n;log(`${cname(t.card)} ditarik ke Arena Bertarung lawan`)}X.tgt=E.active;break}   // n: kerusakan ke Pokémon Bertarung yang baru
   case'snipe':{const ms=(s.bench?E.bench:inPlay(E)).filter(t=>(!s.ex||rule(t.card))&&(!s.sen||t.en.some(e=>e.k==='senergy'))),dm=t=>s.perTgt?s.perTgt*ctrs(t):s.of?s.per*gCount(s.of,sd,a,s):s.per?s.per*a.en.length:s.n;   // perTgt: per Token Kerusakan sasaran; of: hitungan gCount
    X.tgt=ms.length?await ask(sd,'mon',{title:s.perTgt?`Pilih Pokémon lawan: ${s.perTgt} kerusakan per Token Kerusakannya`:`Pilih Pokémon lawan yang terkena ${dm()} kerusakan`,mons:ms,ctx:'target',sd:o,pref:x=>hp(x)<=dm(x)?1000+(x.card.prize||1)*10:dm(x)-hp(x)}):null;X.base=X.tgt?dm(X.tgt):0;break}
   case'atkFirstOk':case'onlyFirst2':break;
   case'flipN':{const n=s.of?gCount(s.of,sd,a,s):s.n;X.fl=n?await flips(sd,n,at.n,at.tx):[];break}
   case'flipUntilN':X.fl=Array(await flipsUntil(sd,at.n,at.tx)).fill(true);break;
   case'mulHeads':X.base=s.per*heads(X);break;   // syarat giliran, dicek whyAttack
   case'prizePlus':if(G.atk)G.atk.plus=(G.atk.plus||0)+s.n;break;   // Kartu Point tambahan bila serangan ini membuat KO (resolveKO)
   case'optDiscBoost':{const S=G[sd],es=a.en.filter(e=>e.k==='energy'&&e.t===s.t),d=E.active;if(es.length<s.k)break;
    const ok=DEC[sd].bot?!!(d&&hp(d)>X.base&&hp(d)<=X.base+s.add):await ask(sd,'confirm',{title:`Buang ${s.k} Energi ${TYPES[s.t][0]} untuk +${s.add} kerusakan?`,tx:at.tx,card:a.card});
    if(ok){const r=await chooseEn(sd,{en:es},s.k,`Pilih ${s.k} Energi ${TYPES[s.t][0]} untuk dibuang`,a.card);r.forEach(e=>{a.en.splice(a.en.indexOf(e),1);S.discard.push(e)});fx('sync');X.base+=s.add;log(`${who(sd)} membuang ${r.length} Energi: +${s.add} kerusakan`)}break}
   case'discEnAnyMul':{const S=G[sd],pool=inPlay(S).flatMap(m=>m.en.filter(e=>e.k==='energy').map(e=>({e,m}))),d=E.active;let pick;   // Bot: secukupnya untuk KO, Energi Pokémon ini dibuang terakhir
    if(DEC[sd].bot)pick=pool.sort((x,y)=>(x.m===a)-(y.m===a)).slice(0,Math.min(pool.length,Math.max(1,d?Math.ceil(hp(d)/s.per):1)));
    else{const r=pool.length?await ask(sd,'cards',{title:`Buang Energi Dasar sesukanya dari Pokémon-mu: ${s.per} kerusakan per lembar`,cards:pool.map(x=>x.e),max:pool.length,card:a.card,okTx:'Buang',pref:()=>1}):[];pick=pool.filter(x=>r.includes(x.e))}
    pick.forEach(({e,m})=>{m.en.splice(m.en.indexOf(e),1);S.discard.push(e)});fx('sync');X.base=s.per*pick.length;if(pick.length)log(`${who(sd)} membuang ${pick.length} Energi Dasar`);break}
   case'discBenchEnAdd':{const S=G[sd],pool=S.bench.flatMap(m=>m.en.map(e=>({e,m}))),d=E.active;if(!pool.length)break;let pick;
    if(DEC[sd].bot)pick=pool.slice(0,Math.min(s.max,d?Math.max(0,Math.ceil((hp(d)-X.base)/s.per)):0));
    else{const r=await ask(sd,'cards',{title:`Buang s/d ${s.max} Energi dari Pokémon Cadangan: +${s.per} kerusakan per lembar`,cards:pool.map(x=>x.e),max:s.max,card:a.card,okTx:'Buang',pref:()=>1});pick=pool.filter(x=>r.includes(x.e))}
    pick.forEach(({e,m})=>{m.en.splice(m.en.indexOf(e),1);S.discard.push(e)});fx('sync');X.base+=s.per*pick.length;if(pick.length)log(`${who(sd)} membuang ${pick.length} Energi dari Cadangan`);break}
   case'discHandMul':{const S=G[sd],pool=S.hand.filter(c=>c.k==='supporter'&&cname(c).includes(s.nameHas)),d=E.active;
    const r=DEC[sd].bot?pool.slice(0,d?Math.ceil(hp(d)/s.per):pool.length):pool.length?await ask(sd,'cards',{title:`Buang Supporter ${s.nameHas} sesukanya: ${s.per} kerusakan per lembar`,cards:pool,max:pool.length,card:a.card,okTx:'Buang',pref:()=>1}):[];
    r.forEach(c=>{S.hand.splice(S.hand.indexOf(c),1);S.discard.push(c)});fx('sync');X.base=s.per*r.length;if(r.length)log(`${who(sd)} membuang ${r.length} Supporter`);break}
   case'altCost':case'needUsed':break;   // dibaca whyAttack
   case'attachPre':await genStep(sd,a,at,X,{op:'attachSelfAny',src:'hand',n:99,t:s.t,basic:1});break;   // "Sebelum memberikan kerusakan, ... kenakan Energi"
   case'revealMul':{const S=G[sd],k=Math.min(s.n,S.deck.length),cs=s.from==='bottom'?S.deck.slice(0,k):S.deck.slice(S.deck.length-k),f=gp(sd,s.p),hit=cs.filter(f);if(cs.length)await fx('reveal',sd,[...cs].reverse(),a.card);cs.forEach(x=>rm(S.deck,x));   // balikkan N kartu Deck: kerusakan per kartu yang cocok
    for(const x of cs)(s[f(x)?'hit':'rest']==='discard'?S.discard:S.deck).push(x);fx('sync');await shuffleDeck(sd);X.base=s.per*hit.length;log(`${who(sd)} membalikkan ${k} kartu Deck: ${hit.length} cocok`);break}
   case'optPrizeUp':{const pool=G[sd].prizes.filter(c=>!c.up);if(!pool.length||!await ask(sd,'confirm',{title:`Buka 1 Kartu Point untuk +${s.add} kerusakan?`,tx:at.tx,card:a.card}))break;const c=pool[rnd(pool.length)];c.up=1;X.base+=s.add;log(`${who(sd)} membuka 1 Kartu Point: ${cname(c)}`);await fx('reveal',sd,[c],a.card);fx('sync');break}
   case'snipeFlip':{const ms=inPlay(E),n=gCount(s.of,sd,a,s);X.tgt=ms.length>1?await ask(sd,'mon',{title:'Pilih Pokémon lawan yang diserang',mons:ms,ctx:'target',sd:o,pref:x=>hp(x)<=s.per*n/2?1000+(x.card.prize||1)*10:-hp(x)}):ms[0];X.fl=n?await flips(sd,n,at.n,at.tx):[];X.base=s.per*heads(X);break}
   case'millCount':{let c=0;for(const T of s.both?[G[sd],E]:[G[sd]]){const k=Math.min(s.n,T.deck.length),cs=millDeck(T.sd,k);c+=cs.filter(gp(sd,s.p)).length;log(`${T===E?who(o):who(sd)} membuang ${k} kartu teratas Deck`)}
    fx('sync');if(s.mode==='mul')X.base=s.per*c;else X.base+=s.per*c;break}}}
 X.base=Math.max(0,X.base)}
function ownerOf(m){return inPlay(G.p).includes(m)?'p':'o'}
/* efek ke Pokémon lawan dicegah: serangan (terlindung "kerusakan dan efek" / Ability kebal), Item & Supporter (Cetitan ex, Rhyperior), Ability (Mega Clefable ex) */
const atkBlk=m=>!!(m.x&&m.x.shield&&m.x.shield.all&&G[G.cur].tn===m.x.shield.tn&&(!m.x.shield.exOnly||rule((G[G.cur].active||{card:{}}).card))||noEffFrom(m)),
 srcBlk=(c,m)=>!!m&&(c.k==='item'||c.k==='supporter'?(pab(m,'pNoTrEff')||{ks:[]}).ks.includes(c.k)||c.k==='supporter'&&!!pab(G[ownerOf(m)].active,'pNoSupTeam'):isMon(c)&&!!pab(m,'pNoAbEff')),
 effBlocked=m=>!!(m&&ownerOf(m)!==G.cur&&(G.atk||G.gx||!(G.abMon||G.limbo)?atkBlk(m):srcBlk(G.abMon?G.abMon.card:G.limbo,m)));   // sumber efek: serangan, lalu Ability (G.abMon), lalu Trainer yang sedang dimainkan (G.limbo)
/* Pokémon Cadangan lawan yang bisa ditarik kartu/Ability c; Pokémon Bertarung lawan yang kebal juga tidak bisa ditukar */
const gustT=(sd,c,s={})=>{const E=G[opp(sd)],bl=m=>c.k?srcBlk(c,m):effBlocked(m);return E.active&&bl(E.active)?[]:E.bench.filter(t=>!bl(t)&&(!s.p||gm(sd,s.p)(t))&&(!s.hpLE||hp(t)<=s.hpLE))};
const noHand=sd=>{const y=inPlay(G[opp(sd)]).some(x=>pab(x,'pNoHand'));if(y)log(`Kartu ${who(sd)} di Arena tidak bisa kembali ke tangan (Ability lawan)`);return y};   // Milotic
/* buang N kartu teratas Deck; Ferrothorn yang terbuang di giliran lawan membalas 8 kartu Deck lawan */
function millDeck(sd,k){const S=G[sd],cs=S.deck.splice(Math.max(0,S.deck.length-k));S.discard.push(...cs);if(G.cur&&G.cur!==sd)for(const c of cs)if(c.ab&&(c.ab.g||[]).some(s=>s.op==='pMillBack')){log(`${c.ab.n}: ${who(opp(sd))} membuang 8 kartu teratas Deck`);millDeck(opp(sd),8)}return cs}
/* Energi e di Pokémon m bisa menjadi tipe t */
const enT=(e,t,m)=>e.k==='energy'?e.t===t:(e.g?senProv(e,m):[m.card.stage===0?'*':'C']).some(x=>x===t||x==='*'||x.split('|').includes(t));
/* Energi e baru dipasang dari tangan ke m: Energi Spesial, Magearna sendiri, Gengar ex lawan */
async function handAtt(sd,m,e){await fx('enWait');if(e&&e.g)await onAttachFx(sd,e,m);if(!inPlay(G[sd]).includes(m))return;const h=pab(G[sd].active,'pAttHeal');if(h)heal(sd,m,h.n);
 if(!pab(m,'pNoAbEff'))for(const x of inPlay(G[opp(sd)])){const q=pab(x,'pAttCtr');if(q){m.dmg+=10*q.n;fx('hit',m.id,10*q.n,null,1);log(`${x.card.ab.n}: ${cname(m.card)} menerima ${q.n} Token Kerusakan`)}}}
/* Pokémon sd pindah dari/ke Arena Bertarung di gilirannya: Ability lawan (Magcargo, Mismagius ex, Dugtrio); KO diproses resolveKO di akhir aksi */
function swapFx(sd,out,m){for(const x of inPlay(G[opp(sd)])){const q=pab(x,'pSwapSt'),r=pab(x,'pSwapCtr');
 if(q&&(q.pos!=='act'||G[opp(sd)].active===x)&&!pab(m,'pNoAbEff')&&!condBlocked(m,q.s)){if(q.s==='burn')m.burn=1;else setSp(m,sd,q.s);log(`${x.card.ab.n}: ${cname(m.card)} menjadi ${CONDN[q.s]}`)}
 if(r&&!pab(out,'pNoAbEff')&&!stOp('stBenchSafe')){out.dmg+=10*r.n;fx('hit',out.id,10*r.n,null,1);log(`${x.card.ab.n}: ${cname(out.card)} menerima ${r.n} Token Kerusakan`)}}}
/* tukar kartu Pokémon di Arena dengan kartu lain; Energi, Tool, Token Kerusakan, kondisi, dan efek tetap (Palafin, Topeng Oni, Ditto) */
function swapCard(m,c,to){to.push(m.card);log(`${cname(m.card)} ditukar dengan ${cname(c)}`);m.card=c;m.used={};fx('sync')}
/* ---------- KO karena serangan: Ability & Tool yang bereaksi ---------- */
/* potongan & tambahan Kartu Point (dihitung saat semua Pokémon masih di Arena); hit: KO karena serangan lawan, A: Pokémon penyerang */
function koCount(k,hit,A){const{sd,m,act}=k,o=opp(sd),r={cut:0,plus:0,flip:null};
 if(act){const t=inPlay(G[o]).find(x=>pab(x,'pPrizeFlip'));if(t)r.flip=t.card.ab}   // Togekiss
 if(!hit)return r;r.cut=prizeCut(m,sd);if(!A)return r;const q=pab(m,'pPrizeDown'),t=inPlay(G[sd]).map(x=>pab(x,'pTeamPrizeDown')).find(Boolean),u=pab(A,'pPrizeUp'),z=G[o].prizeTurn;
 if(q&&(!q.byEx||rule(A.card)))r.cut+=q.n;if(t&&isT(m,t.t)&&rule(A.card))r.cut+=t.n;
 if(u&&m.card.stage===0)r.plus+=u.n;if(z&&z.tn===G[o].tn&&act&&ownerIs(A.card,z.o))r.plus+=z.n;return r}
/* sebelum Pokémon yang KO dibuang: Energi yang diselamatkan */
async function koPre(k){const{sd,m,act}=k,S=G[sd],kf=pab(m,'koFx');for(const s of[...tOps(m,'onKO'),...tOps(m,'prizeMinus').filter(s=>ownerIs(m.card,s.o))])await fx('toolspot',s.tl,m);if(kf&&(!kf.act||act))k.kf={...kf,ab:m.card.ab};
 const hk=isT(m,'W')&&inPlay(S).some(x=>pab(x,'pKoEnHand'))&&m.en.filter(e=>e.k==='energy'&&e.t==='W');if(hk&&hk.length&&!noHand(sd)){hk.forEach(e=>{rm(m.en,e);S.hand.push(e)});log(`${hk.length} Energi ${cname(m.card)} kembali ke tangan`)}   // Huntail
 for(const q of[...tOps(m,'koEn').filter(q=>rcost(m)===q.ret),...(k.kf&&k.kf.en?[k.kf.en]:[])]){const ts=S.bench.filter(b=>hp(b)>0&&b!==m),es=m.en.filter(e=>e.k==='energy'&&(!q.t||e.t===q.t));if(!act||!ts.length||!es.length)continue;if(q.tl)await fx('toolspot',q.tl,m);
  const r=await ask(sd,'cards',{title:`${cname(m.card)} KO: pilih s/d ${q.n} Energi untuk dipindah ke Cadangan`,cards:es,max:q.n,card:m.card,okTx:'Pindahkan',pref:()=>1});if(!r.length)continue;r.forEach(e=>rm(m.en,e));   // Baton Berat, Miraidon
  if(q.one){const t=ts.length>1?await ask(sd,'mon',{title:'Pilih Pokémon Cadangan penerima Energi',mons:ts,ctx:'target',sd}):ts[0];r.forEach(e=>{t.en.push(e);fx('energy',t,e)})}else await ask(sd,'attachEnergies',{energies:r,targets:ts,card:m.card,apply:(e,t)=>{t.en.push(e);fx('energy',t,e);fx('sync')}});await fx('enWait');log(`${r.length} Energi ${cname(m.card)} dipindah ke Cadangan`)}
 if(pab(m,'pKoHand')&&!noHand(sd)){k.hand=1;log(`${m.card.ab.n}: ${cname(m.card)} kembali ke tangan`)}}
/* sesudah dibuang: membalas penyerang A, cari kartu, buang kartu Deck lawan */
async function koAfter({sd,kf},A){if(!kf)return;const o=opp(sd),kena=A&&inPlay(G[o]).includes(A)&&!pab(A,'pNoAbEff');log(`Ability ${kf.ab.n} ${who(sd)} aktif`);
 if(kf.ctr&&kena){A.dmg+=10*kf.ctr;fx('hit',A.id,10*kf.ctr,null,1);log(`${cname(A.card)} menerima ${kf.ctr} Token Kerusakan`)}
 if(kf.flipKO&&await flip(sd,kf.ab.n,kf.ab.tx)&&kena){A.dmg=Math.max(A.dmg,maxHp(A));fx('hit',A.id,0,null,1);log(`${cname(A.card)} KO karena Ability ${kf.ab.n}`)}
 if(kf.search)await genSearch(sd,G[sd].discard[0]||null,{n:1,what:'any'});if(kf.mill){millDeck(o,kf.mill);fx('sync')}}
/* Pemeriksaan Pokémon: Token Kerusakan dari Ability (Froslass, Tyranitar Tim Roket) */
function checkCtr(){for(const sd of['p','o'])for(const x of inPlay(G[sd])){const q=pab(x,'pChkCtr');if(!q||q.pos==='act'&&G[sd].active!==x)continue;
 for(const t of q.opp?inPlay(G[opp(sd)]):[...inPlay(G.p),...inPlay(G.o)]){const lw=ownerOf(t)!==sd;if(q.basic&&t.card.stage!==0||q.ab&&(!t.card.ab||abOff(t))||t.card.n===q.not||lw&&(pab(t,'pNoAbEff')||stOp('stBenchSafe')&&G[opp(sd)].active!==t))continue;t.dmg+=10*q.n;fx('hit',t.id,10*q.n,null,1);log(`${x.card.ab.n}: ${cname(t.card)} menerima ${q.n} Token Kerusakan`)}}}
/* Koffing Tim Roket: terkena kerusakan, panggil Pokémon bernama itu dari Deck */
async function hitCall(def,sd,q){const S=G[sd],n=Math.min(q.n,bmax(sd)-S.bench.length);if(n<=0)return;const r=await pickDeck(sd,def.card,{title:`Pilih s/d ${n} Pokémon ${q.nameHas} untuk Cadangan`,pred:x=>isBasic(x)&&cname(x).includes(q.nameHas),max:n,pref:()=>1});r.forEach(x=>toBench(sd,x));log(`${who(sd)} menaruh ${r.length} Pokémon ke Cadangan`);await shuffleDeck(sd)}
async function chooseEn(sd,mon,n,title,card){if(!mon.en.length)return[];if(mon.en.length<=n)return[...mon.en];
 return await ask(sd,'cards',{title,cards:mon.en,min:n,max:n,card,pref:e=>e.k==='senergy'?0:1,cost:true})||mon.en.slice(0,n)}
async function genStep(sd,a,at,X,s){const S=G[sd],o=opp(sd),E=G[o],d=X.tgt&&X.tgt===E.active?X.tgt:E.active;
 await fx('enWait');switch(s.op){   // Energi dari langkah sebelumnya selesai dipasang dulu
  case'self':{const n=s.per?s.n*gCount(s.per,sd,a,s):s.n;if(!n)break;await fx('settle');a.dmg+=n;fx('hit',a.id,n);log(`${cname(a.card)} juga menerima ${n} kerusakan`);break}
  case'enSelf':{let es=a.en.filter(e=>(!s.t||e.t===s.t)&&(!s.basic||e.k==='energy')&&(!s.name||cname(e)===s.name));if(!es.length||(s.to==='bench'||s.to==='benchAny')&&!S.bench.length||!s.all&&s.name&&es.length<s.n||s.to==='hand'&&noHand(sd))break;   // Energi Pokémon ini: buang / ke tangan / ke Deck / ke Cadangan
   if(!s.all)es=await chooseEn(sd,{en:es},s.n,`Pilih ${s.n} Energi ${cname(a.card)}`,a.card);
   if(s.to==='benchAny'){es.forEach(e=>a.en.splice(a.en.indexOf(e),1));await ask(sd,'attachEnergies',{energies:es,targets:S.bench,card:a.card,apply:(e,t)=>{t.en.push(e);fx('energy',t,e)}});for(const e of es)if(!S.bench.some(b=>b.en.includes(e)))S.bench[0].en.push(e)}
   else{const t=s.to==='bench'?await ask(sd,'mon',{title:'Pilih Pokémon Cadangan penerima Energi',mons:S.bench,ctx:'target',sd,pref:x=>x.card.hp-x.en.length*30}):null;es.forEach(e=>{a.en.splice(a.en.indexOf(e),1);(t?t.en:s.to==='hand'?S.hand:s.to==='deck'?S.deck:S.discard).push(e)});if(s.to==='deck')await shuffleDeck(sd)}
   X.did=1;fx('sync');log(`${es.length} Energi ${cname(a.card)} ${s.to==='hand'?'kembali ke tangan':s.to==='discard'?'dibuang ke Trash':s.to==='deck'?'dikocok ke Deck':'dipindah ke Cadangan'}`);break}
  case'discEnOppF':if(d&&!effBlocked(d)&&(!s.ex||rule(d.card))){const pool=d.en.filter(e=>!s.t||e.t===s.t);if(!pool.length)break;const es=await chooseEn(sd,{en:pool},s.n,`Pilih ${s.n} Energi ${cname(d.card)} untuk dibuang`,a.card);es.forEach(e=>{d.en.splice(d.en.indexOf(e),1);E.discard.push(e)});log(`${who(sd)} membuang ${es.length} Energi dari ${cname(d.card)}`);fx('sync')}break;
  case'oppEnHandIf':if(d&&d.en.length&&!effBlocked(d)&&d.card.stage===s.stage&&!noHand(o)&&await ask(sd,'confirm',{title:'Kembalikan Energi lawan ke tangannya?',tx:at.tx,card:a.card})){const es=await chooseEn(sd,d,s.n,`Pilih ${s.n} Energi ${cname(d.card)}`,a.card);es.forEach(e=>{d.en.splice(d.en.indexOf(e),1);E.hand.push(e)});fx('sync');log(`${es.length} Energi ${cname(d.card)} kembali ke tangan ${who(o)}`)}break;
  case'switchSelfT':{const ms=S.bench.filter(m=>m.card.type===s.t);if(ms.length&&S.active===a){const m=await ask(sd,'mon',{title:'Majukan 1 Pokémon Cadangan-mu',mons:ms,ctx:'promote',sd});swapActive(sd,m);log(`${who(sd)} menukar ${cname(a.card)} dengan ${cname(m.card)}`)}break}
  case'selfOut':{if(!inPlay(S).includes(a)||s.may&&!(DEC[sd].bot?S.bench.length>0&&a.dmg>=maxHp(a)/2:await ask(sd,'confirm',{title:s.to==='hand'?'Kembalikan Pokémon ini ke tangan?':s.to==='deck'?'Kocok Pokémon ini ke Deck?':'Buang Pokémon ini?',tx:at.tx,card:a.card})))break;
   if(s.to!=='discard'){await selfTo(sd,a,s.to,s.monOnly);break}const act=S.active===a;discardMon(sd,a);fx('sync');log(`${cname(a.card)} dan semua kartunya dibuang ke Trash`);
   if(act){if(S.bench.length){const t=await ask(sd,'mon',{title:'Pilih Pokémon Cadangan yang maju',mons:S.bench,ctx:'promote',sd});swapActive(sd,t)}else endGame(o)}break}
  case'benchOut':{if(!S.bench.length)break;const t=await ask(sd,'mon',{title:s.to==='hand'?'Pilih Pokémon Cadangan yang kembali ke tangan':'Pilih Pokémon Cadangan yang dikocok ke Deck',mons:S.bench,ctx:'target',sd,pref:m=>m.dmg});await selfTo(sd,t,s.to);break}
  case'healP':{const ms=(s.where==='bench'?S.bench:inPlay(S)).filter(m=>m.dmg>0&&gm(sd,s.p)(m));if(!ms.length)break;if(!s.one){ms.forEach(m=>heal(sd,m,s.n));break}heal(sd,ms.length>1?await ask(sd,'mon',{title:`Pilih Pokémon-mu yang dipulihkan ${s.n} HP`,mons:ms,ctx:'target',sd,pref:m=>Math.min(s.n,m.dmg)}):ms[0],s.n);break}
  case'attachSelfAny':{G.lastAtt=null;const src=s.src==='hand'?S.hand:S.discard,pool=src.filter(e=>isEn(e)&&(!s.basic||e.k==='energy')&&(!s.t||e.t===s.t));if(!pool.length)break;const r=await ask(sd,'cards',{title:`Pasang ${s.n>9?'sesukanya':'s/d '+s.n} Energi dari ${s.src==='hand'?'tangan':'Trash'} ke ${cname(a.card)}`,cards:pool,max:s.n,card:a.card,pref:()=>1,from:s.src==='hand'?undefined:'discard'});
   r.forEach(e=>{src.splice(src.indexOf(e),1);a.en.push(e);fx('energy',a,e)});fx('sync');if(r.length)G.lastAtt=a;if(s.src==='hand')for(const e of r)await handAtt(sd,a,e);break}
  case'accelEach':{const src=s.src==='deck'?S.deck:S.discard;let k=0;for(const m of S.bench){const e=src.find(x=>x.k==='energy'&&x.t===s.t);if(!e)break;src.splice(src.indexOf(e),1);m.en.push(e);fx('energy',m,e);k++}if(s.src==='deck')await shuffleDeck(sd);fx('sync');if(k)log(`${who(sd)} memasang ${k} Energi ke Cadangan`);break}
  case'handShuffle':{const x=s.who==='opp'?o:sd,H=G[x];H.deck.push(...H.hand.splice(0));fx('sync');await shuffleDeck(x);log(`${who(x)} mengocok semua Kartu Pegangan ke Deck`);break}
  case'oppHandDeck':{const k=Math.min(s.n,E.hand.length);if(!k)break;const r=await ask(o,'cards',{title:`Efek ${at.n}: pilih ${k} kartu tanganmu untuk dikocok ke Deck`,cards:E.hand,min:k,max:k,card:a.card,cost:true,pref:x=>isEn(x)?3:isMon(x)?1:2});r.forEach(c=>{E.hand.splice(E.hand.indexOf(c),1);E.deck.push(c)});await shuffleDeck(o);fx('sync');break}
  case'discHandUntil':{const k=Math.max(0,E.hand.length-s.n),cs=shuf([...E.hand]).slice(0,k);cs.forEach(c=>{E.hand.splice(E.hand.indexOf(c),1);E.discard.push(c)});fx('sync');if(k)log(`${who(o)} membuang ${k} kartu dari tangan`);break}
  case'discHandCls':{if(sd==='p')await fx('lookHand',[...E.hand]);const cs=E.hand.filter(gp(sd,s.p));cs.forEach(c=>{E.hand.splice(E.hand.indexOf(c),1);E.discard.push(c)});fx('sync');if(cs.length)log(`${who(o)} membuang ${cs.map(cname).join(', ')}`);break}
  case'handPickBottom':{if(sd==='p')await fx('lookHand',[...E.hand]);const pool=E.hand.filter(gp(sd,s.p)),k=Math.min(s.n,pool.length);if(!k)break;const r=await ask(sd,'cards',{title:`Pilih ${k} kartu dari tangan lawan untuk ditaruh di bawah Deck-nya`,cards:pool,min:k,max:k,card:a.card,cost:true,pref:x=>x.k==='supporter'?3:isEn(x)?2:1});
   r.forEach(c=>{E.hand.splice(E.hand.indexOf(c),1);E.deck.unshift(c)});fx('sync');log(`${k} kartu dari tangan ${who(o)} ditaruh di bawah Deck`);break}
  case'peekOpp':{const k=Math.min(s.n,E.deck.length);if(k&&sd==='p')await fx('lihat',E.deck.slice(-k).reverse());if(k&&s.shuf&&(DEC[sd].bot?!isEn(E.deck[E.deck.length-1]):await ask(sd,'confirm',{title:'Kocok Deck lawan?',tx:at.tx,card:a.card}))){await shuffleDeck(o);log(`${who(sd)} mengocok Deck ${who(o)}`)}break}
  case'reorderSelf':{const k=Math.min(s.n,S.deck.length);if(!k)break;const cs=S.deck.slice(-k).reverse(),r=await ask(sd,'cards',{title:`Urutkan ${k} kartu teratas Deck-mu: yang dipilih pertama jadi paling atas`,cards:cs,min:k,max:k,card:a.card,okTx:'Kembalikan',order:1,pref:()=>1});
   cs.forEach(x=>S.deck.splice(S.deck.indexOf(x),1));S.deck.push(...[...r].reverse());fx('sync');break}
  case'stripOpp':stripOpp(E,inPlay(E),s);break;
  case'ifDid':if(X.did)for(const t of s.then)await genStep(sd,a,at,X,t);break;
  case'ifPrev':if(X.lastIf)for(const t of s.then)await genStep(sd,a,at,X,t);break;
  case'ifAtt':if(G.lastAtt)for(const t of s.then)await genStep(sd,a,at,X,t);break;
  case'ifTails':if(X.fl&&X.fl.length&&!X.fl[X.fl.length-1])for(const t of s.then)await genStep(sd,a,at,X,t);break;
  case'ifHeads':if(X.fl&&X.fl.length&&X.fl[X.fl.length-1])for(const t of s.then)await genStep(sd,a,at,X,t);break;
  case'ifMore':if(gCond(s.if,sd,a,s,at)&&X.prev&&(X.prev.op==='mill'||X.prev.op==='oppDiscard'))await genStep(sd,a,at,X,{...X.prev,n:s.n});break;   // "buang lagi N kartu tambahan": mengulang langkah sebelumnya
  case'discOppAct':if(d&&!effBlocked(d)){discardMon(o,d);fx('sync');log(`${cname(d.card)} dan semua kartunya dibuang ke Trash (efek serangan)`);if(E.bench.length){const m=await ask(o,'mon',{title:'Pokémon Bertarung-mu dibuang. Majukan pengganti dari Cadangan',mons:E.bench,ctx:'promote',sd:o});swapActive(o,m)}else endGame(sd)}break;
  case'discStadOpp':if(G.stadium&&G.stadium.owner===o){await dropStadium();X.did=1}break;
  case'stadLock':G[o].noStad=E.tn+1;break;
  case'discToDeck':{const cs=S.discard.filter(gp(sd,s.p));cs.forEach(c=>S.discard.splice(S.discard.indexOf(c),1));S.deck.push(...cs);fx('sync');if(cs.length){await shuffleDeck(sd);log(`${who(sd)} mengocok ${cs.length} kartu dari Trash ke Deck`)}break}
  case'koPickF':{const ms=(s.bench?E.bench:inPlay(E)).filter(t=>hp(t)>0&&!effBlocked(t)&&(!s.basic||t.card.stage===0)&&(s.ctrEq==null||ctrs(t)===s.ctrEq));if(!ms.length)break;
   const t=ms.length>1?await ask(sd,'mon',{title:'Pilih Pokémon lawan yang KO',mons:ms,ctx:'target',sd:o,pref:x=>(x.card.prize||1)*100+hp(x)}):ms[0];t.dmg=Math.max(t.dmg,maxHp(t));fx('hit',t.id,0,null,1);log(`${cname(t.card)} KO karena efek serangan`);break}
  case'koLowest':{const all=[...inPlay(S),...inPlay(E)].filter(m=>m!==a&&hp(m)>0);if(!all.length)break;const lo=Math.min(...all.map(hp)),ms=all.filter(m=>hp(m)===lo&&(inPlay(S).includes(m)||!effBlocked(m)));if(!ms.length)break;
   const t=ms.length>1?await ask(sd,'mon',{title:'Pilih Pokémon dengan sisa HP paling sedikit yang KO',mons:ms,ctx:'target',sd:inPlay(E).includes(ms[0])?o:sd,pref:x=>inPlay(E).includes(x)?(x.card.prize||1)*100:-1}):ms[0];t.dmg=Math.max(t.dmg,maxHp(t));fx('hit',t.id,0,null,1);log(`${cname(t.card)} KO karena efek serangan`);break}
  case'flipEachHit':for(const t of[...inPlay(E)])if((await flips(sd,s.k||1,`${at.n}: ${cname(t.card)}`,at.tx)).every(Boolean))await hitMon(a,t,o,s.n);break;
  case'devolveOpp':{const ok=t=>t.under.some(isMon)&&!effBlocked(t)&&(s.to==='deck'||!noHand(o));let ts=s.who==='act'?[E.active].filter(t=>t&&ok(t)):inPlay(E).filter(ok);if(!ts.length)break;   // kartu evolusi teratas kembali ke tangan/Deck lawan; KO bila HP habis diproses resolveKO
   if(s.who==='pick')ts=[ts.length>1?await ask(sd,'mon',{title:'Pilih Pokémon lawan yang tingkat evolusinya diturunkan',mons:ts,ctx:'target',sd:o,pref:x=>x.dmg+x.card.hp/10}):ts[0]];
   const lp=new Map();for(const t of ts){lp.set(t,[]);for(let i=0;i<(s.n||1)&&t.under.some(isMon);i++){(s.to==='deck'?E.deck:E.hand).push(t.card);lp.get(t).push(t.card);t.card=t.under.pop()}if(!(stOp('stKeepConf')&&t.sp==='confused'))t.sp=null;t.poison=0;t.burn=0;t.x={};log(`${cname(t.card)}: tingkat evolusi diturunkan`)}
   await Promise.all(ts.map(t=>fx('devolve',t.id,lp.get(t))));if(s.to==='deck')await shuffleDeck(o);fx('sync');break}
  case'benchKeep':{if(E.bench.length<=s.n)break;const keep=[];for(let i=0;i<s.n;i++){const ms=E.bench.filter(t=>!keep.includes(t));keep.push(await ask(sd,'mon',{title:`Pilih Pokémon Cadangan lawan yang TETAP di Arena (${i+1}/${s.n})`,mons:ms,ctx:'target',sd:o,pref:x=>-mval(x)}))}
   const out=E.bench.filter(t=>!keep.includes(t)&&!effBlocked(t));for(const t of out){E.bench=E.bench.filter(x=>x!==t);E.deck.push(...t.under,t.card,...t.en,...toolsOf(t))}fx('sync');if(out.length){await shuffleDeck(o);log(`${out.length} Pokémon Cadangan ${who(o)} dikocok ke Deck`)}break}
  case'selfDiscAny':{if(!S.hand.length||DEC[sd].bot)break;const r=await ask(sd,'cards',{title:'Buang Kartu Pegangan sesukamu',cards:[...S.hand],max:S.hand.length,card:a.card,okTx:'Buang',pref:()=>0});r.forEach(c=>{S.hand.splice(S.hand.indexOf(c),1);S.discard.push(c)});fx('sync');break}
  case'optEnThen':{const es=a.en.filter(e=>!s.t||e.t===s.t);if(es.length<s.k||!DEC[sd].bot&&!await ask(sd,'confirm',{title:`Buang ${s.k} Energi untuk efek tambahan?`,tx:at.tx,card:a.card}))break;const r=await chooseEn(sd,{en:es},s.k,`Pilih ${s.k} Energi untuk dibuang`,a.card);r.forEach(e=>{a.en.splice(a.en.indexOf(e),1);S.discard.push(e)});fx('sync');for(const t of s.then)await genStep(sd,a,at,X,t);break}
  case'optSelfThen':if(DEC[sd].bot?hp(a)>s.self:await ask(sd,'confirm',{title:`Terima ${s.self} kerusakan untuk efek tambahan?`,tx:at.tx,card:a.card})){a.dmg+=s.self;fx('hit',a.id,s.self);log(`${cname(a.card)} juga menerima ${s.self} kerusakan`);for(const t of s.then)await genStep(sd,a,at,X,t)}break;
  case'vulnSelf':mx(a).vuln={n:s.n,tn:E.tn+1};break;
  case'noWeakSelf':mx(a).noWeak=E.tn+1;break;
  case'supLock':G[o].noSup=E.tn+1;log(`${who(o)} tidak bisa memainkan Supporter di giliran berikutnya`);break;
  case'noEvoHand':G[o].noEvoHand=E.tn+1;log(`${who(o)} tidak bisa berevolusi dari tangan di giliran berikutnya`);break;
  case'defNext':if(d&&!effBlocked(d)&&(!s.basic||d.card.stage===0)){const x=mx(d),t=E.tn+1;   // efek pada Pokémon yang menerima serangan, dibaca mesin di giliran lawan berikutnya (hilang bila ke Cadangan/berevolusi)
   if(s.k==='noEn')x.noEn=t;else if(s.k==='enEnd')x.enEnd=t;else if(s.k==='enCtr')x.enCtr={n:s.n,tn:t};else if(s.k==='costUp')x.costUp={n:s.n,tn:t};else if(s.k==='doom')x.doom={kind:s.kind,n:s.n,tn:t};else if(s.k==='noAtk')x.noAtk=t;
   else if(s.k==='atkFlip'){x.atkFlip=t;x.atkFlipK=s.n}else if(s.k==='bounty')x.bounty={n:s.n,sd,tn:S.tn+1};else if(s.k==='weakTo')x.weakTo={t:s.t,sd,tn:S.tn+1}}break;
  case'noAtkEnLE':G[o].noAtkEnLE={k:s.k,tn:E.tn+1};break;
  case'reflectNext':mx(a).reflect=E.tn+1;break;
  case'boostNamed':mx(a).boostN={name:s.name===1?at.n:s.name,n:s.n,set:s.set,tn:S.tn+1};break;
  case'noAtkAllSelf':S.noAtkAll=S.tn+1;break;
  case'koIf':if(d&&hp(d)>0&&!effBlocked(d)&&gCond(s.if,sd,a,s,at)){d.dmg=Math.max(d.dmg,maxHp(d));fx('hit',d.id,0,null,1);log(`${cname(d.card)} KO karena efek serangan`)}break;   // KO diproses resolveKO sesudah serangan
  case'tr':{G.abMon=a;try{await genTrainer(sd,a.card,s.g)}finally{G.abMon=null}break}   // kalimat serangan yang sama persis dengan teks Trainer (cari kartu, pasang Energi, pulihkan); "Pokémon ini" = penyerang
  case'drawBottom':{const k=Math.min(s.n,S.deck.length),cs=S.deck.splice(0,k);S.hand.push(...cs);fx('sync');if(k){await fx('drawn',sd,cs);log(`${who(sd)} mengambil ${k} kartu dari bawah Deck`)}break}
  case'status':if(d&&hp(d)>0&&!effBlocked(d))for(const k of s.s){if(k==='poison')d.poison=s.pn?s.pn:1;else if(k==='burn')d.burn=1;else setSp(d,o,k);if(k==='poison'||k==='burn')log(`${cname(d.card)} menjadi ${CONDN[k]}`)}fx('sync');break;
  case'flipIf':{const h=await flip(sd,at.n,at.tx);X.fl=[h];for(const t of(h===!s.tails?s.then:s.else||[]))await genStep(sd,a,at,X,t);break}
  case'discEnSelf':{const es=s.all?(s.t?a.en.filter(e=>e.t===s.t):[...a.en]):s.t?await chooseEn(sd,{en:a.en.filter(e=>e.t===s.t)},s.n,`Pilih ${s.n} Energi ${cname(a.card)} untuk dibuang`,a.card):await chooseEn(sd,a,s.n,`Pilih ${s.n} Energi ${cname(a.card)} untuk dibuang`,a.card);es.forEach(e=>{a.en.splice(a.en.indexOf(e),1);S.discard.push(e)});if(es.length)log(`${who(sd)} membuang ${es.length} Energi dari ${cname(a.card)}`);X.boom=(X.boom||[]).concat(es.filter(e=>e.g&&e.g.some(q=>q.op==='boomerang')));fx('sync');break}
  case'retEnHand':{if(noHand(sd))break;const es=await chooseEn(sd,a,s.n,`Pilih ${s.n} Energi yang kembali ke tangan`,a.card);es.forEach(e=>{a.en.splice(a.en.indexOf(e),1);S.hand.push(e)});fx('sync');break}
  case'moveEnBench':{if(!S.bench.length||!a.en.length)break;const es=await chooseEn(sd,a,s.n,`Pilih ${s.n} Energi untuk dipindah ke Cadangan`,a.card);
   const t=await ask(sd,'mon',{title:'Pilih Pokémon Cadangan penerima Energi',mons:S.bench,ctx:'target',sd,pref:x=>x.card.hp-x.en.length*30});es.forEach(e=>{a.en.splice(a.en.indexOf(e),1);t.en.push(e)});fx('sync');log(`${who(sd)} memindahkan ${es.length} Energi ke ${cname(t.card)}`);break}
  case'draw':{if(s.may&&!await ask(sd,'confirm',{title:`Ambil ${s.n} kartu?`,tx:at.tx,card:a.card}))break;const n=await drawShow(sd,s.n);log(`${who(sd)} mengambil ${n} kartu`);break}
  case'drawUntil':{const n=await drawShow(sd,Math.max(0,s.n-S.hand.length));log(`${who(sd)} mengambil ${n} kartu`);break}
  case'noAtkNext':mx(a).noAtk=S.tn+1;break;
  case'noAtkNamed':mx(a).noAtkN={n:s.name,tn:S.tn+1};break;
  case'healSelf':heal(sd,a,s.n);break;
  case'healDealt':heal(sd,a,X.dealt||0);break;
  case'healAll':inPlay(S).forEach(m=>heal(sd,m,s.n));break;
  case'healOne':{const ms=inPlay(S).filter(m=>m.dmg>0);if(!ms.length)break;const t=await ask(sd,'mon',{title:`Pilih Pokémon-mu yang dipulihkan ${s.n} HP`,mons:ms,ctx:'target',sd,pref:m=>Math.min(s.n,m.dmg)});heal(sd,t,s.n);break}
  case'noRetDef':if(d&&!effBlocked(d))mx(d).noRet=E.tn+1;break;
  case'noAtkDef':if(d&&!effBlocked(d))mx(d).noAtk=E.tn+1;break;
  case'weakNext':if(d&&!effBlocked(d))mx(d).weak={n:s.n,tn:E.tn+1};break;
  case'redNext':mx(a).red={n:s.n,tn:E.tn+1,evo:s.evo};break;
  case'shield':mx(a).shield={tn:E.tn+1,all:!!s.all,basic:!!s.basic,upto:s.upto,evo:s.evo,ab:s.ab,burned:s.burned,tag:s.tag};   // basic: hanya dari Pokémon Basic (Golbat), dibaca hitMon
   log(`${cname(a.card)} terlindung di giliran lawan berikutnya`);break;
  case'benchDmg':for(let i=0;i<s.k;i++){const ms=E.bench.filter(t=>(!s.dmgd||t.dmg>0)&&(!s.ex||rule(t.card)));if(!ms.length)break;const t=await ask(sd,'mon',{title:`Pilih Pokémon Cadangan lawan yang terkena ${s.n} kerusakan`,mons:ms,ctx:'target',sd:o,pref:x=>hp(x)<=s.n?1000+(x.card.prize||1)*10:-hp(x)});await hitMon(a,t,o,s.n)}break;
  case'benchDmgAll':{const n=s.per?s.n*gCount(s.per,sd,a,s):s.n;if(n)for(const t of[...E.bench])if((!s.ex||rule(t.card))&&(!s.dmgd||t.dmg>0))await hitMon(a,t,o,n);break}
  case'benchSelfAll':for(const t of[...S.bench])if(!s.dmgd||t.dmg>0)await hitMon(a,t,sd,s.n);break;
  case'placeCtrBench':case'placeCtrAny':{const ts=(s.op==='placeCtrBench'?E.bench:inPlay(E)).filter(t=>!effBlocked(t)&&!(stOp('stBenchSafe')&&t!==E.active));if(ts.length)await ask(sd,'placeDmg',{tgts:ts,n:s.n,card:a.card,from:a,apply:(_,t,n)=>{t.dmg+=10*n;fx('hit',t.id,10*n,null,1);log(`${cname(t.card)} menerima ${n} Token Kerusakan`)}});break}
  case'mill':{const T=s.self?S:E,k=Math.min(s.n,T.deck.length);millDeck(T.sd,k);fx('sync');log(`${who(s.self?sd:o)} membuang ${k} kartu teratas Deck ke Trash`);break}
  case'switchSelf':if(S.bench.length&&S.active===a){if(s.may&&!await ask(sd,'confirm',{title:'Tukar dengan Pokémon Cadangan?',tx:at.tx,card:a.card}))break;const m=await ask(sd,'mon',{title:'Majukan 1 Pokémon Cadangan-mu',mons:S.bench,ctx:'promote',sd});swapActive(sd,m);log(`${who(sd)} menukar ${cname(a.card)} dengan ${cname(m.card)}`)}break;
  case'callBasic':{const r=await pickDeck(sd,a.card,{title:`Pilih s/d ${s.n} Pokémon Basic untuk Cadangan`,pred:isBasic,max:Math.min(s.n,bmax(sd)-S.bench.length),pref:x=>x.hp});r.forEach(x=>toBench(sd,x));log(`${who(sd)} menaruh ${r.length} Pokémon ke Cadangan`);await shuffleDeck(sd);break}
  case'search':{const n=s.n==='heads'?heads(X):s.of?gCount(s.of,sd,a,s):s.n;if(n)await genSearch(sd,a.card,{...s,n});break}
  case'discEnOpp':if(d&&d.en.length&&!effBlocked(d)&&(!s.special||d.en.some(e=>e.k==='senergy'))){const es=await chooseEn(sd,s.special?{en:d.en.filter(e=>e.k==='senergy')}:d,s.n,`Pilih ${s.n} Energi ${cname(d.card)} untuk dibuang`,a.card);es.forEach(e=>{d.en.splice(d.en.indexOf(e),1);E.discard.push(e)});log(`${who(sd)} membuang ${es.length} Energi dari ${cname(d.card)}`);fx('sync')}break;
  case'discHandRand':{const k=Math.min(s.n==='heads'?heads(X):s.n,E.hand.length),cs=shuf([...E.hand]).slice(0,k);cs.forEach(c=>{E.hand.splice(E.hand.indexOf(c),1);E.discard.push(c)});fx('sync');if(k)log(`${who(o)} membuang ${cs.map(cname).join(', ')} dari tangan`);break}
  case'lookHand':if(sd==='p')await fx('lookHand',[...E.hand]);break;
  case'oppSwitch':if(E.bench.length&&E.active&&!effBlocked(E.active)){if(s.may&&!await ask(sd,'confirm',{title:'Tukar Pokémon Bertarung lawan?',tx:at.tx,card:a.card}))break;const m=await ask(o,'mon',{title:'Lawan menukar Pokémon Bertarung-mu. Pilih pengganti dari Cadangan',mons:E.bench,ctx:'promote',sd:o});swapActive(o,m);X.did=1;log(`${who(o)} memajukan ${cname(m.card)}`)}break;
  case'gustAfter':{const ms=effBlocked(E.active)?[]:E.bench.filter(t=>!effBlocked(t));if(ms.length&&E.active){const t=await ask(sd,'mon',{title:'Tarik 1 Pokémon Cadangan lawan',mons:ms,ctx:'gust',sd:o,pref:x=>(100-hp(x)/10)+(x.card.prize||1)*20});swapActive(o,t);log(`${cname(t.card)} ditarik ke Arena Bertarung lawan`)}break}
  case'selfStatus':if(s.s==='poison')a.poison=1;else if(s.s==='burn')a.burn=1;else setSp(a,sd,s.s);fx('sync');break;
  case'discStadium':if(G.stadium){if(s.may&&!await ask(sd,'confirm',{title:'Buang Stadium?',tx:`${cname(G.stadium.card)} dibuang ke Trash.`,card:G.stadium.card}))break;const st=G.stadium;G[st.owner].discard.push(st.card);G.stadium=null;log(`${cname(st.card)} dibuang ke Trash`);fx('sync');await enforceBoth(st.owner)}break;
  case'lookTopBench':{const top=S.deck.slice(-s.n).reverse(),pool=top.filter(isBasic),r=pool.length&&S.bench.length<bmax(sd)?await ask(sd,'cards',{title:`Pilih Pokémon Basic dari ${s.n} kartu teratas untuk Cadangan`,cards:top,pick:isBasic,max:Math.min(pool.length,bmax(sd)-S.bench.length),card:a.card,pref:x=>x.hp,from:'deck'}):[];
   r.forEach(x=>{S.deck.splice(S.deck.indexOf(x),1);toBench(sd,x)});log(`${who(sd)} menaruh ${r.length} Pokémon ke Cadangan`);await shuffleDeck(sd);break}
  case'handToDeck':{const k=Math.min(s.n==='heads'?heads(X):s.n,E.hand.length),cs=shuf([...E.hand]).slice(0,k);if(sd==='p')await fx('lookHand',cs);cs.forEach(c=>{E.hand.splice(E.hand.indexOf(c),1);E.deck.push(c)});shuf(E.deck);fx('sync');if(k)log(`${k} kartu dari tangan ${who(o)} dikocok ke Deck`);break}
  case'accelDeck':{const ts=s.to==='bench'?S.bench:inPlay(S);if(!ts.length)break;const r=await pickDeck(sd,a.card,{title:`Ambil s/d ${s.n} Energi Dasar dari Deck`,pred:x=>x.k==='energy',max:s.n,pref:()=>1});
   if(r.length)await ask(sd,'attachEnergies',{energies:r,targets:ts,card:a.card,apply:(en,t)=>{t.en.push(en);fx('energy',t,en)}});for(const en of r)if(!inPlay(S).some(m=>m.en.includes(en)))ts[0].en.push(en);if(r.length)log(`${who(sd)} memasang ${r.length} Energi`);await shuffleDeck(sd);break}
  case'accelDisc':{if(!S.bench.length)break;const pool=S.discard.filter(x=>x.k==='energy').slice(0,s.n);if(!pool.length)break;const t=await ask(sd,'mon',{title:`Pilih Pokémon Cadangan yang menerima ${pool.length} Energi dari Trash`,mons:S.bench,ctx:'target',sd,pref:x=>x.card.hp});
   pool.forEach(e=>{S.discard.splice(S.discard.indexOf(e),1);t.en.push(e);fx('energy',t,e)});fx('sync');log(`${who(sd)} memasang ${pool.length} Energi dari Trash ke ${cname(t.card)}`);break}
  case'itemLock':G[o].noItem=E.tn+1;log(`${who(o)} tidak bisa memainkan Item di giliran berikutnya`);break;
  case'shuffleDraw':{S.deck.push(...S.hand.splice(0));fx('sync');await shuffleDeck(sd);const n=await drawShow(sd,s.n);log(`${who(sd)} mengocok tangan ke Deck dan mengambil ${n} kartu`);break}
  case'attachHandSelf':{const pool=S.hand.filter(x=>x.k==='energy');if(!pool.length)break;const r=await ask(sd,'cards',{title:`Pasang s/d ${s.n} Energi Dasar dari tangan ke ${cname(a.card)}`,cards:pool,max:s.n,card:a.card,pref:()=>1});
   r.forEach(e=>{S.hand.splice(S.hand.indexOf(e),1);a.en.push(e);fx('energy',a,e)});fx('sync');for(const e of r)await handAtt(sd,a,e);break}
  case'boostNext':mx(a).boost={n:s.n,tn:S.tn+1};break;
  case'benchSelfOne':if(S.bench.length){const t=await ask(sd,'mon',{title:`Pilih Pokémon Cadangan-mu yang terkena ${s.n} kerusakan`,mons:S.bench,ctx:'target',sd,pref:x=>hp(x)});await hitMon(a,t,sd,s.n)}break;
  case'ctrOne':{const n=s.per?s.n*gCount(s.per,sd,a,s):s.n,got=[];if(!n)break;   // per: "untuk tiap ..."; distinct: tiap Pokémon paling banyak sekali; bench: hanya Cadangan
   for(let i=0;i<s.k;i++){const ts=(s.bench?E.bench:inPlay(E)).filter(t=>!effBlocked(t)&&!(s.distinct&&got.includes(t))&&!(stOp('stBenchSafe')&&t!==E.active));if(!ts.length)break;
    const t=await ask(sd,'mon',{title:`Pilih Pokémon lawan yang menerima ${n} Token Kerusakan`,mons:ts,ctx:'target',sd:o,pref:x=>hp(x)<=10*n?1000+(x.card.prize||1)*10:-hp(x)});got.push(t);t.dmg+=10*n;fx('hit',t.id,10*n,null,1);log(`${cname(t.card)} menerima ${n} Token Kerusakan`)}break}
  case'ctrAll':for(const t of[...inPlay(E),...(s.both?inPlay(S):[])])if((inPlay(S).includes(t)||!effBlocked(t))&&(!s.dmgd||t.dmg>0)&&(!s.ab||t.card.ab&&!abOff(t))&&!(stOp('stBenchSafe')&&t!==E.active&&t!==S.active)){const k=s.mul?t.dmg*(s.mul-1):10*s.n;if(k){t.dmg+=k;fx('hit',t.id,k,null,1);log(`${cname(t.card)} menerima ${k/10} Token Kerusakan`)}}break;
  case'koAll':for(const t of inPlay(E))if(hp(t)>0&&hp(t)<=s.hp&&!effBlocked(t)){t.dmg=Math.max(t.dmg,maxHp(t));fx('hit',t.id,0,null,1);log(`${cname(t.card)} KO karena efek serangan`)}break;   // KO diproses resolveKO
  case'moveCtrOppBench':{const t=E.active;if(!t||effBlocked(t)||[...inPlay(G.p),...inPlay(G.o)].some(x=>pab(x,'pNoCtrMove')))break;let k=0;for(const b of E.bench)if(b.dmg>0&&!effBlocked(b)){k+=b.dmg;b.dmg=0}
   if(k){t.dmg+=k;fx('hit',t.id,k,null,1);fx('sync');log(`${k/10} Token Kerusakan dipindah ke ${cname(t.card)}`)}break}
  case'moveCtrMine':{if([...inPlay(G.p),...inPlay(G.o)].some(x=>pab(x,'pNoCtrMove')))break;const src=S.bench.filter(m=>m.dmg>0&&(!s.p||gm(sd,s.p)(m)));if(!src.length)break;
   const f=src.length>1?await ask(sd,'mon',{title:'Pilih Pokémon Cadangan-mu yang Token Kerusakannya dipindah',mons:src,ctx:'target',sd,pref:m=>m.dmg}):src[0],ts=(s.to==='any'?inPlay(E):[E.active]).filter(t=>t&&!effBlocked(t)&&!(stOp('stBenchSafe')&&t!==E.active));if(!ts.length)break;
   const t=ts.length>1?await ask(sd,'mon',{title:'Pilih Pokémon lawan penerima Token Kerusakan',mons:ts,ctx:'target',sd:o,pref:x=>hp(x)<=f.dmg?1000+(x.card.prize||1)*10:-hp(x)}):ts[0];
   t.dmg+=f.dmg;fx('hit',t.id,f.dmg,null,1);log(`${f.dmg/10} Token Kerusakan pindah dari ${cname(f.card)} ke ${cname(t.card)}`);f.dmg=0;fx('sync');break}
  case'takePrize':{await takePrizes(sd,s.n);const w=winnersNow();if(w.length)endGame(w.length>1?'tie':w[0]);break}
  case'ifThen':if(gCond(s.if,sd,a,s,at))for(const t of s.then)await genStep(sd,a,at,X,t);break;   // "Jika <syarat>, <efek>"
  case'enDeckSelf':{const es=a.en.splice(0);S.deck.push(...es);fx('sync');if(es.length){await shuffleDeck(sd);log(`${who(sd)} mengocok ${es.length} Energi ke Deck`)}break}
  case'condN':if(d&&!effBlocked(d)){if(s.c==='poison'&&d.poison)d.poison=s.n;if(s.c==='confused'&&d.sp==='confused')d.confN=s.n}break;   // jumlah Token Kerusakan akibat Racun/Pusing ini
  case'ctrUntil':if(d&&!effBlocked(d)&&hp(d)>s.n){const k=hp(d)-s.n;d.dmg+=k;fx('hit',d.id,k,null,1);log(`${cname(d.card)} menerima ${k/10} Token Kerusakan`)}break;
  case'flipDiscEnOpp':{const h=(await flips(sd,s.n,at.n,at.tx)).filter(Boolean).length;if(h&&d&&d.en.length&&!effBlocked(d)){const es=await chooseEn(sd,d,Math.min(h,d.en.length),`Pilih ${h} Energi ${cname(d.card)} untuk dibuang`,a.card);es.forEach(e=>{d.en.splice(d.en.indexOf(e),1);E.discard.push(e)});fx('sync');log(`${who(sd)} membuang ${es.length} Energi dari ${cname(d.card)}`)}break}
  case'multiHit':{const left=[...inPlay(E)];for(let i=0;i<s.k&&left.length;i++){const t=await ask(sd,'mon',{title:`Pilih Pokémon lawan yang terkena ${s.n} kerusakan (${i+1}/${s.k})`,mons:left,ctx:'target',sd:o,pref:x=>hp(x)<=s.n?1000+(x.card.prize||1)*10:-hp(x)});left.splice(left.indexOf(t),1);await hitMon(a,t,o,s.n)}break}
  case'oppDiscard':{const k=Math.min(s.n,E.hand.length);if(!k)break;const r=await ask(o,'cards',{title:`Efek ${at.n}: buang ${k} kartu dari tanganmu`,cards:E.hand,min:k,max:k,card:a.card,cost:true,pref:x=>isEn(x)?3:isMon(x)?1:2});r.forEach(c=>{E.hand.splice(E.hand.indexOf(c),1);E.discard.push(c)});fx('sync');log(`${who(o)} membuang ${r.map(cname).join(', ')}`);break}
  case'recover':{const n=s.n==='heads'?heads(X):s.n,pool=S.discard.filter(x=>SRCP[s.what](x)&&noRecov(x));if(!pool.length||!n)break;const r=await ask(sd,'cards',{title:`Ambil s/d ${n} ${SRCN[s.what]} dari Trash`,cards:pool,all:S.discard,max:n,card:a.card,pref:x=>isMon(x)?x.hp/100:1,from:'discard'});r.forEach(x=>S.discard.splice(S.discard.indexOf(x),1));await toHand(sd,a.card,r);break}
  case'millPer':{const k=Math.min(heads(X)*(s.n||1),E.deck.length);millDeck(o,k);fx('sync');if(k)log(`${who(o)} membuang ${k} kartu teratas Deck ke Trash`);break}
  case'discEnPer':{const k=s.side==='h'?heads(X):(X.fl||[]).length-heads(X),m=s.who==='self'?a:d;if(!k||!m||!m.en.length||s.who==='opp'&&effBlocked(m))break;
   const es=await chooseEn(sd,m,Math.min(k,m.en.length),`Pilih ${Math.min(k,m.en.length)} Energi ${cname(m.card)} untuk dibuang`,a.card);es.forEach(e=>{m.en.splice(m.en.indexOf(e),1);G[s.who==='self'?sd:o].discard.push(e)});fx('sync');log(`${es.length} Energi ${cname(m.card)} dibuang`);break}
  case'oppMonToDeck':for(let i=0;i<s.n;i++){const ms=(s.bench?E.bench:inPlay(E)).filter(t=>!effBlocked(t));if(!ms.length)break;const t=await ask(sd,'mon',{title:'Pilih Pokémon lawan yang dikocok kembali ke Deck lawan',mons:ms,ctx:'target',sd:o,pref:x=>mval(x)});
   const cs=[...t.under,t.card,...t.en,...toolsOf(t)],wasAct=E.active===t;if(wasAct)E.active=null;E.bench=E.bench.filter(x=>x!==t);E.deck.push(...cs);await shuffleDeck(o);log(`${cname(t.card)} dan semua kartunya dikocok ke Deck ${who(o)}`);
   if(wasAct){if(E.bench.length){const m=await ask(o,'mon',{title:'Pilih Pokémon Cadangan yang maju',mons:E.bench,ctx:'promote',sd:o});swapActive(o,m)}else endGame(sd)}}break;
  case'healFullPick':for(let i=0;i<s.n;i++){const ms=inPlay(S).filter(m=>m.dmg>0);if(!ms.length)break;const t=ms.length>1?await ask(sd,'mon',{title:'Pilih Pokémon-mu yang dipulihkan sepenuhnya',mons:ms,ctx:'target',sd,pref:m=>m.dmg}):ms[0];heal(sd,t,t.dmg)}break;
  case'koPick':for(let i=0;i<s.n;i++){const ms=inPlay(E).filter(t=>hp(t)>0&&!effBlocked(t));if(!ms.length)break;const t=await ask(sd,'mon',{title:'Pilih Pokémon lawan yang KO',mons:ms,ctx:'target',sd:o,pref:x=>(x.card.prize||1)*100+hp(x)});t.dmg=Math.max(t.dmg,maxHp(t));fx('hit',t.id,0,null,1);log(`${cname(t.card)} KO karena efek serangan`)}break;   // KO diproses resolveKO sesudah serangan
  case'statusPick':if(d&&!effBlocked(d)){const ks=s.ks||['asleep','burn','confused','paralyzed','poison'],k=await ask(sd,'choice',{title:'Pilih Kondisi Khusus untuk Pokémon Bertarung lawan',tx:at.tx,opts:ks.map(x=>CONDN[x]),pref:()=>Math.max(0,ks.indexOf(ks.includes('paralyzed')?'paralyzed':'confused'))});const c=ks[k];
   if(c==='poison'||c==='burn'){if(!condBlocked(d))d[c]=1;log(`${cname(d.card)} menjadi ${CONDN[c]}`);fx('sync')}else setSp(d,o,c)}break;
  case'ctrAct':if(E.active&&!effBlocked(E.active)){const t=E.active,k=s.per?s.n*gCount(s.per,sd,a,s):s.n;if(k){t.dmg+=10*k;fx('hit',t.id,10*k,null,1);log(`${cname(t.card)} menerima ${k} Token Kerusakan`)}}break;   // per: "untuk tiap lembar Kartu Pegangan" dsb.
  case'cureSelf':for(const k of conds(a))cureOne(a,k);break;
  case'selfTo':await selfTo(sd,a,s.to);break;
  case'noRetSelf':mx(a).noRet=S.tn+1;break;
  case'oppEnHand':case'oppEnMove':if(d&&d.en.length&&!effBlocked(d)&&(s.op==='oppEnHand'?!noHand(o):E.bench.length)){if(s.may&&!await ask(sd,'confirm',{title:s.op==='oppEnHand'?'Kembalikan Energi lawan ke tangannya?':'Pindahkan Energi lawan ke Cadangannya?',tx:at.tx,card:a.card}))break;
   const es=await chooseEn(sd,d,s.n,`Pilih ${s.n} Energi ${cname(d.card)}`,a.card);if(s.op==='oppEnHand'){es.forEach(e=>{d.en.splice(d.en.indexOf(e),1);E.hand.push(e)});log(`${es.length} Energi ${cname(d.card)} kembali ke tangan ${who(o)}`)}
   else{const t=await ask(sd,'mon',{title:'Pilih Pokémon Cadangan lawan penerima Energi',mons:E.bench,ctx:'target',sd:o,pref:x=>-x.en.length});es.forEach(e=>{d.en.splice(d.en.indexOf(e),1);t.en.push(e)});log(`Energi ${cname(d.card)} dipindah ke ${cname(t.card)}`)}fx('sync')}break;
  case'handDiscDraw':{const k=Math.min(s.n,S.hand.length);if(k){const r=await ask(sd,'cards',{title:`Buang ${k} kartu dari tanganmu`,cards:[...S.hand],min:k,max:k,card:a.card,okTx:'Buang',pref:x=>isEn(x)?1:2});r.forEach(x=>{S.hand.splice(S.hand.indexOf(x),1);S.discard.push(x)});fx('sync')}
   const n=await drawShow(sd,s.draw);log(`${who(sd)} membuang ${k} kartu dan mengambil ${n} kartu`);break}
  case'healBenchFull':for(let i=0;i<s.n;i++){const ms=S.bench.filter(m=>m.dmg>0);if(!ms.length)break;const t=ms.length>1?await ask(sd,'mon',{title:'Pilih Pokémon Cadangan-mu yang dipulihkan sepenuhnya',mons:ms,ctx:'target',sd,pref:m=>m.dmg}):ms[0];heal(sd,t,t.dmg)}break;
  case'vulnNext':if(d&&!effBlocked(d))mx(d).vuln={n:s.n,tn:S.tn+1};break;   // dibaca hitMon
  case'spikyNext':mx(a).spiky={n:s.n,tn:E.tn+1};break;
  case'atkFlipNext':if(d&&!effBlocked(d))mx(d).atkFlip=E.tn+1;break;   // dibaca actAttack
  case'lockAtk':if(d&&!effBlocked(d)&&d.card.atk.length){const ns=d.card.atk.map(t=>t.n),k=ns.length>1?await ask(sd,'choice',{title:'Pilih serangan lawan yang dikunci',tx:at.tx,opts:ns,pref:()=>d.card.atk.reduce((b,t,i)=>t.dmg>d.card.atk[b].dmg?i:b,0)}):0;
   mx(d).noAtkN={n:ns[k],tn:E.tn+1};log(`${ns[k]} tidak bisa dipakai di giliran lawan berikutnya`)}break;
  case'shieldIfKO':{const t=X.tgt||E.active;if(t&&hp(t)<=0){mx(a).shield={tn:E.tn+1,all:1};log(`${cname(a.card)} terlindung di giliran lawan berikutnya`)}break}
  case'ctrUntilBench':for(const t of E.bench)if(hp(t)>s.n&&!effBlocked(t)&&!stOp('stBenchSafe')){const k=hp(t)-s.n;t.dmg+=k;fx('hit',t.id,k,null,1);log(`${cname(t.card)} menerima ${k/10} Token Kerusakan`)}break;
  case'attachAny':{const n=s.n==='heads'?heads(X)*(s.x||1):s.n;if(s.n!=='heads'||n)await attachAny(sd,{...s,n},a,a.card);break}
  case'reorderOpp':{const k=Math.min(s.n,E.deck.length);if(!k)break;const cs=E.deck.slice(-k).reverse(),r=await ask(sd,'cards',{title:`Urutkan ${k} kartu teratas Deck lawan: kartu yang dipilih pertama jadi paling atas`,cards:cs,min:k,max:k,card:a.card,okTx:'Kembalikan',order:1,pref:()=>1});
   cs.forEach(x=>E.deck.splice(E.deck.indexOf(x),1));E.deck.push(...[...r].reverse());fx('sync');log(`${who(sd)} menyusun ulang ${k} kartu teratas Deck lawan`);break}
  case'peekTop':{const k=Math.min(s.n,S.deck.length);if(!k)break;const cs=S.deck.slice(-k).reverse();if(sd==='p')await fx('lihat',cs);const r=await ask(sd,'choice',{title:`${k} kartu teratas Deck-mu`,tx:cs.map(cname).join(', '),opts:['Kembalikan ke posisi semula','Buang ke Trash'],pref:()=>0});
   if(r===1){cs.forEach(x=>S.deck.splice(S.deck.indexOf(x),1));S.discard.push(...cs);fx('sync');log(`${who(sd)} membuang ${k} kartu teratas Deck`)}break}
  case'evoSelf':{const ok=x=>isMon(x)&&x.from===a.card.n&&!x.only;if(!inPlay(S).includes(a)||!S.deck.some(ok)){await shuffleDeck(sd);break}const r=await pickDeck(sd,a.card,{title:`Pilih kartu evolusi untuk ${cname(a.card)}`,pred:ok,max:1,pref:x=>x.hp});
   if(r.length){S.hand.push(r[0]);await evolveMon(sd,r[0],a,1)}await shuffleDeck(sd);break}   // evolveMon mengambil kartunya dari tangan
  case'optEnDeckSnipe':{if(a.en.length<s.k||!E.bench.length)break;const ok=DEC[sd].bot?E.bench.some(t=>hp(t)<=s.n)||Math.random()<.5:await ask(sd,'confirm',{title:`Kocok ${s.k} Energi ke Deck: ${s.n} kerusakan ke 1 Pokémon Cadangan lawan?`,tx:at.tx,card:a.card});if(!ok)break;
   const es=await chooseEn(sd,a,s.k,`Pilih ${s.k} Energi ${cname(a.card)} untuk dikocok ke Deck`,a.card);es.forEach(e=>{a.en.splice(a.en.indexOf(e),1);S.deck.push(e)});await shuffleDeck(sd);log(`${who(sd)} mengocok ${es.length} Energi ke Deck`);
   const t=await ask(sd,'mon',{title:`Pilih Pokémon Cadangan lawan yang terkena ${s.n} kerusakan`,mons:E.bench,ctx:'target',sd:o,pref:x=>hp(x)<=s.n?1000+(x.card.prize||1)*10:-hp(x)});await hitMon(a,t,o,s.n);break}
  case'benchFromDisc':{const pool=S.discard.filter(s.p?x=>gp(sd,s.p)(x)&&!x.only:x=>isBasic(x)&&x.n===s.name),nm=s.lb||s.name,room=Math.min(s.n,bmax(sd)-S.bench.length);if(!pool.length||room<=0)break;
   const r=await ask(sd,'cards',{title:`Pilih s/d ${room} ${nm} dari Trash untuk Cadangan`,cards:pool,all:S.discard,max:room,card:a.card,pref:x=>x.hp,from:'discard'});r.forEach(x=>{S.discard.splice(S.discard.indexOf(x),1);toBench(sd,x)});fx('sync');if(r.length)log(`${who(sd)} menaruh ${r.length} ${nm} ke Cadangan`);break}
  case'discardDraw':{S.discard.push(...S.hand.splice(0));fx('sync');await fx('settle');const n=await drawShow(sd,s.n);log(`${who(sd)} membuang semua Kartu Pegangan dan mengambil ${n} kartu`);break}
  case'selfDiscHand':{const k=Math.min(s.n,S.hand.length);if(!k)break;const r=await ask(sd,'cards',{title:`Buang ${k} kartu dari tanganmu`,cards:[...S.hand],min:k,max:k,card:a.card,okTx:'Buang',cost:true,pref:x=>isEn(x)?2:1});r.forEach(x=>{S.hand.splice(S.hand.indexOf(x),1);S.discard.push(x)});fx('sync');log(`${who(sd)} membuang ${r.map(cname).join(', ')}`);break}
  case'oppEnShift':{const src=inPlay(E).filter(m=>m.en.length&&!effBlocked(m));if(!src.length||inPlay(E).length<2)break;
   const f=src.length>1?await ask(sd,'mon',{title:'Pilih Pokémon lawan yang Energinya dipindah',mons:src,ctx:'target',sd:o,pref:m=>(m===E.active?5:0)+m.en.length}):src[0],[e]=await chooseEn(sd,f,1,`Pilih 1 Energi ${cname(f.card)}`,a.card);
   const to=inPlay(E).filter(m=>m!==f&&!effBlocked(m));if(!to.length)break;const dst=await ask(sd,'mon',{title:'Pilih Pokémon lawan penerima Energi',mons:to,ctx:'target',sd:o,pref:m=>m===E.active?-5:-m.en.length});f.en.splice(f.en.indexOf(e),1);dst.en.push(e);fx('sync');log(`Energi ${cname(f.card)} dipindah ke ${cname(dst.card)}`);break}
  case'koBothAct':for(const[x,m]of[[o,E.active],[sd,S.active]])if(m&&hp(m)>0&&!(x===o&&effBlocked(m))){m.dmg=Math.max(m.dmg,maxHp(m));fx('hit',m.id,0,null,1);log(`${cname(m.card)} KO karena efek serangan`)}break;   // KO diproses resolveKO
  case'ctrBench':{const ts=E.bench.filter(t=>!effBlocked(t)&&!stOp('stBenchSafe'));if(!ts.length)break;const t=ts.length>1?await ask(sd,'mon',{title:`Pilih Pokémon Cadangan lawan yang menerima ${s.n} Token Kerusakan`,mons:ts,ctx:'target',sd:o,pref:x=>hp(x)<=10*s.n?1000+(x.card.prize||1)*10:-hp(x)}):ts[0];
   t.dmg+=10*s.n;fx('hit',t.id,10*s.n,null,1);log(`${cname(t.card)} menerima ${s.n} Token Kerusakan`);break}
  case'healBench':S.bench.forEach(m=>heal(sd,m,s.n));break;
  case'ctrAllIf':if(S.discard.filter(x=>isMon(x)&&x.ab&&x.ab.n===s.ab).length>=s.k)for(const t of inPlay(E))if(!effBlocked(t)&&(t===E.active||!stOp('stBenchSafe'))){t.dmg+=10*s.n;fx('hit',t.id,10*s.n,null,1);log(`${cname(t.card)} menerima ${s.n} Token Kerusakan`)}break;
  case'ctrMulIf':if(S.discard.filter(x=>isMon(x)&&x.ab&&x.ab.n===s.ab).length>=s.k){const left=inPlay(E).filter(t=>t.dmg>0&&!effBlocked(t));for(let i=0;i<s.pick&&left.length;i++){
   const t=left.length>1?await ask(sd,'mon',{title:`Pilih Pokémon lawan: Token Kerusakannya jadi ${s.mul} kali lipat`,mons:left,ctx:'target',sd:o,pref:x=>x.dmg*(s.mul-1)>=hp(x)?1000+(x.card.prize||1)*10:x.dmg}):left[0];left.splice(left.indexOf(t),1);const k=t.dmg*(s.mul-1);t.dmg+=k;fx('hit',t.id,k,null,1);log(`${cname(t.card)} menerima ${k/10} Token Kerusakan`)}}break;
  case'spread':{const ts=inPlay(E),tally=new Map();if(!ts.length)break;for(let i=0;i<s.k;i++){const t=await ask(sd,'mon',{title:`Pilih Pokémon lawan (${i+1}/${s.k}): ${s.n} kerusakan tiap pilihan`,mons:ts,ctx:'target',sd:o,
    pref:x=>{const got=(tally.get(x)||0)*s.n;return got>=hp(x)?-1000:hp(x)-got<=s.n?1000+(x.card.prize||1)*10:(x===E.active?50:0)-hp(x)/10}});tally.set(t,(tally.get(t)||0)+1)}
   X.ign.weak=X.ign.res=1;for(const[t,n]of tally)if(inPlay(E).includes(t))await hitMon(a,t,o,s.n*n);break}   // tanpa Kelemahan & Resistansi
  case'discHandPick':{if(!E.hand.length)break;if(sd==='p')await fx('lookHand',[...E.hand]);const r=await ask(sd,'cards',{title:`Pilih ${s.n} kartu dari tangan lawan untuk dibuang`,cards:E.hand,min:Math.min(s.n,E.hand.length),max:s.n,card:a.card,cost:true,pref:x=>x.k==='supporter'?3:isEn(x)?2:1});r.forEach(c=>{E.hand.splice(E.hand.indexOf(c),1);E.discard.push(c)});fx('sync');log(`${who(o)} membuang ${r.map(cname).join(', ')}`);break}
  /* --- kartu tulisan tangan (tools/efek-tangan.mjs) --- */
  case'noAtkEver':mx(a).noAtkEver=at.n;break;   // sampai Pokémon ini meninggalkan Arena Bertarung
  case'teamShield':mx(a).teamShield={tn:E.tn+1,tag:s.tag};log(`${cname(a.card)} melindungi Pokémon sendiri di giliran lawan berikutnya`);break;
  case'trFlip':E.trFlip=E.tn+1;log(`${who(o)} harus melempar koin tiap memainkan Trainer di giliran berikutnya`);break;
  case'winIf':if(gCond(s.if,sd,a,s,at)){log(`${at.n}: ${who(sd)} dinyatakan menang`);endGame(sd)}break;
  case'hitAct':if(E.active)await hitMon(a,E.active,o,s.n);break;
  case'hitMine':for(const t of[...inPlay(S)])if(s.names.includes(t.card.n)){if(t===S.active){t.dmg+=s.n;fx('hit',t.id,s.n);log(`${cname(t.card)} juga menerima ${s.n} kerusakan`)}else await hitMon(a,t,sd,s.n)}break;
  case'useSup':{let c=null;if(s.from==='millSelf'){const[x]=millDeck(sd,1);if(!x)break;fx('sync');log(`${who(sd)} membuang ${cname(x)} dari atas Deck`);await fx('reveal',sd,[x],a.card);if(x.k==='supporter')c=x}
   else{if(sd==='p')await fx('lookHand',[...E.hand]);const pool=E.hand.filter(x=>x.k==='supporter');if(pool.length)[c]=await ask(sd,'cards',{title:'Pilih 1 Supporter lawan: efeknya jadi efek serangan ini',cards:pool,max:1,card:a.card,pref:x=>supWhy(sd,x)?0:1})}
   if(!c)break;const w=supWhy(sd,c);if(w){log(`${cname(c)} tidak berefek: ${w}`);break}log(`${cname(a.card)} memakai efek ${cname(c)}`);await(EFF[c.key]||genTrainer)(sd,c);break}
  case'moveCtrFree':{if(ctrLock()||stOp('stBenchSafe'))break;const ts=inPlay(E).filter(t=>!effBlocked(t));if(ts.length<2||!ts.some(t=>t.dmg>0))break;   // shortcut: dengan Stadium pelindung Cadangan token tidak dipindah sama sekali, buka bila ada deck yang memakainya
   if(DEC[sd].bot){const n=ts.reduce((k,t)=>k+ctrs(t),0);ts.forEach(t=>{t.dmg=0});await ask(sd,'placeDmg',{tgts:ts,n,card:a.card,from:a,apply:(_,t,k)=>{t.dmg+=10*k}});fx('sync');log(`${who(sd)} menata ulang ${n} Token Kerusakan lawan`);break}
   for(;;){const src=await ask(sd,'mon',{title:'Pilih Pokémon lawan yang Token Kerusakannya dipindah. Batal = selesai',mons:ts.filter(t=>t.dmg>0),ctx:'target',sd:o,cancel:true});if(!src)break;
    const dst=await ask(sd,'mon',{title:'Pilih Pokémon lawan penerima token',mons:ts.filter(t=>t!==src),ctx:'target',sd:o,cancel:true});if(!dst)continue;const k=ctrs(src),ns=k<=8?Array.from({length:k},(_,i)=>k-i):[k,20,15,10,5,3,2,1].filter((x,i)=>!i||x<k),i=k>1?await ask(sd,'choice',{title:'Pindahkan berapa Token Kerusakan?',tx:'',opts:ns.map(n=>n+' Token')}):0,n=ns[i];
    src.dmg-=10*n;dst.dmg+=10*n;fx('hit',dst.id,10*n,null,1);fx('sync');log(`${n} Token Kerusakan pindah dari ${cname(src.card)} ke ${cname(dst.card)}`)}break}
  case'handPickDeck':{const k=Math.min(s.n==='heads'?heads(X):s.n,E.hand.length);if(!k)break;if(sd==='p')await fx('lookHand',[...E.hand]);const r=await ask(sd,'cards',{title:`Pilih ${k} kartu tangan lawan untuk dikocok ke Deck-nya`,cards:[...E.hand],min:k,max:k,card:a.card,cost:true,pref:x=>x.k==='supporter'?3:isEn(x)?1:2});r.forEach(c=>{rm(E.hand,c);E.deck.push(c)});fx('sync');await shuffleDeck(o);log(`${r.length} kartu tangan ${who(o)} dikocok ke Deck`);break}
  case'oppDiscAttach':{const pool=E.discard.filter(isEn),ts=inPlay(E).filter(t=>!effBlocked(t));if(!pool.length||!ts.length)break;const r=await ask(sd,'cards',{title:`Pilih s/d ${s.n} Energi dari Trash lawan untuk dikenakan pada Pokémon lawan`,cards:pool,max:s.n,card:a.card,pref:()=>1,from:'discard'});if(!r.length)break;r.forEach(e=>rm(E.discard,e));
   await ask(sd,'attachEnergies',{energies:r,targets:ts,card:a.card,apply:(e,t)=>{t.en.push(e);fx('energy',t,e);fx('sync')}});log(`${who(sd)} mengenakan ${r.length} Energi pada Pokémon lawan`);break}
  case'bothAttach':for(const x of[o,sd])await attachAny(x,{src:'hand',n:s.n},null,a.card);break;   // lawan lebih dulu
  case'peekPrize':{const pool=E.prizes.filter(c=>!c.up);if(!pool.length)break;if(sd==='p')await fx('lihat',[pool[rnd(pool.length)]]);log(`${who(sd)} melihat 1 Kartu Point lawan`);break}
  case'searchTypes':{const ts=[...new Set(a.en.filter(e=>e.k==='energy').map(e=>e.t))];if(ts.length)await genTrainer(sd,a.card,[{op:'find',p:ts.map(t=>({k:'mon',t})),n:s.n,lb:'Pokémon setipe',to:'hand'}]);break}
  case'millPick':{const cs=millDeck(sd,s.n);if(!cs.length)break;fx('sync');log(`${who(sd)} membuang ${cs.length} kartu teratas Deck`);const r=await ask(sd,'cards',{title:'Pilih 1 kartu yang baru dibuang untuk tangan',cards:cs,min:1,max:1,card:a.card,pref:gPref(sd),from:'discard'});r.forEach(c=>rm(S.discard,c));await toHand(sd,a.card,r);break}}}
async function genPost(sd,a,at,X){const langkah=async s=>{await fx('settle');await genStep(sd,a,at,X,s);fx('sync')};   // satu per satu: pukulan, lalu tiap efeknya
 for(const s of X.post||at.g)if(!GPRE.has(s.op)&&s.op!=='ifFlip'){await langkah(s);X.prev=s}for(const s of X.optThen||[])await langkah(s);if(X.optSelf){await fx('settle');a.dmg+=X.optSelf;fx('hit',a.id,X.optSelf);log(`${cname(a.card)} juga menerima ${X.optSelf} kerusakan`)}
 const D=G[sd].discard;for(const e of X.boom||[])if(inPlay(G[sd]).includes(a)&&D.includes(e)){D.splice(D.indexOf(e),1);a.en.push(e);log(`${cname(e)} kembali ke ${cname(a.card)}`);fx('sync')}}   // Energi Bumerang
/* cari kartu dari Deck ke tangan (diperlihatkan, kecuali "kartu sesukanya") */
const apaSaja=s=>!!s.p&&s.p.some(q=>q.k==='any'&&Object.keys(q).length<2);   // {k:'any',nama...} tetap kartu tertentu, jadi diperlihatkan
const SRCP={mon:isMon,basic:isBasic,benergy:x=>x.k==='energy',energy:isEn,item:x=>x.k==='item',supporter:x=>x.k==='supporter',tool:x=>x.k==='tool',stadium:x=>x.k==='stadium',trainer:isTrainer,evo:x=>isMon(x)&&x.stage>0,any:()=>true};
const SRCN={mon:'Pokémon',basic:'Pokémon Basic',benergy:'Energi Dasar',energy:'Energi',item:'Item',supporter:'Supporter',tool:'Pokémon Tool',stadium:'Stadium',trainer:'Trainer',evo:'Pokémon Evolusi',any:'kartu'};
const noRecov=x=>!(x.g&&x.g.some(s=>s.op==='noRec'));   // "selama di Trash tidak dapat ditambahkan ke Kartu Pegangan / dikembalikan ke Deck"
async function genSearch(sd,card,s){const r=await pickDeck(sd,card,{title:`Pilih s/d ${s.n} ${SRCN[s.what]} untuk tangan`,pred:SRCP[s.what],max:s.n,pref:s.what==='mon'||s.what==='basic'||s.what==='evo'?wantPoke(sd):()=>1});await toHand(sd,card,r,s.what==='any');log(`${who(sd)} mengambil ${r.length} kartu dari Deck`);await shuffleDeck(sd)}
/* serangan yang ditiru: s.from millTop = kartu teratas Deck sendiri (tanpa Peraturan), oppTera/oppAct/oppAny/myBench = Pokémon di Arena, oppDeck = N kartu teratas Deck lawan */
const COPYT=t=>t.fx!=='todo'&&!(t.g||[]).some(x=>x.op==='copyAtk'),maxDmg=c=>Math.max(0,...c.atk.map(t=>t.dmg||0));
const copyMons=(sd,s)=>{const S=G[sd],E=G[opp(sd)];return(s.from==='oppTera'?[E.active].filter(m=>m&&m.card.tera):s.from==='oppAct'?[E.active]:s.from==='oppAny'?(S.hand.length?[]:inPlay(E)):s.from==='myBench'?S.bench.filter(m=>ownerIs(m.card,s.o)):[]).filter(Boolean).map(m=>m.card)};
async function copyPick(sd,a,s,at){const S=G[sd],E=G[opp(sd)];let src=null,cs=[];
 if(s.flip&&!await flip(sd,at.n,at.tx))return null;
 if(s.from==='millTop'){if(!S.deck.length)return null;const[c]=millDeck(sd,1);fx('sync');log(`${who(sd)} membuang ${cname(c)} dari atas Deck`);await fx('reveal',sd,[c],a.card);if(isMon(c)&&!rule(c))cs=[c]}
 else if(s.from==='oppDeck'){cs=E.deck.slice(-s.n).reverse();if(cs.length)await fx('reveal',sd,cs,a.card)}else cs=copyMons(sd,s);
 const bisa=cs.filter(c=>isMon(c)&&c.atk.some(COPYT));if(bisa.length)src=bisa.length>1?(await ask(sd,'cards',{title:'Pilih Pokémon yang serangannya dipakai',cards:cs,pick:c=>bisa.includes(c),min:s.from==='oppDeck'?0:1,max:1,card:a.card,okTx:'Pilih',pref:c=>1+maxDmg(c)}))[0]:bisa[0];
 if(s.from==='oppDeck')await shuffleDeck(E.sd);
 const ok=src?src.atk.filter(COPYT):[];if(!ok.length)return null;
 const k=ok.length>1?await ask(sd,'choice',{title:`Pilih serangan ${cname(src)} yang dipakai`,tx:ok.map(t=>`${t.n} ${t.dmg||''}`).join(' · '),opts:ok.map(t=>t.n),pref:()=>ok.reduce((b,t,i)=>(t.dmg||0)>(ok[b].dmg||0)?i:b,0)}):0;
 return ok[k]}
/* perkiraan damage untuk Bot (koin = nilai harapan) */
function genDmg(a,at,sd){let b=at.dmg;for(const s of at.g||[]){
 if(s.op==='copyAtk'){b=s.from==='millTop'?40:s.from==='oppDeck'?60:Math.max(0,...copyMons(sd,s).map(maxDmg));if(s.flip)b/=2;continue}
 if(s.op==='revealMul'){const D=G[sd].deck;b=s.per*Math.min(s.n,D.length)*D.filter(gp(sd,s.p)).length/Math.max(1,D.length);continue}
 if(s.op==='optPrizeUp'){if(G[sd].prizes.some(c=>!c.up))b+=s.add;continue}if(s.op==='snipeFlip'){b=s.per*gCount(s.of,sd,a,s)/2;continue}if(s.op==='winIf'){if(gCond(s.if,sd,a,s))b=9999;continue}
 if(s.op==='gustFirst'){if(G[opp(sd)].bench.length)b+=s.n;continue}
 if(s.op==='ifDid'&&s.then[0].op==='hitAct'){if(G[opp(sd)].bench.length)b=s.then[0].n;continue}
 if(s.op==='flipMul')b=s.per*s.n/2;else if(s.op==='flipAddPer')b+=s.per*s.n/2;else if(s.op==='flipUntilMul')b=s.per;else if(s.op==='flipUntilAdd')b+=s.per;else if(s.op==='flipAdd')b+=s.add/2;else if(s.op==='flip2Add')b+=s.add/4;
 else if(s.op==='flipFail')b/=2;else if(s.op==='addPer')b+=s.per*gCount(s.of,sd,a,s);else if(s.op==='mul')b=s.per*gCount(s.of,sd,a,s);else if(s.op==='addIf'&&gCond(s.if,sd,a,s))b+=s.add;else if(s.op==='snipe')b=s.per?s.per*a.en.length:s.n;else if(s.op==='setBase'){const d=G[opp(sd)].active;b=!s.ex||d&&rule(d.card)?s.n:0}else if(s.op==='addLastHit'&&a.hitT===G[opp(sd)].tn)b+=a.hitD||0;else if(s.op==='millCount')b=s.mode==='mul'?s.per*s.n/4:b+s.per*s.n/4;else if(s.op==='mulHeads')b=s.per;
 else if(s.op==='optDiscBoost'&&a.en.filter(e=>e.k==='energy'&&e.t===s.t).length>=s.k)b+=s.add;else if(s.op==='discEnAnyMul')b=s.per*inPlay(G[sd]).reduce((n,m)=>n+m.en.filter(e=>e.k==='energy').length,0);
 else if(s.op==='discBenchEnAdd')b+=s.per*Math.min(s.max,G[sd].bench.reduce((n,m)=>n+m.en.length,0));else if(s.op==='discHandMul')b=s.per*G[sd].hand.filter(c=>c.k==='supporter'&&cname(c).includes(s.nameHas)).length}
 return b}
/* ---------- Trainer umum ---------- */
/* kelas kartu dari generator {k,t,ex,mega,tera,norule,o,nameHas,sameOpp}; daftar = salah satu cocok */
const GK={any:()=>true,mon:isMon,basic:isBasic,evo:x=>isMon(x)&&x.stage>0,st1:x=>isMon(x)&&x.stage===1,st2:x=>isMon(x)&&x.stage===2,benergy:x=>x.k==='energy',energy:isEn,senergy:x=>x.k==='senergy',item:x=>x.k==='item',supporter:x=>x.k==='supporter',tool:x=>x.k==='tool',stadium:x=>x.k==='stadium',trainer:x=>isTrainer(x)};
const gp=(sd,ps)=>x=>(ps||[{k:'any'}]).some(p=>GK[p.k](x)&&(!p.t||(isMon(x)?x.type:x.t)===p.t)&&(!p.ex||/ ex$/.test(x.n||''))&&(!p.mega||!!x.mega)&&(!p.tera||!!x.tera)&&(!p.norule||!rule(x))&&ownerIs(x,p.o)&&(!p.nameHas||cname(x).includes(p.nameHas))&&(!p.name||x.n===p.name||cname(x)===p.name)&&(!p.sameOpp||inPlay(G[opp(sd)]).some(m=>m.card.n===x.n))&&(!p.tag||x.tag===p.tag)&&(!p.hpLE||x.hp<=p.hpLE)&&(!p.res||x.res===p.res)&&(!p.atkN||isMon(x)&&x.atk.some(a=>a.n===p.atkN)));
const gm=(sd,ps)=>m=>(ps||[{k:'any'}]).some(p=>gp(sd,[{...p,t:0}])(m.card)&&(!p.t||isT(m,p.t)));   // Pokémon di Arena: tipe ikut Ability 2 tipe
const ctrLock=()=>[...inPlay(G.p),...inPlay(G.o)].some(x=>pab(x,'pNoCtrMove')),fullOk=s=>m=>(!s.t||isT(m,s.t))&&(!s.evo||m.card.stage>0);
const evoHandOk=(sd,m)=>x=>m&&isMon(x)&&x.from===m.card.n&&!x.only&&!noAbMon(sd,x),treeOk=sd=>m=>isBasic(m.card)&&m.t!==G[sd].tn&&G[sd].deck.some(x=>isMon(x)&&x.stage===1&&x.from===m.card.n&&!x.only);
/* syarat Supporter yang efeknya dipakai serangan: tanpa batas 1 Supporter per giliran */
const supWhy=(sd,c)=>{const S=G[sd],o={sup:S.sup,noSup:S.noSup,endNow:S.endNow};Object.assign(S,{sup:0,noSup:-1,endNow:0});const w=whyTrainer(sd,c);Object.assign(S,o);return w};
/* Ability yang mencegah kerusakan (dan efek) dari penyerang tertentu */
const ndHit=(q,att)=>(!q.ex||rule(att.card))&&(!q.basic||att.card.stage===0)&&(!q.tera||!!att.card.tera)&&(!q.sen||att.en.some(e=>e.k==='senergy'));
/* evolusi dari Deck: s.who 'bench'|'self'|semua, s.n Pokémon (kosong = tiap Pokémon), s.names = nama kartu evolusinya */
async function evoMany(sd,c,s){const S=G[sd],done=[],ok=m=>x=>isMon(x)&&!x.only&&(s.names?s.names.includes(x.n):x.from===m.card.n);
 for(let i=0;i<(s.n||99);i++){const ms=(s.who==='bench'?S.bench:s.who==='self'?[G.abMon]:inPlay(S)).filter(m=>m&&!done.includes(m)&&(!s.p||gm(sd,s.p)(m))&&S.deck.some(ok(m)));if(!ms.length)break;
  const m=ms.length>1&&s.n?await ask(sd,'mon',{title:'Pilih Pokémon-mu yang berevolusi',mons:ms,ctx:'target',sd,pref:x=>(x===S.active?2:0)+x.card.hp/100}):ms[0];done.push(m);
  const r=await pickDeck(sd,c,{title:`Pilih kartu evolusi untuk ${cname(m.card)}`,pred:ok(m),max:1,pref:x=>x.hp});if(r.length){S.hand.push(r[0]);await evolveMon(sd,r[0],m,1)}}   // evolveMon mengambil kartunya dari tangan
 await shuffleDeck(sd)}
const gParts=s=>(s.lb||'').split(/, dan |, | dan /);   // label tiap kelas untuk "masing-masing 1 lembar"
const gPref=sd=>x=>isMon(x)?wantPoke(sd)(x)+1:x.k==='supporter'&&!G[sd].hand.some(h=>h.k==='supporter')?3:isEn(x)?1.5:1;
const anyTS=E=>inPlay(E).some(m=>m.tool||m.en.some(e=>e.k==='senergy'));
const heal2El=(sd,s)=>{const pm=s.p?gm(sd,s.p):()=>true;return m=>m.dmg>0&&pm(m)&&(!s.minEn||m.en.length>=s.minEn)&&(!s.maxLeft||hp(m)<=s.maxLeft)};
const gLabel=st=>{const s=st[0];return s.op==='switch'?'Tukar Pokémon Bertarung':s.op==='boostTurn'?`+${s.n} kerusakan giliran ini`:s.op==='find'?`Ambil ${s.n} ${s.lb}`:'Pakai efek ini'};
/* Pokémon (beserta semua kartunya) ke tangan/Deck; bila itu Pokémon Bertarung, Cadangan maju (tanpa Cadangan = kalah) */
async function selfTo(sd,m,to,monOnly){const S=G[sd];if(!m||!inPlay(S).includes(m)||to==='hand'&&noHand(sd))return;const cs=[...m.under,m.card,...(monOnly?[]:[...m.en,...toolsOf(m)])],wasAct=S.active===m;if(monOnly)S.discard.push(...m.en,...toolsOf(m));   // monOnly: hanya kartu Pokémon, sisanya ke Trash
 if(wasAct)S.active=null;S.bench=S.bench.filter(x=>x!==m);if(to==='hand')S.hand.push(...cs);else{S.deck.push(...cs);await shuffleDeck(sd)}fx('sync');log(`${cname(m.card)}${monOnly?'':' dan semua kartunya'} kembali ke ${to==='hand'?'tangan':'Deck'}`);
 if(wasAct){if(S.bench.length){const t=await ask(sd,'mon',{title:'Pilih Pokémon Cadangan yang maju',mons:S.bench,ctx:'promote',sd});swapActive(sd,t)}else endGame(opp(sd))}}
/* pasang Energi dari tangan/Trash/Deck ke Pokémon sendiri (to: self, bench, act; p: kelas Pokémon penerima).
   Energi: Energi Dasar tipe t, ts = masing-masing s.n lembar tiap tipe, distinct = beda tipe, pe = kelas kartu lain; cnt = jumlah dari gCount */
const attE=(sd,s)=>s.pe?gp(sd,s.pe):x=>x.k==='energy'&&(!s.t||x.t===s.t)&&(!s.ts||s.ts.includes(x.t)),attT=(sd,s,self)=>{const S=G[sd];return(s.to==='self'?[self]:s.to==='bench'?S.bench:s.to==='act'?[S.active]:inPlay(S)).filter(m=>m&&inPlay(S).includes(m)&&(!s.p||gm(sd,s.p)(m)))};
const attL=(s,t=s.t)=>s.lb||`Energi Dasar${t?' '+TYPES[t][0]:''}`,SRCD={hand:'tangan',discard:'Trash',deck:'Deck'};
async function attachAny(sd,s,self,card){const S=G[sd],src=s.src==='hand'?S.hand:s.src==='discard'?S.discard:S.deck,ok=attE(sd,s),tg=attT(sd,s,self),n=s.cnt?gCount(s.cnt,sd,self,s):s.n||99,es=[],got=[];G.lastAtt=null;   // G.lastAtt: penerima Energi (Hydrapple ex memulihkannya)
 if(tg.length&&n)for(const t of s.ts||[s.t]){const pool=src.filter(x=>ok(x)&&(!s.ts||x.t===t));if(!pool.length)continue;
  const r=await ask(sd,'cards',{title:`Pilih ${n<99?'s/d '+n:'sesukanya'} ${attL(s,t)}${s.distinct?' beda tipe':''} dari ${SRCD[s.src]} untuk dipasang`,cards:pool,all:s.src==='hand'?undefined:src,max:n,card,pref:()=>1,from:s.src==='hand'?undefined:s.src}),seen=new Set();
  for(const e of r)if(!s.distinct||!seen.has(e.t)){seen.add(e.t);rm(src,e);es.push(e)}}   // distinct: tipe yang sama kedua kali tetap di Deck
 if(es.length){const one=tg.length===1?tg[0]:s.one?await ask(sd,'mon',{title:`Pilih 1 Pokémon penerima ${es.length} Energi`,mons:tg,ctx:'target',sd,pref:m=>(m===S.active?5:0)+m.card.hp/100}):null;   // one: semua ke 1 Pokémon
  if(one){es.forEach(e=>{one.en.push(e);got.push([one,e]);fx('energy',one,e)});G.lastAtt=one;fx('sync')}else await ask(sd,'attachEnergies',{energies:es,targets:tg,card,apply:(e,t)=>{t.en.push(e);got.push([t,e]);G.lastAtt=t;fx('energy',t,e);fx('sync')}})}
 if(s.src==='deck')await shuffleDeck(sd);if(es.length)log(`${who(sd)} memasang ${es.length} Energi`);if(s.src==='hand')for(const[t,e]of got)await handAtt(sd,t,e)}
async function dropStadium(){const st=G.stadium;if(!st)return;G[st.owner].discard.push(st.card);G.stadium=null;log(`${cname(st.card)} dibuang ke Trash`);fx('sync');await enforceBoth(st.owner)}
function condWhy(sd,s){const S=G[sd],E=G[opp(sd)],ks=S.koLastC||[];
 if(s.c==='koLast'&&!(s.w==='tr'?ks.some(c=>ownerIs(c,'Tim Roket')):s.w==='mega'?ks.some(c=>c.mega):S.koFlag))return`Hanya jika Pokémon${s.w==='tr'?' Tim Roket':s.w==='mega'?' Mega ex':''}-mu KO di giliran lawan sebelumnya`;
 if(s.c==='onlyCard'&&S.hand.length!==1)return'Hanya jika kartu ini satu-satunya di tanganmu';
 if(s.c==='secondFirst'&&!(G.first!==sd&&S.tn===1))return'Hanya di giliran pertama Pemain Kedua';
 if(s.c==='oppPz'&&E.prizes.length>s.v)return`Hanya saat Kartu Point lawan tersisa ${s.v} atau kurang`;
 if(s.c==='behind'&&!(S.prizes.length>E.prizes.length))return'Hanya saat sisa Kartu Point-mu lebih banyak dari lawan';
 if(s.c==='tera'&&!inPlay(S).some(m=>m.card.tera))return'Butuh Pokémon Terastal di Arena';
 if(s.c==='notFirst'&&S.tn<2)return'Tidak bisa di giliran pertamamu';
 return''}
function genWhy(sd,c){const S=G[sd],E=G[opp(sd)],me=c.m,hand=S.hand.filter(x=>x!==c);for(const s of c.g){   // c.m: Pokémon pemilik Ability
 if(s.op==='need'&&!gCond(s.if,sd,me||S.active,s))return s.why;
 if(s.op==='costTwin'&&!hand.some(x=>x.n===c.n))return'Butuh 2 lembar kartu ini di tangan';
 if(s.op==='costEnSelf'&&me.en.filter(e=>e.k==='energy'&&e.t===s.t).length<s.n)return`Butuh Energi Dasar ${TYPES[s.t][0]} di Pokémon ini`;
 if(s.op==='swapDisc'){if(!S.discard.some(gp(sd,s.p)))return`Tidak ada ${s.lb} di Trash`;if(!inPlay(S).some(gm(sd,s.p)))return`Tidak ada ${s.lb} di Arena`}
 if(s.op==='healFullDisc'&&!(s.tgt==='active'?[S.active]:inPlay(S)).some(m=>m&&m.dmg>0&&fullOk(s)(m)))return'Tidak ada Pokémon yang bisa dipulihkan';
 if(s.op==='healActCure'&&!(S.active&&(S.active.dmg>0||conds(S.active).length)))return'Pokémon Bertarung tidak perlu dipulihkan';
 if(s.op==='moveEn1'){const dst=s.to==='self'?me:S.active;if(!(s.from==='bench'?S.bench:inPlay(S)).some(m=>m!==dst&&m.en.some(e=>!s.t||enT(e,s.t,m))))return'Tidak ada Energi yang bisa dipindah'}
 if(s.op==='moveCtr1'){if(ctrLock())return'Token Kerusakan tidak bisa dipindah (Ability Patrat)';if(inPlay(S).length<2||!inPlay(S).some(m=>m.dmg>0&&ownerIs(m.card,s.o)))return'Tidak ada Token Kerusakan yang bisa dipindah'}
 if(s.op==='swapDeck'&&!S.deck.some(gp(sd,s.p)))return`Tidak ada ${s.lb} di Deck`;
 if(s.op==='evoHandSelf'&&!hand.some(evoHandOk(sd,me)))return'Tidak ada kartu evolusinya di tangan';
 if(s.op==='grandTree'){if(S.tn<2)return'Tidak bisa di giliran pertamamu';if(!inPlay(S).some(treeOk(sd)))return'Tidak ada Pokémon Basic yang bisa berevolusi'}
 if(s.op==='oppHandBench'){if(!E.hand.length)return'Lawan tidak punya Kartu Pegangan';if(E.bench.length>=bmax(opp(sd)))return'Cadangan lawan penuh'}
 if(s.op==='handDeckSwap'&&!(S.hand.length&&S.deck.length))return S.deck.length?'Tidak ada Kartu Pegangan':'Deck kosong';
 if(['deduce','millBottom','peekDisc'].includes(s.op)&&!S.deck.length)return'Deck kosong';
 if(s.op==='guessHp'&&!hand.some(isMon))return'Tidak ada Pokémon di tangan';
 if(s.op==='prizeHandSwap'&&!(E.hand.length&&E.prizes.some(x=>!x.up)))return'Lawan tidak punya Kartu Pegangan atau Kartu Point tertutup';
 if(s.op==='drawUntil'&&s.of&&hand.length-1>=gCount(s.of,sd,me,s))return'Kartu Pegangan sudah cukup';
 if(s.op==='drawPer'&&s.per==='cnt'&&!gCount(s.of,sd,me,s))return'Tidak ada kartu yang bisa diambil';
 if(s.op==='cond'){const w=condWhy(sd,s);if(w)return w}
 if(s.op==='costDiscard'&&hand.filter(x=>!s.p||gp(sd,s.p)(x)).length<s.n)return s.p?`Butuh ${s.lb} di tangan untuk dibuang`:`Butuh ${s.n} kartu lain di tangan untuk dibuang`;
 if(s.op==='switch'&&!S.bench.length)return'Cadangan kosong';
 if(s.op==='switch'&&s.o&&!(S.active&&ownerIs(S.active.card,s.o)&&S.bench.some(m=>ownerIs(m.card,s.o))))return`Butuh Pokémon ${s.o} di Arena Bertarung dan Cadangan`;
 if(s.op==='switch'&&s.t&&!(S.active&&S.active.card.type===s.t&&S.bench.some(m=>m.card.type===s.t)))return`Butuh Pokémon ${TYPES[s.t][0]} di Arena Bertarung dan Cadangan`;
 if(s.op==='handTop'&&hand.length<s.n)return`Butuh ${s.n} kartu di tangan`;
 if((s.op==='gust'||s.op==='oppSwitch'&&!s.may)&&!E.bench.length)return'Lawan tidak punya Pokémon Cadangan';
 if(s.op==='gust'&&!gustT(sd,me?me.card:c,s).length)return s.p||s.hpLE?'Tidak ada Pokémon yang cocok di Cadangan lawan':'Pokémon lawan terlindung dari efek ini';
 if(['draw','search','shuffleDraw','discardDraw','find','look','akamatsu','gravel','evoDeck'].includes(s.op)&&!S.deck.length)return'Deck kosong';
 if((s.op==='callBasic'||s.op==='find'&&s.to==='bench')&&S.bench.length>=bmax(sd))return'Cadangan penuh';
 if(s.op==='healOne'&&!inPlay(S).some(m=>m.dmg>0))return'Tidak ada Pokémon-mu yang terkena kerusakan';
 if(s.op==='healActive'&&!(S.active&&S.active.dmg>0))return'Pokémon Bertarung tidak terkena kerusakan';
 if(s.op==='heal2'){const el=heal2El(sd,s);if(!(s.tgt==='active'?S.active&&el(S.active):(s.both?[...inPlay(S),...inPlay(E)]:inPlay(S)).some(el)))return'Tidak ada Pokémon yang bisa dipulihkan'}
 if(s.op==='recover'&&!S.discard.some(SRCP[s.what]))return`Tidak ada ${SRCN[s.what]} di Trash`;
 if(s.op==='recov'&&!S.discard.some(x=>gp(sd,s.p)(x)&&noRecov(x)))return`Tidak ada ${s.lb} di Trash`;
 if(s.op==='recoverDeck'&&!S.discard.some(x=>x.k==='energy'))return'Tidak ada Energi Dasar di Trash';
 if(s.op==='attach'){if(!(s.where==='bench'?S.bench:inPlay(S)).some(gm(sd,s.pt)))return`Tidak ada ${s.lt}${s.where==='bench'?' di Cadangan':''}`;if(s.src==='discard'&&!S.discard.some(gp(sd,s.pe)))return`Tidak ada ${s.lb} di Trash`}
 if(s.op==='attachAny'&&s.src!=='deck'){if(!(s.src==='hand'?hand:S.discard).some(attE(sd,s)))return`Tidak ada ${attL(s)} di ${SRCD[s.src]}`;if(s.to==='bench'&&!S.bench.length)return'Cadangan kosong'}
 if(s.op==='attachAny'&&s.p&&!attT(sd,s,me).length)return'Tidak ada Pokémon yang bisa menerima Energi ini';
 if(s.op==='moveEnOwn'&&!(inPlay(S).length>1&&inPlay(S).some(m=>m.en.some(e=>e.k==='energy'&&(!s.t||e.t===s.t)))))return'Tidak ada Energi Dasar yang bisa dipindah';
 if(s.op==='devolve'&&!inPlay(S).some(m=>m.under.some(isMon)&&m.card.type===s.t))return`Tidak ada Pokémon ${TYPES[s.t][0]} yang telah berevolusi`;
 if(s.op==='healCure'&&!inPlay(S).some(m=>m.dmg>0||conds(m).length))return'Tidak ada Pokémon-mu yang perlu dipulihkan';
 if(s.op==='discTools'&&![...inPlay(S),...inPlay(E)].some(m=>m.tool))return'Tidak ada Pokémon Tool di Arena';
 if(s.op==='discEnOppAny'&&!inPlay(E).some(m=>m.en.some(e=>!s.special||e.k==='senergy')))return s.special?'Pokémon lawan tidak punya Energi Spesial':'Pokémon lawan tidak punya Energi';
 if(s.op==='discToolSen'&&!anyTS(E))return'Pokémon lawan tidak punya Pokémon Tool atau Energi Spesial';
 if((s.op==='megaton'||s.op==='burnOne')&&!(G.stadium||anyTS(E)))return'Tidak ada yang bisa dibuang';
 if(s.op==='benchEnToAct'&&!S.bench.some(m=>m.en.length))return'Pokémon Cadangan tidak punya Energi';
 if(s.op==='oppEnToHand'&&!inPlay(E).some(m=>m.en.length))return'Pokémon lawan tidak punya Energi';
 if(s.op==='handBottom'&&hand.length<s.n)return`Butuh ${s.n} kartu lain di tangan`;
 if(s.op==='gravel'&&!hand.some(isMon))return'Tidak ada Pokémon di tangan';
 if(s.op==='discForDraw'&&!hand.some(gp(sd,s.p)))return`Tidak ada ${s.lb} di tangan`;
 if(s.op==='prizeSwap'&&!S.prizes.length)return'Tidak ada Kartu Point';
 if(s.op==='scoop'){if(!S.bench.length)return'Butuh Pokémon Cadangan';if(noHand(sd))return'Ability lawan: Pokémon-mu tidak bisa kembali ke tangan'}
 if(s.op==='either'&&genWhy(sd,{g:s.a})&&genWhy(sd,{g:s.b}))return genWhy(sd,{g:s.a})}
 return''}
const NOFX=new Set(['cond','firstOk','noRec','selfDeckIf','need']);   // syarat (genWhy/whyTrainer) & efek yang dibaca actTrainer
async function genTrainer(sd,c,list){const S=G[sd],E=G[opp(sd)],o=opp(sd);let last=null,prev=null,done=0;   // last: Pokémon yang baru dipulihkan, prev: Pokémon Bertarung sebelum ditukar, done: efek yang sudah jalan (batal hanya sebelum ada efek)
 for(const s of list||c.g){await fx('enWait');switch(s.op){
  case'flipIf':{const rs=await flips(sd,s.k||1,cname(c),c.tx),st=rs.every(Boolean)?s.then:s.else;if(st){const r=await genTrainer(sd,c,st);if(r==='cancel')return}break}
  case'bothShuffleDraw':for(const x of[sd,o]){const T=G[x];T.deck.push(...T.hand.splice(0));fx('sync');await shuffleDeck(x)}for(const x of[sd,o]){const n=await drawShow(x,s.n);log(`${who(x)} mengambil ${n} kartu`)}break;
  case'discEnOppAny':{const okE=e=>!s.special||e.k==='senergy',ms=inPlay(E).filter(m=>m.en.some(okE)&&!effBlocked(m));if(!ms.length)break;const t=await ask(sd,'mon',{title:`Pilih Pokémon lawan yang ${s.special?'Energi Spesial':'Energi'}-nya dibuang`,mons:ms,ctx:'target',sd:o,pref:m=>m.en.length+(m===E.active?2:0)});
   const es=await chooseEn(sd,{en:t.en.filter(okE)},1,`Pilih 1 Energi ${cname(t.card)} untuk dibuang`,c);es.forEach(e=>{t.en.splice(t.en.indexOf(e),1);E.discard.push(e)});fx('sync');log(`${who(sd)} membuang Energi dari ${cname(t.card)}`);break}
  case'moveEnOwn':{const okE=e=>e.k==='energy'&&(!s.t||e.t===s.t),src=await ask(sd,'mon',{title:`Pilih Pokémon-mu yang Energi Dasar${s.t?' '+TYPES[s.t][0]:''}-nya dipindah`,mons:inPlay(S).filter(m=>m.en.some(okE)),ctx:'target',sd,cancel:!done,pref:m=>m===S.active?-1:m.en.length});if(!src)return'cancel';
   const es=await chooseEn(sd,{en:src.en.filter(okE)},1,'Pilih 1 Energi Dasar',c),dst=await ask(sd,'mon',{title:'Pilih Pokémon penerima Energi',mons:inPlay(S).filter(m=>m!==src),ctx:'target',sd,pref:m=>m===S.active?3:1});
   es.forEach(e=>{src.en.splice(src.en.indexOf(e),1);dst.en.push(e);fx('energy',dst,e)});fx('sync');log(`${who(sd)} memindahkan Energi ke ${cname(dst.card)}`);break}
  case'recoverDeck':{const pool=S.discard.filter(x=>x.k==='energy'),r=await ask(sd,'cards',{title:`Kocok s/d ${s.n} Energi Dasar dari Trash ke Deck`,cards:pool,all:S.discard,max:s.n,card:c,pref:()=>1,from:'discard'});r.forEach(x=>{S.discard.splice(S.discard.indexOf(x),1);S.deck.push(x)});if(r.length){log(`${who(sd)} memperlihatkan ${r.map(cname).join(', ')}`);await fx('reveal',sd,r,c)}await shuffleDeck(sd);log(`${who(sd)} mengocok ${r.length} Energi ke Deck`);break}
  case'healCure':{const t=await ask(sd,'mon',{title:`Pilih Pokémon-mu yang dipulihkan ${s.n} HP dan Kondisi Khususnya`,mons:inPlay(S).filter(m=>m.dmg>0||conds(m).length),ctx:'target',sd,cancel:!done,pref:m=>Math.min(s.n,m.dmg)+conds(m).length*20});if(!t)return'cancel';heal(sd,t,s.n);for(const k of conds(t))cureOne(t,k);break}
  case'costDiscard':{const d=await ask(sd,'cards',{title:`Buang ${s.n} ${s.p?s.lb:'kartu lain'} dari tangan`,cards:S.hand.filter(x=>x!==c&&(!s.p||gp(sd,s.p)(x))),min:s.n,max:s.n,card:c,cost:true,pref:x=>isEn(x)?3:isMon(x)?(x.stage>0?1:2):2});if(!d||d.length<s.n)return'cancel';d.forEach(x=>{S.hand.splice(S.hand.indexOf(x),1);S.discard.push(x)});log(`${who(sd)} membuang ${d.map(cname).join(', ')}`);fx('sync');await fx('settle');break}
  case'draw':{const n=await drawShow(sd,s.n);log(`${who(sd)} mengambil ${n} kartu`);break}
  case'shuffleDraw':{S.deck.push(...S.hand.splice(0));fx('sync');await shuffleDeck(sd);const n=await drawShow(sd,s.n);log(`${who(sd)} mengocok tangan ke Deck dan mengambil ${n} kartu`);break}
  case'discardDraw':{S.discard.push(...S.hand.splice(0));fx('sync');await fx('settle');const n=await drawShow(sd,s.n);log(`${who(sd)} membuang tangan dan mengambil ${n} kartu`);break}
  case'switch':{const m=await ask(sd,'mon',{title:'Majukan 1 Pokémon Cadangan-mu',mons:S.bench.filter(x=>ownerIs(x.card,s.o)&&(!s.t||x.card.type===s.t)),ctx:'promote',sd,cancel:!done,pref:x=>x.card.atk.some(t=>afford(x,t.cost))?100+hp(x):hp(x)});if(!m)return'cancel';prev=S.active;swapActive(sd,m);log(`${who(sd)} menukar Pokémon Bertarung dengan ${cname(m.card)}`);break}
  case'gust':{const t=await ask(sd,'mon',{title:'Tarik 1 Pokémon Cadangan lawan',mons:gustT(sd,G.atk?{}:c,s),ctx:'gust',sd:o,cancel:!done,pref:x=>(100-hp(x)/10)+(x.card.prize||1)*20});if(!t)return'cancel';swapActive(o,t);log(`${cname(t.card)} ditarik ke Arena Bertarung lawan`);break}
  case'search':await genSearch(sd,c,s);break;
  case'callBasic':{const r=await pickDeck(sd,c,{title:`Pilih s/d ${s.n} Pokémon Basic untuk Cadangan`,pred:isBasic,max:Math.min(s.n,bmax(sd)-S.bench.length),pref:x=>x.hp});r.forEach(x=>toBench(sd,x));log(`${who(sd)} menaruh ${r.length} Pokémon ke Cadangan`);await shuffleDeck(sd);break}
  case'healOne':{const t=await ask(sd,'mon',{title:`Pilih Pokémon-mu yang dipulihkan ${s.n} HP`,mons:inPlay(S).filter(m=>m.dmg>0),ctx:'target',sd,cancel:!done,pref:m=>Math.min(s.n,m.dmg)+(m===S.active?15:0)});if(!t)return'cancel';heal(sd,t,s.n);last=t;break}
  case'healActive':heal(sd,S.active,s.n);last=S.active;break;
  case'recover':{const pool=S.discard.filter(x=>SRCP[s.what](x)&&noRecov(x)),r=await ask(sd,'cards',{title:`Ambil s/d ${s.n} ${SRCN[s.what]} dari Trash`,cards:pool,all:S.discard,max:s.n,card:c,pref:()=>1,from:'discard'});r.forEach(x=>S.discard.splice(S.discard.indexOf(x),1));await toHand(sd,c,r);break}
  /* --- blok umum Item/Supporter H/I/J --- */
  case'find':{const pr=gPref(sd);
   if(s.each){const got=[],parts=gParts(s);for(let i=0;i<s.p.length;i++)got.push(...await pickDeck(sd,c,{title:`Pilih ${s.n} ${parts[i]||'kartu'} untuk tangan`,pred:gp(sd,[s.p[i]]),max:s.n,pref:pr}));
    await toHand(sd,c,got);log(`${who(sd)} mengambil ${got.length} kartu dari Deck`);await shuffleDeck(sd);break}
   const f=gp(sd,s.p),bench=s.to==='bench',max=Math.min(s.n||99,bench?bmax(sd)-S.bench.length:99),canB=x=>!x.only&&(s.anySt?isMon(x):isBasic(x)||!!x.fossil),dest=bench?'untuk Cadangan':s.to==='discard'?'untuk dibuang ke Trash':s.to==='top'?'untuk ditaruh di atas Deck (pilihan pertama paling atas)':'untuk tangan';let r;
   if(s.exact){r=S.deck.length?await ask(sd,'cards',{title:`Pilih ${s.n} kartu ${dest}`,cards:[...S.deck],min:Math.min(s.n,S.deck.length),max:s.n,card:c,pref:pr,from:'deck',order:s.to==='top'}):[];r.forEach(x=>S.deck.splice(S.deck.indexOf(x),1))}
   else r=await pickDeck(sd,c,{title:`Pilih ${s.n?'s/d '+s.n:'sesukanya'} ${s.lb} ${dest}`,pred:bench?x=>f(x)&&canB(x):f,max,pref:s.to==='discard'?()=>0:pr});   // fosil boleh ke Cadangan
   if(s.distinct){const seen=new Set();r=r.filter(x=>{if(seen.has(x.t)){S.deck.push(x);return false}seen.add(x.t);return true})}   // satu per tipe
   if(s.to==='hand')await toHand(sd,c,r,apaSaja(s));else if(bench)G.lastBench=r.map(x=>toBench(sd,x));else if(s.to==='discard'){S.discard.push(...r);fx('sync')}
   await shuffleDeck(sd);if(s.to==='top'){S.deck.push(...[...r].reverse());fx('sync')}
   log(bench?`${who(sd)} menaruh ${r.length} Pokémon ke Cadangan`:`${who(sd)} ${s.to==='discard'?'membuang':'mengambil'} ${r.length} kartu dari Deck`);break}
  case'look':{const k=Math.min(s.n,S.deck.length);if(!k)break;const cs=s.from==='bottom'?S.deck.slice(0,k):S.deck.slice(-k).reverse(),f=gp(sd,s.p),pr=gPref(sd),where=s.from==='bottom'?'terbawah':'teratas';let got=[];
   if(s.each){const parts=gParts(s);for(let i=0;i<s.p.length;i++){const fi=gp(sd,[s.p[i]]);got.push(...await ask(sd,'cards',{title:`${k} kartu ${where} Deck: ambil 1 ${parts[i]||'kartu'}`,cards:cs,pick:x=>fi(x)&&!got.includes(x),max:1,card:c,pref:pr,from:'deck'}))}}
   else{const ok=s.to==='bench'?x=>f(x)&&isBasic(x):f,max=Math.min(s.pick||k,s.to==='bench'?bmax(sd)-S.bench.length:k);if(max>0)got=await ask(sd,'cards',{title:`${k} kartu ${where} Deck: ambil ${s.exact?max:s.pick?'s/d '+s.pick:'sesukanya'} ${s.lb}`,cards:cs,pick:ok,min:s.exact?max:0,max,card:c,pref:pr,from:'deck'})}
   cs.forEach(x=>S.deck.splice(S.deck.indexOf(x),1));const rest=cs.filter(x=>!got.includes(x));
   if(s.to==='hand')await toHand(sd,c,got,apaSaja(s));else if(s.to==='bench')got.forEach(x=>toBench(sd,x));else if(got.length)await ask(sd,'attachEnergies',{energies:got,targets:inPlay(S),card:c,apply:(e,t)=>{t.en.push(e);fx('energy',t,e);fx('sync')}});
   if(s.rest==='discard'){S.discard.push(...rest);fx('sync')}else if(s.rest==='bottom'){S.deck.unshift(...shuf(rest));fx('sync')}else{S.deck.push(...rest);await shuffleDeck(sd)}
   log(`${who(sd)} melihat ${k} kartu dan mengambil ${got.length}`);break}
  case'recov':{let got=[];const toDeck=s.to==='deck',dest=toDeck?'untuk dikocok ke Deck':'untuk tangan',pr=x=>isMon(x)?x.hp/100+1:1;
   if(s.each){const parts=gParts(s);for(let i=0;i<s.p.length;i++){const f=gp(sd,[s.p[i]]),pool=S.discard.filter(x=>f(x)&&noRecov(x)&&!got.includes(x));if(pool.length)got.push(...await ask(sd,'cards',{title:`Pilih s/d ${s.n} ${parts[i]||'kartu'} dari Trash ${dest}`,cards:pool,all:S.discard,max:s.n,card:c,pref:pr,from:'discard'}))}}
   else{const f=gp(sd,s.p),pool=S.discard.filter(x=>f(x)&&noRecov(x));if(pool.length)got=await ask(sd,'cards',{title:`Pilih s/d ${s.n} ${s.lb} dari Trash ${dest}`,cards:pool,all:S.discard,max:s.n,card:c,pref:pr,from:'discard'})}
   got.forEach(x=>S.discard.splice(S.discard.indexOf(x),1));
   if(toDeck){S.deck.push(...got);if(got.length){log(`${who(sd)} memperlihatkan ${got.map(cname).join(', ')}`);await fx('reveal',sd,got,c)}await shuffleDeck(sd)}else await toHand(sd,c,got);break}
  case'attach':{const pe=gp(sd,s.pe),src=s.src==='deck'?S.deck:S.discard,tg=(s.where==='bench'?S.bench:inPlay(S)).filter(gm(sd,s.pt));let es=[];
   if(tg.length&&src.some(pe)){const n=s.mode==='each'?Math.min(s.n,tg.length):s.n;es=await ask(sd,'cards',{title:`Pilih s/d ${n} ${s.lb} dari ${s.src==='deck'?'Deck':'Trash'} untuk dipasang`,cards:src.filter(pe),all:src,max:n,card:c,pref:()=>1,from:s.src==='deck'?'deck':'discard'});es.forEach(e=>src.splice(src.indexOf(e),1))}
   if(es.length&&s.mode==='one'){const t=tg.length>1?await ask(sd,'mon',{title:`Pilih ${s.lt} penerima ${es.length} Energi`,mons:tg,ctx:'target',sd,pref:m=>(m===S.active?5:0)+m.card.hp/100}):tg[0];es.forEach(e=>{t.en.push(e);fx('energy',t,e)});fx('sync')}
   else if(es.length){const left=[...tg];await ask(sd,'attachEnergies',{energies:es,targets:left,card:c,apply:(e,t)=>{t.en.push(e);fx('energy',t,e);left.splice(left.indexOf(t),1);fx('sync')}});const t=S.active;if(s.poisonAct&&t&&es.some(e=>t.en.includes(e))&&!condBlocked(t)){t.poison=1;log(`${cname(t.card)} menjadi Racun`);fx('sync')}}   // 1 Energi per Pokémon; Racun sesudah semua Energinya terpasang
   if(s.src==='deck')await shuffleDeck(sd);log(`${who(sd)} memasang ${es.length} Energi dari ${s.src==='deck'?'Deck':'Trash'}`);break}
  case'akamatsu':{const r=await pickDeck(sd,c,{title:'Pilih s/d 2 Energi Dasar berbeda tipe',pred:x=>x.k==='energy',max:2,pref:()=>1});if(r.length===2&&r[0].t===r[1].t)S.deck.push(r.pop());
   if(r.length){log(`${who(sd)} memperlihatkan ${r.map(cname).join(', ')}`);await fx('reveal',sd,r,c);const h=r.length>1?(await ask(sd,'cards',{title:'Pilih 1 Energi untuk tangan, sisanya dipasang',cards:r,min:1,max:1,card:c,pref:()=>1}))[0]||r[0]:r[0],rest=r.filter(x=>x!==h);S.hand.push(h);
    if(rest.length)await ask(sd,'attachEnergies',{energies:rest,targets:inPlay(S),card:c,apply:(e,t)=>{t.en.push(e);fx('energy',t,e);fx('sync')}})}fx('sync');await shuffleDeck(sd);break}
  case'gravel':{const pool=S.hand.filter(isMon);if(!pool.length)break;const r=await ask(sd,'cards',{title:`Kembalikan s/d ${s.n} Pokémon dari tangan ke Deck`,cards:pool,max:s.n,card:c,pref:x=>wantPoke(sd)(x)<1?1:0});if(!r.length)break;
   r.forEach(x=>S.hand.splice(S.hand.indexOf(x),1));S.deck.push(...r);log(`${who(sd)} memperlihatkan ${r.map(cname).join(', ')} lalu mengembalikannya ke Deck`);await fx('reveal',sd,r,c);
   const g=await pickDeck(sd,c,{title:`Pilih s/d ${r.length} Pokémon untuk tangan`,pred:isMon,max:r.length,pref:wantPoke(sd)});await toHand(sd,c,g);await shuffleDeck(sd);break}
  case'evoDeck':{const ok=m=>x=>isMon(x)&&x.from===m.card.n&&!x.ab&&!x.only,ms=inPlay(S).filter(m=>S.deck.some(ok(m)));if(!ms.length){await shuffleDeck(sd);break}
   const m=ms.length>1?await ask(sd,'mon',{title:'Pilih Pokémon-mu yang berevolusi',mons:ms,ctx:'target',sd,pref:x=>(x===S.active?2:0)+x.card.hp/100}):ms[0],r=await pickDeck(sd,c,{title:`Pilih kartu evolusi untuk ${cname(m.card)}`,pred:ok(m),max:1,pref:x=>x.hp});
   if(r.length){S.hand.push(r[0]);await evolveMon(sd,r[0],m,1)}await shuffleDeck(sd);break}   // evolveMon mengambil kartunya dari tangan
  case'heal2':{const el=heal2El(sd,s),amt=m=>s.full?m.dmg:s.alt&&ownerIs(m.card,s.alt.o)?s.alt.n:s.n;
   if(s.tgt==='all'){for(const x of s.both?[sd,o]:[sd])for(const m of inPlay(G[x]))if(el(m))heal(x,m,amt(m));break}
   const t=s.tgt==='active'?(S.active&&el(S.active)?S.active:null):await ask(sd,'mon',{title:`Pilih Pokémon-mu yang dipulihkan ${s.full?'sepenuhnya':s.n+' HP'}`,mons:inPlay(S).filter(el),ctx:'target',sd,cancel:!done,pref:m=>Math.min(amt(m),m.dmg)+(m===S.active?15:0)});
   if(!t){if(s.tgt!=='active')return'cancel';break}heal(sd,t,amt(t));last=t;break}
  case'lastEnDisc':if(last&&last.en.length){const es=await chooseEn(sd,last,1,`Pilih 1 Energi ${cname(last.card)} untuk dibuang`,c);es.forEach(e=>{last.en.splice(last.en.indexOf(e),1);S.discard.push(e)});fx('sync')}break;
  case'lastEnHand':if(last&&last.en.length&&!noHand(sd)){const es=last.en.splice(0);S.hand.push(...es);fx('sync');log(`${es.length} Energi ${cname(last.card)} kembali ke tangan`)}break;
  case'healPrev':if(prev&&inPlay(S).includes(prev)&&(!s.ex||rule(prev.card)))heal(sd,prev,s.n);break;
  case'prevEnToAct':if(prev&&prev.en.length&&S.active&&S.active!==prev){const es=await ask(sd,'cards',{title:`Pindahkan Energi sesukanya dari ${cname(prev.card)} ke ${cname(S.active.card)}`,cards:[...prev.en],max:prev.en.length,card:c,pref:()=>1});
   es.forEach(e=>{prev.en.splice(prev.en.indexOf(e),1);S.active.en.push(e);fx('energy',S.active,e)});fx('sync');if(es.length)log(`${who(sd)} memindahkan ${es.length} Energi ke ${cname(S.active.card)}`)}break;
  case'drawIf':{const ok=s.if==='oppPz'?E.prizes.length<=s.v:S.hand.length>=s.v,k=s.alt?(ok?s.alt:s.n):ok?s.n:0;if(k){const n=await drawShow(sd,k);log(`${who(sd)} mengambil ${n} kartu`)}break}
  case'drawUntil':{if(s.allO&&!inPlay(S).every(m=>ownerIs(m.card,s.allO)))break;const k=(s.of?gCount(s.of,sd,G.abMon,s):s.n)-S.hand.length;if(k>0){const n=await drawShow(sd,k);log(`${who(sd)} mengambil ${n} kartu`)}break}
  case'drawPer':{const k=s.per==='cnt'?gCount(s.of,sd,G.abMon,s):s.per==='oppBench'?E.bench.length:s.per==='oppMega'?inPlay(E).filter(m=>m.card.mega).length:E.hand.filter(isMon).length;if(k){const n=await drawShow(sd,k);log(`${who(sd)} mengambil ${n} kartu`)}break}
  case'shuffleHand':S.deck.push(...S.hand.splice(0));fx('sync');await shuffleDeck(sd);break;
  case'flipDraw':{const h=await flip(sd,cname(c),c.tx),n=await drawShow(sd,h?s.h:s.t);log(`${who(sd)} mengambil ${n} kartu`);break}
  case'lucian':{for(const x of[sd,o]){const T=G[x];T.deck.unshift(...shuf(T.hand.splice(0)))}fx('sync');for(const x of[sd,o]){const h=await flip(x,cname(c),c.tx),n=await drawShow(x,h?s.h:s.t);log(`${who(x)} mengambil ${n} kartu`)}break}
  case'redraw':{for(const x of[sd,o]){const T=G[x];T.deck.push(...T.hand.splice(0));fx('sync');await shuffleDeck(x)}let me=s.me,op=s.opp;if(s.tails&&!await flip(sd,cname(c),c.tx)){me=s.tails[0];op=s.tails[1]}
   const a=await drawShow(sd,me),b=await drawShow(o,op);log(`${who(sd)} mengambil ${a} kartu, ${who(o)} mengambil ${b} kartu`);break}
  case'discHand':if(S.hand.length){S.discard.push(...S.hand.splice(0));fx('sync');log(`${who(sd)} membuang semua Kartu Pegangan`);await fx('settle')}break;
  case'discAny':if(S.hand.length){const r=await ask(sd,'cards',{title:'Buang kartu tangan sesukanya sebelum mengambil kartu (boleh tidak ada)',cards:[...S.hand],max:S.hand.length,card:c,okTx:'Buang',pref:()=>0});r.forEach(x=>{S.hand.splice(S.hand.indexOf(x),1);S.discard.push(x)});fx('sync');if(r.length)log(`${who(sd)} membuang ${r.length} kartu`)}break;
  case'discForDraw':{const pool=S.hand.filter(gp(sd,s.p));if(!pool.length)break;const r=await ask(sd,'cards',{title:`Buang s/d ${s.n} ${s.lb} dari tangan, ambil ${s.per} kartu untuk tiap kartu`,cards:pool,max:s.n,card:c,okTx:'Buang',pref:x=>wantPoke(sd)(x)<1?1:0});
   r.forEach(x=>{S.hand.splice(S.hand.indexOf(x),1);S.discard.push(x)});fx('sync');if(r.length){await fx('settle');const n=await drawShow(sd,s.per*r.length);log(`${who(sd)} membuang ${r.length} kartu dan mengambil ${n} kartu`)}break}
  case'handBottom':{const r=await ask(sd,'cards',{title:`Pilih ${s.n} kartu tangan untuk ditaruh di bawah Deck`,cards:[...S.hand],min:s.n,max:s.n,card:c,cost:!done,okTx:'Taruh di bawah Deck',pref:x=>isEn(x)?2:1});if(!r||r.length<s.n)return'cancel';
   r.forEach(x=>S.hand.splice(S.hand.indexOf(x),1));S.deck.unshift(...r);fx('sync');log(`${who(sd)} menaruh ${s.n} kartu di bawah Deck`);break}
  case'handTop':{const k=Math.min(s.n,S.hand.length);if(!k)break;const r=await ask(sd,'cards',{title:`Pilih ${k} kartu tangan untuk ditaruh di atas Deck`,cards:[...S.hand],min:k,max:k,card:c,cost:!done,okTx:'Taruh di atas Deck',pref:x=>isEn(x)?1:0});if(!r||r.length<k)return'cancel';
   r.forEach(x=>S.hand.splice(S.hand.indexOf(x),1));S.deck.push(...r);fx('sync');log(`${who(sd)} menaruh ${k} kartu tangan di atas Deck`);break}
  case'endHand':S.endHand={tn:S.tn,n:s.n};break;   // dicek di akhir giliran (loop di engine)
  case'endTurn':S.endNow=1;break;   // actTrainer mengakhiri giliran
  case'millSelf':{const k=Math.min(s.n,S.deck.length);millDeck(sd,k);fx('sync');log(`${who(sd)} membuang ${k} kartu teratas Deck`);break}
  case'prizeSwap':{const k=S.prizes.length;S.deck.unshift(...shuf(S.prizes.splice(0)));for(let i=0;i<k&&S.deck.length;i++)S.prizes.push(S.deck.pop());fx('sync');log(`${who(sd)} mengganti ${k} Kartu Point dengan kartu teratas Deck`);break}
  case'either':{const ia=!genWhy(sd,{g:s.a}),ib=!genWhy(sd,{g:s.b});if(!ia&&!ib)break;const k=ia&&ib?await ask(sd,'choice',{title:cname(c),tx:c.tx,opts:[gLabel(s.a),gLabel(s.b)],pref:()=>genUseful(sd,{g:s.a})?0:1}):ia?0:1;
   const r=await genTrainer(sd,c,k?s.b:s.a);if(r==='cancel')return'cancel';break}
  case'boostTurn':(S.boost=S.boost||[]).push({tn:S.tn,n:s.n,ex:s.ex,t:s.t,norule:s.norule});log(`${who(sd)}: serangan giliran ini +${s.n} kerusakan`);break;   // dibaca hitMon
  case'guardNext':(S.guard=S.guard||[]).push({tn:E.tn+1,n:s.n,t:s.t});log(`${who(sd)}: kerusakan dari serangan lawan berikutnya -${s.n}`);break;
  case'shieldOne':{const t=inPlay(S).length>1?await ask(sd,'mon',{title:'Pilih Pokémon-mu yang terlindung dari serangan Pokémon ex',mons:inPlay(S),ctx:'target',sd,pref:m=>(m===S.active?5:0)+mval(m)}):S.active;if(t){mx(t).shield={tn:E.tn+1,all:1,exOnly:s.exOnly};log(`${cname(t.card)} terlindung dari serangan Pokémon ex di giliran lawan berikutnya`)}break}
  case'noRetPoison':E.noRetP=E.tn+1;log(`Pokémon ${who(o)} yang Racun tidak bisa mundur di giliran berikutnya`);break;
  case'discTools':{let k=s.n;while(k-->0){const ms=[...inPlay(S),...inPlay(E)].filter(m=>m.tool&&!effBlocked(m)&&(!DEC[sd].bot||ownerOf(m)===o));if(!ms.length)break;
    const t=await ask(sd,'mon',{title:`Pilih Pokémon yang Pokémon Tool-nya dibuang (${s.n-k}/${s.n})`,mons:ms,ctx:'target',sd,cancel:k<s.n-1||!done,pref:m=>ownerOf(m)===o?2:-1});if(!t){if(k===s.n-1&&!done)return'cancel';break}
    const tl=await pickTool(sd,t,c);dropTool(ownerOf(t),t,tl);log(`${cname(tl)} dibuang ke Trash`);fx('sync')}await resolveKO();break}
  case'discToolSen':{const ms=inPlay(E).filter(m=>!effBlocked(m)&&(m.tool||m.en.some(e=>e.k==='senergy')));if(!ms.length)break;const t=ms.length>1?await ask(sd,'mon',{title:'Pilih Pokémon lawan: buang 1 Pokémon Tool dan 1 Energi Spesialnya',mons:ms,ctx:'target',sd:o,pref:m=>(m.tool?1:0)+(m.en.some(e=>e.k==='senergy')?1:0)+(m===E.active?.5:0)}):ms[0];
   if(t.tool){const tl=await pickTool(sd,t,c);dropTool(o,t,tl);log(`${cname(tl)} dibuang ke Trash`)}const se=t.en.filter(e=>e.k==='senergy');if(se.length){const[e]=await chooseEn(sd,{en:se},1,'Pilih 1 Energi Spesial untuk dibuang',c);t.en.splice(t.en.indexOf(e),1);E.discard.push(e);log(`${cname(e)} dibuang ke Trash`)}fx('sync');await resolveKO();break}
  case'megaton':{for(const m of inPlay(E).filter(m=>!effBlocked(m))){for(const tl of toolsOf(m))dropTool(o,m,tl);for(const e of m.en.filter(e=>e.k==='senergy')){m.en.splice(m.en.indexOf(e),1);E.discard.push(e)}}
   fx('sync');log('Pokémon Tool dan Energi Spesial lawan dibuang ke Trash');await dropStadium();await resolveKO();break}
  case'burnOne':{const opts=[];for(const m of inPlay(E).filter(m=>!effBlocked(m))){for(const tl of toolsOf(m))opts.push({c:tl,m});for(const e of m.en)if(e.k==='senergy')opts.push({c:e,m})}if(G.stadium)opts.push({c:G.stadium.card,st:1});if(!opts.length)break;
   const r=await ask(sd,'cards',{title:'Pilih 1 Pokémon Tool atau Energi Spesial lawan, atau Stadium, untuk dibuang',cards:opts.map(x=>x.c),min:1,max:1,card:c,okTx:'Buang',pref:x=>G.stadium&&x===G.stadium.card?(G.stadium.owner===sd?.1:1):2}),x=opts.find(q=>q.c===r[0])||opts[0];
   if(x.st)await dropStadium();else{if(x.c.k==='tool')dropTool(o,x.m,x.c);else{rm(x.m.en,x.c);E.discard.push(x.c)}log(`${cname(x.c)} dibuang ke Trash`);fx('sync')}await resolveKO();break}
  case'benchEnToAct':{const es=S.bench.flatMap(m=>m.en);if(!es.length||!S.active)break;const r=await ask(sd,'cards',{title:`Pilih ${s.n>9?'sesukanya':'s/d '+s.n} Energi di Pokémon Cadangan untuk dipindah ke ${cname(S.active.card)}`,cards:es,max:s.n,card:c,pref:()=>1});
   for(const e of r){const h=S.bench.find(m=>m.en.includes(e));h.en.splice(h.en.indexOf(e),1);S.active.en.push(e);fx('energy',S.active,e)}fx('sync');if(r.length)log(`${who(sd)} memindahkan ${r.length} Energi ke ${cname(S.active.card)}`);break}
  case'oppEnToHand':{const ms=inPlay(E).filter(m=>m.en.length&&!effBlocked(m));if(!ms.length||noHand(o))break;const t=ms.length>1?await ask(sd,'mon',{title:'Pilih Pokémon lawan yang 1 Energinya kembali ke tangan lawan',mons:ms,ctx:'target',sd:o,pref:m=>m.en.length+(m===E.active?2:0)}):ms[0];
   const[e]=await chooseEn(sd,t,1,'Pilih 1 Energi',c);t.en.splice(t.en.indexOf(e),1);E.hand.push(e);fx('sync');log(`${cname(e)} kembali ke tangan ${who(o)}`);break}
  case'oppSwitch':if(E.bench.length&&!effBlocked(E.active)){const t=await ask(o,'mon',{title:`${who(sd)} memakai ${cname(c)}: pilih Pokémon Cadangan-mu yang maju`,mons:E.bench,ctx:'promote',sd:o});swapActive(o,t);log(`${who(o)} menukar Pokémon Bertarung dengan ${cname(t.card)}`)}break;   // lawan yang memilih
  case'oppStatus':if(E.active&&!effBlocked(E.active)){for(const k of s.s){if(k==='poison'||k==='burn'){if(!condBlocked(E.active))E.active[k]=1}else setSp(E.active,o,k)}fx('sync');log(`${cname(E.active.card)} menjadi ${s.s.map(k=>CONDN[k]).join(' dan ')}`)}break;
  case'bothStatus':for(const x of[sd,o]){const m=G[x].active;if(m&&!isT(m,s.not)&&!effBlocked(m))setSp(m,x,s.s)}break;
  case'flipCtr':{if(await flip(sd,cname(c),c.tx)){const ts=inPlay(E).filter(m=>!effBlocked(m)),t=ts.length>1?await ask(sd,'mon',{title:`Letakkan ${s.h} Token Kerusakan pada 1 Pokémon lawan`,mons:ts,ctx:'target',sd:o,pref:m=>hp(m)<=10*s.h?100+(m.card.prize||1):-hp(m)/10}):ts[0];if(t){t.dmg+=10*s.h;fx('hit',t.id,10*s.h,null,1);log(`${cname(t.card)} menerima ${s.h} Token Kerusakan`)}}
   else if(S.active){S.active.dmg+=10*s.t;fx('hit',S.active.id,10*s.t,null,1);log(`${cname(S.active.card)} menerima ${s.t} Token Kerusakan`)}await resolveKO();break}
  case'scoop':{const t=await ask(sd,'mon',{title:'Pilih Pokémon-mu yang kembali ke tangan bersama semua kartunya',mons:inPlay(S),ctx:'target',sd,cancel:!done,pref:m=>(m===S.active?40:0)+m.dmg-mval(m)*10});if(!t)return'cancel';
   const wasAct=S.active===t;S.hand.push(...t.under,t.card,...t.en,...toolsOf(t));if(wasAct)S.active=null;S.bench=S.bench.filter(x=>x!==t);fx('sync');log(`${cname(t.card)} dan semua kartunya kembali ke tangan`);
   if(wasAct){const m=await ask(sd,'mon',{title:'Pilih Pokémon Cadangan yang maju',mons:S.bench,ctx:'promote',sd});swapActive(sd,m)}break}
  case'oppTopBench':{const k=Math.min(s.n,E.deck.length);if(!k)break;const cs=E.deck.slice(-k).reverse(),room=bmax(o)-E.bench.length;await fx('reveal',o,cs,c);
   const r=room>0&&cs.some(isBasic)?await ask(sd,'cards',{title:'Pilih Pokémon Basic sesukanya untuk Cadangan lawan',cards:cs,pick:isBasic,max:room,card:c,pref:x=>200-x.hp,from:'deck'}):[];
   cs.forEach(x=>E.deck.splice(E.deck.indexOf(x),1));r.forEach(x=>toBench(o,x));E.deck.push(...cs.filter(x=>!r.includes(x)));await shuffleDeck(o);log(`${r.length} Pokémon Basic masuk Cadangan ${who(o)}`);break}
  case'lookOppHand':if(sd==='p')await fx('lookHand',[...E.hand]);log(`${who(sd)} melihat Kartu Pegangan lawan`);break;
  case'oppHandPick':{if(sd==='p')await fx('lookHand',[...E.hand]);const pool=E.hand.filter(gp(sd,s.p));if(!pool.length)break;
   const r=await ask(sd,'cards',{title:`Pilih ${s.to==='discard'?'s/d ':''}${s.n} ${s.lb} dari tangan lawan untuk ${s.to==='discard'?'dibuang':'ditaruh di bawah Deck lawan'}`,cards:pool,all:E.hand,min:s.to==='bottom'?Math.min(s.n,pool.length):0,max:s.n,card:c,pref:()=>1});
   r.forEach(x=>{E.hand.splice(E.hand.indexOf(x),1);if(s.to==='discard')E.discard.push(x);else E.deck.unshift(x)});fx('sync');if(r.length)log(`${r.map(cname).join(', ')} dari tangan ${who(o)} ${s.to==='discard'?'dibuang':'ditaruh di bawah Deck'}`);break}
  case'ctrPick':{const kena=[];for(let i=0;i<s.k;i++){const ts=inPlay(E).filter(t=>!effBlocked(t)&&!(s.distinct&&kena.includes(t))&&!(stOp('stBenchSafe')&&t!==E.active));if(!ts.length)break;const t=ts.length>1?await ask(sd,'mon',{title:`Pilih Pokémon lawan yang menerima ${s.n} Token Kerusakan`,mons:ts,ctx:'target',sd:o,pref:x=>hp(x)<=10*s.n?1000+(x.card.prize||1)*10:-hp(x)}):ts[0];
   kena.push(t);t.dmg+=10*s.n;fx('hit',t.id,10*s.n,null,1);log(`${cname(t.card)} menerima ${s.n} Token Kerusakan`)}await resolveKO();break}
  case'selfTo':await selfTo(sd,G.abMon,s.to);break;
  case'attachAny':await attachAny(sd,s,G.abMon,c);if(!G.lastAtt&&s.src!=='deck'){if(!done)return'cancel';return}break;   // tidak ada yang dipasang: langkah "Setelah itu" tidak jalan
  case'promoteSelf':{const m=G.abMon;if(m&&S.bench.includes(m)){swapActive(sd,m);log(`${cname(m.card)} maju ke Arena Bertarung`)}break}
  case'gatherEn':{const m=G.abMon;if(!m||S.active!==m)break;const src=inPlay(S).filter(x=>x!==m&&x.en.length),es=src.flatMap(x=>x.en.filter(e=>!s.t||enT(e,s.t,x)));if(!es.length)break;   // "Jika ditukar": hanya bila Pokémon ini sudah maju
   const r=await ask(sd,'cards',{title:`Pindahkan Energi sesukanya ke ${cname(m.card)}`,cards:es,max:es.length,card:c,pref:()=>1});
   for(const e of r){const h=src.find(x=>x.en.includes(e));h.en.splice(h.en.indexOf(e),1);m.en.push(e);fx('energy',m,e)}fx('sync');if(r.length)log(`${who(sd)} memindahkan ${r.length} Energi ke ${cname(m.card)}`);break}
  case'healAttached':if(G.lastAtt&&inPlay(S).includes(G.lastAtt))heal(sd,G.lastAtt,s.n);break;
  case'devolve':{const ms=inPlay(S).filter(m=>m.under.some(isMon)&&m.card.type===s.t);if(!ms.length)break;   // Jam Mencurigakan: kartu evolusi kembali ke tangan, tidak bisa berevolusi lagi giliran ini
   const m=ms.length>1?await ask(sd,'mon',{title:`Pilih Pokémon ${TYPES[s.t][0]} yang tingkat evolusinya diturunkan`,mons:ms,ctx:'target',sd,cancel:!done,pref:x=>x.dmg}):ms[0];if(!m)return'cancel';
   const st=m.under.filter(isMon).length,k=st>1?1+await ask(sd,'choice',{title:`Lepas berapa kartu evolusi dari ${cname(m.card)}?`,tx:c.tx,opts:Array.from({length:st},(_,i)=>`${i+1} kartu`),pref:()=>0}):1;
   const lp=[];for(let i=0;i<k&&m.under.some(isMon)&&!noHand(sd);i++){S.hand.push(m.card);lp.push(m.card);m.card=m.under.pop()}m.noEvo=S.tn;if(!(stOp('stKeepConf')&&m.sp==='confused'))m.sp=null;m.poison=0;m.burn=0;m.x={};await fx('devolve',m.id,lp);log(`${cname(m.card)}: tingkat evolusi turun, ${k} kartu kembali ke tangan`);await resolveKO();break}
  case'bothDraw':for(const x of[sd,o]){const n=await drawShow(x,s.n);log(`${who(x)} mengambil ${n} kartu`)}break;
  case'dropStadium':await dropStadium();break;
  case'toolSelf':{const m=G.abMon;if(m&&!m.tool){const r=await pickDeck(sd,c,{title:'Pilih 1 Pokémon Tool untuk dipasang',pred:x=>x.k==='tool',max:1,pref:()=>1});if(r.length){m.tool=r[0];log(`${who(sd)} memasang ${cname(r[0])} ke ${cname(m.card)}`);fx('sync')}}await shuffleDeck(sd);break}
  case'oppRedraw':{const k=E.hand.length,cs=E.hand.splice(0);if(s.to==='deck'){E.deck.push(...cs);fx('sync');await shuffleDeck(o)}else{E.deck.unshift(...shuf(cs));fx('sync')}const n=await drawShow(o,s.n||k);log(`${who(o)} ${s.to==='deck'?'mengocok':'menaruh'} ${k} kartu tangan ${s.to==='deck'?'ke':'di bawah'} Deck lalu mengambil ${n} kartu`);break}
  case'st':{const m=G.abMon||S.active,X={ign:{},post:[]},at={n:isMon(c)&&c.ab?c.ab.n:cname(c),tx:isMon(c)&&c.ab?c.ab.tx:c.tx||'',g:[],cost:''};if(s.fl)X.fl=await flips(sd,s.fl,at.n,at.tx);for(const t of s.g)await genStep(sd,m,at,X,t);break}   // langkah serangan dipakai Ability
  case'boostSelf':{const m=G.abMon;if(m)mx(m).boost={n:s.n,tn:S.tn};break}
  case'ctrSelf':{const m=G.abMon;if(!m)break;m.dmg+=10*s.n;fx('hit',m.id,10*s.n,null,1);log(`${cname(m.card)} menerima ${s.n} Token Kerusakan`);break}
  case'costEnSelf':{const m=G.abMon,r=await chooseEn(sd,{en:m.en.filter(e=>e.k==='energy'&&e.t===s.t)},s.n,'Pilih Energi untuk dibuang',c);r.forEach(e=>{rm(m.en,e);S.discard.push(e)});fx('sync');break}
  case'healFullDisc':for(const m of(s.tgt==='active'?[S.active]:inPlay(S)).filter(m=>m&&m.dmg>0&&fullOk(s)(m)))if(heal(sd,m,m.dmg)&&m.en.length){S.discard.push(...m.en.splice(0));fx('sync');log(`Semua Energi ${cname(m.card)} dibuang`)}break;
  case'healActCure':{const m=S.active;if(!m)break;heal(sd,m,s.n);const cs=conds(m);if(cs.length)cureOne(m,cs.length>1?await ask(sd,'cond',{conds:cs,mon:m}):cs[0]);break}
  case'moveEnFree':{const all=inPlay(S).flatMap(m=>m.en.filter(e=>!s.t||enT(e,s.t,m)).map(e=>({e,m})));if(!all.length||inPlay(S).length<2||DEC[sd].bot)break;const r=await ask(sd,'cards',{title:'Pilih Energi sesukanya untuk dipindah',cards:all.map(x=>x.e),max:all.length,card:c,okTx:'Pindahkan',pref:()=>0});if(!r.length)break;   // Bot membiarkan Energinya
   all.forEach(({e,m})=>{if(r.includes(e))rm(m.en,e)});await ask(sd,'attachEnergies',{energies:r,targets:inPlay(S),card:c,apply:(e,t)=>{t.en.push(e);fx('energy',t,e);fx('sync')}});log(`${who(sd)} memindahkan ${r.length} Energi`);break}
  case'moveEn1':{const dst=s.to==='self'?G.abMon:S.active,okE=m=>e=>!s.t||enT(e,s.t,m),ms=(s.from==='bench'?S.bench:inPlay(S)).filter(m=>m!==dst&&m.en.some(okE(m)));if(!dst||!ms.length)break;
   const f=ms.length>1?await ask(sd,'mon',{title:`Pilih Pokémon-mu yang 1 Energinya dipindah ke ${cname(dst.card)}`,mons:ms,ctx:'target',sd,cancel:!done}):ms[0];if(!f)return'cancel';const[e]=await chooseEn(sd,{en:f.en.filter(okE(f))},1,'Pilih 1 Energi',c);rm(f.en,e);dst.en.push(e);fx('energy',dst,e);fx('sync');log(`Energi ${cname(f.card)} dipindah ke ${cname(dst.card)}`);break}
  case'moveCtr1':{const f=await ask(sd,'mon',{title:`Pilih Pokémon ${s.o} yang 1 Token Kerusakannya dipindah`,mons:inPlay(S).filter(m=>m.dmg>0&&ownerIs(m.card,s.o)),ctx:'target',sd,cancel:!done});if(!f)return'cancel';const t=await ask(sd,'mon',{title:'Pilih Pokémon-mu penerima token',mons:inPlay(S).filter(m=>m!==f),ctx:'target',sd,cancel:!done});if(!t)return'cancel';
   f.dmg-=10;t.dmg+=10;fx('hit',t.id,10,null,1);fx('sync');log(`1 Token Kerusakan pindah dari ${cname(f.card)} ke ${cname(t.card)}`);break}
  case'enToNew':{const t=(G.lastBench||[])[0],m=G.abMon;if(!t||!m||!m.en.length)break;const[e]=await chooseEn(sd,m,1,`Pilih 1 Energi untuk dipindah ke ${cname(t.card)}`,c);rm(m.en,e);t.en.push(e);fx('energy',t,e);fx('sync');break}
  case'swapDeck':{const m=G.abMon;if(!m||!inPlay(S).includes(m))break;const r=await pickDeck(sd,c,{title:`Pilih 1 ${s.lb} dari Deck untuk ditukar dengan ${cname(m.card)}`,pred:gp(sd,s.p),max:1,pref:x=>x.hp});if(r.length)swapCard(m,r[0],S.deck);await shuffleDeck(sd);break}
  case'costTwin':{const x=S.hand.find(h=>h!==c&&h.n===c.n);if(!x)return'cancel';G.twin=x;break}   // dibuang bersama kartu pertama sesudah pilihan selesai (swapDisc)
  case'swapDisc':{const r=await ask(sd,'cards',{title:`Pilih 1 ${s.lb} dari Trash`,cards:S.discard.filter(gp(sd,s.p)),all:S.discard,max:1,card:c,pref:x=>x.hp,from:'discard'});if(!r.length)return'cancel';
   const ms=inPlay(S).filter(gm(sd,s.p)),m=ms.length>1?await ask(sd,'mon',{title:`Pilih Pokémon-mu yang ditukar dengan ${cname(r[0])}`,mons:ms,ctx:'target',sd,cancel:true}):ms[0];if(!m)return'cancel';
   if(G.twin&&S.hand.includes(G.twin)){rm(S.hand,G.twin);S.discard.push(G.twin)}G.twin=null;rm(S.discard,r[0]);swapCard(m,r[0],S.discard);break}
  case'evoMany':await evoMany(sd,c,s);break;
  case'evoHandSelf':{const m=G.abMon,ok=evoHandOk(sd,m),pool=S.hand.filter(ok);if(!pool.length)break;const r=await ask(sd,'cards',{title:`Pilih kartu evolusi untuk ${cname(m.card)}`,cards:pool,max:1,card:c,pref:x=>x.hp});if(!r.length)return'cancel';await evolveMon(sd,r[0],m);if(inPlay(S).includes(m)){m.dmg+=10*s.ctr;fx('hit',m.id,10*s.ctr,null,1);log(`${cname(m.card)} menerima ${s.ctr} Token Kerusakan`)}break}
  case'grandTree':{const ms=inPlay(S).filter(treeOk(sd));if(!ms.length)break;const m=ms.length>1?await ask(sd,'mon',{title:'Pilih Pokémon Basic yang berevolusi',mons:ms,ctx:'target',sd,cancel:!done,pref:x=>(x===S.active?2:0)+x.en.length}):ms[0];if(!m)return'cancel';
   for(const st of[1,2]){const r=await pickDeck(sd,c,{title:`Pilih kartu Stage ${st} untuk ${cname(m.card)}`,pred:x=>isMon(x)&&x.stage===st&&x.from===m.card.n&&!x.only,max:1,pref:x=>x.hp});if(!r.length)break;S.hand.push(r[0]);await evolveMon(sd,r[0],m,1)}await shuffleDeck(sd);break}
  case'oppHandBench':{if(sd==='p')await fx('lookHand',[...E.hand]);const pool=E.hand.filter(gp(sd,s.p)),n=Math.min(s.n,bmax(o)-E.bench.length);if(!pool.length||n<=0)break;const r=await ask(sd,'cards',{title:`Pilih ${s.n>9?'sesukanya':'s/d '+n} Pokémon Basic dari tangan lawan untuk Cadangan lawan`,cards:pool,max:n,card:c,pref:x=>200-x.hp});r.forEach(x=>{rm(E.hand,x);toBench(o,x)});fx('sync');if(r.length)log(`${r.map(cname).join(', ')} masuk Cadangan ${who(o)}`);break}
  case'handDeckSwap':{const r=await ask(sd,'cards',{title:'Pilih 1 kartu tangan untuk ditukar dengan kartu teratas Deck',cards:[...S.hand],min:1,max:1,card:c,cost:!done,okTx:'Tukar',pref:()=>1});if(!r||!r.length)return'cancel';const t=S.deck.pop();rm(S.hand,r[0]);S.deck.push(r[0]);S.hand.push(t);fx('sync');await fx('drawn',sd,[t]);log(`${who(sd)} menukar 1 kartu tangan dengan kartu teratas Deck`);break}
  case'selfDeckTop':{const m=G.abMon;if(!m||!inPlay(S).includes(m))break;const act=S.active===m;S.discard.push(...m.en,...toolsOf(m));m.en=[];S.bench=S.bench.filter(x=>x!==m);if(act)S.active=null;S.deck.push(...m.under,m.card);fx('sync');log(`${cname(m.card)} kembali ke atas Deck`);break}
  case'millBottom':{const cs=S.deck.splice(0,s.n);S.discard.push(...cs);fx('sync');log(`${who(sd)} membuang ${cs.length} kartu terbawah Deck`);break}
  case'peekDisc':{const t=S.deck[S.deck.length-1];if(!t)break;const r=await ask(sd,'cards',{title:'Kartu teratas Deck-mu. Pilih untuk membuangnya ke Trash',cards:[t],max:1,card:c,okTx:'Buang',pref:x=>gPref(sd)(x)>1?0:1});if(r.length){millDeck(sd,1);fx('sync');log(`${who(sd)} membuang ${cname(t)} dari atas Deck`)}else log(`${who(sd)} melihat kartu teratas Deck`);break}
  case'deduce':{const k=Math.min(s.n,S.deck.length);if(!k)break;const cs=S.deck.slice(-k).reverse(),q=await ask(sd,'choice',{title:`${k} kartu teratas Deck-mu`,tx:cs.map(cname).join(', '),opts:['Atur urutan, taruh di atas Deck','Kocok, taruh di bawah Deck'],pref:()=>0});
   if(q===1){S.deck.splice(-k);S.deck.unshift(...shuf(cs));fx('sync');log(`${who(sd)} menaruh ${k} kartu teratas di bawah Deck`);break}
   const r=await ask(sd,'cards',{title:`Urutkan ${k} kartu: yang dipilih pertama jadi paling atas`,cards:cs,min:k,max:k,card:c,okTx:'Kembalikan',order:1,pref:gPref(sd)});S.deck.splice(-k);S.deck.push(...[...r].reverse());fx('sync');break}
  case'guessHp':{const[x]=await ask(sd,'cards',{title:'Pilih 1 Pokémon dari tanganmu untuk ditebak HP-nya',cards:S.hand.filter(isMon),min:1,max:1,card:c,cost:true,pref:()=>1});if(!x)return'cancel';
   const lo=Math.max(30,x.hp-10*rnd(5)),ops=[0,1,2,3,4].map(i=>lo+10*i),k=await ask(o,'choice',{title:`Tebak HP ${cname(x)}`,tx:c.tx,opts:ops.map(h=>'HP '+h),pref:()=>rnd(5)}),ok=ops[k]===x.hp;   // shortcut: pilihan ganda 5 angka, bukan tebakan bebas; ganti bila ada masukan angka
   log(`${who(o)} menebak HP ${ops[k]}: ${cname(x)} HP ${x.hp}, ${ok?'benar':'salah'}`);await fx('reveal',sd,[x],c);const w=ok?o:sd,n=await drawShow(w,4);log(`${who(w)} mengambil ${n} kartu`);break}
  case'surge':{const mau=DEC[o].bot?S.prizes.length>1&&E.prizes.length<=S.prizes.length:!await ask(o,'choice',{title:'Kedua pemain mengambil 1 Kartu Point?',tx:c.tx,opts:['Bersedia','Tidak bersedia']});log(`${who(o)} ${mau?'bersedia':'tidak bersedia'}`);
   if(mau){await takePrizes(sd,1);await takePrizes(o,1);const w=winnersNow();if(w.length)endGame(w.length>1?'tie':w[0])}else{const n=await drawShow(sd,4);log(`${who(sd)} mengambil ${n} kartu`)}break}
  case'prizeHandSwap':{const pool=E.prizes.filter(x=>!x.up);if(!pool.length||!E.hand.length)break;const z=pool[rnd(pool.length)],h=E.hand[rnd(E.hand.length)];z.up=1;log(`${who(sd)} membuka Kartu Point ${cname(z)} dan melihat 1 kartu tangan ${who(o)}`);await(sd==='p'?fx('lihat',[z,h]):fx('reveal',sd,[z],c));
   const v=x=>x.k==='supporter'?3:x.prize>1?4:isMon(x)?2:1;if(DEC[sd].bot?v(h)>v(z):await ask(sd,'confirm',{title:'Tukar kedua kartu itu?',tx:`Kartu Point: ${cname(z)}. Tangan lawan: ${cname(h)}.`,card:c})){E.prizes[E.prizes.indexOf(z)]=h;E.hand[E.hand.indexOf(h)]=z;delete z.up;h.up=1;log('Kedua kartu ditukar')}fx('sync');break}
  case'prizeTurn':S.prizeTurn={tn:S.tn,o:s.o,n:s.n};log(`${who(sd)}: +${s.n} Kartu Point bila Pokémon ${s.o} membuat KO giliran ini`);break;   // dibaca koCount
  case'discTo':for(const x of s.both?[o,sd]:[o]){const T=G[x],k=T.hand.length-s.n;if(k<=0)continue;   // lawan lebih dulu; tiap pemain memilih kartunya sendiri
   const r=await ask(x,'cards',{title:`${cname(c)}: buang ${k} kartu dari tanganmu hingga tersisa ${s.n}`,cards:[...T.hand],min:k,max:k,card:c,okTx:'Buang',pref:h=>isEn(h)?3:isMon(h)?1:2});
   r.forEach(h=>{T.hand.splice(T.hand.indexOf(h),1);T.discard.push(h)});fx('sync');log(`${who(x)} membuang ${r.length} kartu`)}break}
  if(!NOFX.has(s.op))done++}}
/* Ability umum yang dipakai (1x/giliran) atau saat berevolusi dari tangan (evo=1): langkahnya sama dengan Trainer umum */
const ABTRIG=new Set(['once','onEvo','onBench','onIn','onOut','onMate','koFx','selfKO','nameLock']),abFx=m=>(m.card.ab.g||[]).filter(s=>!ABTRIG.has(s.op));   // pemicu & syarat vs langkah efek
AB.gen={why:(sd,m,evo)=>{const S=G[sd],g=m.card.ab.g||[],tr=g.find(s=>s.op==='once')||{},lk=g.find(s=>s.op==='nameLock');if(abOff(m))return'Ability sedang tidak aktif';if(!evo&&!tr.many&&m.used.gen)return'Sudah dipakai giliran ini';
 if(lk&&(S.abUsed||[]).some(u=>u.tn===S.tn&&u.n.includes(lk.w)))return`Ability ${lk.w} sudah dipakai giliran ini`;   // nameLock: satu Ability bernama itu per giliran
 if(tr.actAb&&!(S.active&&S.active.card.ab&&S.active.card.ab.n===tr.actAb&&!abOff(S.active)))return`Hanya jika Pokémon Bertarung-mu punya Ability ${tr.actAb}`;
 if(tr.pos==='act'&&S.active!==m)return'Hanya saat Pokémon ini di Arena Bertarung';if(tr.pos==='bench'&&S.active===m)return'Hanya saat Pokémon ini di Cadangan';return genWhy(sd,{g:abFx(m),m})},
 async run(sd,m){const c=m.card,ab0=G.abMon;G.abMon=m;try{const r=await genTrainer(sd,c,abFx(m));if(r==='cancel')return'cancel';if(m.card===c)m.used.gen=1;(G[sd].abUsed=G[sd].abUsed||[]).push({tn:G[sd].tn,n:c.ab.n});   // G.abMon: "Pokémon ini" untuk langkah efek
  if(c.ab.g.some(s=>s.op==='selfKO')&&inPlay(G[sd]).includes(m)){m.dmg=Math.max(m.dmg,maxHp(m));log(`${cname(m.card)} KO karena Ability-nya sendiri`);fx('sync');await resolveKO()}}finally{G.abMon=ab0}}};
/* Stadium yang efeknya dipakai pemain (1x per giliran, kedua pemain); langkahnya sama dengan Trainer umum */
/* ---------- efek yang sedang berlaku: satu tabel untuk ikon di kartu dan di papan, menu Pokémon, tooltip, dan pesan ----------
   ic: naik (segitiga oranye), turun (segitiga biru muda), lindung (perisai), larang (tanda dilarang), buruk (bintang biru); t = arti; k = sampai kapan ('' = selama terpasang) */
const kapanEf=(sd,tn)=>G[sd].tn===tn&&G.cur===sd?'giliran ini':G[sd].tn<tn?`giliran ${sd==='p'?'kamu':'Bot'} berikutnya`:null;   // tn = nomor giliran sisi sd saat efek berlaku; null = sudah lewat
const tipeN=t=>({C:'Bening',G:'Daun'})[t]||TYPES[t][0];   // nama tipe seperti di kartu
const dariEf=s=>s.basic?' dari Pokémon Basic':s.exOnly?' dari Pokémon ex':s.evo?' dari Pokémon Evolusi':s.ab?' dari Pokémon yang memiliki Ability':s.burned?' dari Pokémon yang Luka Bakar':s.tag?` dari Pokémon ${s.tag==='futur'?'Futur':'Purba'}`:s.upto?` sejumlah ${s.upto} atau kurang`:'';
function efekMon(m){const sd=ownerOf(m),o=opp(sd),x=m.x||{},L=[],add=(ic,t,s,tn)=>{const k=s?kapanEf(s,tn):'';if(k!==null)L.push({ic,t,k})},tn=q=>q.tn;
 const h=[...tOps(m,'hpUp').filter(s=>ownerIs(m.card,s.o)),...enOps(m,'hpUp')].filter(s=>!s.t||m.card.type===s.t).reduce((n,s)=>n+s.n,0);if(h)add('naik',`HP maksimal +${h}`);
 if(x.boost)add('naik',`Kerusakan serangan +${x.boost.n}`,sd,tn(x.boost));
 if(x.boostN)add('naik',`${x.boostN.name}: kerusakan ${x.boostN.set?'menjadi ':'+'}${x.boostN.n}`,sd,tn(x.boostN));
 if(x.weak)add('turun',`Kerusakan serangan -${x.weak.n}`,sd,tn(x.weak));
 if(x.shield)add('lindung',`Tidak menerima kerusakan${x.shield.all?' dan efek':''} serangan${dariEf(x.shield)}`,o,tn(x.shield));
 if(m.opal)add('lindung','Tidak menerima kerusakan serangan dari Pokémon Basic',o,m.opal);
 if(x.teamShield)add('lindung',`Pokémon ${x.teamShield.tag==='futur'?'Futur':'Purba'} tidak menerima kerusakan dari Pokémon ex`,o,tn(x.teamShield));
 if(x.red)add('lindung',`Kerusakan yang diterima -${x.red.n}${dariEf(x.red)}`,o,tn(x.red));
 if(x.noWeak)add('lindung','Tidak memiliki Kelemahan',o,x.noWeak);
 if(x.spiky)add('lindung',`Bila terkena serangan, penyerangnya menerima ${x.spiky.n} Token Kerusakan`,o,tn(x.spiky));
 if(x.reflect)add('lindung','Bila terkena serangan, penyerangnya menerima kerusakan yang sama',o,x.reflect);
 if(x.noRet)add('larang','Tidak bisa mundur',sd,x.noRet);
 if(x.noAtk)add('larang','Tidak bisa menyerang',sd,x.noAtk);
 if(x.noAtkN)add('larang',`Tidak bisa memakai ${x.noAtkN.n}`,sd,tn(x.noAtkN));
 if(x.noAtkEver)add('larang',`Tidak bisa memakai ${x.noAtkEver} sampai meninggalkan Arena Bertarung`);
 if(x.noEn)add('larang','Tidak bisa dipasangi Energi dari tangan',sd,x.noEn);
 if(x.atkFlip)add('buruk',`Penentuan ${G.dadu?'dadu':'koin'} sebelum menyerang, serangan bisa gagal`,sd,x.atkFlip);
 if(x.costUp)add('buruk',`Menyerang dan mundur butuh +${x.costUp.n} Energi`,sd,tn(x.costUp));
 if(x.vuln)add('buruk',`Kerusakan yang diterima +${x.vuln.n}`,o,tn(x.vuln));
 if(x.weakTo)add('buruk',`Kelemahan menjadi ${tipeN(x.weakTo.t)}`,x.weakTo.sd,tn(x.weakTo));
 if(x.enCtr)add('buruk',`Menerima ${x.enCtr.n} Token Kerusakan bila dipasangi Energi`,sd,tn(x.enCtr));
 if(x.enEnd)add('buruk','Giliran berakhir bila dipasangi Energi',sd,x.enEnd);
 if(x.doom)add('buruk',x.doom.kind==='ctr'?`Menerima ${x.doom.n} Token Kerusakan di akhir giliran`:'KO di akhir giliran',sd,tn(x.doom));
 if(x.bounty)add('buruk',`Bila KO, lawan mengambil +${x.bounty.n} Kartu Point`,x.bounty.sd,tn(x.bounty));
 return L}
/* efek untuk seluruh sisi: Stadium yang mengenai Pokémon sisi itu, dan efek pada pemainnya. K = Pokémon yang terkena, b = asal efeknya (dua lembar kartu yang sama = dua efek) */
function efekSisi(sd){const S=G[sd],o=opp(sd),P=inPlay(S),L=[],st=G.stadium&&G.stadium.card,tp=t=>'Pokémon '+tipeN(t),
 add=(ic,t,s,tn,q)=>{const k=s?kapanEf(s,tn):'';if(k!==null)L.push({ic,t,k,...q})},S1=(ic,t,kena)=>{const K=typeof kena==='function'?P.filter(kena):P;if(kena===true||K.length&&kena)L.push({ic,t,k:'',st:cname(st),K})},pn=s=>s.t?tp(s.t):`Pokémon ${s.o}`,STG=['Basic','Stage 1','Stage 2'];
 if(st&&bmax(sd)===8)S1('baik','Cadangan muat 8 Pokémon',true);
 for(const s of st&&st.g||[])switch(s.op){
  case'stHp':S1(s.n>0?'naik':'turun',`HP maksimal ${s.name||'Pokémon '+STG[s.stage]} ${s.n>0?'+':''}${s.n}`,m=>s.name?m.card.n===s.name:m.card.stage===s.stage);break;
  case'stBoost':S1('naik',`Kerusakan serangan ${pn(s)} +${s.n}`,m=>ownerIs(m.card,s.o));break;
  case'stFreeRet':S1('baik',`${pn(s)} mundur tanpa Energi`,m=>ownerIs(m.card,s.o));break;
  case'stRetDown':S1('baik',`${s.name} mundur dengan Energi -${s.n}`,m=>m.card.n===s.name);break;
  case'stEvoNew':S1('baik',`${tp(s.t)} boleh berevolusi di giliran masuknya`,m=>isT(m,s.t));break;
  case'stRed':S1('lindung',`Kerusakan serangan ke ${pn(s)} -${s.n}`,m=>s.t?isT(m,s.t):ownerIs(m.card,s.o));break;
  case'stNeutral':S1('lindung','Pokémon tanpa Peraturan tidak menerima kerusakan dari Pokémon ex',m=>!rule(m.card));break;
  case'stBenchSafe':S1('lindung','Cadangan tidak menerima Token Kerusakan dari efek lawan',S.bench.length>0);break;
  case'stNoCondEn':S1('lindung','Pokémon yang mengenakan Energi tidak terkena Kondisi Khusus',m=>m.en.length>0);break;
  case'stToolsOff':S1('larang','Pokémon Tool tidak memiliki efek',m=>toolsOf(m).length>0);break;
  case'stNoAb':S1('larang',`${tp(s.t)} tidak memiliki Ability`,m=>m.card.type===s.t&&!!m.card.ab);break;
  case'stPoison':S1('medan',`Racun menaruh ${s.n} Token Kerusakan lebih banyak`,m=>m.card.type!==s.not);break;
  case'stBenchCtr':S1('medan',`Basic yang masuk Cadangan menerima ${s.n} Token Kerusakan`,true);break;
  case'stKeepConf':S1('medan','Pusing tidak pulih walau berevolusi',m=>m.sp==='confused');break;
  case'stTeraCost':S1('medan','Serangan Pokémon Terastal butuh +1 Energi',m=>!!m.card.tera)}
 for(const b of S.boost||[])add('naik',`Kerusakan serangan ${b.t?tp(b.t)+' ':b.norule?'Pokémon tanpa Peraturan ':''}+${b.n}${b.ex?' ke Pokémon ex':''}`,sd,b.tn,{b,K:P.filter(m=>(!b.t||m.card.type===b.t)&&(!b.norule||!rule(m.card)))});   // syarat yang sama dengan hitMon
 for(const g of S.guard||[])add('lindung',`Kerusakan serangan yang diterima ${g.t?tp(g.t)+' ':''}-${g.n}`,o,g.tn);
 if(S.noItem)add('larang','Tidak bisa memainkan Item',sd,S.noItem);
 if(S.noEvoHand)add('larang','Tidak bisa berevolusi dari tangan',sd,S.noEvoHand);
 if(S.noRetP)add('larang','Pokémon yang Racun tidak bisa mundur',sd,S.noRetP);
 if(S.noAtkAll)add('larang','Pokémon tidak bisa menyerang',sd,S.noAtkAll);
 if(S.noAtkEnLE)add('larang',`Pokémon dengan ${S.noAtkEnLE.k} Energi atau kurang tidak bisa menyerang`,sd,S.noAtkEnLE.tn);
 return L}
const efTeks=(L,p='\n')=>L.map(e=>`${e.st?e.st+': ':''}${e.t}${e.k?` (${e.k})`:''}`).join(p);
const stUseOf=()=>G&&G.stadium&&(G.stadium.card.g||[]).find(s=>s.op==='stUse');
function whyStadium(sd){const u=stUseOf(),S=G[sd];if(!u)return'Stadium ini tidak punya efek yang bisa dipakai';if(G.cur!==sd)return'Bukan giliranmu';if(S.used.stad)return'Efek Stadium sudah dipakai giliran ini';
 if(u.sup&&!(S.supPlayed&&(!u.supName||cname(S.supPlayed).includes(u.supName))))return u.supName?`Mainkan Supporter ${u.supName} dulu giliran ini`:'Mainkan Supporter dulu giliran ini';return genWhy(sd,{g:u.g})}
async function actStadium(sd){const w=whyStadium(sd);if(w)return w;const S=G[sd],c=G.stadium.card;log(`${who(sd)} memakai efek Stadium ${cname(c)}`,1);fx('stadpakai');
 const r=await genTrainer(sd,c,stUseOf().g);if(r==='cancel'){log('Dibatalkan');return}S.used.stad=1;fx('sync');await moveFx();await resolveKO();if(G.over)return;if(S.endNow&&!DEC[sd].bot){log('Giliran berakhir karena efek Stadium');finishTurn()}}
/* Bot: Trainer umum dipakai bila masuk akal */
function genUseful(sd,c){const S=G[sd],E=G[opp(sd)],a=S.active,canHit=()=>a&&a.card.atk.some((_,k)=>!whyAttack(sd,k)),me=c.m;for(const s of c.g){
 if(s.op==='ctrSelf'&&!(me&&me===a&&canHit()&&hp(me)>10*s.n+50))return false;
 if(s.op==='promoteSelf'&&me&&!(!canHit()&&me.card.atk.some(t=>afford(me,t.cost))))return false;
 if(s.op==='st'){const f=s.g.flatMap(t=>t.op==='ifHeads'?t.then:[t])[0].op;if((f==='discEnOpp'||f==='oppEnHand')&&!(E.active&&E.active.en.length)||f==='statusPick'&&!(E.active&&!conds(E.active).length)||(f==='handToDeck'||f==='discHandRand')&&!E.hand.length)return false}
 if(['moveCtr1','moveEn1','moveEnFree','handDeckSwap','swapDisc','selfDeckTop','costTwin'].includes(s.op))return false;   // butuh pertimbangan, Bot tidak memakainya
 if(s.op==='surge'&&S.prizes.length>E.prizes.length)return false;
 if(s.op==='costDiscard'&&S.hand.length<s.n+3)return false;
 if((s.op==='draw'||s.op==='shuffleDraw')&&S.hand.length>5)return false;
 if(s.op==='discardDraw'&&S.hand.length>3)return false;
 if(s.op==='search'&&!S.deck.some(SRCP[s.what]))return false;
 if(s.op==='callBasic'&&S.bench.length>=Math.min(4,bmax(sd)))return false;
 if(s.op==='switch'&&!(a&&!canHit()&&S.bench.some(m=>ownerIs(m.card,s.o)&&m.card.atk.some(t=>afford(m,t.cost)))))return false;
 if(s.op==='gust'&&!(a&&E.bench.some(t=>(!s.p||gm(sd,s.p)(t))&&a.card.atk.some((x,k)=>!whyAttack(sd,k)&&dmgOf(a,k)>=hp(t)))))return false;
 if((s.op==='healOne'||s.op==='healActive'||s.op==='healCure')&&!inPlay(S).some(m=>m.dmg>=30||conds(m).length))return false;
 if(s.op==='bothShuffleDraw'&&S.hand.length>4)return false;
 if(s.op==='moveEnOwn'&&!(a&&!canHit()))return false;
 if(s.op==='flipIf'&&!genUseful(sd,{g:s.then}))return false;
 if((s.op==='recover'||s.op==='recov')&&S.hand.length>6)return false;
 if(['endTurn','prizeSwap','millSelf','scoop','gravel','handTop','devolve'].includes(s.op)||s.op==='find'&&(s.to==='discard'||s.to==='top'))return false;   // butuh pertimbangan, Bot tidak memakainya
 if(['shuffleHand','redraw','lucian','discHand'].includes(s.op)&&S.hand.length>4)return false;
 if(s.op==='oppRedraw'&&E.hand.length<(s.n||4)+1)return false;
 if(s.op==='drawUntil'&&!s.allO&&!s.of&&S.hand.length>=s.n-1)return false;
 if(s.op==='discTo'&&(s.both?S.hand.length>s.n+1:E.hand.length<=s.n))return false;
 if(s.op==='healFullDisc')return false;
 if(s.op==='heal2'&&!(s.tgt==='all'?inPlay(S).filter(m=>heal2El(sd,s)(m)&&m.dmg>=30).length>=2:inPlay(S).some(m=>heal2El(sd,s)(m)&&m.dmg>=40)))return false;
 if(s.op==='boostTurn'&&!(canHit()&&(!s.ex||E.active&&rule(E.active.card))&&(!s.t||a.card.type===s.t)&&(!s.norule||!rule(a.card))))return false;
 if(s.op==='guardNext'&&s.t&&!(a&&a.card.type===s.t))return false;
 if(s.op==='shieldOne'&&!(E.active&&rule(E.active.card)))return false;
 if(s.op==='handBottom'&&S.hand.length<5)return false;
 if(s.op==='either'&&!genUseful(sd,{g:s.a})&&!genUseful(sd,{g:s.b}))return false;
 if(s.op==='discTools'&&!inPlay(E).some(m=>m.tool))return false;
 if(s.op==='oppTopBench'&&E.bench.length>=3)return false;
 if(s.op==='bothStatus'&&a&&a.card.type!==s.not)return false;
 if(s.op==='evoDeck'&&!inPlay(S).some(m=>S.deck.some(x=>isMon(x)&&x.from===m.card.n&&!x.ab)))return false;
 if(s.op==='discForDraw'&&!S.hand.some(x=>gp(sd,s.p)(x)&&wantPoke(sd)(x)<1))return false;
 if(s.op==='find'&&!S.deck.some(gp(sd,s.p)))return false;
 if(s.op==='look'&&s.to==='bench'&&S.bench.length>=bmax(sd))return false;
 if(s.op==='benchEnToAct'&&!(a&&!canHit()))return false;
 if(s.op==='flipCtr'&&!a||s.op==='selfKO')return false}
 return true}
/* ---------- efek pasif: Pokémon Tool, Energi Spesial, Stadium (kartu H/I/J) ----------
   Dibaca mesin di titik hitung: HP maksimum, Energi yang disediakan, biaya serangan/mundur, damage (hitMon), KO & Kartu Point. */
const stOps=op=>G&&G.stadium&&G.stadium.card.g?G.stadium.card.g.filter(s=>s.op===op):[],stOp=op=>stOps(op)[0];
const toolsOff=()=>!!stOp('stToolsOff');
const ownerIs=(c,o)=>!o||(c.ni||c.n||'').includes('<'+o+'>');
/* Tool di Pokémon m; Rotom ex mengizinkan Tool kedua (tool2). tl di hasil tOps = kartu Tool asal langkah itu */
const toolsOf=m=>m?[m.tool,m.tool2].filter(Boolean):[],tOps=(m,op)=>m&&m.tool&&!toolsOff()?toolsOf(m).flatMap(tl=>(tl.g||[]).filter(s=>s.op===op).map(s=>({...s,tl}))):[];
const twoTools=m=>cname(m.card).includes('Rotom')&&inPlay(G[ownerOf(m)]).some(x=>pab(x,'pTwoTools'));
function dropTool(sd,m,tl){if(m.tool2===tl)m.tool2=null;else if(m.tool===tl){m.tool=m.tool2||null;m.tool2=null}else return;G[sd].discard.push(tl)}
const pickTool=async(sd,m,c)=>m.tool2?(await ask(sd,'cards',{title:'Pilih 1 Pokémon Tool untuk dibuang',cards:toolsOf(m),min:1,max:1,card:c,cost:true,pref:()=>1}))[0]:m.tool;
/* Ability Rotom ex hilang: Tool kedua dibuang (pemiliknya yang memilih) */
async function fixTools(){let k=0;for(const sd of['p','o'])for(const m of inPlay(G[sd]))if(m.tool2&&!twoTools(m)){const tl=await pickTool(sd,m,m.card);dropTool(sd,m,tl);log(`${cname(tl)} dibuang: ${cname(m.card)} hanya boleh memakai 1 Pokémon Tool`);k++;fx('sync')}return k}
const enOps=(m,op)=>m?m.en.filter(e=>e.g).flatMap(e=>e.g.filter(s=>s.op===op).map(s=>({...s,card:e}))):[];
const abOff=m=>stOps('stNoAb').some(s=>m.card.type===s.t)||!!(G&&G.p&&m.card.ab&&(oppActOff(m)||dampOff(m)||ruleOff(m)));   // Stadium yang menghapus Ability tipe tertentu, Flutter Mane, Psyduck
/* dicek langsung dari data Ability (tanpa abOff) agar tidak saling memanggil */
const oppActOff=m=>{const sd=ownerOf(m),oa=G[opp(sd)].active,s=oa&&oa.card.ab&&oa.card.ab.passive&&(oa.card.ab.g||[]).find(x=>x.op==='pOppActNoAb');return!!(s&&G[sd].active===m&&m.card.ab.n!==s.except&&!rawP(m,'pNoAbEff')&&!stOps('stNoAb').some(t=>oa.card.type===t.t))};   // Pokémon Bertarung lawan tanpa Ability
const rawP=(x,op)=>x&&x.card.ab&&x.card.ab.passive&&(x.card.ab.g||[]).find(s=>s.op===op);
const ruleOff=m=>{const sd=ownerOf(m),on=(x,op)=>rawP(x,op)&&!stOps('stNoAb').some(t=>x.card.type===t.t)&&!(rawP(m,'pNoAbEff')&&ownerOf(x)!==sd);   // Iron Thorns ex (Peraturan selain Futur), Gastrodon (Stage 2 di Cadangan)
 return rule(m.card)&&m.card.tag!=='futur'&&[G.p.active,G.o.active].some(x=>on(x,'pNoAbRule'))||m.card.stage===2&&G[sd].bench.includes(m)&&[...G.p.bench,...G.o.bench].some(x=>on(x,'pNoAbSt2'))};
const dampOff=m=>(m.card.ab.g||[]).some(s=>s.op==='selfKO')&&[...inPlay(G.p),...inPlay(G.o)].some(x=>x.card.ab&&x.card.ab.passive&&(x.card.ab.g||[]).some(s=>s.op==='pDamp'));   // tanpa Ability yang membuat KO diri sendiri
function maxHp(m){let h=m.card.hp;for(const s of tOps(m,'hpUp'))if(ownerIs(m.card,s.o)&&(!s.t||m.card.type===s.t))h+=s.n;for(const s of enOps(m,'hpUp'))if(!s.t||m.card.type===s.t)h+=s.n;for(const s of stOps('stHp'))if(s.name?m.card.n===s.name:s.stage===m.card.stage)h+=s.n;
 if(G&&G.p){const q=pab(m,'pHp'),S=G[ownerOf(m)];if(q)h+=q.per?q.n*gCount(q.per,S.sd,m,q):q.n;const t=inPlay(S).includes(m)&&inPlay(S).map(x=>pab(x,'pTeamHp')).find(Boolean);if(t)h+=t.n}return h}   // pTeamHp: Ludicolo (tidak berlipat)
function senProv(c,m){let out=['C'];for(const s of c.g){if(s.op==='provIf'&&(s.stage!=null&&m.card.stage===s.stage||s.evo&&m.card.stage>0))return Array(s.n).fill(s.t);if(s.op==='prov')out=Array(s.n).fill(s.t)}return out}
function atkCost(m,cost){const c=atkCost0(m,cost),u=G&&G.p&&m.x&&m.x.costUp;return u&&u.tn===G[ownerOf(m)].tn?c+'C'.repeat(u.n):c}   // costUp: efek serangan lawan, +N Bening giliran ini
function atkCost0(m,cost){const nm=k=>(m.card.atk.find(a=>a.n===k)||{}).cost===cost,cs=pab(m,'pCostSet'),cd=pab(m,'pCostDownPer'),cl=pab(m,'pCostLess');
 if(G&&G.p&&cs&&nm(cs.atk)&&(!cs.w||G[opp(ownerOf(m))].discard.some(x=>cname(x).includes(cs.w))))cost=cs.cost;
 if(G&&G.p&&cl)for(let i=cl.all?9:gCount(cl.per,ownerOf(m),m,cl);i>0&&cost.includes('C');i--){const j=cost.lastIndexOf('C');cost=cost.slice(0,j)+cost.slice(j+1)}   // Incineroar ex, Crabominable, Veluza, Decidueye ex: {Bening} berkurang   // Kyurem: kartu Colress di Trash lawan
 if(G&&G.p&&cd&&nm(cd.atk))for(let i=G.prizeN-G[opp(ownerOf(m))].prizes.length;i>0&&cost.includes('C');i--){const j=cost.lastIndexOf('C');cost=cost.slice(0,j)+cost.slice(j+1)}   // Ursaluna: -1 {Bening} per Kartu Point yang diambil lawan
 const td=tOps(m,'costDown'),oa=G&&G.p&&G[opp(ownerOf(m))].active,up=m.card.stage===0&&!!pab(oa,'pOppBasicCost')&&!pab(m,'pNoAbEff');if(!td.length&&!up&&!(m.card.tera&&stOp('stTeraCost')))return cost;let c=cost;const sd=ownerOf(m),S=G[sd],E=G[opp(sd)],drop=any=>{const i=c.indexOf('C');c=i>=0?c.slice(0,i)+c.slice(i+1):any?c.slice(0,-1):c};
 for(const s of td){if(s.if==='behind'&&!(S.prizes.length>E.prizes.length)||s.tera&&!m.card.tera||!ownerIs(m.card,s.o))continue;drop(s.any)}
 if(stOp('stTeraCost')&&m.card.tera)c+='C';if(up)c+='C';return c}   // up: Ability lawan (Fosil Akar Usang) +1 Energi untuk Pokémon Basic
function retMod(m,r){if(G&&G.p&&m.x&&m.x.costUp&&m.x.costUp.tn===G[ownerOf(m)].tn)r+=m.x.costUp.n;if(G&&G.p){const A=[G.p.active,G.o.active];if(A.includes(m))r+=A.filter(a=>tOps(a,'gravity').length).length}
 for(const s of stOps('stFreeRet'))if(ownerIs(m.card,s.o)&&s.o)r=0;for(const s of stOps('stRetDown'))if(m.card.n===s.name)r-=s.n;
 if(G&&G.p&&isBasic(m.card)&&inPlay(G[ownerOf(m)]).some(x=>pab(x,'pBasicFreeRet')))r=0;return r}   // Latias ex: Pokémon Basic sendiri tanpa biaya Mundur
const condBlocked=(m,s)=>!!(m.card.fossil||stOp('stNoCondEn')&&m.en.length||s&&(pab(m,'pNoCond')||{}).s===s);   // fosil & Lokasi Festival: tidak bisa terkena Kondisi Khusus
const noEffFrom=m=>!!(pab(m,'pNoEff')||(q=>q&&q.eff&&G.cur&&ownerOf(m)!==G.cur&&G[G.cur].active&&ndHit(q,G[G.cur].active))(pab(m,'pNoDmg'))||pab(m,'pBenchSafe')&&!pab(m,'pBenchSafe').dmgOnly&&G[ownerOf(m)].active!==m||enOps(m,'senNoEff').some(s=>!s.t||m.card.type===s.t)||teamNoEff(m));
const teamNoEff=m=>{if(!G||!G.p)return false;const S=G[ownerOf(m)];   // Rabsca: Cadangan sendiri; Articuno Tim Roket: Pokémon Basic Tim Roket sendiri
 return inPlay(S).some(x=>{const s=pab(x,'pBenchGuard');return s&&s.eff&&S.active!==m})||isBasic(m.card)&&inPlay(S).some(x=>{const s=pab(x,'pTeamNoEff');return s&&ownerIs(m.card,s.o)})};
/* buang Pokémon Tool / Energi Spesial Pokémon lawan (efek serangan) */
function stripOpp(E,ms,s){for(const m of ms){if(effBlocked(m))continue;if(s.tool)for(const tl of toolsOf(m)){dropTool(E.sd,m,tl);log(`${cname(tl)} dibuang dari ${cname(m.card)}`)}if(s.sen)for(const e of m.en.filter(e=>e.k==='senergy')){m.en.splice(m.en.indexOf(e),1);E.discard.push(e);log(`${cname(e)} dibuang dari ${cname(m.card)}`)}}fx('sync')}
/* akhir giliran: efek tertunda dari serangan lawan ("Pada akhir giliran lawan berikutnya, ...") */
async function endTurnFx(sd){const S=G[sd],es=S.discard.filter(x=>x.k==='energy');if(S.active&&es.length&&tOps(S.active,'endAtt').length){const r=await ask(sd,'cards',{title:`${cname(S.active.card)}: pilih 1 Energi Dasar dari Trash untuk dipasang`,cards:es,all:S.discard,max:1,card:S.active.tool,okTx:'Pasang',pref:()=>1,from:'discard'});if(r.length)await fx('toolspot',tOps(S.active,'endAtt')[0].tl,S.active);r.forEach(e=>{rm(S.discard,e);S.active.en.push(e);fx('energy',S.active,e);log(`${who(sd)} memasang ${cname(e)} ke ${cname(S.active.card)}`)});fx('sync')}   // Jam Pasir Kekuatan
 for(const m of[...inPlay(S)]){const q=m.x&&m.x.doom;if(!q||q.tn!==S.tn)continue;m.x.doom=null;
  if(q.kind==='ctr'){m.dmg+=10*q.n;fx('hit',m.id,10*q.n,null,1);log(`${cname(m.card)} menerima ${q.n} Token Kerusakan (efek serangan sebelumnya)`)}
  else if(q.kind==='ko'){m.dmg=Math.max(m.dmg,maxHp(m));log(`${cname(m.card)} KO (efek serangan sebelumnya)`)}
  else{const act=S.active===m;discardMon(sd,m);fx('sync');log(`${cname(m.card)} dan semua kartunya dibuang ke Trash (efek serangan sebelumnya)`);if(act){if(!S.bench.length)return endGame(opp(sd));swapActive(sd,await ask(sd,'mon',{title:'Pilih Pokémon Cadangan yang maju',mons:S.bench,ctx:'promote',sd}))}}}
 await resolveKO()}
/* sesudah Energi dipasang dari tangan: efek serangan lawan pada Pokémon penerima */
async function afterAttach(sd,m){const S=G[sd],q=m.x&&m.x.enCtr;if(q&&q.tn===S.tn){m.dmg+=10*q.n;fx('hit',m.id,10*q.n,null,1);log(`${cname(m.card)} menerima ${q.n} Token Kerusakan (efek serangan lawan)`);await resolveKO()}
 if(m.x&&m.x.enEnd===S.tn&&!G.over){log('Giliran berakhir karena efek serangan lawan');S.endNow=1;if(!DEC[sd].bot)finishTurn()}}
/* Pokémon Basic masuk Cadangan di giliran sendiri (Reruntuhan Berbahaya) */
function benchPlaced(sd,m){const s=stOp('stBenchCtr');if(s&&G.cur===sd&&m.card.type!==s.not&&isBasic(m.card)){m.dmg+=10*s.n;fx('hit',m.id,10*s.n,null,1);log(`${cname(m.card)} menerima ${s.n} Token Kerusakan (Stadium)`)}}
/* pemicu saat Pokémon Bertarung terkena damage serangan lawan: Tool & Energi Spesial */
async function onHitFx(def,defSd,att,d){const asd=opp(defSd),D=G[defSd],A=G[asd];
 for(const s of[...tOps(def,'onHit'),...enOps(def,'onHit')]){if(s.o&&!ownerIs(def.card,s.o))continue;if(s.weakMatch&&!isT(att,def.card.weak)||s.minD&&d<s.minD||s.byMega&&!att.card.mega||s.notMega&&def.card.mega)continue;
  if(s.tl&&(!s.moveAtkEn||att.en.length&&A.bench.length)){await fx('settle');await fx('toolspot',s.tl,def,s.ctr&&att)}
  if(s.draw){const n=await drawShow(defSd,s.draw);log(`${cname(def.card)}: ${who(defSd)} mengambil ${n} kartu`)}
  if(s.ctr){await fx('settle');att.dmg+=10*s.ctr;fx('hit',att.id,10*s.ctr,null,1);log(`${cname(def.card)}: ${cname(att.card)} menerima ${s.ctr} Token Kerusakan`)}
  if(s.status){await fx('settle');if(s.status==='poison')att.poison=1;else if(s.status==='burn')att.burn=1;else setSp(att,asd,s.status);fx('sync')}
  if(s.moveAtkEn&&att.en.length&&A.bench.length){const[e]=await chooseEn(defSd,att,1,`Pilih 1 Energi ${cname(att.card)} untuk dipindah`,def.tool),t=await ask(defSd,'mon',{title:'Pindahkan 1 Energi penyerang ke Pokémon Cadangan lawan',mons:A.bench,ctx:'target',sd:asd,pref:x=>-x.en.length});att.en.splice(att.en.indexOf(e),1);t.en.push(e);fx('sync');log(`Energi ${cname(att.card)} dipindah ke ${cname(t.card)}`)}
  if(s.discard&&s.tl){dropTool(defSd,def,s.tl);log(`${cname(s.tl)} dibuang ke Trash`);fx('sync')}}}
/* pengurangan Kartu Point yang diambil lawan (Tool pemilik tertentu / Energi Legasi 1x per permainan) */
function prizeCut(m,sd){let n=0;for(const s of tOps(m,'prizeMinus'))if(ownerIs(m.card,s.o))n++;
 for(const s of enOps(m,'prizeMinus'))if(!s.once||!G[sd].legacyUsed){n++;if(s.once)G[sd].legacyUsed=1}return Math.min(1,n)}
/* Bot: Tool/Energi Spesial hanya ke Pokémon yang cocok syaratnya (pemilik, nama, tipe, Terastal) */
const fitFor=(c,m)=>!(c.g||[]).some(s=>(s.o&&s.op!=='onHit'||s.op==='onlyOwner')&&!ownerIs(m.card,s.o)||s.name&&m.card.n!==s.name||s.ht&&m.card.type!==s.ht||s.tera&&!m.card.tera||s.op==='hpUp'&&s.t&&m.card.type!==s.t);
async function onKOFx(m,sd){for(const s of tOps(m,'onKO'))if(s.search)await genSearch(sd,m.tool,{n:s.search,what:'any'})}
async function onAttachFx(sd,c,m){const S=G[sd];for(const s of c.g||[]){
 if(s.op==='onlyOwner'&&!ownerIs(m.card,s.o)){m.en.splice(m.en.indexOf(c),1);S.discard.push(c);log(`${cname(c)} dibuang: hanya untuk Pokémon ${s.o}`);fx('sync');return}
 if(s.op==='onAttach'&&s.draw){const n=await drawShow(sd,s.draw);log(`${who(sd)} mengambil ${n} kartu (${cname(c)})`)}
 if(s.op==='onAttach'&&s.call&&m.card.type===s.t){const r=await pickDeck(sd,c,{title:`Pilih s/d ${s.call} Pokémon Basic ${TYPES[s.t][0]} untuk Cadangan`,pred:x=>isBasic(x)&&x.type===s.t,max:Math.min(s.call,bmax(sd)-S.bench.length),pref:x=>x.hp});r.forEach(x=>toBench(sd,x));await shuffleDeck(sd)}}}
/* ---------- deck acak dari seluruh pool yang didukung (Bot mode "acak"; cadangan bila deck berpola juara gagal disusun) ----------
   1 keluarga evolusi utama (semua tahapnya didukung) + 1 pendamping, Trainer staple & umum, Energi Dasar sesuai biaya serangan; selalu dicek legal() */
let FAMS=null,EVO=null;
const hasEvo=n=>(EVO||(EVO=new Set(Object.values(CARDS).map(c=>c.from).filter(Boolean)))).has(n);   // nama ini masih punya evolusi di seluruh CARDS, termasuk kartu yang efeknya belum didukung
function genFams(){if(FAMS)return FAMS;const P=Object.keys(CARDS).filter(k=>CARDS[k].k==='pokemon'&&!CARDS[k].hide),by={};P.forEach(k=>(by[CARDS[k].n]=by[CARDS[k].n]||[]).push(k));
 FAMS=[];for(const k of P){const c=CARDS[k];if(c.only||hasEvo(c.n)||c.stage===0&&!(c.prize>1||c.hp>=110))continue;const ch=[k];let cur=c,ok=1;   // lini utuh saja: Dreepy-Drakloak tanpa Dragapult bukan lini
  while(cur.stage>0){const pre=by[cur.from];if(!pre){ok=0;break}const pk=pre.find(x=>CARDS[x].stage===cur.stage-1);if(!pk){ok=0;break}ch.unshift(pk);cur=CARDS[pk]}
  if(ok&&c.atk.some(a=>a.dmg>=60||a.g))FAMS.push(ch)}
 return FAMS}
/* Energi deck mengikuti Pokémon-nya. Tipe = huruf biaya serangan selain ✱ */
let BEN=null;
function basicEn(){if(BEN)return BEN;const EN=BEN={};for(const k of Object.keys(CARDS)){const c=CARDS[k];if(c.k==='energy'&&c.t&&!c.hide&&(!EN[c.t]||!/^h/.test(k)))EN[c.t]=k}return EN}
/* tipe Energi deck (Set ts) sesudah Pokémon c masuk; null = butuh lebih dari cap tipe. Serangan utama = serangan terakhir dan serangan ber-damage terbesar
   (FMC Haxorus damage-nya 0 tapi itu serangan andalannya). lini: tipe Pokémon itu sendiri juga harus ada, jadi lini Seaking {Air} tidak masuk deck Daun hanya karena serangannya ✱ */
function enSet(c,ts,cap,lini){const s=new Set(ts),mx=Math.max(0,...c.atk.map(a=>a.dmg||0));c.atk.forEach((a,i)=>{if(i===c.atk.length-1||(a.dmg||0)>=mx)for(const t of a.cost)if(t!=='C')s.add(t)});
 if(lini&&basicEn()[c.type])s.add(c.type);return s.size<=cap?s:null}
/* serangan terkuat semua ✱: tipe Energi dari serangan lain, lalu tipe Pokémon di deck, kalau tidak ada baru acak */
function anyTy(L){const EN=basicEn(),ms=Object.keys(L).map(k=>CARDS[k]).filter(isMon),at=ms.flatMap(c=>c.atk.flatMap(a=>[...a.cost].filter(t=>EN[t]))),ty=at.length?at:ms.map(c=>c.type).filter(t=>EN[t]),all=Object.keys(EN);return ty.length?ty[rnd(ty.length)]:all[rnd(all.length)]}
/* bagi E Energi Dasar ke tipe ts sebanding pemakaian di serangan Pokémon L; false = ada tipe yang dapat kurang dari 3 */
function fillEn(L,ts,E){const EN=basicEn(),need={};ts=[...ts];if(!ts.length)ts=[anyTy(L)];
 for(const k of Object.keys(L)){const c=CARDS[k];if(isMon(c))for(const a of c.atk)for(const t of a.cost)if(ts.includes(t))need[t]=(need[t]||0)+L[k]}
 ts.sort((a,b)=>(need[b]||0)-(need[a]||0));const tot=ts.reduce((a,t)=>a+(need[t]||1),0),n=ts.map(t=>Math.max(3,Math.round(E*(need[t]||1)/tot)));
 for(let d=E-n.reduce((a,b)=>a+b,0);d;d+=d>0?-1:1)n[d>0?0:n.indexOf(Math.max(...n))]+=d>0?1:-1;   // selisih pembulatan: tambah ke tipe utama, kurangi dari yang terbanyak
 ts.forEach((t,i)=>{if(n[i]>0)L[EN[t]]=(L[EN[t]]||0)+n[i]});return ts.length===1||n.every(x=>x>=3)}
function buildGenDeck(fmt='std'){const F=genFams();if(!F.length)return null;
 const T=Object.keys(CARDS).filter(k=>{const c=CARDS[k];return isTrainer(c)&&!c.hide&&c.k!=='stadium'&&c.k!=='tool'&&!c.ace&&c.g&&!c.fossil});
 for(let tries=0;tries<25;tries++){const L={},q=(k,n)=>{if(!k||!CARDS[k])return;L[k]=Math.min(CARDS[k].k==='energy'?60:4,(L[k]||0)+n)};
  const hd=f=>CARDS[f[f.length-1]],main=F[rnd(F.length)],mt=enSet(hd(main),new Set(),9,1),ps=F.filter(f=>enSet(hd(f),mt,Math.max(2,mt.size),1)),part=ps[rnd(ps.length)]||main,ts=enSet(hd(part),mt,9,1);   // pendamping memakai tipe Energi yang sama, atau menambah 1 tipe
  main.forEach((k,i)=>q(k,main.length===1?3:[4,3,3][i]));if(part!==main)part.forEach((k,i)=>q(k,part.length===1?2:[3,2,2][i]));
  const st2=Object.keys(L).some(k=>CARDS[k].stage===2),small=Object.keys(L).some(k=>isBasic(CARDS[k])&&CARDS[k].hp<=70);
  q('ultra',4);q('boss',2);q('lillie',3);q('iris',2);q('stretcher',2);if(small)q('poffin',3);if(st2)q('candy',3);if(Math.random()<.6)q('prime',1);
  shuf([...T]).slice(0,4).forEach(k=>q(k,2));
  const E=Math.max(0,60-countDeck(L));if(E<8||!fillEn(L,ts,E))continue;
  if(countDeck(L)!==60||!legal(L,fmt).ok)continue;
  const top=[main,part].map(f=>CARDS[f[f.length-1]].ni).filter((v,i,a)=>a.indexOf(v)===i);return{L,name:top.join(' + ')}}
 return null}
/* ---------- Deck rekomendasi, Deck acak, racikan Bot: pola susunan semua list turnamen Limitless (META_POLA di js/decks-meta.js), Pokémon diacak ----------
   Pola = statistik berbobot peringkat, bukan cetakan satu list: bentuk lini (mis. 4-4-3, 2-2, Basic tunggal), jumlah per jenis Trainer/Energi menurut
   jumlah Pokémon, seberapa sering tiap Trainer dipakai (dibedakan deck dengan/tanpa lini Stage 2), dan jumlah tipe Energi Dasar.
   Pokémonnya acak tapi masuk akal: lini evolusi utuh (genFams), Basic tunggal hanya yang tidak berevolusi. Trainer yang syaratnya tak cocok dilewati (fitsDeck). */
const TXT={Daun:'G',Api:'R',Air:'W',Listrik:'L',Psychic:'P',Petarung:'F',Kegelapan:'D',Logam:'M',Naga:'N',Bening:'C'};
function fitsDeck(c,L,ts){const ms=Object.keys(L).map(k=>CARDS[k]).filter(isMon),has=f=>ms.some(f),tx=c.tx||'',anti=(c.g||[]).find(s=>['stHp','stTeraCost','stNoAb'].includes(s.op));
 if(anti)return !(anti.op==='stHp'&&anti.n<0&&has(m=>m.stage===anti.stage)||anti.op==='stTeraCost'&&has(m=>m.tera)||anti.op==='stNoAb'&&has(m=>m.type===anti.t&&m.ab));   // Stadium yang merugikan Pokémon sendiri
 const o=(tx+' '+c.n).match(/(?:Pokémon|kata) (Tim Roket|Hop|Lillie|Steven|Cynthia|Ethan|Marnie|Arvin|Erika|Misty|Dafin|Mistika|Brock)\b/);
 if(o&&!has(m=>m.n.includes('<'+o[1]+'>'))||/Tim Roket/.test(c.n)&&!has(m=>m.n.includes('<Tim Roket>')))return false;
 if(/Stage 2/.test(tx)&&!has(m=>m.stage===2)||/Terastal/.test(tx)&&!has(m=>m.tera)||/Evolusi Mega/.test(tx)&&!has(m=>m.mega)||/Pokémon Evolusi/.test(tx)&&!has(m=>m.stage>0))return false;
 if(/Pokémon \{ex\} dari Deck/.test(tx)&&!has(rule)||/HP ≤70|HP 70 atau kurang/.test(tx)&&!has(m=>isBasic(m)&&m.hp<=70)||/tanpa Rule Box|selain Pokémon yang memiliki Peraturan/.test(tx)&&!has(m=>!rule(m)))return false;
 const t=c.k==='stadium'?null:tx.match(/(?:Pokémon|Energi Dasar) \{(Daun|Api|Air|Listrik|Psychic|Petarung|Kegelapan|Logam|Naga|Bening)\}/);
 return !(t&&!(ts&&(c.k==='senergy'||/^Energi/.test(t[0]))?ts.has(TXT[t[1]]):has(m=>m.type===TXT[t[1]]))||c.k==='tool'&&/Racun/.test(tx)&&!has(m=>m.atk.some(a=>/Racun/.test(a.tx||''))))}
/* Pokémon yang saling mendukung: syarat(k) membaca teks Ability & serangan kartu k dan mengembalikan kebutuhannya dari sisi sendiri, p = [{ab, ...}]:
   f(m) = Pokémon yang cocok ada di deck (n = jumlah lembar minimal), t = tipe Energi Dasar, nm = kartu bernama itu, ks = kondisi khusus yang ditimbulkan Pokémon lain. ab: syarat Ability, tanpa itu Ability-nya mati.
   rugi(m) = Pokémon sendiri yang dirugikan Ability ini; bantu = nilai Ability yang mengambil kartu atau memasang Energi (acc = tipenya) */
const SYR={},OWN='Hop|Steven|Cynthia|Ethan|Marnie|Arvin|Erika|Misty|Mistika|Tim Roket|Lillie|Brock|Dafin|N',KST='Racun|Luka Bakar|Tidur|Pusing|Lumpuh',polos=n=>n.replace(/[<>]/g,''),
 GRP=new RegExp(`(?<!selain )Pokémon (?:(${OWN})|(Terastal|Futur|Purba|Evolusi Mega|Evolusi|Basic|Stage [12]))?(?: ?\\{ex\\})?(?: ?tipe)?(?: ?\\{(\\p{L}+)\\}(?: (?:atau|dan) \\{(\\p{L}+)\\})?)?(?:(?!lawan|Pokémon)[^.,()]){0,45}?(?:sendiri|di Cadangan(?! kedua)|di antaranya)`,'gu'),
 JNS={Terastal:m=>!!m.tera,Futur:m=>m.tag==='futur',Purba:m=>m.tag==='purba','Evolusi Mega':m=>!!m.mega,Evolusi:m=>m.stage>0,Basic:m=>m.stage===0,'Stage 1':m=>m.stage===1,'Stage 2':m=>m.stage===2};
let NMK=null;
function syarat(k){if(SYR[k])return SYR[k];const c=CARDS[k],R=SYR[k]={p:[],rugi:null,bantu:1,acc:null};
 NMK=NMK||new RegExp(`(?<!selain |\\p{L})(${[...new Set(Object.values(CARDS).filter(x=>!x.hide&&x.n.length>3&&x.n!=='Tukar Pokémon').map(x=>polos(x.n)))].sort((a,b)=>b.length-a.length).map(n=>n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')})( \\{ex\\})?(?!\\p{L})`,'gu');
 for(const[tx,ab]of[[c.ab&&c.ab.tx,1],...c.atk.map(a=>[a.tx,0])])if(tx){
  for(const m of tx.matchAll(GRP)){const[,o,j,t1,t2]=m,erat=!!o||/Tera|Futur|Purba|Mega/.test(j||''),ts=[t1,t2].filter(Boolean).map(t=>TXT[t]);if(!o&&!j&&!t1)continue;
   R.p.push({ab,erat,n:2*((tx.slice(m.index).match(/^[^.]*jumlahnya (\d+) atau lebih/)||[])[1]||0),f:x=>(!o||ownerIs(x,o))&&(!j||JNS[j](x))&&(!ts.length||ts.includes(x.type))})}
  const en=[...new Set([...tx.matchAll(/Energi (?:Dasar )?\{(\p{L}+)\}/gu)].map(m=>TXT[m[1]]).filter(t=>t&&t!=='C'))];if(ab&&en.length&&!/lawan mengenakan/.test(tx))R.p.push({ab,t:en});
  for(const[,n,ex]of tx.matchAll(NMK)){const nm=n+(ex?' ex':'');if(nm!==polos(c.n))R.p.push(tx.includes('evolusi dari '+n)?{ab,f:x=>x.from===n&&rule(x)}:{ab,nm})}
  const ks=!/menjadi/.test(tx)&&tx.match(new RegExp(`kondisi (${KST})`));if(ks)R.p.push({ab:0,ks:ks[1]});
  if(!ab)continue;
  if(/kedua pemain/.test(tx)&&/tidak memiliki Ability|letakkan .*Token Kerusakan/.test(tx))R.rugi=m=>m.ab&&m.n!==c.n&&(/Peraturan/.test(tx)?rule(m)&&m.tag!=='futur':/Stage 2/.test(tx)?m.stage===2:!/itu sendiri KO/.test(tx)||/Pokémon ini KO jika/.test(m.ab.tx));
  if(/Ambil .*Deck|tambahkan ke Kartu Pegangan/.test(tx))R.bantu=1.6;if(/Energi Dasar/.test(tx)&&/kenakan/.test(tx)){R.acc=en;R.bantu=2}}
 return R}
const BSM={},bisaMain=nm=>BSM[nm]??(BSM[nm]=Object.values(CARDS).some(c=>!c.hide&&polos(c.n)===nm&&!isMon(c))),   // kartu Trainer/Energi bernama nm (Pokémon bernama nm harus ada di deck)
 penuhi=(s,L,ET,ketat)=>{const M=Object.keys(L).filter(k=>isMon(CARDS[k]));return s.f?s.n?M.reduce((a,k)=>a+(s.f(CARDS[k])?L[k]:0),0)>=s.n:M.some(k=>s.f(CARDS[k])):s.t?s.t.some(t=>ET.has(t)):s.ks?M.some(k=>[CARDS[k].ab,...CARDS[k].atk].some(a=>a&&a.tx&&new RegExp('menjadi[^.]*'+s.ks).test(a.tx))):(ketat?Object.keys(L):M).some(k=>polos(CARDS[k].n)===s.nm)||!ketat&&bisaMain(s.nm)},   // ketat: deck sudah jadi, kartu bernama itu harus benar-benar ada
 rugiDeck=L=>{const M=Object.keys(L).filter(k=>isMon(CARDS[k]));return M.some(k=>{const r=syarat(k).rugi;return r&&M.some(x=>r(CARDS[x]))})},
 mati=(L,ET,ketat)=>Object.keys(L).filter(k=>isMon(CARDS[k])&&syarat(k).p.some(s=>s.ab&&!penuhi(s,L,ET,ketat)));   // Pokémon yang syarat Ability-nya tidak ada di deck
/* bobot undian keluarga f (erat = kelompok sempit: pelatih, Terastal, Futur, Purba, Mega; n lembar tiap tahap) untuk deck L: menutup kebutuhan yang sudah ada > sekelompok > biasa > Ability-nya sendiri mati */
function cocok(f,n,L,ET){const X={...L};f.forEach((k,i)=>X[k]=(X[k]||0)+n[i]);let w=1;
 for(const k of f){const s=syarat(k);for(const p of s.p)w*=penuhi(p,X,ET)?p.f&&penuhi({f:p.f},L,ET)?p.erat?6:2:1:p.ab?.04:.5;if(!s.acc||!s.acc.length||s.acc.some(t=>ET.has(t)))w*=s.bantu}
 for(const k of Object.keys(L))if(isMon(CARDS[k]))for(const p of syarat(k).p)if(!p.t&&!(p.nm&&bisaMain(p.nm))&&f.some(x=>p.f?p.f(CARDS[x]):p.nm?polos(CARDS[x].n)===p.nm:penuhi(p,{[x]:1},ET)))w*=penuhi(p,L,ET)?p.erat?6:2:p.ab?25:5;
 return Math.min(rugiDeck(X)?w*.02:w,200)}
/* keluarga evolusi di deck yang sedang disusun: [[Basic, Stage 1, ...]], memakai kartu yang sudah ada; tahap yang belum ada diisi dari lini yang paling cocok */
function liniku(cur,F){const R=[],done=new Set(),U=Object.keys(cur).filter(k=>isMon(CARDS[k])),sama=k=>U.find(u=>CARDS[u].n===CARDS[k].n)||k;
 for(const k of U.sort((a,b)=>CARDS[b].stage-CARDS[a].stage)){if(done.has(k))continue;let f=shuf(F.filter(f=>f.includes(k))).sort((a,b)=>b.filter(x=>cur[x]).length-a.filter(x=>cur[x]).length)[0];
  if(!f){f=[k];for(let c=CARDS[k];c.stage>0;c=CARDS[f[0]]){const p=Object.keys(CARDS).find(x=>!CARDS[x].hide&&CARDS[x].n===c.from);if(!p)break;f.unshift(p)}}
  f=f.map(sama);f.forEach(x=>done.add(x));R.push(f)}
 return R}
/* awal = kartu yang sudah dipilih pemain (Lengkapi otomatis): tidak pernah dikurangi, hanya ditambah menurut pola yang sama. gaya(f) = bobot lini f menurut cara main pemain (gayaMain) */
function buildRecDeck(fmt='std',awal=null,gaya=null){const M=typeof META_POLA==='undefined'?null:META_POLA,F=genFams();if(!M||!F.length)return null;
 const pick=a=>{let r=Math.random()*a.reduce((s,x)=>s+x[x.length-1],0);for(const x of a)if((r-=x[x.length-1])<=0)return x;return a[a.length-1]};   // acak berbobot; bobot = elemen terakhir
 const techs=Object.keys(CARDS).filter(k=>isBasic(CARDS[k])&&!CARDS[k].hide&&!CARDS[k].fossil&&!hasEvo(CARDS[k].n)&&!CARDS[k].evo),   // Basic tunggal: hanya yang memang tidak berevolusi (Abra sendirian tanpa Kadabra bukan tech; evo = spesiesnya berevolusi walau kartu evolusinya tidak ada, mis. Cyndaquil)
  trs=Object.keys(M.tr).filter(k=>CARDS[k]&&!CARDS[k].hide);   // Trainer & Energi Spesial, urut dari yang paling sering dipakai
 for(let tries=0;tries<160;tries++){let cap=pick(M.et)[0],ET=new Set();const L={...awal},names=new Set(Object.keys(L).map(k=>CARDS[k].n)),q=(k,n)=>{if(n>0){L[k]=(L[k]||0)+n;names.add(CARDS[k].n)}},muat4=(k,n)=>q(k,Math.min(n,4-Object.keys(L).reduce((a,x)=>a+(CARDS[x].n===CARDS[k].n?L[x]:0),0))),free=k=>!names.has(CARDS[k].n),lines=[];let ok=true;
  const lini=awal?liniku(awal,F):[],byk=(a,n)=>a.filter(x=>x.length===n).length;let pola;
  const sh=gaya?M.sh.map(([s,b])=>[s,b*gaya.tahap(s.split(' ')[0].split('-').length)]):M.sh;for(let i=0;i<20;i++){pola=pick(sh)[0].split(' ').map(x=>x.split('-').map(Number));if([1,2,3].every(n=>byk(pola,n)>=byk(lini,n)))break}   // pola yang punya tempat untuk lini pemain
  for(const f of lini){const ada=Math.max(...f.map(k=>L[k]||0)),i=pola.map((s,i)=>[i,s.length===f.length?Math.abs(s[0]-ada):99]).sort((a,b)=>a[1]-b[1])[0],s=i&&i[1]<99?pola.splice(i[0],1)[0]:(pola.pop(),null);   // lini pemain menempati satu tempat di pola; tahap yang kurang ditambah
   if(f.length>1)f.forEach((k,j)=>muat4(k,(s?s[j]:L[k]?0:Math.min(ada,3))-(L[k]||0)));ET=enSet(CARDS[f[f.length-1]],ET,9,1);lines.push(f)}
  if(awal)for(const k in awal)if(CARDS[k].k==='energy'&&CARDS[k].t)ET.add(CARDS[k].t);
  cap=Math.max(cap,ET.size);
  for(const s of pola){if(s[0]<s[1])[s[0],s[1]]=[s[1],s[0]];   // lini acak butuh Basic sebanyak Stage 1-nya (di data ada 3-4 karena Ability Stage 1 tertentu)
   const fam=s.length>1||s[0]>=3,ab=Math.random()<M.tech[0],rb=Math.random()<M.tech[1];   // lini (atau Basic penyerang 3-4 lembar) vs Basic tunggal
   const cp=fam?cap:ET.size||1,muat=k=>enSet(CARDS[k],ET,cp,fam);   // tipe Energi Dasar: lini boleh menambah tipe sampai batas dari data (META_POLA.et); Basic tunggal harus bisa menyerang dengan tipe yang sudah ada
   let pool=fam?F.filter(f=>f.length===s.length&&f.every(free)&&muat(f[f.length-1])):techs.filter(k=>free(k)&&!!CARDS[k].ab===ab&&(CARDS[k].prize>1)===rb&&muat(k)).map(k=>[k]);
   if(!fam&&!pool.length)pool=techs.filter(k=>free(k)&&!!CARDS[k].ab===ab&&muat(k)).map(k=>[k]);
   if(!pool.length){ok=false;break}const f=pick(pool.map(f=>[f,(lines.length?cocok(f,s,L,muat(f[f.length-1])):1)*(gaya&&fam?gaya(f):1)]))[0];f.forEach((k,j)=>q(k,s[j]));ET=muat(f[f.length-1]);if(fam)lines.push(f)}
  if(!ok||!lines.length||countDeck(L)>60)continue;
  if(!ET.size)ET.add(anyTy(L));
  if(tries<100&&(rugiDeck(L)||mati(L,ET).length))continue;   // ada Ability yang mati atau merugikan sendiri: undi ulang. Yang tidak bisa dipenuhi (mis. kartu pilihan pemain) dilepas dulu, Energi yang tidak cocok paling akhir
  const nP=countDeck(L),cv=pick(M.cnt[Object.keys(M.cnt).sort((a,b)=>Math.abs(a-nP)-Math.abs(b-nP))[0]]),s2=+Object.keys(L).some(k=>CARDS[k].stage===2),punya=f=>Object.keys(L).reduce((a,k)=>a+(f(CARDS[k])?L[k]:0),0),KD=['supporter','item','tool','stadium','senergy'],enD=punya(c=>c.k==='energy'),sisa=KD.map((kd,i)=>Math.max(0,cv[i]-punya(c=>c.k===kd)));let ace=punya(c=>c.ace);
  if(awal)for(const jatah=Math.max(0,60-countDeck(L)-Math.max(0,cv[5]-enD));sisa.reduce((a,b)=>a+b,0)>jatah;)sisa[sisa.indexOf(Math.max(...sisa))]--;   // jumlah per jenis: dari list yang jumlah Pokémonnya paling dekat
  for(const s of Object.keys(L).filter(k=>isMon(CARDS[k])).flatMap(k=>syarat(k).p))if(s.ab&&s.nm&&!penuhi(s,L,ET,1)){const k=Object.keys(CARDS).find(k=>polos(CARDS[k].n)===s.nm&&!isMon(CARDS[k])&&!CARDS[k].hide&&FORMATS[fmt].ok(CARDS[k])),i=k?KD.indexOf(CARDS[k].k):-1;
   if(i>=0&&!(CARDS[k].ace&&ace)){const n=CARDS[k].ace?1:Math.min(3,awal?sisa[i]:3);muat4(k,n);sisa[i]=Math.max(0,sisa[i]-n);if(CARDS[k].ace)ace=1}}   // kartu yang disebut Ability (mis. Lokasi Festival) masuk lebih dulu
  KD.forEach((kd,i)=>{let left=sisa[i];const cand=trs.filter(k=>CARDS[k].k===kd&&fitsDeck(CARDS[k],L,ET)),bisa=k=>free(k)&&!(CARDS[k].ace&&ace),
    isi=k=>{const n=Math.min(left,CARDS[k].ace?1:M.tr[k][2]);q(k,n);left-=n;if(CARDS[k].ace)ace=1};
   for(const k of trs)if(L[k]&&CARDS[k].k===kd&&!CARDS[k].ace){const n=L[k];muat4(k,Math.min(left,M.tr[k][2]-n));left-=L[k]-n}   // Trainer pilihan pemain digenapkan ke jumlah yang lazim
   for(const k of cand)if(left>0&&bisa(k)&&Math.random()<M.tr[k][s2])isi(k);   // tiap kartu ikut menurut tingkat pemakaiannya
   while(left>0){const r=cand.filter(bisa).map(k=>[k,M.tr[k][s2]+.001]);if(!r.length)break;isi(pick(r)[0])}});   // sisa slot: undian berbobot tingkat pemakaian. Diisi berurutan, kartu teratas jenis kecil (Stadium) masuk ke hampir semua deck
  const E=60-countDeck(L);if(E<0||(!awal||tries<150)&&(E+enD<3||E+enD>22))continue;
  if(E)fillEn(L,ET,E);if((!awal||tries<150)&&[...ET].some(t=>punya(c=>c.k==='energy'&&c.t===t)<3))continue;   // Energi Dasar hanya tipe yang dipakai serangan Pokémon di deck
  if(countDeck(L)!==60||!legal(L,fmt).ok||tries<100&&mati(L,ET,1).length)continue;
  return{L,name:lines.slice(0,2).map(f=>CARDS[f[f.length-1]].ni).join(' + '),utama:lines[0]}}
 return null}
/* ---------- gaya main: model kecil yang belajar dari riwayat pertandingan di perangkat ini ----------
   Tiap pertandingan menambah bobot ciri penyerang yang dipakai pemain (tipe, tahap, ex, biaya serangan terkuat); menang dihitung lebih berat daripada kalah.
   Bobot ciri = seberapa sering dipakai dibanding peluang undian acak, disusutkan ke 1 selama datanya sedikit (ALFA pertandingan semu) dan dibatasi 0,5-5, supaya rekomendasi tetap beragam. Dasarnya tetap pola Limitless:
   model hanya menggeser undian Pokémon di buildRecDeck. Catatan r: {h: 'p' menang | 'o' kalah | 'tie', s: {kunci kartu: jumlah serangan}} */
const GAYA_MIN=5,ALFA=5,ciri=c=>['t'+c.type,'s'+c.stage,c.prize>1?'ex':'biasa',(c.atk.reduce((a,b)=>(b.dmg||0)>=(a.dmg||0)?b:a,{cost:''}).cost.length<3)?'ringan':'berat'];
function gayaMain(R){const M=R.map(r=>[r,Object.keys(r.s).filter(k=>CARDS[k])]).filter(([,ks])=>ks.length),F=genFams();if(M.length<GAYA_MIN)return{n:M.length};
 const dasar={},pakai={},tb=(o,c,n)=>o[c]=(o[c]||0)+n;let N=0;for(const f of F)for(const c of ciri(CARDS[f[f.length-1]]))tb(dasar,c,1/F.length);
 for(const[r,ks]of M){const tot=ks.reduce((a,k)=>a+r.s[k],0),b=r.h==='p'?1.25:r.h==='o'?.75:1;N+=b;for(const k of ks)for(const c of ciri(CARDS[k]))tb(pakai,c,b*r.s[k]/tot)}
 const w=c=>Math.max(.5,Math.min(5,((pakai[c]||0)+ALFA*(dasar[c]||0))/((N+ALFA)*(dasar[c]||.01))));
 const bobot=f=>ciri(CARDS[f[f.length-1]]).reduce((a,c)=>a*(c[0]==='s'?1:w(c)),1);bobot.tahap=n=>w('s'+(n-1));   // tahap: menggeser undian bentuk lini, karena panjang lini ditentukan pola
 return{n:M.length,bobot}}
/* Lengkapi otomatis: deck pemain diteruskan sampai 60 kartu dengan pola turnamen; kalau polanya tidak muat (mis. 55 Trainer), cukup Pokémon Basic dan Energi */
function recommend(cur,fmt='std'){const A=Object.fromEntries(Object.entries(cur).filter(([,n])=>n));if(countDeck(A)>=60)return A;const d=buildRecDeck(fmt,A);if(d)return d.L;
 const L=A,ms=Object.keys(L).filter(k=>isMon(CARDS[k])),ts=ms.reduce((t,k)=>enSet(CARDS[k],t,9,1),new Set());if(!ms.some(k=>CARDS[k].stage===0)){const b=genFams().filter(f=>f.length===1&&(!ts.size||enSet(CARDS[f[0]],ts,ts.size)));L[b[rnd(b.length)][0]]=Math.min(4,60-countDeck(L))}
 const E=60-countDeck(L);if(E)fillEn(L,ts,E);return L}
