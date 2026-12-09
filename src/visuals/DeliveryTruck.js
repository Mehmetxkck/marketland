import { GameConfig } from '../config/GameConfig.js';

import { toIso } from '../utils/Isometric.js';

export default class DeliveryTruck {
    constructor(scene) {
        this.scene = scene;

        this.delivery = scene.delivery;

        this.gridX = -2;
        this.gridY = -5.5;

        this.lastState = '';
        this.previousReadyCount = 0;

        this.create();

        this.update(true);

        this.timer = scene.time.addEvent({
            delay: 250,
            loop: true,
            callback: () => this.update()
        });

        scene.events.once(
            'shutdown',
            () => this.destroy()
        );
    }

    create() {
        this.position = toIso(
            this.gridX,
            this.gridY
        );

        this.graphics =
            this.scene.add.graphics();

        this.graphics.setDepth(-0.5);

        this.logo = this.scene.add.text(
            0,
            0,
            'M',
            {
                fontFamily: 'Arial',
                fontSize: '29px',
                fontStyle: 'bold',
                color: '#2874ad',
                stroke: '#ffffff',
                strokeThickness: 3
            }
        );

        this.logo.setOrigin(0.5);
        this.logo.setDepth(-0.4);

        this.status = this.scene.add.text(
            0,
            0,
            '',
            {
                fontFamily: 'Arial',
                fontSize: '12px',
                fontStyle: 'bold',
                color: '#ffffff',
                backgroundColor: '#456c8b',
                padding: {
                    x: 8,
                    y: 5
                },
                stroke: '#253e4c',
                strokeThickness: 1
            }
        );

        this.status.setOrigin(0.5);
        this.status.setDepth(100010);

        this.hitArea = this.scene.add.zone(
            this.position.x,
            this.position.y - 30,
            165,
            105
        );

        this.hitArea.setDepth(100009);

        this.hitArea.setInteractive({
            useHandCursor: true
        });

        this.hitArea.on(
            'pointerover',
            () => {
                this.hovered = true;
                this.draw();
            }
        );

        this.hitArea.on(
            'pointerout',
            () => {
                this.hovered = false;
                this.draw();
            }
        );

        this.hitArea.on(
            'pointerdown',
            (pointer, x, y, event) => {
                event?.stopPropagation();

                if (pointer.button !== 0) {
                    return;
                }

                this.openDeliveries();
            }
        );

        this.draw();
    }

    polygon(points, color, alpha = 1) {
        this.graphics.fillStyle(color, alpha);

        this.graphics.fillPoints(
            points.map(([x, y]) => ({
                x: this.position.x + x,
                y: this.position.y + y
            })),
            true
        );
    }

    ellipse(x, y, width, height, color, alpha = 1) {
        this.graphics.fillStyle(color, alpha);

        this.graphics.fillEllipse(
            this.position.x + x,
            this.position.y + y,
            width,
            height
        );
    }

    circle(x, y, radius, color, alpha = 1) {
        this.graphics.fillStyle(color, alpha);

        this.graphics.fillCircle(
            this.position.x + x,
            this.position.y + y,
            radius
        );
    }

    line(x1, y1, x2, y2, color, width = 1) {
        this.graphics.lineStyle(width, color);

        this.graphics.lineBetween(
            this.position.x + x1,
            this.position.y + y1,
            this.position.x + x2,
            this.position.y + y2
        );
    }

    wheel(x, y) {
        this.ellipse(
            x,
            y,
            23,
            28,
            0x292e32
        );

        this.ellipse(
            x,
            y,
            17,
            21,
            0x41484c
        );

        this.ellipse(
            x,
            y,
            12,
            15,
            0xb9c2c5
        );

        this.ellipse(
            x,
            y,
            6,
            8,
            0x69777c
        );

        for (let i = 0; i < 5; i++) {
            const angle = i * Math.PI * 2 / 5;

            this.circle(
                x + Math.cos(angle) * 4,
                y + Math.sin(angle) * 5,
                1,
                0x596367
            );
        }
    }

    draw() {
        const g = this.graphics;

        if (!g) return;

        g.clear();

        // Ground shadow.
        this.ellipse(
            0, 15,
            174, 47,
            0x26392a,
            0.23
        );

        // Hover highlight.
        if (this.hovered) {
            this.ellipse(
                0, 16,
                180, 53,
                0xffffff,
                0.18
            );

            g.lineStyle(2, 0xffef8c, 0.9);

            g.strokeEllipse(
                this.position.x,
                this.position.y + 16,
                180,
                53
            );
        }

        // Far wheels.
        this.wheel(45, -5);
        this.wheel(-43, 3);

        // Chassis.
        this.polygon([
            [-82, -5],
            [-52, 10],
            [75, -10],
            [45, -25]
        ], 0x40494e);

        this.polygon([
            [-52, 10],
            [75, -10],
            [75, 1],
            [-52, 21]
        ], 0x30383c);

        // Cargo box roof.
        this.polygon([
            [-30, -77],
            [46, -90],
            [78, -74],
            [2, -60]
        ], 0xffd56d);

        // Cargo box side.
        this.polygon([
            [2, -60],
            [78, -74],
            [78, -12],
            [2, 2]
        ], 0xefab38);

        // Cargo box front.
        this.polygon([
            [-30, -77],
            [2, -60],
            [2, 2],
            [-30, -15]
        ], 0xd78b25);

        // Cream-colored branding panel.
        this.polygon([
            [8, -54],
            [72, -66],
            [72, -21],
            [8, -9]
        ], 0xffedbd);

        // Blue branding stripe.
        this.polygon([
            [3, -14],
            [77, -28],
            [77, -20],
            [3, -6]
        ], 0x4b93c3);

        // Cargo box trim.
        this.line(
            2, -60,
            78, -74,
            0xffe5a0,
            3
        );

        this.line(
            2, 2,
            78, -12,
            0x9d6726,
            2
        );

        this.line(
            78, -74,
            78, -12,
            0xc4842d,
            2
        );

        // Driver cabin roof.
        this.polygon([
            [-75, -52],
            [-37, -60],
            [-8, -45],
            [-47, -36]
        ], 0xfffdf2);

        // Cabin front.
        this.polygon([
            [-75, -52],
            [-47, -36],
            [-47, 12],
            [-75, -3]
        ], 0xd8e0df);

        // Cabin side.
        this.polygon([
            [-47, -36],
            [-8, -45],
            [-8, 3],
            [-47, 12]
        ], 0xf5f6ed);

        // Front windshield.
        this.polygon([
            [-71, -47],
            [-51, -36],
            [-51, -15],
            [-71, -26]
        ], 0x759fac);

        // Windshield reflection.
        this.polygon([
            [-69, -45],
            [-53, -36],
            [-53, -29],
            [-69, -38]
        ], 0xcce8ed);

        // Side window.
        this.polygon([
            [-43, -33],
            [-14, -40],
            [-14, -18],
            [-43, -11]
        ], 0x82b3c5);

        this.polygon([
            [-41, -31],
            [-16, -37],
            [-16, -31],
            [-41, -25]
        ], 0xd7edf1);

        // Door outline.
        this.line(
            -11, -44,
            -11, 1,
            0xaebcbd
        );

        this.line(
            -44, -8,
            -44, 9,
            0xaebcbd
        );

        // Door handle.
        this.line(
            -21, -9,
            -14, -11,
            0x59696d,
            3
        );

        // Side mirror.
        this.line(
            -48, -28,
            -57, -30,
            0x4e5a60,
            3
        );

        this.ellipse(
            -59, -30,
            7, 12,
            0x5b7078
        );

        // Front grille.
        this.polygon([
            [-70, -17],
            [-52, -7],
            [-52, 2],
            [-70, -8]
        ], 0x56666d);

        for (let i = 0; i < 3; i++) {
            this.line(
                -68, -15 + i * 3,
                -54, -7 + i * 3,
                0xaebdc1
            );
        }

        // Headlights.
        this.ellipse(
            -72, -7,
            7, 9,
            0xffefb0
        );

        this.ellipse(
            -49, 5,
            7, 9,
            0xffefb0
        );

        // Front bumper.
        this.polygon([
            [-77, -2],
            [-48, 14],
            [-48, 20],
            [-77, 4]
        ], 0x7d8b91);

        // Near wheels.
        this.wheel(-30, 15);
        this.wheel(59, 0);

        // Rear light.
        this.ellipse(
            75, -9,
            5, 9,
            0xd84a39
        );

        // Marketland logo.
        this.logo.setPosition(
            this.position.x + 40,
            this.position.y - 38
        );

        this.logo.setRotation(-0.18);

        this.status.setPosition(
            this.position.x,
            this.position.y - 105
        );
    }

    openDeliveries() {
        const scene = this.scene;

        scene.placement?.cancel?.();

        scene.closeExtendedPanels?.();
        scene.closeExtraPanels?.();

        document.querySelector('#shop-panel')
            ?.classList.add('hidden');

        const ui = scene.productUI;

        if (!ui?.panel) {
            return;
        }

        ui.selectedItem = null;

        ui.panel.classList.remove('hidden');

        ui.refresh();

        const deliveryList =
            ui.panel.querySelector('#delivery-list');

        deliveryList?.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest'
        });
    }

    update(force = false) {
        const active =
            this.delivery.getActiveOrders().length;

        const ready =
            this.delivery.getReadyOrders().length;

        const state = `${active}:${ready}`;

        if (!force && state === this.lastState) {
            return;
        }

        if (ready > 0) {
            this.status.setText(
                `✓ ${ready} Delivery Ready`
            );

            this.status.setBackgroundColor(
                '#579e35'
            );
        } else if (active > 0) {
            this.status.setText(
                `🚚 ${active} Delivering`
            );

            this.status.setBackgroundColor(
                '#d59b32'
            );
        } else {
            this.status.setText(
                'Deliveries'
            );

            this.status.setBackgroundColor(
                '#456c8b'
            );
        }

        if (
            !force &&
            ready > this.previousReadyCount
        ) {
            this.playArrivalEffect();
        }

        this.previousReadyCount = ready;
        this.lastState = state;
    }

    playArrivalEffect() {
        this.scene.tweens.killTweensOf(
            this.status
        );

        this.status.setScale(1);

        this.scene.tweens.add({
            targets: this.status,
            scaleX: 1.18,
            scaleY: 1.18,
            duration: 220,
            yoyo: true,
            repeat: 2,
            ease: 'Sine.easeInOut'
        });

        const notification =
            this.scene.add.text(
                this.position.x,
                this.position.y - 125,
                '✓ Delivery arrived!',
                {
                    fontFamily: 'Arial',
                    fontSize: '17px',
                    fontStyle: 'bold',
                    color: '#b5ff79',
                    stroke: '#365c24',
                    strokeThickness: 4
                }
            );

        notification.setOrigin(0.5);
        notification.setDepth(100020);

        this.scene.tweens.add({
            targets: notification,
            y: notification.y - 55,
            alpha: 0,
            duration: 1800,
            onComplete: () => {
                notification.destroy();
            }
        });
    }

    destroy() {
        this.timer?.remove();

        if (this.status) {
            this.scene.tweens.killTweensOf(
                this.status
            );
        }

        this.graphics?.destroy();
        this.logo?.destroy();
        this.status?.destroy();
        this.hitArea?.destroy();

        this.graphics = null;
        this.logo = null;
        this.status = null;
        this.hitArea = null;
    }
}