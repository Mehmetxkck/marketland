// ML10.7

import test from 'node:test';
import assert from 'node:assert/strict';

import InventorySystem
    from '../src/systems/InventorySystem.js';

import ProductInventory
    from '../src/systems/ProductInventory.js';

import { ProductData }
    from '../src/data/ProductData.js';

ProductData.books ??= {
    name: 'Newspaper',
    sellPrice: 5,
    suppliers: []
};

function setup() {
    const inventory = new InventorySystem();

    inventory.stock.fruit = 20;
    inventory.stock.books = 15;

    return {
        inventory,
        products: new ProductInventory(inventory)
    };
}

test('Existing stock is preserved', () => {
    const { products } = setup();

    assert.equal(products.getStock('vegetables'), 20);
    assert.equal(products.getStock('newspaper'), 15);
});

test('Shared capacity', () => {
    const { products } = setup();

    assert.equal(products.getCapacity('vegetables'), 10000);
    assert.equal(products.getCapacity('newspaper'), 10000);
});

test('Large vegetable orders are supported', () => {
    const { inventory } = setup();

    assert.equal(inventory.reserve(1977, 'fruit'), true);
});

test('Reservations reduce available space', () => {
    const { inventory, products } = setup();

    inventory.reserve(703, 'fruit');

    assert.equal(
        products.getAvailableSpace('vegetables'),
        2277
    );
});

test('Capacity cannot be exceeded', () => {
    const { inventory } = setup();

    assert.equal(inventory.reserve(9966, 'fruit'), false);
});

test('Multiple orders respect capacity', () => {
    const { inventory } = setup();

    assert.equal(inventory.reserve(1977, 'fruit'), true);
    assert.equal(inventory.reserve(7989, 'fruit'), false);
});

test('Products have independent reservations', () => {
    const { inventory, products } = setup();

    inventory.reserve(1977, 'fruit');

    assert.equal(
        products.getAvailableSpace('newspaper'),
        7988
    );
});

test('Reservations consume shared space', () => {
    const { inventory } = setup();

    const before = inventory.getAvailableSpace();

    inventory.reserve(1977, 'fruit');

    assert.equal(inventory.getAvailableSpace(), before - 1977);
});

test('Delivery collection converts reservation into stock', () => {
    const { inventory, products } = setup();

    inventory.reserve(703, 'fruit');

    assert.equal(inventory.receive('fruit', 703), true);
    assert.equal(products.getStock('vegetables'), 723);
    assert.equal(products.getReservedStock('vegetables'), 0);
});

test('Damaged deliveries release unused reservations', () => {
    const { inventory, products } = setup();

    inventory.reserve(100, 'fruit');
    inventory.receive('fruit', 80);
    inventory.release(20, 'fruit');

    assert.equal(products.getStock('vegetables'), 100);
    assert.equal(inventory.reserved, 0);
});

test('Rejected deliveries release all reservations', () => {
    const { inventory } = setup();

    inventory.reserve(703, 'fruit');

    assert.equal(inventory.release(703, 'fruit'), true);
    assert.equal(inventory.reserved, 0);
});

test('Reservations cannot be collected by another product', () => {
    const { inventory } = setup();

    inventory.reserve(100, 'fruit');

    assert.equal(inventory.receive('books', 100), false);
});

test('Invalid quantities are rejected', () => {
    const { inventory } = setup();

    for (const quantity of [-1, 0, 1.5, NaN]) {
        assert.equal(
            inventory.reserve(quantity, 'fruit'),
            false
        );
    }
});

test('Saved orders restore reservations', () => {
    const { inventory } = setup();

    inventory.restoreReservations([
        {
            type: 'fruit',
            quantity: 703,
            status: 'delivering'
        },
        {
            type: 'books',
            quantity: 36,
            status: 'ready'
        }
    ]);

    assert.equal(inventory.reserved, 739);
    assert.equal(inventory.getReservedStock('fruit'), 703);
    assert.equal(inventory.getReservedStock('books'), 36);
});

test('Product stock additions respect capacity', () => {
    const { products } = setup();

    assert.equal(
        products.addStock('vegetables', 1000),
        true
    );

    assert.equal(
        products.addStock('vegetables', 8966),
        false
    );
});

test('Shared warehouse capacity is preserved', () => {
    const { inventory } = setup();

    assert.equal(
        inventory.addStock('shelf', 9966),
        false
    );
});

test('Product stock can be removed', () => {
    const { products } = setup();

    assert.equal(
        products.removeStock('vegetables', 10),
        true
    );

    assert.equal(products.getStock('vegetables'), 10);
});

test('Total warehouse capacity is correct', () => {
    const { inventory } = setup();

    assert.equal(inventory.getTotalCapacity(), 10000);
});

test('Upgrade updates statistics', () => {
    const { inventory, products } = setup();

    inventory.capacity = 20000;

    assert.ok(
        products.reserve('vegetables', 703)
    );

    const rows = products.getStatistics();

    assert.ok(rows.length > 0);

    for (const row of rows) {
        assert.equal(row.capacity, 20000);

        assert.equal(
            row.availableSpace,
            19262
        );
    }
});
