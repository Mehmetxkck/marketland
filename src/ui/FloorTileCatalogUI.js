// ML10.8

import {catalogTR} from '../visuals/CatalogTR.js';
import {FloorTileData} from '../config/FloorTileData.js';
import {getFloorTileStock} from '../systems/FloorTileSystem.js';
import {getFloorTileImage} from '../visuals/FloorTileAssets.js';
import {remaining} from '../systems/DirectFloor.js';

export function getFloorTileEntries(mode){
    return Object.entries(FloorTileData).filter(([id,item])=>
        mode==='inventory'?getFloorTileStock(id)>0:!item.legacy).sort(([,a],[,b])=>a.price-b.price);
}
export function renderFloorTileCatalog(ui){
    const {build,page,pageSize}=ui,inv=ui.mode==='inventory';
    const tool=build.scene.floorTilePlacement,eco=build.economy;
    const base=import.meta.env?.BASE_URL??'/';
    return getFloorTileEntries(ui.mode).slice(page*pageSize,(page+1)*pageSize).map(([id,item])=>{
        const name=catalogTR(item.name),locked=!inv && eco.level<item.requiredLevel;
        const selected=tool?.active && tool.selected===id;
        const option=(source,label,content)=>`<button type="button" data-tile981="${id}" data-source="${source}"
            aria-label="${name} · ${label}" aria-pressed="${!!selected && tool.source981===source}"
            ${!build.active||!remaining(id,source,eco)?'disabled':''}>${content}</button>`;
        const cost=inv?'×'+getFloorTileStock(id):locked?item.requiredLevel+'. seviye':item.price.toLocaleString('tr-TR');
        const face=`<span class="cb-item-image"><img draggable="false" alt="" src="${getFloorTileImage(id)}"></span>
            <span class="cost981">${inv||locked?'':'<img alt="" src="'+base+'assets/icons/coin.png">'}${cost}</span>`;
        const alt=!inv&&!locked&&item.cashPrice?option('cash',item.cashPrice+' banknot',
            '<img alt="" src="'+base+'assets/icons/cash.png">'+item.cashPrice):'';
        return `<div class="cb-item tile981">${option(inv?'inventory':'coins',cost+(inv||locked?'':' jeton'),face)}${alt}</div>`;
    }).join('')||'<div class="cb-empty">Envanterde karo yok.</div>';
}
export function handleFloorTileClick(ui,event){
    const btn=event.target.closest('[data-tile981]');
    if(!btn)return false;
    const {tile981:id,source}=btn.dataset,tool=ui.build.scene.floorTilePlacement;
    if(!tool||!ui.build.active||btn.disabled||(source==='inventory')!==(ui.mode==='inventory'))return true;
    if(tool.active&&tool.selected===id&&tool.source981===source)tool.stop(false);
    else tool.start(id,source);
    ui.refresh();
    return true;
}
