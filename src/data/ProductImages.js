export const ProductImages = Object.freeze({
    bread: 'bread.webp',
    fruit: 'fruit.webp',
    fresh_fruit: 'fruit.webp',
    vegetables: 'vegetables.webp',
    nuts: 'nuts.png'
});

export function getProductImageFile(productId) {
    return Object.hasOwn(ProductImages, productId)
        ? ProductImages[productId]
        : null;
}

export function resolveProductImage(type, productId) {
    if (productId) {
        return getProductImageFile(productId);
    }

    const legacyProducts = {
        bakery: 'bread',
        fruit: 'vegetables'
    };

    return getProductImageFile(
        legacyProducts[type] ?? type
    );
}
