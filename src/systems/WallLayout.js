import { GameConfig } from '../config/GameConfig.js';

export const wallLayout = {
    door: {
        side: 'right',
        position: 6,
        width: 1
    },
    windows: [
        { id: 1, side: 'right', position: 2, width: 2 },
        { id: 2, side: 'left', position: 2, width: 2 },
        { id: 3, side: 'left', position: 6, width: 2 }
    ]
};

export function getWallLength(side) {
    return side === 'right'
        ? GameConfig.mapWidth
        : GameConfig.mapHeight;
}

export function canPlaceWallItem(item, ignored = null) {
    if (!['left', 'right'].includes(item.side)) {
        return false;
    }

    if (!Number.isInteger(item.position) ||
        !Number.isInteger(item.width) ||
        item.width < 1 ||
        item.position < 0 ||
        item.position + item.width > getWallLength(item.side)) {
        return false;
    }

    const items = [
        wallLayout.door,
        ...wallLayout.windows
    ];

    return !items.some(other =>
        other !== ignored &&
        other.side === item.side &&
        item.position < other.position + other.width &&
        item.position + item.width > other.position
    );
}

export function moveDoor(side, position) {
    const next = {
        ...wallLayout.door,
        side,
        position
    };

    if (!canPlaceWallItem(next, wallLayout.door)) {
        return false;
    }

    Object.assign(wallLayout.door, next);
    return true;
}

export function moveWindow(id, side, position) {
    const window = wallLayout.windows.find(
        item => item.id === id
    );

    if (!window) return false;

    const next = {
        ...window,
        side,
        position
    };

    if (!canPlaceWallItem(next, window)) {
        return false;
    }

    Object.assign(window, next);
    return true;
}

export function addWindow(side, position) {
    const id = Math.max(
        0,
        ...wallLayout.windows.map(item => item.id)
    ) + 1;

    const item = {
        id,
        side,
        position,
        width: 2
    };

    if (!canPlaceWallItem(item)) return false;

    wallLayout.windows.push(item);
    return true;
}

export function removeWindow(id) {
    const index = wallLayout.windows.findIndex(
        item => item.id === id
    );

    if (index === -1) return false;

    wallLayout.windows.splice(index, 1);
    return true;
}

export function serializeWallLayout() {
    return JSON.parse(JSON.stringify(wallLayout));
}

export function validateWallLayout(data) {
    if (
        !data ||
        !data.door ||
        !Array.isArray(data.windows)
    ) {
        return false;
    }

    if (data.door.width !== 1) {
        return false;
    }

    const ids = new Set();

    for (const item of data.windows) {
        if (
            !item ||
            !Number.isSafeInteger(item.id) ||
            item.id < 1 ||
            item.width !== 2 ||
            ids.has(item.id)
        ) {
            return false;
        }

        ids.add(item.id);
    }

    const items = [
        data.door,
        ...data.windows
    ];

    for (let i = 0; i < items.length; i++) {
        const item = items[i];

        if (
            !['left', 'right'].includes(item.side) ||
            !Number.isInteger(item.position) ||
            item.position < 0 ||
            item.position + item.width >
                getWallLength(item.side)
        ) {
            return false;
        }

        for (let j = i + 1; j < items.length; j++) {
            const other = items[j];

            if (
                item.side === other.side &&
                item.position <
                    other.position + other.width &&
                item.position + item.width >
                    other.position
            ) {
                return false;
            }
        }
    }

    return true;
}

export function restoreWallLayout(data) {
    if (!validateWallLayout(data)) {
        return false;
    }

    Object.assign(wallLayout.door, {
        side: data.door.side,
        position: data.door.position,
        width: 1
    });

    wallLayout.windows = data.windows.map(item => ({
        id: item.id,
        side: item.side,
        position: item.position,
        width: 2
    }));

    return true;
}
