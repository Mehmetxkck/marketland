import test from 'node:test';
import assert from 'node:assert/strict';

import FurnitureInventory
    from '../src/systems/FurnitureInventory.js';

test('Add furniture', () => {
    const inventory = new FurnitureInventory();

    assert.equal(inventory.add('ecommerce'), true);
    assert.equal(inventory.getQuantity('ecommerce'), 1);
});

test('Stack identical furniture', () => {
    const inventory = new FurnitureInventory();

    inventory.add('fountain', 2);
    inventory.add('fountain', 3);

    assert.equal(inventory.getQuantity('fountain'), 5);
});

test('Remove furniture', () => {
    const inventory = new FurnitureInventory();

    inventory.add('ecommerce');
    assert.equal(inventory.remove('ecommerce'), true);
    assert.equal(inventory.getQuantity('ecommerce'), 0);
});

test('Prevent negative inventory', () => {
    const inventory = new FurnitureInventory();

    assert.equal(inventory.remove('ecommerce'), false);
    assert.equal(inventory.add('ecommerce', -1), false);
});

test('Save and restore inventory', () => {
    const inventory = new FurnitureInventory();

    inventory.add('ecommerce');
    inventory.add('flowerspot', 3);

    const saved = inventory.serialize();

    const restored = new FurnitureInventory();

    assert.equal(restored.restore(saved), true);
    assert.equal(restored.getQuantity('ecommerce'), 1);
    assert.equal(restored.getQuantity('flowerspot'), 3);
    assert.equal(restored.getTotal(), 4);
});

test('Reject corrupted inventory data', () => {
    const inventory = new FurnitureInventory();

    inventory.add('ecommerce');

    assert.equal(
        inventory.restore({ fountain: -5 }),
        false
    );

    assert.equal(inventory.getQuantity('ecommerce'), 1);
});

test('Reset inventory', () => {
    const inventory = new FurnitureInventory();

    inventory.add('ecommerce');
    inventory.reset();

    assert.equal(inventory.getTotal(), 0);
});
