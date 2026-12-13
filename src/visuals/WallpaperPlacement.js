// ML10.3

// ML999

import { catalogTR } from '../visuals/CatalogTR.js';
import {
    WallpaperCatalog,
    getWallpaperStock,
    canApplyWallpaper,
    applyWallpaper
} from '../systems/WallpaperSystem.js';

import {
    getWallSectionAt,
    getWallSectionPolygon
} from '../utils/WallHitTest.js';

export default class WallpaperPlacement {
    constructor(scene) {
        this.scene = scene;
        this.active = false;
        this.selected = null;

        this.preview = scene.add.graphics();
        this.preview.setDepth(100011);

        this.status = document.createElement('div');
        this.status.id = 'wallpaper-placement-status';
        this.status.hidden = true;

        document.body.appendChild(this.status);

        this.onMove = pointer => {
            this.drawPreview(pointer);
        };

        this.onClick = pointer => {
            if (!this.active) return;
            if (pointer.button !== 0) return;

            this.place(pointer);
        };

        this.onKey = event => {
            if (event.key === 'Escape') {
                this.stop();
            }
        };

        scene.input.on('pointermove', this.onMove);
        scene.input.on('pointerup', this.onClick);

        window.addEventListener('keydown', this.onKey);

        this.unsubscribe = scene.buildSystem.subscribe(() => {
            if (!scene.buildSystem.active) {
                this.stop();
            }
        });

        scene.events.once('shutdown', () => {
            scene.input.off('pointermove', this.onMove);
            scene.input.off('pointerup', this.onClick);

            window.removeEventListener(
                'keydown',
                this.onKey
            );

            if (typeof this.unsubscribe === 'function') {
                this.unsubscribe();
            }

            this.preview.destroy();
            this.status.remove();
        });
    }

    start(id,source='inventory') {
        this.scene.floorTilePlacement?.stop(false);
        this.scene.wallDecorationPlacement?.stop(false);
        if (!this.scene.buildSystem.active) {
            return false;
        }

        if (!Object.hasOwn(WallpaperCatalog, id)) {
            return false;
        }

        if (source==='coins'?!this.scene.economy.canAfford(WallpaperCatalog[id].price):getWallpaperStock(id)<1) {
            return false;
        }

        this.scene.wallEditor?.stop();
        this.scene.buildSystem.clearSelection();
        this.scene.placement.cancel?.();

        this.source981=source; this.selected = id;
        this.active = true;

        this.scene.wallpaperUI?.close();

        this.updateStatus();

        return true;
    }

    stop() {
        this.active = false;
        this.selected = null;

        this.preview.clear();
        this.status.hidden = true;
    }

    updateStatus(message = '') {
        if (!this.active) return;

        const item = WallpaperCatalog[this.selected];
        const stock = getWallpaperStock(this.selected);

        this.status.hidden = false;
        const rect=this.scene.buildUI?.panel?.getBoundingClientRect?.();
        if(rect?.height)this.status.style.setProperty('bottom',Math.max(12,window.innerHeight-rect.top+36)+'px','important');

        this.status.innerHTML = `
            <strong>${catalogTR(item.name)}</strong>
            <span>${this.source981==='coins'?item.price+' jeton / bölüm':'Kalan '+stock}</span>
            <span>
                ${message || 'Bir duvar bölümüne tıkla'}
            </span>
            <button>İptal</button>
        `;

        this.status.querySelector('button').onclick = () => {
            this.stop();

            const ui = this.scene.buildUI;

            if (ui && this.scene.buildSystem.active) {

                ui.category = 'wallpapers';
                ui.panel.classList.remove('hidden');
                ui.refresh();
            }
        };
    }

    getTarget(pointer) {
        const point =
            this.scene.cameras.main.getWorldPoint(
                pointer.x,
                pointer.y
            );

        return getWallSectionAt(point.x, point.y);
    }

    drawPreview(pointer) {
        this.preview.clear();

        if (!this.active) return;

        const target = this.getTarget(pointer);

        if (!target) return;

        const valid = canApplyWallpaper(
            target.side,
            target.section,
            this.selected,this.source981,this.scene.economy
        );

        const points = getWallSectionPolygon(
            target.side,
            target.section
        );

        const color = valid ? 0x79c83e : 0xe34d4d;

        this.preview.fillStyle(color, 0.23);
        this.preview.fillPoints(points, true);

        this.preview.lineStyle(3, color, 0.95);
        this.preview.strokePoints(points, true);
    }

    place(pointer) {
        if (!this.scene.buildSystem.active) {
            this.stop();
            return;
        }

        const target = this.getTarget(pointer);

        if (!target) return;

        const success = applyWallpaper(
            target.side,
            target.section,
            this.selected,this.source981,this.scene.economy
        );

        if (!success) {
            this.updateStatus('Buraya uygulanamaz.');
            return;
        }

        this.scene.walls.draw();

        this.scene.saveSystem?.save(false);

        this.preview.clear();

        if (this.source981==='coins'?!this.scene.economy.canAfford(WallpaperCatalog[this.selected].price):getWallpaperStock(this.selected)===0) {
            this.stop();

            const ui = this.scene.buildUI;

            if (ui) {

                ui.category = 'wallpapers';
                ui.page = 0;
                ui.panel.classList.remove('hidden');
                ui.refresh();
            }

            return;
        }

        this.updateStatus('Duvar kâğıdı uygulandı!');
        this.drawPreview(pointer);
    }
}




