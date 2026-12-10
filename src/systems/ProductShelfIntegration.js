import Furniture from '../entities/Furniture.js';
import Customer from '../entities/Customer.js';

import {
    ProductData
} from '../data/ProductData.js';

import {
    getDefaultProduct,
    getProductById
} from '../data/ProductCatalog.js';

export function registerIndividualProducts() {
    for (const category of Object.keys(ProductData)) {
        const product = getDefaultProduct(category);

        if (!product) continue;

        Object.assign(ProductData[category], {
            productId: product.id,
            name: product.name,
            sellPrice: product.sellPrice,
            icon: product.icon,
            warehouseCapacity: product.warehouseCapacity
        });
    }
}

export function installProductShelfIntegration() {
    const prototype = Furniture.prototype;

    if (prototype.productShelfInstalled) return;

    prototype.productShelfInstalled = true;

    Object.defineProperty(prototype, 'productId', {
        configurable: true,

        get() {
            return this.data?.fixedProductId
                ?? this._assignedProductId
                ?? getDefaultProduct(this.type)?.id
                ?? this.type;
        },

        set(productId) {
            if (this.data?.fixedProductId) return;

            const product = getProductById(productId);

            if (product?.category === this.type) {
                this._assignedProductId = product.id;
            }
        }
    });

    prototype.getAssignedProduct = function () {
        const product = getProductById(this.productId);
        const base = ProductData[this.type];

        if (!product) return base ?? null;

        return {
            ...base,
            ...product,
            productId: product.id
        };
    };

    const originalAddProduct =
        Customer.prototype.addProduct;

    Customer.prototype.addProduct = function (
        type,
        product,
        shelf
    ) {
        const assignedProduct =
            shelf?.getAssignedProduct?.() ?? product;

        const previousSize = this.basket.length;

        const result = originalAddProduct.call(
            this,
            type,
            assignedProduct,
            shelf
        );

        if (
            result &&
            this.basket.length > previousSize
        ) {
            const item =
                this.basket[this.basket.length - 1];

            item.productId =
                shelf?.productId
                ?? assignedProduct.productId
                ?? type;
        }

        return result;
    };
}
