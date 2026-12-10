import { GameConfig } from '../config/GameConfig.js';
import { toIso } from './Isometric.js';

import {
    isValidFloorPosition
} from '../systems/FloorTileSystem.js';

export function getFloorTileAt(x, y) {
    if (
        !Number.isFinite(x) ||
        !Number.isFinite(y)
    ) {
        return null;
    }

    const gridX =
        x / GameConfig.tileWidth +
        y / GameConfig.tileHeight;

    const gridY =
        y / GameConfig.tileHeight -
        x / GameConfig.tileWidth;

    if (
        gridX < 0 ||
        gridY < 0 ||
        gridX >= GameConfig.mapWidth ||
        gridY >= GameConfig.mapHeight
    ) {
        return null;
    }

    const column = Math.floor(gridX / 2);
    const row = Math.floor(gridY / 2);

    if (!isValidFloorPosition(column, row)) {
        return null;
    }

    return {
        x: column,
        y: row
    };
}

export function getFloorTilePolygon(x, y) {
    if (!isValidFloorPosition(x, y)) {
        return [];
    }

    const gx = x * 2;
    const gy = y * 2;

    const w = Math.min(
        2,
        GameConfig.mapWidth - gx
    );

    const h = Math.min(
        2,
        GameConfig.mapHeight - gy
    );

    return [
        toIso(gx, gy),
        toIso(gx + w, gy),
        toIso(gx + w, gy + h),
        toIso(gx, gy + h)
    ];
}
