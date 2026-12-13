import { catalogTR } from '../visuals/CatalogTR.js';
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
                        title="${catalogTR(item.name)}"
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
                                Duvar Kâğıtları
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

                        <strong>${catalogTR(item.name)}</strong>

                        <small>${item.price} jeton / adet</small>

                        <small>
                            Envanter: ${getWallpaperStock(id)}
                        </small>
                    </button>
                `).join('')}
            </div>

            <div class="wp-inventory-info">
                <strong>${catalogTR(selected.name)}</strong>
                <div>Envanterde: ${stock}</div>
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
                ${this.quantity} adet al — ${cost} jeton
            </button>

            <button
                class="wp-place"
                data-wall-action="place"
                ${stock < 1 ? 'disabled' : ''}
            >
                Yerleştir (${stock} adet)
            </button>

            <div class="wp-message">
                ${this.message ||
                    'Duvar kâğıdı satın al veya envanterden seç.'}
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
            this.message = 'Satın alma başarısız.';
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
            this.message = 'Bu duvar kâğıdı zaten uygulanmış.';
            this.render();
            return;
        }

        if (getWallpaperStock(this.selected) < 1) {
            this.message = 'Envanterde bu duvar kâğıdı yok.';
            this.render();
            return;
        }

        const success = applyWallpaper(
            side,
            section,
            this.selected
        );

        if (!success) {
            this.message = 'Geçersiz duvar bölümü.';
            this.render();
            return;
        }

        this.scene.walls.draw();

        this.scene.saveSystem?.save(false);

        this.message =
            'Duvar kâğıdı uygulandı. Eskisi envantere döndü.';

        this.render();
    }
}
