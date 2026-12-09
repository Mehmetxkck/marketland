export const DeliveryConfig = {
    maxOrders: 4,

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
    }
};