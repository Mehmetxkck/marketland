// ML10.2
import {furnitureAt,pointerWorld} from './Interior102.js';
// ML10.0

// ML998

import {toIso} from '../utils/Isometric.js';
import {FurnitureData} from '../data/FurnitureData.js';
import {catalogTR} from '../visuals/CatalogTR.js';

export function sellStored(scene,type,price){
    if(type==='ecommerce')return false;
    const inv=scene.furnitureInventory, eco=scene.economy;
    if(!Number.isSafeInteger(price)||price<1||!inv?.remove(type))return false;
    const state=scene.packed102?.[type]?.shift();
    const power=scene.stored10?.[type]?.shift();
    const money=eco.money;
    try{
        if(eco.earn(price) && scene.saveSystem?.save(false)!==false)return true;
    }catch(error){console.error(error)}
    if(state)scene.packed102[type].unshift(state);
    if(power)scene.stored10[type].unshift(power);
    inv.add(type);
    eco.money=money;
    eco.updateUI();
    return false;
}

export function installDrag97(ui,renderBuildShelfImage){
    const {panel,build:b}=ui, {scene:s,placement:p}=b;
    const canvas=s.game.canvas, cam=s.cameras.main;
    const box=panel.querySelector('#cb-inventory-tab');
    const controller=new AbortController();
    const on=(target,type,fn)=>target.addEventListener(type,fn,{capture:true,signal:controller.signal});
    const ghost=document.createElement('div'),spin=document.createElement('button');
    ghost.id='drag97';
    spin.id='spin97';
    spin.type='button';
    spin.title='Döndür (R)';
    spin.setAttribute('aria-label','Seçili eşyayı döndür');
    spin.append(panel.querySelector('#rotate-furniture img').cloneNode());
    ghost.hidden=spin.hidden=true;
    document.body.append(ghost,spin);
    let d=null, suppress=false;
    const visible=()=>b.active && !panel.classList.contains('hidden') &&
        ![s.wallEditor,s.wallpaperPlacement,s.wallDecorationPlacement,s.floorTilePlacement].some(v=>v?.active);
    const point=e=>{
        const r=canvas.getBoundingClientRect();
        return b.getGrid({x:(e.clientX-r.left)*s.scale.width/r.width,
                          y:(e.clientY-r.top)*s.scale.height/r.height});
    };
    const save=()=>{
        if(s.saveSystem?.save(false)===false)s.showMessage('Değişiklik kaydedilemedi.');
    };
    // Invert the same mapping used by BuildSystem.getGrid.
    function button972(a){
        const r=canvas.getBoundingClientRect();
        const W=s.scale.width,H=s.scale.height;
        if(!(W>0 && H>0 && r.width>0 && r.height>0))return;
        const {x:ox,y:oy}=cam.getWorldPoint(0,0);
        const {x:xx,y:xy}=cam.getWorldPoint(W,0);
        const {x:yx,y:yy}=cam.getWorldPoint(0,H);
        const u=xx-ox,v=xy-oy,k=yx-ox,l=yy-oy,det=u*l-v*k;
        if(!Number.isFinite(det)||Math.abs(det)<1e-8)return;
        function project(i,j){
            const w=toIso(a.gridX+i,a.gridY+j);
            const dx=w.x-ox,dy=w.y-oy;
            return {x:r.left+r.width*(dx*l-dy*k)/det,
                    y:r.top+r.height*(dy*u-dx*v)/det};
        }
        const points=[project(0,0),project(a.width,0),project(0,a.height),project(a.width,a.height)];
        const xs=points.map(q=>q.x),ys=points.map(q=>q.y);
        const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
        const x=(left+right)/2,y=(top+bottom)/2;
        const L=Math.max(0,r.left)+4,R=Math.min(innerWidth,r.right)-4;
        const T=Math.max(0,r.top)+4,B=Math.min(innerHeight,r.bottom,panel.getBoundingClientRect().top-48)-4;
        if(x<L||x>R||y<T||y>B)return;
        const size=42,half=size/2,gap=6;
        for(const [px,py] of [[x-half,bottom+gap],[right+gap,y-half],
                [left-size-gap,y-half],[x-half,top-size-gap]]){
            if(px>=L && px+size<=R && py>=T && py+size<=B)
                return [Math.round(px),Math.round(py)];
        }
    }
    function position(){
        const a=b.selected;
        const pos=a && !d && !b.moving && !p.selectedType && visible() && button972(a);
        if(pos){
            spin.style.left=pos[0]+'px';
            spin.style.top=pos[1]+'px';
        }
        if(spin.hidden===!!pos)spin.hidden=!pos;
        panel.classList.toggle('spin-visible97',!!pos);
    }
    s.events.on('render',position);
    spin.onclick=()=>{
        if(!visible()||!b.selected||d)return;
        const old=b.selected.rotation;
        b.rotateSelected();
        if(b.selected?.rotation!==old)save();
    };
    on(panel,'click',e=>{
        const sale=e.target.closest('[data-sale97]');
        if(!sale||!visible()||ui.mode!=='inventory')return;
        e.stopImmediatePropagation();
        const key=sale.dataset.sale97, data=FurnitureData[key];
        if(!data)return;
        const price=data.boost10?data.price:Math.floor(data.price/2);
        if(!window.confirm(catalogTR(data.name)+' eşyasından bir adet '+price+' jetona satılsın mı?'))return;
        s.showMessage(sellStored(s,key,price)?'Eşya satıldı. +'+price+' jeton':'Satış gerçekleşmedi.');
        ui.refresh();
    });
    on(window,'click',e=>{
        if(suppress && e.detail){e.preventDefault();e.stopImmediatePropagation();suppress=false;}
    });
    on(panel,'dragstart',e=>{if(d)e.preventDefault()});
    on(window,'pointerdown',e=>{
        suppress=false;
        if(d||!visible()||e.button!==0||e.isPrimary===false||p.selectedType||b.moving)return;
        const card=e.target.closest('#cb-items button[data-buy],#cb-items button[data-stored]');
        if(card && panel.contains(card) && !card.disabled){
            d={card,key:card.dataset.buy||card.dataset.stored,stored:!!card.dataset.stored};
        }else if(e.target===canvas){
            const grid=point(e),item=furnitureAt(s,pointerWorld(s,e))||p.getItemAt(grid.x,grid.y);
            const g=item?{x:item.gridX,y:item.gridY}:grid;
            if(!item)return;
            d={item,key:item.checkoutModel998??item.type,dx:Math.max(0,Math.min(item.width-1,grid.x-item.gridX)),dy:Math.max(0,Math.min(item.height-1,grid.y-item.gridY)),g};
            e.preventDefault();
            e.stopImmediatePropagation();
        }else return;
        Object.assign(d,{id:e.pointerId,x:e.clientX,y:e.clientY});
        ui.hold97=true;
    });
    function target(e){
        const el=document.elementFromPoint(e.clientX,e.clientY);
        const rect=panel.getBoundingClientRect?.()??{};
        if(d.item&&(box.contains(el)||panel.contains(el)||(e.clientX>=rect.left&&e.clientX<=rect.right&&e.clientY>=rect.top&&e.clientY<=rect.bottom)))return {box:true};
        if(el!==canvas)return {};
        const g=point(e);
        if(d.item){g.x-=d.dx;g.y-=d.dy;}
        return {g};
    }
    function end(e,commit){
        if(!d || (e?.pointerId!=null && e.pointerId!==d.id))return;
        const a=d;
        try{
            if(!a.drag){
                if(commit && visible() && a.item)b.selectAt(a.g.x,a.g.y);
                return;
            }
            suppress=true;
            if(!commit||!visible())return;
            const {box:store,g}=target(e);
            if(a.item){
                if(b.selected!==a.item||!p.items.includes(a.item))return;
                if(store){b.storeSelected();return;}
                if(!g)return;
                b.moveSelected(g.x,g.y);
                if(a.item.gridX===g.x && a.item.gridY===g.y)save();
            }else if(g && p.selectedType===a.key && !!p.inventorySelection===a.stored){
                if(!p.canPlace(g.x,g.y)){s.showMessage('Buraya yerleştiremezsin!');return;}
                if(p.place(g.x,g.y)){
                    if(!a.stored)save();
                }
            }
        }finally{
            d=null;
            ui.hold97=false;
            ghost.hidden=true;
            box.classList.remove('drop97');
            document.body.classList.remove('dragging97');
            if(a.drag && !a.item && p.selectedType===a.key)p.cancel();
            if(a.item)b.refreshHighlight();
            if(a.drag||a.item)ui.refresh();
        }
    }
    on(window,'pointermove',e=>{
        if(!d||d.id!==e.pointerId)return;
        if(!visible()){end(null,false);return;}
        if(!d.drag){
            if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<6)return;
            d.drag=true;
            if(d.item)b.selectAt(d.g.x,d.g.y);
            else{
                if(d.stored)p.selectStored(d.key);else p.select(d.key);
                if(p.selectedType!==d.key||!!p.inventorySelection!==d.stored){end(null,false);return;}
            }
            ghost.innerHTML=renderBuildShelfImage(d.key,FurnitureData[d.key]||d.item?.data);
            ghost.hidden=false;
            document.body.classList.add('dragging97');
        }
        e.preventDefault();
        const {box:over,g}=target(e);
        box.classList.toggle('drop97',!!over);
        ghost.style.transform='translate('+Math.round(e.clientX-37)+'px,'+Math.round(e.clientY-70)+'px)';
        if(d.item){
            const a=d.item;
            if(!g)b.highlight.clear();
            else b.drawHighlight(g.x,g.y,a.width,a.height,b.canFit(a,g.x,g.y,a.rotation)?0x43e65d:0xff4141);
        }else if(g)p.drawPreview(g.x,g.y);
        else p.preview.clear();
    });
    on(window,'pointerup',e=>end(e,true));
    on(window,'pointercancel',e=>end(e,false));
    on(window,'blur',()=>end(null,false));
    on(window,'keydown',e=>{if(e.key==='Escape')end(null,false)});
    s.events.once('shutdown',()=>{
        end(null,false);
        controller.abort();
        s.events.off('render',position);
        spin.remove();ghost.remove();
    });
}






