/* ML10.1 */

// ML998
import {files998} from '../config/Catalog998.js';
export const WallDecorationImages = Object.freeze({
    ...files998,
    painting: 'painting.png',
    luxuryPainting: 'luxuryPainting.png',
    clock: 'clock.png',
    wallLamp: 'wallLamp.png'
});

export function getWallDecorationTexture(type) {
    return `original-wall-decoration-${type}`;
}

export function getWallDecorationImage(type) {
    const file = WallDecorationImages[type];

    if (!file) return null;
    if(/^wall998_w(15|16|4[789]|5[0-8])$/.test(type))return import.meta.env.BASE_URL+'assets/cabins101/'+type.slice(-3)+'.webp';
    if (files998[type]) return import.meta.env.BASE_URL+'assets/'+file;

    return `${import.meta.env.BASE_URL}assets/wall-decorations/${file}`;
}

export function preloadWallDecorations(scene) {
    for (const type of Object.keys(WallDecorationImages)) {
        scene.load.image(
            getWallDecorationTexture(type),
            getWallDecorationImage(type)
        );
    }
}




