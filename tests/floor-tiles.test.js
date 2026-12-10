import test from 'node:test';
import assert from 'node:assert/strict';

import { GameConfig } from '../src/config/GameConfig.js';

import {
    resetFloorTiles,
    syncFloorTiles,
    getFloorDimensions,
    getFloorTileCount,
    getFloorTileStock,
    getFloorTileId,
    purchaseFloorTiles,
    canApplyFloorTile,
    applyFloorTile,
    getFloorTileStatistics,
    serializeFloorTiles,
    restoreFloorTiles
} from '../src/systems/FloorTileSystem.js';

test.beforeEach(() => {
    GameConfig.mapWidth = 10;
    GameConfig.mapHeight = 10;
    resetFloorTiles();
});

function economy(money = 10000, level = 10) {
    return {
        money,
        level,

        spend(amount) {
            if (this.money < amount) return false;
            this.money -= amount;
            return true;
        }
    };
}

test('Initial market contains 25 floor tiles', () => {
    assert.equal(getFloorTileCount(), 25);
});

test('Initial dimensions are 5 by 5', () => {
    assert.deepEqual(
        getFloorDimensions(),
        { width: 5, height: 5 }
    );
});

test('Initial floor is classic', () => {
    assert.equal(getFloorTileId(0, 0), 'classic');
});

test('Initial inventory is empty', () => {
    assert.equal(getFloorTileStock('wood'), 0);
});

test('Purchase one floor tile', () => {
    const e = economy();

    assert.equal(purchaseFloorTiles(e, 'wood'), true);
    assert.equal(getFloorTileStock('wood'), 1);
    assert.equal(e.money, 9750);
});

test('Purchase multiple floor tiles', () => {
    const e = economy();

    assert.equal(
        purchaseFloorTiles(e, 'wood', 5),
        true
    );

    assert.equal(getFloorTileStock('wood'), 5);
    assert.equal(e.money, 8750);
});

test('Insufficient funds prevent purchase', () => {
    const e = economy(100);

    assert.equal(
        purchaseFloorTiles(e, 'wood'),
        false
    );

    assert.equal(e.money, 100);
});

test('Locked floor tile cannot be purchased', () => {
    assert.equal(
        purchaseFloorTiles(economy(10000, 1), 'luxury'),
        false
    );
});

test('Invalid tile type is rejected', () => {
    assert.equal(
        purchaseFloorTiles(economy(), 'invalid'),
        false
    );
});

test('Invalid quantities are rejected', () => {
    const e = economy();

    for (const quantity of [0, -1, 1.5, Infinity, NaN]) {
        assert.equal(
            purchaseFloorTiles(e, 'wood', quantity),
            false
        );
    }

    assert.equal(e.money, 10000);
});

test('Tile cannot be placed without inventory', () => {
    assert.equal(canApplyFloorTile(0, 0, 'wood'), false);
});

test('Tile placement consumes inventory', () => {
    purchaseFloorTiles(economy(), 'wood', 2);

    assert.equal(applyFloorTile(0, 0, 'wood'), true);
    assert.equal(getFloorTileStock('wood'), 1);
    assert.equal(getFloorTileId(0, 0), 'wood');
});

test('Old tile returns to inventory', () => {
    purchaseFloorTiles(economy(), 'wood');

    applyFloorTile(0, 0, 'wood');

    assert.equal(getFloorTileStock('classic'), 1);
});

test('Same tile cannot replace itself', () => {
    purchaseFloorTiles(economy(), 'classic');

    assert.equal(
        applyFloorTile(0, 0, 'classic'),
        false
    );

    assert.equal(getFloorTileStock('classic'), 1);
});

test('Out of bounds placement is rejected', () => {
    purchaseFloorTiles(economy(), 'wood');

    for (const [x, y] of [[-1, 0], [5, 0], [0, 5], [1.5, 0]]) {
        assert.equal(applyFloorTile(x, y, 'wood'), false);
    }

    assert.equal(getFloorTileStock('wood'), 1);
});

test('Expansion preserves existing floor tiles', () => {
    purchaseFloorTiles(economy(), 'wood');
    applyFloorTile(0, 0, 'wood');

    GameConfig.mapWidth = 12;
    GameConfig.mapHeight = 12;

    syncFloorTiles();

    assert.equal(getFloorTileCount(), 36);
    assert.equal(getFloorTileId(0, 0), 'wood');
    assert.equal(getFloorTileId(5, 5), 'classic');
});

test('Statistics include installed and stored tiles', () => {
    purchaseFloorTiles(economy(), 'wood', 5);
    applyFloorTile(0, 0, 'wood');

    assert.deepEqual(
        getFloorTileStatistics('wood'),
        { installed: 1, inventory: 4, total: 5 }
    );
});

test('Save and restore preserve floor tiles', () => {
    purchaseFloorTiles(economy(), 'wood', 3);
    applyFloorTile(2, 2, 'wood');

    const saved = serializeFloorTiles();

    resetFloorTiles();
    restoreFloorTiles(saved);

    assert.equal(getFloorTileId(2, 2), 'wood');
    assert.equal(getFloorTileStock('wood'), 2);
});

test('Legacy saves receive classic floor', () => {
    restoreFloorTiles(undefined);

    assert.equal(getFloorTileId(0, 0), 'classic');
    assert.equal(getFloorTileCount(), 25);
});

test('Invalid saved data is sanitized', () => {
    restoreFloorTiles({
        tiles: { '0,0': 'invalid' },
        inventory: { wood: -10, marble: 1.5 }
    });

    assert.equal(getFloorTileId(0, 0), 'classic');
    assert.equal(getFloorTileStock('wood'), 0);
    assert.equal(getFloorTileStock('marble'), 0);
});
