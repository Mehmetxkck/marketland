// ML10.10

// ML10.7

function pricedOffer107(key, offer, sellPrice) {
    const result = applyOrderMastery(key, offer, sellPrice);
    const exactPrice = (offer.productId === 'vegetables' && offer.id === 'rupert')
        || ['magazine','games107','ice107','frame107'].includes(offer.productId);
    if (!exactPrice) return result;
    return {...result, cost:offer.cost, profit:result.revenue - offer.cost};
}

import { applyOrderMastery } from '../systems/OrderMastery.js';
import {
    getDefaultProduct,
    getProductById,
    getProductSupplier
} from './ProductCatalog.js';

import {
    getProductIdFromStorageKey
} from './ProductIdentity.js';

export const Suppliers = [
    {
        id: 'express',
        name: 'Express Supplier',
        icon: '🚐',
        quantity: 10,
        priceMultiplier: 1.2,
        timeMultiplier: 1
    },
    {
        id: 'local',
        name: 'Local Supplier',
        icon: '🚚',
        quantity: 25,
        priceMultiplier: 1,
        timeMultiplier: 4
    },
    {
        id: 'wholesale',
        name: 'Wholesale Supplier',
        icon: '🚛',
        quantity: 100,
        priceMultiplier: 0.8,
        timeMultiplier: 12
    }
];

export const ProductData = {
    shelf: {
        name: 'Groceries',
        icon: '🥫',
        sellPrice: 25,
        restockPrice: 10,
        xp: 3,
        deliveryTime: 15,
        suppliers: Suppliers
    },

    fruit: {
        name: 'Fresh Fruits',
        icon: '🍎',
        sellPrice: 35,
        restockPrice: 15,
        xp: 4,
        deliveryTime: 20,
        suppliers: Suppliers
    },

    fridge: {
        name: 'Cold Drinks',
        icon: '🥤',
        sellPrice: 45,
        restockPrice: 20,
        xp: 5,
        deliveryTime: 30,
        suppliers: Suppliers
    },

    bakery: {
        name: 'Bread',
        icon: '🥖',
        sellPrice: 30,
        restockPrice: 12,
        xp: 3,
        deliveryTime: 15,
        suppliers: Suppliers
    }
};

export function getCatalogProduct(type) {
    const id = getProductIdFromStorageKey(type);

    return id
        ? getProductById(id)
        : null;
}

export function registerOriginalSuppliers() {
    for (const [type, data] of Object.entries(ProductData)) {
        const product = getDefaultProduct(type);

        if (!product) continue;

        data.suppliers = product.suppliers.map(
            supplier => ({
                ...supplier,
                icon: '🚚'
            })
        );
    }
}

export function getSupplierOffer(type, supplierId) {
    const originalProduct = getCatalogProduct(type);

    if (originalProduct) {
        const supplier = getProductSupplier(
            originalProduct.id,
            supplierId
        );

        if (!supplier) return null;

        const revenue =
            originalProduct.sellPrice *
            supplier.quantity;

        return pricedOffer107(type, {
            ...supplier,
            icon: '🚚',
            productId: originalProduct.id,
            revenue,
            profit: revenue - supplier.cost
        }, originalProduct.sellPrice);
    }

    if (!Object.hasOwn(ProductData, type)) {
        return null;
    }

    const product = ProductData[type];

    const supplier = product.suppliers.find(
        item => item.id === supplierId
    );

    if (!supplier) return null;

    if(supplier.final110){
        const result=applyOrderMastery(type,supplier,product.sellPrice);
        return {...result,cost:supplier.cost,profit:result.revenue-supplier.cost};
    }
    const cost = Math.ceil(
        product.restockPrice *
        supplier.quantity *
        supplier.priceMultiplier
    );

    const duration = Math.ceil(
        product.deliveryTime *
        supplier.timeMultiplier
    );

    const revenue =
        product.sellPrice * supplier.quantity;

    return pricedOffer107(type, {
        ...supplier,
        cost,
        duration,
        revenue,
        profit: revenue - cost
    }, product.sellPrice);
}

export function getProductTypes() {
    return Object.keys(ProductData);
}

export function getProduct(type) {
    const original = getCatalogProduct(type);

    if (original) {
        return {
            ...ProductData[original.category],
            ...original,
            productId: original.id
        };
    }

    return Object.hasOwn(ProductData, type)
        ? ProductData[type]
        : null;
}
