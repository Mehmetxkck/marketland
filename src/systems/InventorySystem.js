import { ProductData } from '../data/ProductData.js';

export default class InventorySystem {
    constructor() {
        this.capacity = 500;

        this.stock = {
            shelf: 30,
            fruit: 20,
            fridge: 20,
            bakery: 20
        };

        this.reserved = 0;
        this.listeners = new Set();
    }

    getTotalStock() {
        return Object.values(this.stock)
            .reduce((total, quantity) => total + quantity, 0);
    }

    getAvailableSpace() {
        return Math.max(
            0,
            this.capacity - this.getTotalStock() - this.reserved
        );
    }

    getStock(type) {
        return this.stock[type] ?? 0;
    }

    reserve(quantity) {
        if (
            !Number.isInteger(quantity) ||
            quantity <= 0 ||
            quantity > this.getAvailableSpace()
        ) {
            return false;
        }

        this.reserved += quantity;
        this.notify();

        return true;
    }

    release(quantity) {
        this.reserved = Math.max(
            0,
            this.reserved - quantity
        );

        this.notify();
    }

    receive(type, quantity) {
        if (
            !ProductData[type] ||
            !Number.isInteger(quantity) ||
            quantity <= 0 ||
            quantity > this.reserved
        ) {
            return false;
        }

        this.reserved -= quantity;
        this.stock[type] += quantity;

        this.notify();

        return true;
    }

    removeStock(type, quantity) {
        if (
            !ProductData[type] ||
            !Number.isInteger(quantity) ||
            quantity <= 0 ||
            this.getStock(type) < quantity
        ) {
            return false;
        }

        this.stock[type] -= quantity;
        this.notify();

        return true;
    }

    restockFurniture(item) {
        if (!ProductData[item.type]) {
            return 0;
        }

        const missing = Math.max(
            0,
            item.data.capacity - item.stock
        );

        const available = this.getStock(item.type);

        const quantity = Math.min(
            missing,
            available
        );

        if (quantity <= 0) {
            return 0;
        }

        if (!this.removeStock(item.type, quantity)) {
            return 0;
        }

        item.stock += quantity;
        item.draw();

        return quantity;
    }

    subscribe(callback) {
        this.listeners.add(callback);

        return () => this.listeners.delete(callback);
    }

    notify() {
        for (const callback of this.listeners) {
            callback();
        }
    }
}