import test from 'node:test';
import assert from 'node:assert/strict';

import { GameConfig } from '../src/config/GameConfig.js';

import {
    WallpaperState,
    resetWallpapers,
    syncWallSections,
    getWallpaperStock,
    getWallpaperId,
    getWallSectionCount,
    purchaseWallpaper,
    applyWallpaper,
    serializeWallpapers,
    restoreWallpapers,
    getWallpaperStatistics
} from '../src/systems/WallpaperSystem.js';

test.beforeEach(() => {
    GameConfig.mapWidth = 10;
    GameConfig.mapHeight = 10;
    resetWallpapers();
});

function economy(money = 5000) {
    return {
        money,

        spend(amount) {
            if (this.money < amount) return false;

            this.money -= amount;
            return true;
        }
    };
}

test('Starting market has ten wall sections', () => {
    assert.equal(getWallSectionCount('left'), 5);
    assert.equal(getWallSectionCount('right'), 5);
});

test('All starting sections are classic', () => {
    assert.ok(
        [...WallpaperState.left, ...WallpaperState.right]
            .every(id => id === 'classic')
    );
});

test('Buying one wallpaper adds one inventory item', () => {
    assert.equal(
        purchaseWallpaper(economy(), 'cream'),
        true
    );

    assert.equal(getWallpaperStock('cream'), 1);
});

test('Buying five wallpapers costs five units', () => {
    const e = economy();

    purchaseWallpaper(e, 'cream', 5);

    assert.equal(e.money, 4000);
    assert.equal(getWallpaperStock('cream'), 5);
});

test('Purchase does not modify installed wallpapers', () => {
    purchaseWallpaper(economy(), 'cream');

    assert.equal(getWallpaperId('left', 0), 'classic');
});

test('Wallpaper is applied to one section only', () => {
    purchaseWallpaper(economy(), 'cream');

    assert.equal(applyWallpaper('left', 0, 'cream'), true);
    assert.equal(getWallpaperId('left', 0), 'cream');
    assert.equal(getWallpaperId('left', 1), 'classic');
});

test('Old wallpaper returns to inventory', () => {
    purchaseWallpaper(economy(), 'cream');
    applyWallpaper('left', 0, 'cream');

    assert.equal(getWallpaperStock('classic'), 1);
    assert.equal(getWallpaperStock('cream'), 0);
});

test('Stored wallpaper can be reused', () => {
    purchaseWallpaper(economy(), 'cream');
    applyWallpaper('left', 0, 'cream');

    assert.equal(
        applyWallpaper('left', 0, 'classic'),
        true
    );

    assert.equal(getWallpaperStock('cream'), 1);
    assert.equal(getWallpaperStock('classic'), 0);
});

test('Placement without inventory is rejected', () => {
    assert.equal(
        applyWallpaper('right', 0, 'cream'),
        false
    );
});

test('Same wallpaper cannot be applied twice', () => {
    purchaseWallpaper(economy(), 'cream', 2);

    applyWallpaper('left', 0, 'cream');

    assert.equal(
        applyWallpaper('left', 0, 'cream'),
        false
    );

    assert.equal(getWallpaperStock('cream'), 1);
});

test('Invalid section is rejected', () => {
    purchaseWallpaper(economy(), 'cream');

    assert.equal(
        applyWallpaper('left', 99, 'cream'),
        false
    );

    assert.equal(getWallpaperStock('cream'), 1);
});

test('Invalid wall is rejected', () => {
    purchaseWallpaper(economy(), 'cream');

    assert.equal(
        applyWallpaper('front', 0, 'cream'),
        false
    );
});

test('Insufficient coins prevent purchase', () => {
    const e = economy(100);

    assert.equal(
        purchaseWallpaper(e, 'cream'),
        false
    );

    assert.equal(e.money, 100);
    assert.equal(getWallpaperStock('cream'), 0);
});

test('Invalid purchase quantities are rejected', () => {
    const e = economy();

    for (const quantity of [0, -1, 0.5, Infinity]) {
        assert.equal(
            purchaseWallpaper(e, 'cream', quantity),
            false
        );
    }

    assert.equal(e.money, 5000);
});

test('Expansion creates additional wall sections', () => {
    GameConfig.mapWidth = 12;

    syncWallSections();

    assert.equal(WallpaperState.right.length, 6);
    assert.equal(getWallpaperId('right', 5), 'classic');
    assert.equal(WallpaperState.left.length, 5);
});

test('Expansion preserves installed wallpapers', () => {
    purchaseWallpaper(economy(), 'cream');
    applyWallpaper('right', 0, 'cream');

    GameConfig.mapWidth = 14;
    syncWallSections();

    assert.equal(getWallpaperId('right', 0), 'cream');
    assert.equal(WallpaperState.right.length, 7);
});

test('Inventory and sections survive serialization', () => {
    purchaseWallpaper(economy(), 'cream', 3);
    applyWallpaper('left', 2, 'cream');

    const saved = serializeWallpapers();

    resetWallpapers();
    restoreWallpapers(saved);

    assert.deepEqual(serializeWallpapers(), saved);
});

test('Old whole-wall saves can be migrated', () => {
    restoreWallpapers({
        left: 'cream',
        right: 'green'
    });

    assert.ok(WallpaperState.left.every(id => id === 'cream'));
    assert.ok(WallpaperState.right.every(id => id === 'green'));
});

test('Invalid inventory data is sanitized', () => {
    restoreWallpapers({
        inventory: {
            cream: -10,
            green: 1.5,
            pink: 5
        }
    });

    assert.equal(getWallpaperStock('cream'), 0);
    assert.equal(getWallpaperStock('green'), 0);
    assert.equal(getWallpaperStock('pink'), 5);
});

test('Wallpaper placement preserves total ownership', () => {
    purchaseWallpaper(economy(), 'cream', 3);
    applyWallpaper('left', 0, 'cream');

    const stats = getWallpaperStatistics();

    const cream = stats.find(item => item.id === 'cream');
    const classic = stats.find(item => item.id === 'classic');

    assert.equal(cream.installed, 1);
    assert.equal(cream.inventory, 2);
    assert.equal(cream.total, 3);

    assert.equal(classic.installed, 9);
    assert.equal(classic.inventory, 1);
    assert.equal(classic.total, 10);
});
