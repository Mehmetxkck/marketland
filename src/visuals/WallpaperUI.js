import {
    WallpaperCatalog,
    wallpapers,
    purchaseWallpaper
} from '../systems/WallpaperSystem.js';

export default class WallpaperUI {
    constructor(scene) {
        this.scene = scene;
        this.side = 'left';
        this.selected = 'classic';

        this.panel = document.createElement('div');
        this.panel.id = 'wallpaper-editor';
        this.panel.hidden = true;

        document.body.appendChild(this.panel);

        this.panel.addEventListener('click', event => {
            const side = event.target.closest('[data-wall-side]');
            const item = event.target.closest('[data-wallpaper]');
            const action = event.target.closest('[data-wall-action]');

            if (side) {
                this.side = side.dataset.wallSide;
                this.selected = wallpapers[this.side];
                this.render();
            }

            if (item) {
                this.selected = item.dataset.wallpaper;
                this.render();
            }

            if (action?.dataset.wallAction === 'buy') {
                this.purchase();
            }

            if (action?.dataset.wallAction === 'close') {
                this.close();
            }
        });

        scene.events.once('shutdown', () => {
            this.panel.remove();
        });
    }

    open() {
        if (!this.scene.buildSystem.active) return;

        this.selected = wallpapers[this.side];
        this.panel.hidden = false;

        this.render();
    }

    close() {
        this.panel.hidden = true;
    }

    render() {
        const selected = WallpaperCatalog[this.selected];

        const color = '#' + selected.color
            .toString(16)
            .padStart(6, '0');

        this.panel.innerHTML = `
            <div class="wp-title">
                Wallpapers
                <button data-wall-action="close">✕</button>
            </div>

            <div class="wp-sides">
                <button data-wall-side="left"
                    class="${this.side === 'left' ? 'active' : ''}">
                    Left Wall
                </button>

                <button data-wall-side="right"
                    class="${this.side === 'right' ? 'active' : ''}">
                    Right Wall
                </button>
            </div>

            <div class="wp-preview"
                style="background:${color}">
            </div>

            <strong>${selected.name}</strong>

            <div class="wp-catalog">
                ${Object.entries(WallpaperCatalog)
                    .map(([id, item]) => `
                    <button data-wallpaper="${id}"
                        class="${id === this.selected
                            ? 'active' : ''}">

                        <span style="background:#${item.color
                            .toString(16).padStart(6, '0')}">
                        </span>

                        <strong>${item.name}</strong>
                        <small>🪙 ${item.price}</small>
                    </button>
                `).join('')}
            </div>

            <button class="wp-buy"
                data-wall-action="buy"
                ${wallpapers[this.side] === this.selected ||
                    !this.scene.economy.canAfford(selected.price)
                    ? 'disabled' : ''}>

                ${wallpapers[this.side] === this.selected
                    ? 'Currently Applied'
                    : 'Apply — ' + selected.price + ' coins'}
            </button>
        `;
    }

    purchase() {
        if (!this.scene.buildSystem.active) {
            this.close();
            return;
        }

        const success = purchaseWallpaper(
            this.scene.economy,
            this.side,
            this.selected
        );

        if (!success) return;

        this.scene.walls.draw();
        this.scene.saveSystem?.save(false);

        this.render();
    }
}
