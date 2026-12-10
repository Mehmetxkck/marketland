import test from 'node:test';
import assert from 'node:assert/strict';

import InventorySystem
    from '../src/systems/InventorySystem.js';

import ProductInventory
    from '../src/systems/ProductInventory.js';

import ProductSelection
    from '../src/systems/ProductSelection.js';

function setup() {
    const inventory = new InventorySystem();

    inventory.stock.fruit = 1939;
    inventory.stock['product:fresh_fruit'] = 18;

    const item = {
        type: 'fruit',
        productId: 'vegetables',
        stock: 25,
        data: { capacity: 25 },
        draw() {}
    };

    const scene = {
        inventory,
        economy: { level: 10 },
        placement: { items: [item] },
        customerSystem: { customers: [] },
        productInventory: new ProductInventory(inventory)
    };

    return {
        scene,
        item,
        inventory,
        selection: new ProductSelection(scene)
    };
}

test('Switching returns vegetable stock', () => {
    const { item, selection, inventory } = setup();

    const result = selection.select(
        item,
        'fresh_fruit'
    );

    assert.equal(result.success, true);
    assert.equal(item.productId, 'fresh_fruit');
    assert.equal(item.stock, 0);
    assert.equal(inventory.getStock('fruit'), 1964);
});

test('Fruit stock is loaded independently', () => {
    const { item, selection, inventory } = setup();

    selection.select(item, 'fresh_fruit');

    assert.equal(
        inventory.restockFurniture(item),
        18
    );

    assert.equal(item.stock, 18);

    assert.equal(
        inventory.getStock('product:fresh_fruit'),
        0
    );

    assert.equal(inventory.getStock('fruit'), 1964);
});

test('Switching back preserves Fruit stock', () => {
    const { item, selection, inventory } = setup();

    selection.select(item, 'fresh_fruit');
    inventory.restockFurniture(item);

    selection.select(item, 'vegetables');

    assert.equal(
        inventory.getStock('product:fresh_fruit'),
        18
    );

    assert.equal(item.productId, 'vegetables');
    assert.equal(item.stock, 0);
});

test('Full warehouse prevents switching', () => {
    const { item, selection, inventory } = setup();

    inventory.stock.fruit = 2990;

    const result = selection.select(
        item,
        'fresh_fruit'
    );

    assert.equal(result.success, false);
    assert.equal(item.stock, 25);
    assert.equal(item.productId, 'vegetables');
});

test('Active customers prevent switching', () => {
    const { scene, item, selection } = setup();

    scene.customerSystem.customers.push({});

    assert.equal(
        selection.select(item, 'fresh_fruit').success,
        false
    );
});

test('Incompatible products preserve stock', () => {
    const { item, selection } = setup();

    assert.equal(
        selection.select(item, 'newspaper').success,
        false
    );

    assert.equal(item.stock, 25);
});

test('Repeated selection does not duplicate stock', () => {
    const { item, selection, inventory } = setup();

    selection.select(item, 'fresh_fruit');
    selection.select(item, 'fresh_fruit');

    assert.equal(inventory.getStock('fruit'), 1964);
});
