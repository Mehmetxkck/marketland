import Phaser from 'phaser';

import { GameConfig } from '../config/GameConfig.js';
import { ProductData } from '../data/ProductData.js';

import Furniture from '../entities/Furniture.js';
import Customer from '../entities/Customer.js';

import { toIso } from '../utils/Isometric.js';

import './nostalgia.css';

const palettes = {
    shelf: [0xe85c42, 0xf4cf58, 0x73b950, 0x66a8d9],
    bakery: [0xe5b365, 0xc18a46, 0xf3d79b],
    fruit: [0xe85042, 0xf6c544, 0x75b746],
    vegetables: [0x579e36, 0x91c74b, 0xe3a043],
    meat: [0xce6666, 0xe7a0a0, 0xa84444],
    fish: [0x78b9d8, 0xb8d9e7, 0x668eaa],
    dairy: [0xffffff, 0x8bc7ed, 0xf0e5bc],
    snacks: [0xe8b447, 0xd65b43, 0x8fc74d],
    chocolate: [0x754a30, 0xc78b50, 0x9d6b42],
    coffee: [0x785039, 0xc99b65, 0x543929],
    cereal: [0xe3a93d, 0xf0d05b, 0xd57e39],
    flowers: [0xe47ca7, 0xf6d75b, 0xab7bd8],
    toys: [0x74b8df, 0xe87878, 0xf4cc54],
    electronics: [0x536779, 0x9daab3, 0x374956],
    fridge: [0x74b8df, 0x83c658, 0xe87757],
    frozen: [0xb9e2f3, 0x7ab8d5, 0xffffff]
};

function shade(color, amount) {
    const c = Phaser.Display.Color.IntegerToColor(color);

    return Phaser.Display.Color.GetColor(
        Phaser.Math.Clamp(c.red + amount, 0, 255),
        Phaser.Math.Clamp(c.green + amount, 0, 255),
        Phaser.Math.Clamp(c.blue + amount, 0, 255)
    );
}

function polygon(graphics, points, color, alpha = 1) {
    graphics.fillStyle(color, alpha);
    graphics.fillPoints(points, true);
}

function drawProduct(graphics, x, y, color, size = 10) {
    graphics.fillStyle(0x000000, 0.12);
    graphics.fillEllipse(x + 1, y + 2, size + 3, 5);

    graphics.fillStyle(color);
    graphics.fillRoundedRect(
        x - size / 2,
        y - size * 1.4,
        size,
        size * 1.4,
        2
    );

    graphics.fillStyle(shade(color, 45));
    graphics.fillRect(
        x - size / 2 + 1,
        y - size * 1.4 + 2,
        2,
        size
    );

    graphics.fillStyle(0xffffff, 0.8);
    graphics.fillRect(
        x - size / 2 + 2,
        y - size * 0.8,
        size - 4,
        4
    );
}

function drawFruit(graphics, x, y, color) {
    graphics.fillStyle(0x000000, 0.15);
    graphics.fillEllipse(x + 1, y + 3, 12, 5);

    graphics.fillStyle(color);
    graphics.fillCircle(x, y, 6);

    graphics.fillStyle(shade(color, 45));
    graphics.fillCircle(x - 2, y - 2, 2);

    graphics.lineStyle(2, 0x568137);
    graphics.lineBetween(x, y - 5, x + 2, y - 8);
}

export function installVisualUpgrade() {
    if (Furniture.prototype.marketVisualInstalled) {
        return;
    }

    Furniture.prototype.marketVisualInstalled = true;

    const originalDraw = Furniture.prototype.draw;

    Furniture.prototype.draw = function () {
        if (!ProductData[this.type]) {
            return originalDraw.call(this);
        }

        const g = this.graphics;
        const x = this.gridX;
        const y = this.gridY;
        const w = this.width;
        const h = this.height;

        const center = toIso(
            x + w / 2,
            y + h / 2
        );

        const colors =
            palettes[this.type] ?? palettes.shelf;

        const height = this.data.visualHeight;

        const capacity = Math.max(
            1,
            this.data.capacity
        );

        const ratio = Phaser.Math.Clamp(
            this.stock / capacity,
            0,
            1
        );

        g.clear();

        g.fillStyle(0x000000, 0.13);
        g.fillEllipse(
            center.x + 5,
            center.y + 5,
            90,
            28
        );

        this.box(
            x, y, w, h,
            7,
            0x8f7755
        );

        const isCounter = [
            'fruit',
            'vegetables',
            'meat',
            'fish',
            'frozen',
            'flowers'
        ].includes(this.type);

        const isFridge = [
            'fridge',
            'dairy'
        ].includes(this.type);

        if (isCounter) {
            this.box(
                x + 0.04,
                y + 0.04,
                w - 0.08,
                h - 0.08,
                height - 8,
                this.data.color,
                7
            );

            const count = Math.ceil(ratio * 12);

            for (let i = 0; i < count; i++) {
                const col = i % 4;
                const row = Math.floor(i / 4);

                const px =
                    center.x - 22 + col * 13;

                const py =
                    center.y - height +
                    5 + row * 9;

                drawFruit(
                    g,
                    px,
                    py,
                    colors[i % colors.length]
                );
            }
        } else {
            const shelfColor = isFridge
                ? 0xb9d9e5
                : this.data.color;

            this.box(
                x + 0.05,
                y + 0.05,
                w - 0.1,
                h - 0.1,
                height,
                shade(shelfColor, -20),
                7
            );

            const levels = 3;

            for (let row = 0; row < levels; row++) {
                const elevation =
                    10 + row * (height - 12) / levels;

                this.box(
                    x + 0.03,
                    y + 0.03,
                    w - 0.06,
                    h - 0.06,
                    4,
                    shade(shelfColor, 25),
                    elevation
                );

                const count = Math.ceil(ratio * 12);

                for (let col = 0; col < 4; col++) {
                    const index = row * 4 + col;

                    if (index >= count) continue;

                    drawProduct(
                        g,
                        center.x - 23 + col * 15,
                        center.y - elevation - 5,
                        colors[index % colors.length],
                        11
                    );
                }
            }

            this.box(
                x,
                y,
                w,
                h,
                5,
                shade(shelfColor, 35),
                height + 5
            );

            if (isFridge) {
                g.fillStyle(0xdaf4ff, 0.18);

                g.fillRoundedRect(
                    center.x - 32,
                    center.y - height,
                    64,
                    height - 8,
                    4
                );

                g.lineStyle(2, 0xffffff, 0.65);

                g.lineBetween(
                    center.x - 23,
                    center.y - height + 8,
                    center.x - 23,
                    center.y - 16
                );
            }
        }

        g.setDepth(
            (x + y + w + h) * 100
        );

        this.stockLabel
            .setPosition(
                center.x,
                center.y - height - 18
            )
            .setText(
                `${this.stock}/${this.data.capacity}`
            )
            .setVisible(true)
            .setDepth(100001)
            .setColor(
                this.stock > 0
                    ? '#ffffff'
                    : '#ff6666'
            );
    };

    installCustomerAnimation();
}

function installCustomerAnimation() {
    const originalDraw = Customer.prototype.draw;

    Customer.prototype.draw = function () {
        originalDraw.call(this);

        if (!this.graphics || !this.active) return;

        const moving = this.scene.tweens.isTweening(
            this.position
        );

        if (moving) {
            this.graphics.y =
                Math.sin(
                    this.scene.time.now / 65
                ) * 1.6;
        } else {
            this.graphics.y = 0;
        }
    };

    const originalMove = Customer.prototype.moveAlong;

    Customer.prototype.moveAlong = async function (...args) {
        try {
            return await originalMove.apply(this, args);
        } finally {
            if (this.active && this.graphics) {
                this.graphics.y = 0;
            }
        }
    };
}

export default class VisualUpgrade {
    constructor(scene) {
        this.scene = scene;

        this.environment = scene.add.graphics();
        this.environment.setDepth(-1000);

        this.drawEnvironment();

        this.createTitle();
        this.setupMenuIcons();
        this.setupSalesEffects();

        this.lastMapSize = this.getMapSize();

        scene.time.addEvent({
            delay: 500,
            loop: true,
            callback: () => this.update()
        });
    }

    getMapSize() {
        return `${GameConfig.mapWidth}x${GameConfig.mapHeight}`;
    }

    drawEnvironment() {
        const g = this.environment;

        g.clear();

        const w = GameConfig.mapWidth;
        const h = GameConfig.mapHeight;

        for (let y = -5; y < h + 5; y++) {
            for (let x = -5; x < w + 5; x++) {
                if (
                    x >= 0 && x < w &&
                    y >= 0 && y < h
                ) {
                    continue;
                }

                const points = [
                    toIso(x, y),
                    toIso(x + 1, y),
                    toIso(x + 1, y + 1),
                    toIso(x, y + 1)
                ];

                const grassColors = [
                    0x91bb70,
                    0x9ac47a,
                    0x89b568,
                    0x95bf73
                ];

                const index =
                    Math.abs(x * 7 + y * 13) % 4;

                polygon(
                    g,
                    points,
                    grassColors[index]
                );

                if (y === h && x >= 0 && x < w) {
                    polygon(
                        g,
                        points,
                        0xc9c6b8
                    );

                    g.lineStyle(1, 0xb1afa3);
                    g.strokePoints(points, true);
                }

                if (
                    Math.abs(x * 13 + y * 17) % 11 === 0 &&
                    y !== h
                ) {
                    const center = toIso(
                        x + 0.5,
                        y + 0.5
                    );

                    g.fillStyle(0x6d9e4e);

                    g.fillEllipse(
                        center.x,
                        center.y,
                        13,
                        6
                    );
                }
            }
        }

        const entrance = toIso(6, h + 1);

        g.fillStyle(0x777b7c);

        g.fillEllipse(
            entrance.x,
            entrance.y,
            110,
            30
        );

        g.lineStyle(2, 0xffffff, 0.7);

        g.lineBetween(
            entrance.x - 25,
            entrance.y,
            entrance.x + 25,
            entrance.y
        );
    }

    createTitle() {
        this.title =
            document.createElement('div');

        this.title.id = 'market-visual-title';

        document.body.appendChild(this.title);

        this.updateTitle();
    }

    updateTitle() {
        const open =
            this.scene.checkoutSystem.marketOpen;

        const building =
            this.scene.buildSystem.active;

        this.title.textContent = building
            ? '🔨 Renovating Market'
            : open
                ? '● Market Open'
                : '● Market Closed';

        this.title.style.color = building
            ? '#805025'
            : open
                ? '#43862b'
                : '#b94a40';
    }

    setupMenuIcons() {
        this.icons = {
            'shop-button': '🛒',
            'products-button': '📦',
            'decorate-button': '🪴',
            'build-button': '🔨',
            'quests-button': '📋',
            'friends-button': '👥',
            'advertising-button': '📢',
            'save-game-button': '💾'
        };

        this.decorateButtons();
    }

    decorateButtons() {
        for (const [id, icon] of Object.entries(this.icons)) {
            const button = document.getElementById(id);

            if (!button) continue;

            if (button.querySelector('.market-menu-icon')) {
                continue;
            }

            const label = button.textContent
                .replace(icon, '')
                .trim();

            button.replaceChildren();

            const iconElement =
                document.createElement('span');

            iconElement.className = 'market-menu-icon';
            iconElement.textContent = icon;

            const labelElement =
                document.createElement('span');

            labelElement.className = 'market-menu-label';
            labelElement.textContent = label;

            button.append(iconElement, labelElement);
        }
    }

    setupSalesEffects() {
        const customers = this.scene.customerSystem;

        const originalPayment =
            customers.processPayment.bind(customers);

        customers.processPayment = (...args) => {
            const before = customers.totalSales;

            const result = originalPayment(...args);

            const earned =
                customers.totalSales - before;

            if (earned > 0) {
                const customer = args[0];

                if (customer?.position) {
                    this.spawnCoins(
                        customer.position.x,
                        customer.position.y - 45,
                        earned
                    );
                }
            }

            return result;
        };
    }

    spawnCoins(x, y, amount) {
        const count = Math.min(
            8,
            Math.max(3, Math.ceil(amount / 30))
        );

        for (let i = 0; i < count; i++) {
            const coin = this.scene.add.graphics();

            coin.fillStyle(0xb37b21);
            coin.fillCircle(0, 2, 7);

            coin.fillStyle(0xffd34e);
            coin.fillCircle(0, 0, 7);

            coin.lineStyle(1.5, 0xfff0a2);
            coin.strokeCircle(0, 0, 5);

            coin.setPosition(x, y);
            coin.setDepth(200000);

            this.scene.tweens.add({
                targets: coin,
                x: x + Phaser.Math.Between(-40, 40),
                y: y - Phaser.Math.Between(45, 90),
                alpha: 0,
                duration: 800,
                delay: i * 45,
                ease: 'Quad.Out',
                onComplete: () => coin.destroy()
            });
        }
    }

    update() {
        this.updateTitle();

        this.decorateButtons();

        const size = this.getMapSize();

        if (size !== this.lastMapSize) {
            this.lastMapSize = size;
            this.drawEnvironment();
        }
    }
}