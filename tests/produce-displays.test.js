import test from 'node:test';
import assert from 'node:assert/strict';

import {
    ProduceDisplays,
    isProduceDisplay,
    getProduceSprite,
    migrateProduceType
} from '../src/data/ProduceDisplays.js';

test('Produce contains exactly four displays', () => {
    assert.equal(
        Object.keys(ProduceDisplays).length,
        4
    );
});

test('Tropical Fruit is excluded', () => {
    assert.equal(
        isProduceDisplay('tropical_fruit'),
        false
    );
});

for (const [type, display] of
    Object.entries(ProduceDisplays)) {

    test(`${display.name} uses empty sprite`, () => {
        assert.equal(
            getProduceSprite(type, 0),
            'produce-empty'
        );
    });

    test(`${display.name} uses stocked sprite`, () => {
        assert.equal(
            getProduceSprite(type, 1),
            display.sprite
        );
    });
}

test('Legacy Fruit displays migrate correctly', () => {
    assert.equal(
        migrateProduceType('fruit', 'fresh_fruit'),
        'product:fresh_fruit'
    );
});

test('Legacy Vegetables displays remain compatible', () => {
    assert.equal(
        migrateProduceType('fruit', 'vegetables'),
        'fruit'
    );
});

test('Bread displays remain compatible', () => {
    assert.equal(
        migrateProduceType('bakery', 'bread'),
        'bakery'
    );
});

test('Other furniture remains unchanged', () => {
    assert.equal(
        migrateProduceType('checkout', null),
        'checkout'
    );
});
