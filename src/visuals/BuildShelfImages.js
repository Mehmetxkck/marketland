// ML10.9

// ML10.7

// ML10.6

// ML10.0

// ML998
import {counters998,counterPath998} from '../config/Catalog998.js';
const BASE = import.meta.env.BASE_URL;

const SHELF_IMAGES = {
    shelf: 'grocery',
    fruit: 'produce-fruit',
    bakery: 'produce-bread',
    bread: 'produce-bread',
    vegetables: 'produce-vegetables',
    nuts: 'produce-nuts',
    fridge: 'white-goods',
    refrigerator: 'white-goods',
    meat: 'freezer',
    frozen: 'freezer',
    freezer: 'freezer',
    books: 'books',
    household: 'household-essentials',
    musicMovies: 'music-movies',
    toys: 'toys',
    beauty: 'beauty',
    apparels: 'apparels',
    garden: 'garden',
    kitchenAppliances: 'kitchen-appliances',
    sports: 'sports',
    homeImprovement: 'home-improvement',
    kitchenware: 'kitchenware',
    shoes: 'shoes',
    electronics: 'electronics',
    accessories: 'accessories',
    homeAppliances: 'home-appliances',
    musicalInstruments: 'musical-instruments',
    fitness: 'fitness',
    homeEntertainment: 'home-entertainment',
    computer: 'computer',
    furniture: 'furniture',
    whiteGoods: 'white-goods',
    auto: 'auto',
    antiques: 'antiques',
    homeLuxury: 'home-luxury',
    watercrafts: 'watercrafts',
    exoticItems: 'exotic-items',
    robots: 'robots'
};

const NAME_IMAGES = [
    [/meat|fish counter/i, 'freezer'],
    [/refrigerator|fridge/i, 'white-goods'],
    [/vegetable/i, 'produce-vegetables'],
    [/fruit/i, 'produce-fruit'],
    [/bread|bakery/i, 'produce-bread'],
    [/nuts/i, 'produce-nuts'],
    [/grocery/i, 'grocery']
];

export function getBuildShelfImage(type, data = {}) {
    if(data.sheet109)return BASE+'assets/stands109/s'+data.sheet109+'-0.webp';
    if(type==='shelf')return BASE+'assets/shelves/bottle-display-0.png';
    if(type==='ecommerce')return BASE+'assets/machines993/kiosk0.png';
    if(['ice107','frame107','sut106','et106','kitap106','icecek106'].includes(type))return BASE+'assets/shelves/'+type+'-0.png';
    if(type==='books')return BASE+'assets/shelves/stationery-0.png';
    if(data.views)return BASE+'assets/models10/'+data.views[0]+'.webp';
    if(counters998[type])return BASE+counterPath998(type,3);
    if (type === 'checkout') return `${BASE}assets/models10/checkout-3.webp`;
    const name = data.name ?? '';

    const matched = NAME_IMAGES.find(
        ([pattern]) => pattern.test(name)
    );

    const sprite =
        matched?.[1] ??
        data.originalSprite ??
        SHELF_IMAGES[type];

    if (!sprite) return null;

    const filename = sprite.endsWith('.png')
        ? sprite
        : `${sprite}.png`;

    return `${BASE}assets/shelves/${filename}`;
}

export function renderBuildShelfImage(type, data = {}) {
    const image = getBuildShelfImage(type, data);

    if (!image) {
        return `<span>${data.icon ?? '📦'}</span>`;
    }

    return `
        <img
            class="build-shelf-preview"
            src="${image}"
            alt=""
            draggable="false"
        >
    `;
}
