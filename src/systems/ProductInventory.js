// ML10.7

import {
    ProductCatalog,
    getProductsByCategory
} from '../data/ProductCatalog.js';

import {
    getProductStorageKey
} from '../data/ProductIdentity.js';

export default class ProductInventory {
    constructor(inventory) {
        this.inventory = inventory;
    }

    getStorageKey(productId) {
        return getProductStorageKey(productId);
    }

    getStock(productId) {
        const key = this.getStorageKey(productId);

        return key
            ? this.inventory.getStock(key)
            : 0;
    }

    getCapacity(productId) {
        return this.getStorageKey(productId)
            ? this.inventory.getTotalCapacity()
            : 0;
    }

    getReservedStock(productId) {
        const key = this.getStorageKey(productId);

        return key
            ? this.inventory.getReservedStock(key)
            : 0;
    }

    getAvailableSpace(productId) {
        const key = this.getStorageKey(productId);

        return key
            ? this.inventory.getAvailableSpace(key)
            : 0;
    }

    reserve(productId, quantity) {
        const key = this.getStorageKey(productId);

        return key
            ? this.inventory.reserve(quantity, key)
            : false;
    }

    release(productId, quantity) {
        const key = this.getStorageKey(productId);

        return key
            ? this.inventory.release(quantity, key)
            : false;
    }

    receive(productId, quantity) {
        const key = this.getStorageKey(productId);

        return key
            ? this.inventory.receive(key, quantity)
            : false;
    }

    addStock(productId, quantity) {
        const key = this.getStorageKey(productId);

        return key
            ? this.inventory.addStock(key, quantity)
            : false;
    }

    removeStock(productId, quantity) {
        const key = this.getStorageKey(productId);

        return key
            ? this.inventory.removeStock(key, quantity)
            : false;
    }

    getCategoryStock(category) {
        return getProductsByCategory(category)
            .reduce((total, product) =>
                total + this.getStock(product.id), 0);
    }

    getStatistics() {
        return Object.values(ProductCatalog)
            .map(product => ({
                id: product.id,
                name: product.name,
                category: product.category,
                stock: this.getStock(product.id),
                capacity: this.getCapacity(product.id),
                reserved:
                    this.getReservedStock(product.id),
                availableSpace:
                    this.inventory.getAvailableSpace(),
                productAvailableSpace:this.getAvailableSpace(product.id)
            }));
    }
}
