import {
    getProductById
} from '../data/ProductCatalog.js';

import {
    getProductStorageKey
} from '../data/ProductIdentity.js';

import {
    getSupplierOffer
} from '../data/ProductData.js';

export default class ProductDelivery {
    constructor(scene) {
        this.scene = scene;
    }

    getOffers(productId) {
        const product = getProductById(productId);

        if (!product) return [];

        const key = getProductStorageKey(productId);

        return product.suppliers
            .map(supplier =>
                getSupplierOffer(key, supplier.id))
            .filter(Boolean);
    }

    canPlaceOrder(productId, supplierId) {
        const product = getProductById(productId);

        if (!product) {
            return {
                success: false,
                message: 'Invalid product.'
            };
        }

        if (
            this.scene.economy.level <
            product.requiredLevel
        ) {
            return {
                success: false,
                message: 'Product is locked.'
            };
        }

        const key = getProductStorageKey(productId);

        return this.scene.delivery.canPlaceOrder(
            key,
            supplierId
        );
    }

    placeOrder(productId, supplierId, stand = null) {
        const validation = this.canPlaceOrder(
            productId,
            supplierId
        );

        if (!validation.success) {
            return validation;
        }

        const key = getProductStorageKey(productId);

        return this.scene.delivery.placeOrder(
            key,
            supplierId,
            stand
        );
    }

    getOrders(productId) {
        const key = getProductStorageKey(productId);

        if (!key) return [];

        return this.scene.delivery.orders.filter(
            order => order.type === key
        );
    }

    collectOrder(orderId) {
        return this.scene.delivery.collectOrder(
            orderId
        );
    }
}
