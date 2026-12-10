import test from 'node:test';
import assert from 'node:assert/strict';

import {
    wallLayout
} from '../src/systems/WallLayout.js';

import {
    getEntrance,
    getEntranceApproach,
    isEntranceTile
} from '../src/utils/Isometric.js';

test('Right wall entrance', () => {
    wallLayout.door.side = 'right';
    wallLayout.door.position = 6;

    assert.deepEqual(
        getEntrance(),
        { x: 6, y: 0 }
    );
});

test('Right wall approach', () => {
    wallLayout.door.side = 'right';
    wallLayout.door.position = 6;

    assert.deepEqual(
        getEntranceApproach(),
        { x: 6, y: -3 }
    );
});

test('Left wall entrance', () => {
    wallLayout.door.side = 'left';
    wallLayout.door.position = 4;

    assert.deepEqual(
        getEntrance(),
        { x: 0, y: 4 }
    );
});

test('Left wall approach', () => {
    wallLayout.door.side = 'left';
    wallLayout.door.position = 4;

    assert.deepEqual(
        getEntranceApproach(),
        { x: -3, y: 4 }
    );
});

test('Entrance tile follows the door', () => {
    wallLayout.door.side = 'left';
    wallLayout.door.position = 5;

    assert.equal(isEntranceTile(0, 5), true);
    assert.equal(isEntranceTile(6, 0), false);
});

test('Moving the door changes the entrance', () => {
    wallLayout.door.side = 'right';
    wallLayout.door.position = 8;

    assert.deepEqual(
        getEntrance(),
        { x: 8, y: 0 }
    );
});
