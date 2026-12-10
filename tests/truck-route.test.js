import test from 'node:test';
import assert from 'node:assert/strict';

import {
    TruckRoute,
    cityToWorld,
    getTruckDirection
} from '../src/visuals/TruckRoute.js';

test('City coordinates convert to world coordinates', () => {
    assert.deepEqual(
        cityToWorld(
            { x: 100, y: 200 },
            {
                x: -300,
                y: -400,
                scaleX: 2,
                scaleY: 2
            }
        ),
        { x: -100, y: 0 }
    );
});

test('Route follows city scaling', () => {
    for (const scale of [1, 1.6, 2, 3]) {
        const point = cityToWorld(
            TruckRoute.parking,
            {
                x: -366 * scale,
                y: -420 * scale,
                scaleX: scale,
                scaleY: scale
            }
        );

        assert.ok(
            Math.abs(point.x - 114 * scale) < 0.001
        );

        assert.ok(
            Math.abs(point.y - 10 * scale) < 0.001
        );
    }
});

test('Entry is before parking and exit', () => {
    assert.ok(
        TruckRoute.entry.x < TruckRoute.parking.x
    );

    assert.ok(
        TruckRoute.parking.x < TruckRoute.exit.x
    );
});

test('Front right direction', () => {
    assert.equal(
        getTruckDirection(
            { x: 0, y: 0 },
            { x: 10, y: 10 }
        ),
        'frontRight'
    );
});

test('Front left direction', () => {
    assert.equal(
        getTruckDirection(
            { x: 0, y: 0 },
            { x: -10, y: 10 }
        ),
        'frontLeft'
    );
});

test('Rear right direction', () => {
    assert.equal(
        getTruckDirection(
            { x: 0, y: 0 },
            { x: 10, y: -10 }
        ),
        'rearRight'
    );
});

test('Rear left direction', () => {
    assert.equal(
        getTruckDirection(
            { x: 0, y: 0 },
            { x: -10, y: -10 }
        ),
        'rearLeft'
    );
});
