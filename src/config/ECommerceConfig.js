export const ECommerceConfig = {
    machine: {
        name: 'E-Ticaret Kiosku',
        icon: '💻',

        price: 0,
        requiredLevel: 10,

        width: 1,
        height: 1,

        visualHeight: 90,
        color: 0x479dc7,

        capacity: 0
    },

    orders: {
        maxOrdersPerMachine: 3,

        generationInterval: 30000,

        minimumQuantity: 5,
        maximumQuantity: 20,

        expirationTime: 24 * 60 * 60,

        preparationTimePerProduct: 2,

        priceMultiplier: 1.15,

        xpPerProduct: 2,

        minimumProductTypes: 1,
        maximumProductTypes: 4,

        minimumThumbs: 1,
        maximumThumbs: 5
    },

    history: {
        maximumRecords: 100
    },

    offline: {
        enabled: true
    }
};