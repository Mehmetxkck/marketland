import { ProductData } from '../data/ProductData.js';

import {
    ProductCatalog,
    getProductById,
    getDefaultProduct
} from '../data/ProductCatalog.js';

import {
    getProductStorageKey,
    getProductIdFromStorageKey
} from '../data/ProductIdentity.js';

export default class InventorySystem {
    constructor() {
        this.capacity = 500;
        this.stock = {};

        for (const type of this.getStorageKeys()) {
            this.stock[type] = 0;
        }

        Object.assign(this.stock, {
            shelf: 30,
            fruit: 20,
            fridge: 20,
            bakery: 20
        });

        this.reserved = 0;
        this.reservedByType = Object.create(null);
        this.listeners = new Set();
    }

    getStorageKeys() {
        return [...new Set([
            ...Object.keys(ProductData),

            ...Object.values(ProductCatalog)
                .map(product =>
                    getProductStorageKey(product.id))
                .filter(Boolean)
        ])];
    }

    getIndependentProduct(type) {
        const id = getProductIdFromStorageKey(type);

        return id
            ? getProductById(id)
            : null;
    }

    isValidQuantity(quantity) {
        return Number.isSafeInteger(quantity)
            && quantity > 0;
    }

    isValidProduct(type) {
        return Object.hasOwn(ProductData, type)
            || Boolean(this.getIndependentProduct(type));
    }

    hasIndependentCapacity(type) {
        return Boolean(
            this.getIndependentProduct(type)
        );
    }

    getCapacity(type = null) {
        return this.getIndependentProduct(type)
            ?.warehouseCapacity ?? this.capacity;
    }

    getTotalCapacity() {
        return this.capacity +
            Object.values(ProductCatalog)
                .reduce((total, product) =>
                    total + product.warehouseCapacity, 0);
    }

    getTotalStock() {
        return Object.values(this.stock)
            .reduce((total, quantity) =>
                total + quantity, 0);
    }

    getSharedStock() {
        return Object.entries(this.stock)
            .filter(([type]) =>
                !this.hasIndependentCapacity(type))
            .reduce((total, [, quantity]) =>
                total + quantity, 0);
    }

    getSharedReserved() {
        const independent = Object.entries(
            this.reservedByType
        )
            .filter(([type]) =>
                this.hasIndependentCapacity(type))
            .reduce((total, [, quantity]) =>
                total + quantity, 0);

        return Math.max(
            0,
            this.reserved - independent
        );
    }

    getAvailableSpace(type = null) {
        if (this.hasIndependentCapacity(type)) {
            return Math.max(
                0,
                this.getCapacity(type) -
                this.getStock(type) -
                this.getReservedStock(type)
            );
        }

        return Math.max(
            0,
            this.capacity -
            this.getSharedStock() -
            this.getSharedReserved()
        );
    }

    getStock(type) {
        if (!this.isValidProduct(type)) {
            return 0;
        }

        return this.stock[type] ?? 0;
    }

    getReservedStock(type = null) {
        if (type === null) {
            return this.reserved;
        }

        return this.reservedByType[type] ?? 0;
    }

    getUsagePercentage(type = null) {
        if (this.hasIndependentCapacity(type)) {
            return Math.min(
                100,
                (
                    this.getStock(type) +
                    this.getReservedStock(type)
                ) / this.getCapacity(type) * 100
            );
        }

        return Math.min(
            100,
            (
                this.getSharedStock() +
                this.getSharedReserved()
            ) / this.capacity * 100
        );
    }

    reserve(quantity, type = null) {
        if (
            !this.isValidQuantity(quantity) ||
            (type !== null &&
                !this.isValidProduct(type)) ||
            quantity > this.getAvailableSpace(type)
        ) {
            return false;
        }

        const key = type ?? '__shared__';

        this.reserved += quantity;

        this.reservedByType[key] =
            (this.reservedByType[key] ?? 0)
            + quantity;

        this.notify();

        return true;
    }

    consumeReservation(type, quantity) {
        const key = type ?? '__shared__';

        const reserved =
            this.reservedByType[key] ?? 0;

        if (
            !this.isValidQuantity(quantity) ||
            quantity > reserved ||
            quantity > this.reserved
        ) {
            return false;
        }

        this.reservedByType[key] -= quantity;
        this.reserved -= quantity;

        return true;
    }

    release(quantity, type = null) {
        if (!this.consumeReservation(type, quantity)) {
            return false;
        }

        this.notify();

        return true;
    }

    receive(type, quantity) {
        if (
            !this.isValidProduct(type) ||
            !this.isValidQuantity(quantity)
        ) {
            return false;
        }

        if (!this.consumeReservation(type, quantity)) {
            return false;
        }

        this.stock[type] =
            this.getStock(type) + quantity;

        this.notify();

        return true;
    }

    addStock(type, quantity) {
        if (
            !this.isValidProduct(type) ||
            !this.isValidQuantity(quantity) ||
            quantity > this.getAvailableSpace(type)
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
            quantity > this.getStock(type)
        ) {
            return false;
        }

        this.stock[type] -= quantity;

        this.notify();

        return true;
    }

    restoreReservations(orders = []) {
        this.reserved = 0;
        this.reservedByType = Object.create(null);

        for (const order of orders) {
            if (
                !['delivering', 'ready', 'damaged']
                    .includes(order.status) ||
                !this.isValidProduct(order.type) ||
                !this.isValidQuantity(order.quantity)
            ) {
                continue;
            }

            this.reserved += order.quantity;

            this.reservedByType[order.type] =
                (this.reservedByType[order.type] ?? 0)
                + order.quantity;
        }

        this.notify();
    }

    getFurnitureStorageKey(item) {
        if (!item) return null;

        const product =
            getProductById(item.productId);

        if (
            product &&
            product.category === item.type
        ) {
            return getProductStorageKey(product.id);
        }

        return item.type;
    }

    restockFurniture(item) {
        const key =
            this.getFurnitureStorageKey(item);

        if (
            !item ||
            !item.data ||
            !this.isValidProduct(key)
        ) {
            return 0;
        }

        const missing = Math.max(
            0,
            item.data.capacity - item.stock
        );

        const quantity = Math.min(
            missing,
            this.getStock(key)
        );

        if (quantity <= 0) return 0;

        if (!this.removeStock(key, quantity)) {
            return 0;
        }

        item.stock += quantity;
        item.draw();

        return quantity;
    }

    getStatistics() {
        return {
            capacity: this.getTotalCapacity(),
            totalStock: this.getTotalStock(),
            reserved: this.reserved,

            availableSpace:
                this.getAvailableSpace() +
                Object.values(ProductCatalog)
                    .reduce((total, product) =>
                        total + this.getAvailableSpace(
                            getProductStorageKey(product.id)
                        ), 0),

            usagePercentage: Math.min(
                100,
                (
                    this.getTotalStock() +
                    this.reserved
                ) / this.getTotalCapacity() * 100
            ),

            products: { ...this.stock },

            reservedByType: {
                ...this.reservedByType
            }
        };
    }

    subscribe(callback) {
        if (typeof callback !== 'function') {
            return () => {};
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
