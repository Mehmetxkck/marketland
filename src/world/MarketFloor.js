import {
    installFloorTileDebug
} from '../visuals/FloorTileDebug.js';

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

        this.tileRenderer =
            new FloorTileRenderer(this);

        this.draw();
        installFloorTileDebug(scene);
    }

    polygon(points, color, alpha = 1) {
        this.graphics.fillStyle(color, alpha);
        this.graphics.fillPoints(points, true);
    }

    rectangle(x, y, width, height, color, alpha = 1) {
        this.polygon([
            toIso(x, y),
            toIso(x + width, y),
            toIso(x + width, y + height),
            toIso(x, y + height)
        ], color, alpha);
    }

    draw() {
        this.graphics.clear();

        syncFloorTiles();

        this.drawFoundation();
        this.drawTiles();
        this.drawEntrance();
    }

    drawFoundation() {
        const g = this.graphics;

        const w = GameConfig.mapWidth;
        const h = GameConfig.mapHeight;

        const left = toIso(0, h);
        const bottom = toIso(w, h);
        const right = toIso(w, 0);

        const thickness = 9;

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
        ], 0xb1b7b4);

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
        ], 0x959f9f);

        g.lineStyle(2, 0xf9faf6);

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
        for (
            let y = 0;
            y < GameConfig.mapHeight;
            y += 2
        ) {
            for (
                let x = 0;
                x < GameConfig.mapWidth;
                x += 2
            ) {
                const w = Math.min(
                    2,
                    GameConfig.mapWidth - x
                );

                const h = Math.min(
                    2,
                    GameConfig.mapHeight - y
                );

                this.tileRenderer.draw(
                    x, y, w, h
                );
            }
        }
    }

    drawEntrance() {
        const g = this.graphics;

        const entrance = getEntrance();

        const x = entrance.x;
        const y = entrance.y;

        this.rectangle(
            x + .06,
            y + .06,
            .88,
            .88,
            0x78959d
        );

        this.rectangle(
            x + .12,
            y + .12,
            .76,
            .76,
            0x96b0b6
        );

        for (let i = 1; i < 9; i++) {
            const a = toIso(
                x + .14,
                y + i / 10
            );

            const b = toIso(
                x + .86,
                y + i / 10
            );

            g.lineStyle(1, 0xd5e4e5, .45);

            g.lineBetween(
                a.x,
                a.y,
                b.x,
                b.y
            );
        }
    }

    destroy() {
        this.graphics.destroy();
    }
}
