import '../visuals/PhoneOrders118.css';
import { shelfLimit } from '../systems/ShelfLimit117.js';
// ML10.15

// ML10.12

// ML10.11

// ML10.10

// ML10.9

// ML10.8

// ML10.5
import {points105} from '../config/Play105.js';
// ML10.4
import {saleWalls104} from '../config/WallDecorationData.js';
// ML10.3

// ML10.2
import {frames102,frameList} from '../config/Surfaces102.js';
import {install102,frameCard,framesUI} from './Interior102.js';
import './Interior102.css';
// ML10.0
import {boosts} from '../systems/Gadgets10.js';
// ML999
import './Uniform999.css';
// ML998

import './DirectFloor.css';
import './Decor98.css';
import {ask98} from './Decor98.js';
import './BuildDrag97.css';
import {installDrag97} from './BuildDrag97.js';
import './Build96.css';
import {DecorationData as decorations96} from '../data/DecorationData.js';
import {AttractionData as attractions96} from '../data/AttractionData.js';
import './AltMenu95.css';
import { WallDecorationData } from '../config/WallDecorationData.js';
import { catalogTR } from '../visuals/CatalogTR.js';
import { renderBuildShelfImage } from '../visuals/BuildShelfImages.js';
import {
    getFloorTileEntries,
    renderFloorTileCatalog,
    handleFloorTileClick
} from './FloorTileCatalogUI.js';

import {
    wallCard999, renderWallDecorationCatalog
} from './WallDecorationCatalogUI.js';

import {
    getWallpaperEntries,
    renderWallpaperCatalog,
    handleWallpaperClick
} from './WallpaperCatalogUI.js';

import { WallPrices } from '../systems/WallShop.js';

import { GameConfig } from '../config/GameConfig.js';
import { FurnitureData } from '../data/FurnitureData.js';
import { ProductData } from '../data/ProductData.js';
import './build.css';
import './classic-build.css';

const BASE = import.meta.env.BASE_URL;

const icon = (name) =>
    `${BASE}assets/build-ui/${name}.png`;

const categories = [
    ['displays', 'Reyonlar', 'display'],
    ['floor', 'Zemin', 'floor'],
    ['wallpapers', 'Duvar Kâğıtları', 'wallpapers'],
    ['decoration', 'Dekorasyon', 'lamp'],
    ['wall-decoration', 'Duvar Süsleri', 'wall-decoration'],
    ['windows', 'Pencereler', 'window'],
    ['doors', 'Kapılar', 'door'],
    ['flags', 'Bayraklar', 'sign'],
    ['coolers', 'Otomatlar', 'glass-display'],
    ['attractions', 'Eğlence', 'attractions'],
    ['checkout', 'Kasalar', 'checkout'],
    ['luxury', 'Lüks', 'luxury'],
    ['hot','Popüler','hot'],
    ['medal','Güçlendirici Cihazlar','star-medal'],
    ['expand', 'Marketi Genişlet', 'expand-market']
];

export default class BuildUI {
    constructor(buildSystem) {
        this.build = buildSystem;
        this.category = 'displays';
        this.page = 0;
        this.pageSize = 6;
        this.mode = 'build';

        this.create();
        this.build.subscribe(() => this.refresh());
        this.refresh();
    }

    create() {
        this.panel = document.createElement('div');
        this.panel.id = 'build-panel';
        this.panel.className = 'hidden classic-build';

        this.panel.innerHTML = `
            <div class="cb-header">
                <div class="classic-side-tabs">
                    <button id="cb-build-tab"
                        title="İnşa kataloğu">
                        <img src="${BASE}assets/icons/xp-star.png">
                    </button>

                    <button id="cb-storage-shortcut"
                        title="Envanter">
                        <img src="${icon('display')}">
                    </button>
                </div>

                <button id="cb-inventory-tab" title="Envanter">
                    <img src="${icon('inventory-button')}">
                </button>

                <div id="build-status"></div>

                <button id="finish-building">
                    ✓ Bitir
                </button>
            </div>

            <div id="build-tools">
                <div class="cb-categories">
                    ${categories.map(([id, name, image]) => `
                        <button
        data-build-category="${id}"
        title="${name}"
        aria-label="${name}"
        ${['flags', 'luxury', 'hot'].includes(id)
            ? 'disabled' : ''}
    >
                            ${image
                                ? `<img src="${icon(image)}">`
                                : '<span>⚙️</span>'}
                            <small>${name}</small>
                        </button>
                    `).join('')}
                </div>

                <div class="cb-catalog">
                    <div class="cb-navigation">
                        <button data-page="left" aria-label="Önceki sayfa">
                            <img src="${icon('arrow-left')}">
                        </button>
                        <button data-page="first" aria-label="İlk sayfa">
                            <img src="${icon('arrow-first')}">
                        </button>
                    </div>

                    <div id="cb-items"></div>

                    <div class="cb-navigation">
                        <button data-page="right" aria-label="Sonraki sayfa">
                            <img src="${icon('arrow-left')}">
                        </button>
                        <button data-page="last" aria-label="Son sayfa">
                            <img src="${icon('arrow-first')}">
                        </button>
                    </div>
                </div>

                <div class="cb-footer">
                    <div id="selected-furniture"></div>

                    <button id="move-furniture">
                        Taşı
                    </button>

                    <button id="rotate-furniture">
                        Döndür
                    </button>

                    <button id="sell-furniture">
                        Sat
                    </button>

                    <button id="store-furniture" title="Envantere kaldır">Kaldır</button>
                    <span id="cb-page"></span>
                </div>
            </div>
        `;

        document.body.appendChild(this.panel);
        this.bindEvents();
        install96(this);
        install102(this);
        installDrag97(this,renderBuildShelfImage);
        const fit=()=>{
            const scale=Math.min(1.32,innerWidth*.94/1084,innerHeight*.42/235);
            this.panel.style.setProperty('--fit',scale);
            document.documentElement.style.setProperty('--normal-fit996',scale);
        };
        fit();
        window.addEventListener('resize',fit);
        this.panel.querySelector('#cb-inventory-tab').innerHTML='<span>Envanter</span>';
        this.panel.addEventListener('keydown',e=>{
            if(e.key==='Escape') this.panel.querySelector('.show95')?.classList.remove('show95');
        });
        this.panel.addEventListener('click',e=>{
            if(!e.target.closest('.open95,.options95')) this.panel.querySelector('.show95')?.classList.remove('show95');
        });

        this.panel.addEventListener('click', event => {
            const buy = event.target.closest(
                '[data-buy-wall-decoration]'
            );

            if (buy && this.build.active) {
                const tool=this.build.scene.wallDecorationPlacement;
                if(buy.disabled||!tool)return;
                if(buy.dataset.fromStock)tool.startStored999(buy.dataset.buyWallDecoration);
                else tool.startPurchase(buy.dataset.buyWallDecoration);
            }
        });

        const edit = document.createElement('button');

        edit.id = 'edit-wall-decorations';
        edit.textContent = 'Dekorasyonu Düzenle';

        edit.onclick = () => {
            this.build.scene.wallDecorationPlacement
                ?.startEdit();
        };

        this.panel.querySelector('.cb-footer')
            .appendChild(edit);

    }

    stored109(){
        const meta=k=>frames102[k]||WallDecorationData[k]||FurnitureData[k];
        return (this.build.scene.furnitureInventory?.getEntries()??[])
          .filter(({type})=>!['wallLamp','clock','coffee','snacks','electronics'].includes(type)&&meta(type)&&(!meta(type).hiddenReplacement||type==='ecommerce'||type.startsWith('prize102_')))
          .sort((a,b)=>meta(a.type).price-meta(b.type).price);
    }
    getEntries() {
        return Object.entries(FurnitureData)
            .filter(([type, data]) => {
                if (data.hiddenReplacement) return false;
                if(data.decor103)return this.category===(data.fun105?'attractions':data.category);
                if(this.category==='medal')return !!data.boost10;
                if(this.category==='coolers')return !!data.machine10;
                if(data.boost10||data.machine10)return false;
                const name = (
                    type + ' ' +
                    (data.name ?? '') + ' ' +
                    (data.category ?? '') + ' ' +
                    (data.originalCategory ?? '')
                ).toLowerCase();

                if (this.category === 'displays') {
                    return Object.hasOwn(ProductData, type);
                }

                if (this.category === 'checkout') {
                    return /checkout|cashier/.test(name);
                }

                if (this.category === 'floor') {
                    return /floor|tile/.test(name);
                }

                if (this.category === 'wallpapers') {
                    return /wallpaper/.test(name);
                }

                if (this.category === 'doors') {
                    return /door/.test(name);
                }

                if (this.category === 'windows') {
                    return /window/.test(name);
                }

                if (this.category === 'attractions') {
                    const name = String(data.name || '').toLowerCase();

                    return ['attraction', 'attractions', 'coinop', 'booster'].includes(data.category)
                        || /booster|vending|arcade|robot|capsule/.test(name);
                }

                if (this.category === 'decoration') {
                    return !Object.hasOwn(ProductData, type) &&
                        /plant|flower|fountain|decoration|lamp|statue|bench/.test(name);
                }

                return false;
            }).sort(([,a],[,b])=>a.price-b.price||(a.rank108??999)-(b.rank108??999));
    }

    getMaxPage() {
        if(this.mode==='build'&&['windows','doors'].includes(this.category))return Math.max(0,Math.ceil(frameList(this.category).length/this.pageSize)-1);
        if(this.category==='expand') return Math.max(0,Math.ceil(this.sizes95().length/7)-1);
        if(this.category==='wall-decoration' && this.mode==='build')
            return Math.max(0,Math.ceil(saleWalls104.length/this.pageSize)-1);
        if (this.category === 'floor') {
            return Math.max(
                0,
                Math.ceil(
                    getFloorTileEntries(this.mode).length /
                    this.pageSize
                ) - 1
            );
        }

        if (this.category === 'wall-decoration') {
            return Math.max(0,Math.ceil((this.stored109().length)/this.pageSize)-1);
        }

        if (this.category === 'wallpapers') {
            return Math.max(
                0,
                Math.ceil(
                    getWallpaperEntries(this.mode).length /
                    this.pageSize
                ) - 1
            );
        }

        if (this.mode === 'inventory') return Math.max(0, Math.ceil((this.stored109().length) / this.pageSize) - 1);

        return Math.max(
            0,
            Math.ceil(this.getEntries().length / this.pageSize) - 1
        );
    }

    bindEvents() {
        const find = (selector) =>
            this.panel.querySelector(selector);

        document.querySelector('#build-button')
            .addEventListener('click', () => {
                if (this.build.active || this.build.pending) {
                    this.build.scene.floorTilePlacement?.stop(false);this.build.scene.wallpaperPlacement?.stop();
                    this.panel.classList.remove('hidden');
                    this.refresh();
                    return;
                }

                document.querySelector('#shop-panel')
                    ?.classList.add('hidden');

                document.querySelector('#product-panel')
                    ?.classList.add('hidden');

                this.mode = 'build';
                this.panel.classList.remove('hidden');
                if(this.category==='expand'){this.category='displays';this.page=0}
                this.build.requestBuildMode();
                this.refresh();
            });

        find('#cb-build-tab').onclick = () => {
            this.build.scene.floorTilePlacement?.stop(false);this.build.scene.wallpaperPlacement?.stop();
            this.mode = 'build';
            this.page = 0;
            this.refresh();
        };

        find('#cb-inventory-tab').onclick = () => {
            this.build.scene.floorTilePlacement?.stop(false);this.build.scene.wallpaperPlacement?.stop();
            this.mode = this.mode==='inventory'?'build':'inventory';
            if(!['floor','wallpapers'].includes(this.category))this.category='displays';
            this.page = 0;
            this.refresh();
        };

        find('#cb-storage-shortcut').onclick = () => {
            if(this.mode!=='inventory')find('#cb-inventory-tab').click();
        };

        find('#move-furniture').onclick = () =>
            this.build.startMove();

        find('#rotate-furniture').onclick = () =>
            this.build.rotateSelected();

        find('#store-furniture').onclick = () => this.build.storeSelected();

        find('#sell-furniture').onclick=null;

        find('#finish-building').onclick = () => {
            this.build.finishBuildMode();
            this.panel.classList.add('hidden');
        };

        this.panel.addEventListener('click', event => {
            const category = event.target.closest(
                '[data-build-category]'
            );

            if (category) {
                this.build.scene.floorTilePlacement?.stop(false);this.build.scene.wallpaperPlacement?.stop();
                this.build.scene.wallpaperPlacement?.stop();
                this.build.scene.wallpaperUI?.close();

                this.category = category.dataset.buildCategory;
                if(this.category==='expand') this.mode='build';
                this.page = 0;
                this.refresh();
                return;
            }

            if (handleFloorTileClick(this, event)) {
                return;
            }

            if (handleWallpaperClick(this, event)) {
                return;
            }

            const navigation = event.target.closest('[data-page]');

            if (navigation) {
                this.build.scene.floorTilePlacement?.stop(false);this.build.scene.wallpaperPlacement?.stop();
                const max = this.getMaxPage();

                switch (navigation.dataset.page) {
                    case 'first': this.page = 0; break;
                    case 'left': this.page--; break;
                    case 'right': this.page++; break;
                    case 'last': this.page = max; break;
                }

                this.page = Math.max(0, Math.min(max, this.page));
                this.refresh();
                return;
            }

            const wallPurchase = event.target.closest(
                '[data-buy-window]'
            );

            if (wallPurchase && this.build.active) {
                this.build.scene.wallEditor?.startPurchase();
                return;
            }

            const wallEdit = event.target.closest(
                '[data-edit-door]'
            );

            if (wallEdit && this.build.active) {
                this.build.scene.wallEditor?.start();
                return;
            }

            const stored = event.target.closest('[data-stored]');
            if (stored && this.build.active) {
                this.build.scene.placement.selectStored(stored.dataset.stored);
                return;
            }

            const purchase = event.target.closest('[data-buy]');

            if (purchase && this.build.active) {
                const type = purchase.dataset.buy;
                const data = FurnitureData[type];

                if (!data) return;

                const economy = this.build.economy;

                if (economy.level <
                    (data.requiredLevel ?? data.level ?? 1)) return;

                if (!economy.canAfford(data.price)) return;

                const scene = this.build.scene;
                const placement =
                    this.build.placement ?? scene?.placement;

                if (!placement) return;

                placement.select(type);
                return;
            }

            const expand = event.target.closest('[data-expand]');

            if (expand && this.build.active) {
                ask98(this,expand.dataset.expand);
                this.refresh();
            }
        });
    }


    sizes95(){
        let x=GameConfig.mapWidth,y=GameConfig.mapHeight,m=this.build.maxMapSize
        const rows=[]
        if(x+2<=m) rows.push([x+2,y,'width'])
        if(y+2<=m) rows.push([x,y+2,'height'])
        if(x+2<=m)x+=2
        if(y+2<=m)y+=2
        if(rows.length===2) rows.push([x,y])
        while(x+2<=m || y+2<=m){
            if((x<=y && x+2<=m)||y+2>m)x+=2
            else y+=2
            rows.push([x,y])
        }
        return rows
    }
    renderExpansion(){
        const cost=this.build.getExpansionCost()
        const ok=this.build.active && this.build.economy.canAfford(cost)
        this.page=Math.min(this.page,this.getMaxPage())
        return this.sizes95().slice(this.page*7,this.page*7+7).map(([x,y,d])=>
          `<button class="cb-item size95" ${d?'data-expand="'+d+'"':''} ${d&&ok?'':'disabled'}>
          <b>${x}×${y}</b><img width="76" src="${icon('expand-market')}">
          ${d?`<div class="cb-price">🪙 ${cost}</div>`:
          `<img class="reference-item-lock" src="${BASE}assets/classic-hud/locked.png" alt="Kilitli"><em>Önceki boyuta ulaş</em>`}</button>`
        ).join('')||'<div class="cb-empty">En büyük boyuta ulaştın.</div>'
    }
    renderCatalog() {
        const items = this.panel.querySelector('#cb-items');

        if (this.category === 'wall-decoration' && this.mode!=='inventory') {
            this.page=Math.min(this.page,this.getMaxPage());
            items.innerHTML = renderWallDecorationCatalog(this);
            return;
        }


        if (this.category === 'floor') {
            this.page = Math.min(
                this.page,
                this.getMaxPage()
            );

            items.innerHTML = renderFloorTileCatalog(this);
            return;
        }

        if (this.category === 'wallpapers') {
            this.page = Math.min(
                this.page,
                this.getMaxPage()
            );

            items.innerHTML = renderWallpaperCatalog(this);
            return;
        }

        if (this.mode === 'inventory') {
            const entries = this.stored109();
            this.page = Math.min(this.page, this.getMaxPage());
            items.innerHTML = entries.slice(this.page * this.pageSize, (this.page + 1) * this.pageSize).map(({type, quantity}) => {
                if(Object.hasOwn(WallDecorationData,type)||Object.hasOwn(frames102,type))return frameCard(this,type,quantity);
                const data = FurnitureData[type];
                if (!data) return '';
                return `<div class="stored97"><button class="cb-item reference-item" data-stored="${type}" title="${catalogTR(data.name)}${data.boost10?' · Seviye '+data.requiredLevel:''}" ${this.build.active && (!data.boost10 || this.build.economy.level>=data.requiredLevel) ? '' : 'disabled'}>
                    <div class="cb-item-image">${renderBuildShelfImage(type, data)}</div>
                    <div class="cb-price">×${quantity}</div>
                </button>
                ${type==='ecommerce'?'':'<button type="button" class="sale97" data-sale97="'+type+'" title="'+(data.boost10?data.price:Math.floor(data.price/2))+' jetona sat">Sat</button>'}</div>`;
            }).join('') || '<div class="cb-empty">Envanter şu anda boş. Eşyaları saklamak için buraya sürükle.</div>';
            return;
        }

        if (this.category === 'expand') {
            items.innerHTML = this.renderExpansion();
            return;
        }

        if(['windows','doors'].includes(this.category)){
            this.page=Math.min(this.page,this.getMaxPage());
            items.innerHTML=framesUI(this);return;
        }
        const entries = this.getEntries();
        this.page = Math.min(this.page, this.getMaxPage());

        const visible = entries.slice(
            this.page * this.pageSize,
            (this.page + 1) * this.pageSize
        );

        const economy = this.build.economy;

        items.innerHTML = visible.map(([type, data]) => {
            const level =
                data.requiredLevel ?? data.level ?? 1;

            const locked = economy.level < level;
            const affordable = economy.canAfford(data.price);

            const image = renderBuildShelfImage(type, data);

            return `
                <button
                    class="cb-item reference-item ${locked ? 'cb-locked' : ''}"
                    data-buy="${type}"
                    title="${catalogTR(data.name)} — Seviye ${level}"
                    ${locked || !affordable || !this.build.active ? 'disabled' : ''}
                >
                    <div class="cb-item-image">
                        ${image}
                    </div>

                    ${locked
                        ? `<img
                            class="reference-item-lock"
                            src="${BASE}assets/classic-hud/locked.png"
                            alt="Kilitli"
                        >`
                        : `<div class="cb-price">
                            <img src="${BASE}assets/icons/coin.png" alt="">
                            <span>${data.price.toLocaleString('en-US')}</span>
                        </div>`
                    }
                </button>
            `;
        }).join('') || `
            <div class="cb-empty">
                Bu kategoride eşya yok.
            </div>
        `;
    }

    refresh() {
        if(this.hold97 && this.build.active)return;
        const find = (selector) =>
            this.panel.querySelector(selector);

        const selected = this.build.selected;
        const active = this.build.active;
        const pending = this.build.pending;

        find('#build-status').textContent = pending
            ? 'Müşteriler bekleniyor...'
            : active
                ? 'Eşyaları marketine sürükleyip bırak!'
                : 'Market açık';

        find('#build-tools').classList.toggle('hidden', !active);

        find('#finish-building').textContent =
            pending ? 'İptal' : '✓ Bitir';

        find('#selected-furniture').textContent = selected
            ? catalogTR(selected.data.name)
            : 'Eşya seç';

        find('#move-furniture').disabled = !selected || !active;
        find('#rotate-furniture').disabled = !selected || !active;
        find('#store-furniture').disabled = !selected || !active || this.build.moving;
        find('#sell-furniture').disabled = !selected || !active;

        find('#move-furniture').textContent = this.build.moving
            ? 'Konum seç'
            : 'Taşı';

        find('#sell-furniture').textContent = selected
            ? `Sat ${this.build.getSellPrice()}`
            : 'Sat';

        find('#cb-build-tab').classList.toggle(
            'active', this.mode === 'build'
        );

        find('#cb-inventory-tab').querySelector('span').textContent=this.mode==='inventory'?'Mağaza':'Envanter';
        find('#cb-inventory-tab').classList.toggle(
            'active', this.mode === 'inventory'
        );

        this.panel.querySelectorAll('[data-build-category]')
            .forEach(button => {
                button.classList.toggle(
                    'active',
                    button.dataset.buildCategory === this.category
                );
            });

        this.panel.classList.toggle(
            'has-selected-furniture',
            Boolean(selected && active)
        );

        find('#move-furniture').textContent = '✥';
        find('#move-furniture').title = 'Taşı';

        find('#rotate-furniture').setAttribute('aria-label','Döndür');
        find('#rotate-furniture').title = 'Döndür';

        find('#sell-furniture').textContent = '🪙';
        find('#sell-furniture').title = selected
            ? `${this.build.getSellPrice()} jetona sat`
            : 'Sat';

        this.panel.dataset.tab=this.category;
        this.panel.dataset.pending=String(!!pending);
        this.renderCatalog();
        if(this.mode==='build'&&this.category==='medal'){
            find('#cb-items').insertAdjacentHTML('beforeend','<div class="cb-item future10">Yakında</div>'.repeat(2));
        }
        this.details96();
        for(const c of this.panel.querySelectorAll('#cb-items .cb-item')){
            const price=c.querySelector('.cb-price')
            if(price && !c.dataset.frame102 && !c.dataset.stored && !c.dataset.buyWallDecoration && !c.dataset.paper999){
                const n=price.textContent.replace(/\D/g,'')
                if(n)price.innerHTML=`<img src="${BASE}assets/icons/coin.png" alt="">${Number(n).toLocaleString('tr-TR')}`
            }
            if(c.tagName==='BUTTON'||c.classList.contains('tile981'))continue
            const label=c.querySelector('strong')?.textContent.trim()||'Seçenekler'
            const box=document.createElement('div')
            box.className='options95'
            for(const el of [...c.children])if(!el.matches('.cb-price,.cb-item-image'))box.append(el)
            const trigger=document.createElement('button')
            trigger.className='open95'
            trigger.title=label
            trigger.setAttribute('aria-label',label)
            trigger.onclick=()=>{
                const old=this.panel.querySelector('.show95')
                old?.classList.remove('show95')
                if(old!==c)c.classList.add('show95')
            }
            c.append(trigger,box);
            const count98=box.querySelector('.cb-floor-stock,.cb-wallpaper-stock')?.textContent.match(/[0-9]+/);
            if(count98 && Number(count98[0])>0){
                const badge=document.createElement('span');
                badge.className='stock98';
                badge.textContent='×'+count98[0];
                c.append(badge);
            }
        }

        const max = this.getMaxPage();

        find('#cb-page').textContent =
            `${this.page + 1} / ${max + 1}`;

        this.panel.querySelectorAll('[data-page]')
            .forEach(button => {
                const direction = button.dataset.page;

                button.disabled =
                    ['first', 'left'].includes(direction)
                        ? this.page === 0
                        : this.page === max;
            });
    }
}


function trItem(name) {
    return ({
        'Product Shelf': 'Ürün Reyonu',
        'Fruit Stand': 'Meyve Standı',
        'Refrigerator': 'Buzdolabı',
        'Checkout': 'Kasa',
        'Bakery Shelf': 'Ekmek Reyonu',
        'Plant': 'Bitki'
    })[name] ?? name;
}

function install96(ui) {
    const panel=ui.panel;
    const find=id=>panel.querySelector('#'+id);
    const picture=name=>{
        const img=document.createElement('img');
        img.src=icon(name+'96');
        img.alt='';
        img.draggable=false;
        return img;
    };
    for(const [id,name] of [['cb-build-tab','catalog'],['cb-storage-shortcut','storage'],['rotate-furniture','rotate']]){
        const btn=find(id);
        btn.replaceChildren(picture(name));
        btn.setAttribute('aria-label',btn.title||'Döndür');
    }
    const tip=document.createElement('div');
    tip.id='build-tip96';
    tip.setAttribute('role','tooltip');
    document.body.append(tip);
    let current=null;
    const hide=()=>{current=null;tip.hidden=true;};
    hide();
    window.addEventListener('resize',hide);
    panel.addEventListener('click',hide,true);
    panel.addEventListener('keydown',e=>{if(e.key==='Escape')hide();});
    new MutationObserver(()=>{if(panel.classList.contains('hidden'))hide();})
        .observe(panel,{attributes:true,attributeFilter:['class']});
    ui.details96=()=>{
        hide();
        find('cb-build-tab').setAttribute('aria-pressed',String(ui.mode==='build'));
        find('cb-storage-shortcut').setAttribute('aria-pressed',String(ui.mode==='inventory'));
        const placed=new Map();
        for(const item of ui.build.placement?.items||[])
            placed.set(item.checkoutModel998??item.type,(placed.get(item.checkoutModel998??item.type)||0)+1);
        for(const card of panel.querySelectorAll('#cb-items [data-buy],#cb-items [data-stored]')){
            const key=card.dataset.buy||card.dataset.stored;
            const data=FurnitureData[key];
            if(!data)continue;
            const count=placed.get(key)||0;
            const stored=ui.build.scene.furnitureInventory?.getQuantity(key)||0;
            if(count+stored && card.dataset.buy){
                const badge=picture('owned');
                badge.className='owned96';
                badge.alt='Sende var';
                card.append(badge);
            }
            const level=data.requiredLevel??data.level??1;
            const label=catalogTR(data.name);
            const category=categories.find(([id])=>id===ui.category)?.[1];
            const product=ProductData[key]?.name;
            const group=product?({'Groceries':'Zeytinyağı','Fruit':'Meyve','Vegetables':'Sebze','Bread':'Ekmek','Dairy':'Süt Ürünleri','Books':'Kitaplar'}[product]||catalogTR(product)):
                (card.dataset.stored?'Envanter':category);
            const luxury=points105(decorations96[key]??attractions96[key],{data});
            const info=['Markette '+count+' · Envanterde '+stored];
            const slots=shelfLimit(key,ui.build.scene.placement.items,ui.build.economy.level);
            if(slots)info.push('Reyonlar '+slots.used+'/'+slots.limit+' · Yeni hak '+slots.next+'. seviyede');
            if(data.department110&&ProductData[key]){
                info.push(data.department110+' · Birim fiyat '+ProductData[key].sellPrice+' jeton','Kapasite '+data.capacity.toLocaleString('tr-TR'));
            }
            if(data.category==='attraction')info.unshift('%'+Math.round(data.budgetBonus*100)+' daha fazla bütçe','Şarj süresi · '+(data.chargeDuration>=3600000?data.chargeDuration/3600000+' saat':data.chargeDuration/60000+' dk'));
            if(data.boost10){
                const [,,period,unit,cost,description]=boosts[key];
                info.push(description,'7 gün · '+cost+' '+({cash:'nakit',shopper:'müşteri kartı',quickDelivery:'teslimat kartı'})[unit]);
            }
            if(level>ui.build.economy.level)info.push(level+'. seviyede açılır');
            else if(card.dataset.buy && !ui.build.economy.canAfford(data.price))info.push('Yetersiz jeton');
            card.removeAttribute('title');
            card.setAttribute('aria-label',[label,group,...info,luxury+' lüks puanı',card.querySelector('.cb-price')?.textContent].join(', '));
            const show=()=>{
                if(!ui.build.active)return;
                current=card;
                tip.replaceChildren();
                const line=(tag,text)=>{
                    const el=document.createElement(tag);
                    el.textContent=text;
                    tip.append(el);
                    return el;
                };
                line('b',label);
                const art=card.querySelector('.cb-item-image')?.cloneNode(true);
                if(art)tip.append(art);
                if(group && group!==label)line('strong',group);
                const points=line('span',luxury+' Lüks Puanı');
                const gem=document.createElement('img');
                gem.src=BASE+'assets/icons/luxury.png';
                gem.alt='';
                points.prepend(gem);
                for(const msg of info)line('small',msg);
                tip.hidden=false;
                const r=card.getBoundingClientRect();
                tip.style.left=Math.max(4,Math.min(innerWidth-tip.offsetWidth-4,r.left+(r.width-tip.offsetWidth)/2))+'px';
                tip.style.top=Math.max(3,r.top-tip.offsetHeight-14)+'px';
            };
            if(card.matches(':hover') && !document.body.classList.contains('dragging97'))show();
            card.onmouseenter=show;
            card.onfocus=show;
            card.onmouseleave=card.onblur=()=>{if(current===card)hide();};
        }
    };
}
