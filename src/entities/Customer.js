import Phaser from 'phaser';

import { toIso } from '../utils/Isometric.js';

import {
    CustomerData,
    generateBudget
} from '../data/CustomerData.js';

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

        this.maxPurchases =
            customerType.maxPurchases;

        this.state = 'entering';
        this.basket = [];

        this.active = true;
        this.happiness = 100;

        this.shirtColor = customerType.color;

        this.graphics = scene.add.graphics();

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
            Math.floor(this.budget * (0.5 + this.happiness / 200)) - this.getBasketTotal()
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

    draw() {
        const g = this.graphics;

        const x = this.position.x;
        const y = this.position.y;

        g.clear();

        // Shadow
        g.fillStyle(0x000000, 0.18);
        g.fillEllipse(x, y, 27, 12);

        // Legs
        g.fillStyle(0x39475c);
        g.fillRoundedRect(
            x - 9, y - 23, 8, 21, 3
        );
        g.fillRoundedRect(
            x + 1, y - 23, 8, 21, 3
        );

        // Shoes
        g.fillStyle(0x292929);
        g.fillEllipse(x - 5, y - 2, 11, 6);
        g.fillEllipse(x + 6, y - 2, 11, 6);

        // Body
        g.fillStyle(this.shirtColor);

        g.fillRoundedRect(
            x - 13, y - 46, 26, 28, 7
        );

        // Arms
        g.fillStyle(0xf1c49b);

        g.fillRoundedRect(
            x - 17, y - 43, 7, 20, 3
        );

        g.fillRoundedRect(
            x + 10, y - 43, 7, 20, 3
        );

        // Head
        g.fillStyle(0xf1c49b);

        g.fillCircle(x, y - 56, 13);

        // Hair
        g.fillStyle(0x523a28);

        g.fillEllipse(
            x, y - 65, 25, 12
        );

        // Eyes
        g.fillStyle(0x292929);

        g.fillCircle(x - 4, y - 57, 1.5);
        g.fillCircle(x + 4, y - 57, 1.5);

        // Mouth
        g.lineStyle(1.5, 0x955c46);

        g.beginPath();
        g.moveTo(x - 3, y - 51);
        g.lineTo(x + 3, y - 51);
        g.strokePath();

        this.drawAccessories(g, x, y);

        // Shopping basket
        if (this.basket.length > 0) {
            g.fillStyle(0xb84d3c);

            g.fillRoundedRect(
                x + 10, y - 23, 18, 13, 3
            );

            g.lineStyle(2, 0x63402b);

            g.strokeRoundedRect(
                x + 13, y - 28, 12, 10, 3
            );

            const visibleProducts = Math.min(
                this.basket.length,
                3
            );

            const colors = [
                0xf4d34e,
                0x76b64a,
                0x71aee0
            ];

            for (
                let i = 0;
                i < visibleProducts;
                i++
            ) {
                g.fillStyle(colors[i]);

                g.fillRect(
                    x + 12 + i * 5,
                    y - 25,
                    5,
                    7
                );
            }
        }

        const depth =
            (this.position.y / 16 + 0.01) * 100;

        this.graphics.setDepth(depth);

        this.label
            .setPosition(x, y - 83)
            .setDepth(depth + 1);
    }

    drawAccessories(g, x, y) {
        switch (this.type.id) {
            case 'student':
                g.fillStyle(0x815b3e);

                g.fillRoundedRect(
                    x - 17, y - 44, 9, 23, 3
                );
                break;

            case 'sporty':
                g.fillStyle(0xffffff);

                g.fillRect(
                    x - 12, y - 62, 24, 4
                );
                break;

            case 'fashionista':
                g.fillStyle(0xd58ab8);

                g.fillRoundedRect(
                    x - 21, y - 25, 13, 15, 4
                );
                break;

            case 'tourist':
                g.fillStyle(0xd3ad6a);

                g.fillEllipse(
                    x, y - 66, 34, 9
                );

                g.fillRoundedRect(
                    x - 10, y - 76, 20, 13, 5
                );
                break;

            case 'clubber':
                g.lineStyle(4, 0x333333);

                g.strokeCircle(
                    x, y - 60, 12
                );

                g.fillStyle(0x333333);

                g.fillCircle(
                    x - 12, y - 55, 4
                );

                g.fillCircle(
                    x + 12, y - 55, 4
                );
                break;

            case 'geek':
            case 'celebrity':
                g.fillStyle(0x222222);

                g.fillRoundedRect(
                    x - 10, y - 60, 9, 6, 2
                );

                g.fillRoundedRect(
                    x + 1, y - 60, 9, 6, 2
                );

                g.fillRect(
                    x - 2, y - 58, 4, 2
                );
                break;

            case 'tycoon':
                g.fillStyle(0xffffff);

                g.fillTriangle(
                    x - 5, y - 45,
                    x + 5, y - 45,
                    x, y - 29
                );

                g.fillStyle(0x9c3030);

                g.fillTriangle(
                    x - 2, y - 42,
                    x + 2, y - 42,
                    x, y - 30
                );
                break;

            case 'royal':
                g.fillStyle(0xf4ce45);

                g.fillRect(
                    x - 11, y - 74, 22, 7
                );

                g.fillTriangle(
                    x - 11, y - 74,
                    x - 6, y - 84,
                    x - 1, y - 74
                );

                g.fillTriangle(
                    x - 5, y - 74,
                    x, y - 86,
                    x + 5, y - 74
                );

                g.fillTriangle(
                    x + 1, y - 74,
                    x + 6, y - 84,
                    x + 11, y - 74
                );
                break;
        }
    }

    async moveAlong(path) {
        if (!path || !this.active) {
            return false;
        }

        for (const tile of path.slice(1)) {
            if (!this.active) {
                return false;
            }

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

            await new Promise(resolve => {
                this.scene.tweens.add({
                    targets: this.position,

                    x: target.x,
                    y: target.y,

                    duration: 260,
                    ease: 'Linear',

                    onUpdate: () => {
                        this.draw();
                    },

                    onComplete: () => {
                        this.gridX = tile.x;
                        this.gridY = tile.y;

                        resolve();
                    }
                });
            });
        }

        return true;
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
        this.active = false;

        this.scene.tweens.killTweensOf(
            this.position
        );

        this.graphics.destroy();
        this.label.destroy();
    }
}