// ML10.8

import {QuestConfig} from '../config/QuestConfig.js';
import {step107,pack107} from '../config/Play107.js';
import './Quest107.css';
const root=import.meta.env.BASE_URL+'assets/';
const fmt=v=>v.toLocaleString('tr-TR');
const img=file=>'<img src="'+root+file+'" alt="">';
const close='<button data-close aria-label="Kapat">×</button>';
function mount(d,content){
 d.refresh107=null;
 d.innerHTML=close+content;
 d.querySelector('[data-close]').onclick=()=>d.close();
 if(!d.open)d.showModal();
}
function guide(s,[kind,,,art,type],q){
 const item=s.placement.items.find(i=>i.type===type);
 if(['anyQuick','quick'].includes(kind)&&s.deliveryCardSystem.delivery?.orders?.some(o=>(kind==='anyQuick'||o.type===type)&&o.status==='delivering')){
  document.getElementById('quick-delivery-card-button')?.click();
 }else if(['fill','quick','anyQuick'].includes(kind)&&item){
  if(s.buildSystem.active||s.buildSystem.pending)s.buildSystem.finishBuildMode();
  s.productUI.openForFurniture(item);
 }else if(type||['luxury','expansions'].includes(q.metric)){
  const b=s.buildUI;
  s.buildSystem.requestBuildMode();
  b.mode='build';b.category=type?'displays':q.metric==='luxury'?'decoration':'expand';
  const index=b.getEntries().findIndex(([id])=>id===type);
  b.page=Math.max(0,Math.floor(index/b.pageSize));b.refresh();
  if(type){
   const card=b.panel.querySelector('[data-buy="'+type+'"]');
   card?.animate?.([{outline:'4px solid #ffda2b'},{outline:'4px solid transparent'}],{duration:800,iterations:5});
   s.showMessage('İnşa menüsünden '+shelfName(q,type)+' reyonunu yerleştir.');
  }
 }else if(kind==='cards')document.getElementById('shopper-card-button')?.click();
 else if(q.metric==='campaigns')s.advertisingSystem.ui.toggle();
 else if(q.id==='kiosk994'&&s.economy.level>=10)s.showMessage('Görev ekranında ödülü al.');
 else s.showMessage(kind==='feedback'?'Görüşünü öğrenmek için bir müşteriye dokun.':q.description);
}
const shelfName=(q,type)=>({'product:fresh_fruit':'meyve',fruit:'sebze',books:'kırtasiye',icecek106:'içecek',ice107:'dondurma',et106:'şarküteri'})[type]||q.name.replace(/ 1$/,'');
export function show107(s,d,{q,daily,extra},refresh){
 const sys=s.questSystem;
 d.classList.toggle('list108',q.name.startsWith('Alışveriş Listesi'));
 const fallback=document.querySelector('[data-quest="'+q.id+'"] img')?.src;
 const steps=q.steps||[['normal',q.description,q.target]];
 const rewards=(!q.coins&&!q.xp)?img('machines993/kiosk0.png')+' E-Ticaret Kiosku':
 img('icons/coin.png')+fmt(q.coins)+' Jeton '+img('icons/xp-star.png')+fmt(q.xp)+' XP'+(q.cards?img('classic-cards/shopper-card.png')+q.cards+' Alışveriş Kartı':'');
 mount(d,`<header><div class="lisa107"></div><h2>${q.name}</h2><p>${q.description}</p></header>
 <section>${steps.map(([kind,text,target,art],i)=>`<article>${art?img(art):'<img src="'+fallback+'" alt="">'}<span>${text}</span><strong></strong><button data-show="${i}">Göster</button></article>`).join('')}</section>
 <div class="reward107"><h3>Ödüller</h3>${rewards}</div>
 <footer>${q.skip?'<button data-skip>'+img('icons/cash.png')+q.skip+' &nbsp; Bitir</button>':''}<button data-ok>Tamam</button></footer>`);
 const ok=d.querySelector('[data-ok]'),skip=d.querySelector('[data-skip]');
 d.querySelectorAll('[data-show]').forEach(b=>b.onclick=()=>{d.close();guide(s,steps[b.dataset.show],q)});
 d.refresh107=()=>{
  if(!d.open)return;
  const done=sys.isCompleted(q,daily);
  d.querySelectorAll('article').forEach((a,i)=>{
   const n=q.steps?step107(s,steps[i]):sys.getProgress(q,daily);
   const completed=n>=steps[i][2];
   a.querySelector('strong').textContent=completed?'✓':n+'/'+steps[i][2];
   a.classList.toggle('done',completed);
  });
  ok.textContent=done?'Ödülü Al':'Tamam';
  if(skip){skip.hidden=done;skip.disabled=!s.economy.canAffordCash(q.skip)}
 };
 d.refresh107();
 function claim(paid){
  if(!d.open||sys.claimedQuests.has(q.id)||sys.claimedDaily.has(q.id))return;
  if(paid){
   if(!q.skip||sys.isCompleted(q,daily)||!s.economy.spendCash(q.skip))return;
   sys.claimedQuests.add(q.id);
   s.economy.earn(q.coins);s.economy.addXP(q.xp);
   if(q.cards)s.shopperCardSystem.addCards(q.cards);
  }else{
   if(extra)QuestConfig.quests.push(q);
   try{if(!sys.claimQuest(q.id,daily)){d.close();return}}
   finally{if(extra)QuestConfig.quests.splice(QuestConfig.quests.indexOf(q),1)}
  }
  s.saveSystem.save(false);
  mount(d,`<header><div class="lisa107"></div><h2>Tebrikler!</h2><p>“${q.name}” görevini tamamladın. Ödüllerin hesabına eklendi.</p></header>
   <section class="won107">${img('icons/coin.png')}${img('icons/xp-star.png')}</section>
   <div class="reward107"><h3>Kazandın</h3>${rewards}</div><footer><button data-end>Tamam</button></footer>`);
  d.querySelector('[data-end]').onclick=()=>d.close();refresh();
 }
 ok.onclick=()=>sys.isCompleted(q,daily)?claim(false):d.close();
 if(skip)skip.onclick=()=>{if(confirm(q.skip+' market banknotu harcayarak bu görevi bitirmek istiyor musun?'))claim(true)};
}
export function store107(s,d){
 d.classList.remove('list108');
 mount(d,`<header><div class="lisa107"></div><h2>Daha Fazla Kart Edin</h2><p>Ürün kartını kullanarak bir reyonu hemen doldurabilirsin.</p></header>
 <section><article>${img('classic-cards/instant-serve-card.png')}15 Ürün Kartı<strong>×${s.deliveryCardSystem.getAmount('product')}</strong></article></section>
 <div class="reward107"><h3>Fiyat</h3>${img('icons/cash.png')}5 Market Banknotu</div><footer><button data-buy-pack>Satın Al</button></footer>`);
 const buy=d.querySelector('[data-buy-pack]');
 buy.disabled=!s.economy.canAffordCash(5);
 if(buy.disabled)buy.textContent='Yetersiz banknot';
 buy.onclick=()=>{if(pack107(s)){d.close();s.showMessage('15 ürün kartı eklendi.')}};
}
