import { GameConfig } from '../config/GameConfig.js';
import { toIso } from '../utils/Isometric.js';

export default class MarketWalls {
    constructor(scene) {
        this.scene = scene;

        this.graphics = scene.add.graphics();

        this.graphics.setDepth(-1);

        this.draw();
    }

    interpolate(start, end, amount) {
        return {
            x: start.x + (end.x - start.x) * amount,
            y: start.y + (end.y - start.y) * amount
        };
    }

    wallPoint(start, end, amount, height) {
        const point = this.interpolate(
            start,
            end,
            amount
        );

        return {
            x: point.x,
            y: point.y - height
        };
    }

    panel(
        start,
        end,
        from,
        to,
        bottom,
        top,
        color,
        alpha = 1
    ) {
        const points = [
            this.wallPoint(start, end, from, bottom),
            this.wallPoint(start, end, to, bottom),
            this.wallPoint(start, end, to, top),
            this.wallPoint(start, end, from, top)
        ];

        this.graphics.fillStyle(color, alpha);
        this.graphics.fillPoints(points, true);

        return points;
    }

    horizontalLine(start, end, height, color, width = 1) {
        const g = this.graphics;

        g.lineStyle(width, color);

        g.lineBetween(
            start.x,
            start.y - height,
            end.x,
            end.y - height
        );
    }

    drawWall(start, end, color, length) {
        const g = this.graphics;

        const h = GameConfig.wallHeight;

        // Main wall
        this.panel(
            start, end,
            0, 1,
            0, h,
            color
        );

        // Lower wooden wall
        this.panel(
            start, end,
            0, 1,
            0, 30,
            0xc3a178
        );

        // Individual wooden panels
        for (let i = 0; i < length * 2; i++) {
            const from = i / (length * 2);
            const to = (i + 1) / (length * 2);

            this.panel(
                start,
                end,
                from + 0.002,
                to - 0.002,
                5,
                26,
                i % 2 === 0
                    ? 0xd6b58c
                    : 0xcba77d
            );
        }

        // Wall shadow
        this.panel(
            start, end,
            0, 1,
            h - 12, h,
            0x74624c,
            0.1
        );

        // Baseboard
        this.horizontalLine(
            start, end,
            3,
            0x806044,
            6
        );

        // Decorative wooden trim
        this.horizontalLine(
            start, end,
            29,
            0x987047,
            5
        );

        this.horizontalLine(
            start, end,
            32,
            0xe9cda5,
            2
        );

        // Upper wall trim
        this.horizontalLine(
            start, end,
            h,
            0x9d805d,
            6
        );

        this.horizontalLine(
            start, end,
            h + 2,
            0xe9d4b2,
            2
        );

        // Vertical structural edges
        g.lineStyle(4, 0xa48b6c);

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

        const top = GameConfig.wallHeight - 16;
        const bottom = 40;

        // Window shadow
        this.panel(
            start, end,
            0, 1,
            bottom - 4,
            top + 2,
            0x665746,
            0.3
        );

        // Wooden outer frame
        this.panel(
            start, end,
            0, 1,
            bottom,
            top,
            0xa98155
        );

        // Inner glass
        this.panel(
            start, end,
            0.06, 0.94,
            bottom + 4,
            top - 4,
            0x8dc8e4
        );

        // Sky reflection
        this.panel(
            start, end,
            0.06, 0.94,
            bottom + 22,
            top - 4,
            0xb8e1f0
        );

        // Window divisions
        const middle = this.interpolate(
            start,
            end,
            0.5
        );

        g.lineStyle(4, 0xfff1d7);

        g.lineBetween(
            middle.x,
            middle.y - bottom - 3,
            middle.x,
            middle.y - top + 3
        );

        const middleHeight =
            (top + bottom) / 2;

        this.horizontalLine(
            start,
            end,
            middleHeight,
            0xfff1d7,
            3
        );

        // Glass reflections
        for (const offset of [0.15, 0.6]) {
            const a = this.wallPoint(
                start,
                end,
                offset,
                top - 8
            );

            const b = this.wallPoint(
                start,
                end,
                offset + 0.15,
                bottom + 8
            );

            g.lineStyle(2, 0xffffff, 0.45);

            g.lineBetween(
                a.x, a.y,
                b.x, b.y
            );
        }

        // Window sill
        this.horizontalLine(
            start,
            end,
            bottom - 2,
            0x795a3d,
            6
        );

        this.horizontalLine(
            start,
            end,
            bottom + 1,
            0xe6c59b,
            3
        );
    }

    draw() {
        this.graphics.clear();

        const {
            mapWidth,
            mapHeight
        } = GameConfig;

        const origin = toIso(0, 0);
        const right = toIso(mapWidth, 0);
        const left = toIso(0, mapHeight);

        this.drawWall(
            origin,
            right,
            0xfff2dc,
            mapWidth
        );

        this.drawWall(
            origin,
            left,
            0xe8d9c3,
            mapHeight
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