import test from 'node:test';
import assert from 'node:assert/strict';

import { GameConfig } from '../src/config/GameConfig.js';

import {
    getWallSectionAt,
    getWallSectionPolygon
} from '../src/utils/WallHitTest.js';

test.beforeEach(() => {
    GameConfig.mapWidth = 10;
    GameConfig.mapHeight = 10;
});

test('First right wall section', () => {
    assert.deepEqual(
        getWallSectionAt(32, -34),
        { side: 'right', section: 0 }
    );
});

test('First left wall section', () => {
    assert.deepEqual(
        getWallSectionAt(-32, -34),
        { side: 'left', section: 0 }
    );
});

test('Third right wall section', () => {
    assert.deepEqual(
        getWallSectionAt(160, 30),
        { side: 'right', section: 2 }
    );
});

test('Last left wall section', () => {
    assert.deepEqual(
        getWallSectionAt(-288, 94),
        { side: 'left', section: 4 }
    );
});

test('Click below wall is rejected', () => {
    assert.equal(getWallSectionAt(32, 100), null);
});

test('Click above wall is rejected', () => {
    assert.equal(getWallSectionAt(32, -200), null);
});

test('Click outside wall length is rejected', () => {
    assert.equal(getWallSectionAt(400, 100), null);
});

test('Invalid coordinates are rejected', () => {
    assert.equal(getWallSectionAt(NaN, 0), null);
});

test('Right wall polygon has correct coordinates', () => {
    assert.deepEqual(
        getWallSectionPolygon('right', 0),
        [
            { x: 0, y: 0 },
            { x: 64, y: 32 },
            { x: 64, y: 32 - GameConfig.wallHeight },
            { x: 0, y: -GameConfig.wallHeight }
        ]
    );
});

test('Left wall polygon has correct coordinates', () => {
    assert.deepEqual(
        getWallSectionPolygon('left', 0),
        [
            { x: 0, y: 0 },
            { x: -64, y: 32 },
            { x: -64, y: 32 - GameConfig.wallHeight },
            { x: 0, y: -GameConfig.wallHeight }
        ]
    );
});
