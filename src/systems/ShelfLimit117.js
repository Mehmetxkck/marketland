import { ProductData } from '../data/ProductData.js';
import { StarterFurniture } from './StarterMarket.js';

const shelf = type => Object.hasOwn(ProductData, type);
const count = items => items.reduce((n,item) => n + Number(shelf(item.type)), 0);

export function shelfLimit(type, items, level) {
    if (!shelf(type)) return null;
    // The catalog is populated during startup, after module imports.
    const base = count(StarterFurniture);
    const used = count(items);
    const limit = base + Math.floor(level / 2);
    const next = 2 * (Math.max(used, limit) - base + 1);
    return {used, limit, next, full: used >= limit};
}
