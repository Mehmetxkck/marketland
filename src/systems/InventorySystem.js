import { ProductData } from '../data/ProductData.js';

export default class InventorySystem {
    constructor() {
        this.capacity = 500;

        this.stock = {};

        for (const type of Object.keys(ProductData)) {
            this.stock[type] = 0;
        }

        Object.assign(this.stock, {
            shelf: 30,
            fruit: 20,
            fridge: 20,
            bakery: 20
        });

        this.reserved = 0;

        this.listeners = new Set();
    }

    isValidQuantity(quantity) {
        return (
            Number.isSafeInteger(quantity) &&
            quantity > 0
        );
    }

    isValidProduct(type) {
        return Object.hasOwn(
            ProductData,
            type
        );
    }

    getTotalStock() {
        return Object.values(this.stock)
            .reduce(
                (total, quantity) =>
                    total + quantity,
                0
            );
    }

    getAvailableSpace() {
        return Math.max(
            0,
            this.capacity -
            this.getTotalStock() -
            this.reserved
        );
    }

    getStock(type) {
        if (!this.isValidProduct(type)) {
            return 0;
        }

        return this.stock[type] ?? 0;
    }

    getReservedStock() {
        return this.reserved;
    }

    getUsagePercentage() {
        return Math.min(
            100,
            (
                this.getTotalStock() +
                this.reserved
            ) / this.capacity * 100
        );
    }

    reserve(quantity) {
        if (
            !this.isValidQuantity(quantity) ||
            quantity > this.getAvailableSpace()
        ) {
            return false;
        }

        this.reserved += quantity;

        this.notify();

        return true;
    }

    release(quantity) {
        if (!this.isValidQuantity(quantity)) {
            return false;
        }

        this.reserved = Math.max(
            0,
            this.reserved - quantity
        );

        this.notify();

        return true;
    }

    receive(type, quantity) {
        if (
            !this.isValidProduct(type) ||
            !this.isValidQuantity(quantity) ||
            quantity > this.reserved
        ) {
            return false;
        }

        this.reserved -= quantity;

        this.stock[type] =
            this.getStock(type) + quantity;

        this.notify();

        return true;
    }

    addStock(type, quantity) {
        if (
            !this.isValidProduct(type) ||
            !this.isValidQuantity(quantity) ||
            quantity > this.getAvailableSpace()
        ) {
            return false;
        }

        this.stock[type] =
            this.getStock(type) + quantity;

        this.notify();

        return true;
    }

    removeStock(type, quantity) {
        if (
            !this.isValidProduct(type) ||
            !this.isValidQuantity(quantity) ||
            this.getStock(type) < quantity
        ) {
            return false;
        }

        this.stock[type] -= quantity;

        this.notify();

        return true;
    }

    restockFurniture(item) {
        if (
            !item ||
            !item.data ||
            !this.isValidProduct(item.type)
        ) {
            return 0;
        }

        const missing = Math.max(
            0,
            item.data.capacity - item.stock
        );

        const available =
            this.getStock(item.type);

        const quantity = Math.min(
            missing,
            available
        );

        if (quantity <= 0) {
            return 0;
        }

        if (
            !this.removeStock(
                item.type,
                quantity
            )
        ) {
            return 0;
        }

        item.stock += quantity;

        item.draw();

        return quantity;
    }

    getStatistics() {
        return {
            capacity: this.capacity,

            totalStock:
                this.getTotalStock(),

            reserved:
                this.reserved,

            availableSpace:
                this.getAvailableSpace(),

            usagePercentage:
                this.getUsagePercentage(),

            products: {
                ...this.stock
            }
        };
    }

    subscribe(callback) {
        if (typeof callback !== 'function') {
            return () => { };
        }

        this.listeners.add(callback);

        return () => {
            this.listeners.delete(callback);
        };
    }

    notify() {
        for (const callback of this.listeners) {
            try {
                callback();
            } catch (error) {
                console.error(
                    'Inventory listener failed:',
                    error
                );
            }
        }
    }
}