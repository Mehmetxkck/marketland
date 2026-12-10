import {
    FloorTileData
} from '../config/FloorTileData.js';

export function getFloorTileTexture(id) {
    return `floor-tile-${id}`;
}

export function getFloorTileImage(id) {
    const file = FloorTileData[id]?.image;

    if (!file) return null;

    return `${import.meta.env.BASE_URL}assets/floor-tiles/${file}`;
}

export function preloadFloorTiles(scene) {
    for (const [id, data] of Object.entries(FloorTileData)) {
        if (!data.image) continue;

        scene.load.image(
            getFloorTileTexture(id),
            getFloorTileImage(id)
        );
    }
}
