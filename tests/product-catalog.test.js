// ML10.7

import test from 'node:test';
import assert from 'node:assert/strict';

import {
    getProductById,
    getProductsByCategory,
    getDefaultProduct,
    getProductSupplier,
    getUnlockedProducts,
    getSupplierProfit
} from '../src/data/ProductCatalog.js';

test('Vegetables product exists', () => {
    assert.equal(
        getProductById('vegetables').sellPrice,
        9
    );
});

test('Newspaper product exists', () => {
    assert.equal(
        getProductById('newspaper').sellPrice,
        5
    );
});

test('Products belong to correct categories', () => {
    assert.equal(
        getProductsByCategory('fruit')[0].id,
        'vegetables'
    );

    assert.equal(
        getProductsByCategory('books')[0].id,
        'newspaper'
    );
});

test('Default product works', () => {
    assert.equal(
        getDefaultProduct('fruit').id,
        'vegetables'
    );
});

test('Unknown products are rejected', () => {
    assert.equal(
        getProductById('unknown'),
        null
    );
});

test('Unknown categories return empty arrays', () => {
    assert.deepEqual(
        getProductsByCategory('unknown'),
        []
    );
});

test('Rupert supplier data is correct', () => {
    const supplier = getProductSupplier(
        'vegetables',
        'rupert'
    );

    assert.equal(supplier.duration, 300);
    assert.equal(supplier.quantity, 38);
    assert.equal(supplier.cost, 194);
    assert.equal(supplier.xp, 34);
});

test('Unknown suppliers are rejected', () => {
    assert.equal(
        getProductSupplier('vegetables', 'unknown'),
        null
    );
});

test('Product level requirements work', () => {
    assert.equal(
        getUnlockedProducts('books', 1).length,
        0
    );

    assert.equal(
        getUnlockedProducts('books', 2).length,
        1
    );
});

test('Supplier profit calculation works', () => {
    assert.deepEqual(
        getSupplierProfit('vegetables', 'rupert'),
        {
            revenue: 342,
            cost: 194,
            profit: 148
        }
    );
});

test('Warehouse capacities are correct', () => {
    assert.equal(
        getProductById('vegetables').warehouseCapacity,
        3000
    );

    assert.equal(
        getProductById('newspaper').warehouseCapacity,
        2500
    );
});
