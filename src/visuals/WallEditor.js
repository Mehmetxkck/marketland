import {
    WallPrices,
    purchaseWindow,
    sellWindow
} from '../systems/WallShop.js';

import { GameConfig } from '../config/GameConfig.js';

import {
    wallLayout,
    canPlaceWallItem,
    moveDoor,
    moveWindow
} from '../systems/WallLayout.js';

import {
    toIso,
    getEntrance,
    getEntranceClearance
} from '../utils/Isometric.js';

export default class WallEditor {
    constructor(scene) {
        this.scene = scene;
        this.build = scene.buildSystem;

        this.mode = 'move';
        this.active = false;
        this.selected = null;

        this.preview = scene.add.graphics();
        this.preview.setDepth(100010);

        this.createControls();

        this.onMove = pointer => {
            if (this.active && this.selected) {
                this.drawPreview(pointer);
            }
        };

        this.onClick = pointer => {
            if (!this.active || pointer.button !== 0) return;

            if (this.selected) {
                this.place(pointer);
            } else {
                this.select(pointer);
            }
        };

        scene.input.on('pointermove', this.onMove);
        scene.input.on('pointerup', this.onClick);

        this.build.subscribe(() => {
            if (!this.build.active && this.active) {
                this.stop();
            }
        });

        scene.events.once('shutdown', () => {
            scene.input.off('pointermove', this.onMove);
            scene.input.off('pointerup', this.onClick);
            this.preview.destroy();
            this.button.remove();
            this.sellButton.remove();
            this.status.remove();
        });
    }

    createControls() {
        const footer = document.querySelector(
            '#build-panel .cb-footer'
        );

        this.button = document.createElement('button');
        this.button.id = 'edit-walls';
        this.button.textContent = 'Edit Walls';

        this.status = document.createElement('div');
        this.status.id = 'wall-editor-status';
        this.status.hidden = true;

        footer.appendChild(this.button);
        footer.parentElement.appendChild(this.status);

        this.sellButton = document.createElement('button');
        this.sellButton.id = 'sell-window';
        this.sellButton.textContent = 'Sell Window';
        this.sellButton.hidden = true;

        footer.appendChild(this.sellButton);

        this.sellButton.onclick = () => this.sellSelected();

        this.button.onclick = () => {
            if (this.active) {
                this.stop();
            } else {
                this.start();
            }
        };
    }

    start() {
        this.scene.floorTilePlacement?.stop(false);
        this.scene.wallDecorationPlacement?.stop(false);
        this.scene.wallpaperPlacement?.stop();
        if (!this.build.active) return;

        if (this.scene.customerSystem.customers.length) {
            return;
        }

        this.scene.placement.cancel();
        this.build.clearSelection();
        this.mode = 'move';

        this.active = true;
        this.selected = null;

        this.button.textContent = 'Cancel Walls';
        this.status.hidden = false;

        this.message('Select a door or window.');
    }

    stop() {
        this.active = false;
        this.mode = 'move';
        this.selected = null;

        this.preview.clear();

        this.button.textContent = 'Edit Walls';
        this.status.hidden = true;
        this.sellButton.hidden = true;
    }

    message(text) {
        this.status.textContent = text;
    }

    worldPoint(pointer) {
        return this.scene.cameras.main.getWorldPoint(
            pointer.x,
            pointer.y
        );
    }

    wallPoint(side, position, height = 0) {
        const p = side === 'right'
            ? toIso(position, 0)
            : toIso(0, position);

        return {
            x: p.x,
            y: p.y - height
        };
    }

    wallItems() {
        return [
            wallLayout.door,
            ...wallLayout.windows
        ];
    }

    select(pointer) {
        const point = this.worldPoint(pointer);

        const items = this.wallItems();

        this.selected = items.find(item => {
            const start = this.wallPoint(
                item.side, item.position
            );

            const end = this.wallPoint(
                item.side,
                item.position + item.width
            );

            const minX = Math.min(start.x, end.x);
            const maxX = Math.max(start.x, end.x);

            if (point.x < minX || point.x > maxX) {
                return false;
            }

            const t = (point.x - start.x) /
                (end.x - start.x);

            const baseY = start.y +
                (end.y - start.y) * t;

            const height = baseY - point.y;

            const door = item === wallLayout.door;

            return door
                ? height >= 0 && height <= 86
                : height >= 35 &&
                  height <= GameConfig.wallHeight - 15;
        }) ?? null;

        this.sellButton.hidden =
            !this.selected ||
            this.selected === wallLayout.door;

        if (!this.selected) {
            this.message('Click a door or window.');
            return;
        }

        this.message(
            'Select a new position on either wall.'
        );

        this.outline(this.selected, 0xffd44c);
    }

    getTarget(pointer) {
        const point = this.worldPoint(pointer);
        const side = point.x >= 0 ? 'right' : 'left';

        const halfWidth = GameConfig.tileWidth / 2;

        const position = Math.round(
            Math.abs(point.x) / halfWidth -
            this.selected.width / 2
        );

        return {
            ...this.selected,
            side,
            position
        };
    }

    isValid(target) {
        if (!canPlaceWallItem(target, this.selected)) {
            return false;
        }

        if (this.selected !== wallLayout.door) {
            return true;
        }

        return getEntranceClearance(target).every(
            tile => !this.scene.placement.isOccupied(
                tile.x,
                tile.y
            )
        );
    }

    outline(item, color) {
        this.preview.clear();

        const door = this.selected === wallLayout.door;
        const bottom = door ? 0 : 35;
        const top = door ? 86 : GameConfig.wallHeight - 15;

        const points = [
            this.wallPoint(
                item.side, item.position, bottom
            ),
            this.wallPoint(
                item.side,
                item.position + item.width,
                bottom
            ),
            this.wallPoint(
                item.side,
                item.position + item.width,
                top
            ),
            this.wallPoint(
                item.side, item.position, top
            )
        ];

        this.preview.fillStyle(color, 0.22);
        this.preview.fillPoints(points, true);

        this.preview.lineStyle(3, color, 1);
        this.preview.strokePoints(points, true);
    }

    drawPreview(pointer) {
        const target = this.getTarget(pointer);

        this.outline(
            target,
            this.isValid(target)
                ? 0x64dc45
                : 0xff4545
        );
    }

    place(pointer) {
        const target = this.getTarget(pointer);

        if (!this.isValid(target)) {
            this.message(
                'Invalid position. Choose another location.'
            );
            return;
        }

        if (this.mode === 'buy') {
            const result = purchaseWindow(
                this.scene.economy,
                target.side,
                target.position
            );

            if (!result.success) {
                this.message(result.message);
                return;
            }

            this.scene.walls.draw();
            this.scene.saveSystem?.save(false);

            this.stop();
            this.scene.buildUI?.refresh();
            return;
        }

        const moved = this.selected === wallLayout.door
            ? moveDoor(target.side, target.position)
            : moveWindow(
                this.selected.id,
                target.side,
                target.position
            );

        if (!moved) return;

        this.scene.customerSystem.entrance = getEntrance();

        this.scene.walls.draw();
        this.scene.floor.draw();

        this.scene.saveSystem?.save(false);

        this.selected = null;
        this.preview.clear();

        this.sellButton.hidden = true;

        this.message(
            'Position saved. Select another wall item.'
        );
    }

    startPurchase() {
        if (!this.build.active) return false;

        if (!this.scene.economy.canAfford(WallPrices.window)) {
            return false;
        }

        this.start();

        if (!this.active) return false;

        this.mode = 'buy';

        this.selected = {
            side: 'right',
            position: 0,
            width: 2
        };

        this.sellButton.hidden = true;

        this.message(
            'Choose a wall position. Price: 250 coins.'
        );

        return true;
    }

    sellSelected() {
        if (
            !this.active ||
            this.mode !== 'move' ||
            !this.selected ||
            this.selected === wallLayout.door
        ) {
            return false;
        }

        const result = sellWindow(
            this.scene.economy,
            this.selected.id
        );

        if (!result.success) {
            this.message(result.message);
            return false;
        }

        this.selected = null;
        this.preview.clear();
        this.sellButton.hidden = true;

        this.scene.walls.draw();
        this.scene.saveSystem?.save(false);

        this.message('Window sold for 125 coins.');

        this.scene.buildUI?.refresh();

        return true;
    }
}
