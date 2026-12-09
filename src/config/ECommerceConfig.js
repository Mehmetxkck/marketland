export const ECommerceConfig = {
    machine: {
        name: 'E-Commerce Machine',
        icon: '💻',

        price: 2500,
        requiredLevel: 3,

        width: 2,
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

        expirationTime: 180,

        preparationTimePerProduct: 2,

        priceMultiplier: 1.15,

        xpPerProduct: 2
    }
};