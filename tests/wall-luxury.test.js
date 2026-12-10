import test from 'node:test';
import assert from 'node:assert/strict';

import LuxurySystem from '../src/systems/LuxurySystem.js';

import {
    serializeWallLayout,
    restoreWallLayout
} from '../src/systems/WallLayout.js';

import {
    purchaseDecoration,
    moveDecoration,
    sellDecoration
} from '../src/systems/WallDecorationSystem.js';

const original = serializeWallLayout();

test.beforeEach(() => {
    restoreWallLayout(original);
});

function economy() {
    return {
        money: 10000,
        level: 10,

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

function luxurySystem() {
    const system = Object.create(
        LuxurySystem.prototype
    );

    system.placement = {
        items: []
    };

    return system;
}

test('Empty market has no wall luxury', () => {
    assert.equal(
        luxurySystem().calculateWallPoints(),
        0
    );
});

test('Purchased painting increases total luxury', () => {
    purchaseDecoration(
        economy(), 'painting', 'right', 0
    );

    assert.equal(luxurySystem().getPoints(), 15);
});

test('Multiple wall decorations accumulate luxury', () => {
    const e = economy();

    purchaseDecoration(e, 'painting', 'right', 0);
    purchaseDecoration(e, 'clock', 'left', 0);

    assert.equal(luxurySystem().getPoints(), 25);
});

test('Moving decoration preserves luxury', () => {
    purchaseDecoration(
        economy(), 'painting', 'right', 0
    );

    assert.equal(moveDecoration(1, 'left', 0), true);

    assert.equal(luxurySystem().getPoints(), 15);
});

test('Selling decoration removes luxury', () => {
    const e = economy();

    purchaseDecoration(e, 'painting', 'right', 0);
    sellDecoration(e, 1);

    assert.equal(luxurySystem().getPoints(), 0);
});

test('Wall decorations contribute to decoration count', () => {
    purchaseDecoration(
        economy(), 'painting', 'right', 0
    );

    assert.equal(
        luxurySystem().getDecorationCount(),
        1
    );
});

test('Luxury breakdown includes wall contribution', () => {
    purchaseDecoration(
        economy(), 'painting', 'right', 0
    );

    assert.deepEqual(
        luxurySystem().getBreakdown(),
        {
            floor: 0,
            wall: 15,
            total: 15
        }
    );
});

test('Saved decorations restore luxury automatically', () => {
    purchaseDecoration(
        economy(), 'luxuryPainting', 'right', 0
    );

    const saved = serializeWallLayout();

    restoreWallLayout(original);

    assert.equal(luxurySystem().getPoints(), 0);

    restoreWallLayout(saved);

    assert.equal(luxurySystem().getPoints(), 100);
});

test('Repeated calculations do not duplicate luxury', () => {
    purchaseDecoration(
        economy(), 'painting', 'right', 0
    );

    const system = luxurySystem();

    for (let i = 0; i < 100; i++) {
        assert.equal(system.getPoints(), 15);
    }
});

test('Floor and wall luxury are combined', () => {
    purchaseDecoration(
        economy(), 'painting', 'right', 0
    );

    const system = luxurySystem();

    system.calculateFloorPoints = () => 25;

    assert.equal(system.getPoints(), 40);
});
