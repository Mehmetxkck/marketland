export const BreadProduct = {
    id: 'bread',
    category: 'bakery',
    name: 'Bread',
    icon: '🥖',
    image: 'bread.webp',
    sellPrice: 6,
    warehouseCapacity: 2300,
    requiredLevel: 1,

    suppliers: [
        {
            id: 'rupert',
            name: 'Rupert',
            duration: 120,
            cost: 33,
            quantity: 26,
            xp: 21
        },
        {
            id: 'janice',
            name: 'Janice',
            duration: 14400,
            cost: 1203,
            quantity: 648,
            xp: 926
        },
        {
            id: 'eric',
            name: 'Eric',
            duration: 43200,
            cost: 3917,
            quantity: 1534,
            xp: 2382
        }
    ]
};
