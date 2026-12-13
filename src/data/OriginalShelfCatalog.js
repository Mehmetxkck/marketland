// ML10.7

// ML10.6

// ML10.4

// ML999

import { FurnitureData } from './FurnitureData.js';
import { ProductData } from './ProductData.js';

export const OriginalShelfCatalog = [
    ['fruit', 'Produce', 'produce', '🍎', 1],
    ['books', 'Kırtasiye', 'books', '📚', 2],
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
    ['shoes', 'Shoes', 'slippers', '👟', 14],
    ['electronics', 'Electronics', 'electronics', '📱', 15],
    ['accessories', 'Accessories', 'hat-rack', '👜', 16],
    ['homeAppliances', 'Home Appliances', 'hair-dryer', '🧹', 17],
    ['musicalInstruments', 'Musical Instruments', 'musical-instruments', '🎸', 18],
    ['fitness', 'Fitness', 'fitness', '🏋️', 19],
    ['homeEntertainment', 'Home Entertainment', 'tv-monitor', '📺', 20],
    ['computer', 'Computer', 'computer', '💻', 21],
    ['furniture', 'Furniture', 'furniture', '🛋️', 22],
    ['whiteGoods', 'White Goods', 'white-goods', '🧺', 23],
    ['auto', 'Auto', 'auto', '🚗', 24],
    ['antiques', 'Antiques', 'antiques', '🏺', 25],
    ['homeLuxury', 'Home Luxury', 'home-luxury', '💎', 26],
    ['watercrafts', 'Watercrafts', 'watercrafts', '⛵', 27],
    ['exoticItems', 'Exotic Items', 'exotic-items', '🔮', 28],
    ['robots', 'Robots', 'robots', '🤖', 30]
,
    ["stationery", "Stationery", "stationery", "📚", 2],
    ["seafood", "Seafood", "seafood", "🐟", 3],
    ["bottle-display", "Bottle", "bottle-display", "🍾", 1],
    ["strawberry", "Strawberry", "strawberry", "🍓", 9],
    ["espresso", "Espresso Machine", "espresso", "☕", 10],
    ["golf", "Golf Equipment", "golf", "⛳", 11],
    ["jar-display", "Jar", "jar-display", "🥫", 1],
    ["mixer", "Mixer", "mixer", "🍴", 13],
    ["bedding", "Bedding", "bedding", "🛏️", 22],
    ["poster-record", "Poster & Record", "poster-record", "💿", 5],
    ["board-game", "Board Game", "board-game", "🎲", 6],
    ["care-cart", "Personal Care", "care-cart", "💄", 7],
    ["swimwear", "Swimwear", "swimwear", "👙", 8]
,
    ['ice107','Dondurma','ice107','',3],
    ['frame107','Dijital Fotoğraf Çerçevesi','frame107','',8],
    ['sut106','Süt ve Yumurta','sut106','',4],
    ['et106','Et ve Tavuk','et106','',5],
    ['kitap106','Kitap','kitap106','',2],
    ['icecek106','İçecek','icecek106','',1]
].map(([id, name, sprite, icon, level]) => ({
    id,
    name,
    sprite,
    icon,
    level
}));

// Keep legacy IDs for saved furniture and existing product stock.
export const ShelfReplacements = Object.freeze({
    books: 'stationery', frozen: 'seafood', shelf: 'bottle-display',
    kitchenAppliances: 'espresso', sports: 'golf', kitchenware: 'mixer',
    furniture: 'bedding', musicMovies: 'poster-record', toys: 'board-game',
    beauty: 'care-cart', apparels: 'swimwear'
});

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
            name: /10[67]$/.test(id)?name+" Reyonu":`${name} Display`,
            icon,
            level,
            requiredLevel: level,
            originalCategory: true,
            originalSprite: sprite,
            expandedCatalog: true
        };
    }
    for (const category of OriginalShelfCatalog) {
        if (category.sprite.startsWith('produce')) continue;

        FurnitureData[category.id].width = 2;
        FurnitureData[category.id].height = 1;
    }

    for (const [oldId, newId] of Object.entries(ShelfReplacements)) {
        FurnitureData[oldId].width = 2;
        FurnitureData[oldId].height = 1;
        const sprite = FurnitureData[newId].originalSprite;
        FurnitureData[oldId].originalSprite = sprite;
        ProductData[oldId].originalSprite = sprite;
        FurnitureData[newId].hiddenReplacement = true;
    }

    for(const key of ['books','stationery'])Object.assign(FurnitureData[key],{width:1,height:2});
    const emptySprites = new Set(['ice107','frame107','bedding', 'board-game', 'care-cart', 'espresso', 'golf', 'jar-display', 'mixer', 'poster-record', 'swimwear', 'slippers', 'tv-monitor', 'hat-rack', 'hair-dryer']);
    for (const data of Object.values(FurnitureData)) {
        if (emptySprites.has(data.originalSprite)) data.startsEmpty = true;
    }

}
