import { FurnitureData } from './FurnitureData.js';

import {
    ProductData,
    getProduct
} from './ProductData.js';

export const ProduceDisplays = Object.freeze({
    bakery: {
        name: 'Bread Display',
        productId: 'bread',
        sprite: 'produce-bread',
        icon: '🥖'
    },

    'product:fresh_fruit': {
        name: 'Fruit Display',
        productId: 'fresh_fruit',
        sprite: 'produce-fruit',
        icon: '🍎'
    },

    fruit: {
        name: 'Vegetable Display',
        productId: 'vegetables',
        sprite: 'produce-vegetables',
        icon: '🥦'
    },

    nuts: {
        name: 'Nut Display',
        productId: 'nuts',
        sprite: 'produce-nuts',
        icon: '🥜'
    }
});

export function getProduceDisplay(type) {
    return Object.hasOwn(ProduceDisplays, type)
        ? ProduceDisplays[type]
        : null;
}

export function isProduceDisplay(type) {
    return getProduceDisplay(type) !== null;
}

export function migrateProduceType(type, productId) {
    if (
        type === 'fruit' &&
        productId === 'fresh_fruit'
    ) {
        return 'product:fresh_fruit';
    }

    return type;
}

export function getProduceSprite(type, stock) {
    const display = getProduceDisplay(type);

    if (!display) return null;

    return stock > 0
        ? display.sprite
        : 'produce-empty';
}

export function registerProduceDisplays() {
    const baseFurniture = {
        ...FurnitureData.fruit
    };

    const baseProduct = {
        ...ProductData.bakery
    };

    for (const [type, display] of
        Object.entries(ProduceDisplays)) {

        const product = getProduct(type);

        if (!product) {
            throw new Error(
                `Missing Produce product: ${type}`
            );
        }

        ProductData[type] = {
            ...baseProduct,
            ...ProductData[type],
            ...product,

            productId: display.productId,

            suppliers: product.suppliers.map(
                supplier => ({
                    ...supplier,
                    icon: supplier.icon ?? '🚚'
                })
            )
        };

        FurnitureData[type] = {
            ...baseFurniture,
            ...FurnitureData[type],

            width: 1,
            height: 1,
            visualHeight: 40,
            name: display.name,
            icon: display.icon,
            originalSprite: display.sprite,
            originalCategory: true,
            expandedCatalog: true,
            produceCategory: true,
            startsEmpty: true,
            fixedProductId: display.productId,
            requiredLevel: 1,
            level: 1
        };
    }
}
