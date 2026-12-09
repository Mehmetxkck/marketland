import { GameConfig } from '../config/GameConfig.js';

import { toIso } from '../utils/Isometric.js';

export default class MarketWalls {
    constructor(scene) {
        this.scene = scene;

        this.graphics = scene.add.graphics();

        this.graphics.setDepth(-1);

        this.draw();
    }

    drawWall(start, end, color) {
        const g = this.graphics;
        const h = GameConfig.wallHeight;

        // Main wall
        g.fillStyle(color);

        g.fillPoints([
            start,
            end,
            {
                x: end.x,
                y: end.y - h
            },
            {
                x: start.x,
                y: start.y - h
            }
        ], true);

        // Lower wall section
        g.fillStyle(0xc5d9e8);

        g.fillPoints([
            start,
            end,
            {
                x: end.x,
                y: end.y - 28
            },
            {
                x: start.x,
                y: start.y - 28
            }
        ], true);

        // Baseboard
        g.lineStyle(5, 0x7696aa);

        g.lineBetween(
            start.x,
            start.y - 4,
            end.x,
            end.y - 4
        );

        // Decorative stripe
        g.lineStyle(4, 0x6fa9cc);

        g.lineBetween(
            start.x,
            start.y - 30,
            end.x,
            end.y - 30
        );

        // Upper edge
        g.lineStyle(4, 0xb6a68d);

        g.lineBetween(
            start.x,
            start.y - h,
            end.x,
            end.y - h
        );

        g.lineStyle(2, 0xffffff, 0.7);

        g.lineBetween(
            start.x,
            start.y - h + 3,
            end.x,
            end.y - h + 3
        );

        // Vertical edges
        g.lineStyle(2, 0x9cabb5);

        g.lineBetween(
            start.x,
            start.y,
            start.x,
            start.y - h
        );

        g.lineBetween(
            end.x,
            end.y,
            end.x,
            end.y - h
        );
    }

    drawWindow(x, y, direction) {
        const g = this.graphics;

        const start = toIso(x, y);

        const end = direction === 'right'
            ? toIso(x + 2, y)
            : toIso(x, y + 2);

        const top = 82;
        const bottom = 40;

        const points = [
            {
                x: start.x,
                y: start.y - top
            },
            {
                x: end.x,
                y: end.y - top
            },
            {
                x: end.x,
                y: end.y - bottom
            },
            {
                x: start.x,
                y: start.y - bottom
            }
        ];

        g.fillStyle(0x9dcee8);
        g.fillPoints(points, true);

        g.lineStyle(4, 0xf9f3e4);
        g.strokePoints(points, true);

        const middleX =
            (start.x + end.x) / 2;

        const middleY =
            (start.y + end.y) / 2;

        g.lineStyle(3, 0xf9f3e4);

        g.lineBetween(
            middleX,
            middleY - top,
            middleX,
            middleY - bottom
        );

        g.lineBetween(
            start.x,
            start.y - 61,
            end.x,
            end.y - 61
        );

        g.lineStyle(2, 0xffffff, 0.45);

        g.lineBetween(
            start.x + (end.x - start.x) * 0.15,
            start.y - 75,
            start.x + (end.x - start.x) * 0.35,
            start.y - 54
        );
    }

    draw() {
        this.graphics.clear();

        const {
            mapWidth,
            mapHeight,
            colors
        } = GameConfig;

        const origin = toIso(0, 0);

        const right = toIso(mapWidth, 0);

        const left = toIso(0, mapHeight);

        this.drawWall(
            origin,
            right,
            colors.wall
        );

        this.drawWall(
            origin,
            left,
            colors.wallSide
        );

        for (
            let x = 2;
            x + 2 < mapWidth;
            x += 4
        ) {
            this.drawWindow(x, 0, 'right');
        }

        for (
            let y = 2;
            y + 2 < mapHeight;
            y += 4
        ) {
            this.drawWindow(0, y, 'left');
        }
    }

    destroy() {
        this.graphics.destroy();
    }
}