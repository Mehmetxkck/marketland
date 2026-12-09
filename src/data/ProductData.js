const suppliers = [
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
        suppliers
    },

    fruit: {
        name: 'Fresh Fruits',
        icon: '🍎',
        sellPrice: 35,
        restockPrice: 15,
        xp: 4,
        deliveryTime: 20,
        suppliers
    },

    fridge: {
        name: 'Cold Drinks',
        icon: '🥤',
        sellPrice: 45,
        restockPrice: 20,
        xp: 5,
        deliveryTime: 30,
        suppliers
    },

    bakery: {
        name: 'Bread',
        icon: '🥖',
        sellPrice: 30,
        restockPrice: 12,
        xp: 3,
        deliveryTime: 15,
        suppliers
    }
};

export function getSupplierOffer(type, supplierId) {
    const product = ProductData[type];

    if (!product) return null;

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

    return {
        ...supplier,
        cost,
        duration,
        revenue:
            product.sellPrice * supplier.quantity,
        profit:
            product.sellPrice * supplier.quantity - cost
    };
}