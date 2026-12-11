import { wallLayout } from '../systems/WallLayout.js';
import { GameConfig } from '../config/GameConfig.js';
import { toIso } from '../utils/Isometric.js';

import {
    getWallDecorationTexture
} from './WallDecorationAssets.js';

const DecorationSizes = {
    painting: {
        width: 44,
        height: 70,
        elevation: 48
    },

    luxuryPainting: {
        width: 53,
        height: 68,
        elevation: 50
    },

    clock: {
        width: 32,
        height: 42,
        elevation: 100
    },

    wallLamp: {
        width: 30,
        height: 38,
        elevation: 104
    }
};

export default class WallDecorationRenderer {
    constructor(scene) {
        this.scene = scene;

        this.graphics = scene.add.graphics();
        this.graphics.setDepth(5);

        this.sprites = new Map();

        scene.events.once('shutdown', () => {
            for (const sprite of this.sprites.values()) {
                sprite.destroy();
            }

            this.sprites.clear();
            this.graphics.destroy();
        });
    }

    getPosition(item) {
        const position =
            item.position + item.width / 2;

        return item.side === 'right'
            ? toIso(position, 0)
            : toIso(0, position);
    }

    drawDecoration(item) {
        const texture =
            getWallDecorationTexture(item.type);

        if (!this.scene.textures.exists(texture)) {
            return;
        }

        const size = DecorationSizes[item.type];

        if (!size) return;

        const position = this.getPosition(item);

        let sprite = this.sprites.get(item.id);

        if (!sprite) {
            sprite = this.scene.add.image(
                position.x,
                position.y,
                texture
            );

            this.sprites.set(item.id, sprite);
        }

        if (sprite.texture.key !== texture) {
            sprite.setTexture(texture);
        }

        const maxWidth = Math.min(
            size.width,
            item.width * GameConfig.tileWidth / 2
        );

        const scale = Math.min(
            maxWidth / sprite.width,
            size.height / sprite.height
        );

        const renderedHeight =
            sprite.height * scale;

        const elevation = Math.min(
            size.elevation,
            GameConfig.wallHeight - renderedHeight - 8
        );

        sprite.setOrigin(0.5, 1);
        sprite.setScale(scale);

        sprite.setPosition(
            position.x,
            position.y - elevation
        );

        sprite.setFlipX(item.side === 'left');

        sprite.setDepth(
            this.graphics.depth + 0.01
        );

        sprite.setVisible(true);
    }

    draw() {
        this.graphics.clear();

        const decorations =
            wallLayout.decorations ?? [];

        const activeIds = new Set(
            decorations.map(item => item.id)
        );

        for (const [id, sprite] of this.sprites) {
            if (!activeIds.has(id)) {
                sprite.destroy();
                this.sprites.delete(id);
            }
        }

        for (const item of decorations) {
            this.drawDecoration(item);
        }
    }
}
