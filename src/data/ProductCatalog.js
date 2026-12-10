export const ProductCatalog = {
    vegetable: {
        id: 'vegetable',
        name: 'Vegetable',
        category: 'fruit',
        icon: '🥬',
        sellPrice: 9,
        warehouseCapacity: 3000,
        requiredLevel: 1,
        verified: true,

        suppliers: [
            {
                id: 'rupert',
                name: 'Rupert',
                duration: 300,
                cost: 102,
                quantity: 38,
                xp: 34
            },
            {
                id: 'janice',
                name: 'Janice',
                duration: 21600,
                cost: 2500,
                quantity: 703,
                xp: 1404
            },
            {
                id: 'eric',
                name: 'Eric',
                duration: 86400,
                cost: 8695,
                quantity: 1977,
                xp: 4893
            }
        ]
    },

    freshFruit: {
        id: 'freshFruit',
        name: 'Fruit',
        category: 'fruit',
        icon: '🍎',
        verified: false,
        suppliers: []
    }
};

export function getCatalogProduct(id) {
    return ProductCatalog[id] ?? null;
}

export function getCategoryProducts(category) {
    return Object.values(ProductCatalog)
        .filter(product =>
            product.category === category
        );
}

export function getCatalogSupplier(productId, supplierId) {
    const product = getCatalogProduct(productId);

    if (!product) return null;

    const supplier = product.suppliers.find(
        item => item.id === supplierId
    );

    if (!supplier) return null;

    const revenue =
        product.sellPrice * supplier.quantity;

    return {
        ...supplier,
        revenue,
        profit: revenue - supplier.cost
    };
}
