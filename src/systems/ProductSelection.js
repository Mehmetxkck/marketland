import {
    getProductById,
    getProductsByCategory
} from '../data/ProductCatalog.js';

export default class ProductSelection {
    constructor(scene) {
        this.scene = scene;
    }

    getOptions(item) {
        if (!item) return [];

        const level = this.scene.economy.level;

        return getProductsByCategory(item.type)
            .map(product => ({
                ...product,

                selected:
                    item.productId === product.id,

                unlocked:
                    level >= product.requiredLevel,

                stock:
                    this.scene.productInventory
                        .getStock(product.id)
            }));
    }

    canSelect(item, productId) {
        const fail = message => ({
            success: false,
            message
        });

        if (
            !item ||
            !this.scene.placement.items.includes(item)
        ) {
            return fail('Display not found.');
        }

        const product = getProductById(productId);

        if (!product) {
            return fail('Product not found.');
        }

        if (product.category !== item.type) {
            return fail('Incompatible display.');
        }

        if (
            this.scene.economy.level <
            product.requiredLevel
        ) {
            return fail('Product level is locked.');
        }

        if (item.productId === productId) {
            return {
                success: true,
                unchanged: true,
                message: 'Product already selected.'
            };
        }

        if (
            this.scene.customerSystem
                ?.customers.length > 0
        ) {
            return fail(
                'Wait until customers leave the market.'
            );
        }

        if (item.stock > 0) {
            const available =
                this.scene.productInventory
                    .getAvailableSpace(item.productId);

            if (available < item.stock) {
                return fail(
                    'Not enough warehouse space.'
                );
            }
        }

        return fail(
            'Multiple product storage is not enabled yet.'
        );
    }

    select(item, productId) {
        return this.canSelect(item, productId);
    }
}
