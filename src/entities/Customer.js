// ML10.5
import {rules105} from '../config/Play105.js';
import { toIso } from '../utils/Isometric.js';

import {
    CustomerData,
    generateBudget
} from '../data/CustomerData.js';

const SKIN_COLORS = [
    0xf2c59e,
    0xe0ac80,
    0xc68d61,
    0x956342
];

const HAIR_COLORS = [
    0x493021,
    0x765039,
    0xc39a52,
    0x292929,
    0x8e4931
];

export default class Customer {
    constructor(
        scene,
        id,
        x,
        y,
        customerType = CustomerData[0]
    ) {
        this.scene = scene;
        this.id = id;

        this.gridX = x;
        this.gridY = y;

        this.type = customerType;
        this.budget = generateBudget(customerType);
        this.maxPurchases = customerType.maxPurchases;

        this.state = 'entering';
        this.basket = [];

        this.active = true;
        this.happiness = 100;

        this.shirtColor = customerType.color;

        this.skinColor =
            SKIN_COLORS[id % SKIN_COLORS.length];

        this.hairColor =
            HAIR_COLORS[id % HAIR_COLORS.length];

        this.walking = false;
        this.direction = 'front';
        this.facing = 1;
        this.resolveMovement = null;

        this.graphics = scene.add.graphics();

        this.label = scene.add.text(0, 0, '', {
            fontFamily: 'Arial',
            fontSize: '14px',
            fontStyle: 'bold',
            color: '#ffffff',
            stroke: '#333333',
            strokeThickness: 3
        }).setOrigin(0.5);

        this.position = toIso(
            x + 0.5,
            y + 0.5
        );

        this.draw();
    }

    getBasketTotal() {
        return this.basket.reduce(
            (total, item) =>
                total + item.product.sellPrice,
            0
        );
    }

    getRemainingBudget() {
        return Math.max(
            0,
            Math.floor(
                this.budget *
                (0.5 + this.happiness / 200)
            ) - this.getBasketTotal()
        );
    }

    canPurchase(product) {
        return (
            this.active &&
            this.basket.length < this.maxPurchases &&
            product.sellPrice <=
            this.getRemainingBudget()
        );
    }

    addProduct(type, product, shelf) {
        if (!this.canPurchase(product)) {
            return false;
        }

        this.basket.push({
            type,
            product,
            shelf
        });

        this.draw();

        return true;
    }

    setState(state, icon = '') {
        if (!this.active) return;

        this.state = state;
        this.label.setText(icon);
    }

    draw() {
        if (!this.active) return;

        const g = this.graphics;

        const x = this.position.x;
        const groundY = this.position.y;

        const phase = this.walking
            ? this.scene.time.now / 65
            : 0;

        const stride = this.walking
            ? Math.sin(phase) * 5
            : 0;

        const bounce = this.walking
            ? Math.abs(Math.sin(phase)) * 2
            : 0;

        const y = groundY - bounce;

        g.clear();

        // Ground shadow
        g.fillStyle(0x000000, 0.18);
        g.fillEllipse(x, groundY, 29, 10);

        // Legs
        g.lineStyle(8, 0x40516a);

        g.lineBetween(
            x - 6, y - 25,
            x - 6 + stride, groundY - 5
        );

        g.lineBetween(
            x + 6, y - 25,
            x + 6 - stride, groundY - 5
        );

        // Shoes
        g.fillStyle(0x292929);

        g.fillEllipse(
            x - 6 + stride,
            groundY - 3,
            12,
            6
        );

        g.fillEllipse(
            x + 6 - stride,
            groundY - 3,
            12,
            6
        );

        // Arms
        g.lineStyle(8, this.skinColor);

        g.lineBetween(
            x - 13,
            y - 43,
            x - 16 - stride * 0.5,
            y - 25
        );

        g.lineBetween(
            x + 13,
            y - 43,
            x + 16 + stride * 0.5,
            y - 25
        );

        // Shirt
        g.fillStyle(this.shirtColor);

        g.fillRoundedRect(
            x - 14,
            y - 48,
            28,
            29,
            7
        );

        // Shirt shadow
        g.fillStyle(0x000000, 0.12);

        g.fillRoundedRect(
            x + 6,
            y - 45,
            7,
            23,
            3
        );

        // Shirt highlight
        g.fillStyle(0xffffff, 0.2);

        g.fillRoundedRect(
            x - 10,
            y - 45,
            5,
            19,
            3
        );

        // Neck
        g.fillStyle(this.skinColor);

        g.fillRoundedRect(
            x - 5,
            y - 53,
            10,
            10,
            3
        );

        // Head
        g.fillStyle(this.skinColor);
        g.fillEllipse(x, y - 61, 27, 28);

        // Ears
        g.fillCircle(x - 12, y - 60, 4);
        g.fillCircle(x + 12, y - 60, 4);

        // Hair
        g.fillStyle(this.hairColor);

        if (this.direction === 'back') {
            g.fillEllipse(
                x, y - 63, 28, 28
            );
        } else {
            g.fillEllipse(
                x, y - 71, 28, 14
            );

            g.fillRoundedRect(
                x - 13,
                y - 70,
                6,
                12,
                3
            );

            // Eyes
            g.fillStyle(0xffffff);

            g.fillEllipse(
                x - 5, y - 62, 7, 6
            );

            g.fillEllipse(
                x + 5, y - 62, 7, 6
            );

            g.fillStyle(0x292929);

            g.fillCircle(
                x - 5 + this.facing,
                y - 62,
                2
            );

            g.fillCircle(
                x + 5 + this.facing,
                y - 62,
                2
            );

            // Mouth
            g.lineStyle(1.5, 0x955c46);

            g.beginPath();

            g.moveTo(x - 4, y - 53);

            g.lineTo(
                x,
                y - (
                    this.happiness >= 50
                        ? 51
                        : 55
                )
            );

            g.lineTo(x + 4, y - 53);

            g.strokePath();
        }

        // Hair highlight
        g.fillStyle(0xffffff, 0.12);
        g.fillEllipse(x - 5, y - 74, 12, 4);

        this.drawAccessories(g, x, y);
        this.drawBasket(g, x, y);

        const depth =
            (groundY / 16 + 0.01) * 100;

        g.setDepth(depth);

        this.label
            .setPosition(x, y - 90)
            .setDepth(depth + 1);
    }

    drawBasket(g, x, y) {
        if (!this.basket.length) return;

        const bx = x + this.facing * 19;

        // Handle
        g.lineStyle(2, 0x68452c);

        g.strokeRoundedRect(
            bx - 6,
            y - 31,
            12,
            15,
            4
        );

        // Basket
        g.fillStyle(0x9b5136);

        g.fillRoundedRect(
            bx - 11,
            y - 22,
            22,
            15,
            3
        );

        g.fillStyle(0xd17b50);

        g.fillRoundedRect(
            bx - 9,
            y - 21,
            18,
            12,
            2
        );

        g.lineStyle(1, 0x9b5136);

        for (let i = -6; i <= 6; i += 4) {
            g.lineBetween(
                bx + i,
                y - 19,
                bx + i,
                y - 11
            );
        }

        const colors = [
            0xf4d34e,
            0x76b64a,
            0x71aee0,
            0xe97757
        ];

        for (
            let i = 0;
            i < Math.min(this.basket.length, 4);
            i++
        ) {
            g.fillStyle(colors[i]);

            g.fillRoundedRect(
                bx - 9 + i * 5,
                y - 27,
                5,
                8,
                1
            );
        }
    }

    drawAccessories(g, x, y) {
        switch (this.type.id) {
            case 'student':
                g.fillStyle(0x815b3e);

                g.fillRoundedRect(
                    x - 19,
                    y - 45,
                    11,
                    23,
                    4
                );
                break;

            case 'sporty':
                g.fillStyle(0xffffff);

                g.fillRoundedRect(
                    x - 13,
                    y - 70,
                    26,
                    5,
                    2
                );
                break;

            case 'fashionista':
                g.fillStyle(0xd58ab8);

                g.fillRoundedRect(
                    x - 23,
                    y - 26,
                    14,
                    16,
                    4
                );
                break;

            case 'tourist':
                g.fillStyle(0xd3ad6a);

                g.fillEllipse(
                    x, y - 73, 35, 10
                );

                g.fillRoundedRect(
                    x - 10,
                    y - 84,
                    20,
                    14,
                    5
                );
                break;

            case 'clubber':
                g.lineStyle(4, 0x333333);

                g.strokeCircle(
                    x, y - 65, 13
                );

                g.fillStyle(0x333333);

                g.fillCircle(
                    x - 13, y - 59, 4
                );

                g.fillCircle(
                    x + 13, y - 59, 4
                );
                break;

            case 'geek':
            case 'celebrity':
                if (this.direction === 'back') {
                    break;
                }

                g.fillStyle(0x222222);

                g.fillRoundedRect(
                    x - 11,
                    y - 66,
                    10,
                    7,
                    2
                );

                g.fillRoundedRect(
                    x + 1,
                    y - 66,
                    10,
                    7,
                    2
                );

                g.fillRect(
                    x - 2,
                    y - 64,
                    4,
                    2
                );
                break;

            case 'tycoon':
                g.fillStyle(0xffffff);

                g.fillTriangle(
                    x - 6, y - 47,
                    x + 6, y - 47,
                    x, y - 28
                );

                g.fillStyle(0x9c3030);

                g.fillTriangle(
                    x - 2, y - 44,
                    x + 2, y - 44,
                    x, y - 29
                );
                break;

            case 'royal':
                g.fillStyle(0xf4ce45);

                g.fillRect(
                    x - 12,
                    y - 80,
                    24,
                    8
                );

                for (
                    let i = -1;
                    i <= 1;
                    i++
                ) {
                    g.fillTriangle(
                        x + i * 8 - 4,
                        y - 80,
                        x + i * 8,
                        y - 91,
                        x + i * 8 + 4,
                        y - 80
                    );
                }

                g.fillStyle(0xd74e4e);
                g.fillCircle(x, y - 76, 2);
                break;
        }
    }

    async moveAlong(path) {
        if (!path || !this.active) {
            return false;
        }

        this.walking = true;

        try {
            for (const tile of path.slice(1)) {
                if (!this.active) return false;

                if (
                    this.scene.placement.isOccupied(
                        tile.x,
                        tile.y
                    )
                ) {
                    return false;
                }

                const target = toIso(
                    tile.x + 0.5,
                    tile.y + 0.5
                );

                this.direction =
                    target.y < this.position.y
                        ? 'back'
                        : 'front';

                this.facing =
                    target.x < this.position.x
                        ? -1
                        : 1;

                const moved = await new Promise(
                    resolve => {
                        this.resolveMovement = resolve;

                        this.scene.tweens.add({
                            targets: this.position,

                            x: target.x,
                            y: target.y,

                            duration: rules105.stepMs,
                            ease: 'Linear',

                            onUpdate: () => {
                                if (this.active) {
                                    this.draw();
                                }
                            },

                            onComplete: () => {
                                this.resolveMovement =
                                    null;

                                if (!this.active) {
                                    resolve(false);
                                    return;
                                }

                                this.gridX = tile.x;
                                this.gridY = tile.y;

                                resolve(true);
                            }
                        });
                    }
                );

                if (!moved) return false;
            }

            return true;

        } finally {
            this.walking = false;

            if (this.active) {
                this.draw();
            }
        }
    }

    wait(duration) {
        return new Promise(resolve => {
            this.scene.time.delayedCall(
                duration,
                resolve
            );
        });
    }

    destroy() {
        if (!this.active) return;

        this.active = false;

        this.scene.tweens.killTweensOf(
            this.position
        );

        if (this.resolveMovement) {
            this.resolveMovement(false);
            this.resolveMovement = null;
        }

        this.graphics.destroy();
        this.label.destroy();
    }
}

