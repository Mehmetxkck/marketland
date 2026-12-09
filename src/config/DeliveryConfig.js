export const DeliveryConfig = {
    maxOrders: 4,

    updateInterval: 1000,

    damage: {
        enabled: true,

        minimumLevel: 1,

        supplierChances: {
            express: 0.03,
            local: 0.08,
            wholesale: 0.15
        },

        defaultChance: 0.05,

        minDamageRatio: 0.10,
        maxDamageRatio: 0.40,

        refundRatio: 1.0
    },

    rewards: {
        productsPerXP: 10,
        minimumXP: 1
    }
};