// ML10.5
import {registerFun105} from '../config/Play105.js';
import {AttractionData as funData105} from './AttractionData.js';
// ML10.3
import {register103} from '../config/Decor103.js';
import { FurnitureData } from './FurnitureData.js';
import { ProductData } from './ProductData.js';
import { DecorationData } from './DecorationData.js';

const suppliers = [
    {
        id: 'express',
        name: 'Express Supplier',
        icon: '🚐',
        quantity: 10,
        priceMultiplier: 1.2,
        timeMultiplier: 1
    },
    {
        id: 'local',
        name: 'Local Supplier',
        icon: '🚚',
        quantity: 25,
        priceMultiplier: 1,
        timeMultiplier: 4
    },
    {
        id: 'wholesale',
        name: 'Wholesale Supplier',
        icon: '🚛',
        quantity: 100,
        priceMultiplier: 0.8,
        timeMultiplier: 12
    }
];

const products = [
    ['vegetables', 'Vegetables', '🥦', 40, 17, 4, 20],
    ['meat', 'Fresh Meat', '🥩', 85, 40, 8, 45],
    ['fish', 'Seafood', '🐟', 95, 45, 9, 50],
    ['dairy', 'Dairy Products', '🥛', 55, 25, 5, 30],
    ['snacks', 'Snacks', '🍿', 35, 14, 4, 20],
    ['chocolate', 'Chocolate', '🍫', 50, 20, 5, 25],
    ['coffee', 'Coffee', '☕', 70, 30, 7, 35],
    ['cereal', 'Cereal', '🥣', 45, 18, 5, 25],
    ['frozen', 'Frozen Food', '🧊', 80, 35, 8, 40],
    ['flowers', 'Flowers', '💐', 65, 25, 6, 30],
    ['toys', 'Toys', '🧸', 120, 55, 12, 60],
    ['electronics', 'Electronics', '🎧', 250, 120, 20, 90]
];

const shelves = [
    ['vegetables', 'Vegetable Stand', 450, 0x73a64b, 40, 25],
    ['meat', 'Meat Counter', 850, 0xc97d7d, 65, 25],
    ['fish', 'Seafood Counter', 950, 0x79b9d5, 60, 25],
    ['dairy', 'Dairy Refrigerator', 750, 0xe1e9ed, 90, 30],
    ['snacks', 'Snack Shelf', 400, 0xe5b75b, 75, 25],
    ['chocolate', 'Chocolate Shelf', 550, 0x986444, 75, 25],
    ['coffee', 'Coffee Shelf', 650, 0x79543c, 75, 25],
    ['cereal', 'Cereal Shelf', 500, 0xd6a24b, 75, 25],
    ['frozen', 'Freezer', 1000, 0x86bcd4, 45, 30],
    ['flowers', 'Flower Stand', 600, 0xd77ca4, 45, 20],
    ['toys', 'Toy Shelf', 1200, 0xb88ed5, 80, 20],
    ['electronics', 'Electronics Display', 2000, 0x647b8d, 75, 15]
];

const decorations = [
    ['palm', 'Palm Tree', '🌴', 350, 75, 0x468b43, 90],
    ['flowerspot', 'Flower Pot', '🌷', 250, 50, 0xd77ca4, 40],
    ['statue', 'Decorative Statue', '🗿', 750, 150, 0xa8a8a8, 80],
    ['fountain', 'Fountain', '⛲', 1500, 300, 0x78bcd7, 60],
    ['clock', 'Decorative Clock', '🕰️', 600, 120, 0xa77b39, 85],
    ['aquarium', 'Aquarium', '🐠', 2000, 400, 0x479dc7, 75]
];

export function registerExpandedCatalog() {
    register103(FurnitureData,DecorationData);
    registerFun105(FurnitureData,funData105,DecorationData);
    for (const [
        id, name, icon, sellPrice,
        restockPrice, xp, deliveryTime
    ] of products) {
        ProductData[id] = {
            name,
            icon,
            sellPrice,
            restockPrice,
            xp,
            deliveryTime,
            suppliers
        };
    }

    for (const [
        id, name, price, color,
        visualHeight, capacity
    ] of shelves) {
        FurnitureData[id] = {
            name,
            price,
            color,
            visualHeight,
            capacity,
            width: 2,
            height: 1,
            icon: ProductData[id].icon,
            expandedCatalog: true
        };
    }

    for (const [
        id, name, icon, price,
        luxuryPoints, color, visualHeight
    ] of decorations) {
        FurnitureData[id] = {
            name,
            icon,
            price,
            color,
            visualHeight,
            width: id === 'fountain' ? 2 : 1,
            height: id === 'fountain' ? 2 : 1,
            capacity: 0,
            expandedCatalog: true
        };

        DecorationData[id] = {
            name,
            icon,
            price,
            luxuryPoints,
            requiredLevel: 1,
            category: 'Decorations'
        };
    }
}



