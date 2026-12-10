import test from 'node:test';
import assert from 'node:assert/strict';

import {
    StarterFurniture,
    initializeStarterMarket
} from '../src/systems/StarterMarket.js';

function createMock(existing = []) {
    const scene = {
        placement: {
            items: [...existing]
        },
        inventory: {
            stock: {
                fruit: 20,
                bakery: 20,
                books: 10
            },
            notify() {}
        },
        checkoutSystem: {
            marketOpen: true,
            ui: {
                refresh() {}
            }
        }
    };

    return {
        scene,
        restoreFurniture(items) {
            scene.placement.items = items;
        }
    };
}

test('Starter market contains four furniture items', () => {
    assert.equal(StarterFurniture.length, 4);
});

test('Starter market contains Fruit display', () => {
    assert.ok(
        StarterFurniture.some(
            item => item.productId === 'fresh_fruit'
        )
    );
});

test('Starter market contains Newspaper display', () => {
    assert.ok(
        StarterFurniture.some(
            item => item.productId === 'newspaper'
        )
    );
});

test('Starter market contains checkout', () => {
    assert.ok(
        StarterFurniture.some(
            item => item.type === 'checkout'
        )
    );
});

test('Starter market starts closed', () => {
    const save = createMock();

    initializeStarterMarket(save);

    assert.equal(
        save.scene.checkoutSystem.marketOpen,
        false
    );
});

test('Starter warehouse starts empty', () => {
    const save = createMock();

    initializeStarterMarket(save);

    assert.ok(
        Object.values(save.scene.inventory.stock)
            .every(stock => stock === 0)
    );
});

test('Existing furniture is preserved', () => {
    const save = createMock([
        { type: 'checkout' }
    ]);

    assert.equal(
        initializeStarterMarket(save),
        false
    );

    assert.equal(
        save.scene.placement.items.length,
        1
    );
});

test('Starter market cannot be initialized twice', () => {
    const save = createMock();

    assert.equal(
        initializeStarterMarket(save),
        true
    );

    assert.equal(
        initializeStarterMarket(save),
        false
    );
});
