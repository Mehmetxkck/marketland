import test from 'node:test';
import assert from 'node:assert/strict';

import InventorySystem
    from '../src/systems/InventorySystem.js';

import ProductInventory
    from '../src/systems/ProductInventory.js';

import {
    getProductStorageKey
} from '../src/data/ProductIdentity.js';

function setup() {
    const inventory = new InventorySystem();

    inventory.stock.fruit = 1977;

    return {
        inventory,
        products: new ProductInventory(inventory)
    };
}

test('Fruit has a separate storage key', () => {
    assert.equal(
        getProductStorageKey('fresh_fruit'),
        'product:fresh_fruit'
    );
});

test('Existing vegetable stock is preserved', () => {
    const { products } = setup();

    assert.equal(
        products.getStock('vegetables'),
        1977
    );
});

test('Fruit starts with zero stock', () => {
    const { products } = setup();

    assert.equal(
        products.getStock('fresh_fruit'),
        0
    );
});

test('Fruit capacity is 2500', () => {
    const { products } = setup();

    assert.equal(
        products.getCapacity('fresh_fruit'),
        2500
    );
});

test('Fruit and vegetables have separate stocks', () => {
    const { products } = setup();

    assert.equal(
        products.addStock('fresh_fruit', 100),
        true
    );

    assert.equal(
        products.getStock('fresh_fruit'),
        100
    );

    assert.equal(
        products.getStock('vegetables'),
        1977
    );
});

test('Fruit stock cannot exceed capacity', () => {
    const { products } = setup();

    assert.equal(
        products.addStock('fresh_fruit', 2501),
        false
    );
});

test('Fruit reservations are independent', () => {
    const { products } = setup();

    assert.equal(
        products.reserve('fresh_fruit', 1650),
        true
    );

    assert.equal(
        products.getReservedStock('fresh_fruit'),
        1650
    );

    assert.equal(
        products.getReservedStock('vegetables'),
        0
    );

    assert.equal(
        products.getAvailableSpace('fresh_fruit'),
        850
    );
});

test('Fruit delivery collection preserves vegetables', () => {
    const { products } = setup();

    products.reserve('fresh_fruit', 460);

    assert.equal(
        products.receive('fresh_fruit', 460),
        true
    );

    assert.equal(
        products.getStock('fresh_fruit'),
        460
    );

    assert.equal(
        products.getStock('vegetables'),
        1977
    );
});

test('Fruit reservations can be released', () => {
    const { products } = setup();

    products.reserve('fresh_fruit', 460);

    assert.equal(
        products.release('fresh_fruit', 460),
        true
    );

    assert.equal(
        products.getReservedStock('fresh_fruit'),
        0
    );
});

test('Category stock includes both products', () => {
    const { products } = setup();

    products.addStock('fresh_fruit', 100);

    assert.equal(
        products.getCategoryStock('fruit'),
        2077
    );
});

test('Total warehouse capacity is 8500', () => {
    const { inventory } = setup();

    assert.equal(
        inventory.getTotalCapacity(),
        8500
    );
});

test('Saved Fruit reservations can be restored', () => {
    const { inventory, products } = setup();

    inventory.restoreReservations([
        {
            type: 'product:fresh_fruit',
            quantity: 460,
            status: 'delivering'
        }
    ]);

    assert.equal(
        products.getReservedStock('fresh_fruit'),
        460
    );
});

test('Fruit display uses Fruit warehouse stock', () => {
    const { inventory, products } = setup();

    products.addStock('fresh_fruit', 100);

    const item = {
        type: 'fruit',
        productId: 'fresh_fruit',
        stock: 0,
        data: {
            capacity: 25
        },
        draw() {}
    };

    assert.equal(
        inventory.restockFurniture(item),
        25
    );

    assert.equal(item.stock, 25);

    assert.equal(
        products.getStock('fresh_fruit'),
        75
    );

    assert.equal(
        products.getStock('vegetables'),
        1977
    );
});
