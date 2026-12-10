import {
    WallpaperCatalog,
    getWallpaperStock,
    purchaseWallpaper,
    applyWallpaper,
    getWallpaperId,
    getWallSectionCount
} from '../systems/WallpaperSystem.js';

export default class WallpaperUI {
    constructor(scene) {
        this.scene = scene;
        this.selected = 'cream';
        this.quantity = 1;
        this.message = '';

        this.panel = document.createElement('div');
        this.panel.id = 'wallpaper-editor';
        this.panel.hidden = true;

        document.body.appendChild(this.panel);

        this.panel.addEventListener('click', event => {
            const item = event.target.closest('[data-wallpaper]');
            const action = event.target.closest('[data-wall-action]');
            const section = event.target.closest('[data-wall-section]');

            if (item) {
                this.selected = item.dataset.wallpaper;
                this.message = '';
                this.render();
                return;
            }

            if (section) {
                this.apply(
                    section.dataset.side,
                    Number(section.dataset.wallSection)
                );
                return;
            }

            switch (action?.dataset.wallAction) {
                case 'buy':
                    this.purchase();
                    break;

                case 'place':
                    this.scene.wallpaperPlacement?.start(
                        this.selected
                    );
                    break;

                case 'minus':
                    this.quantity = Math.max(1, this.quantity - 1);
                    this.render();
                    break;

                case 'plus':
                    this.quantity = Math.min(100, this.quantity + 1);
                    this.render();
                    break;

                case 'close':
                    this.close();
                    break;
            }
        });

        scene.events.once('shutdown', () => {
            this.panel.remove();
        });
    }

    open() {
        if (!this.scene.buildSystem.active) return;

        this.scene.wallEditor?.stop();

        this.quantity = 1;
        this.message = '';
        this.panel.hidden = false;

        this.render();
    }

    close() {
        this.panel.hidden = true;
    }

    renderSections(side) {
        return Array.from(
            { length: getWallSectionCount(side) },
            (_, index) => {
                const id = getWallpaperId(side, index);
                const item = WallpaperCatalog[id];

                const color = '#' + item.color
                    .toString(16)
                    .padStart(6, '0');

                return `
                    <button
                        class="wp-section"
                        data-side="${side}"
                        data-wall-section="${index}"
                        style="background:${color}"
                        title="${item.name}"
                    >
                        ${index + 1}
                    </button>
                `;
            }
        ).join('');
    }

    render() {
        const selected = WallpaperCatalog[this.selected];
        const stock = getWallpaperStock(this.selected);
        const cost = selected.price * this.quantity;

        this.panel.innerHTML = `
            <div class="wp-title">
                Wallpapers
                <button data-wall-action="close">✕</button>
            </div>

            <div class="wp-catalog">
                ${Object.entries(WallpaperCatalog)
                    .map(([id, item]) => `
                    <button
                        data-wallpaper="${id}"
                        class="${id === this.selected ? 'active' : ''}"
                    >
                        <span style="background:#${item.color
                            .toString(16)
                            .padStart(6, '0')}">
                        </span>

                        <strong>${item.name}</strong>

                        <small>${item.price} coins / unit</small>

                        <small>
                            Inventory: ${getWallpaperStock(id)}
                        </small>
                    </button>
                `).join('')}
            </div>

            <div class="wp-inventory-info">
                <strong>${selected.name}</strong>
                <div>Available in inventory: ${stock}</div>
            </div>

            <div class="wp-quantity">
                <button data-wall-action="minus">−</button>
                <strong>${this.quantity}</strong>
                <button data-wall-action="plus">+</button>
            </div>

            <button
                class="wp-buy"
                data-wall-action="buy"
                ${!this.scene.economy.canAfford(cost)
                    ? 'disabled' : ''}
            >
                Buy ${this.quantity} — ${cost} coins
            </button>

            <button
                class="wp-place"
                data-wall-action="place"
                ${stock < 1 ? 'disabled' : ''}
            >
                Place (${stock} available)
            </button>

            <div class="wp-message">
                ${this.message ||
                    'Buy wallpapers or place items from inventory.'}
            </div>
        `;
    }

    purchase() {
        if (!this.scene.buildSystem.active) {
            this.close();
            return;
        }

        const success = purchaseWallpaper(
            this.scene.economy,
            this.selected,
            this.quantity
        );

        if (!success) {
            this.message = 'Purchase failed.';
            this.render();
            return;
        }

        this.message =
            `${this.quantity} wallpaper(s) added to inventory.`;

        this.scene.saveSystem?.save(false);

        this.render();
    }

    apply(side, section) {
        if (!this.scene.buildSystem.active) {
            this.close();
            return;
        }

        if (getWallpaperId(side, section) === this.selected) {
            this.message = 'This wallpaper is already installed.';
            this.render();
            return;
        }

        if (getWallpaperStock(this.selected) < 1) {
            this.message = 'No wallpaper available in inventory.';
            this.render();
            return;
        }

        const success = applyWallpaper(
            side,
            section,
            this.selected
        );

        if (!success) {
            this.message = 'Invalid wall section.';
            this.render();
            return;
        }

        this.scene.walls.draw();

        this.scene.saveSystem?.save(false);

        this.message =
            'Wallpaper applied. Old wallpaper returned to inventory.';

        this.render();
    }
}
