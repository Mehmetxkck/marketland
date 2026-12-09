import Phaser from 'phaser';

import { toIso } from '../utils/Isometric.js';

import {
    CustomerData,
    generateBudget
} from '../data/CustomerData.js';

const HAIR_COLORS = [
    0x493021,
    0x765039,
    0xc39a52,
    0x292929,
    0x8e4931
];

const SKIN_COLORS = [
    0xf2c59e,
    0xe0ac80,
    0xc68d61,
    0x956342
];

const WALK_FRAMES = 8;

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

        this.direction = 'front';
        this.walking = false;
        this.walkFrame = 0;

        this.position = toIso(
            x + 0.5,
            y + 0.5
        );

        this.graphics = scene.add.graphics();

        this.createTextures();

        this.sprite = scene.add.image(
            this.position.x,
            this.position.y,
            this.getTextureKey(0)
        );

        this.sprite.setOrigin(0.5, 1);

        this.label = scene.add.text(
            0,
            0,
            '',
            {
                fontFamily: 'Arial',
                fontSize: '14px',
                fontStyle: 'bold',
                color: '#ffffff',
                stroke: '#333333',
                strokeThickness: 3
            }
        ).setOrigin(0.5);

        this.draw();
    }

    getTextureKey(frame, direction = this.direction) {
        return [
            'market-customer-v2',
            this.type.id,
            this.shirtColor,
            this.skinColor,
            this.hairColor,
            direction,
            frame
        ].join('-');
    }

    shade(color, amount) {
        const c =
            Phaser.Display.Color.IntegerToColor(color);

        return Phaser.Display.Color.GetColor(
            Phaser.Math.Clamp(c.red + amount, 0, 255),
            Phaser.Math.Clamp(c.green + amount, 0, 255),
            Phaser.Math.Clamp(c.blue + amount, 0, 255)
        );
    }

    createTextures() {
        for (const direction of ['front', 'back']) {
            for (
                let frame = 0;
                frame < WALK_FRAMES;
                frame++
            ) {
                const key =
                    this.getTextureKey(frame, direction);

                if (this.scene.textures.exists(key)) {
                    continue;
                }

                const g = this.scene.make.graphics({
                    x: 0,
                    y: 0,
                    add: false
                });

                this.drawCharacterFrame(
                    g,
                    frame,
                    direction
                );

                g.generateTexture(key, 72, 96);

                g.destroy();
            }
        }
    }

    drawCharacterFrame(g, frame, direction) {
        const x = 36;
        const y = 91;

        const phase =
            frame / WALK_FRAMES * Math.PI * 2;

        const stride = Math.sin(phase) * 6;

        const bounce =
            Math.abs(Math.sin(phase)) * 1.5;

        const bodyY = y - bounce;

        const back = direction === 'back';

        const trousers = 0x40516a;

        // Shadow
        g.fillStyle(0x000000, 0.16);
        g.fillEllipse(x, y, 32, 10);

        // Legs
        g.lineStyle(8, trousers);

        g.lineBetween(
            x - 6,
            bodyY - 25,
            x - 7 + stride,
            y - 5
        );

        g.lineBetween(
            x + 6,
            bodyY - 25,
            x + 7 - stride,
            y - 5
        );

        // Shoes
        g.fillStyle(0x302d2a);

        g.fillEllipse(
            x - 7 + stride,
            y - 3,
            12,
            7
        );

        g.fillEllipse(
            x + 7 - stride,
            y - 3,
            12,
            7
        );

        // Arms
        g.lineStyle(8, this.skinColor);

        g.lineBetween(
            x - 13,
            bodyY - 43,
            x - 16 - stride * 0.4,
            bodyY - 24
        );

        g.lineBetween(
            x + 13,
            bodyY - 43,
            x + 16 + stride * 0.4,
            bodyY - 24
        );

        // Body outline
        g.fillStyle(
            this.shade(this.shirtColor, -35)
        );

        g.fillRoundedRect(
            x - 14,
            bodyY - 49,
            28,
            29,
            8
        );

        // Shirt
        g.fillStyle(this.shirtColor);

        g.fillRoundedRect(
            x - 12,
            bodyY - 48,
            24,
            26,
            7
        );

        // Shirt lighting
        g.fillStyle(
            this.shade(this.shirtColor, 35)
        );

        g.fillRoundedRect(
            x - 10,
            bodyY - 45,
            6,
            19,
            3
        );

        // Neck
        g.fillStyle(
            this.shade(this.skinColor, -15)
        );

        g.fillRoundedRect(
            x - 5,
            bodyY - 54,
            10,
            10,
            3
        );

        // Head outline
        g.fillStyle(
            this.shade(this.skinColor, -30)
        );

        g.fillEllipse(
            x,
            bodyY - 64,
            29,
            30
        );

        // Head
        g.fillStyle(this.skinColor);

        g.fillEllipse(
            x,
            bodyY - 65,
            27,
            28
        );

        // Ears
        g.fillCircle(
            x - 13,
            bodyY - 63,
            4
        );

        g.fillCircle(
            x + 13,
            bodyY - 63,
            4
        );

        // Hair
        g.fillStyle(this.hairColor);

        if (back) {
            g.fillEllipse(
                x,
                bodyY - 66,
                28,
                29
            );
        } else {
            g.fillEllipse(
                x,
                bodyY - 74,
                29,
                15
            );

            g.fillRoundedRect(
                x - 13,
                bodyY - 73,
                6,
                13,
                3
            );

            // Eyes
            g.fillStyle(0xffffff);

            g.fillEllipse(
                x - 5,
                bodyY - 64,
                7,
                6
            );

            g.fillEllipse(
                x + 5,
                bodyY - 64,
                7,
                6
            );

            g.fillStyle(0x302c28);

            g.fillCircle(
                x - 4,
                bodyY - 64,
                2
            );

            g.fillCircle(
                x + 6,
                bodyY - 64,
                2
            );

            // Nose
            g.fillStyle(
                this.shade(this.skinColor, -15)
            );

            g.fillEllipse(
                x + 1,
                bodyY - 59,
                4,
                5
            );

            // Smile
            g.lineStyle(1.5, 0x975d48);

            g.beginPath();

            g.moveTo(
                x - 4,
                bodyY - 55
            );

            g.lineTo(
                x,
                bodyY - 53
            );

            g.lineTo(
                x + 4,
                bodyY - 55
            );

            g.strokePath();
        }

        // Hair highlight
        g.fillStyle(
            this.shade(this.hairColor, 25)
        );

        g.fillEllipse(
            x - 5,
            bodyY - 77,
            13,
            5
        );

        this.drawAccessories(
            g,
            x,
            bodyY,
            back
        );
    }

    drawAccessories(g, x, y, back = false) {
        switch (this.type.id) {
            case 'student':
                g.fillStyle(0x95643d);

                g.fillRoundedRect(
                    back ? x - 12 : x - 19,
                    y - 46,
                    back ? 24 : 10,
                    23,
                    5
                );
                break;

            case 'sporty':
                g.fillStyle(0xffffff);

                g.fillRoundedRect(
                    x - 14,
                    y - 76,
                    28,
                    5,
                    2
                );
                break;

            case 'fashionista':
                g.fillStyle(0xd26ca0);

                g.fillRoundedRect(
                    x + 12,
                    y - 37,
                    12,
                    17,
                    4
                );
                break;

            case 'tourist':
                g.fillStyle(0x363636);

                g.fillRoundedRect(
                    x - 8,
                    y - 43,
                    16,
                    12,
                    3
                );

                g.fillStyle(0x9dc8dd);

                g.fillCircle(
                    x,
                    y - 37,
                    4
                );
                break;

            case 'geek':
                if (!back) {
                    g.lineStyle(2, 0x353535);

                    g.strokeRoundedRect(
                        x - 10,
                        y - 69,
                        9,
                        8,
                        2
                    );

                    g.strokeRoundedRect(
                        x + 1,
                        y - 69,
                        9,
                        8,
                        2
                    );

                    g.lineBetween(
                        x - 1,
                        y - 65,
                        x + 1,
                        y - 65
                    );
                }
                break;

            case 'clubber':
                g.lineStyle(4, 0x454545);

                g.strokeEllipse(
                    x,
                    y - 72,
                    29,
                    22
                );

                g.fillStyle(0x454545);

                g.fillRoundedRect(
                    x - 17,
                    y - 68,
                    6,
                    13,
                    3
                );

                g.fillRoundedRect(
                    x + 11,
                    y - 68,
                    6,
                    13,
                    3
                );
                break;

            case 'celebrity':
                if (!back) {
                    g.fillStyle(0x292929);

                    g.fillRoundedRect(
                        x - 11,
                        y - 69,
                        22,
                        8,
                        3
                    );
                }
                break;

            case 'tycoon':
                g.fillStyle(0x68452c);

                g.fillRoundedRect(
                    x + 12,
                    y - 27,
                    18,
                    16,
                    3
                );
                break;

            case 'royal':
                g.fillStyle(0xffd34e);

                g.fillPoints([
                    { x: x - 13, y: y - 76 },
                    { x: x - 15, y: y - 90 },
                    { x: x - 6, y: y - 84 },
                    { x: x, y: y - 94 },
                    { x: x + 6, y: y - 84 },
                    { x: x + 15, y: y - 90 },
                    { x: x + 13, y: y - 76 }
                ], true);
                break;
        }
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
            this.basket.length < this.maxPurchases &&
            product.sellPrice <= this.getRemainingBudget()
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
        this.state = state;
        this.label.setText(icon);
    }

    drawBasket() {
        if (!this.basket.length) return;

        const g = this.graphics;

        const x = this.position.x + 17;
        const y = this.position.y - 14;

        // Basket shadow
        g.fillStyle(0x000000, 0.12);
        g.fillEllipse(x, y + 13, 20, 6);

        // Handle
        g.lineStyle(2, 0x68452c);

        g.strokeRoundedRect(
            x - 6,
            y - 14,
            12,
            16,
            4
        );

        // Basket
        g.fillStyle(0x9b5136);

        g.fillRoundedRect(
            x - 11,
            y - 4,
            22,
            16,
            3
        );

        g.fillStyle(0xd17b50);

        g.fillRoundedRect(
            x - 9,
            y - 3,
            18,
            12,
            2
        );

        g.lineStyle(1, 0x9b5136);

        for (let i = -6; i <= 6; i += 4) {
            g.lineBetween(
                x + i,
                y,
                x + i,
                y + 8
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
                x - 9 + i * 5,
                y - 9,
                5,
                9,
                1
            );
        }
    }

    draw() {
        if (!this.active) return;

        const x = this.position.x;
        const y = this.position.y;

        const depth =
            (y / 16 + 0.01) * 100;

        const frame = this.walking
            ? this.walkFrame
            : 0;

        this.sprite
            .setTexture(this.getTextureKey(frame))
            .setPosition(x, y + 5)
            .setDepth(depth);

        this.graphics.clear();

        this.graphics.setPosition(0, 0);

        this.graphics.setDepth(depth + 0.5);

        this.drawBasket();

        this.label
            .setPosition(x, y - 95)
            .setDepth(depth + 1);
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

                this.sprite.setFlipX(
                    target.x < this.position.x
                );

                const moved = await new Promise(
                    resolve => {
                        this.resolveMovement = resolve;

                        this.scene.tweens.add({
                            targets: this.position,

                            x: target.x,
                            y: target.y,

                            duration: 260,
                            ease: 'Linear',

                            onUpdate: () => {
                                if (!this.active) return;

                                this.walkFrame =
                                    Math.floor(
                                        this.scene.time.now / 45
                                    ) % WALK_FRAMES;

                                this.draw();
                            },

                            onComplete: () => {
                                this.resolveMovement = null;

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
            this.walkFrame = 0;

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

        this.sprite.destroy();
        this.graphics.destroy();
        this.label.destroy();
    }
}