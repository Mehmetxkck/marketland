export const WallpaperCatalog = {
    classic: {
        name: 'Classic Blue',
        color: 0x94b0c0,
        price: 0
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
};

export const wallpapers = {
    left: 'classic',
    right: 'classic'
};

export function getWallpaper(side) {
    return WallpaperCatalog[wallpapers[side]]
        ?? WallpaperCatalog.classic;
}

export function purchaseWallpaper(economy, side, id) {
    if (!['left', 'right'].includes(side)) {
        return false;
    }

    if (!Object.hasOwn(WallpaperCatalog, id)) {
        return false;
    }

    if (wallpapers[side] === id) {
        return false;
    }

    const wallpaper = WallpaperCatalog[id];

    if (wallpaper.price > 0 &&
        !economy.spend(wallpaper.price)) {
        return false;
    }

    wallpapers[side] = id;

    return true;
}

export function serializeWallpapers() {
    return { ...wallpapers };
}

export function restoreWallpapers(data) {
    for (const side of ['left', 'right']) {
        wallpapers[side] =
            Object.hasOwn(
                WallpaperCatalog,
                data?.[side]
            )
                ? data[side]
                : 'classic';
    }
}
