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
                selected: item.productId === product.id,
                unlocked: level >= product.requiredLevel,
                stock: this.scene.productInventory
                    .getStock(product.id)
            }));
    }

    canSelect(item, productId) {
        if (item?.data?.fixedProductId) {
            return {
                success: false,
                message: 'This display has a fixed product.'
            };
        }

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

        const available =
            this.scene.productInventory
                .getAvailableSpace(item.productId);

        if (available < item.stock) {
            return fail('Not enough warehouse space.');
        }

        return {
            success: true,
            unchanged: false
        };
    }

    select(item, productId) {
        const validation =
            this.canSelect(item, productId);

        if (
            !validation.success ||
            validation.unchanged
        ) {
            return validation;
        }

        const previousProduct = item.productId;
        const previousStock = item.stock;

        if (previousStock > 0) {
            const returned =
                this.scene.productInventory.addStock(
                    previousProduct,
                    previousStock
                );

            if (!returned) {
                return {
                    success: false,
                    message: 'Stock transfer failed.'
                };
            }
        }

        item.stock = 0;
        item.productId = productId;

        item.draw?.();

        this.scene.inventory?.notify();
        this.scene.productUI?.refresh();

        return {
            success: true,
            previousProduct,
            productId,
            returnedStock: previousStock,
            message: 'Product changed successfully.'
        };
    }
}
