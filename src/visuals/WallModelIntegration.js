// ML10.6

// ML10.2
import {frames102} from '../config/Surfaces102.js';
import MarketWalls from '../world/MarketWalls.js';
import MarketEntrance from './MarketEntrance.js';

import { GameConfig } from '../config/GameConfig.js';
import { wallLayout } from '../systems/WallLayout.js';
import { toIso } from '../utils/Isometric.js';

import { WallTextures } from './WallModelAssets.js';

const Models = {
    window: {
        width: 69,
        height: 79,
        elevation: 60
    },

    closedDoor: {
        width: 68,
        height: 173
    },

    openDoor: {
        width: 121,
        height: 174,
        frameWidth: 68
    }
};

function drawWindowModel(x, y, direction) {
    const scene = this.scene;
    const row=wallLayout.windows.find(v=>v.side===direction&&v.position===(direction==='right'?x:y));
    const spec=frames102[row?.model102];
    const texture=spec?.art?'ml102-'+spec.art:WallTextures.window;

    if (!scene.textures.exists(texture)) {
        return false;
    }

    if (!this.windowSprites) {
        this.windowSprites = [];
    }

    if (!this.windowCleanupInstalled) {
        this.windowCleanupInstalled = true;

        scene.events.once('shutdown', () => {
            this.windowSprites?.forEach(
                sprite => sprite.destroy()
            );

            this.windowSprites = [];
        });
    }

    const start = toIso(x, y);

    const end = direction === 'right'
        ? toIso(x + 1.8, y)
        : toIso(x, y + 1.8);

    const width=spec?.art?(spec.wide?61:spec.round?48:38):Math.abs(end.x-start.x);

    const scale = width / Models.window.width;

    const height=spec?.art?(spec.wide?58:spec.round?61:112):Models.window.height*scale;

    const left = Math.min(start.x, end.x);

    const bottom = Math.max(start.y, end.y)
        - Models.window.elevation;

    const sprite = scene.add.image(
        left,
        bottom - height,
        texture
    );

    if(spec?.art){
        const center=direction==='right'?toIso(x+1,0):toIso(0,y+1);
        sprite.setPosition(center.x-width/2,center.y-GameConfig.wallHeight/2-height/2);
    }
    sprite.setOrigin(0, 0);

    sprite.setDisplaySize(width, height);

    sprite.setFlipX(end.x < start.x);

    sprite.setDepth(
        this.graphics.depth + 0.05
    );

    this.windowSprites.push(sprite);

    return true;
}

function drawDoorModel(entrance) {
    const scene = entrance.scene;
    const door = wallLayout.door;

    const opened = entrance.progress > 0.5;
    if(scene.walls && Boolean(scene.walls.open106)!==opened){
      scene.walls.open106=opened;
      scene.walls.draw();
    }

    const spec=frames102[door.model102];
    const texture=spec?"ml102-"+(opened?spec.open:spec.art):opened
        ? WallTextures.doorOpen
        : WallTextures.doorClosed;

    if (!scene.textures.exists(texture)) {
        entrance.doorSprite?.setVisible(false);
        return false;
    }

    const start = entrance.point(0, 0);
    const end = entrance.point(door.width, 0);

    const frameWidth = Math.abs(
        end.x - start.x
    );

    const scale =
        frameWidth / Models.closedDoor.width;

    const model = opened
        ? Models.openDoor
        : Models.closedDoor;

    const modelWidth=spec?(opened&&!spec.slide?frameWidth*1.87:frameWidth):model.width*scale;
    const modelHeight=spec?GameConfig.wallHeight+GameConfig.tileHeight:model.height*scale;

    const left = Math.min(start.x, end.x);
    const bottom = Math.max(start.y, end.y);

    const flipped = end.x < start.x;

    const extraWidth = modelWidth - frameWidth;

    if (!entrance.doorSprite) {
        entrance.doorSprite = scene.add.image(
            0,
            0,
            texture
        );

        entrance.doorSprite.setOrigin(0, 0);
        entrance.doorSprite.setDepth(-0.79);
    }

    const sprite = entrance.doorSprite;

    if (sprite.texture.key !== texture) {
        sprite.setTexture(texture);
    }

    sprite.setFlipX(flipped);

    sprite.setDisplaySize(
        modelWidth,
        modelHeight
    );

    sprite.setPosition(
        left - (
            opened && !flipped
                ? extraWidth
                : 0
        ),
        bottom - modelHeight
    );

    sprite.setVisible(true);

    entrance.graphics.clear();

    return true;
}

export function installWallModels() {
    if (MarketWalls.prototype.wallModelsInstalled) {
        return;
    }

    MarketWalls.prototype.wallModelsInstalled = true;

    const originalWallDraw =
        MarketWalls.prototype.draw;

    const originalWindowDraw =
        MarketWalls.prototype.drawWindow;

    MarketWalls.prototype.draw = function (...args) {
        this.windowSprites?.forEach(
            sprite => sprite.destroy()
        );

        this.windowSprites = [];

        return originalWallDraw.apply(this, args);
    };

    MarketWalls.prototype.drawWindow =
        function (x, y, direction) {

            if (
                drawWindowModel.call(
                    this,
                    x,
                    y,
                    direction
                )
            ) {
                return;
            }

            return originalWindowDraw.call(
                this,
                x,
                y,
                direction
            );
        };

    const originalEntranceDraw =
        MarketEntrance.prototype.draw;

    MarketEntrance.prototype.draw = function (...args) {
        this.drawEntranceMat();

        if (drawDoorModel(this)) {
            return;
        }

        return originalEntranceDraw.apply(
            this,
            args
        );
    };

    const originalEntranceDestroy =
        MarketEntrance.prototype.destroy;

    MarketEntrance.prototype.destroy = function (...args) {
        this.doorSprite?.destroy();
        this.doorSprite = null;

        return originalEntranceDestroy.apply(
            this,
            args
        );
    };
}
