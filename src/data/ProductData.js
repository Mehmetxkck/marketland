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

export function getSupplierOffer(
    type,
    supplierId
) {
    if (!Object.hasOwn(ProductData, type)) {
        return null;
    }

    const product = ProductData[type];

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
        product.sellPrice *
        supplier.quantity;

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