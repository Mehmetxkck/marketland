import Furniture from '../entities/Furniture.js';
import { ProductData } from '../data/ProductData.js';
import { toIso } from '../utils/Isometric.js';

import { drawProductDetail } from './ProductDetails.js';

const palettes = {
    shelf: [0xd85d45, 0xe8c34c, 0x6fa64d, 0x68a9cf],
    fruit: [0xd94c3d, 0xe9c13f, 0x8eb84a],
    bakery: [0xd9a35b, 0xc68b47],
    vegetables: [0x579b40, 0xe69b38],
    meat: [0xc65c58],
    fish: [0x83b5cf],
    dairy: [0xf2f2e7, 0x9dc8e4],
    fridge: [0x75b5d7, 0x8bbf62, 0xdf7654],
    snacks: [0xe3b74a, 0xd65b48, 0x6fa54a],
    chocolate: [0x805139],
    coffee: [0x946a47],
    cereal: [0xe7b64b, 0xd97945, 0x9cba58],
    frozen: [0x8ec5e3],
    flowers: [0xe883aa, 0xe9c74b, 0xa77bcd],
    toys: [0xc89a6e, 0xd88b92, 0x7faec9],
    electronics: [0x536b7d]
};

const counters = new Set([
    'fruit',
    'vegetables',
    'meat',
    'fish',
    'frozen',
    'flowers'
]);

function drawCounter(item, count, colors) {
    const g = item.graphics;
    const x = item.gridX;
    const y = item.gridY;
    const w = item.width;
    const h = item.height;
    const height = item.data.visualHeight;

    item.box(
        x, y, w, h,
        7, 0x8f7755
    );

    item.box(
        x + 0.03, y + 0.03,
        w - 0.06, h - 0.06,
        Math.max(4, height - 12),
        item.data.color, 7
    );

    const top = height - 5;

    item.box(
        x + 0.05, y + 0.05,
        w - 0.1, h - 0.1,
        2, 0xe5d9c5, top
    );

    const slots = [];

    for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 4; col++) {
            const u = (col + 0.5) / 4;
            const v = (row + 0.5) / 3;

            const point = w >= h
                ? toIso(x + w * u, y + h * v)
                : toIso(x + w * v, y + h * u);

            slots.push({
                x: point.x,
                y: point.y - top - 2,
                index: row * 4 + col
            });
        }
    }

    slots.sort((a, b) => a.y - b.y);

    for (const slot of slots) {
        if (slot.index >= count) continue;

        drawProductDetail(
            g,
            item.type,
            slot.x,
            slot.y,
            colors[slot.index % colors.length],
            slot.index
        );
    }

    // Front edge of the display counter.

    const frontLeft = toIso(x, y + h);
    const frontRight = toIso(x + w, y + h);
    const rightBack = toIso(x + w, y);

    g.lineStyle(3, 0x8e785c);

    g.lineBetween(
        frontLeft.x, frontLeft.y - top,
        frontRight.x, frontRight.y - top
    );

    g.lineBetween(
        frontRight.x, frontRight.y - top,
        rightBack.x, rightBack.y - top
    );

    if (['meat', 'fish', 'frozen'].includes(item.type)) {
        g.lineStyle(2, 0xb9e2ed, 0.8);

        g.lineBetween(
            frontLeft.x, frontLeft.y - top - 9,
            frontRight.x, frontRight.y - top - 9
        );

        g.lineBetween(
            frontLeft.x, frontLeft.y - top,
            frontLeft.x, frontLeft.y - top - 9
        );

        g.lineBetween(
            frontRight.x, frontRight.y - top,
            frontRight.x, frontRight.y - top - 9
        );
    }
}

function drawShelf(item, count, colors) {
    const g = item.graphics;

    const x = item.gridX;
    const y = item.gridY;
    const w = item.width;
    const h = item.height;

    const height = item.data.visualHeight;

    const fridge = ['fridge', 'dairy'].includes(item.type);

    const color = fridge
        ? 0xb7d5df
        : item.data.color;

    const horizontal = w >= h;

    const levels = 3;

    const spacing = (height - 12) / levels;

    item.box(x, y, w, h, 6, 0x8c7455);

    // Rear panel.

    if (horizontal) {
        item.box(
            x, y, w, 0.12,
            height - 6, color, 6
        );
    } else {
        item.box(
            x, y, 0.12, h,
            height - 6, color, 6
        );
    }

    // Draw the upper shelves first.

    for (let row = levels - 1; row >= 0; row--) {
        const elevation = 7 + row * spacing;

        item.box(
            x + 0.03,
            y + 0.03,
            w - 0.06,
            h - 0.06,
            3,
            fridge ? 0xe5edf0 : 0xd8bd91,
            elevation
        );

        for (let col = 0; col < 4; col++) {
            const index = row * 4 + col;

            if (index >= count) continue;

            const u = (col + 0.5) / 4;

            const point = horizontal
                ? toIso(x + w * u, y + h * 0.65)
                : toIso(x + w * 0.65, y + h * u);

            drawProductDetail(
                g,
                item.type,
                point.x,
                point.y - elevation - 3,
                colors[index % colors.length],
                index
            );
        }
    }

    // Shelf supports.

    if (horizontal) {
        item.box(
            x, y, 0.08, h,
            height - 6, color, 6
        );

        item.box(
            x + w - 0.08, y, 0.08, h,
            height - 6, color, 6
        );
    } else {
        item.box(
            x, y, w, 0.08,
            height - 6, color, 6
        );

        item.box(
            x, y + h - 0.08, w, 0.08,
            height - 6, color, 6
        );
    }

    // Top cover.

    item.box(
        x, y, w, h,
        4, color, height - 4
    );

    if (fridge) {
        const a = horizontal
            ? toIso(x, y + h)
            : toIso(x + w, y);

        const b = toIso(x + w, y + h);

        const points = [
            { x: a.x, y: a.y - 8 },
            { x: b.x, y: b.y - 8 },
            { x: b.x, y: b.y - height + 5 },
            { x: a.x, y: a.y - height + 5 }
        ];

        g.fillStyle(0xd9f4ff, 0.12);
        g.fillPoints(points, true);

        g.lineStyle(2, 0xc2e2ec, 0.9);
        g.strokePoints(points, true);

        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;

        g.lineStyle(2, 0xdce9ec);

        g.lineBetween(
            mx, my - 8,
            mx, my - height + 5
        );

        g.lineStyle(3, 0x718d9c);

        g.lineBetween(
            mx - 5, my - height / 2 - 6,
            mx - 5, my - height / 2 + 6
        );
    }
}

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

        if (!Object.hasOwn(ProductData, this.type)) {
            return originalDraw.apply(this, args);
        }

        if (!this.graphics || !this.stockLabel) {
            return originalDraw.apply(this, args);
        }

        try {
            const g = this.graphics;

            const center = toIso(
                this.gridX + this.width / 2,
                this.gridY + this.height / 2
            );

            const capacity = Math.max(
                1, this.data.capacity
            );

            const ratio = Math.max(
                0,
                Math.min(1, this.stock > 0 ? 1 : 0)
            );

            const count = Math.ceil(ratio * 12);

            const colors =
                palettes[this.type] ?? palettes.shelf;

            g.clear();

            g.fillStyle(0x000000, 0.14);

            g.fillEllipse(
                center.x + 3,
                center.y + 5,
                (this.width + this.height) * 29,
                (this.width + this.height) * 9
            );

            if (counters.has(this.type)) {
                drawCounter(this, count, colors);
            } else {
                drawShelf(this, count, colors);
            }

            g.setDepth(
                (
                    this.gridX +
                    this.gridY +
                    this.width +
                    this.height
                ) * 100
            );

            this.stockLabel
                .setPosition(
                    center.x,
                    center.y - this.data.visualHeight - 20
                )
                .setText(
                    `${this.stock}/${this.data.capacity}`
                )
                .setVisible(true)
                .setDepth(100001)
                .setColor(
                    ratio === 0
                        ? '#ff6666'
                        : ratio <= 0.25
                            ? '#ffd166'
                            : '#ffffff'
                );

        } catch (error) {
            console.warn(
                'Detailed shelf rendering failed:',
                error
            );

            return originalDraw.apply(this, args);
        }
    };

    prototype.destroy = function (...args) {
        this.productSprite?.destroy();
        this.productSprite = null;

        return originalDestroy.apply(this, args);
    };
}