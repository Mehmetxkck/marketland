import {
    ProductCatalog,
    getProductById,
    getProductsByCategory
} from '../data/ProductCatalog.js';

export default class ProductInventory {
    constructor(inventory) {
        this.inventory = inventory;
    }

    getStorageKey(productId) {
        const product = getProductById(productId);

        if (!product) return null;

        const products = getProductsByCategory(
            product.category
        );

        return products[0]?.id === productId
            ? product.category
            : productId;
    }

    getStock(productId) {
        const key = this.getStorageKey(productId);

        return key
            ? this.inventory.getStock(key)
            : 0;
    }

    getCapacity(productId) {
        return getProductById(productId)
            ?.warehouseCapacity ?? 0;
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
                    this.getAvailableSpace(product.id)
            }));
    }
}
