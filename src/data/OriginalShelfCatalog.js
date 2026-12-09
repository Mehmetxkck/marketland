import { FurnitureData } from './FurnitureData.js';
import { ProductData } from './ProductData.js';

export const OriginalShelfCatalog = [
    ['fruit', 'Produce', 'produce', '🍎', 1],
    ['books', 'Books', 'books', '📚', 2],
    ['shelf', 'Grocery', 'grocery', '🛒', 1],
    ['frozen', 'Freezer', 'freezer', '🧊', 3],
    ['household', 'Household Essentials', 'household-essentials', '🧻', 4],
    ['musicMovies', 'Music & Movies', 'music-movies', '💿', 5],
    ['toys', 'Toys', 'toys', '🧸', 6],
    ['beauty', 'Beauty', 'beauty', '💄', 7],
    ['apparels', 'Apparels', 'apparels', '👕', 8],
    ['garden', 'Garden', 'garden', '🪴', 9],
    ['kitchenAppliances', 'Kitchen Appliances', 'kitchen-appliances', '☕', 10],
    ['sports', 'Sports', 'sports', '🏀', 11],
    ['homeImprovement', 'Home Improvement', 'home-improvement', '🔨', 12],
    ['kitchenware', 'Kitchenware', 'kitchenware', '🍴', 13],
    ['shoes', 'Shoes', 'shoes', '👟', 14],
    ['electronics', 'Electronics', 'electronics', '📱', 15],
    ['accessories', 'Accessories', 'accessories', '👜', 16],
    ['homeAppliances', 'Home Appliances', 'home-appliances', '🧹', 17],
    ['musicalInstruments', 'Musical Instruments', 'musical-instruments', '🎸', 18],
    ['fitness', 'Fitness', 'fitness', '🏋️', 19],
    ['homeEntertainment', 'Home Entertainment', 'home-entertainment', '📺', 20],
    ['computer', 'Computer', 'computer', '💻', 21],
    ['furniture', 'Furniture', 'furniture', '🛋️', 22],
    ['whiteGoods', 'White Goods', 'white-goods', '🧺', 23],
    ['auto', 'Auto', 'auto', '🚗', 24],
    ['antiques', 'Antiques', 'antiques', '🏺', 25],
    ['homeLuxury', 'Home Luxury', 'home-luxury', '💎', 26],
    ['watercrafts', 'Watercrafts', 'watercrafts', '⛵', 27],
    ['exoticItems', 'Exotic Items', 'exotic-items', '🔮', 28],
    ['robots', 'Robots', 'robots', '🤖', 30]
].map(([id, name, sprite, icon, level]) => ({
    id,
    name,
    sprite,
    icon,
    level
}));

export function registerOriginalShelfCatalog() {
    const suppliers = ProductData.shelf.suppliers;

    for (const category of OriginalShelfCatalog) {
        const {
            id,
            name,
            sprite,
            icon,
            level
        } = category;

        const existingProduct = ProductData[id];
        const existingFurniture = FurnitureData[id];

        const sellPrice = Math.round(
            25 * Math.pow(1.16, level - 1)
        );

        const furniturePrice = Math.round(
            300 * Math.pow(1.14, level - 1)
        );

        ProductData[id] = {
            sellPrice,
            restockPrice: Math.ceil(sellPrice * 0.45),
            xp: Math.max(3, Math.ceil(level * 1.5)),
            deliveryTime: 15 + level * 3,
            suppliers,
            ...existingProduct,
            name,
            icon,
            originalCategory: true,
            originalSprite: sprite
        };

        FurnitureData[id] = {
            price: furniturePrice,
            color: 0x8ba9b5,
            visualHeight: 75,
            capacity: 20,
            width: 2,
            height: 1,
            ...existingFurniture,
            name: `${name} Display`,
            icon,
            level,
            requiredLevel: level,
            originalCategory: true,
            originalSprite: sprite,
            expandedCatalog: true
        };
    }
}