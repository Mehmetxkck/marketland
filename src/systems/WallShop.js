import {
    wallLayout,
    canPlaceWallItem,
    addWindow,
    removeWindow
} from './WallLayout.js';

export const WallPrices = Object.freeze({
    window: 250,
    windowSell: 125
});

export function purchaseWindow(economy, side, position) {
    const item = {
        side,
        position,
        width: 2
    };

    if (!canPlaceWallItem(item)) {
        return {
            success: false,
            message: 'Invalid window position.'
        };
    }

    if (!economy.spend(WallPrices.window)) {
        return {
            success: false,
            message: 'Not enough coins.'
        };
    }

    if (!addWindow(side, position)) {
        economy.earn(WallPrices.window);

        return {
            success: false,
            message: 'Window placement failed.'
        };
    }

    return {
        success: true,
        message: 'Window purchased.'
    };
}

export function sellWindow(economy, id) {
    const item = wallLayout.windows.find(
        window => window.id === id
    );

    if (!item) {
        return {
            success: false,
            message: 'Window not found.'
        };
    }

    if (!removeWindow(id)) {
        return {
            success: false,
            message: 'Window could not be sold.'
        };
    }

    economy.earn(WallPrices.windowSell);

    return {
        success: true,
        message: 'Window sold.'
    };
}
