import test from 'node:test';
import assert from 'node:assert/strict';

import ProductInventory
    from '../src/systems/ProductInventory.js';

function setup() {
    const inventory = {
        capacity: 500,
        reserved: 0,

        stock: {
            fruit: 20,
            books: 15,
            shelf: 30
        },

        notifications: 0,

        getAvailableSpace() {
            const total = Object.values(this.stock)
                .reduce((sum, value) => sum + value, 0);

            return Math.max(
                0,
                this.capacity - total - this.reserved
            );
        },

        notify() {
            this.notifications++;
        }
    };

    return {
        inventory,
        products: new ProductInventory(inventory)
    };
}

test('Existing vegetable stock is preserved', () => {
    const { products } = setup();

    assert.equal(
        products.getStock('vegetables'), 20
    );
});

test('Existing newspaper stock is preserved', () => {
    const { products } = setup();

    assert.equal(
        products.getStock('newspaper'), 15
    );
});

test('Product capacities are correct', () => {
    const { products } = setup();

    assert.equal(
        products.getCapacity('vegetables'), 3000
    );

    assert.equal(
        products.getCapacity('newspaper'), 2500
    );
});

test('Products can receive stock', () => {
    const { products, inventory } = setup();

    assert.equal(
        products.addStock('vegetables', 38), true
    );

    assert.equal(
        products.getStock('vegetables'), 58
    );

    assert.equal(inventory.stock.fruit, 58);
});

test('Products can remove stock', () => {
    const { products } = setup();

    assert.equal(
        products.removeStock('vegetables', 10), true
    );

    assert.equal(
        products.getStock('vegetables'), 10
    );
});

test('Insufficient stock is rejected', () => {
    const { products } = setup();

    assert.equal(
        products.removeStock('vegetables', 100),
        false
    );
});

test('Invalid quantities are rejected', () => {
    const { products } = setup();

    for (const quantity of [-1, 0, 1.5, NaN]) {
        assert.equal(
            products.addStock('vegetables', quantity),
            false
        );
    }
});

test('Unknown products are rejected', () => {
    const { products } = setup();

    assert.equal(
        products.addStock('unknown', 10), false
    );

    assert.equal(
        products.getStock('unknown'), 0
    );
});

test('Product stocks remain independent', () => {
    const { products } = setup();

    products.addStock('vegetables', 50);

    assert.equal(
        products.getStock('newspaper'), 15
    );
});

test('Product capacity cannot be exceeded', () => {
    const { products, inventory } = setup();

    inventory.capacity = 10000;

    assert.equal(
        products.addStock('vegetables', 3000),
        false
    );
});

test('Shared warehouse capacity is respected', () => {
    const { products } = setup();

    assert.equal(
        products.addStock('vegetables', 500),
        false
    );
});

test('Delivery reservations are respected', () => {
    const { products, inventory } = setup();

    inventory.reserved = 400;

    assert.equal(
        products.addStock('vegetables', 38),
        false
    );
});

test('Category stock is calculated correctly', () => {
    const { products } = setup();

    assert.equal(
        products.getCategoryStock('fruit'), 20
    );
});

test('Inventory listeners are notified', () => {
    const { products, inventory } = setup();

    products.addStock('vegetables', 10);
    products.removeStock('vegetables', 5);

    assert.equal(inventory.notifications, 2);
});

test('Product statistics are available', () => {
    const { products } = setup();

    assert.equal(
        products.getStatistics().length, 2
    );

    assert.equal(
        products.getStatistics()[0].stock, 20
    );
});
