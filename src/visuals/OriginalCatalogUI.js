import {
    isProduceDisplay
} from '../data/ProduceDisplays.js';

import ShopUI from '../ui/ShopUI.js';
import ProductUI from '../ui/ProductUI.js';

import {
    FurnitureData
} from '../data/FurnitureData.js';

import {
    ProductData
} from '../data/ProductData.js';

import {
    OriginalShelfCatalog
} from '../data/OriginalShelfCatalog.js';

import './original-catalog.css';

function getOrderedEntries(data) {
    const originalIds = OriginalShelfCatalog.map(
        category => category.id
    );

    const originalEntries = originalIds
        .filter(id => data[id])
        .map(id => [id, data[id]]);

    const remainingEntries = Object.entries(data)
        .filter(([id]) => !originalIds.includes(id));

    const entries = [
        ...originalEntries,
        ...remainingEntries
    ];

    const produce = [
        'bakery',
        'product:fresh_fruit',
        'fruit',
        'nuts'
    ]
        .filter(type => data[type])
        .map(type => [type, data[type]]);

    return [
        ...produce,
        ...entries.filter(([type]) =>
            !isProduceDisplay(type)
        )
    ];
}

function getIcon(data) {
    if (!data.originalSprite) {
        return data.icon ?? '📦';
    }

    const url =
        `${import.meta.env.BASE_URL}assets/shelves/` +
        `${data.originalSprite}.png`;

    return `
        <img
            class="original-catalog-image"
            src="${url}"
            alt="${data.name}"
            draggable="false"
        >
    `;
}

function getRequiredLevel(data) {
    return Number(
        data.requiredLevel ?? data.level ?? 1
    );
}

function getStockStatus(ratio) {
    if (ratio <= 0) {
        return 'empty';
    }

    if (ratio <= 0.25) {
        return 'low';
    }

    if (ratio < 1) {
        return 'partial';
    }

    return 'full';
}

function installShopUI() {
    if (ShopUI.prototype.originalCatalogInstalled) {
        return;
    }

    ShopUI.prototype.originalCatalogInstalled = true;

    const originalCreate = ShopUI.prototype.create;

    ShopUI.prototype.create = function (...args) {
        originalCreate.apply(this, args);

        const panel =
            document.querySelector('#shop-panel');

        const grid =
            panel?.querySelector('.shop-grid');

        if (!grid) return;

        const economy = this.placement.economy;

        const render = () => {
            const level = economy.level;

            grid.innerHTML = '';

            const produceHeading =
                document.createElement('h3');

            produceHeading.className =
                'produce-category-heading';

            produceHeading.textContent = 'Produce';

            grid.appendChild(produceHeading);


            for (const [type, data] of
                getOrderedEntries(FurnitureData)) {
                if (data.hiddenReplacement) continue;

                const requiredLevel =
                    getRequiredLevel(data);

                const locked =
                    level < requiredLevel;

                const affordable =
                    economy.canAfford(data.price);

                const card =
                    document.createElement('div');

                card.className = [
                    'shop-item',
                    'original-shop-item',
                    locked ? 'catalog-locked' : ''
                ].join(' ');

                card.dataset.type = type;

                card.innerHTML = `
                    <div class="catalog-level">
                        ${locked ? '🔒' : '⭐'}
                        Level ${requiredLevel}
                    </div>

                    <div class="item-icon">
                        ${getIcon(data)}
                    </div>

                    <h3>${data.name}</h3>

                    <p>
                        🪙 ${data.price.toLocaleString()}
                    </p>

                    <button
                        ${locked || !affordable
                        ? 'disabled'
                        : ''}
                    >
                        ${locked
                        ? 'Locked'
                        : affordable
                            ? 'Buy'
                            : 'Not enough coins'}
                    </button>
                `;

                card.querySelector('button')
                    .addEventListener('click', () => {
                        if (
                            economy.level < requiredLevel ||
                            !economy.canAfford(data.price)
                        ) {
                            render();
                            return;
                        }

                        this.placement.select(type);

                        panel.classList.add('hidden');
                    });

                if (
                    !isProduceDisplay(type) &&
                    !grid.querySelector('.other-display-heading')
                ) {
                    const heading =
                        document.createElement('h3');

                    heading.className =
                        'produce-category-heading other-display-heading';

                    heading.textContent = 'Other Displays';

                    grid.appendChild(heading);
                }

                grid.appendChild(card);
            }
        };

        render();

        document.querySelector('#shop-button')
            ?.addEventListener('click', () => {
                if (!panel.classList.contains('hidden')) {
                    render();
                }
            });

        const scene = this.placement.scene;

        let lastState = '';

        scene.time.addEvent({
            delay: 500,
            loop: true,
            callback: () => {
                if (panel.classList.contains('hidden')) {
                    return;
                }

                const state =
                    `${economy.level}:${economy.money}`;

                if (state !== lastState) {
                    lastState = state;
                    render();
                }
            }
        });
    };
}

function installProductUI() {
    if (ProductUI.prototype.originalCatalogInstalled) {
        return;
    }

    ProductUI.prototype.originalCatalogInstalled = true;

    ProductUI.prototype.renderProductTabs = function () {
        const html = getOrderedEntries(ProductData)
            .map(([type, product]) => {
                const active =
                    type === this.selectedType;

                const stock =
                    this.inventory.getStock(type);

                return `
                    <button
                        class="product-tab original-product-tab
                            ${active ? 'active' : ''}"
                        data-product="${type}"
                    >
                        <span class="catalog-tab-image">
                            ${getIcon(product)}
                        </span>

                        <small>${product.name}</small>

                        <span class="catalog-tab-stock">
                            ${stock}
                        </span>
                    </button>
                `;
            }).join('');

        this.setHTML('#product-tabs', html);
    };

    const originalRenderSelected =
        ProductUI.prototype.renderSelectedProduct;

    ProductUI.prototype.renderSelectedProduct =
        function (...args) {

            originalRenderSelected.apply(this, args);

            const product =
                ProductData[this.selectedType];

            if (!product) return;

            const icon = this.panel.querySelector(
                '.selected-product-icon'
            );

            if (icon && product.originalSprite) {
                const html = getIcon(product);

                if (icon.innerHTML !== html.trim()) {
                    icon.innerHTML = html;
                }
            }

            const info = this.panel.querySelector(
                '.selected-product-info'
            );

            if (!info) return;

            let meter = info.querySelector(
                '.catalog-stock-meter'
            );

            const item = this.selectedItem;

            if (!item) {
                meter?.remove();
                return;
            }

            const capacity =
                Math.max(1, item.data.capacity);

            const ratio = Math.max(
                0,
                Math.min(1, item.stock / capacity)
            );

            const percentage =
                Math.round(ratio * 100);

            const status =
                getStockStatus(ratio);

            if (!meter) {
                meter =
                    document.createElement('div');

                meter.className =
                    'catalog-stock-meter';

                info.appendChild(meter);
            }

            const html = `
                <div class="catalog-stock-heading">
                    <span>Shelf capacity</span>
                    <strong>${percentage}%</strong>
                </div>

                <div class="catalog-stock-track">
                    <div
                        class="catalog-stock-fill ${status}"
                        style="width:${percentage}%"
                    ></div>
                </div>

                <div class="catalog-stock-status ${status}">
                    ${status === 'empty'
                    ? 'Out of stock'
                    : status === 'low'
                        ? 'Low stock'
                        : status === 'partial'
                            ? 'In stock'
                            : 'Fully stocked'}
                </div>
            `;

            if (meter.dataset.rendered !== html) {
                meter.innerHTML = html;
                meter.dataset.rendered = html;
            }
        };
}

export function installOriginalCatalogUI() {
    installShopUI();
    installProductUI();
}

// Automatically install before the game starts.
installOriginalCatalogUI();