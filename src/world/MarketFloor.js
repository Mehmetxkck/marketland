import { GameConfig } from '../config/GameConfig.js';

import {
    toIso,
    getEntrance
} from '../utils/Isometric.js';

import {
    syncFloorTiles
} from '../systems/FloorTileSystem.js';

import FloorTileRenderer
    from '../visuals/FloorTileRenderer.js';

export default class MarketFloor {
    constructor(scene) {
        this.scene = scene;

        this.graphics = scene.add.graphics();
        this.graphics.setDepth(-2);

        this.entranceGraphics = scene.add.graphics();
        this.entranceGraphics.setDepth(-1.9);

        this.tileRenderer =
            new FloorTileRenderer(this);

        this.draw();
    }

    polygon(points, color, alpha = 1) {
        this.graphics.fillStyle(color, alpha);
        this.graphics.fillPoints(points, true);
    }

    rectangle(x, y, w, h, color, alpha = 1) {
        this.polygon([
            toIso(x, y),
            toIso(x + w, y),
            toIso(x + w, y + h),
            toIso(x, y + h)
        ], color, alpha);
    }

    draw() {
        this.graphics.clear();
        this.entranceGraphics.clear();

        syncFloorTiles();

        this.drawFoundation();

        this.tileRenderer.begin();
        this.drawTiles();
        this.tileRenderer.end();

        this.drawEntrance();
    }

    drawFoundation() {
        const w = GameConfig.mapWidth;
        const h = GameConfig.mapHeight;

        const left = toIso(0, h);
        const bottom = toIso(w, h);
        const right = toIso(w, 0);

        const thickness = 9;

        this.polygon([
            left,
            bottom,
            { x: bottom.x, y: bottom.y + thickness },
            { x: left.x, y: left.y + thickness }
        ], 0xb1b7b4);

        this.polygon([
            bottom,
            right,
            { x: right.x, y: right.y + thickness },
            { x: bottom.x, y: bottom.y + thickness }
        ], 0x959f9f);
    }

    drawTiles() {
        for (let y = 0; y < GameConfig.mapHeight; y += 2) {
            for (let x = 0; x < GameConfig.mapWidth; x += 2) {
                this.tileRenderer.draw(
                    x,
                    y,
                    Math.min(2, GameConfig.mapWidth - x),
                    Math.min(2, GameConfig.mapHeight - y)
                );
            }
        }
    }

    drawEntrance() {
        const g = this.entranceGraphics;
        const { x, y } = getEntrance();

        const points = [
            toIso(x + .06, y + .06),
            toIso(x + .94, y + .06),
            toIso(x + .94, y + .94),
            toIso(x + .06, y + .94)
        ];

        g.fillStyle(0x78959d, 1);
        g.fillPoints(points, true);

        g.lineStyle(1, 0xd5e4e5, .55);

        for (let i = 1; i < 9; i++) {
            const a = toIso(x + .14, y + i / 10);
            const b = toIso(x + .86, y + i / 10);

            g.lineBetween(a.x, a.y, b.x, b.y);
        }
    }

    destroy() {
        this.tileRenderer.destroy();
        this.entranceGraphics.destroy();
        this.graphics.destroy();
    }
}
