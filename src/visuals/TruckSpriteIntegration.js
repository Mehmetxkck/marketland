import DeliveryTruck from './DeliveryTruck.js';
import { TruckTextures } from './TruckAssets.js';

export function installTruckSprites() {
    const proto = DeliveryTruck.prototype;

    if (proto.truckSpritesInstalled) return;

    proto.truckSpritesInstalled = true;

    const originalDraw = proto.draw;
    const originalDestroy = proto.destroy;

    proto.setDirection = function (direction) {
        if (!Object.hasOwn(TruckTextures, direction)) {
            return false;
        }

        this.direction = direction;
        this.draw();

        return true;
    };

    proto.draw = function (...args) {
        const direction =
            this.direction || 'frontLeft';

        const key = TruckTextures[direction];

        if (!this.scene.textures.exists(key)) {
            this.truckSprite?.setVisible(false);
            this.logo?.setVisible(true);

            return originalDraw.apply(this, args);
        }

        this.graphics.clear();
        this.logo.setVisible(false);

        if (!this.truckSprite) {
            this.truckSprite =
                this.scene.add.image(0, 0, key);

            this.truckSprite.setOrigin(0.5, 1);
            this.truckSprite.setDepth(-0.5);
        }

        const sprite = this.truckSprite;

        sprite.setTexture(key);

        const width = 150;
        const scale = width / sprite.width;

        sprite.setScale(scale);

        sprite.setPosition(
            this.position.x,
            this.position.y + 22
        );

        sprite.setVisible(true);

        if (this.hovered) {
            sprite.setTint(0xffefbd);
        } else {
            sprite.clearTint();
        }

        this.status.setPosition(
            this.position.x,
            this.position.y - sprite.displayHeight + 8
        );

        this.hitArea.setPosition(
            this.position.x,
            this.position.y + 22 -
                sprite.displayHeight / 2
        );
    };

    proto.destroy = function (...args) {
        this.truckSprite?.destroy();
        this.truckSprite = null;

        return originalDestroy.apply(this, args);
    };
}
