import { orderProgress } from '../systems/OrderMastery.js';
import { getProduct } from '../data/ProductData.js';
import {
    resolveProductImage
} from '../data/ProductImages.js';

import ProductUI from '../ui/ProductUI.js';

import {
    ProductData,
    getSupplierOffer
} from '../data/ProductData.js';

import {
    DeliveryConfig
} from '../config/DeliveryConfig.js';

import './original-suppliers.css';
import './original-suppliers-v2.css';
import './supplier-reference.css';

const BASE_URL = import.meta.env.BASE_URL;

const CHARACTERS = {
    janice: {
        name: 'Janice',
        image: 'janice.png'
    },

    laura: {
        name: 'Laura',
        image: 'laura.png'
    },

    bernard: {
        name: 'Bernard',
        image: 'bernard.png'
    },

    rupert: {
        name: 'Rupert',
        image: 'rupert.png'
    },

    eric: {
        name: 'Eric',
        image: 'eric.png'
    }
};

const SUPPLIER_GROUPS = {
    vegetable: [
        'rupert',
        'janice',
        'eric'
    ],

    newspaper: [
        'janice',
        'laura',
        'bernard'
    ],

    fruit: [
        'rupert',
        'janice',
        'eric'
    ],

    books: [
        'janice',
        'laura',
        'bernard'
    ],

    default: [
        'janice',
        'laura',
        'bernard'
    ],
    bakery: ['rupert', 'janice', 'eric'],
    nuts: ['rupert', 'janice', 'eric'],
};

const RIBBONS = [
    'Quick Delivery!',
    'Really Preferable!',
    'Mass Shipment!'
];

function escapeHTML(value) {
    return String(value ?? '').replace(
        /[&<>"']/g,
        character => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        })[character]
    );
}

function formatNumber(value) {
    return Number(value || 0)
        .toLocaleString('en-US');
}

function formatDuration(seconds) {
    seconds = Math.max(
        0,
        Math.ceil(Number(seconds) || 0)
    );

    const days = Math.floor(seconds / 86400);
    const hours = Math.floor(seconds / 3600) % 24;
    const minutes = Math.floor(seconds / 60) % 60;
    const remaining = seconds % 60;

    const parts = [];

    if (days) {
        parts.push(
            `${days} ${days === 1 ? 'day' : 'days'}`
        );
    }

    if (hours) {
        parts.push(`${hours} hrs`);
    }

    if (minutes) {
        parts.push(`${minutes} ${minutes === 1 ? 'min' : 'mins'}`);
    }

    if (remaining || !parts.length) {
        parts.push(`${remaining}s`);
    }

    return parts.join(' ');
}

function getProductImage(type) {
    const product = getProduct(type);

    if (!product) {
        return '<span>📦</span>';
    }

    const imageFile = resolveProductImage(
        type,
        product.productId
    );

    if (imageFile) {
        return `
            <img
                class="original-product-image"
                src="${BASE_URL}assets/products/${encodeURIComponent(imageFile)}"
                alt="${escapeHTML(product.name)}"
                draggable="false"
            >
        `;
    }

    if (product.originalSprite) {
        return `
            <img
                src="${BASE_URL}assets/shelves/${encodeURIComponent(product.originalSprite)}.png"
                alt="${escapeHTML(product.name)}"
                draggable="false"
            >
        `;
    }

    return `
        <span class="supplier-product-emoji">
            ${escapeHTML(product.icon ?? '📦')}
        </span>
    `;
}

function getCharacter(type, index) {
    const normalizedType = String(type ?? '')
        .toLowerCase()
        .replace(/^product:/, '');

    const aliases = {
        fresh_fruit: 'fruit',
        vegetables: 'vegetable',
        bread: 'bakery'
    };

    const groupKey =
        aliases[normalizedType] ?? normalizedType;

    const group =
        SUPPLIER_GROUPS[groupKey] ??
        SUPPLIER_GROUPS.default;

    const id = String(
        group[index % group.length] ?? 'janice'
    ).toLowerCase();

    return CHARACTERS[id] ?? CHARACTERS.janice;
}

function getRewards(quantity) {
    const rewards = DeliveryConfig.rewards;

    return Math.max(
        rewards.minimumXP,

        Math.floor(
            quantity / rewards.productsPerXP
        )
    );
}

function getStockableItems(ui) {
    const scene = ui.delivery.scene;

    return scene.placement.items.filter(
        item =>
            ui.inventory.getFurnitureStorageKey(item) === ui.selectedType &&
            item.stock < item.data.capacity
    );
}

function stockAll(ui) {
    const scene = ui.delivery.scene;

    if (
        scene.buildSystem?.active ||
        scene.buildSystem?.pending
    ) {
        ui.showMessage(
            'Finish building first.',
            false
        );

        return;
    }

    let total = 0;

    for (const item of getStockableItems(ui)) {
        const quantity =
            ui.inventory.restockFurniture(item);

        if (quantity > 0) {
            total += quantity;

            ui.economy.addXP(1);
        }
    }

    if (total > 0) {
        ui.showMessage(
            `${total} products stocked!`,
            true
        );
    } else {
        ui.showMessage(
            'No products available or shelves are full.',
            false
        );
    }

    ui.refresh();
}

function renderOriginalSelectedProduct() {
    const product =
        getProduct(this.selectedType);

    if (!product) return;

    const stock =
        this.inventory.getStock(
            this.selectedType
        );

    const totalStock =
        this.inventory.hasIndependentCapacity(this.selectedType)
            ? this.inventory.getStock(this.selectedType)
            : this.inventory.getSharedStock();

    const capacity =
        this.inventory.getCapacity(this.selectedType);

    const canStock =
        stock > 0 &&
        getStockableItems(this).length > 0;

    const selectedItem = this.selectedItem;

    const validItem =
        selectedItem &&
        this.delivery.scene.placement.items
            .includes(selectedItem);

    if (!validItem) {
        this.selectedItem = null;
    }

    const cardSystem =
        this.delivery.scene.deliveryCardSystem;

    const canInstantServe = Boolean(
        validItem &&
        cardSystem?.canUseProductCard(selectedItem)
    );

    const mastery = orderProgress(this.selectedType);
    const stars = count => Array.from({length: 3}, (_, i) =>
        `<span class="product-star ${i < count ? 'star-gold' : 'star-gray'}">★</span>`).join('');
    const html = `
        <div class="original-product-stars" tabindex="0" aria-label="Product mastery">
            ${stars(mastery.stars)}
            <div class="order-mastery-tooltip" role="tooltip">
                <div class="order-mastery-heading"><span>${mastery.stars === 3 ? 'Mastery complete!' : 'Order more to win a Star!'}</span><span>${formatNumber(mastery.total)}/${formatNumber(mastery.target)}</span></div>
                <div class="order-mastery-row"><span>${stars(1)}</span><img src="${BASE_URL}assets/icons/coin.png" alt="">Decreases Cost 10%</div>
                <div class="order-mastery-row"><span>${stars(2)}</span><span>📦</span>Increase Quantity 10%</div>
                <div class="order-mastery-row"><span>${stars(3)}</span><img src="${BASE_URL}assets/icons/xp-star.png" alt="">Increases XP 10%</div>
            </div>
        </div>

        <div class="original-product-header">

            <div class="original-product-information">

                <div class="original-product-picture">
                    ${getProductImage(
        this.selectedType
    )}
                </div>

                <div class="original-product-description">

                    <h2>
                        ${escapeHTML(product.name)}
                    </h2>

                    <div class="original-unit-price">

                        <img class="supplier-coin-icon" src="${BASE_URL}assets/icons/coin.png" alt="">

                        <div>
                            Unit Price:

                            <strong>
                                ${formatNumber(
        product.sellPrice
    )}
                            </strong>
                        </div>

                    </div>

                    ${validItem
            ? `
                                <small class="selected-shelf-stock">
                                    Shelf:
                                    ${selectedItem.stock}
                                    /
                                    ${selectedItem.data.capacity}
                                </small>
                            `
            : ''
        }

                </div>

            </div>

            <div class="original-stock-controls">

                <div class="original-stock-buttons">

                    <button
                        id="original-stock-all"
                        class="stock-action-button stock-all-button"
                        ${canStock ? '' : 'disabled'}
                    >
                        <span><img src="${BASE_URL}assets/supplier-actions/stock-all.png" alt=""></span>

                        <strong>Stock All</strong>
                    </button>

                    <button
                        id="original-instant-serve"
                        class="stock-action-button instant-serve-button"
                        ${canInstantServe ? '' : 'disabled'}
                        title="Instantly refill this display"
                    >
                        <span><img src="${BASE_URL}assets/supplier-actions/instant-serve.png" alt=""></span>

                        <strong>Instant Serve</strong>
                    </button>

                </div>

                <div class="original-stock-capacity"
                     style="--stock-progress: ${Math.max(0, Math.min(100, totalStock / Math.max(1, capacity) * 100))}%"
                     title="Total warehouse stock">

                    <span>📦</span>

                    <strong>
                        ${formatNumber(totalStock)}
                        /
                        ${formatNumber(capacity)}
                    </strong>

                </div>

                <small class="original-selected-stock">
                    Selected product:
                    ${formatNumber(stock)}
                </small>

            </div>

        </div>
    `;

    this.setHTML(
        '#selected-product',
        html
    );
}

function renderOriginalSuppliers() {
    const product =
        getProduct(this.selectedType);

    if (!product) return;

    const html = product.suppliers.map(
        (supplier, index) => {

            const offer = getSupplierOffer(
                this.selectedType,
                supplier.id
            );

            if (!offer) return '';

            const character = getCharacter(
                this.selectedType,
                index
            );

            const validation =
                this.delivery.canPlaceOrder(
                    this.selectedType,
                    supplier.id
                );

            const rewards =
                Number.isSafeInteger(offer.xp)
                    ? offer.xp
                    : getRewards(offer.quantity);

            return `
                <article class="classic-supplier-card">

                    <div class="classic-supplier-ribbon">
                        <span class="classic-ribbon-text">${escapeHTML(
                RIBBONS[index] ?? 'Delivery!'
            )}</span>
                    </div>

                    <div class="classic-character-picture">

                        <img
                            src="${BASE_URL}assets/suppliers/${character.image}"
                            alt="${character.name}"
                            draggable="false"
                        >

                    </div>

                    <h3 class="classic-character-name">
                        ${character.name}
                    </h3>

                    <div class="classic-delivery-time">

                        <img class="classic-clock" src="${BASE_URL}assets/suppliers/clock.png" alt="">

                        <strong>
                            ${formatDuration(
                offer.duration
            )}
                        </strong>

                    </div>

                    <div class="classic-supplier-stats">

                        <div class="classic-stat-row">

                            <span class="classic-stat-label">

                                <img class="supplier-coin-icon" src="${BASE_URL}assets/icons/coin.png" alt="">

                                Cost

                            </span>

                            <strong>
                                ${formatNumber(offer.cost)}
                            </strong>

                        </div>

                        <div class="classic-stat-row">

                            <span class="classic-stat-label">

                                <span class="classic-box-icon">
                                    📦
                                </span>

                                Quantity

                            </span>

                            <strong>
                                ${formatNumber(offer.quantity)}
                            </strong>

                        </div>

                        <div class="classic-stat-row">

                            <span class="classic-stat-label">

                                <img class="classic-xp-icon" src="${BASE_URL}assets/icons/xp-star.png" alt="">

                                Rewards

                            </span>

                            <strong>
                                ${formatNumber(rewards)}
                            </strong>

                        </div>

                    </div>

                    <button
                        class="classic-order-button"

                        data-supplier="${escapeHTML(offer.id)}"

                        title="${escapeHTML(
                validation.message
            )}"

                        ${validation.success ? '' : 'disabled'}
                    >
                        Order
                    </button>

                </article>
            `;
        }
    ).join('');

    this.setHTML(
        '#supplier-grid',
        html
    );
}

function preparePanel(ui) {
    const panel = ui.panel;

    panel.classList.add(
        'classic-supplier-panel'
    );

    const heading = document.createElement('h3');

    heading.id = 'classic-order-heading';

    heading.textContent = 'Order More!';

    panel.querySelector(
        '#supplier-grid'
    )?.before(heading);

    const productToggle =
        document.createElement('button');

    productToggle.id =
        'classic-product-catalog-toggle';

    productToggle.textContent =
        'Products ▾';

    productToggle.type = 'button';

    panel.querySelector(
        '#product-tabs'
    )?.before(productToggle);

    panel.classList.add(
        'classic-catalog-collapsed'
    );

    productToggle.addEventListener(
        'click',
        () => {

            const collapsed =
                panel.classList.toggle(
                    'classic-catalog-collapsed'
                );

            productToggle.textContent =
                collapsed
                    ? 'Products ▾'
                    : 'Products ▴';
        }
    );

    const deliveryTitle =
        panel.querySelector('.delivery-title');

    if (deliveryTitle) {

        deliveryTitle.textContent =
            '🚚 Deliveries';

        deliveryTitle.classList.add(
            'classic-delivery-heading'
        );
    }
}

export function installOriginalSupplierUI() {
    const prototype =
        ProductUI.prototype;

    if (prototype.classicSupplierInstalled) {
        return;
    }

    prototype.classicSupplierInstalled = true;

    const originalCreate =
        prototype.create;

    const originalRefresh =
        prototype.refresh;

    const originalHandleClick =
        prototype.handleClick;

    prototype.create = function (...args) {

        const result =
            originalCreate.apply(this, args);

        preparePanel(this);

        return result;
    };

    prototype.renderSuppliers =
        renderOriginalSuppliers;

    prototype.refresh = function (...args) {

        // Ensure the classic product renderer takes
        // precedence over earlier catalog upgrades.

        this.renderSelectedProduct =
            renderOriginalSelectedProduct;

        return originalRefresh.apply(
            this,
            args
        );
    };

    prototype.handleClick = function (event) {

        if (
            event.target.closest(
                '#original-instant-serve'
            )
        ) {
            const cards =
                this.delivery.scene.deliveryCardSystem;

            const item = this.selectedItem;

            if (
                cards &&
                item &&
                cards.canUseProductCard(item)
            ) {
                cards.useProductCard(item);
                this.refresh();
            }

            return;
        }


        if (
            event.target.closest(
                '#original-stock-all'
            )
        ) {
            stockAll(this);

            return;
        }

        return originalHandleClick.call(
            this,
            event
        );
    };
}

installOriginalSupplierUI();