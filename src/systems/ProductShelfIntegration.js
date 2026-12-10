import Furniture from '../entities/Furniture.js';
import Customer from '../entities/Customer.js';

import {
    ProductData
} from '../data/ProductData.js';

import {
    getDefaultProduct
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
    if (Furniture.prototype.productShelfInstalled) {
        return;
    }

    Furniture.prototype.productShelfInstalled = true;

    Object.defineProperty(
        Furniture.prototype,
        'productId',
        {
            configurable: true,

            get() {
                return getDefaultProduct(this.type)?.id
                    ?? this.type;
            }
        }
    );

    Furniture.prototype.getAssignedProduct =
        function () {
            return getDefaultProduct(this.type)
                ?? ProductData[this.type]
                ?? null;
        };

    const originalAddProduct =
        Customer.prototype.addProduct;

    Customer.prototype.addProduct =
        function (type, product, shelf) {
            const previousSize = this.basket.length;

            const result = originalAddProduct.call(
                this,
                type,
                product,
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
                    ?? product.productId
                    ?? type;
            }

            return result;
        };
}
