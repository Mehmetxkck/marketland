import {
    FloorTileData
} from '../config/FloorTileData.js';

import {
    getFloorTileStock,
    canApplyFloorTile,
    applyFloorTile
} from '../systems/FloorTileSystem.js';

import {
    getFloorTileAt,
    getFloorTilePolygon
} from '../utils/FloorHitTest.js';

export default class FloorTilePlacement {
    constructor(scene) {
        this.scene = scene;
        this.active = false;
        this.selected = null;

        this.preview = scene.add.graphics();
        this.preview.setDepth(100013);

        this.status = document.createElement('div');
        this.status.id = 'floor-placement-status';
        this.status.hidden = true;

        document.body.appendChild(this.status);

        this.onMove = pointer => {
            this.drawPreview(pointer);
        };

        this.onClick = pointer => {
            if (
                this.active &&
                pointer.button === 0
            ) {
                this.place(pointer);
            }
        };

        this.onKey = event => {
            if (
                event.key === 'Escape' &&
                this.active
            ) {
                this.stop();
            }
        };

        scene.input.on('pointermove', this.onMove);
        scene.input.on('pointerup', this.onClick);

        window.addEventListener(
            'keydown',
            this.onKey
        );

        this.unsubscribe =
            scene.buildSystem.subscribe(() => {
                if (
                    !scene.buildSystem.active &&
                    this.active
                ) {
                    this.stop(false);
                }
            });

        scene.events.once('shutdown', () => {
            scene.input.off(
                'pointermove',
                this.onMove
            );

            scene.input.off(
                'pointerup',
                this.onClick
            );

            window.removeEventListener(
                'keydown',
                this.onKey
            );

            if (
                typeof this.unsubscribe === 'function'
            ) {
                this.unsubscribe();
            }

            this.preview.destroy();
            this.status.remove();
        });
    }

    start(id) {
        if (!this.scene.buildSystem.active) {
            return false;
        }

        if (!Object.hasOwn(FloorTileData, id)) {
            return false;
        }

        if (getFloorTileStock(id) <= 0) {
            return false;
        }

        this.scene.wallEditor?.stop();
        this.scene.wallpaperPlacement?.stop();

        this.scene.wallDecorationPlacement
            ?.stop(false);

        this.scene.wallpaperUI?.close();

        this.scene.placement.cancel?.();

        this.scene.buildSystem.clearSelection();

        this.selected = id;
        this.active = true;

        this.scene.buildUI.panel
            .classList.add('hidden');

        this.updateStatus();

        return true;
    }

    stop(reopen = true) {
        this.active = false;
        this.selected = null;

        this.preview.clear();

        this.status.hidden = true;

        if (
            reopen &&
            this.scene.buildSystem.active
        ) {
            this.scene.buildUI.panel
                .classList.remove('hidden');

            this.scene.buildUI.refresh();
        }
    }

    updateStatus(message = '') {
        if (!this.active || !this.selected) {
            return;
        }

        const data =
            FloorTileData[this.selected];

        const stock =
            getFloorTileStock(this.selected);

        this.status.hidden = false;

        this.status.innerHTML = `
            <div class="floor-placement-swatch"
                style="background:#${data.color
                    .toString(16)
                    .padStart(6, '0')}">
            </div>

            <div class="floor-placement-info">
                <strong>${data.name}</strong>
                <span>Remaining: ${stock}</span>
                <small>${message ||
                    'Click a floor tile to replace it.'}
                </small>
            </div>

            <button data-cancel-floor>
                Cancel
            </button>
        `;

        this.status.querySelector(
            '[data-cancel-floor]'
        ).onclick = () => this.stop();
    }

    getTarget(pointer) {
        const world =
            this.scene.cameras.main.getWorldPoint(
                pointer.x,
                pointer.y
            );

        return getFloorTileAt(
            world.x,
            world.y
        );
    }

    drawPreview(pointer) {
        this.preview.clear();

        if (!this.active) return;

        const target = this.getTarget(pointer);

        if (!target) return;

        const valid = canApplyFloorTile(
            target.x,
            target.y,
            this.selected
        );

        const points = getFloorTilePolygon(
            target.x,
            target.y
        );

        const color = valid
            ? 0x79c83e
            : 0xe34d4d;

        this.preview.fillStyle(color, .18);
        this.preview.fillPoints(points, true);

        this.preview.lineStyle(3, color, .95);
        this.preview.strokePoints(points, true);
    }

    place(pointer) {
        if (!this.active) return false;

        if (!this.scene.buildSystem.active) {
            this.stop(false);
            return false;
        }

        const target = this.getTarget(pointer);

        if (!target) return false;

        const success = applyFloorTile(
            target.x,
            target.y,
            this.selected
        );

        if (!success) {
            this.updateStatus(
                'This tile cannot be replaced.'
            );

            return false;
        }

        this.scene.floor.draw();

        this.scene.saveSystem?.save(false);

        if (
            getFloorTileStock(this.selected) <= 0
        ) {
            this.stop();

            return true;
        }

        this.updateStatus();
        this.drawPreview(pointer);

        return true;
    }
}
