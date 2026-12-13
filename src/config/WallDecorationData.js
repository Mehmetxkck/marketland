// ML10.4

// ML998
import {walls998} from '../config/Catalog998.js';
export const WallDecorationData = Object.freeze({
    ...walls998,
    painting: {
        name: 'Classic Painting',
        price: 350,
        luxury: 15,
        width: 2,
        icon: '🖼️',
        requiredLevel: 1
    },

    clock: {
        name: 'Wall Clock',
        price: 250,
        luxury: 10,
        width: 2,
        icon: '🕒',
        requiredLevel: 1
    },

    wallLamp: {
        name: 'Wall Lamp',
        price: 450,
        luxury: 25,
        width: 2,
        icon: '💡',
        requiredLevel: 2
    },

    luxuryPainting: {
        name: 'Luxury Painting',
        price: 1500,
        luxury: 100,
        width: 2,
        icon: '🎨',
        requiredLevel: 5
    }
});



export const saleWalls104=Object.keys(WallDecorationData).filter(id=>!['clock','wallLamp'].includes(id));
