import Customer from '../entities/Customer.js';
import Cashier from '../entities/Cashier.js';
import { OutfitData } from '../data/OutfitData.js';

function rect(g, x, y, w, h, color, radius = 3) {
    g.fillStyle(color);
    g.fillRoundedRect(x, y, w, h, radius);
}

function ellipse(g, x, y, w, h, color, alpha = 1) {
    g.fillStyle(color, alpha);
    g.fillEllipse(x, y, w, h);
}

function circle(g, x, y, radius, color) {
    g.fillStyle(color);
    g.fillCircle(x, y, radius);
}

function line(g, x1, y1, x2, y2, color, width = 1) {
    g.lineStyle(width, color);
    g.lineBetween(x1, y1, x2, y2);
}

function shade(color, factor) {
    const r = Math.min(255, ((color >> 16) & 255) * factor);
    const g = Math.min(255, ((color >> 8) & 255) * factor);
    const b = Math.min(255, (color & 255) * factor);

    return (Math.floor(r) << 16) |
        (Math.floor(g) << 8) |
        Math.floor(b);
}

const trousers = [
    0x43566d,
    0x454448,
    0x8b765d,
    0x62765c,
    0x354456
];

function drawHair(g, x, y, color, style, back) {
    if (back) {
        ellipse(g, x, y - 63, 28, 29, color);

        if (style === 2) {
            rect(g, x - 13, y - 66, 26, 22, color, 7);
        }

        if (style === 3) {
            circle(g, x, y - 78, 7, color);
        }
    } else {
        switch (style) {
            case 0:
                ellipse(g, x, y - 72, 28, 15, color);
                rect(g, x - 13, y - 72, 6, 13, color);
                break;

            case 1:
                ellipse(g, x, y - 73, 28, 16, color);

                for (let i = -2; i <= 2; i++) {
                    circle(
                        g,
                        x + i * 5,
                        y - 77 + Math.abs(i),
                        4,
                        color
                    );
                }
                break;

            case 2:
                rect(g, x - 15, y - 73, 7, 29, color, 4);
                rect(g, x + 8, y - 73, 7, 29, color, 4);
                ellipse(g, x, y - 73, 29, 15, color);
                break;

            case 3:
                circle(g, x, y - 80, 7, color);
                ellipse(g, x, y - 72, 27, 14, color);
                break;

            default:
                ellipse(g, x, y - 73, 28, 13, color);
                ellipse(g, x - 7, y - 68, 13, 12, color);
        }
    }

    ellipse(
        g,
        x - 5,
        y - 76,
        12,
        4,
        shade(color, 1.4)
    );
}

function drawFace(g, x, y, options) {
    const {
        skin,
        hair,
        hairStyle,
        back,
        facing,
        happiness,
        blinking
    } = options;

    // Ears
    circle(g, x - 12, y - 61, 4, shade(skin, 0.9));
    circle(g, x + 12, y - 61, 4, shade(skin, 0.9));

    // Head
    ellipse(g, x, y - 62, 27, 29, shade(skin, 0.88));
    ellipse(g, x - 1, y - 63, 25, 27, skin);

    drawHair(g, x, y, hair, hairStyle, back);

    if (back) return;

    // Eyebrows
    line(g, x - 9, y - 67, x - 3, y - 68, hair, 1.5);
    line(g, x + 3, y - 68, x + 9, y - 67, hair, 1.5);

    if (blinking) {
        line(g, x - 9, y - 62, x - 3, y - 62, hair);
        line(g, x + 3, y - 62, x + 9, y - 62, hair);
    } else {
        for (const side of [-1, 1]) {
            const eyeX = x + side * 6;

            ellipse(g, eyeX, y - 62, 7, 6, 0xffffff);

            circle(
                g,
                eyeX + facing,
                y - 62,
                2,
                0x34434c
            );

            circle(
                g,
                eyeX + facing - 0.5,
                y - 63,
                0.7,
                0xffffff
            );
        }
    }

    // Nose
    ellipse(
        g,
        x + facing,
        y - 57,
        4,
        5,
        shade(skin, 0.87)
    );

    // Cheeks
    ellipse(g, x - 9, y - 56, 5, 3, 0xe39b87, 0.4);
    ellipse(g, x + 9, y - 56, 5, 3, 0xe39b87, 0.4);

    // Expression
    g.lineStyle(1.4, 0x995f4c);
    g.beginPath();
    g.moveTo(x - 4, y - 53);
    g.lineTo(x, y - (happiness >= 50 ? 51 : 55));
    g.lineTo(x + 4, y - 53);
    g.strokePath();
}

function drawCustomerClothes(g, customer, x, y, stride) {
    const skin = customer.skinColor;
    const shirt = customer.shirtColor ?? 0x638ab3;

    const pants =
        trousers[customer.id % trousers.length];

    const back = customer.direction === 'back';

    // Legs
    for (const side of [-1, 1]) {
        const footX = x + side * 6 + stride * side;

        line(
            g,
            x + side * 6,
            y - 25,
            footX,
            y - 5,
            shade(pants, side === 1 ? 0.85 : 1),
            9
        );

        ellipse(
            g,
            footX,
            y - 3,
            12,
            7,
            0x302d2b
        );

        ellipse(
            g,
            footX - 1,
            y - 4,
            8,
            3,
            0x59534e
        );
    }

    // Arms and sleeves
    for (const side of [-1, 1]) {
        const handX =
            x + side * 17 + stride * side * 0.5;

        line(
            g,
            x + side * 12,
            y - 43,
            handX,
            y - 25,
            skin,
            7
        );

        line(
            g,
            x + side * 12,
            y - 43,
            x + side * 16,
            y - 36,
            shade(shirt, 0.9),
            9
        );

        circle(g, handX, y - 25, 4, skin);
    }

    // Torso
    rect(g, x - 14, y - 48, 28, 29, shade(shirt, 0.85), 7);
    rect(g, x - 13, y - 48, 25, 27, shirt, 6);

    rect(
        g,
        x - 10,
        y - 44,
        5,
        19,
        shade(shirt, 1.2),
        2
    );

    rect(
        g,
        x + 8,
        y - 44,
        4,
        21,
        shade(shirt, 0.78),
        2
    );

    // Waist seam
    line(
        g,
        x - 11,
        y - 21,
        x + 11,
        y - 21,
        shade(shirt, 0.75)
    );

    if (!back) {
        // Collar
        g.fillStyle(shade(shirt, 0.8));

        g.fillTriangle(
            x - 8, y - 48,
            x, y - 41,
            x + 8, y - 48
        );

        // Shirt buttons
        for (let i = 0; i < 3; i++) {
            circle(
                g,
                x,
                y - 37 + i * 5,
                1,
                shade(shirt, 0.65)
            );
        }

        // Small pocket
        rect(
            g,
            x + 5,
            y - 38,
            6,
            7,
            shade(shirt, 0.9),
            1
        );
    }

    // Neck
    rect(
        g,
        x - 5,
        y - 54,
        10,
        10,
        shade(skin, 0.92)
    );
}

function drawCustomerBasket(g, customer, x, y) {
    if (!customer.basket.length) return;

    const bx = x + customer.facing * 21;

    // Handle
    g.lineStyle(2, 0x79513a);
    g.strokeRoundedRect(bx - 7, y - 33, 14, 17, 5);

    // Basket body
    rect(g, bx - 12, y - 23, 24, 16, 0x8e5135, 4);
    rect(g, bx - 10, y - 21, 20, 12, 0xc98a58, 3);

    const colors = [
        0xe8bd45,
        0x75a84f,
        0x75b3d5,
        0xd66a50
    ];

    // Purchased products
    for (
        let i = 0;
        i < Math.min(customer.basket.length, 4);
        i++
    ) {
        rect(
            g,
            bx - 9 + i * 5,
            y - 29 - i % 2 * 2,
            5,
            9,
            colors[i],
            1
        );
    }

    // Woven texture
    for (let i = -8; i <= 8; i += 4) {
        line(
            g,
            bx + i,
            y - 20,
            bx + i,
            y - 10,
            0x98603e
        );
    }

    for (let i = 0; i < 3; i++) {
        line(
            g,
            bx - 10,
            y - 19 + i * 4,
            bx + 10,
            y - 19 + i * 4,
            0xe1ae77
        );
    }

    rect(g, bx - 12, y - 24, 24, 3, 0x77452e, 1);
}

function drawDetailedCustomer(customer) {
    if (!customer.active) return;

    const g = customer.graphics;

    const x = customer.position.x;
    const groundY = customer.position.y;

    const phase = customer.walking
        ? customer.scene.time.now / 65
        : 0;

    const stride = customer.walking
        ? Math.sin(phase) * 5
        : 0;

    const bounce = customer.walking
        ? Math.abs(Math.sin(phase)) * 2
        : 0;

    const y = groundY - bounce;

    const blinking =
        (customer.scene.time.now + customer.id * 137)
        % 4200 < 120;

    g.clear();

    ellipse(g, x, groundY, 31, 11, 0x000000, 0.16);

    drawCustomerClothes(g, customer, x, y, stride);

    drawFace(g, x, y, {
        skin: customer.skinColor,
        hair: customer.hairColor,
        hairStyle: customer.id % 5,
        back: customer.direction === 'back',
        facing: customer.facing,
        happiness: customer.happiness,
        blinking
    });

    // Preserve category-specific accessories.
    customer.drawAccessories(g, x, y);

    drawCustomerBasket(g, customer, x, y);

    const depth =
        (groundY / 16 + 0.01) * 100;

    g.setDepth(depth);

    customer.label
        .setPosition(x, y - 96)
        .setDepth(depth + 1);
}

function drawDetailedCashier(cashier) {
    if (!cashier.active) return;

    const g = cashier.graphics;
    const position = cashier.getPosition();

    const x = position.x;
    const y = position.y - 20;

    const outfit =
        OutfitData[cashier.outfit] ??
        OutfitData.classic;

    const shirt = outfit.shirtColor & 0xffffff;
    const apron = outfit.apronColor & 0xffffff;
    const hair = outfit.hairColor & 0xffffff;

    const skin = 0xf1c49b;

    const movement = cashier.busy
        ? Math.sin(cashier.scene.time.now / 100) * 5
        : 0;

    g.clear();

    // Body and uniform
    rect(g, x - 15, y - 49, 30, 31, shade(shirt, 0.8), 7);
    rect(g, x - 13, y - 49, 26, 29, shirt, 6);

    // Apron straps
    line(g, x - 9, y - 47, x - 6, y - 38, apron, 4);
    line(g, x + 9, y - 47, x + 6, y - 38, apron, 4);

    // Apron
    rect(g, x - 10, y - 40, 20, 22, shade(apron, 0.8));
    rect(g, x - 9, y - 40, 18, 20, apron);

    // Apron pocket
    rect(g, x - 6, y - 29, 12, 7, shade(apron, 0.85), 2);

    line(
        g,
        x - 5,
        y - 28,
        x + 5,
        y - 28,
        shade(apron, 1.25)
    );

    // Moving arms
    for (const side of [-1, 1]) {
        const handX = x + side * 15;
        const handY = y - 25 + movement * side;

        line(
            g,
            x + side * 13,
            y - 43,
            handX,
            handY,
            skin,
            8
        );

        line(
            g,
            x + side * 12,
            y - 43,
            x + side * 15,
            y - 36,
            shirt,
            9
        );

        circle(g, handX, handY, 4, skin);
    }

    // Neck
    rect(g, x - 5, y - 54, 10, 10, shade(skin, 0.9));

    drawFace(g, x, y, {
        skin,
        hair,
        hairStyle: 0,
        back: false,
        facing: 1,
        happiness: 100,
        blinking: cashier.scene.time.now % 4500 < 120
    });

    // Name badge
    rect(g, x + 4, y - 44, 8, 5, 0xf4d45c, 1);

    line(g, x + 6, y - 42, x + 10, y - 42, 0x886c35);

    // Payment animation
    if (cashier.busy) {
        const cardX = x + 16;
        const cardY = y - 27 + movement;

        rect(
            g,
            cardX - 5,
            cardY - 3,
            10,
            7,
            0x497eae,
            2
        );

        rect(
            g,
            cardX - 3,
            cardY - 1,
            3,
            2,
            0xf3d17b,
            1
        );

        line(
            g,
            cardX - 3,
            cardY + 2,
            cardX + 3,
            cardY + 2,
            0xdce9f1
        );
    }

    const depth = (
        cashier.checkout.gridX +
        cashier.checkout.gridY +
        cashier.checkout.width +
        cashier.checkout.height
    ) * 100 + 1;

    g.setDepth(depth);

    cashier.label
        .setPosition(x, y - 90)
        .setDepth(depth + 1)
        .setText(cashier.busy ? '💳' : '');
}

export function installCharacterDetails() {
    const customerPrototype = Customer.prototype;
    const cashierPrototype = Cashier.prototype;

    if (!customerPrototype.characterDetailsInstalled) {
        customerPrototype.characterDetailsInstalled = true;

        const originalDraw = customerPrototype.draw;

        customerPrototype.draw = function (...args) {
            if (!this.active) return;

            try {
                drawDetailedCustomer(this);
            } catch (error) {
                if (!this.characterRenderWarning) {
                    console.warn(
                        'Customer detail rendering failed:',
                        error
                    );

                    this.characterRenderWarning = true;
                }

                return originalDraw.apply(this, args);
            }
        };
    }

    if (!cashierPrototype.characterDetailsInstalled) {
        cashierPrototype.characterDetailsInstalled = true;

        const originalDraw = cashierPrototype.draw;

        cashierPrototype.draw = function (...args) {
            if (!this.active) return;

            try {
                drawDetailedCashier(this);
            } catch (error) {
                if (!this.characterRenderWarning) {
                    console.warn(
                        'Cashier detail rendering failed:',
                        error
                    );

                    this.characterRenderWarning = true;
                }

                return originalDraw.apply(this, args);
            }
        };
    }
}