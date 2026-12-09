import Customer from '../entities/Customer.js';
import Cashier from '../entities/Cashier.js';

import {
    OutfitData
} from '../data/OutfitData.js';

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
        g.lineStyle(1.3, OUTLINE);
        g.strokeEllipse(x, y, w, h);
    }
}

function rect(
    g, x, y, w, h,
    color, radius = 3,
    outline = false
) {
    g.fillStyle(color);
    g.fillRoundedRect(x, y, w, h, radius);

    if (outline) {
        g.lineStyle(1.3, OUTLINE);

        g.strokeRoundedRect(
            x, y, w, h, radius
        );
    }
}

function line(g, x1, y1, x2, y2, color, width = 1) {
    g.lineStyle(width, color);
    g.lineBetween(x1, y1, x2, y2);
}

function drawCashierEye(g, x, y) {
    ellipse(
        g, x, y,
        12, 9, 0xffffff, true
    );

    ellipse(
        g, x, y,
        7, 8, 0x527747
    );

    ellipse(
        g, x, y,
        4, 6, 0x241c20
    );

    ellipse(
        g, x - 1.5, y - 2,
        3, 3, 0xffffff
    );
}

function drawOriginalCashier(cashier) {
    if (!cashier.active || !cashier.graphics) {
        return;
    }

    const g = cashier.graphics;
    const position = cashier.getPosition();

    const outfit =
        OutfitData[cashier.outfit]
        ?? OutfitData.classic;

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
    const y = position.y - 20;

    const headY = y - 53;

    const swing = cashier.busy
        ? Math.sin(cashier.scene.time.now / 100) * 4
        : 0;

    g.clear();

    // Legs
    rect(
        g, x - 9, y - 17,
        7, 15, 0x3a3b45, 3, true
    );

    rect(
        g, x + 2, y - 17,
        7, 15, 0x3a3b45, 3, true
    );

    ellipse(
        g, x - 6, y - 2,
        11, 6, 0x29252a, true
    );

    ellipse(
        g, x + 6, y - 2,
        11, 6, 0x29252a, true
    );

    // Uniform
    rect(
        g, x - 11, y - 34,
        22, 22, shirt, 5, true
    );

    rect(
        g, x - 9, y - 28,
        18, 17, apron, 3, true
    );

    line(
        g,
        x - 6, y - 34,
        x - 6, y - 27,
        apron, 3
    );

    line(
        g,
        x + 6, y - 34,
        x + 6, y - 27,
        apron, 3
    );

    // Apron pocket
    rect(
        g, x - 5, y - 22,
        10, 7, apron, 2, true
    );

    // Arms
    for (const side of [-1, 1]) {
        line(
            g,
            x + side * 10, y - 30,
            x + side * 16 + swing, y - 18,
            OUTLINE, 7
        );

        line(
            g,
            x + side * 10, y - 30,
            x + side * 16 + swing, y - 18,
            skin, 5
        );

        ellipse(
            g,
            x + side * 16 + swing,
            y - 18,
            7, 7, skin, true
        );
    }

    // Neck
    rect(
        g, x - 4, y - 41,
        8, 10, skin, 3, true
    );

    // Hair behind the head
    ellipse(
        g, x, headY,
        47, 46, hair, true
    );

    // Ears
    ellipse(
        g, x - 20, headY + 3,
        8, 10, skin, true
    );

    ellipse(
        g, x + 20, headY + 3,
        8, 10, skin, true
    );

    // Face
    ellipse(
        g, x, headY,
        42, 43, skin, true
    );

    // Fringe
    ellipse(
        g, x - 7, headY - 17,
        29, 20, hair, true
    );

    ellipse(
        g, x + 12, headY - 15,
        22, 19, hair, true
    );

    rect(
        g, x - 22, headY - 16,
        8, 23, hair, 4
    );

    rect(
        g, x + 14, headY - 16,
        8, 23, hair, 4
    );

    // Hair highlight
    ellipse(
        g, x - 9, headY - 22,
        19, 4, 0x986e52
    );

    // Eyes
    drawCashierEye(g, x - 9, headY + 1);
    drawCashierEye(g, x + 9, headY + 1);

    // Eyebrows
    line(
        g,
        x - 14, headY - 7,
        x - 5, headY - 8,
        hair, 1.6
    );

    line(
        g,
        x + 5, headY - 8,
        x + 14, headY - 7,
        hair, 1.6
    );

    // Cheeks
    ellipse(
        g, x - 13, headY + 10,
        7, 4, 0xefac9f
    );

    ellipse(
        g, x + 13, headY + 10,
        7, 4, 0xefac9f
    );

    // Smile
    g.lineStyle(1.5, 0x9e5650);

    g.beginPath();
    g.moveTo(x - 4, headY + 13);
    g.lineTo(x, headY + 15);
    g.lineTo(x + 4, headY + 13);
    g.strokePath();

    // Name badge
    rect(
        g, x + 3, y - 31,
        7, 4, 0xfff3ce, 1, true
    );

    // Payment card
    if (cashier.busy) {
        rect(
            g,
            x + 15 + swing,
            y - 23,
            12, 8,
            0x7ab5e0,
            2, true
        );

        line(
            g,
            x + 16 + swing, y - 20,
            x + 26 + swing, y - 20,
            0x355f89, 2
        );
    }

    const checkout = cashier.checkout;

    const depth = (
        checkout.gridX +
        checkout.gridY +
        checkout.width +
        checkout.height
    ) * 100 + 1;

    g.setDepth(depth);

    cashier.label
        .setPosition(x, y - 91)
        .setDepth(depth + 1)
        .setText(cashier.busy ? '💳' : '');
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
                        'Original customer rendering failed:',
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
                return drawOriginalCashier(this);
            } catch (error) {
                if (!this.characterRenderWarning) {
                    this.characterRenderWarning = true;

                    console.warn(
                        'Original cashier rendering failed:',
                        error
                    );
                }

                return originalDraw.apply(this, args);
            }
        };
    }
}