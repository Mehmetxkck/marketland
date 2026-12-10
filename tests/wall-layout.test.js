import test from 'node:test';
import assert from 'node:assert/strict';

import {
    wallLayout,
    moveDoor,
    moveWindow,
    addWindow,
    removeWindow,
    canPlaceWallItem
} from '../src/systems/WallLayout.js';

test('Door can move to an empty position', () => {
    assert.equal(moveDoor('right', 5), true);
});

test('Door cannot overlap a window', () => {
    assert.equal(moveDoor('right', 2), false);
});

test('Door can move to the other wall', () => {
    assert.equal(moveDoor('left', 0), true);
});

test('Window can move', () => {
    assert.equal(moveWindow(1, 'right', 0), true);
});

test('Window cannot overlap the door', () => {
    assert.equal(moveWindow(1, 'left', 0), false);
});

test('Negative positions are rejected', () => {
    assert.equal(moveDoor('right', -1), false);
});

test('Invalid walls are rejected', () => {
    assert.equal(moveDoor('front', 1), false);
});

test('New windows can be added', () => {
    assert.equal(addWindow('right', 4), true);
});

test('Windows can be removed', () => {
    const id = wallLayout.windows.at(-1).id;
    assert.equal(removeWindow(id), true);
});

test('Fractional internal coordinates are rejected', () => {
    assert.equal(canPlaceWallItem({
        side: 'right',
        position: 0.5,
        width: 1
    }), false);
});
