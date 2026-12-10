import {
    purchaseFloorTiles,
    applyFloorTile,
    getFloorTileStatistics
} from '../systems/FloorTileSystem.js';

export function installFloorTileDebug(scene) {
    if (!import.meta.env.DEV) return;

    window.marketFloorTiles = {
        buy(id, quantity = 1) {
            return purchaseFloorTiles(
                scene.economy,
                id,
                quantity
            );
        },

        place(x, y, id) {
            const success = applyFloorTile(x, y, id);

            if (success) {
                scene.floor.draw();
            }

            return success;
        },

        stats(id) {
            return getFloorTileStatistics(id);
        }
    };
}
