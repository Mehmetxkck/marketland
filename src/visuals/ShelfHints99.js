/* ML10.1 */

import {currentOrder,installAlerts} from './Alerts991.js';
import {ProductData} from '../data/ProductData.js';
import {isLuxuryLocked} from '../config/LuxuryRequirements.js';
import {toIso,toGrid} from '../utils/Isometric.js';
import {catalogTR} from './CatalogTR.js';
import {productNameTR} from './ProductTurkish.js';

const texture='shelf-order99';
export function preloadShelfHints99(scene){
    const url=import.meta.env.BASE_URL+'assets/machines993/';
    scene.load.image(texture,url+'plus994.png');
    for(const name of ['kiosk'])for(let i=0;i<4;i++)
        scene.load.image(name+'993-'+i,url+name+i+'.png');
}
export function enabled99(s){
    return !(s.buildSystem?.active||s.buildSystem?.pending||s.placement.selectedType||
        s.shopperCardSystem?.active||s.deliveryCardSystem?.activeCard||
        s.classicWarehouseUI?.pickKey||s.productUI?.panel?.classList.contains('hidden')===false);
}
export function shelf99(item){
    return Object.hasOwn(ProductData,item.type)&&item.data?.capacity>0&&Number.isFinite(item.stock);
}
export function pending99(scene,item){
    return ({ready:'Teslimat hazır',damaged:'Hasarlı teslimat',delivering:'Sipariş yolda'})[currentOrder(scene,item)?.status]??null;
}
export function offer99(s,item){
    return shelf99(item)&&item.stock===0&&!isLuxuryLocked(s,item)&&!pending99(s,item);
}
export function label99(item){
    if(item.type==="books")return "Kırtasiye";
    const product=item.getAssignedProduct?.()??ProductData[item.type]??{};
    const id=item.productId??product.productId??product.id;
    const name=productNameTR({...product,productId:id});
    const tr={'Groceries':'Market Ürünleri','Cold Drinks':'Soğuk İçecekler','Fresh Fruits':'Meyve',
        'Fresh Meat':'Et','Dairy Products':'Süt Ürünleri','Chocolate':'Çikolata','Coffee':'Kahve',
        'Frozen Food':'Dondurulmuş Gıda','Flowers':'Çiçek','Snacks':'Atıştırmalık','Cereal':'Gevrek'};
    return tr[name]??catalogTR(name||item.data.name);
}
function anchor(item){
    const sprite=item.originalShelfSprite;
    if(sprite?.visible)return {x:sprite.x,y:sprite.y-sprite.displayHeight};
    const v=toIso(item.gridX+item.width/2,item.gridY+item.height/2);
    return {x:v.x,y:v.y-(item.data.visualHeight??60)};
}
export function installShelfHints99(s){
    const markers=new Map(),canvas=s.game.canvas;
    const outline=s.add.graphics().setDepth(150010);
    const tip=document.createElement('div');
    tip.id='shelf-hint99';
    tip.hidden=true;
    tip.innerHTML='<b></b><span></span><i><em></em></i><small></small>';
    const [name,qty,bar,note]=tip.children;
    document.body.append(tip);
    let cursor=null,old=null,signature='',last=-Infinity;
    function hit(world){
        if(!enabled99(s))return null;
        let winner=null,best=Infinity;
        for(const [item,m] of markers){
            if(!m.visible||!s.placement.items.includes(item)||!offer99(s,item))continue;
            const distance=Math.max(Math.abs(m.x-world.x),Math.abs(m.y-world.y));
            if(distance<=m.displayWidth/2 && distance<best){best=distance;winner=item;}
        }
        return winner;
    }
    s.orderMarker99=hit;
    function hide(){
        if(old)outline.clear();
        old=null;tip.hidden=true;
    }
    function leave(){cursor=null;hide()}
    function move(e){cursor=e.buttons?null:{x:e.clientX,y:e.clientY}}
    canvas.addEventListener('pointermove',move);
    canvas.addEventListener('pointerleave',leave);
    canvas.addEventListener('pointerdown',leave);
    window.addEventListener('blur',leave);
    function refresh(time){
        if(!enabled99(s)){
            for(const m of markers.values())if(m.visible){m.setVisible(false);}
            hide();last=-Infinity;return;
        }
        if(!cursor&&time-last<42)return;
        last=time;
        const items=s.placement.items;
        const live=new Set(items);
        for(const [item,m] of markers){
            if(!live.has(item)||!offer99(s,item)){m.destroy();markers.delete(item);}
        }
        const zoom=Math.max(0.1,s.cameras.main.zoom||1);
        for(const item of items){
            if(!markers.has(item)&&!offer99(s,item))continue;
            const a=anchor(item);
            let m=markers.get(item);
            if(!m){
                m=s.add.image(a.x,a.y,texture).setDepth(150012);
                markers.set(item,m);
            }
            m.setDisplaySize(24/zoom,24/zoom).setPosition(a.x,a.y-16/zoom).setVisible(true);
        }
        if(!cursor||document.elementFromPoint(cursor.x,cursor.y)!==canvas){hide();return;}
        const r=canvas.getBoundingClientRect();
        if(!r.width||!r.height){hide();return;}
        const pointer={x:(cursor.x-r.left)*s.scale.width/r.width,y:(cursor.y-r.top)*s.scale.height/r.height};
        const w=s.cameras.main.getWorldPoint(pointer.x,pointer.y);
        if(s.shopperCardSystem?.findCustomerAt?.(pointer)){hide();return}
        let item=null,depth=-Infinity;
        for(const f of items){
            const sprite=f.originalShelfSprite||f.kiosk993;
            if(!sprite?.visible||sprite.depth<=depth||!pixel994(sprite,w))continue;
            item=f;depth=sprite.depth;
        }
        if(!item||!shelf99(item)){hide();return;}
        const {gridX:x,gridY:y,width:a,height:b,stock}=item;
        const cap=item.data.capacity;
        const text=isLuxuryLocked(s,item)?'Lüks puanı yetersiz':pending99(s,item)??
            (stock===0?'Reyon boş · Sipariş vermek için tıkla':'Reyon dolu');
        const key=[x,y,a,b,stock,cap,item.productId,text,zoom].join('|');
        if(item!==old||key!==signature){
            old=item;signature=key;
            outline.clear();
            outline.lineStyle(2.5/zoom,0x80dc32,1);
            outline.strokePoints([toIso(x,y),toIso(x+a,y),toIso(x+a,y+b),toIso(x,y+b)],true);
            name.textContent=label99(item);
            qty.textContent=stock.toLocaleString('tr-TR')+' / '+cap.toLocaleString('tr-TR');
            bar.firstChild.style.width=(stock>0?100:0)+'%';
            bar.firstChild.style.background='#92d63d';
            note.textContent=text;
        }
        tip.hidden=false;
        const tx=Math.max(4,Math.min(innerWidth-tip.offsetWidth-4,cursor.x-tip.offsetWidth/2));
        const ty=cursor.y-tip.offsetHeight-24;
        tip.style.left=Math.round(tx)+'px';
        tip.style.top=Math.round(ty>=45?ty:cursor.y+24)+'px';
    }
    const stopAlerts=installAlerts(s,enabled99,shelf99,anchor);
    s.events.on('update',refresh);
    s.events.once('shutdown',()=>{
        s.events.off('update',refresh);
        canvas.removeEventListener('pointermove',move);
        canvas.removeEventListener('pointerleave',leave);
        canvas.removeEventListener('pointerdown',leave);
        window.removeEventListener('blur',leave);
        stopAlerts();tip.remove();outline.destroy();
        for(const m of markers.values())m.destroy();
        markers.clear();delete s.orderMarker99;
    });
}

export function pixel994(sprite,w){
    const bounds=sprite.getBounds();
    if(!bounds.contains(w.x,w.y)||!bounds.width||!bounds.height)return false;
    const source=sprite.texture.getSourceImage();
    const col=Math.floor((w.x-bounds.x)*source.width/bounds.width);
    const row=Math.floor((w.y-bounds.y)*source.height/bounds.height);
    const x=sprite.flipX?source.width-1-col:col;
    const y=sprite.flipY?source.height-1-row:row;
    if(x<0||x>=source.width||y<0||y>=source.height)return false;
    const textures=sprite.scene.textures;
    if(typeof textures.getPixelAlpha==='function')return textures.getPixelAlpha(x,y,sprite.texture.key,sprite.frame.name)>=100;
    if(!masks994.has(source)){
        const canvas=document.createElement('canvas');
        canvas.width=source.width;canvas.height=source.height;
        const ctx=canvas.getContext('2d');
        ctx.drawImage(source,0,0);
        masks994.set(source,ctx.getImageData(0,0,source.width,source.height).data);
    }
    return masks994.get(source)[(y*source.width+x)*4+3]>=100;
}

const masks994=new WeakMap();


