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
            color: 0xffffff
        },
        {
            id: 'spill',
            name: 'Spilled Drink',
            color: 0x94613e
        },
        {
            id: 'wrapper',
            name: 'Food Wrapper',
            color: 0xe8b74a
        },
        {
            id: 'dust',
            name: 'Dust',
            color: 0x918579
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