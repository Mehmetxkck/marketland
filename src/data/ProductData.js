import {
    getDefaultProduct,
    getProductSupplier
} from './ProductCatalog.js';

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
    if (!Object.hasOwn(ProductData, type)) {
        return null;
    }

    const product = ProductData[type];

    const originalProduct = getDefaultProduct(type);

    if (originalProduct) {
        const originalSupplier = getProductSupplier(
            originalProduct.id,
            supplierId
        );

        if (originalSupplier) {
            const revenue =
                originalProduct.sellPrice *
                originalSupplier.quantity;

            return {
                ...originalSupplier,
                icon: '🚚',
                productId: originalProduct.id,
                revenue,
                profit: revenue - originalSupplier.cost
            };
        }
    }

    const supplier = product.suppliers.find(
        item => item.id === supplierId
    );

    if (!supplier) return null;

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

    return {
        ...supplier,
        cost,
        duration,
        revenue,
        profit: revenue - cost
    };
}

export function getProductTypes() {
    return Object.keys(ProductData);
}

export function getProduct(type) {
    return Object.hasOwn(ProductData, type)
        ? ProductData[type]
        : null;
}
