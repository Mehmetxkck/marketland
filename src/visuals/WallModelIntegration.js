import MarketWalls from '../world/MarketWalls.js';
import MarketEntrance from './MarketEntrance.js';

import { GameConfig } from '../config/GameConfig.js';
import { wallLayout } from '../systems/WallLayout.js';
import { toIso } from '../utils/Isometric.js';

import { WallTextures } from './WallModelAssets.js';

function drawWindowModel(x, y, direction) {
    const scene = this.scene;
    const texture = WallTextures.window;

    if (!scene.textures.exists(texture)) {
        return false;
    }

    if (!this.windowSprites) {
        this.windowSprites = [];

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

    const top = 110;
    const bottom = 60;

    const left = Math.min(start.x, end.x);
    const upper = Math.min(start.y, end.y) - top;

    const width = Math.abs(end.x - start.x);

    const height =
        top - bottom +
        Math.abs(end.y - start.y);

    const sprite = scene.add.image(
        left,
        upper,
        texture
    );

    sprite.setOrigin(0, 0);
    sprite.setDisplaySize(width, height);
    sprite.setFlipX(direction === 'left');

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

    const texture = opened
        ? WallTextures.doorOpen
        : WallTextures.doorClosed;

    if (!scene.textures.exists(texture)) {
        entrance.doorSprite?.setVisible(false);
        return false;
    }

    const start = entrance.point(0, 0);
    const end = entrance.point(door.width, 0);

    const width = Math.abs(end.x - start.x);

    const height =
        110 + Math.abs(end.y - start.y);

    if (!entrance.doorSprite) {
        entrance.doorSprite = scene.add.image(
            0, 0, texture
        );

        entrance.doorSprite.setOrigin(0, 0);
        entrance.doorSprite.setDepth(-0.79);
    }

    const sprite = entrance.doorSprite;

    sprite.setTexture(texture);
    sprite.setFlipX(door.side === 'left');

    const modelWidth = opened
        ? width * 1.78
        : width;

    const extraWidth = modelWidth - width;

    const left = Math.min(start.x, end.x);

    sprite.setPosition(
        left - (
            opened && door.side === 'right'
                ? extraWidth
                : 0
        ),
        Math.min(start.y, end.y) - 110
    );

    sprite.setDisplaySize(
        modelWidth,
        height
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

            if (drawWindowModel.call(
                this, x, y, direction
            )) {
                return;
            }

            return originalWindowDraw.call(
                this, x, y, direction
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
            this, args
        );
    };

    const originalEntranceDestroy =
        MarketEntrance.prototype.destroy;

    MarketEntrance.prototype.destroy = function (...args) {
        this.doorSprite?.destroy();
        this.doorSprite = null;

        return originalEntranceDestroy.apply(
            this, args
        );
    };
}
