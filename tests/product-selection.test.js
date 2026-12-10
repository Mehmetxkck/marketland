import test from 'node:test';
import assert from 'node:assert/strict';

import ProductSelection
    from '../src/systems/ProductSelection.js';

function setup() {
    const item = {
        type: 'fruit',
        productId: 'vegetables',
        stock: 20
    };

    const scene = {
        economy: {
            level: 10
        },

        placement: {
            items: [item]
        },

        customerSystem: {
            customers: []
        },

        productInventory: {
            getStock() {
                return 100;
            },

            getAvailableSpace() {
                return 2000;
            }
        }
    };

    return {
        item,
        scene,
        selection: new ProductSelection(scene)
    };
}

test('Produce options are available', () => {
    const { item, selection } = setup();

    const options = selection.getOptions(item);

    assert.equal(options.length, 1);
    assert.equal(options[0].id, 'vegetables');
});

test('Current product is marked selected', () => {
    const { item, selection } = setup();

    assert.equal(
        selection.getOptions(item)[0].selected,
        true
    );
});

test('Unknown products are rejected', () => {
    const { item, selection } = setup();

    assert.equal(
        selection.select(item, 'unknown').success,
        false
    );
});

test('Incompatible products are rejected', () => {
    const { item, selection } = setup();

    assert.equal(
        selection.select(item, 'newspaper').success,
        false
    );
});

test('Current product can be selected safely', () => {
    const { item, selection } = setup();

    const result =
        selection.select(item, 'vegetables');

    assert.equal(result.success, true);
    assert.equal(result.unchanged, true);
    assert.equal(item.stock, 20);
});

test('Unknown displays are rejected', () => {
    const { selection } = setup();

    assert.equal(
        selection.select(null, 'vegetables').success,
        false
    );
});

test('Locked products cannot be selected', () => {
    const { item, scene, selection } = setup();

    scene.economy.level = 0;

    assert.equal(
        selection.select(item, 'vegetables').success,
        false
    );
});

test('Rejected selections preserve stock', () => {
    const { item, selection } = setup();

    selection.select(item, 'newspaper');

    assert.equal(item.stock, 20);
    assert.equal(item.productId, 'vegetables');
});
