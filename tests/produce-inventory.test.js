import test from 'node:test';
import assert from 'node:assert/strict';

import InventorySystem
    from '../src/systems/InventorySystem.js';

import ProductInventory
    from '../src/systems/ProductInventory.js';

import {
    getProductById
} from '../src/data/ProductCatalog.js';

import {
    getSupplierOffer
} from '../src/data/ProductData.js';

import {
    getProductStorageKey
} from '../src/data/ProductIdentity.js';

const products = [
    {
        id: 'bread',
        key: 'bakery',
        capacity: 2300,
        price: 6,
        offers: [
            ['rupert', 120, 33, 26, 21],
            ['janice', 14400, 1203, 648, 926],
            ['eric', 43200, 3917, 1534, 2382]
        ]
    },
    {
        id: 'fresh_fruit',
        key: 'product:fresh_fruit',
        capacity: 2500,
        price: 5,
        offers: [
            ['rupert', 60, 16, 18, 22],
            ['janice', 7200, 649, 460, 449],
            ['eric', 43200, 3193, 1650, 2393]
        ]
    },
    {
        id: 'vegetables',
        key: 'fruit',
        capacity: 3000,
        price: 9,
        offers: [
            ['rupert', 300, 102, 38, 34],
            ['janice', 21600, 2500, 703, 1404],
            ['eric', 86400, 8695, 1977, 4893]
        ]
    },
    {
        id: 'nuts',
        key: 'nuts',
        capacity: 2400,
        price: 15,
        offers: [
            ['rupert', 1800, 567, 91, 155],
            ['janice', 43200, 6029, 778, 2402],
            ['eric', 86400, 14397, 1611, 4881]
        ]
    }
];

for (const product of products) {
    test(`${product.id}: original sale price`, () => {
        assert.equal(
            getProductById(product.id).sellPrice,
            product.price
        );
    });

    test(`${product.id}: original warehouse`, () => {
        const inventory = new InventorySystem();

        assert.equal(
            getProductStorageKey(product.id),
            product.key
        );

        assert.equal(
            inventory.getCapacity(product.key),
            product.capacity
        );

        assert.equal(
            inventory.hasIndependentCapacity(
                product.key
            ),
            true
        );
    });

    for (const [
        supplier,
        duration,
        cost,
        quantity,
        xp
    ] of product.offers) {

        test(`${product.id}: ${supplier}`, () => {
            const offer = getSupplierOffer(
                product.key,
                supplier
            );

            assert.ok(offer);
            assert.equal(offer.duration, duration);
            assert.equal(offer.cost, cost);
            assert.equal(offer.quantity, quantity);
            assert.equal(offer.xp, xp);

            assert.equal(
                offer.productId,
                product.id
            );

            assert.equal(
                offer.profit,
                quantity * product.price - cost
            );
        });
    }
}

test('Total warehouse capacity is 13200', () => {
    const inventory = new InventorySystem();

    assert.equal(
        inventory.getTotalCapacity(),
        13200
    );
});

test('Bread and Nuts stock remain independent', () => {
    const inventory = new InventorySystem();
    const products = new ProductInventory(inventory);

    const before = products.getStock('bread');

    assert.equal(
        products.addStock('nuts', 25),
        true
    );

    assert.equal(
        products.getStock('bread'),
        before
    );
});

test('Bread and Nuts reservations remain independent', () => {
    const inventory = new InventorySystem();
    const products = new ProductInventory(inventory);

    assert.equal(
        products.reserve('bread', 100),
        true
    );

    assert.equal(
        products.getReservedStock('nuts'),
        0
    );

    assert.equal(
        products.getReservedStock('bread'),
        100
    );
});

test('Tropical Fruit is excluded', () => {
    assert.equal(
        getProductById('tropical_fruit'),
        null
    );
});
