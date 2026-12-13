// ML10.9

// ML10.2

import test from 'node:test';
import assert from 'node:assert/strict';

import {
    FloorTileData
} from '../src/config/FloorTileData.js';

import {
    resetFloorTiles,
    purchaseFloorTiles,
    getFloorTileStock
} from '../src/systems/FloorTileSystem.js';

test.beforeEach(() => {
    resetFloorTiles();
});

function economy(level = 20, cash = 10) {
    return {
        level,
        cash,
        money: 10000,

        spend(amount) {
            if (this.money < amount) return false;
            this.money -= amount;
            return true;
        },

        spendCash(amount) {
            if (this.cash < amount) return false;
            this.cash -= amount;
            return true;
        }
    };
}

test('Catalog contains 44 purchasable models', () => {
    const entries = Object.values(FloorTileData)
        .filter(item => !item.legacy);

    assert.equal(entries.length, 44);
});

test('Purchase Neon Grid with Cash', () => {
    const e = economy();

    assert.equal(
        purchaseFloorTiles(e, 'neon', 2, 'cash'),
        true
    );

    assert.equal(e.cash, 6);
    assert.equal(e.money, 10000);
    assert.equal(getFloorTileStock('neon'), 2);
});

test('Purchase VIP carpet with Coins', () => {
    const e = economy();

    assert.equal(
        purchaseFloorTiles(e, 'vip', 1, 'coins'),
        true
    );

    assert.equal(e.money, 6500);
    assert.equal(e.cash, 10);
});

test('Insufficient Cash prevents purchase', () => {
    const e = economy(20, 1);

    assert.equal(
        purchaseFloorTiles(e, 'vip', 1, 'cash'),
        false
    );

    assert.equal(e.cash, 1);
    assert.equal(getFloorTileStock('vip'), 0);
});

test('Premium tiles respect level requirements', () => {
    const e = economy(10);

    assert.equal(
        purchaseFloorTiles(e, 'vip', 1, 'cash'),
        false
    );

    assert.equal(e.cash, 10);
});

test('Normal tiles cannot be purchased with Cash', () => {
    const e = economy();

    assert.equal(
        purchaseFloorTiles(e, 'classic', 1, 'cash'),
        false
    );
});

test('Invalid currency is rejected', () => {
    const e = economy();

    assert.equal(
        purchaseFloorTiles(e, 'classic', 1, 'invalid'),
        false
    );
});

test('Legacy floor types remain valid', () => {
    assert.equal(FloorTileData.cream.legacy, true);
    assert.equal(FloorTileData.marble.legacy, true);
});
