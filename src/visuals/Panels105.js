// ML10.6

import {titles105} from '../config/Play105.js';
import {catalogTR} from './CatalogTR.js';
import {getBuildShelfImage} from './BuildShelfImages.js';
import './Panels105.css';
const base=import.meta.env.BASE_URL+'assets/';
const image=(src,alt='')=>'<img draggable="false" src="'+base+src+'" alt="'+alt+'">';
const coin=image('icons/coin.png','jeton'),card=image('classic-cards/shopper-card.png','müşteri kartı');
const fmt=n=>n.toLocaleString('tr-TR');
const safe=s=>String(s??'').replace(/[<>&"']/g,'');
export function profile105(){
 return `<section class="profile105" role="dialog" aria-label="Müşteri bilgileri">
 <button id="close-customer-info" class="close105" aria-label="Kapat">×</button>
 <div class="inside105"></div>
 <button id="use-shopper-card" title="Bir müşteri kartıyla bütçeyi üç katına çıkar">${card} 1 &nbsp; Arttır</button>
 <footer><button disabled>Davet Et</button><button disabled>Hediye Gönder</button></footer></section>`;
}
export function refresh105(ui){
 const c=ui.customer;
 if(!c?.active)return;
 const key=[c.id,c.state,c.budget,c.basket.length,c.happiness,c.shopperCardUsed,c.isVIP,c.used105,ui.system.canUseCard(c),c.lastComplaint].join('|');
 if(ui.profileKey===key)return;
 ui.profileKey=key;
 const title=titles105[c.type.id]||safe(c.type.name);
 const msg=c.reason105||({waiting:'Kasada sıramı bekliyorum.',paying:'Alışverişimi tamamlıyorum.',unhappy:'Aradığımı bulamadım.',leaving:c.happiness>=70?'Bir dahaki sefere görüşürüz!':'Umarım bir dahaki sefere daha iyi olur.'})[c.state]||
 (c.shopperCardUsed?'Alışveriş kartı için teşekkürler! Yüksek bütçeyle alışveriş yapmak daha güzel!':c.used105?'Burada eğlenmek bütçemi artırdı!':c.basket.length?'Sanırım burayı sevmeye başladım!':'Bakalım bugün neler bulacağım.');
 const slots=Array.from({length:8},(_,k)=>{
  const entry=c.basket[k];
  if(!entry)return '<i></i>';
  const p=entry.product;
  const file=({bread:'bread.webp',bakery:'bread.webp',fruit:'fruit.webp',vegetables:'vegetables.webp',nuts:'nuts.png'})[entry.type]||p.image;
  const src=file&&/^[\w.-]+$/.test(file)?base+'products/'+file:getBuildShelfImage(entry.type,entry.shelf?.data||p);
  const label=safe(catalogTR(p.name||entry.type));
  return '<i title="'+label+' · '+fmt(p.sellPrice)+' jeton">'+(src?'<img src="'+src+'" alt="'+label+'">':label)+'</i>';
 }).join('');
 ui.panel.querySelector('.inside105').innerHTML=`<h2>${c.shopperCardUsed?'Bir Dost!':title}</h2><p>“${safe(msg)}”</p>
 <article class="portrait105 ${c.isVIP?'vip105':''}"><strong>${c.isVIP&&c.type.id==='student'?'Martha Scholar':title}</strong>
 ${c.isVIP?'<b>★ VIP</b>':''}${image('customers/four-directions/'+c.type.id+'-front-right.png',title)}
 <div>Toplam Bütçe</div><em>${coin} ${fmt(c.budget)}</em></article>
 <article class="basket105"><div>${slots}</div><b>Toplam</b><em>${coin} ${fmt(c.getBasketTotal())}</em></article>
 <aside>Bütçe Değişti:<div><i class="${c.shopperCardUsed?'on':''}" title="Müşteri kartı">${card}</i><i class="${c.used105?'on':''}" title="Eğlence bonusu +${c.used105||0}"><svg viewBox="0 0 64 64" width="80%"><path fill="#fabc25" stroke="#916327" stroke-width="3" d="M6 16l15 13L32 9l11 20 15-13-6 31H12zM13 52h38"/></svg></i><i class="on" title="Memnuniyet %${c.happiness}"><span class='speech106'>${c.happiness<65?'☹':'•••'}</span></i></div></aside>`;
 ui.panel.querySelectorAll('.basket105 img').forEach(img=>{img.onerror=()=>img.replaceWith(img.alt);});
 ui.panel.querySelector('#use-shopper-card').disabled=!ui.system.canUseCard(c);
}
export function level105(r){
 const row=(head,art,text)=>`<article><b>${head}</b>${art}<span>${text}</span></article>`;
 const list=r.unlocked.map(i=>({...i,url:getBuildShelfImage(i.type,{originalSprite:i.sprite})})).filter(i=>i.url);
 const unlock=list.length?list.map(i=>row('Açıldı','<img src="'+i.url+'" alt="">',safe(catalogTR(i.name)))).join(''):row('Kazandın',coin,fmt(r.bonus)+' Jeton');
 return `<section class="level105" role="dialog" aria-label="Seviye ${r.level}">
 <button class="close105" aria-label="Kapat">×</button><i class="host105"></i><i class="host105 right105"></i>
 <div class="stars105">★　　　　★</div>${image('classic-panels/level-up/cart.png')}
 <h2>Seviye<br>${r.level}</h2>
 <div class="prizes105">${row('Kazandın',image('classic-panels/level-up/cash.png'),'1 Market Banknotu')}${row('Kazandın',image('classic-cards/quick-delivery-card.png'),'3 Hızlı Teslimat Kartı')}${row('Kazandın',image('classic-cards/instant-serve-card.png'),'3 Ürün Kartı')}${unlock}</div>
 <button class="level-up-continue">Tamam</button></section>`;
}
