import { renderBuildShelfImage } from '../visuals/BuildShelfImages.js';
import {
    getFloorTileEntries,
    renderFloorTileCatalog,
    handleFloorTileClick
} from './FloorTileCatalogUI.js';

import {
    renderWallDecorationCatalog
} from './WallDecorationCatalogUI.js';

import {
    getWallpaperEntries,
    renderWallpaperCatalog,
    handleWallpaperClick
} from './WallpaperCatalogUI.js';

import { WallPrices } from '../systems/WallShop.js';

import { GameConfig } from '../config/GameConfig.js';
import { FurnitureData } from '../data/FurnitureData.js';
import { ProductData } from '../data/ProductData.js';
import './build.css';
import './classic-build.css';

const BASE = import.meta.env.BASE_URL;

const icon = (name) =>
    `${BASE}assets/build-ui/${name}.png`;

const categories = [
    ['displays', 'Displays', 'display'],
    ['floor', 'Floor', 'floor'],
    ['wallpapers', 'Wallpapers', 'wallpapers'],
    ['decoration', 'Decorations', 'lamp'],
    ['wall-decoration', 'Wall Decorations', 'wall-decoration'],
    ['windows', 'Windows', 'window'],
    ['doors', 'Doors', 'door'],
    ['flags', 'Flags', 'sign'],
    ['coolers', 'Coolers', 'glass-display'],
    ['attractions', 'Attractions', 'attractions'],
    ['checkout', 'Checkout', 'checkout'],
    ['luxury', 'Luxury', 'luxury'],
    ['expand', 'Expand Market', 'expand-market']
];

export default class BuildUI {
    constructor(buildSystem) {
        this.build = buildSystem;
        this.category = 'displays';
        this.page = 0;
        this.pageSize = 6;
        this.mode = 'build';

        this.create();
        this.build.subscribe(() => this.refresh());
        this.refresh();
    }

    create() {
        this.panel = document.createElement('div');
        this.panel.id = 'build-panel';
        this.panel.className = 'hidden classic-build';

        this.panel.innerHTML = `
            <div class="cb-header">
                <div class="classic-side-tabs">
                    <button id="cb-build-tab"
                        title="Build catalog">
                        <img src="${BASE}assets/icons/xp-star.png">
                    </button>

                    <button id="cb-storage-shortcut"
                        title="Inventory">
                        <img src="${icon('display')}">
                    </button>
                </div>

                <button id="cb-inventory-tab">
                    <img src="${icon('inventory-button')}">
                </button>

                <div id="build-status"></div>

                <button id="finish-building">
                    ✓ Finish
                </button>
            </div>

            <div id="build-tools">
                <div class="cb-categories">
                    ${categories.map(([id, name, image]) => `
                        <button
        data-build-category="${id}"
        title="${name}"
        aria-label="${name}"
        ${['flags', 'coolers', 'luxury'].includes(id)
            ? 'disabled' : ''}
    >
                            ${image
                                ? `<img src="${icon(image)}">`
                                : '<span>⚙️</span>'}
                            <small>${name}</small>
                        </button>
                    `).join('')}
                </div>

                <div class="cb-catalog">
                    <div class="cb-navigation">
                        <button data-page="left">
                            <img src="${icon('arrow-left')}">
                        </button>
                        <button data-page="first">
                            <img src="${icon('arrow-first')}">
                        </button>
                    </div>

                    <div id="cb-items"></div>

                    <div class="cb-navigation">
                        <button data-page="right">
                            <img src="${icon('arrow-right')}">
                        </button>
                        <button data-page="last">
                            <img src="${icon('arrow-last')}">
                        </button>
                    </div>
                </div>

                <div class="cb-footer">
                    <div id="selected-furniture"></div>

                    <button id="move-furniture">
                        Move
                    </button>

                    <button id="rotate-furniture">
                        Rotate
                    </button>

                    <button id="sell-furniture">
                        Sell
                    </button>

                    <button id="store-furniture" title="Store in Inventory">Store</button>
                    <span id="cb-page"></span>
                </div>
            </div>
        `;

        document.body.appendChild(this.panel);
        this.bindEvents();

        this.panel.addEventListener('click', event => {
            const buy = event.target.closest(
                '[data-buy-wall-decoration]'
            );

            if (buy && this.build.active) {
                this.build.scene.wallDecorationPlacement
                    ?.startPurchase(
                        buy.dataset.buyWallDecoration
                    );
            }
        });

        const edit = document.createElement('button');

        edit.id = 'edit-wall-decorations';
        edit.textContent = 'Edit Decorations';

        edit.onclick = () => {
            this.build.scene.wallDecorationPlacement
                ?.startEdit();
        };

        this.panel.querySelector('.cb-footer')
            .appendChild(edit);

    }

    getEntries() {
        return Object.entries(FurnitureData)
            .filter(([type, data]) => {
                if (data.hiddenReplacement) return false;
                const name = (
                    type + ' ' +
                    (data.name ?? '') + ' ' +
                    (data.category ?? '') + ' ' +
                    (data.originalCategory ?? '')
                ).toLowerCase();

                if (this.category === 'displays') {
                    return Object.hasOwn(ProductData, type);
                }

                if (this.category === 'checkout') {
                    return /checkout|cashier/.test(name);
                }

                if (this.category === 'floor') {
                    return /floor|tile/.test(name);
                }

                if (this.category === 'wallpapers') {
                    return /wallpaper/.test(name);
                }

                if (this.category === 'doors') {
                    return /door/.test(name);
                }

                if (this.category === 'windows') {
                    return /window/.test(name);
                }

                if (this.category === 'attractions') {
                    const name = String(data.name || '').toLowerCase();

                    return ['attraction', 'attractions', 'coinop', 'booster'].includes(data.category)
                        || /booster|vending|arcade|robot|capsule/.test(name);
                }

                if (this.category === 'decoration') {
                    return !Object.hasOwn(ProductData, type) &&
                        /plant|flower|fountain|decoration|lamp|statue|bench/.test(name);
                }

                return false;
            });
    }

    getMaxPage() {
        if (this.category === 'floor') {
            return Math.max(
                0,
                Math.ceil(
                    getFloorTileEntries(this.mode).length /
                    this.pageSize
                ) - 1
            );
        }

        if (this.category === 'wall-decoration') {
            return 0;
        }

        if (this.category === 'wallpapers') {
            return Math.max(
                0,
                Math.ceil(
                    getWallpaperEntries(this.mode).length /
                    this.pageSize
                ) - 1
            );
        }

        if (this.mode === 'inventory') return Math.max(0, Math.ceil((this.build.scene.furnitureInventory?.getEntries().length ?? 0) / this.pageSize) - 1);

        return Math.max(
            0,
            Math.ceil(this.getEntries().length / this.pageSize) - 1
        );
    }

    bindEvents() {
        const find = (selector) =>
            this.panel.querySelector(selector);

        document.querySelector('#build-button')
            .addEventListener('click', () => {
                if (this.build.active || this.build.pending) {
                    this.panel.classList.toggle('hidden');
                    this.refresh();
                    return;
                }

                document.querySelector('#shop-panel')
                    ?.classList.add('hidden');

                document.querySelector('#product-panel')
                    ?.classList.add('hidden');

                this.mode = 'build';
                this.panel.classList.remove('hidden');
                this.build.requestBuildMode();
                this.refresh();
            });

        find('#cb-build-tab').onclick = () => {
            this.mode = 'build';
            this.page = 0;
            this.refresh();
        };

        find('#cb-inventory-tab').onclick = () => {
            this.mode = 'inventory';
            this.category = 'displays';
            this.page = 0;
            this.refresh();
        };

        find('#cb-storage-shortcut').onclick = () => {
            find('#cb-inventory-tab').click();
        };

        find('#move-furniture').onclick = () =>
            this.build.startMove();

        find('#rotate-furniture').onclick = () =>
            this.build.rotateSelected();

        find('#store-furniture').onclick = () => this.build.storeSelected();

        find('#sell-furniture').onclick = () =>
            this.build.sellSelected();

        find('#finish-building').onclick = () => {
            this.build.finishBuildMode();
            this.panel.classList.add('hidden');
        };

        this.panel.addEventListener('click', event => {
            const category = event.target.closest(
                '[data-build-category]'
            );

            if (category) {
                this.build.scene.floorTilePlacement?.stop(false);
                this.build.scene.wallpaperPlacement?.stop();
                this.build.scene.wallpaperUI?.close();

                this.category = category.dataset.buildCategory;
                this.page = 0;
                this.refresh();
                return;
            }

            if (handleFloorTileClick(this, event)) {
                return;
            }

            if (handleWallpaperClick(this, event)) {
                return;
            }

            const navigation = event.target.closest('[data-page]');

            if (navigation) {
                const max = this.getMaxPage();

                switch (navigation.dataset.page) {
                    case 'first': this.page = 0; break;
                    case 'left': this.page--; break;
                    case 'right': this.page++; break;
                    case 'last': this.page = max; break;
                }

                this.page = Math.max(0, Math.min(max, this.page));
                this.refresh();
                return;
            }

            const wallPurchase = event.target.closest(
                '[data-buy-window]'
            );

            if (wallPurchase && this.build.active) {
                this.build.scene.wallEditor?.startPurchase();
                return;
            }

            const wallEdit = event.target.closest(
                '[data-edit-door]'
            );

            if (wallEdit && this.build.active) {
                this.build.scene.wallEditor?.start();
                return;
            }

            const stored = event.target.closest('[data-stored]');
            if (stored && this.build.active) {
                if (this.build.scene.placement.selectStored(stored.dataset.stored)) this.panel.classList.add('hidden');
                return;
            }

            const purchase = event.target.closest('[data-buy]');

            if (purchase && this.build.active) {
                const type = purchase.dataset.buy;
                const data = FurnitureData[type];

                if (!data) return;

                const economy = this.build.economy;

                if (economy.level <
                    (data.requiredLevel ?? data.level ?? 1)) return;

                if (!economy.canAfford(data.price)) return;

                const scene = this.build.scene;
                const placement =
                    this.build.placement ?? scene?.placement;

                if (!placement) return;

                placement.select(type);
                this.panel.classList.add('hidden');
                return;
            }

            const expand = event.target.closest('[data-expand]');

            if (expand && this.build.active) {
                this.build.expand(expand.dataset.expand);
                this.refresh();
            }
        });
    }

    renderExpansion() {
        const cost = this.build.getExpansionCost();
        const affordable = this.build.economy.canAfford(cost);

        const widthDisabled =
            !affordable ||
            GameConfig.mapWidth + 2 > this.build.maxMapSize;

        const heightDisabled =
            !affordable ||
            GameConfig.mapHeight + 2 > this.build.maxMapSize;

        return `
            <div class="cb-expansion">
                <img src="${icon('expand-market')}">

                <div>
                    <h3>Expand Market</h3>
                    <strong id="market-size">
                        ${GameConfig.mapWidth / 2} ×
                        ${GameConfig.mapHeight / 2} tiles
                    </strong>

                    <p id="expansion-cost">
                        🪙 ${cost.toLocaleString()}
                    </p>
                </div>

                <div class="cb-expand-actions">
                    <button id="expand-width"
                        data-expand="width"
                        ${widthDisabled ? 'disabled' : ''}>
                        Width +1
                    </button>

                    <button id="expand-height"
                        data-expand="height"
                        ${heightDisabled ? 'disabled' : ''}>
                        Length +1
                    </button>
                </div>
            </div>
        `;
    }

    renderCatalog() {
        const items = this.panel.querySelector('#cb-items');

        if (this.category === 'wall-decoration') {
            items.innerHTML = renderWallDecorationCatalog(this);
            return;
        }


        if (this.category === 'floor') {
            this.page = Math.min(
                this.page,
                this.getMaxPage()
            );

            items.innerHTML = renderFloorTileCatalog(this);
            return;
        }

        if (this.category === 'wallpapers') {
            this.page = Math.min(
                this.page,
                this.getMaxPage()
            );

            items.innerHTML = renderWallpaperCatalog(this);
            return;
        }

        if (this.mode === 'inventory') {
            const entries = this.build.scene.furnitureInventory?.getEntries() ?? [];
            this.page = Math.min(this.page, this.getMaxPage());
            items.innerHTML = entries.slice(this.page * this.pageSize, (this.page + 1) * this.pageSize).map(({type, quantity}) => {
                const data = FurnitureData[type];
                if (!data) return '';
                return `<button class="cb-item reference-item" data-stored="${type}" title="${data.name}" ${this.build.active ? '' : 'disabled'}>
                    <div class="cb-item-image">${renderBuildShelfImage(type, data)}</div>
                    <div class="cb-price">×${quantity}</div>
                </button>`;
            }).join('') || '<div class="cb-empty">Inventory is empty.</div>';
            return;
        }

        if (this.category === 'expand') {
            items.innerHTML = this.renderExpansion();
            return;
        }

        if (this.category === 'windows') {
            const affordable = this.build.economy.canAfford(
                WallPrices.window
            );

            items.innerHTML = `
                <div class="cb-item">
                    <small>⭐ Level 1</small>

                    <div class="cb-item-image">
                        <img src="${icon('window')}">
                    </div>

                    <strong>Classic Window</strong>

                    <div class="cb-price">
                        <img src="${BASE}assets/icons/coin.png">
                        ${WallPrices.window}
                    </div>

                    <button data-buy-window
                        ${!affordable || !this.build.active
                            ? 'disabled' : ''}>
                        Buy
                    </button>
                </div>
            `;

            return;
        }

        if (this.category === 'doors') {
            items.innerHTML = `
                <div class="cb-item">
                    <small>⭐ Level 1</small>

                    <div class="cb-item-image">
                        <img src="${icon('door')}">
                    </div>

                    <strong>Market Entrance</strong>

                    <div class="cb-price">
                        Owned
                    </div>

                    <button data-edit-door
                        ${!this.build.active ? 'disabled' : ''}>
                        Move
                    </button>
                </div>
            `;

            return;
        }

        const entries = this.getEntries();
        this.page = Math.min(this.page, this.getMaxPage());

        const visible = entries.slice(
            this.page * this.pageSize,
            (this.page + 1) * this.pageSize
        );

        const economy = this.build.economy;

        items.innerHTML = visible.map(([type, data]) => {
            const level =
                data.requiredLevel ?? data.level ?? 1;

            const locked = economy.level < level;
            const affordable = economy.canAfford(data.price);

            const image = renderBuildShelfImage(type, data);

            return `
                <button
                    class="cb-item reference-item ${locked ? 'cb-locked' : ''}"
                    data-buy="${type}"
                    title="${data.name} — Level ${level}"
                    ${locked || !affordable || !this.build.active ? 'disabled' : ''}
                >
                    <div class="cb-item-image">
                        ${image}
                    </div>

                    ${locked
                        ? `<img
                            class="reference-item-lock"
                            src="${BASE}assets/classic-hud/locked.png"
                            alt="Locked"
                        >`
                        : `<div class="cb-price">
                            <img src="${BASE}assets/icons/coin.png" alt="">
                            <span>${data.price.toLocaleString('en-US')}</span>
                        </div>`
                    }
                </button>
            `;
        }).join('') || `
            <div class="cb-empty">
                No items in this category.
            </div>
        `;
    }

    refresh() {
        const find = (selector) =>
            this.panel.querySelector(selector);

        const selected = this.build.selected;
        const active = this.build.active;
        const pending = this.build.pending;

        find('#build-status').textContent = pending
            ? 'Waiting for customers...'
            : active
                ? 'Drag and drop items onto your store!'
                : 'Market is open';

        find('#build-tools').classList.toggle('hidden', !active);

        find('#finish-building').textContent =
            pending ? 'Cancel' : '✓ Finish';

        find('#selected-furniture').textContent = selected
            ? selected.data.name
            : 'Select furniture';

        find('#move-furniture').disabled = !selected || !active;
        find('#rotate-furniture').disabled = !selected || !active;
        find('#store-furniture').disabled = !selected || !active || this.build.moving;
        find('#sell-furniture').disabled = !selected || !active;

        find('#move-furniture').textContent = this.build.moving
            ? 'Select location'
            : 'Move';

        find('#sell-furniture').textContent = selected
            ? `Sell ${this.build.getSellPrice()}`
            : 'Sell';

        find('#cb-build-tab').classList.toggle(
            'active', this.mode === 'build'
        );

        find('#cb-inventory-tab').classList.toggle(
            'active', this.mode === 'inventory'
        );

        this.panel.querySelectorAll('[data-build-category]')
            .forEach(button => {
                button.classList.toggle(
                    'active',
                    button.dataset.buildCategory === this.category
                );
            });

        this.panel.classList.toggle(
            'has-selected-furniture',
            Boolean(selected && active)
        );

        find('#move-furniture').textContent = '✥';
        find('#move-furniture').title = 'Move';

        find('#rotate-furniture').textContent = '↻';
        find('#rotate-furniture').title = 'Rotate';

        find('#sell-furniture').textContent = '🪙';
        find('#sell-furniture').title = selected
            ? `Sell for ${this.build.getSellPrice()} coins`
            : 'Sell';

        this.renderCatalog();

        const max = this.getMaxPage();

        find('#cb-page').textContent =
            `${this.page + 1} / ${max + 1}`;

        this.panel.querySelectorAll('[data-page]')
            .forEach(button => {
                const direction = button.dataset.page;

                button.disabled =
                    ['first', 'left'].includes(direction)
                        ? this.page === 0
                        : this.page === max;
            });
    }
}
