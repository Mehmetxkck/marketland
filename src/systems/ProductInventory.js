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

        if (!key) return 0;

        return this.inventory.stock[key] ?? 0;
    }

    getCapacity(productId) {
        return getProductById(productId)
            ?.warehouseCapacity ?? 0;
    }

    getAvailableSpace(productId) {
        return Math.max(
            0,
            this.getCapacity(productId) -
            this.getStock(productId)
        );
    }

    isValidQuantity(quantity) {
        return Number.isSafeInteger(quantity)
            && quantity > 0;
    }

    addStock(productId, quantity) {
        const key = this.getStorageKey(productId);

        if (
            !key ||
            !this.isValidQuantity(quantity) ||
            quantity > this.getAvailableSpace(productId) ||
            quantity > this.inventory.getAvailableSpace()
        ) {
            return false;
        }

        this.inventory.stock[key] =
            this.getStock(productId) + quantity;

        this.inventory.notify();

        return true;
    }

    removeStock(productId, quantity) {
        const key = this.getStorageKey(productId);

        if (
            !key ||
            !this.isValidQuantity(quantity) ||
            quantity > this.getStock(productId)
        ) {
            return false;
        }

        this.inventory.stock[key] =
            this.getStock(productId) - quantity;

        this.inventory.notify();

        return true;
    }

    getCategoryStock(category) {
        return getProductsByCategory(category)
            .reduce(
                (total, product) =>
                    total + this.getStock(product.id),
                0
            );
    }

    getStatistics() {
        return Object.values(ProductCatalog)
            .map(product => ({
                id: product.id,
                name: product.name,
                category: product.category,
                stock: this.getStock(product.id),
                capacity: this.getCapacity(product.id),
                availableSpace:
                    this.getAvailableSpace(product.id)
            }));
    }
}
