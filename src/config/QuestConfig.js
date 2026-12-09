export const QuestConfig = {
    quests: [
        {
            id: 'first_market',
            name: 'Open for Business',
            description: 'Serve 10 customers.',
            metric: 'customers',
            target: 10,
            coins: 250,
            xp: 25
        },
        {
            id: 'first_sales',
            name: 'Successful Market',
            description: 'Earn 1,000 coins from customer sales.',
            metric: 'sales',
            target: 1000,
            coins: 500,
            xp: 50
        },
        {
            id: 'products',
            name: 'Shopping Spree',
            description: 'Sell 50 products.',
            metric: 'products',
            target: 50,
            coins: 750,
            xp: 75
        },
        {
            id: 'expansion',
            name: 'Growing Business',
            description: 'Expand your market once.',
            metric: 'expansions',
            target: 1,
            coins: 1000,
            xp: 100
        },
        {
            id: 'luxury',
            name: 'Luxury Market',
            description: 'Reach 300 Luxury Points.',
            metric: 'luxury',
            target: 300,
            coins: 1000,
            xp: 100
        },
        {
            id: 'security',
            name: 'Market Guardian',
            description: 'Catch 3 shoplifters.',
            metric: 'caught',
            target: 3,
            coins: 750,
            xp: 75
        },
        {
            id: 'online',
            name: 'Digital Business',
            description: 'Complete 5 online orders.',
            metric: 'onlineOrders',
            target: 5,
            coins: 1500,
            xp: 150
        },
        {
            id: 'advertising',
            name: 'Famous Market',
            description: 'Complete 3 advertising campaigns.',
            metric: 'campaigns',
            target: 3,
            coins: 1500,
            xp: 150
        },
        {
            id: 'level10',
            name: 'Market Master',
            description: 'Reach level 10.',
            metric: 'level',
            target: 10,
            coins: 5000,
            xp: 500
        }
    ],

    dailyQuests: [
        {
            id: 'daily_customers',
            name: 'Busy Day',
            description: 'Serve 20 customers today.',
            metric: 'customers',
            target: 20,
            coins: 500,
            xp: 50
        },
        {
            id: 'daily_sales',
            name: 'Daily Revenue',
            description: 'Earn 2,000 coins from customer sales today.',
            metric: 'sales',
            target: 2000,
            coins: 750,
            xp: 75
        },
        {
            id: 'daily_products',
            name: 'Daily Shopping',
            description: 'Sell 30 products today.',
            metric: 'products',
            target: 30,
            coins: 500,
            xp: 50
        }
    ],

    collectionDropChance: 0.15,

    collections: [
        {
            id: 'grocery',
            name: 'Grocery Collection',
            coins: 1000,
            xp: 100,
            items: [
                { id: 'milk', name: 'Milk', icon: '🥛' },
                { id: 'cheese', name: 'Cheese', icon: '🧀' },
                { id: 'eggs', name: 'Eggs', icon: '🥚' },
                { id: 'bread', name: 'Bread', icon: '🍞' },
                { id: 'butter', name: 'Butter', icon: '🧈' }
            ]
        },
        {
            id: 'fruit',
            name: 'Fruit Collection',
            coins: 1500,
            xp: 150,
            items: [
                { id: 'apple', name: 'Apple', icon: '🍎' },
                { id: 'banana', name: 'Banana', icon: '🍌' },
                { id: 'orange', name: 'Orange', icon: '🍊' },
                { id: 'grapes', name: 'Grapes', icon: '🍇' },
                { id: 'pear', name: 'Pear', icon: '🍐' }
            ]
        },
        {
            id: 'shopping',
            name: 'Shopping Collection',
            coins: 2500,
            xp: 250,
            items: [
                { id: 'cart', name: 'Cart', icon: '🛒' },
                { id: 'basket', name: 'Basket', icon: '🧺' },
                { id: 'receipt', name: 'Receipt', icon: '🧾' },
                { id: 'wallet', name: 'Wallet', icon: '👛' },
                { id: 'bag', name: 'Bag', icon: '🛍️' }
            ]
        }
    ]
};