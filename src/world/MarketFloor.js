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

        const thickness = 12;

        g.fillStyle(0xa48d6d);

        g.fillPoints([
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
        ], true);

        g.fillStyle(0x8e795d);

        g.fillPoints([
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
        ], true);
    }

    drawTiles() {
        const g = this.graphics;

        const {
            mapWidth,
            mapHeight,
            colors
        } = GameConfig;

        for (let y = 0; y < mapHeight; y++) {
            for (let x = 0; x < mapWidth; x++) {
                const points = getTilePoints(x, y);

                const color =
                    (x + y) % 2 === 0
                        ? colors.floorLight
                        : colors.floorDark;

                g.fillStyle(color, 1);
                g.fillPoints(points, true);

                g.lineStyle(
                    1,
                    colors.floorBorder,
                    0.8
                );

                g.strokePoints(points, true);

                g.lineStyle(
                    1,
                    0xffffff,
                    0.25
                );

                g.lineBetween(
                    points[0].x,
                    points[0].y,
                    points[1].x,
                    points[1].y
                );
            }
        }
    }

    drawEntrance() {
        const g = this.graphics;

        const entrance = getEntrance();

        const pos = toIso(
            entrance.x,
            entrance.y
        );

        g.fillStyle(0x428b46, 0.9);

        g.fillPoints([
            {
                x: pos.x,
                y: pos.y + 3
            },
            {
                x: pos.x + 26,
                y: pos.y + 16
            },
            {
                x: pos.x,
                y: pos.y + 29
            },
            {
                x: pos.x - 26,
                y: pos.y + 16
            }
        ], true);

        g.lineStyle(2, 0x9ed878);

        g.strokePoints([
            {
                x: pos.x,
                y: pos.y + 3
            },
            {
                x: pos.x + 26,
                y: pos.y + 16
            },
            {
                x: pos.x,
                y: pos.y + 29
            },
            {
                x: pos.x - 26,
                y: pos.y + 16
            }
        ], true);

        g.fillStyle(0xffffff, 0.85);

        g.fillPoints([
            {
                x: pos.x - 9,
                y: pos.y + 15
            },
            {
                x: pos.x + 3,
                y: pos.y + 9
            },
            {
                x: pos.x + 3,
                y: pos.y + 13
            },
            {
                x: pos.x + 12,
                y: pos.y + 13
            },
            {
                x: pos.x + 12,
                y: pos.y + 18
            },
            {
                x: pos.x + 3,
                y: pos.y + 18
            },
            {
                x: pos.x + 3,
                y: pos.y + 22
            }
        ], true);
    }

    destroy() {
        this.graphics.destroy();
    }
}