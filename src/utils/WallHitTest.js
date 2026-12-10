import { GameConfig } from '../config/GameConfig.js';

import {
    toIso
} from './Isometric.js';

export function getWallSectionAt(x, y) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
        return null;
    }

    const side = x < 0 ? 'left' : 'right';

    const position =
        Math.abs(x) / (GameConfig.tileWidth / 2);

    const length = side === 'left'
        ? GameConfig.mapHeight
        : GameConfig.mapWidth;

    if (position >= length) return null;

    const baseY =
        position * GameConfig.tileHeight / 2;

    const height = baseY - y;

    if (
        height < 0 ||
        height > GameConfig.wallHeight
    ) {
        return null;
    }

    return {
        side,
        section: Math.floor(position / 2)
    };
}

export function getWallSectionPolygon(side, section) {
    const length = side === 'left'
        ? GameConfig.mapHeight
        : GameConfig.mapWidth;

    const start = section * 2;
    const end = Math.min(start + 2, length);

    const a = side === 'left'
        ? toIso(0, start)
        : toIso(start, 0);

    const b = side === 'left'
        ? toIso(0, end)
        : toIso(end, 0);

    const height = GameConfig.wallHeight;

    return [
        { x: a.x, y: a.y },
        { x: b.x, y: b.y },
        { x: b.x, y: b.y - height },
        { x: a.x, y: a.y - height }
    ];
}
