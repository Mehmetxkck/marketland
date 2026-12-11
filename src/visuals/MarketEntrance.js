import { wallLayout } from '../systems/WallLayout.js';
import { GameConfig } from '../config/GameConfig.js';

import {
    toIso,
    getEntrance
} from '../utils/Isometric.js';

import MarketWalls from '../world/MarketWalls.js';

export default class MarketEntrance {
    constructor(scene) {
        this.scene = scene;

        this.graphics = scene.add.graphics();

        this.graphics.setDepth(-0.8);

        this.matGraphics = scene.add.graphics();
        this.matGraphics.setDepth(-0.7);

        this.progress = 0;
        this.target = 0;

        this.lastProgress = -1;

        this.update = this.update.bind(this);

        scene.events.on(
            'update',
            this.update
        );

        scene.events.once(
            'shutdown',
            () => this.destroy()
        );

        this.draw();
    }

    drawEntranceMat() {
        const g = this.matGraphics;
        const door = wallLayout.door;

        if (!g) return;

        g.clear();

        const point = (along, depth) =>
            door.side === 'right'
                ? toIso(door.position + along, depth)
                : toIso(depth, door.position + along);

        const polygon = (a, b, c, d, color) => {
            g.fillStyle(color, 1);

            g.fillPoints([
                point(a, c),
                point(b, c),
                point(b, d),
                point(a, d)
            ], true);
        };

        const width = door.width;

        polygon(0, width, 0.04, 0.8, 0x526e7c);

        polygon(
            0.06,
            width - 0.06,
            0.10,
            0.74,
            0x7896a4
        );

        g.lineStyle(1, 0xadc1c9, 0.8);

        for (let i = 0.12; i < width - 0.08; i += 0.12) {
            const a = point(i, 0.12);
            const b = point(i, 0.72);

            g.lineBetween(a.x, a.y, b.x, b.y);
        }
    }

    point(x, height) {
        const door = wallLayout.door;

        const p = door.side === 'right'
            ? toIso(door.position + x, 0)
            : toIso(0, door.position + x);

        return {
            x: p.x,
            y: p.y - height
        };
    }

    panel(
        from,
        to,
        bottom,
        top,
        color,
        alpha = 1
    ) {
        const points = [
            this.point(from, bottom),
            this.point(to, bottom),
            this.point(to, top),
            this.point(from, top)
        ];

        this.graphics.fillStyle(
            color,
            alpha
        );

        this.graphics.fillPoints(
            points,
            true
        );
    }

    line(a, b, color, width = 1) {
        this.graphics.lineStyle(
            width,
            color
        );

        this.graphics.lineBetween(
            a.x,
            a.y,
            b.x,
            b.y
        );
    }

    normalizedPoint(x, height) {
        return this.point(
            x * wallLayout.door.width,
            height
        );
    }

    normalizedPanel(from, to, bottom, top, color, alpha = 1) {
        const width = wallLayout.door.width;

        return this.panel(
            from * width,
            to * width,
            bottom,
            top,
            color,
            alpha
        );
    }

    drawGlass(from, to) {
        if (to - from < 0.025) {
            return;
        }

        this.normalizedPanel(
            from,
            to,
            3,
            100,
            0x6d8794
        );

        const inset = Math.min(
            0.035,
            (to - from) / 4
        );

        this.normalizedPanel(
            from + inset,
            to - inset,
            7,
            95,
            0xb4dce8,
            0.9
        );

        this.normalizedPanel(
            from + inset,
            to - inset,
            61,
            95,
            0xe2f4f7,
            0.7
        );

        this.line(
            this.normalizedPoint(from, 50),
            this.normalizedPoint(to, 50),
            0xeef5f5,
            2
        );

        this.line(
            this.normalizedPoint(from, 4),
            this.normalizedPoint(from, 98),
            0xf4f7f6,
            2
        );

        this.line(
            this.normalizedPoint(to, 4),
            this.normalizedPoint(to, 98),
            0x597582,
            2
        );
    }

    draw() {
        const g = this.graphics;

        g.clear();

        // Door frame.
        this.normalizedPanel(
            -0.08,
            1.08,
            0,
            110,
            0x536d7c
        );

        // Door opening.
        this.normalizedPanel(
            0.03,
            0.97,
            0,
            102,
            0xc8d9dc
        );

        // Threshold.
        this.normalizedPanel(
            0.03,
            0.97,
            0,
            4,
            0xb3bfc0
        );

        // Sliding glass panels.
        const opening =
            this.progress * 0.42;

        this.drawGlass(
            0.03,
            0.5 - opening
        );

        this.drawGlass(
            0.5 + opening,
            0.97
        );

        // Left frame.
        this.normalizedPanel(
            -0.08,
            0.03,
            0,
            110,
            0xe1e9eb
        );

        // Right frame.
        this.normalizedPanel(
            0.97,
            1.08,
            0,
            110,
            0xe1e9eb
        );

        // Top automatic-door mechanism.
        this.normalizedPanel(
            -0.08,
            1.08,
            102,
            110,
            0x839aa6
        );

        this.line(
            this.normalizedPoint(-0.08, 110),
            this.normalizedPoint(1.08, 110),
            0xffffff,
            2
        );

        // Door sensor.
        const sensor = this.normalizedPoint(
            0.5,
            106
        );

        g.fillStyle(
            this.progress > 0.1
                ? 0x73dc4b
                : 0x435d6c
        );

        g.fillCircle(
            sensor.x,
            sensor.y,
            2.5
        );
    }

    update(time, delta) {
        const door = wallLayout.door;

        const center = door.side === 'right'
            ? toIso(door.position + door.width / 2, 0)
            : toIso(0, door.position + door.width / 2);

        const customers =
            this.scene.customerSystem
                ?.customers ?? [];

        const nearby = customers.some(
            customer => {
                if (
                    !customer.active ||
                    !customer.position
                ) {
                    return false;
                }

                const dx =
                    customer.position.x -
                    center.x;

                const dy =
                    customer.position.y -
                    center.y;

                return (
                    dx * dx + dy * dy <
                    64 * 64
                );
            }
        );

        this.target = nearby ? 1 : 0;

        const step = Math.min(
            1,
            delta / 220
        );

        this.progress += (
            this.target - this.progress
        ) * step;

        if (
            Math.abs(
                this.target - this.progress
            ) < 0.01
        ) {
            this.progress = this.target;
        }

        if (
            Math.abs(
                this.progress -
                this.lastProgress
            ) > 0.005
        ) {
            this.lastProgress =
                this.progress;

            this.draw();
        }
    }

    destroy() {
        this.scene.events.off(
            'update',
            this.update
        );

        this.matGraphics?.destroy();
        this.matGraphics = null;

        this.graphics?.destroy();

        this.graphics = null;
    }
}

export function installMarketEntrance() {
    if (
        MarketWalls.prototype
            .originalEntranceInstalled
    ) {
        return;
    }

    MarketWalls.prototype
        .originalEntranceInstalled = true;

    const originalDraw =
        MarketWalls.prototype.draw;

    MarketWalls.prototype.draw =
        function (...args) {

            const result =
                originalDraw.apply(
                    this,
                    args
                );

            if (!this.scene.marketEntrance) {
                this.scene.marketEntrance =
                    new MarketEntrance(
                        this.scene
                    );

                this.scene.events.once(
                    'shutdown',
                    () => {
                        this.scene.marketEntrance =
                            null;
                    }
                );
            } else {
                this.scene.marketEntrance.draw();
            }

            return result;
        };
}