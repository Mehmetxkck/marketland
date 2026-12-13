// ML10.8

// ML10.4
import {saleWalls104} from '../config/WallDecorationData.js';
import {catalogTR} from '../visuals/CatalogTR.js';
import {WallDecorationData} from '../config/WallDecorationData.js';
import {getWallDecorationImage} from '../visuals/WallDecorationAssets.js';

export function wallCard999(ui,type,quantity=0){
    const data=WallDecorationData[type], eco=ui.build.economy;
    const stored=quantity>0, cash=data.currency==='cash';
    const available=stored || (eco.level>=data.requiredLevel &&
        (cash?eco.canAffordCash(data.price):eco.canAfford(data.price)));
    const text=catalogTR(data.name)+' · '+(stored?'Envanterde '+quantity:data.price.toLocaleString('tr-TR')+(cash?' nakit':' jeton'))+' · +'+data.luxury+' lüks';
    return `<button class="cb-item reference-item" data-buy-wall-decoration="${type}"
        ${stored?'data-from-stock="true"':''} title="${text}" aria-label="${text}"
        ${available&&ui.build.active?'':'disabled'}>
        <div class="cb-item-image"><img draggable="false" class="original-wall-decoration-image" src="${getWallDecorationImage(type)}" alt=""></div>
        <div class="cb-price">${stored?'×'+quantity:'<img alt="" src="'+import.meta.env.BASE_URL+'assets/icons/'+(cash?'cash':'coin')+'.png">'+data.price.toLocaleString('tr-TR')}</div>
        </button>`;
}
export function renderWallDecorationCatalog(ui){
    const start=ui.page*ui.pageSize;
    return [...saleWalls104].sort((x,y)=>{const a=WallDecorationData[x],b=WallDecorationData[y];return Number(a.currency==="cash")-Number(b.currency==="cash")||a.price-b.price}).slice(start,start+ui.pageSize).map(id=>wallCard999(ui,id)).join('');
}
