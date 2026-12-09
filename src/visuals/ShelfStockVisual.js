import Furniture from '../entities/Furniture.js';

import {
    FurnitureData
} from '../data/FurnitureData.js';

function getStockColor(ratio) {
    if (ratio <= 0) return 0xe64c3c;
    if (ratio <= 0.25) return 0xffb52e;
    if (ratio <= 0.5) return 0xe4cb42;

    return 0x79c844;
}

function drawStockMeter(item) {
    const data = FurnitureData[item.type];

    const sprite = item.originalShelfSprite;

    if (
        !data?.originalSprite ||
        !sprite ||
        !sprite.visible
    ) {
        item.stockMeterGraphics?.clear();
        return;
    }

    if (!item.stockMeterGraphics) {
        item.stockMeterGraphics =
            item.scene.add.graphics();
    }

    const g = item.stockMeterGraphics;

    g.clear();

    const capacity = Math.max(1, data.capacity);

    const ratio = Math.max(
        0,
        Math.min(1, item.stock / capacity)
    );

    const width = 40;
    const height = 5;

    const x = sprite.x - width / 2;

    const y =
        sprite.y -
        sprite.displayHeight -
        23;

    // Dark outer border.
    g.fillStyle(0x3f3528, 0.95);

    g.fillRoundedRect(
        x - 1,
        y - 1,
        width + 2,
        height + 2,
        3
    );

    // Empty track.
    g.fillStyle(0xd9d0bc, 1);

    g.fillRoundedRect(
        x,
        y,
        width,
        height,
        2
    );

    // Current stock.
    if (ratio > 0) {
        g.fillStyle(
            getStockColor(ratio),
            1
        );

        g.fillRoundedRect(
            x,
            y,
            width * ratio,
            height,
            Math.min(2, width * ratio / 2)
        );
    }

    // Empty shelf warning.
    if (ratio === 0) {
        g.fillStyle(0xe64c3c, 1);

        g.fillCircle(
            sprite.x + 27,
            y + 2,
            6
        );

        g.fillStyle(0xffffff, 1);

        g.fillRect(
            sprite.x + 26,
            y - 1,
            2,
            4
        );

        g.fillCircle(
            sprite.x + 27,
            y + 5,
            1
        );
    }

    g.setDepth(100002);
}

export function installShelfStockVisual() {
    if (Furniture.prototype.stockVisualInstalled) {
        return;
    }

    Furniture.prototype.stockVisualInstalled = true;

    const originalDraw =
        Furniture.prototype.draw;

    const originalDestroy =
        Furniture.prototype.destroy;

    Furniture.prototype.draw = function (...args) {
        const result =
            originalDraw.apply(this, args);

        try {
            drawStockMeter(this);
        } catch (error) {
            if (!this.stockVisualWarning) {
                this.stockVisualWarning = true;

                console.warn(
                    'Shelf stock visual error:',
                    error
                );
            }
        }

        return result;
    };

    Furniture.prototype.destroy = function (...args) {
        if (this.stockMeterGraphics) {
            this.stockMeterGraphics.destroy();

            this.stockMeterGraphics = null;
        }

        return originalDestroy.apply(this, args);
    };
}