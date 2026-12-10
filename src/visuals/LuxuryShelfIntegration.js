import CustomerSystem from '../systems/CustomerSystem.js';
import Customer from '../entities/Customer.js';
import Furniture from '../entities/Furniture.js';

import {
    ProductData
} from '../data/ProductData.js';

import {
    getRequiredLuxury,
    isLuxuryLocked
} from '../config/LuxuryRequirements.js';

import {
    toIso
} from '../utils/Isometric.js';

const TEXTURE = 'original-luxury-lock';

function removeMarker(item) {
    item.luxuryLockMarker?.destroy();
    item.luxuryLockMarker = null;
}

function updateMarker(item) {
    if (!ProductData[item.type]) {
        removeMarker(item);
        return;
    }

    const locked = isLuxuryLocked(
        item.scene,
        item
    );

    if (!locked) {
        removeMarker(item);
        return;
    }

    const scene = item.scene;

    const position = toIso(
        item.gridX + item.width / 2,
        item.gridY + item.height / 2
    );

    const sprite = item.originalShelfSprite;

    const x = sprite?.x ?? position.x;

    const y = sprite
        ? sprite.y - sprite.displayHeight - 35
        : position.y - (item.data.visualHeight ?? 75) - 35;

    if (!item.luxuryLockMarker) {
        if (scene.textures.exists(TEXTURE)) {
            item.luxuryLockMarker = scene.add.image(
                x,
                y,
                TEXTURE
            );

            item.luxuryLockMarker.setDisplaySize(
                32,
                32
            );
        } else {
            item.luxuryLockMarker = scene.add.text(
                x,
                y,
                '💎',
                {
                    fontSize: '28px'
                }
            ).setOrigin(0.5);
        }
    }

    item.luxuryLockMarker
        .setPosition(x, y)
        .setDepth(100005)
        .setVisible(true);
}

export default class LuxuryShelfIntegration {
    constructor(scene) {
        this.scene = scene;

        this.unsubscribe =
            scene.luxurySystem?.subscribe(
                () => this.refresh()
            );

        this.timer = scene.time.addEvent({
            delay: 500,
            loop: true,
            callback: () => this.refresh()
        });

        this.refresh();

        scene.events.once(
            'shutdown',
            () => this.destroy()
        );
    }

    refresh() {
        for (const item of this.scene.placement.items) {
            updateMarker(item);
        }
    }

    destroy() {
        this.timer?.remove();

        this.unsubscribe?.();

        for (const item of this.scene.placement.items) {
            removeMarker(item);
        }
    }
}

export function preloadLuxuryShelfIcon(scene) {
    if (!scene.textures.exists(TEXTURE)) {
        scene.load.image(
            TEXTURE,
            `${import.meta.env.BASE_URL}assets/icons/luxury.png`
        );
    }
}

export function installLuxuryShelfIntegration() {
    if (CustomerSystem.prototype.luxuryShelfInstalled) {
        return;
    }

    CustomerSystem.prototype.luxuryShelfInstalled = true;

    const originalGetShelves =
        CustomerSystem.prototype.getProductShelves;

    CustomerSystem.prototype.getProductShelves =
        function (...args) {
            return originalGetShelves
                .apply(this, args)
                .filter(
                    item => !isLuxuryLocked(
                        this.scene,
                        item
                    )
                );
        };

    const originalAddProduct =
        Customer.prototype.addProduct;

    Customer.prototype.addProduct =
        function (type, product, shelf) {
            if (
                shelf &&
                isLuxuryLocked(this.scene, shelf)
            ) {
                return false;
            }

            return originalAddProduct.call(
                this,
                type,
                product,
                shelf
            );
        };

    const originalDraw =
        Furniture.prototype.draw;

    Furniture.prototype.draw =
        function (...args) {
            const result =
                originalDraw.apply(this, args);

            updateMarker(this);

            return result;
        };

    const originalDestroy =
        Furniture.prototype.destroy;

    Furniture.prototype.destroy =
        function (...args) {
            removeMarker(this);

            return originalDestroy.apply(
                this,
                args
            );
        };
}
