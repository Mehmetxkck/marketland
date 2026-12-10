import {
    WallpaperCatalog,
    getWallpaperStock,
    purchaseWallpaper
} from '../systems/WallpaperSystem.js';

export function getWallpaperEntries(mode) {
    return Object.entries(WallpaperCatalog)
        .filter(([id]) => {
            return mode !== 'inventory' ||
                getWallpaperStock(id) > 0;
        });
}

export function renderWallpaperCatalog(ui) {
    const entries = getWallpaperEntries(ui.mode);

    const visible = entries.slice(
        ui.page * ui.pageSize,
        (ui.page + 1) * ui.pageSize
    );

    const inventory = ui.mode === 'inventory';
    const economy = ui.build.economy;

    return visible.map(([id, item]) => {
        const stock = getWallpaperStock(id);

        const color = '#' + item.color
            .toString(16)
            .padStart(6, '0');

        return `
            <div class="cb-item cb-wallpaper-item">

                <small>⭐ Level 1</small>

                <div class="cb-item-image">
                    <div class="cb-wallpaper-sample"
                        style="background:${color}">
                    </div>
                </div>

                <strong>${item.name}</strong>

                <div class="cb-wallpaper-stock">
                    Inventory: ${stock}
                </div>

                ${inventory ? `
                    <button
                        data-place-wallpaper="${id}"
                        ${!ui.build.active ? 'disabled' : ''}
                    >
                        Place
                    </button>
                ` : `
                    <div class="cb-price">
                        🪙 ${item.price} / unit
                    </div>

                    <div class="cb-wallpaper-quantity">
                        <input
                            type="number"
                            min="1"
                            max="100"
                            step="1"
                            value="1"
                            data-wallpaper-quantity="${id}"
                        >
                    </div>

                    <button
                        data-buy-wallpaper="${id}"
                        ${!economy.canAfford(item.price) ||
                            !ui.build.active ? 'disabled' : ''}
                    >
                        Buy
                    </button>
                `}
            </div>
        `;
    }).join('') || `
        <div class="cb-empty">
            <strong>No wallpapers in inventory.</strong>
            <small>
                Replaced wallpapers will be stored here.
            </small>
        </div>
    `;
}

export function handleWallpaperClick(ui, event) {
    const buy = event.target.closest('[data-buy-wallpaper]');
    const place = event.target.closest('[data-place-wallpaper]');

    if (!buy && !place) return false;

    if (!ui.build.active) return true;

    const scene = ui.build.scene;

    if (buy) {
        const id = buy.dataset.buyWallpaper;

        if (!Object.hasOwn(WallpaperCatalog, id)) {
            return true;
        }

        const card = buy.closest('.cb-wallpaper-item');

        const quantity = Number(
            card.querySelector('input').value
        );

        if (
            !Number.isSafeInteger(quantity) ||
            quantity < 1 ||
            quantity > 100
        ) {
            return true;
        }

        const success = purchaseWallpaper(
            ui.build.economy,
            id,
            quantity
        );

        if (success) {
            scene.saveSystem?.save(false);

            ui.mode = 'inventory';
            ui.category = 'wallpapers';
            ui.page = 0;
            ui.refresh();
        } else {
            const status = ui.panel.querySelector('#build-status');

            status.textContent = 'Not enough coins.';
        }

        return true;
    }

    if (place) {
        const id = place.dataset.placeWallpaper;

        if (getWallpaperStock(id) < 1) {
            return true;
        }

        const started =
            scene.wallpaperPlacement?.start(id);

        if (started) {
            ui.panel.classList.add('hidden');
        }

        return true;
    }

    return false;
}
