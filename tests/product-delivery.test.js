import test from 'node:test';
import assert from 'node:assert/strict';

import InventorySystem
    from '../src/systems/InventorySystem.js';

import DeliverySystem
    from '../src/systems/DeliverySystem.js';

import ProductDelivery
    from '../src/systems/ProductDelivery.js';

import {
    getSupplierOffer,
    getProduct
} from '../src/data/ProductData.js';

function setup() {
    const inventory = new InventorySystem();

    inventory.stock.fruit = 1952;

    const economy = {
        level: 10,
        money: 10000,
        xp: 0,

        canAfford(cost) {
            return this.money >= cost;
        },

        spend(cost) {
            if (!this.canAfford(cost)) {
                return false;
            }

            this.money -= cost;
            return true;
        },

        earn(amount) {
            this.money += amount;
        },

        addXP(amount) {
            this.xp += amount;
        }
    };

    const scene = {
        economy,
        inventory,

        time: {
            addEvent() {
                return {
                    remove() {}
                };
            }
        }
    };

    scene.delivery = new DeliverySystem(
        scene,
        economy,
        inventory
    );

    scene.delivery.showNotification = () => {};

    const products = new ProductDelivery(scene);

    return {
        scene,
        inventory,
        economy,
        delivery: scene.delivery,
        products
    };
}

test('Fruit supplier is resolved correctly', () => {
    const offer = getSupplierOffer(
        'product:fresh_fruit',
        'rupert'
    );

    assert.equal(offer.cost, 16);
    assert.equal(offer.quantity, 18);
    assert.equal(offer.duration, 60);
    assert.equal(offer.xp, 22);
});

test('Vegetables supplier remains unchanged', () => {
    const offer = getSupplierOffer(
        'fruit',
        'rupert'
    );

    assert.equal(offer.cost, 102);
    assert.equal(offer.quantity, 38);
    assert.equal(offer.xp, 34);
});

test('Fruit has correct product name', () => {
    assert.equal(
        getProduct('product:fresh_fruit').name,
        'Fruit'
    );
});

test('Fruit has three suppliers', () => {
    const { products } = setup();

    assert.equal(
        products.getOffers('fresh_fruit').length,
        3
    );
});

test('Fruit order can be placed', () => {
    const { products } = setup();

    assert.equal(
        products.placeOrder(
            'fresh_fruit',
            'rupert'
        ).success,
        true
    );
});

test('Fruit order deducts original cost', () => {
    const { products, economy } = setup();

    products.placeOrder('fresh_fruit', 'rupert');

    assert.equal(economy.money, 9984);
});

test('Fruit order reserves independent space', () => {
    const { products, inventory } = setup();

    products.placeOrder('fresh_fruit', 'rupert');

    assert.equal(
        inventory.getReservedStock(
            'product:fresh_fruit'
        ),
        18
    );

    assert.equal(
        inventory.getReservedStock('fruit'),
        0
    );
});

test('Fruit orders preserve vegetable stock', () => {
    const { products, inventory } = setup();

    products.placeOrder('fresh_fruit', 'eric');

    assert.equal(
        inventory.getStock('fruit'),
        1952
    );
});

test('Fruit capacity prevents oversized orders', () => {
    const { products, inventory } = setup();

    inventory.addStock(
        'product:fresh_fruit',
        2490
    );

    assert.equal(
        products.placeOrder(
            'fresh_fruit',
            'rupert'
        ).success,
        false
    );
});

test('Insufficient money prevents orders', () => {
    const { products, economy } = setup();

    economy.money = 0;

    assert.equal(
        products.placeOrder(
            'fresh_fruit',
            'rupert'
        ).success,
        false
    );
});

test('Fruit order stores original XP reward', () => {
    const { products } = setup();

    products.placeOrder('fresh_fruit', 'rupert');

    const order =
        products.getOrders('fresh_fruit')[0];

    assert.equal(order.rewardXP, 22);
    assert.equal(order.type, 'product:fresh_fruit');
});

test('Fruit and vegetable orders remain separate', () => {
    const { products } = setup();

    products.placeOrder('fresh_fruit', 'rupert');
    products.placeOrder('vegetables', 'rupert');

    assert.equal(
        products.getOrders('fresh_fruit').length,
        1
    );

    assert.equal(
        products.getOrders('vegetables').length,
        1
    );
});

test('Invalid product orders are rejected', () => {
    const { products } = setup();

    assert.equal(
        products.placeOrder(
            'unknown',
            'rupert'
        ).success,
        false
    );
});
