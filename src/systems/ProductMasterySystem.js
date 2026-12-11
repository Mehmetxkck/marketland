import {
    getProductIdFromStorageKey
} from '../data/ProductIdentity.js';

import {
    getProductById,
    getDefaultProduct
} from '../data/ProductCatalog.js';

import CustomerSystem from './CustomerSystem.js';

const LEGACY_SAVE_KEY =
    'marketland-product-mastery-v1';

export const MasteryThresholds = Object.freeze({
    silver: 100,
    gold: 500
});

export function normalizeProductId(type) {
    if (typeof type !== 'string' || !type) {
        return null;
    }

    return getProductById(type)?.id
        ?? getProductIdFromStorageKey(type)
        ?? getDefaultProduct(type)?.id
        ?? type;
}

export class ProductMasterySystem {
    constructor() {
        this.sales = Object.create(null);
        this.listeners = new Set();

        this.load();
    }

    getThresholds(type) {
        const id = normalizeProductId(type);

        const custom =
            getProductById(id)?.mastery;

        const silver =
            Number.isSafeInteger(custom?.silver) &&
                custom.silver > 0
                ? custom.silver
                : MasteryThresholds.silver;

        const gold =
            Number.isSafeInteger(custom?.gold) &&
                custom.gold > silver
                ? custom.gold
                : Math.max(
                    MasteryThresholds.gold,
                    silver + 1
                );

        return { silver, gold };
    }

    getSold(type) {
        const id = normalizeProductId(type);

        return this.sales[id] ?? 0;
    }

    getStars(type) {
        const sold = this.getSold(type);
        const thresholds = this.getThresholds(type);

        if (sold >= thresholds.gold) return 3;
        if (sold >= thresholds.silver) return 2;

        return 1;
    }

    getRank(type) {
        const stars = this.getStars(type);

        if (stars === 3) return 'gold';
        if (stars === 2) return 'silver';

        return 'beginner';
    }

    getProgress(type) {
        const id = normalizeProductId(type);
        const sold = this.getSold(id);
        const stars = this.getStars(id);

        const { silver, gold } =
            this.getThresholds(id);

        const start = stars === 1 ? 0 : silver;

        const target = stars === 1
            ? silver
            : gold;

        const percentage = stars === 3
            ? 100
            : Math.max(
                0,
                Math.min(
                    100,
                    (sold - start) /
                    (target - start) * 100
                )
            );

        return {
            productId: id,
            sold,
            stars,
            rank: this.getRank(id),
            start,
            target,
            remaining: Math.max(0, target - sold),
            percentage,
            completed: stars === 3
        };
    }

    subscribe(listener) {
        if (typeof listener !== 'function') {
            return () => { };
        }

        this.listeners.add(listener);

        return () => {
            this.listeners.delete(listener);
        };
    }

    emit(event) {
        for (const listener of this.listeners) {
            try {
                listener(event);
            } catch (error) {
                console.warn(
                    'Mastery listener failed:',
                    error
                );
            }
        }
    }

    recordSale(type, quantity = 1) {
        const id = normalizeProductId(type);

        if (
            !id ||
            !Number.isSafeInteger(quantity) ||
            quantity <= 0
        ) {
            return false;
        }

        const previousStars = this.getStars(id);
        const previousSold = this.getSold(id);

        const total = previousSold + quantity;

        if (!Number.isSafeInteger(total)) {
            return false;
        }

        this.sales[id] = total;

        const progress = this.getProgress(id);

        this.emit({
            type: 'sale',
            productId: id,
            quantity,
            progress
        });

        if (progress.stars > previousStars) {
            this.emit({
                type: 'mastery-unlocked',
                productId: id,
                previousStars,
                stars: progress.stars,
                rank: progress.rank,
                progress
            });
        }

        return true;
    }

    getTotalSold() {
        return Object.values(this.sales).reduce(
            (total, quantity) => total + quantity,
            0
        );
    }

    getStatistics() {
        const products = Object.keys(this.sales)
            .map(id => this.getProgress(id));

        return {
            totalSold: this.getTotalSold(),
            productsTracked: products.length,

            silverProducts: products.filter(
                product => product.stars === 2
            ).length,

            goldProducts: products.filter(
                product => product.stars === 3
            ).length,

            products
        };
    }

    serialize() {
        return { ...this.sales };
    }

    restore(data) {
        if (
            !data ||
            typeof data !== 'object' ||
            Array.isArray(data)
        ) {
            return false;
        }

        const migrated = Object.create(null);

        for (const [type, quantity] of
            Object.entries(data)) {

            if (
                !type ||
                !Number.isSafeInteger(quantity) ||
                quantity < 0
            ) {
                continue;
            }

            const id = normalizeProductId(type);

            if (!id) continue;

            const total =
                (migrated[id] ?? 0) + quantity;

            if (Number.isSafeInteger(total)) {
                migrated[id] = total;
            }
        }

        this.sales = migrated;

        return true;
    }

    load() {
        try {
            const raw = localStorage.getItem(
                LEGACY_SAVE_KEY
            );

            if (!raw) return false;

            return this.restore(JSON.parse(raw));
        } catch {
            return false;
        }
    }

    clearLegacySave() {
        try {
            localStorage.removeItem(
                LEGACY_SAVE_KEY
            );
        } catch {
            // Continue without legacy cleanup.
        }
    }

    reset() {
        this.sales = Object.create(null);
        this.clearLegacySave();
    }
}

export const productMastery =
    new ProductMasterySystem();

export function installProductMastery() {
    const prototype = CustomerSystem.prototype;

    if (prototype.productMasteryInstalled) {
        return;
    }

    prototype.productMasteryInstalled = true;

    const originalPayment =
        prototype.processPayment;

    prototype.processPayment = function (
        customer,
        ...args
    ) {
        const basket = [...customer.basket];

        const previousSales =
            this.totalProductsSold;

        const result = originalPayment.call(
            this,
            customer,
            ...args
        );

        const sold =
            this.totalProductsSold - previousSales;

        if (sold > 0) {
            for (const item of basket.slice(0, sold)) {
                const type =
                    item.productId ??
                    item.product?.productId ??
                    item.type ??
                    item.shelf?.type;

                if (type) {
                    productMastery.recordSale(type);
                }
            }

            this.scene.productUI?.refresh();
        }

        return result;
    };
}

installProductMastery();

if (import.meta.env.DEV) {
    window.marketProductMastery = productMastery;
    window.MarketMasteryClass = ProductMasterySystem;
}
