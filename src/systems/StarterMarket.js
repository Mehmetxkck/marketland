// ML10.9

export const StarterFurniture = [
    {
        type: 'books',
        gridX: 0,
        gridY: 3,
        rotation: 1,
        productId: 'newspaper',
        stock: 0
    },
    {
        type: 'product:fresh_fruit',
        gridX: 1,
        gridY: 1,
        rotation: 0,
        productId: 'fresh_fruit',
        stock: 0
    },
    {
        type: 'decor103_70',
        gridX: 0,
        gridY: 0,
        rotation: 0,
        stock: 0
    },
    {
        type: 'checkout',
        gridX: 4,
        gridY: 4,
        rotation: 0,
        stock: 0
    }
];

export function initializeStarterMarket(saveSystem) {
    const scene = saveSystem.scene;

    if (scene.placement.items.length > 0) {
        return false;
    }

    saveSystem.restoreFurniture(
        StarterFurniture.map(item => ({
            ...item,
            entity: 'furniture'
        }))
    );

    for (const key of Object.keys(scene.inventory.stock)) {
        scene.inventory.stock[key] = 0;
    }

    scene.checkoutSystem.marketOpen = false;

    scene.checkoutSystem.ui.refresh();
    scene.inventory.notify();

    return true;
}
