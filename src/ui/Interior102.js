import {frames102,frameList,asset102} from '../config/Surfaces102.js';
import {WallDecorationData as deco} from '../config/WallDecorationData.js';
import {getWallDecorationImage} from '../visuals/WallDecorationAssets.js';
import {wallLayout as layout,moveDoor,moveWindow,addWindow,canPlaceWallItem} from '../systems/WallLayout.js';
import {moveDecoration,purchaseDecoration,placeWall999,storeWall999} from '../systems/WallDecorationSystem.js';
import {getEntrance,getEntranceClearance} from '../utils/Isometric.js';
import {getWallSectionAt,getWallSectionPolygon} from '../utils/WallHitTest.js';
const keyOf=i=>i.type||i.model102||(i===layout.door?'door102_base':'window102_base');
const data=k=>frames102[k]||deco[k];
function url(k){
 if(k==='door102_base')return (import.meta.env?.BASE_URL??'/')+'assets/walls/door-closed.png';
 return frames102[k]?asset102(frames102[k].art):getWallDecorationImage(k);
}
export function framesUI(ui){
 const start=ui.page*ui.pageSize;
 return frameList(ui.category).slice(start,start+ui.pageSize).map(([k])=>frameCard(ui,k)).join('');
}
export function frameCard(ui,key,qty=0){
 const d=data(key);
 const stored=qty>0;
 const price=stored?'×'+qty:'<img src="'+import.meta.env.BASE_URL+'assets/icons/coin.png">'+d.price;
 const card=`<button class="cb-item reference-item" data-frame102="${key}" data-used102="${stored?1:0}" title="${d.name}"
 ${ui.build.active&&(stored||ui.build.economy.canAfford(d.price))?'':'disabled'}>
 <div class="cb-item-image"><img draggable="false" alt="${d.name}" src="${url(key)}"></div><div class="cb-price">${price}</div></button>`;
 return stored?`<div class="stored97">${card}<button type="button" class="sale97" data-wall-sale="${key}">Sat</button></div>`:card;
}
function allowed(s,d,t){
 if(!t)return false;
 const door=d.item===layout.door||frames102[d.key]?.kind==='doors';
 const target={side:t.side,position:2*t.section,width:2};
 if(!canPlaceWallItem(target,door?layout.door:d.item||null))return false;
 if(door&&getEntranceClearance(target).some(p=>s.placement.isOccupied(p.x,p.y)))return false;
 return true;
}
export function dropFrame(s,d,t,store=false){
 const bag=s.furnitureInventory,i=d.item,k=d.key,eco=s.economy;
 if(!s.buildSystem.active)return false;
 if(i&&i!==layout.door&&!layout.windows.includes(i)&&!layout.decorations.includes(i))return false;
 if(store){
    if(!i)return false;
    if(i===layout.door){
        if(!i.model102||!bag.add(i.model102))return false;
        delete i.model102;return true;
    }
    if(layout.windows.includes(i)){
        if(!bag.add(keyOf(i)))return false;
        layout.windows.splice(layout.windows.indexOf(i),1);return true;
    }
    return storeWall999(bag,i);
 }
 if(!allowed(s,d,t))return false;
 const pos=2*t.section,side=t.side;
 if(i){
    if(i===layout.door)return moveDoor(side,pos);
    if(layout.windows.includes(i))return moveWindow(i.id,side,pos);
    return moveDecoration(i.id,side,pos);
 }
 if(deco[k])return d.stored?placeWall999(bag,k,side,pos):purchaseDecoration(eco,k,side,pos);
 const model=frames102[k];
 if(!model)return false;
 const door=model.kind==='doors',old=layout.door.model102;
 if(door&&(old===k||(old&&bag.getQuantity(old)>=Number.MAX_SAFE_INTEGER)))return false;
 if(!(d.stored?bag.remove(k):eco.spend(model.price)))return false;
 if(door){
    if(old)bag.add(old);
    Object.assign(layout.door,{model102:k,side,position:pos});
 }else{
    if(!addWindow(side,pos)){
        if(d.stored)bag.add(k);else eco.earn(model.price);
        return false;
    }
    layout.windows.at(-1).model102=k;
 }
 return true;
}
export function pointerWorld(s,e){
 const r=s.game.canvas.getBoundingClientRect();
 return s.cameras.main.getWorldPoint?.((e.clientX-r.left)*s.scale.width/r.width,(e.clientY-r.top)*s.scale.height/r.height);
}
function contains(sprite,p){
 if(!sprite?.visible||!sprite.getBounds().contains(p.x,p.y))return false;
 const b=sprite.getBounds();
 const u=(p.x-b.x)/b.width,v=(p.y-b.y)/b.height;
 const tex=sprite.scene?.textures;
 if(!tex?.getPixelAlpha)return true;
 return tex.getPixelAlpha(Math.floor((sprite.flipX?1-u:u)*sprite.width),Math.floor(v*sprite.height),sprite.texture.key,sprite.frame?.name)>20;
}
export function furnitureAt(s,p){
 let result=null,depth=-Infinity;
 for(const item of s.placement.items){
    const art=item.originalShelfSprite||item.classicCheckoutSprite||item.art10||item.kiosk993;
    if(art&&art.depth>depth&&contains(art,p)){result=item;depth=art.depth}
 }
 return result;
}
function pick(s,p){
 if(furnitureAt(s,p))return null;
 const w=s.walls;
 for(const i of layout.decorations)if(contains(w.wallDecorationRenderer?.sprites.get(i.id),p))return i;
 if(contains(s.marketEntrance?.doorSprite,p))return layout.door;
 return layout.windows.find((i,j)=>contains(w.windowSprites?.[j],p));
}
export function install102(ui){
 const s=ui.build.scene,panel=ui.panel,canvas=s.game.canvas;
 const ctrl=new AbortController(),on=(k,f)=>window.addEventListener(k,f,{capture:true,signal:ctrl.signal});
 const ghost=document.createElement('img');ghost.id='drag102';ghost.hidden=true;document.body.append(ghost);
 let d=null,armed=null,suppress=false,overlay;
 const enabled=()=>ui.build.active&&!panel.classList.contains('hidden')&&!s.placement.selectedType&&
 ![s.wallEditor,s.wallDecorationPlacement,s.wallpaperPlacement,s.floorTilePlacement].some(x=>x?.active);
 const reset=()=>{d=armed=null;ui.hold97=false;ghost.hidden=true;overlay?.clear();panel.classList.remove('over102');};
 const over=e=>{const r=panel.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom};
 function target(e){
    if(over(e)||document.elementFromPoint(e.clientX,e.clientY)!==canvas)return null;
    const p=pointerWorld(s,e);return getWallSectionAt(p.x,p.y);
 }
 function render(e){
    const a=d||armed;if(!a)return;
    const t=target(e),store=a.item&&over(e);
    panel.classList.toggle('over102',!!store);
    ghost.hidden=false;ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';
    ghost.style.transform='translate(-50%,-65%) scaleX('+(t?.side==='left'?-1:1)+')';
    overlay??=s.add.graphics().setDepth(100010);
    overlay.clear();
    if(t){overlay.fillStyle(allowed(s,a,t)?0x6baa26:0xee4646,.3);overlay.fillPoints(getWallSectionPolygon(t.side,t.section),true)}
 }
 on('pointerdown',e=>{
    suppress=false;
    if(e.button||e.isPrimary===false||!enabled()){reset();return}
    const card=e.target.closest('[data-frame102],[data-buy-wall-decoration]');
    let a;
    if(card&&!card.disabled&&panel.contains(card)){
        a={key:card.dataset.frame102||card.dataset.buyWallDecoration,stored:card.dataset.used102==='1'||!!card.dataset.fromStock,card:true};
    }else if(e.target===canvas){
        const i=armed?null:pick(s,pointerWorld(s,e));
        a=armed||(i?{item:i,key:keyOf(i)}:null);
    }
    if(!a){reset();return}
    e.stopImmediatePropagation();e.preventDefault();ui.hold97=true;
    d={...a,x:e.clientX,y:e.clientY,id:e.pointerId,chosen:!!armed&&!a.card};
    armed=null;ghost.src=url(a.key);
 });
 on('pointermove',e=>{
    if(!enabled()){if(d||armed)reset();return}
    if(d&&d.id===e.pointerId){
        e.stopImmediatePropagation();
        if(!d.drag&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<5)return;
        d.drag=true;render(e);
    }else if(armed)render(e);
 });
 on('pointerup',e=>{
    if(!d||d.id!==e.pointerId)return;
    e.stopImmediatePropagation();e.preventDefault();suppress=true;
    if(!enabled()){reset();return}
    if(d.card&&!d.drag){armed={key:d.key,stored:d.stored};d=null;ui.hold97=false;render(e);return}
    if(!d.drag&&!d.chosen){reset();return}
    const t=target(e),store=!!d.item&&over(e);
    const ok=dropFrame(s,d,t,store);
    reset();
    if(ok){
        s.customerSystem.entrance=getEntrance();s.walls.draw();s.floor.draw();
        s.luxurySystem?.update?.();if(s.saveSystem?.save(false)===false)s.showMessage('Kayıt başarısız.');
        ui.refresh();
    }else s.showMessage('Bu konuma yerleştirilemiyor.');
 });
 on('click',e=>{
    if(suppress&&e.detail){suppress=false;e.stopImmediatePropagation();e.preventDefault();return}
    const sale=e.target.closest('[data-wall-sale]');
    if(!sale||!panel.contains(sale)||ui.mode!=='inventory'||!enabled())return;
    e.stopImmediatePropagation();
    const key=sale.dataset.wallSale,m=data(key),n=Math.floor(m.price/2),cash=m.currency==='cash';
    if(!confirm(m.name+' '+n+(cash?' nakit':' jeton')+' karşılığında satılsın mı?'))return;
    if(!s.furnitureInventory.remove(key))return;
    const field=cash?'cash':'money',old=s.economy[field];
    if(!(cash?s.economy.earnCash(n):s.economy.earn(n))||s.saveSystem.save(false)===false){
        s.furnitureInventory.add(key);s.economy[field]=old;s.economy.updateUI();s.showMessage('Satış geri alındı.');
    }
    ui.refresh();
 });
 on('keydown',e=>{if(e.key==='Escape')reset()});on('blur',reset);on('pointercancel',reset);
 s.events.once('shutdown',()=>{ctrl.abort();ghost.remove();overlay?.destroy()});
}
