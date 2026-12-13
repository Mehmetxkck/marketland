// ML10.9

// ML10.2
import {papers102} from '../config/Surfaces102.js';
// ML999

import { GameConfig } from '../config/GameConfig.js';

export const WallpaperCatalog = Object.freeze({
    ...papers102,
    classic: {
        name: 'Düz Mavi',
        color: 0x8ba7b5,
        price: 50
    },
    cream: {
        name: 'Cream',
        color: 0xe7d8b5,
        price: 200
    },
    green: {
        name: 'Soft Green',
        color: 0xa8c79a,
        price: 250
    },
    pink: {
        name: 'Pastel Pink',
        color: 0xe4b9c6,
        price: 300
    },
    gray: {
        name: 'Modern Gray',
        color: 0xb7bcc2,
        price: 350
    },
    gold: {
        name: 'Luxury Gold',
        color: 0xd5b777,
        price: 750
    }
});

export const WallpaperState = {
    left: [],
    right: [],
    inventory: {}
};

export function isValidWallpaper(id) {
    return Object.hasOwn(WallpaperCatalog, id);
}

export function getWallSectionCount(side) {
    if (side === 'left') {
        return Math.ceil(GameConfig.mapHeight / 2);
    }

    if (side === 'right') {
        return Math.ceil(GameConfig.mapWidth / 2);
    }

    return 0;
}

export function syncWallSections() {
    for (const side of ['left', 'right']) {
        const count = getWallSectionCount(side);

        while (WallpaperState[side].length < count) {
            WallpaperState[side].push('classic');
        }

        while (WallpaperState[side].length > count) {
            const id = WallpaperState[side].pop();

            WallpaperState.inventory[id] =
                getWallpaperStock(id) + 1;
        }
    }
}

export function resetWallpapers() {
    WallpaperState.left = [];
    WallpaperState.right = [];

    WallpaperState.inventory = Object.fromEntries(
        Object.keys(WallpaperCatalog).map(
            id => [id, 0]
        )
    );

    syncWallSections();
}

export function getWallpaperStock(id) {
    if (!isValidWallpaper(id)) return 0;

    return WallpaperState.inventory[id] ?? 0;
}

export function getWallpaperId(side, section) {
    syncWallSections();

    if (!['left', 'right'].includes(side)) {
        return null;
    }

    return WallpaperState[side][section] ?? null;
}

export function getWallpaper(side, section) {
    const id = getWallpaperId(side, section);

    return WallpaperCatalog[id]
        ?? WallpaperCatalog.classic;
}

export function purchaseWallpaper(
    economy,
    id,
    quantity = 1
) {
    if (!isValidWallpaper(id)) return false;

    if (
        !Number.isSafeInteger(quantity) ||
        quantity < 1
    ) {
        return false;
    }

    const cost = WallpaperCatalog[id].price * quantity;
    const nextStock = getWallpaperStock(id) + quantity;

    if (
        !Number.isSafeInteger(cost) ||
        !Number.isSafeInteger(nextStock)
    ) {
        return false;
    }

    if (!economy.spend(cost)) return false;

    WallpaperState.inventory[id] = nextStock;

    return true;
}

export function canApplyWallpaper(side, section, id, source='inventory', eco=null) {
    if (!['left', 'right'].includes(side)) {
        return false;
    }

    if (!isValidWallpaper(id)) return false;

    if (
        !Number.isInteger(section) ||
        section < 0 ||
        section >= getWallSectionCount(side)
    ) {
        return false;
    }

    if (getWallpaperId(side, section) === id) {
        return false;
    }

    return source==='coins' ? !!eco?.canAfford(WallpaperCatalog[id].price) : source==='inventory'&&getWallpaperStock(id)>0;
}

export function applyWallpaper(side, section, id, source='inventory', eco=null) {
    if (!canApplyWallpaper(side, section, id,source,eco)) {
        return false;
    }

    const old = WallpaperState[side][section];

    if (
        !Number.isSafeInteger(
            getWallpaperStock(old) + 1
        )
    ) {
        return false;
    }

    if(source==='coins'){
        if(!eco.spend(WallpaperCatalog[id].price))return false;
    }else WallpaperState.inventory[id]=getWallpaperStock(id)-1;

    WallpaperState.inventory[old] =
        getWallpaperStock(old) + 1;

    WallpaperState[side][section] = id;

    return true;
}

export function getWallpaperStatistics() {
    syncWallSections();

    return Object.keys(WallpaperCatalog).map(id => {
        const installed = [
            ...WallpaperState.left,
            ...WallpaperState.right
        ].filter(item => item === id).length;

        const inventory = getWallpaperStock(id);

        return {
            id,
            name: WallpaperCatalog[id].name,
            installed,
            inventory,
            total: installed + inventory
        };
    });
}

export function serializeWallpapers() {
    syncWallSections();

    return {
        version: 2,
        left: [...WallpaperState.left],
        right: [...WallpaperState.right],
        inventory: { ...WallpaperState.inventory }
    };
}

export function restoreWallpapers(data) {
    resetWallpapers();

    if (!data || typeof data !== 'object') {
        return;
    }

    for (const side of ['left', 'right']) {
        const count = getWallSectionCount(side);

        if (Array.isArray(data[side])) {
            WallpaperState[side] = Array.from(
                { length: count },
                (_, i) => isValidWallpaper(data[side][i])
                    ? data[side][i]
                    : 'classic'
            );
        } else if (isValidWallpaper(data[side])) {
            // Migration from old whole-wall system.
            WallpaperState[side].fill(data[side]);
        }
    }

    for (const id of Object.keys(WallpaperCatalog)) {
        const quantity = data.inventory?.[id];

        WallpaperState.inventory[id] =
            Number.isSafeInteger(quantity) &&
            quantity >= 0
                ? quantity
                : 0;
    }
}

resetWallpapers();
