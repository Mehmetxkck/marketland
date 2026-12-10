import { toIso } from '../utils/Isometric.js';

import {
    getFloorTileId,
    getFloorTile
} from '../systems/FloorTileSystem.js';

import {
    getFloorTileTexture
} from './FloorTileAssets.js';

export default class FloorTileRenderer {
    constructor(floor) {
        this.floor = floor;
        this.scene = floor.scene;
        this.graphics = floor.graphics;

        this.sprites = new Map();
        this.activeKeys = new Set();

        this.scene.events.once('shutdown', () => {
            this.destroy();
        });
    }

    begin() {
        this.activeKeys.clear();
    }

    draw(x, y, w, h) {
        const column = x / 2;
        const row = y / 2;

        const id = getFloorTileId(column, row);
        const data = getFloorTile(column, row);

        if (!data) return;

        const key = `${column},${row}`;

        const points = [
            toIso(x, y),
            toIso(x + w, y),
            toIso(x + w, y + h),
            toIso(x, y + h)
        ];

        this.floor.polygon(points, data.color);

        const texture = getFloorTileTexture(id);

        if (!this.scene.textures.exists(texture)) {
            this.graphics.lineStyle(
                1, 0x929b95, .8
            );

            this.graphics.strokePoints(
                points, true
            );

            return;
        }

        this.activeKeys.add(key);

        const xs = points.map(p => p.x);
        const ys = points.map(p => p.y);

        const minX = Math.min(...xs);
        const maxX = Math.max(...xs);

        const minY = Math.min(...ys);
        const maxY = Math.max(...ys);

        let sprite = this.sprites.get(key);

        if (!sprite) {
            sprite = this.scene.add.image(
                minX,
                minY,
                texture
            );

            this.sprites.set(key, sprite);
        }

        if (sprite.texture.key !== texture) {
            sprite.setTexture(texture);
        }

        sprite.setOrigin(0, 0);

        sprite.setPosition(
            minX,
            minY
        );

        sprite.setDisplaySize(
            maxX - minX,
            maxY - minY
        );

        sprite.setDepth(
            this.graphics.depth + .01
        );

        sprite.setVisible(true);
    }

    end() {
        for (const [key, sprite] of this.sprites) {
            if (!this.activeKeys.has(key)) {
                sprite.destroy();
                this.sprites.delete(key);
            }
        }
    }

    destroy() {
        for (const sprite of this.sprites.values()) {
            sprite.destroy();
        }

        this.sprites.clear();
        this.activeKeys.clear();
    }
}
