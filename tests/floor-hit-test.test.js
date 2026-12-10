import test from 'node:test';
import assert from 'node:assert/strict';

import { GameConfig } from '../src/config/GameConfig.js';

import { toIso } from '../src/utils/Isometric.js';

import {
    getFloorTileAt,
    getFloorTilePolygon
} from '../src/utils/FloorHitTest.js';

test.beforeEach(() => {
    GameConfig.mapWidth = 10;
    GameConfig.mapHeight = 10;
});

function hit(x, y) {
    const point = toIso(x, y);

    return getFloorTileAt(point.x, point.y);
}

test('First floor tile is detected', () => {
    assert.deepEqual(
        hit(1, 1),
        { x: 0, y: 0 }
    );
});

test('Second floor tile is detected', () => {
    assert.deepEqual(
        hit(3, 1),
        { x: 1, y: 0 }
    );
});

test('All 25 tile centers are detected', () => {
    for (let x = 0; x < 5; x++) {
        for (let y = 0; y < 5; y++) {
            assert.deepEqual(
                hit(x * 2 + 1, y * 2 + 1),
                { x, y }
            );
        }
    }
});

test('Negative grid positions are rejected', () => {
    assert.equal(hit(-1, 1), null);
    assert.equal(hit(1, -1), null);
});

test('Outside market is rejected', () => {
    assert.equal(hit(11, 1), null);
    assert.equal(hit(1, 11), null);
});

test('Invalid coordinates are rejected', () => {
    assert.equal(getFloorTileAt(NaN, 0), null);
    assert.equal(getFloorTileAt(0, Infinity), null);
});

test('Floor tile polygon contains four corners', () => {
    assert.equal(
        getFloorTilePolygon(0, 0).length,
        4
    );
});

test('Polygon matches two by two grid cells', () => {
    assert.deepEqual(
        getFloorTilePolygon(0, 0),
        [
            toIso(0, 0),
            toIso(2, 0),
            toIso(2, 2),
            toIso(0, 2)
        ]
    );
});

test('Invalid polygon position returns empty array', () => {
    assert.deepEqual(
        getFloorTilePolygon(5, 5),
        []
    );
});

test('Expanded market tiles are detected', () => {
    GameConfig.mapWidth = 12;
    GameConfig.mapHeight = 12;

    assert.deepEqual(
        hit(11, 11),
        { x: 5, y: 5 }
    );
});
