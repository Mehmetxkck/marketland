// ML10.7
import {show107,store107} from './Quest107.js';
import {QuestConfig} from '../config/QuestConfig.js';
import {available106,ring106} from '../config/Play106.js';
import './Hud106.css';
const root=import.meta.env.BASE_URL+'assets/';
const icons={customers:'products/fruit.webp',sales:'products/nuts.png',products:'products/vegetables.webp',expansions:'build-ui/rotate96.png',luxury:'shelves/kitap106-0.png',caught:'machines993/robot0.png',onlineOrders:'machines993/kiosk0.png',campaigns:'ui106/megafon.png',level:'shelves/sut106-0.png',daily_products:'shelves/icecek106-0.png',daily_customers:'products/bread.webp',daily_sales:'shelves/et106-0.png',kiosk994:'machines993/kiosk0.png'};
const cards=[['product','instant-serve','Ürün Kartı'],['shopper','shopper','Müşteri Kartı'],['quick-delivery','quick-delivery','Hızlı Teslimat Kartı']];
export function install106(s){
 const hud=document.createElement('div');
 hud.id='hud106';
 hud.innerHTML=`<nav aria-label="Görevler"><button aria-label="Önceki görevler">⌃</button><div></div><button aria-label="Sonraki görevler">⌄</button></nav>
 <aside><button class="cards106" title="Kartlar" aria-expanded="false"><img src="${root}ui106/kartlar.png" alt="Kartlar"></button>
 <div class="tray106"><button class="more107" title="Ürün kartı satın al" aria-label="Ürün kartı satın al">+</button>${cards.map(([id,file,label])=>`<button data-card="${id}" title="${label}"><img src="${root}classic-cards/${file}-card.png" alt="${label}"><b></b></button>`).join('')}</div>
 <button class="ad106"><img alt="Kampanya"></button></aside>
 <dialog class="task107"></dialog>`;
 document.body.append(hud);
 const $=sel=>hud.querySelector(sel),rail=$('nav div'),dlg=$('dialog'),ad=$('.ad106'),sys=s.questSystem;
 let rows=[],key='',selected;
 const slide=dir=>rail.scrollBy({top:dir*rail.clientHeight/3,behavior:'smooth'});
 $('nav>button').onclick=()=>slide(-1);
 $('nav>button:last-child').onclick=()=>slide(1);
 rail.onclick=e=>{
  const id=e.target.closest('button')?.dataset.quest;
  selected=rows.find(v=>v.q.id===id);
  if(!selected)return;
  show107(s,dlg,selected,refresh);
 };
 const toggle=open=>{
  $('.tray106').classList.toggle('open',open);
  $('.cards106').setAttribute('aria-expanded',String(open));
  $('.tray106').inert=!open;
 };
 $('.more107').onclick=()=>{toggle(false);store107(s,dlg)};
 toggle(false);
 $('.cards106').onclick=()=>toggle(!$('.tray106').classList.contains('open'));
 $('.tray106').onclick=e=>{
  const id=e.target.closest('button')?.dataset.card;
  if(id){toggle(false);document.getElementById(id+'-card-button')?.click()}
 };
 ad.onclick=()=>{toggle(false);s.advertisingSystem.ui.toggle()};
 function refresh(){
  sys.checkDailyReset();
  rows=available106(sys,QuestConfig,s.economy.level);
  const next=rows.map(({q,daily})=>q.id+sys.isCompleted(q,daily)).join('|');
  if(next!==key){
   key=next;
   const pos=rail.scrollTop;
   rail.innerHTML=rows.map(({q,daily})=>`<button data-quest="${q.id}" title="${q.name}"><img src="${root}${q.steps?.[0][3]||icons[q.id]||icons[q.metric]||icons.products}" alt="${q.name}">${sys.isCompleted(q,daily)?'<b>✓</b>':''}</button>`).join('');
   rail.scrollTop=pos;
  }
  dlg.refresh107?.();
  const amounts=[s.deliveryCardSystem?.getAmount('product'),s.shopperCardSystem?.getAmount(),s.deliveryCardSystem?.getAmount('quickDelivery')];
  hud.querySelectorAll('[data-card] b').forEach((el,i)=>el.textContent='×'+(amounts[i]??0).toLocaleString('tr-TR'));
  const a=s.advertisingSystem,c=a.activeCampaign,t=a.getRemainingTime();
  const path=root+(c?'classic-panels/advertising/'+c.art+'.png':'ui106/megafon.png');
  if(ad.firstChild.getAttribute('src')!==path)ad.firstChild.src=path;
  ad.title=c?c.name+' · '+a.ui.formatTime(t)+' kaldı':'Kampanya Oluştur';
  ad.classList.toggle('running',!!c);
  ad.style.setProperty('--angle',360*ring106(t,c?.duration)+'deg');
 }
 const timer=s.time.addEvent({delay:350,loop:true,callback:refresh});
 s.events.once('shutdown',()=>{timer.remove();hud.remove()});
}
