import test from 'node:test';
import assert from 'node:assert/strict';

import {
    initializeDeliveryClock,
    restoreDeliveryClock,
    getRemainingSeconds,
    finishDeliveryClock
} from '../src/systems/DeliveryClock.js';

function createOrder() {
    return {
        id: 1,
        duration: 60,
        remaining: 60,
        status: 'delivering'
    };
}

test('New delivery has correct timestamps', () => {
    const order = createOrder();

    initializeDeliveryClock(order, 100000);

    assert.equal(order.createdAt, 100000);
    assert.equal(order.readyAt, 160000);
});

test('Remaining time uses real elapsed time', () => {
    const order = createOrder();

    initializeDeliveryClock(order, 100000);

    assert.equal(
        getRemainingSeconds(order, 130000),
        30
    );
});

test('Expired delivery has zero remaining time', () => {
    const order = createOrder();

    initializeDeliveryClock(order, 100000);

    assert.equal(
        getRemainingSeconds(order, 180000),
        0
    );
});

test('Legacy saved delivery is restored', () => {
    const order = createOrder();

    order.remaining = 40;

    restoreDeliveryClock(
        order,
        100000,
        120000
    );

    assert.equal(order.readyAt, 140000);
    assert.equal(order.remaining, 20);
});

test('Offline delivery preserves its deadline', () => {
    const order = createOrder();

    initializeDeliveryClock(order, 100000);

    restoreDeliveryClock(
        order,
        110000,
        150000
    );

    assert.equal(order.readyAt, 160000);
    assert.equal(order.remaining, 10);
});

test('Quick delivery finishes the clock', () => {
    const order = createOrder();

    initializeDeliveryClock(order, 100000);

    finishDeliveryClock(order, 110000);

    assert.equal(order.readyAt, 110000);
    assert.equal(order.remaining, 0);
});

test('Ready deliveries remain ready', () => {
    const order = createOrder();

    order.status = 'ready';

    restoreDeliveryClock(
        order,
        100000,
        200000
    );

    assert.equal(order.remaining, 0);
    assert.equal(order.status, 'ready');
});
