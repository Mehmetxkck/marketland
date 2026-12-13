// ML10.2
import {rewards102} from '../systems/Rewards102.js';
import {getProduct} from '../data/ProductData.js';
import {resolveProductImage} from '../data/ProductImages.js';
import {FurnitureData} from '../data/FurnitureData.js';
import {productNameTR} from './ProductTurkish.js';
import {catalogTR} from './CatalogTR.js';
import './Online993.css';
const base=import.meta.env.BASE_URL+'assets/';
const fmt=n=>Number(n).toLocaleString('tr-TR');
const clock=n=>[Math.floor(n/3600),Math.floor(n/60)%60,n%60].map(v=>String(v).padStart(2,'0')).join(':');
const text=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function card(sys,m,o){
    const p=getProduct(o.type)??{name:o.type};
    const name=text(catalogTR(productNameTR(p)));
    const stock=sys.inventory.getStock(o.type);
    const img=resolveProductImage(o.type,p.productId);
    const art=FurnitureData[o.type]?.originalSprite||p.originalSprite;
    const url=img?base+'products/'+encodeURIComponent(img):art?base+'shelves/'+encodeURIComponent(art)+'.png':'';
    const done=o.status==='done', ready=o.prepaid994||stock>=o.quantity;
    return `<article><b>${name}</b>${url?'<img src="'+url+'" alt="">':''}<strong>${fmt(done||o.prepaid994?o.quantity:stock)}/${fmt(o.quantity)}</strong>
    <small>${done?'Teslim edildi':o.prepaid994?'Ayrılmış stok':'Depoda'}</small>
    <button data-id="${o.id}" data-act="${ready?'deliver':'supply'}" ${done?'disabled':''}>${done?'Tamamlandı':ready?'Teslim Et':'Tedarik Et'}</button>
    <footer><div><strong>Gelir</strong><br><span class="coin"></span>${fmt(o.revenue)}</div><div><strong>Ödül</strong><br><i class="like"></i> 1</div></footer></article>`;
}
export function open993(sys,m){
    if(!m?.active||!sys.getMachines().includes(m)||sys.dialog993?.open)return;
    const s=sys.scene;
    const d=document.createElement('dialog');
    sys.dialog993=d;
    d.id='online993';d.lang='tr';d.setAttribute('aria-label','Online Siparişler');
    d.style.setProperty('--art','url("'+base+'machines993/reference.webp")');
    const fit=()=>{d.style.zoom=Math.min(1,innerWidth/830,innerHeight/700)};fit();window.addEventListener('resize',fit);
    d.innerHTML='<section><button class="close" aria-label="Kapat">×</button><h1>Online Siparişler!</h1><header><div><i class="lisa"></i><span></span><p>Kalan süre <b></b></p></div><aside>Toplam Beğeni<i class="like"></i><b></b></aside></header><main></main><section class="gifts"><strong>Ödüller</strong><div></div></section><output aria-live="polite"></output></section>';
    document.body.append(d);
    const q=x=>d.querySelector(x);
    let last='',prev='';
    function update(){
        if(!m.active||!sys.getMachines().includes(m)){d.close();return}
        const likes=sys.statistics.completedOrders;
        const secs=Math.max(0,Math.ceil(((sys.statistics.end994||0)-Date.now())/1000));
        q('header p b').textContent=m.orders.length?clock(secs):'—';
        q('aside b').textContent=fmt(likes);
        const html=m.orders.map(o=>card(sys,m,o)).join('')||'<article class="next994">Yeni hedefler hazır. Pencereyi kapatıp kioskun üzerindeki mavi oka tıkla.<small>Ok tıklanana kadar süre başlamaz.</small></article>';
        if(last!==html){
            q('header div span').textContent=m.orders.length?'Ürünleri depoya gönder. 24 saat içinde online müşterilere teslim et ve beğeni kazan!':'Her turda üç farklı ürün teslim ederek sürpriz ödüller kazan!';
            q('main').innerHTML=html;last=html;
        }
        const claimed=sys.statistics.gift993??0;
        const first=Math.min(44,Math.floor(claimed/4)*4);
        const sig=likes+'/'+claimed;
        if(prev!==sig){
            q('.gifts div').innerHTML=[1,2,3,4].map((v,i)=>{
                const k=first+v,ready=k===claimed+1&&likes>=rewards102[k-1][0];
                return `<button data-gift="${k}" ${ready?'':'disabled'}><i class="${i===3?'mystery':'gift'}"></i>${k<=claimed?'Alındı':ready?'Ödülü al':fmt(rewards102[k-1][0])+' beğeni'}</button>`;
            }).join('');prev=sig;
        }
    }
    d.onclick=e=>{
        const b=e.target.closest('button');
        if(e.target===d||b?.classList.contains('close')){d.close();return}
        if(!b||b.disabled)return;
        const k=Number(b.dataset.gift);
        if(k)q('output').textContent=sys.reward(k);
        else{
            const o=m.orders.find(a=>a.id===Number(b.dataset.id));
            if(!o||o.status!=='pending')return;
            if(b.dataset.act==='supply'){
                const f=sys.placement.items.find(f=>f.data?.capacity>0&&sys.inventory.getFurnitureStorageKey(f)===o.type);
                if(!f){q('output').textContent='Önce bu ürünün reyonunu İnşa menüsünden yerleştir.';return}
                d.close();s.productUI.openForFurniture(f);return;
            }
            q('output').textContent=sys.send(m,o.id)?'Teslim edildi. +1 beğeni':'Süreyi ve depodaki ürün miktarını kontrol et.';
        }
        update();
    };
    const timer=setInterval(update,300);
    const close=()=>d.close();
    s.events.once('shutdown',close);
    d.onclose=()=>{window.removeEventListener('resize',fit);clearInterval(timer);s.events.off('shutdown',close);d.remove();if(sys.dialog993===d)sys.dialog993=null};
    d.showModal();update();
}


