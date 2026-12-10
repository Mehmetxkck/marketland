export const FruitProduct = {
    id: 'fresh_fruit',
    category: 'fruit',
    name: 'Fruit',
    icon: '🍊',
    image: 'fruit.webp',

    sellPrice: 5,
    warehouseCapacity: 2500,

    // Temporary until original level is verified.
    requiredLevel: 1,

    suppliers: [
        {
            id: 'rupert',
            name: 'Rupert',
            duration: 60,
            cost: 16,
            quantity: 18,
            xp: 22
        },
        {
            id: 'janice',
            name: 'Janice',
            duration: 7200,
            cost: 649,
            quantity: 460,
            xp: 449
        },
        {
            id: 'eric',
            name: 'Eric',
            duration: 43200,
            cost: 3193,
            quantity: 1650,
            xp: 2393
        }
    ]
};

export function getFruitSupplier(supplierId) {
    return FruitProduct.suppliers.find(
        supplier => supplier.id === supplierId
    ) ?? null;
}

export function getFruitSupplierProfit(supplierId) {
    const supplier = getFruitSupplier(supplierId);

    if (!supplier) return null;

    const revenue =
        supplier.quantity * FruitProduct.sellPrice;

    return {
        revenue,
        cost: supplier.cost,
        profit: revenue - supplier.cost
    };
}
