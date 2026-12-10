import test from 'node:test';
import assert from 'node:assert/strict';

import {
    getProductStorageKey,
    isIndividualStorageKey,
    getProductIdFromStorageKey,
    belongsToCategory
} from '../src/data/ProductIdentity.js';

import {
    getProductImageFile
} from '../src/data/ProductImages.js';

test('Vegetables preserves legacy storage key', () => {
    assert.equal(
        getProductStorageKey('vegetables'),
        'fruit'
    );
});

test('Newspaper preserves legacy storage key', () => {
    assert.equal(
        getProductStorageKey('newspaper'),
        'books'
    );
});

test('Unknown product has no storage key', () => {
    assert.equal(
        getProductStorageKey('unknown'),
        null
    );
});

test('Individual storage keys are recognized', () => {
    assert.equal(
        isIndividualStorageKey('product:fresh_fruit'),
        true
    );
});

test('Legacy storage keys remain supported', () => {
    assert.equal(
        isIndividualStorageKey('fruit'),
        false
    );
});

test('Legacy fruit stock belongs to Vegetables', () => {
    assert.equal(
        getProductIdFromStorageKey('fruit'),
        'vegetables'
    );
});

test('Legacy books stock belongs to Newspaper', () => {
    assert.equal(
        getProductIdFromStorageKey('books'),
        'newspaper'
    );
});

test('Unknown individual storage keys are rejected', () => {
    assert.equal(
        getProductIdFromStorageKey('product:unknown'),
        null
    );
});

test('Vegetables belongs to Produce', () => {
    assert.equal(
        belongsToCategory('vegetables', 'fruit'),
        true
    );
});

test('Newspaper cannot use Produce display', () => {
    assert.equal(
        belongsToCategory('newspaper', 'fruit'),
        false
    );
});

test('Fresh Fruit uses original fruit icon', () => {
    assert.equal(
        getProductImageFile('fresh_fruit'),
        'fruit.webp'
    );
});
