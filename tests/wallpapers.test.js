import test from 'node:test';
import assert from 'node:assert/strict';

import {
    wallpapers,
    getWallpaper,
    purchaseWallpaper,
    serializeWallpapers,
    restoreWallpapers
} from '../src/systems/WallpaperSystem.js';

test.beforeEach(() => restoreWallpapers(null));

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

test('Default wallpaper is classic', () => {
    assert.equal(wallpapers.left, 'classic');
    assert.equal(wallpapers.right, 'classic');
});

test('Left wall can be customized', () => {
    assert.equal(
        purchaseWallpaper(economy(), 'left', 'cream'),
        true
    );

    assert.equal(wallpapers.left, 'cream');
});

test('Walls are independent', () => {
    purchaseWallpaper(economy(), 'left', 'green');

    assert.equal(wallpapers.right, 'classic');
});

test('Purchase deducts correct amount', () => {
    const e = economy();

    purchaseWallpaper(e, 'right', 'gold');

    assert.equal(e.money, 4250);
});

test('Insufficient funds prevent purchase', () => {
    const e = economy(100);

    assert.equal(
        purchaseWallpaper(e, 'left', 'gold'),
        false
    );

    assert.equal(e.money, 100);
});

test('Invalid wall is rejected', () => {
    assert.equal(
        purchaseWallpaper(economy(), 'front', 'gold'),
        false
    );
});

test('Invalid wallpaper is rejected', () => {
    assert.equal(
        purchaseWallpaper(economy(), 'left', 'unknown'),
        false
    );
});

test('Same wallpaper cannot be charged twice', () => {
    const e = economy();

    purchaseWallpaper(e, 'left', 'cream');
    purchaseWallpaper(e, 'left', 'cream');

    assert.equal(e.money, 4800);
});

test('Wallpaper color is available to renderer', () => {
    purchaseWallpaper(economy(), 'left', 'cream');

    assert.equal(getWallpaper('left').color, 0xe7d8b5);
});

test('Wallpapers survive serialization', () => {
    purchaseWallpaper(economy(), 'left', 'green');
    purchaseWallpaper(economy(), 'right', 'gold');

    const saved = serializeWallpapers();

    restoreWallpapers(null);
    restoreWallpapers(saved);

    assert.deepEqual(serializeWallpapers(), saved);
});

test('Invalid saved wallpaper falls back to classic', () => {
    restoreWallpapers({
        left: 'unknown',
        right: 'gold'
    });

    assert.equal(wallpapers.left, 'classic');
    assert.equal(wallpapers.right, 'gold');
});
