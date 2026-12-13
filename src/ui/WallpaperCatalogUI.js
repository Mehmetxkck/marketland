// ML10.8

// ML10.3

// ML10.2
import {asset102} from '../config/Surfaces102.js';
import {catalogTR} from '../visuals/CatalogTR.js';
import {WallpaperCatalog,getWallpaperStock} from '../systems/WallpaperSystem.js';

export function getWallpaperEntries(mode){
    return Object.entries(WallpaperCatalog).filter(([id])=>mode!=='inventory'||getWallpaperStock(id)>0).sort(([,a],[,b])=>a.price-b.price);
}
export function renderWallpaperCatalog(ui){
    const inv=ui.mode==='inventory', start=ui.page*ui.pageSize;
    return getWallpaperEntries(ui.mode).slice(start,start+ui.pageSize).map(([id,data])=>{
        const color='#'+data.color.toString(16).padStart(6,'0');
        return `<button class="cb-item cb-wallpaper-item" data-paper999="${id}" title="${catalogTR(data.name)}"
            ${ui.build.active&&(inv||ui.build.economy.canAfford(data.price))?'':'disabled'}>
            <div class="cb-item-image">${data.art?'<img src="'+asset102(data.art)+'" draggable="false" alt="">':'<div class="cb-wallpaper-sample" style="background:'+color+'"></div>'}</div>
            <div class="cb-price">${inv?'×'+getWallpaperStock(id):'<img src="'+import.meta.env.BASE_URL+'assets/icons/coin.png" alt="">'+data.price}</div>
        </button>`;
    }).join('')||'<div class="cb-empty">Envanterde duvar kâğıdı yok.</div>';
}
export function handleWallpaperClick(ui,event){
    const card=event.target.closest('[data-paper999]');
    if(!card)return false;
    if(!card.disabled&&ui.build.active&&ui.build.scene.wallpaperPlacement.start(card.dataset.paper999,ui.mode==='inventory'?'inventory':'coins'))
        ui.panel.classList.remove('hidden');
    return true;
}
