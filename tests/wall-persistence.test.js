import test from 'node:test';
import assert from 'node:assert/strict';

import {
    wallLayout,
    serializeWallLayout,
    validateWallLayout,
    restoreWallLayout
} from '../src/systems/WallLayout.js';

import {
    getEntranceClearance
} from '../src/utils/Isometric.js';

test('Default layout is valid', () => {
    assert.equal(
        validateWallLayout(serializeWallLayout()),
        true
    );
});

test('Missing layout is rejected', () => {
    assert.equal(validateWallLayout(null), false);
});

test('Invalid wall is rejected', () => {
    const data = serializeWallLayout();
    data.door.side = 'invalid';

    assert.equal(validateWallLayout(data), false);
});

test('Negative coordinates are rejected', () => {
    const data = serializeWallLayout();
    data.door.position = -1;

    assert.equal(validateWallLayout(data), false);
});

test('Out of bounds door is rejected', () => {
    const data = serializeWallLayout();
    data.door.position = 999;

    assert.equal(validateWallLayout(data), false);
});

test('Overlapping windows are rejected', () => {
    const data = serializeWallLayout();

    data.windows.push({
        ...data.windows[0],
        id: 999
    });

    assert.equal(validateWallLayout(data), false);
});

test('Duplicate window IDs are rejected', () => {
    const data = serializeWallLayout();

    data.windows[1].id = data.windows[0].id;

    assert.equal(validateWallLayout(data), false);
});

test('Valid layout can be restored', () => {
    const original = serializeWallLayout();

    const data = serializeWallLayout();
    data.door.side = 'left';
    data.door.position = 0;

    try {
        assert.equal(restoreWallLayout(data), true);
        assert.equal(wallLayout.door.side, 'left');
        assert.equal(wallLayout.door.position, 0);
    } finally {
        restoreWallLayout(original);
    }
});

test('Invalid restore preserves current layout', () => {
    const before = serializeWallLayout();

    assert.equal(restoreWallLayout(null), false);

    assert.deepEqual(
        serializeWallLayout(),
        before
    );
});

test('Right door reserves two cells', () => {
    assert.deepEqual(
        getEntranceClearance({
            side: 'right',
            position: 4
        }),
        [
            { x: 4, y: 0 },
            { x: 4, y: 1 }
        ]
    );
});

test('Left door reserves two cells', () => {
    assert.deepEqual(
        getEntranceClearance({
            side: 'left',
            position: 4
        }),
        [
            { x: 0, y: 4 },
            { x: 1, y: 4 }
        ]
    );
});
