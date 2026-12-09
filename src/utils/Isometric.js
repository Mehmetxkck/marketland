import { GameConfig } from '../config/GameConfig.js';

export function toIso(x, y) {
    return {
        x: (x - y) * GameConfig.tileWidth / 2,
        y: (x + y) * GameConfig.tileHeight / 2
    };
}

export function toGrid(x, y) {
    return {
        x: Math.floor(
            x / GameConfig.tileWidth +
            y / GameConfig.tileHeight
        ),
        y: Math.floor(
            y / GameConfig.tileHeight -
            x / GameConfig.tileWidth
        )
    };
}