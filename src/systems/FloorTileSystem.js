// ML10.14

import { GameConfig } from '../config/GameConfig.js';
import { FloorTileData } from '../config/FloorTileData.js';

export const FloorTileState = {
    tiles: {},
    inventory: {}
};

export function isValidFloorTile(id) {
    return Object.hasOwn(FloorTileData, id);
}

export function getFloorDimensions() {
    return {
        width: Math.ceil(GameConfig.mapWidth / 2),
        height: Math.ceil(GameConfig.mapHeight / 2)
    };
}

export function getFloorTileCount() {
    const { width, height } = getFloorDimensions();

    return width * height;
}

export function isValidFloorPosition(x, y) {
    const { width, height } = getFloorDimensions();

    return (
        Number.isInteger(x) &&
        Number.isInteger(y) &&
        x >= 0 &&
        y >= 0 &&
        x < width &&
        y < height
    );
}

function getKey(x, y) {
    return `${x},${y}`;
}

export function getFloorTileStock(id) {
    if (!isValidFloorTile(id)) return 0;

    return FloorTileState.inventory[id] ?? 0;
}

export function syncFloorTiles() {
    const { width, height } = getFloorDimensions();

    for (const [key, id] of Object.entries(
        FloorTileState.tiles
    )) {
        const [x, y] = key.split(',').map(Number);

        if (!isValidFloorPosition(x, y)) {
            if (isValidFloorTile(id)) {
                const stock = getFloorTileStock(id);

                if (stock < Number.MAX_SAFE_INTEGER) {
                    FloorTileState.inventory[id] = stock + 1;
                }
            }

            delete FloorTileState.tiles[key];
        }
    }

    for (let x = 0; x < width; x++) {
        for (let y = 0; y < height; y++) {
            const key = getKey(x, y);

            if (!isValidFloorTile(
                FloorTileState.tiles[key]
            )) {
                FloorTileState.tiles[key] = 'classic';
            }
        }
    }
}

export function resetFloorTiles(initial = "classic") {
    FloorTileState.tiles = {};

    FloorTileState.inventory = Object.fromEntries(
        Object.keys(FloorTileData).map(id => [id, 0])
    );

    syncFloorTiles();
    if (initial !== 'classic' && isValidFloorTile(initial)) {
        for (const key of Object.keys(FloorTileState.tiles)) FloorTileState.tiles[key] = initial;
    }
}

export function getFloorTileId(x, y) {
    if (!isValidFloorPosition(x, y)) return null;

    return FloorTileState.tiles[getKey(x, y)]
        ?? 'classic';
}

export function getFloorTile(x, y) {
    const id = getFloorTileId(x, y);

    return id ? FloorTileData[id] : null;
}

export function purchaseFloorTiles(
    economy,
    id,
    quantity = 1,
    currency = 'coins'
) {
    if (!isValidFloorTile(id)) return false;

    if (
        !Number.isSafeInteger(quantity) ||
        quantity <= 0
    ) {
        return false;
    }

    const data = FloorTileData[id];

    if (economy.level < data.requiredLevel) {
        return false;
    }

    if (!['coins', 'cash'].includes(currency)) {
        return false;
    }

    if (currency === 'cash' && !data.cashPrice) {
        return false;
    }

    const unitPrice = currency === 'cash'
        ? data.cashPrice
        : data.price;

    const cost = unitPrice * quantity;

    const newStock =
        getFloorTileStock(id) + quantity;

    if (
        !Number.isSafeInteger(cost) ||
        !Number.isSafeInteger(newStock)
    ) {
        return false;
    }

    const paid = currency === 'cash'
        ? economy.spendCash(cost)
        : economy.spend(cost);

    if (!paid) return false;

    FloorTileState.inventory[id] = newStock;

    return true;
}

export function canApplyFloorTile(x, y, id) {
    if (!isValidFloorPosition(x, y)) return false;
    if (!isValidFloorTile(id)) return false;

    const oldId = getFloorTileId(x, y);

    return (
        oldId !== id &&
        getFloorTileStock(id) > 0 &&
        getFloorTileStock(oldId) <
            Number.MAX_SAFE_INTEGER
    );
}

export function applyFloorTile(x, y, id) {
    if (!canApplyFloorTile(x, y, id)) {
        return false;
    }

    const oldId = getFloorTileId(x, y);

    FloorTileState.inventory[id] =
        getFloorTileStock(id) - 1;

    FloorTileState.inventory[oldId] =
        getFloorTileStock(oldId) + 1;

    FloorTileState.tiles[getKey(x, y)] = id;

    return true;
}

export function getFloorTileStatistics(id) {
    if (!isValidFloorTile(id)) return null;

    syncFloorTiles();

    const installed = Object.values(
        FloorTileState.tiles
    ).filter(value => value === id).length;

    const inventory = getFloorTileStock(id);

    return {
        installed,
        inventory,
        total: installed + inventory
    };
}

export function serializeFloorTiles() {
    syncFloorTiles();

    return {
        version: 1,
        tiles: { ...FloorTileState.tiles },
        inventory: { ...FloorTileState.inventory }
    };
}

export function restoreFloorTiles(data) {
    resetFloorTiles();

    if (!data || typeof data !== 'object') {
        return;
    }

    for (const id of Object.keys(FloorTileData)) {
        const stock = data.inventory?.[id];

        if (
            Number.isSafeInteger(stock) &&
            stock >= 0
        ) {
            FloorTileState.inventory[id] = stock;
        }
    }

    for (const key of Object.keys(
        FloorTileState.tiles
    )) {
        const id = data.tiles?.[key];

        if (isValidFloorTile(id)) {
            FloorTileState.tiles[key] = id;
        }
    }
}

resetFloorTiles();
