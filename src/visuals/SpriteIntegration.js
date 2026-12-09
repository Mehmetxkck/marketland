import Furniture from '../entities/Furniture.js';

export function installSpriteIntegration() {
    const prototype = Furniture.prototype;

    if (prototype.spriteIntegrationInstalled) {
        return;
    }

    prototype.spriteIntegrationInstalled = true;

    const originalDraw = prototype.draw;
    const originalDestroy = prototype.destroy;

    prototype.draw = function (...args) {
        if (this.productSprite) {
            this.productSprite.destroy();
            this.productSprite = null;
        }

        return originalDraw.apply(this, args);
    };

    prototype.destroy = function (...args) {
        if (this.productSprite) {
            this.productSprite.destroy();
            this.productSprite = null;
        }

        return originalDestroy.apply(this, args);
    };
}