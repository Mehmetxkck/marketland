import test from 'node:test';
import assert from 'node:assert/strict';

import {
    wallLayout,
    serializeWallLayout,
    restoreWallLayout,
    moveWindow,
    moveDoor,
    addWindow
} from '../src/systems/WallLayout.js';

import {
    purchaseDecoration,
    moveDecoration,
    sellDecoration,
    canPlaceDecoration,
    getWallDecorationLuxury
} from '../src/systems/WallDecorationSystem.js';

const original = serializeWallLayout();

test.beforeEach(() => {
    restoreWallLayout(original);
});

function economy(money = 5000, level = 10) {
    return {
        money,
        level,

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

test('Painting can be purchased', () => {
    assert.equal(
        purchaseDecoration(
            economy(), 'painting', 'right', 0
        ),
        true
    );

    assert.equal(wallLayout.decorations.length, 1);
});

test('Painting costs 350 coins', () => {
    const e = economy();

    purchaseDecoration(e, 'painting', 'right', 0);

    assert.equal(e.money, 4650);
});

test('Decoration cannot overlap window', () => {
    assert.equal(
        canPlaceDecoration('painting', 'right', 2),
        false
    );
});

test('Decoration cannot overlap entrance', () => {
    assert.equal(
        canPlaceDecoration('painting', 'right', 6),
        false
    );
});

test('Decorations cannot overlap each other', () => {
    purchaseDecoration(
        economy(), 'painting', 'right', 0
    );

    assert.equal(
        canPlaceDecoration('clock', 'right', 0),
        false
    );
});

test('Window cannot move onto decoration', () => {
    purchaseDecoration(
        economy(), 'painting', 'right', 0
    );

    assert.equal(moveWindow(1, 'right', 0), false);
});

test('New window cannot overlap decoration', () => {
    purchaseDecoration(
        economy(), 'painting', 'right', 0
    );

    assert.equal(addWindow('right', 0), false);
});

test('Door cannot move onto decoration', () => {
    purchaseDecoration(
        economy(), 'painting', 'right', 0
    );

    assert.equal(moveDoor('right', 0), false);
});

test('Decoration can move to an empty section', () => {
    purchaseDecoration(
        economy(), 'painting', 'right', 0
    );

    assert.equal(moveDecoration(1, 'left', 0), true);

    assert.equal(
        wallLayout.decorations[0].side,
        'left'
    );
});

test('Invalid decoration move preserves position', () => {
    purchaseDecoration(
        economy(), 'painting', 'right', 0
    );

    assert.equal(moveDecoration(1, 'right', 2), false);

    assert.equal(
        wallLayout.decorations[0].position,
        0
    );
});

test('Insufficient coins prevent purchase', () => {
    const e = economy(100);

    assert.equal(
        purchaseDecoration(e, 'painting', 'right', 0),
        false
    );

    assert.equal(e.money, 100);
});

test('Locked decoration cannot be purchased', () => {
    assert.equal(
        purchaseDecoration(
            economy(5000, 1),
            'luxuryPainting',
            'right',
            0
        ),
        false
    );
});

test('Selling returns half purchase price', () => {
    const e = economy();

    purchaseDecoration(e, 'painting', 'right', 0);
    sellDecoration(e, 1);

    assert.equal(e.money, 4825);
    assert.equal(wallLayout.decorations.length, 0);
});

test('Decoration cannot be sold twice', () => {
    const e = economy();

    purchaseDecoration(e, 'painting', 'right', 0);
    sellDecoration(e, 1);

    assert.equal(sellDecoration(e, 1), false);
    assert.equal(e.money, 4825);
});

test('Decoration contributes luxury points', () => {
    purchaseDecoration(
        economy(), 'painting', 'right', 0
    );

    assert.equal(getWallDecorationLuxury(), 15);
});

test('Selling removes luxury points', () => {
    const e = economy();

    purchaseDecoration(e, 'painting', 'right', 0);
    sellDecoration(e, 1);

    assert.equal(getWallDecorationLuxury(), 0);
});

test('Decorations survive save and restore', () => {
    purchaseDecoration(
        economy(), 'painting', 'right', 0
    );

    const saved = serializeWallLayout();

    restoreWallLayout(original);
    restoreWallLayout(saved);

    assert.deepEqual(serializeWallLayout(), saved);
});

test('Old saves without decorations remain compatible', () => {
    const old = structuredClone(original);

    delete old.decorations;

    assert.equal(restoreWallLayout(old), true);
    assert.deepEqual(wallLayout.decorations, []);
});

test('Decoration must align with normal wall section', () => {
    assert.equal(
        canPlaceDecoration('painting', 'right', 1),
        false
    );
});

test('Invalid saved decoration is rejected', () => {
    const saved = serializeWallLayout();

    saved.decorations = [{
        id: 1,
        type: 'unknown',
        side: 'right',
        position: 0,
        width: 2
    }];

    assert.equal(restoreWallLayout(saved), false);
});
