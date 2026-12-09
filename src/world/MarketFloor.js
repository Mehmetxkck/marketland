import { GameConfig } from '../config/GameConfig.js';

import {
    toIso,
    getTilePoints,
    getEntrance
} from '../utils/Isometric.js';

export default class MarketFloor {
    constructor(scene) {
        this.scene = scene;
        this.graphics = scene.add.graphics();

        this.graphics.setDepth(-2);

        this.draw();
    }

    polygon(points, color, alpha = 1) {
        this.graphics.fillStyle(color, alpha);
        this.graphics.fillPoints(points, true);
    }

    draw() {
        this.graphics.clear();

        this.drawFoundation();
        this.drawTiles();
        this.drawEntrance();
    }

    drawFoundation() {
        const g = this.graphics;

        const width = GameConfig.mapWidth;
        const height = GameConfig.mapHeight;

        const left = toIso(0, height);
        const bottom = toIso(width, height);
        const right = toIso(width, 0);

        const thickness = 15;

        this.polygon([
            left,
            bottom,
            {
                x: bottom.x,
                y: bottom.y + thickness
            },
            {
                x: left.x,
                y: left.y + thickness
            }
        ], 0xb39b79);

        this.polygon([
            bottom,
            right,
            {
                x: right.x,
                y: right.y + thickness
            },
            {
                x: bottom.x,
                y: bottom.y + thickness
            }
        ], 0x927b60);

        g.lineStyle(3, 0x6d5944, 0.5);

        g.lineBetween(
            left.x,
            left.y + thickness,
            bottom.x,
            bottom.y + thickness
        );

        g.lineBetween(
            bottom.x,
            bottom.y + thickness,
            right.x,
            right.y + thickness
        );

        g.lineStyle(2, 0xfff2d7, 0.8);

        g.lineBetween(
            left.x,
            left.y,
            bottom.x,
            bottom.y
        );

        g.lineBetween(
            bottom.x,
            bottom.y,
            right.x,
            right.y
        );
    }

    drawTiles() {
        const g = this.graphics;

        const {
            mapWidth,
            mapHeight
        } = GameConfig;

        const lightColors = [
            0xf7edda,
            0xf4e9d5,
            0xf8efdf
        ];

        const darkColors = [
            0xe6d8c0,
            0xe9dbc5,
            0xe4d6bd
        ];

        for (let y = 0; y < mapHeight; y++) {
            for (let x = 0; x < mapWidth; x++) {
                const points = getTilePoints(x, y);

                const variation =
                    (x * 17 + y * 13) % 3;

                const color =
                    (x + y) % 2 === 0
                        ? lightColors[variation]
                        : darkColors[variation];

                this.polygon(points, color);

                g.lineStyle(1, 0xbeb098, 0.7);
                g.strokePoints(points, true);

                g.lineStyle(1, 0xffffff, 0.6);

                g.lineBetween(
                    points[0].x,
                    points[0].y,
                    points[1].x,
                    points[1].y
                );

                g.lineBetween(
                    points[0].x,
                    points[0].y,
                    points[3].x,
                    points[3].y
                );

                g.lineStyle(1, 0x96866e, 0.25);

                g.lineBetween(
                    points[1].x,
                    points[1].y,
                    points[2].x,
                    points[2].y
                );

                g.lineBetween(
                    points[2].x,
                    points[2].y,
                    points[3].x,
                    points[3].y
                );

                this.drawTileTexture(x, y);

                if (x === 0 || y === 0) {
                    this.polygon(
                        points,
                        0x625443,
                        0.08
                    );
                }
            }
        }
    }

    drawTileTexture(x, y) {
        const g = this.graphics;

        for (let i = 0; i < 4; i++) {
            const offsetX =
                ((x * 19 + y * 7 + i * 23) % 70) / 100;

            const offsetY =
                ((x * 11 + y * 29 + i * 17) % 70) / 100;

            const point = toIso(
                x + 0.15 + offsetX,
                y + 0.15 + offsetY
            );

            g.fillStyle(0x99866a, 0.07);

            g.fillCircle(
                point.x,
                point.y,
                0.7
            );
        }
    }

    drawEntrance() {
        const g = this.graphics;

        const entrance = getEntrance();

        const points = [
            toIso(entrance.x + 0.08, entrance.y + 0.08),
            toIso(entrance.x + 0.92, entrance.y + 0.08),
            toIso(entrance.x + 0.92, entrance.y + 0.92),
            toIso(entrance.x + 0.08, entrance.y + 0.92)
        ];

        this.polygon(points, 0x39774c);

        g.lineStyle(2, 0x285639);
        g.strokePoints(points, true);

        for (let i = 1; i < 8; i++) {
            const offset = i / 10;

            const start = toIso(
                entrance.x + 0.1,
                entrance.y + offset
            );

            const end = toIso(
                entrance.x + 0.9,
                entrance.y + offset
            );

            g.lineStyle(1, 0x8db58a, 0.35);

            g.lineBetween(
                start.x,
                start.y,
                end.x,
                end.y
            );
        }

        const arrow = [
            [0.5, 0.18],
            [0.23, 0.48],
            [0.39, 0.48],
            [0.39, 0.78],
            [0.61, 0.78],
            [0.61, 0.48],
            [0.77, 0.48]
        ].map(([x, y]) =>
            toIso(
                entrance.x + x,
                entrance.y + y
            )
        );

        this.polygon(
            arrow,
            0xf8f2dd,
            0.95
        );
    }

    destroy() {
        this.graphics.destroy();
    }
}