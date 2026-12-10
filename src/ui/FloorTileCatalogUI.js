import {
    FloorTileData
} from '../config/FloorTileData.js';

import {
    getFloorTileStock,
    purchaseFloorTiles
} from '../systems/FloorTileSystem.js';

import {
    getFloorTileImage
} from '../visuals/FloorTileAssets.js';

export function getFloorTileEntries(mode) {
    return Object.entries(FloorTileData)
        .filter(([id, item]) => {
            if (mode === 'inventory') {
                return getFloorTileStock(id) > 0;
            }

            return !item.legacy;
        });
}

export function renderFloorTileCatalog(ui) {
    const entries = getFloorTileEntries(ui.mode);

    const visible = entries.slice(
        ui.page * ui.pageSize,
        (ui.page + 1) * ui.pageSize
    );

    const inventory = ui.mode === 'inventory';
    const economy = ui.build.economy;

    return visible.map(([id, item]) => {
        const stock = getFloorTileStock(id);

        const unlocked =
            economy.level >= item.requiredLevel;

        const image = getFloorTileImage(id);

        const color = '#' + item.color
            .toString(16)
            .padStart(6, '0');

        const disabled =
            !unlocked || !ui.build.active;

        return `
            <div class="cb-item cb-floor-item">

                <small>⭐ Level ${item.requiredLevel}</small>

                <div class="cb-item-image">
                    ${image ? `
                        <img
                            class="original-floor-image"
                            src="${image}"
                            alt="${item.name}"
                            draggable="false"
                        >
                    ` : `
                        <div
                            class="cb-floor-sample"
                            style="--floor-color:${color}">
                        </div>
                    `}
                </div>

                <strong>${item.name}</strong>

                <div class="cb-floor-stock">
                    Inventory: ${stock}
                </div>

                ${inventory ? `
                    <button
                        data-place-floor="${id}"
                        ${!ui.build.active ? 'disabled' : ''}
                    >
                        Place
                    </button>
                ` : `
                    <div class="cb-price">
                        🪙 ${item.price.toLocaleString('en-US')}
                    </div>

                    <div class="cb-floor-quantity">
                        <input
                            type="number"
                            min="1"
                            max="100"
                            step="1"
                            value="1"
                            ${disabled ? 'disabled' : ''}
                        >
                    </div>

                    <div class="cb-floor-buy-buttons">

                        <button
                            data-buy-floor="${id}"
                            data-currency="coins"
                            ${disabled ||
                              !economy.canAfford(item.price)
                                ? 'disabled' : ''}
                        >
                            ${unlocked ? 'Buy' : 'Locked'}
                        </button>

                        ${item.cashPrice ? `
                            <button
                                class="cb-cash-buy"
                                data-buy-floor="${id}"
                                data-currency="cash"
                                ${disabled ||
                                  !economy.canAffordCash(item.cashPrice)
                                    ? 'disabled' : ''}
                            >
                                💵 ${item.cashPrice}
                            </button>
                        ` : ''}

                    </div>
                `}
            </div>
        `;
    }).join('') || `
        <div class="cb-empty">
            <strong>No floor tiles in inventory.</strong>
        </div>
    `;
}

function showMessage(ui, message) {
    const status =
        ui.panel.querySelector('#build-status');

    if (status) {
        status.textContent = message;
    } else {
        window.alert(message);
    }
}

export function handleFloorTileClick(ui, event) {
    const buy = event.target.closest('[data-buy-floor]');
    const place = event.target.closest('[data-place-floor]');

    if (!buy && !place) return false;
    if (!ui.build.active) return true;

    const scene = ui.build.scene;

    if (buy) {
        const id = buy.dataset.buyFloor;
        const currency = buy.dataset.currency;

        if (!Object.hasOwn(FloorTileData, id)) {
            return true;
        }

        const card = buy.closest('.cb-floor-item');
        const quantity = Number(
            card.querySelector('input').value
        );

        if (
            !Number.isSafeInteger(quantity) ||
            quantity < 1 ||
            quantity > 100
        ) {
            showMessage(ui, 'Choose 1 to 100 tiles.');
            return true;
        }

        const success = purchaseFloorTiles(
            ui.build.economy,
            id,
            quantity,
            currency
        );

        if (!success) {
            showMessage(
                ui,
                'Insufficient funds or level too low.'
            );

            return true;
        }

        scene.saveSystem?.save(false);

        ui.mode = 'inventory';
        ui.category = 'floor';
        ui.page = 0;

        ui.refresh();

        return true;
    }

    if (place) {
        const id = place.dataset.placeFloor;

        if (getFloorTileStock(id) <= 0) {
            return true;
        }

        if (scene.floorTilePlacement?.start(id)) {
            ui.panel.classList.add('hidden');
        }

        return true;
    }

    return false;
}
