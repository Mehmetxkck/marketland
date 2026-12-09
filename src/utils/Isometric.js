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

export function getTileCenter(x, y) {
    return toIso(x + 0.5, y + 0.5);
}

export function isInsideMap(x, y) {
    return (
        Number.isInteger(x) &&
        Number.isInteger(y) &&
        x >= 0 &&
        y >= 0 &&
        x < GameConfig.mapWidth &&
        y < GameConfig.mapHeight
    );
}

export function getEntrance() {
    return {
        x: 6,
        y: 0
    };
}

export function getEntranceApproach() {
    return {
        x: getEntrance().x,
        y: -3
    };
}

export function isEntranceTile(x, y) {
    const entrance = getEntrance();

    return (
        x === entrance.x &&
        y === entrance.y
    );
}

export function getTileDepth(x, y) {
    return (x + y + 1) * 100;
}

export function getTilePoints(x, y) {
    const position = toIso(x, y);

    const halfWidth = GameConfig.tileWidth / 2;
    const halfHeight = GameConfig.tileHeight / 2;

    return [
        {
            x: position.x,
            y: position.y
        },
        {
            x: position.x + halfWidth,
            y: position.y + halfHeight
        },
        {
            x: position.x,
            y: position.y + GameConfig.tileHeight
        },
        {
            x: position.x - halfWidth,
            y: position.y + halfHeight
        }
    ];
}