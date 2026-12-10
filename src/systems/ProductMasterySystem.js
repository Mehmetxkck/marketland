import { getProductIdFromStorageKey }
    from '../data/ProductIdentity.js';

import CustomerSystem from './CustomerSystem.js';

import {
    getDefaultProduct
} from '../data/ProductCatalog.js';

const LEGACY_SAVE_KEY =
    'marketland-product-mastery-v1';

export const MasteryThresholds = {
    silver: 100,
    gold: 500
};

export function normalizeProductId(type) {
    return getProductIdFromStorageKey(type)
        ?? getDefaultProduct(type)?.id
        ?? type;
}

export class ProductMasterySystem {
    constructor() {
        this.sales = Object.create(null);
        this.load();
    }

    getSold(type) {
        const id = normalizeProductId(type);

        return this.sales[id] ?? 0;
    }

    getStars(type) {
        const sold = this.getSold(type);

        if (sold >= MasteryThresholds.gold) {
            return 3;
        }

        if (sold >= MasteryThresholds.silver) {
            return 2;
        }

        return 1;
    }

    getProgress(type) {
        const sold = this.getSold(type);
        const stars = this.getStars(type);

        const target = stars === 1
            ? MasteryThresholds.silver
            : MasteryThresholds.gold;

        return {
            sold,
            stars,
            target,
            percentage: Math.min(
                100,
                sold / target * 100
            ),
            completed: stars === 3
        };
    }

    recordSale(type, quantity = 1) {
        if (
            typeof type !== 'string' ||
            !type ||
            !Number.isSafeInteger(quantity) ||
            quantity <= 0
        ) {
            return false;
        }

        const id = normalizeProductId(type);

        const total = this.getSold(id) + quantity;

        if (!Number.isSafeInteger(total)) {
            return false;
        }

        this.sales[id] = total;

        return true;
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

        } catch (error) {
            console.warn(
                'Legacy mastery load failed:',
                error
            );

            return false;
        }
    }

    clearLegacySave() {
        try {
            localStorage.removeItem(
                LEGACY_SAVE_KEY
            );
        } catch (error) {
            console.warn(
                'Legacy mastery cleanup failed:',
                error
            );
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
}
