// ML10.9

// ML10.2
import {floors102} from '../config/Surfaces102.js';
function tile(name, price, requiredLevel, color, image, cashPrice = 0) {
    return Object.freeze({
        name,
        price,
        requiredLevel,
        color,
        image,
        cashPrice
    });
}

export const FloorTileData = Object.freeze({
    ...floors102,
    ...Object.fromEntries(['Lacivert Halı','Mozaik','Açık Taş','Meşe Parke','Kare Parke','İran Halısı','Çim','Gri Arnavut Taşı','Zümrüt Mermer','Çini'].map((name,i)=>['tile109_'+i,tile(name,[3000,2000,500,1500,2500,6000,750,1200,5000,4000][i],1,0xdad8ce,'t'+(134+i)+'.webp')])),

    classic: tile(
        'Düz Krem', 50, 1, 0xeaeae5, 'classic.png'
    ),

    pavement: tile(
        'City Pavement', 75, 1, 0xd8c2ac, 'pavement.png'
    ),

    retro: tile(
        'Retro Checkerboard', 150, 2, 0xdddddd, 'retro.png'
    ),

    wood: tile(
        'Warm Oak', 250, 3, 0xb88a59, 'wood.png'
    ),

    sky: tile(
        'Sky Ceramic', 300, 4, 0xb5dfef, 'sky.png'
    ),

    mint: tile(
        'Mint Ceramic', 350, 5, 0xa9dfc8, 'mint.png'
    ),

    terracotta: tile(
        'Bakery Terracotta', 450, 6, 0xd98c5e, 'terracotta.png'
    ),

    fresh: tile(
        'Fresh Produce Tile', 500, 7, 0x91d92f, 'fresh.png'
    ),

    ice: tile(
        'Glacier Mosaic', 650, 8, 0xb5dce7, 'ice.png'
    ),

    candy: tile(
        'Candy Stripes', 750, 9, 0xff91ad, 'candy.png'
    ),

    gray: tile(
        'Anthracite Tile', 900, 10, 0x748c99, 'gray.png'
    ),

    garden: tile(
        'Garden Stone', 1000, 11, 0x89a968, 'garden.png'
    ),

    lavender: tile(
        'Lavender Mosaic', 1250, 12, 0xd8cce5, 'lavender.png'
    ),

    brick: tile(
        'Red Brick', 1400, 13, 0xc65b3e, 'brick.png'
    ),

    ocean: tile(
        'Ocean Zigzag', 1600, 14, 0x1677b5, 'ocean.png'
    ),

    neon: tile(
        'Neon Grid', 2000, 15, 0x35434c, 'neon.png', 2
    ),

    luxury: tile(
        'Golden Luxury', 2500, 18, 0xe7ce8d, 'luxury.png', 3
    ),

    vip: tile(
        'VIP Red Carpet', 3500, 20, 0xb52a32, 'vip.png', 5
    ),

    // Preserve compatibility with older saved games.
    cream: Object.freeze({
        ...tile('Cream Ceramic', 100, 1, 0xe4d5b8, 'classic.png'),
        legacy: true
    }),

    marble: Object.freeze({
        ...tile('White Marble', 450, 3, 0xf2f0e9, 'classic.png'),
        legacy: true
    })
});
