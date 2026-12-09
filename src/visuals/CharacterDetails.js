import Customer from '../entities/Customer.js';
import Cashier from '../entities/Cashier.js';

import { OutfitData } from '../data/OutfitData.js';
import { toIso } from '../utils/Isometric.js';

import {
    drawOriginalCustomer
} from './OriginalCustomerRenderer.js';

const OUTLINE = 0x30201e;

function ellipse(
    g, x, y, w, h, color,
    outline = false
) {
    g.fillStyle(color);
    g.fillEllipse(x, y, w, h);

    if (outline) {
        g.lineStyle(1, OUTLINE);
        g.strokeEllipse(x, y, w, h);
    }
}

function rect(
    g, x, y, w, h,
    color, radius = 3,
    outline = false
) {
    g.fillStyle(color);

    g.fillRoundedRect(
        x, y, w, h, radius
    );

    if (outline) {
        g.lineStyle(1, OUTLINE);

        g.strokeRoundedRect(
            x, y, w, h, radius
        );
    }
}

function line(
    g, x1, y1, x2, y2,
    color, width = 1
) {
    g.lineStyle(width, color);

    g.lineBetween(
        x1, y1, x2, y2
    );
}

function drawEye(g, x, y) {
    ellipse(
        g, x, y,
        8, 6, 0xffffff, true
    );

    ellipse(
        g, x, y,
        4.5, 5.5, 0x527747
    );

    ellipse(
        g, x, y,
        2.5, 4, 0x241c20
    );

    ellipse(
        g, x - 1, y - 1,
        1.8, 1.8, 0xffffff
    );
}

function getCashierPosition(cashier) {
    const item = cashier.checkout;

    if (item.width >= item.height) {
        return toIso(
            item.gridX + item.width / 2,
            item.gridY - 0.25
        );
    }

    return toIso(
        item.gridX - 0.25,
        item.gridY + item.height / 2
    );
}

function drawOriginalCashier(cashier) {
    if (!cashier.active || !cashier.graphics) {
        return;
    }

    const g = cashier.graphics;

    const position =
        getCashierPosition(cashier);

    const outfit =
        OutfitData[cashier.outfit] ??
        OutfitData.classic;

    const shirt =
        (outfit.shirtColor ?? 0xffffff)
        & 0xffffff;

    const apron =
        (outfit.apronColor ?? 0x428ac2)
        & 0xffffff;

    const hair =
        (outfit.hairColor ?? 0x583627)
        & 0xffffff;

    const skin = 0xffd9ba;

    const x = position.x;
    const y = position.y;

    const headY = y - 46;

    const swing = cashier.busy
        ? Math.sin(
            cashier.scene.time.now / 100
        ) * 3
        : 0;

    g.clear();

    // Ground shadow.
    g.fillStyle(0x000000, 0.12);

    g.fillEllipse(
        x, y, 21, 7
    );

    // Legs.
    rect(
        g, x - 6, y - 12,
        5, 11, 0x3a3b45, 2, true
    );

    rect(
        g, x + 1, y - 12,
        5, 11, 0x3a3b45, 2, true
    );

    // Shoes.
    ellipse(
        g, x - 4, y - 1,
        8, 4, 0x29252a, true
    );

    ellipse(
        g, x + 4, y - 1,
        8, 4, 0x29252a, true
    );

    // Shirt.
    rect(
        g, x - 8, y - 30,
        16, 19, shirt, 4, true
    );

    // Apron.
    rect(
        g, x - 6, y - 25,
        12, 15, apron, 2, true
    );

    line(
        g,
        x - 5, y - 29,
        x - 4, y - 24,
        apron, 2
    );

    line(
        g,
        x + 5, y - 29,
        x + 4, y - 24,
        apron, 2
    );

    // Arms.
    rect(
        g, x - 12, y - 28,
        5, 15, shirt, 2, true
    );

    rect(
        g, x + 7, y - 28 + swing,
        5, 15, shirt, 2, true
    );

    ellipse(
        g, x - 9.5, y - 13,
        6, 6, skin, true
    );

    ellipse(
        g, x + 9.5, y - 13 + swing,
        6, 6, skin, true
    );

    // Neck.
    rect(
        g, x - 3, y - 35,
        6, 7, skin, 2
    );

    // Hair silhouette.
    ellipse(
        g, x, headY,
        33, 32, hair, true
    );

    // Ears.
    ellipse(
        g, x - 14, headY + 3,
        5, 7, skin, true
    );

    ellipse(
        g, x + 14, headY + 3,
        5, 7, skin, true
    );

    // Face.
    ellipse(
        g, x, headY + 2,
        29, 29, skin, true
    );

    // Hair.
    ellipse(
        g, x - 5, headY - 11,
        21, 14, hair, true
    );

    ellipse(
        g, x + 8, headY - 10,
        15, 13, hair, true
    );

    rect(
        g, x - 15, headY - 9,
        5, 14, hair, 2
    );

    rect(
        g, x + 10, headY - 9,
        5, 14, hair, 2
    );

    // Eyes.
    drawEye(g, x - 6, headY + 2);
    drawEye(g, x + 6, headY + 2);

    // Eyebrows.
    line(
        g,
        x - 9, headY - 4,
        x - 4, headY - 5,
        hair
    );

    line(
        g,
        x + 4, headY - 5,
        x + 9, headY - 4,
        hair
    );

    // Cheeks.
    ellipse(
        g, x - 9, headY + 8,
        5, 3, 0xefac9f
    );

    ellipse(
        g, x + 9, headY + 8,
        5, 3, 0xefac9f
    );

    // Smile.
    g.lineStyle(1.2, 0x9e5650);

    g.beginPath();
    g.moveTo(x - 3, headY + 10);
    g.lineTo(x, headY + 11.5);
    g.lineTo(x + 3, headY + 10);
    g.strokePath();

    // Name badge.
    rect(
        g, x + 2, y - 28,
        5, 3, 0xfff3ce, 1, true
    );

    // Payment animation.
    if (cashier.busy) {
        rect(
            g,
            x + 10,
            y - 18 + swing,
            8, 6,
            0x7ab5e0,
            1,
            true
        );

        line(
            g,
            x + 11,
            y - 16 + swing,
            x + 17,
            y - 16 + swing,
            0x355f89,
            1
        );
    }

    const checkout = cashier.checkout;

    const checkoutDepth = (
        checkout.gridX +
        checkout.gridY +
        checkout.width +
        checkout.height
    ) * 100;

    // Draw behind the checkout counter.
    g.setDepth(checkoutDepth - 1);

    cashier.label
        .setPosition(x, y - 70)
        .setDepth(checkoutDepth + 2)
        .setText(cashier.busy ? '💳' : '');
}

function installCashierAnimation(scene) {
    if (scene.cashierAnimationTimer) {
        return;
    }

    scene.cashierAnimationTimer =
        scene.time.addEvent({
            delay: 80,
            loop: true,

            callback: () => {
                const cashiers =
                    scene.checkoutSystem?.cashiers;

                if (!cashiers) return;

                for (const cashier of cashiers.values()) {
                    if (
                        cashier.active &&
                        cashier.busy
                    ) {
                        cashier.draw();
                    }
                }
            }
        });

    scene.events.once('shutdown', () => {
        scene.cashierAnimationTimer?.remove();

        scene.cashierAnimationTimer = null;
    });
}

export function installCharacterDetails() {
    if (!Customer.prototype.characterDetailsInstalled) {
        Customer.prototype.characterDetailsInstalled = true;

        const originalDraw =
            Customer.prototype.draw;

        Customer.prototype.draw = function (...args) {
            try {
                return drawOriginalCustomer(this);
            } catch (error) {
                if (!this.characterRenderWarning) {
                    this.characterRenderWarning = true;

                    console.warn(
                        'Customer rendering failed:',
                        error
                    );
                }

                return originalDraw.apply(this, args);
            }
        };
    }

    if (!Cashier.prototype.characterDetailsInstalled) {
        Cashier.prototype.characterDetailsInstalled = true;

        const originalDraw =
            Cashier.prototype.draw;

        Cashier.prototype.draw = function (...args) {
            try {
                installCashierAnimation(this.scene);

                return drawOriginalCashier(this);
            } catch (error) {
                if (!this.characterRenderWarning) {
                    this.characterRenderWarning = true;

                    console.warn(
                        'Cashier rendering failed:',
                        error
                    );
                }

                return originalDraw.apply(this, args);
            }
        };
    }
}