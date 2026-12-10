import test from 'node:test';
import assert from 'node:assert/strict';

import {
    ProductData,
    registerOriginalSuppliers,
    getSupplierOffer
} from '../src/data/ProductData.js';

ProductData.books = {
    name: 'Newspaper',
    sellPrice: 5,
    suppliers: []
};

registerOriginalSuppliers();

const cases = [
    ['fruit', 'rupert', 300, 102, 38, 34],
    ['fruit', 'janice', 21600, 2500, 703, 1404],
    ['fruit', 'eric', 86400, 8695, 1977, 4893],
    ['books', 'janice', 180, 26, 36, 25],
    ['books', 'laura', 14400, 912, 697, 931],
    ['books', 'bernard', 43200, 3193, 1650, 2393]
];

for (const [
    type,
    supplier,
    duration,
    cost,
    quantity,
    xp
] of cases) {

    test(`${type}: ${supplier} original offer`, () => {
        const offer = getSupplierOffer(type, supplier);

        assert.ok(offer);
        assert.equal(offer.duration, duration);
        assert.equal(offer.cost, cost);
        assert.equal(offer.quantity, quantity);
        assert.equal(offer.xp, xp);
    });
}

test('Vegetables profit is correct', () => {
    assert.equal(
        getSupplierOffer('fruit', 'rupert').profit,
        240
    );
});

test('Newspaper profit is correct', () => {
    assert.equal(
        getSupplierOffer('books', 'janice').profit,
        154
    );
});

test('Legacy suppliers still work', () => {
    const offer = getSupplierOffer('shelf', 'express');

    assert.ok(offer);
    assert.equal(offer.quantity, 10);
    assert.equal(offer.cost, 120);
});

test('Invalid suppliers are rejected', () => {
    assert.equal(
        getSupplierOffer('fruit', 'unknown'),
        null
    );
});

test('Original supplier lists are registered', () => {
    assert.equal(ProductData.fruit.suppliers.length, 3);
    assert.equal(ProductData.books.suppliers.length, 3);
    assert.equal(ProductData.fruit.suppliers[0].id, 'rupert');
    assert.equal(ProductData.books.suppliers[0].id, 'janice');
});
