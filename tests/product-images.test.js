import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';

import {
    ProductImages,
    getProductImageFile,
    resolveProductImage
} from '../src/data/ProductImages.js';

test('Bread image is registered', () => {
    assert.equal(
        getProductImageFile('bread'),
        'bread.webp'
    );
});

test('Fruit image is registered', () => {
    assert.equal(
        getProductImageFile('fruit'),
        'fruit.webp'
    );
});

test('Vegetables image is registered', () => {
    assert.equal(
        getProductImageFile('vegetables'),
        'vegetables.webp'
    );
});

test('Legacy Produce category uses Vegetables', () => {
    assert.equal(
        resolveProductImage('fruit'),
        'vegetables.webp'
    );
});

test('Explicit Fruit product uses Fruit image', () => {
    assert.equal(
        resolveProductImage('fruit', 'fruit'),
        'fruit.webp'
    );
});

test('Legacy Bakery category uses Bread', () => {
    assert.equal(
        resolveProductImage('bakery'),
        'bread.webp'
    );
});

test('Unknown product uses fallback', () => {
    assert.equal(
        resolveProductImage('unknown'),
        null
    );
});

test('All registered image files exist', () => {
    for (const file of Object.values(ProductImages)) {
        assert.equal(
            existsSync(`public/assets/products/${file}`),
            true,
            `Missing image: ${file}`
        );
    }
});
