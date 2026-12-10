import DeliveryTruck from './DeliveryTruck.js';
import { TruckTextures } from './TruckAssets.js';

export function installTruckSprites() {
    const proto = DeliveryTruck.prototype;

    if (proto.truckSpritesInstalled) return;

    proto.truckSpritesInstalled = true;

    const originalDraw = proto.draw;
    const originalDestroy = proto.destroy;

    proto.setDirection = function (direction) {
        if (!Object.hasOwn(
            TruckTextures,
            direction
        )) {
            return false;
        }

        this.direction = direction;
        this.draw();

        return true;
    };

    proto.draw = function (...args) {
        const key = TruckTextures[
            this.direction || 'frontRight'
        ];

        if (!this.scene.textures.exists(key)) {
            this.truckSprite?.setVisible(false);

            return originalDraw.apply(this, args);
        }

        this.graphics.clear();
        this.logo.setVisible(false);

        if (!this.truckSprite) {
            this.truckSprite =
                this.scene.add.image(0, 0, key);

            this.truckSprite.setOrigin(0.5, 0.9);
            this.truckSprite.setDepth(-0.5);
        }

        const sprite = this.truckSprite;

        sprite.setTexture(key);

        const cityScale =
            this.scene.visualUpgrade
                ?.cityBackground?.scale || 1.6;

        const width = 88 * cityScale;

        sprite.setScale(width / sprite.width);

        sprite.setPosition(
            this.position.x,
            this.position.y
        );

        const visible =
            this.truckMovement?.state !== 'waiting';

        sprite.setVisible(visible);

        if (this.hovered) {
            sprite.setTint(0xffefbd);
        } else {
            sprite.clearTint();
        }

        this.status.setPosition(
            sprite.x,
            sprite.y -
                sprite.displayHeight * 0.9 - 12
        );

        this.hitArea.setPosition(
            sprite.x,
            sprite.y -
                sprite.displayHeight * 0.4
        );

        this.hitArea.setSize(
            sprite.displayWidth,
            sprite.displayHeight
        );

        if (this.hitArea.input?.hitArea) {
            const area = this.hitArea.input.hitArea;

            area.setSize?.(
                sprite.displayWidth,
                sprite.displayHeight
            );
        }
    };

    proto.destroy = function (...args) {
        this.truckSprite?.destroy();
        this.truckSprite = null;

        return originalDestroy.apply(this, args);
    };
}
