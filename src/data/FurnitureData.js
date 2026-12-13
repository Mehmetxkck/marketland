// ML10.2
import {installPrizes102} from '../systems/Rewards102.js';
// ML10.0
import {register10} from '../systems/Gadgets10.js';
import {AttractionData as machines10} from './AttractionData.js';
// ML998
import {counters998} from '../config/Catalog998.js';
export const FurnitureData = {
    shelf: {
        name: 'Product Shelf',
        price: 250,
        width: 2,
        height: 1,
        visualHeight: 75,
        color: 0xb98b57,
        icon: '🛒',
        capacity: 20
    },

    fruit: {
        name: 'Fruit Stand',
        price: 350,
        width: 1,
        height: 1,
        visualHeight: 40,
        color: 0x9c673d,
        icon: '🍎',
        capacity: 25
    },

    fridge: {
        name: 'Refrigerator',
        price: 500,
        width: 2,
        height: 1,
        visualHeight: 95,
        color: 0x91c9de,
        icon: '🧊',
        capacity: 30
    },

    checkout: {
        name: 'Checkout',
        price: 400,
        width: 2,
        height: 2,
        visualHeight: 35,
        color: 0x66a6cf,
        icon: '💳',
        capacity: 0
    },

    bakery: {
        name: 'Bakery Shelf',
        price: 300,
        width: 1,
        height: 1,
        visualHeight: 65,
        color: 0xd8a46c,
        icon: '🥖',
        capacity: 20
    },

    plant: {
        name: 'Plant',
        price: 100,
        width: 1,
        height: 1,
        visualHeight: 35,
        color: 0x459a43,
        icon: '🪴',
        capacity: 0
    }
};
for (const [id,[name,price]] of Object.entries(counters998)) {
    FurnitureData[id]={...FurnitureData.checkout,name,price,checkoutModel998:id};
}

register10(FurnitureData,machines10);

installPrizes102(FurnitureData,machines10);
