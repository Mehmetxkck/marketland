// ML10.5

// ML10.0

export const CustomerData = [
    {
        id: 'daily',
        name: 'Daily Shopper',
        icon: '🛒',
        minBudget: 10,
        maxBudget: 50,
        maxPurchases: 3,
        luxuryRequired: 0,
        color: 0x528bc4
    },
    {
        id: 'student',
        name: 'Student',
        icon: '🎒',
        minBudget: 50,
        maxBudget: 100,
        maxPurchases: 3,
        luxuryRequired: 300,
        color: 0x66b85b
    },
    {
        id: 'sporty',
        name: 'Sporty',
        icon: '🏀',
        minBudget: 100,
        maxBudget: 250,
        maxPurchases: 4,
        luxuryRequired: 1000,
        color: 0xe85b43
    },
    {
        id: 'fashionista',
        name: 'Fashionista',
        icon: '👜',
        minBudget: 250,
        maxBudget: 500,
        maxPurchases: 4,
        luxuryRequired: 2000,
        color: 0xd55aaf
    },
    {
        id: 'homelover',
        name: 'Homelover',
        icon: '🏡',
        minBudget: 500,
        maxBudget: 1000,
        maxPurchases: 5,
        luxuryRequired: 3000,
        color: 0xc69b60
    },
    {
        id: 'tourist',
        name: 'Tourist',
        icon: '📷',
        minBudget: 1000,
        maxBudget: 2000,
        maxPurchases: 5,
        luxuryRequired: 5000,
        color: 0x47bcb7
    },
    {
        id: 'clubber',
        name: 'Clubber',
        icon: '🎧',
        minBudget: 2000,
        maxBudget: 3000,
        maxPurchases: 6,
        luxuryRequired: 7500,
        color: 0x7951c7
    },
    {
        id: 'geek',
        name: 'Geek',
        icon: '💻',
        minBudget: 3000,
        maxBudget: 4000,
        maxPurchases: 6,
        luxuryRequired: 10000,
        color: 0x52657c
    },
    {
        id: 'hobbyist',
        name: 'Hobbyist',
        icon: '🎨',
        minBudget: 4000,
        maxBudget: 5000,
        maxPurchases: 7,
        luxuryRequired: 15000,
        color: 0xe6a33e
    },
    {
        id: 'celebrity',
        name: 'Celebrity',
        icon: '🌟',
        minBudget: 5000,
        maxBudget: 6000,
        maxPurchases: 7,
        luxuryRequired: 20000,
        color: 0xf0c440
    },
    {
        id: 'tycoon',
        name: 'Tycoon',
        icon: '💼',
        minBudget: 6000,
        maxBudget: 8000,
        maxPurchases: 8,
        luxuryRequired: 25000,
        color: 0x303e55
    },
    {
        id: 'royal',
        name: 'Royal',
        icon: '👑',
        minBudget: 8000,
        maxBudget: 10000,
        maxPurchases: 8,
        luxuryRequired: 50000,
        color: 0x8c359d
    }
];

export function getUnlockedCustomers(luxuryPoints) {
    return CustomerData.filter(
        customer =>
            luxuryPoints >= customer.luxuryRequired
    );
}

export function getRandomCustomer(luxuryPoints,boosted=false) {
    const unlocked =
        getUnlockedCustomers(luxuryPoints);

    if(boosted&&unlocked.length>1){
        const star=unlocked.find(c=>c.id==='celebrity');
        if(star&&Math.random()<1/(unlocked.length-1))return star;
    }
    return unlocked[
        Math.floor(Math.random() * unlocked.length)
    ];
}

export function generateBudget(customerType) {
    return customerType.maxBudget;
}



