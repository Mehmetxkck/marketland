import { productNameTR } from './ProductTurkish.js';
import ProductUI from '../ui/ProductUI.js';

import {
    getProductStorageKey
} from '../data/ProductIdentity.js';

import {
    getProductById
} from '../data/ProductCatalog.js';

import {
    resolveProductImage
} from '../data/ProductImages.js';

import {
    productMastery
} from '../systems/ProductMasterySystem.js';

import './product-selection.css';

const BASE = import.meta.env.BASE_URL;

function renderSelection(ui) {
    const scene = ui.delivery.scene;

    const container =
        document.querySelector('#selected-product');

    if (!container) return;

    container.querySelector(
        '.individual-product-selection'
    )?.remove();

    const item = ui.selectedItem;

    if (
        !item ||
        !scene.productSelection ||
        !scene.placement.items.includes(item)
    ) {
        return;
    }

    const options =
        scene.productSelection.getOptions(item);

    if (options.length < 2) return;

    const panel = document.createElement('div');

    panel.className =
        'individual-product-selection';

    panel.innerHTML = `
        <div class="product-selection-heading">
            Ürün Seç
        </div>

        <div class="product-selection-grid">
            ${options.map(product => {
                const image = resolveProductImage(
                    product.category,
                    product.id
                );

                const stars =
                    productMastery.getStars(product.id);

                return `
                    <button
                        class="individual-product-option
                            ${product.selected ? 'selected' : ''}"
                        data-select-product="${product.id}"
                        ${!product.unlocked ? 'disabled' : ''}
                    >
                        ${image
                            ? `<img src="${BASE}assets/products/${image}"
                                    alt="${productNameTR(product)}">`
                            : `<span>${product.icon}</span>`
                        }

                        <strong>${productNameTR(product)}</strong>

                        <span class="selection-stars">
                            ${'★'.repeat(stars)}
                            ${'☆'.repeat(3 - stars)}
                        </span>

                        <small>
                            Birim Fiyat: ${product.sellPrice}
                        </small>

                        <small>
                            Depo: ${product.stock}
                        </small>

                        <span class="selection-action">
                            ${product.selected
                                ? 'Seçili'
                                : product.unlocked
                                    ? 'Seç'
                                    : 'Kilitli'
                            }
                        </span>
                    </button>
                `;
            }).join('')}
        </div>

        <div class="selection-hint">
            Ürünü değiştirmek için müşterilerin çıkmasını bekle.
        </div>
    `;

    container.prepend(panel);
}

export function installProductSelectionUI() {
    const prototype = ProductUI.prototype;

    if (prototype.individualSelectionInstalled) {
        return;
    }

    prototype.individualSelectionInstalled = true;

    const originalOpen = prototype.openForFurniture;
    const originalRefresh = prototype.refresh;
    const originalClick = prototype.handleClick;

    prototype.openForFurniture = function (item) {
        const result = originalOpen.call(this, item);

        if (getProductById(item.productId)) {
            this.selectedType =
                getProductStorageKey(item.productId);

            this.refresh();
        }

        return result;
    };

    prototype.refresh = function (...args) {
        const result =
            originalRefresh.apply(this, args);

        renderSelection(this);

        return result;
    };

    prototype.handleClick = function (event) {
        const button = event.target.closest(
            '[data-select-product]'
        );

        if (!button) {
            return originalClick.call(this, event);
        }

        const scene = this.delivery.scene;

        const result = scene.productSelection.select(
            this.selectedItem,
            button.dataset.selectProduct
        );

        if (result.success) {
            this.selectedType =
                getProductStorageKey(
                    this.selectedItem.productId
                );

            this.refresh();
        }

        this.showMessage(
            result.message,
            result.success
        );
    };
}

installProductSelectionUI();
