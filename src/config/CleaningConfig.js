export const CleaningConfig = {
    enabled: true,

    minimumLevel: 1,

    dirtSpawnChance: 0.15,

    maxDirt: 20,

    cleanReward: 5,

    cleanXP: 1,

    happinessPenalty: 10,

    dirtTypes: [
        {
            id: 'paper',
            name: 'Paper',
            icon: '📄',
            color: 0xe9e6dc
        },
        {
            id: 'spill',
            name: 'Spilled Drink',
            icon: '💧',
            color: 0x94704b
        },
        {
            id: 'wrapper',
            name: 'Food Wrapper',
            icon: '🍬',
            color: 0xd87543
        },
        {
            id: 'dust',
            name: 'Dust',
            icon: '🧹',
            color: 0x999080
        }
    ],

    robot: {
        name: 'Robo-Cleaner',

        price: 1500,

        requiredLevel: 3,

        batteryCapacity: 20,

        rechargeCost: 100,

        rechargeDuration: 30000,

        cleanDuration: 1200,

        moveDuration: 220
    }
};