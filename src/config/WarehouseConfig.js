export const WarehouseConfig = {
    productsPerPage: 4,

    initialCapacity: 10000,

    upgrades: [
        {
            capacity: 10000,
            cost: 200,
            nextCapacity: 20000
        },
        {
            capacity: 20000,
            cost: 300,
            nextCapacity: null
        }
    ],

    productCards: {
        purchaseAmount: 15,
        purchaseCashCost: 5,
        quickDeliveryMultiplier: 3
    },

    spoilage: {
        enabled: true,
        durationSeconds: 7200,
        durationMs: 7200000,
        freeRenewalMaxLevel: 20
    },

    assets: {
        productCard: 'assets/cards/product-card.png',
        damagedBox: 'assets/delivery/damaged-box.png'
    }
};
