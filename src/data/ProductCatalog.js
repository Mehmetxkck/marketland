// ML10.7
import {extraProducts107} from '../config/Play107.js';
import { BreadProduct } from './BreadProduct.js';
import { NutsProduct } from './NutsProduct.js';
import { FruitProduct } from './FruitProduct.js';

export const ProductCatalog = {
    vegetables: {
        id: 'vegetables',
        category: 'fruit',
        name: 'Vegetables',
        icon: '🥦',
        sellPrice: 9,
        warehouseCapacity: 3000,
        requiredLevel: 1,

        suppliers: [
            {
                id: 'rupert',
                name: 'Rupert',
                duration: 300,
                cost: 194,
                quantity: 38,
                xp: 34
            },
            {
                id: 'janice',
                name: 'Janice',
                duration: 21600, unlock107:6,
                cost: 2500,
                quantity: 703,
                xp: 1404
            },
            {
                id: 'eric',unlock107:10,
                name: 'Eric',
                duration: 86400,
                cost: 8695,
                quantity: 1977,
                xp: 4893
            }
        ]
    },

    newspaper: {
        id: 'newspaper',
        category: 'books',
        name: 'Newspaper',
        icon: '📰',
        sellPrice: 5,
        warehouseCapacity: 2500,
        requiredLevel: 2,

        suppliers: [
            {
                id: 'janice',
                name: 'Janice',
                duration: 180,
                cost: 26,
                quantity: 36,
                xp: 25
            },
            {
                id: 'laura',
                name: 'Laura',
                duration: 14400,
                cost: 912,
                quantity: 697,
                xp: 931
            },
            {
                id: 'bernard',
                name: 'Bernard',
                duration: 43200,
                cost: 3193,
                quantity: 1650,
                xp: 2393
            }
        ]
    },

    fresh_fruit: FruitProduct,
    bread: BreadProduct,
    nuts: NutsProduct,
    ...extraProducts107
};

export function getProductById(id) {
    return Object.hasOwn(ProductCatalog, id)
        ? ProductCatalog[id]
        : null;
}

export function getProductsByCategory(category) {
    return Object.values(ProductCatalog).filter(
        product => product.category === category
    );
}

export function getDefaultProduct(category) {
    return getProductsByCategory(category)[0] ?? null;
}

export function getProductSupplier(productId, supplierId) {
    const product = getProductById(productId);

    if (!product) return null;

    return product.suppliers.find(
        supplier => supplier.id === supplierId
    ) ?? null;
}

export function getUnlockedProducts(category, level) {
    return getProductsByCategory(category).filter(
        product => level >= product.requiredLevel
    );
}

export function getSupplierProfit(productId, supplierId) {
    const product = getProductById(productId);

    const supplier = getProductSupplier(
        productId,
        supplierId
    );

    if (!product || !supplier) return null;

    const revenue =
        product.sellPrice * supplier.quantity;

    return {
        revenue,
        cost: supplier.cost,
        profit: revenue - supplier.cost
    };
}
