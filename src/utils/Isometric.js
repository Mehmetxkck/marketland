import { wallLayout } from '../systems/WallLayout.js';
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
    const door = wallLayout.door;

    return door.side === 'right'
        ? { x: door.position, y: 0 }
        : { x: 0, y: door.position };
}

export function getEntranceApproach() {
    const entrance = getEntrance();

    return wallLayout.door.side === 'right'
        ? { x: entrance.x, y: -3 }
        : { x: -3, y: entrance.y };
}

export function getEntranceClearance(
    door = wallLayout.door
) {
    const tiles = [];

    for (let lane = 0; lane < door.width; lane++) {
        for (let depth = 0; depth < 2; depth++) {
            tiles.push(
                door.side === 'right'
                    ? {
                        x: door.position + lane,
                        y: depth
                    }
                    : {
                        x: depth,
                        y: door.position + lane
                    }
            );
        }
    }

    return tiles;
}

export function isEntranceTile(x, y) {
    return getEntranceClearance().some(
        tile => tile.x === x && tile.y === y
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