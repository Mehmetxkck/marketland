import {
    getWallDecorationImage
} from '../visuals/WallDecorationAssets.js';

import {
    WallDecorationData
} from '../config/WallDecorationData.js';

export function renderWallDecorationCatalog(ui) {
    const economy = ui.build.economy;

    if (ui.mode === 'inventory') {
        return `
            <div class="cb-empty">
                No stored wall decorations.
            </div>
        `;
    }

    return Object.entries(WallDecorationData)
        .slice(
            ui.page * ui.pageSize,
            (ui.page + 1) * ui.pageSize
        )
        .map(([type, item]) => {
            const unlocked =
                economy.level >= item.requiredLevel;

            const affordable =
                economy.canAfford(item.price);

            return `
                <div class="cb-item">
                    <small>
                        ⭐ Level ${item.requiredLevel}
                    </small>

                    <div class="cb-item-image">
                        <img
                            class="original-wall-decoration-image"
                            src="${getWallDecorationImage(type)}"
                            alt="${item.name}"
                            draggable="false"
                        >
                    </div>

                    <strong>${item.name}</strong>

                    <div class="cb-price">
                        🪙 ${item.price}
                    </div>

                    <div class="wall-decoration-luxury">
                        💎 +${item.luxury}
                    </div>

                    <button
                        data-buy-wall-decoration="${type}"
                        ${!unlocked ||
                          !affordable ||
                          !ui.build.active
                            ? 'disabled' : ''}
                    >
                        ${unlocked ? 'Buy' : 'Locked'}
                    </button>
                </div>
            `;
        }).join('');
}
