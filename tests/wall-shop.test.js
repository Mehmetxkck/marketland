import test from 'node:test';
import assert from 'node:assert/strict';

import {
    wallLayout,
    serializeWallLayout,
    restoreWallLayout
} from '../src/systems/WallLayout.js';

import {
    purchaseWindow,
    sellWindow
} from '../src/systems/WallShop.js';

const original = serializeWallLayout();

test.afterEach(() => {
    restoreWallLayout(original);
});

function economy(money = 5000) {
    return {
        money,

        spend(amount) {
            if (this.money < amount) return false;

            this.money -= amount;
            return true;
        },

        earn(amount) {
            this.money += amount;
            return true;
        }
    };
}

test('Purchase adds a window', () => {
    const e = economy();
    const count = wallLayout.windows.length;

    assert.equal(
        purchaseWindow(e, 'right', 0).success,
        true
    );

    assert.equal(
        wallLayout.windows.length,
        count + 1
    );
});

test('Purchase costs 250 coins', () => {
    const e = economy();

    purchaseWindow(e, 'right', 0);

    assert.equal(e.money, 4750);
});

test('Overlapping window cannot be purchased', () => {
    const e = economy();

    assert.equal(
        purchaseWindow(e, 'right', 2).success,
        false
    );

    assert.equal(e.money, 5000);
});

test('Insufficient funds prevent purchase', () => {
    const e = economy(100);

    assert.equal(
        purchaseWindow(e, 'right', 0).success,
        false
    );

    assert.equal(e.money, 100);
});

test('Out of bounds purchase is rejected', () => {
    const e = economy();

    assert.equal(
        purchaseWindow(e, 'left', 999).success,
        false
    );

    assert.equal(e.money, 5000);
});

test('Selling removes a window', () => {
    const e = economy();
    const count = wallLayout.windows.length;

    assert.equal(
        sellWindow(e, 1).success,
        true
    );

    assert.equal(
        wallLayout.windows.length,
        count - 1
    );
});

test('Selling returns 125 coins', () => {
    const e = economy();

    sellWindow(e, 1);

    assert.equal(e.money, 5125);
});

test('Window cannot be sold twice', () => {
    const e = economy();

    sellWindow(e, 1);

    assert.equal(
        sellWindow(e, 1).success,
        false
    );

    assert.equal(e.money, 5125);
});

test('Selling a window preserves the door', () => {
    const e = economy();
    const door = { ...wallLayout.door };

    sellWindow(e, 1);

    assert.deepEqual(wallLayout.door, door);
});

test('Purchased window survives serialization', () => {
    const e = economy();

    purchaseWindow(e, 'right', 0);

    const saved = serializeWallLayout();

    restoreWallLayout(original);
    restoreWallLayout(saved);

    assert.deepEqual(
        serializeWallLayout(),
        saved
    );
});
