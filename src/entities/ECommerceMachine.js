import Phaser from "phaser";
import {
    ECommerceConfig
} from '../config/ECommerceConfig.js';

import {
    toIso
} from '../utils/Isometric.js';



export default class ECommerceMachine {
    constructor(scene, x, y, rotation = 0) {
        this.scene = scene;

        this.type = 'ecommerce';

        this.data = ECommerceConfig.machine;

        this.gridX = x;
        this.gridY = y;

        this.rotation = rotation;

        this.width = rotation % 2
            ? this.data.height
            : this.data.width;

        this.height = rotation % 2
            ? this.data.width
            : this.data.height;

        this.stock = 0;

        this.active = true;

        this.orders = [];

        this.totalSales = 0;
        this.completedOrders = 0;

        this.lastOrderTime = scene.time.now;

        this.graphics = scene.add.graphics();

        this.label = scene.add.text(
            0,
            0,
            '',
            {
                fontFamily: 'Arial',
                fontSize: '12px',
                fontStyle: 'bold',
                color: '#ffffff',
                backgroundColor: '#245a78',
                padding: {
                    x: 6,
                    y: 3
                }
            }
        ).setOrigin(0.5);

        this.draw();
    }

    polygon(points, color) {
        this.graphics.fillStyle(color, 1);

        this.graphics.fillPoints(
            points,
            true
        );

        this.graphics.lineStyle(
            1,
            0x34495e,
            0.8
        );

        this.graphics.strokePoints(
            points,
            true
        );
    }

    box(x, y, width, depth, height, color, elevation = 0) {
        const a = toIso(x, y);

        const b = toIso(
            x + width,
            y
        );

        const c = toIso(
            x + width,
            y + depth
        );

        const d = toIso(
            x,
            y + depth
        );

        const shift = (point, amount) => ({
            x: point.x,
            y: point.y - amount
        });

        const dark = Phaser.Display.Color
            .IntegerToColor(color)
            .darken(25)
            .color;

        const medium = Phaser.Display.Color
            .IntegerToColor(color)
            .darken(12)
            .color;

        this.polygon([
            shift(d, elevation),
            shift(c, elevation),
            shift(c, elevation + height),
            shift(d, elevation + height)
        ], medium);

        this.polygon([
            shift(b, elevation),
            shift(c, elevation),
            shift(c, elevation + height),
            shift(b, elevation + height)
        ], dark);

        this.polygon([
            shift(a, elevation + height),
            shift(b, elevation + height),
            shift(c, elevation + height),
            shift(d, elevation + height)
        ], color);
    }

    isWorking() {
        return this.orders.some(
            order => order.status === 'preparing'
        );
    }

    draw() {
        if (!this.active) return;

        this.graphics.clear();

        const x = this.gridX;
        const y = this.gridY;

        // Machine base
        this.box(
            x,
            y,
            this.width,
            this.height,
            8,
            0x526d7b
        );

        // Main desk
        this.box(
            x + 0.08,
            y + 0.08,
            this.width - 0.16,
            this.height - 0.16,
            38,
            0x479dc7,
            8
        );

        // Counter surface
        this.box(
            x + 0.04,
            y + 0.04,
            this.width - 0.08,
            this.height - 0.08,
            5,
            0xd4e5ed,
            46
        );

        const center = toIso(
            x + this.width / 2,
            y + this.height / 2
        );

        const screenX = center.x - 8;
        const screenY = center.y - 85;

        // Monitor stand
        this.graphics.fillStyle(0x34495e);

        this.graphics.fillRect(
            screenX - 4,
            screenY + 20,
            8,
            13
        );

        this.graphics.fillRoundedRect(
            screenX - 15,
            screenY + 31,
            30,
            5,
            2
        );

        // Monitor frame
        this.graphics.fillStyle(0x263746);

        this.graphics.fillRoundedRect(
            screenX - 25,
            screenY - 12,
            50,
            36,
            5
        );

        // Screen
        this.graphics.fillStyle(
            this.isWorking()
                ? 0x62df92
                : 0x80d7ff
        );

        this.graphics.fillRoundedRect(
            screenX - 21,
            screenY - 8,
            42,
            27,
            3
        );

        // Screen interface
        this.graphics.fillStyle(0xffffff, 0.8);

        this.graphics.fillRect(
            screenX - 17,
            screenY - 4,
            34,
            4
        );

        for (let i = 0; i < 3; i++) {
            this.graphics.fillRect(
                screenX - 17,
                screenY + 3 + i * 5,
                20 + i * 3,
                2
            );
        }

        // Keyboard
        this.graphics.fillStyle(0x34495e);

        this.graphics.fillRoundedRect(
            center.x - 27,
            center.y - 46,
            34,
            11,
            3
        );

        this.graphics.fillStyle(0xb8c8d0);

        for (let row = 0; row < 2; row++) {
            for (let col = 0; col < 7; col++) {
                this.graphics.fillRect(
                    center.x - 24 + col * 4,
                    center.y - 43 + row * 4,
                    3,
                    2
                );
            }
        }

        // Package
        this.box(
            x + this.width - 0.48,
            y + this.height - 0.48,
            0.36,
            0.36,
            17,
            0xcba16b,
            51
        );

        // Status indicator
        const pulse =
            Math.sin(this.scene.time.now / 150) > 0;

        this.graphics.fillStyle(
            this.isWorking()
                ? pulse
                    ? 0x62ef73
                    : 0x2e9c45
                : 0xffd65a
        );

        this.graphics.fillCircle(
            screenX + 18,
            screenY + 21,
            2
        );

        this.graphics.setDepth(
            (
                x + y +
                this.width +
                this.height
            ) * 100
        );

        this.label.setPosition(
            center.x,
            center.y - 115
        );

        this.label.setDepth(100001);

        this.updateLabel();
    }

    updateLabel() {
        if (!this.active) return;

        const pending = this.orders.filter(
            order => order.status === 'pending'
        ).length;

        const ready = this.orders.filter(
            order => order.status === 'ready'
        ).length;

        if (ready > 0) {
            this.label.setText(
                `✓ ${ready} Ready`
            );

            this.label.setBackgroundColor(
                '#438b35'
            );

        } else if (this.isWorking()) {
            this.label.setText('📦 Preparing');

            this.label.setBackgroundColor(
                '#245a78'
            );

        } else {
            this.label.setText(
                `💻 ${pending} Orders`
            );

            this.label.setBackgroundColor(
                '#245a78'
            );
        }
    }

    destroy() {
        this.active = false;

        this.graphics.destroy();

        this.label.destroy();
    }
}