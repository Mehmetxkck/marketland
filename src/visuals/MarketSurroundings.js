import { GameConfig } from '../config/GameConfig.js';
import { toIso, getEntrance } from '../utils/Isometric.js';

export default class MarketSurroundings {
    constructor(scene) {
        this.scene = scene;

        this.graphics = scene.add.graphics();
        this.graphics.setDepth(-3);

        this.scene.events.once('shutdown', () => {
            this.graphics.destroy();
        });
    }

    polygon(points, color, alpha = 1) {
        this.graphics.fillStyle(color, alpha);
        this.graphics.fillPoints(points, true);
    }

    rectangle(x, y, w, h, color) {
        this.polygon([
            toIso(x, y),
            toIso(x + w, y),
            toIso(x + w, y + h),
            toIso(x, y + h)
        ], color);
    }

    drawPavementTile(x, y) {
        const colors = [
            0xe6ded1,
            0xded5c8,
            0xece4d8,
            0xd6ccbe
        ];

        const index =
            Math.abs(x * 7 + y * 13) % colors.length;

        const points = [
            toIso(x, y),
            toIso(x + 1, y),
            toIso(x + 1, y + 1),
            toIso(x, y + 1)
        ];

        this.polygon(points, colors[index]);

        this.graphics.lineStyle(
            0.7, 0xbcb3a6, 0.8
        );

        this.graphics.strokePoints(points, true);
    }

    drawSidewalk() {
        const w = GameConfig.mapWidth;
        const h = GameConfig.mapHeight;

        const padding = 2;

        for (let y = -padding; y < h + padding; y++) {
            for (let x = -padding; x < w + padding; x++) {

                const insideMarket =
                    x >= 0 && x < w &&
                    y >= 0 && y < h;

                if (insideMarket) continue;

                this.drawPavementTile(x, y);
            }
        }
    }

    drawCurb() {
        const w = GameConfig.mapWidth;
        const h = GameConfig.mapHeight;

        const points = [
            toIso(-2, -2),
            toIso(w + 2, -2),
            toIso(w + 2, h + 2),
            toIso(-2, h + 2)
        ];

        this.graphics.lineStyle(4, 0xaaa99f, 1);
        this.graphics.strokePoints(points, true);

        this.graphics.lineStyle(1.5, 0xf0eee5, 1);
        this.graphics.strokePoints(points, true);
    }

    drawEntrancePath() {
        const entrance = getEntrance();

        const rightWall = entrance.y === 0;

        for (let i = 2; i <= 4; i++) {
            for (let j = 0; j < 2; j++) {

                const x = rightWall
                    ? entrance.x + j
                    : -i;

                const y = rightWall
                    ? -i
                    : entrance.y + j;

                this.drawPavementTile(x, y);
            }
        }
    }

    drawPlanter(x, y, w = 1.5, h = 0.65) {
        const height = 12;

        const base = [
            toIso(x, y),
            toIso(x + w, y),
            toIso(x + w, y + h),
            toIso(x, y + h)
        ];

        const top = base.map(p => ({
            x: p.x,
            y: p.y - height
        }));

        // Shadow
        this.polygon(
            base.map(p => ({
                x: p.x + 3,
                y: p.y + 3
            })),
            0x000000,
            0.14
        );

        // Wooden planter sides
        this.polygon([
            base[1], base[2], top[2], top[1]
        ], 0x896343);

        this.polygon([
            base[2], base[3], top[3], top[2]
        ], 0xa98055);

        // Top surface
        this.polygon(top, 0x65472d);

        this.graphics.lineStyle(2, 0xb99469, 1);
        this.graphics.strokePoints(top, true);

        const flowerColors = [
            0xf26d86,
            0xffd34e,
            0xfff2df,
            0xe95a55
        ];

        for (let i = 0; i < 7; i++) {
            const p = toIso(
                x + 0.15 + i * (w - 0.3) / 6,
                y + h / 2
            );

            const py = p.y - height - 4;

            // Leaves
            this.graphics.fillStyle(0x397e31, 1);
            this.graphics.fillEllipse(
                p.x, py + 2, 13, 9
            );

            this.graphics.fillStyle(0x70b545, 1);
            this.graphics.fillEllipse(
                p.x - 2, py, 9, 7
            );

            // Flower petals
            const color =
                flowerColors[i % flowerColors.length];

            this.graphics.fillStyle(color, 1);

            for (let j = 0; j < 5; j++) {
                const angle = j * Math.PI * 2 / 5;

                this.graphics.fillCircle(
                    p.x + Math.cos(angle) * 2.7,
                    py - 3 + Math.sin(angle) * 2.7,
                    2.4
                );
            }

            this.graphics.fillStyle(0xffdc62, 1);
            this.graphics.fillCircle(p.x, py - 3, 1.8);
        }
    }

    drawPlanters() {
        const w = GameConfig.mapWidth;
        const h = GameConfig.mapHeight;

        for (let x = 0.5; x + 1.5 <= w; x += 4) {
            this.drawPlanter(x, h + 0.8);
        }

        for (let y = 0.5; y + 1.5 <= h; y += 4) {
            this.drawPlanter(w + 0.8, y, 0.65, 1.5);
        }
    }

    draw() {
        this.graphics.clear();

        this.drawSidewalk();
        this.drawEntrancePath();
        this.drawCurb();
        this.drawPlanters();
    }
}
