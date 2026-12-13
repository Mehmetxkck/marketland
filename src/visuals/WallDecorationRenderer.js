// ML10.2

/* ML10.1 */

// ML999

// ML998
import {sizes998} from '../config/Catalog998.js';
import { wallLayout } from '../systems/WallLayout.js';
import { GameConfig } from '../config/GameConfig.js';
import { toIso } from '../utils/Isometric.js';

import {
    getWallDecorationTexture
} from './WallDecorationAssets.js';

const DecorationSizes = {
    ...sizes998,
    painting: {
        width: 62,
        height: 112,
        elevation: 24
    },

    luxuryPainting: {
        width: 63,
        height: 112,
        elevation: 24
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

    fit998(sprite,item,position=this.getPosition(item)) {
        const size=DecorationSizes[item.type];
        const maxWidth = Math.min(
            size.width,
            item.width * GameConfig.tileWidth / 2
        );

        if(size.tall999){
            const ref='original-shelf-bottle-display-0';
            const img=sprite.scene?.textures?.exists(ref) ? sprite.scene.textures.get(ref).getSourceImage() : null;
            const cabin=/^wall998_w(15|16|4[7-9]|5[0-3])$/.test(item.type);
            const height=(img?GameConfig.tileWidth*1.5*img.height/img.width:size.height)*(cabin?.7:1);
            sprite.setOrigin(.5,1);
            const width=Math.min(maxWidth,height*.26);
            sprite.setScale(width/sprite.width,height/sprite.height);
            sprite.setPosition(position.x,position.y);
            sprite.setFlipX(item.side==='left');
            return;
        }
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

        this.fit998(sprite,item,position);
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








