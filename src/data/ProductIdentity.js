import {
    getProductById,
    getDefaultProduct
} from './ProductCatalog.js';

export function getProductStorageKey(productId) {
    const product = getProductById(productId);

    if (!product) return null;

    const defaultProduct =
        getDefaultProduct(product.category);

    if (defaultProduct?.id === product.id) {
        return product.category;
    }

    return `product:${product.id}`;
}

export function isIndividualStorageKey(key) {
    return typeof key === 'string'
        && key.startsWith('product:');
}

export function getProductIdFromStorageKey(key) {
    if (typeof key !== 'string') {
        return null;
    }

    if (isIndividualStorageKey(key)) {
        const id = key.slice('product:'.length);

        return getProductById(id)?.id ?? null;
    }

    return getDefaultProduct(key)?.id ?? null;
}

export function belongsToCategory(
    productId,
    category
) {
    return getProductById(productId)
        ?.category === category;
}
