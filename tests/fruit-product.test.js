import test from 'node:test';
import assert from 'node:assert/strict';

import {
    FruitProduct,
    getFruitSupplier,
    getFruitSupplierProfit
} from '../src/data/FruitProduct.js';

test('Fruit has independent product identity', () => {
    assert.equal(FruitProduct.id, 'fresh_fruit');
    assert.equal(FruitProduct.category, 'fruit');
});

test('Original Fruit selling price', () => {
    assert.equal(FruitProduct.sellPrice, 5);
});

test('Original Fruit warehouse capacity', () => {
    assert.equal(FruitProduct.warehouseCapacity, 2500);
});

test('Original Rupert supplier data', () => {
    assert.deepEqual(getFruitSupplier('rupert'), {
        id: 'rupert',
        name: 'Rupert',
        duration: 60,
        cost: 16,
        quantity: 18,
        xp: 22
    });
});

test('Original Janice supplier data', () => {
    assert.deepEqual(getFruitSupplier('janice'), {
        id: 'janice',
        name: 'Janice',
        duration: 7200,
        cost: 649,
        quantity: 460,
        xp: 449
    });
});

test('Original Eric supplier data', () => {
    assert.deepEqual(getFruitSupplier('eric'), {
        id: 'eric',
        name: 'Eric',
        duration: 43200,
        cost: 3193,
        quantity: 1650,
        xp: 2393
    });
});

test('Rupert profit is correct', () => {
    assert.equal(
        getFruitSupplierProfit('rupert').profit,
        74
    );
});

test('Janice profit is correct', () => {
    assert.equal(
        getFruitSupplierProfit('janice').profit,
        1651
    );
});

test('Eric profit is correct', () => {
    assert.equal(
        getFruitSupplierProfit('eric').profit,
        5057
    );
});

test('Unknown suppliers are rejected', () => {
    assert.equal(getFruitSupplier('unknown'), null);
    assert.equal(
        getFruitSupplierProfit('unknown'),
        null
    );
});

test('All supplier quantities fit warehouse capacity', () => {
    for (const supplier of FruitProduct.suppliers) {
        assert.ok(
            supplier.quantity <=
            FruitProduct.warehouseCapacity
        );
    }
});
