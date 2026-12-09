import {
    ProductData,
    getSupplierOffer
} from '../data/ProductData.js';

import './suppliers.css';

export default class ProductUI {
    constructor(inventory, delivery, economy) {
        this.inventory = inventory;
        this.delivery = delivery;
        this.economy = economy;

        this.selectedType = 'shelf';
        this.selectedItem = null;

        this.create();

        this.inventory.subscribe(
            () => this.refresh()
        );

        this.delivery.subscribe(
            () => this.refresh()
        );

        this.refresh();
    }

    create() {
        this.panel = document.createElement('div');

        this.panel.id = 'product-panel';
        this.panel.className = 'hidden';

        this.panel.innerHTML = `
            <div class="product-header">
                <h2>📦 Stockroom & Suppliers</h2>

                <button id="close-products">
                    ✕
                </button>
            </div>

            <div id="warehouse-summary"></div>

            <div class="warehouse-track">
                <div id="warehouse-fill"></div>
            </div>

            <div id="product-message"></div>

            <div id="product-tabs"></div>

            <div id="selected-product"></div>

            <div id="supplier-grid"></div>

            <h3 class="delivery-title">
                🚚 Deliveries
            </h3>

            <div id="delivery-list"></div>
        `;

        document.body.appendChild(this.panel);

        document.querySelector('#products-button')
            .addEventListener('click', () => {
                document.querySelector('#shop-panel')
                    ?.classList.add('hidden');

                this.selectedItem = null;

                this.panel.classList.toggle('hidden');

                this.refresh();
            });

        this.panel.querySelector('#close-products')
            .addEventListener('click', () => {
                this.close();
            });

        this.panel.addEventListener('click', event => {
            const tab = event.target.closest(
                '[data-product]'
            );

            if (tab) {
                this.selectedType =
                    tab.dataset.product;

                this.selectedItem = null;

                this.showMessage('', true);
                this.refresh();

                return;
            }

            const supplier = event.target.closest(
                '[data-supplier]'
            );

            if (supplier) {
                const result = this.delivery.placeOrder(
                    this.selectedType,
                    supplier.dataset.supplier
                );

                this.showMessage(
                    result.message,
                    result.success
                );

                this.refresh();

                return;
            }

            const collect = event.target.closest(
                '[data-collect]'
            );

            if (collect) {
                const result =
                    this.delivery.collectOrder(
                        Number(collect.dataset.collect)
                    );

                this.showMessage(
                    result.message,
                    result.success
                );

                this.refresh();

                return;
            }

            if (event.target.closest('#restock-shelf')) {
                this.restockSelectedItem();
            }
        });
    }

    openForFurniture(item) {
        if (!ProductData[item.type]) return;

        this.selectedType = item.type;
        this.selectedItem = item;

        document.querySelector('#shop-panel')
            ?.classList.add('hidden');

        document.querySelector('#build-panel')
            ?.classList.add('hidden');

        this.panel.classList.remove('hidden');

        this.showMessage('', true);

        this.refresh();
    }

    close() {
        this.selectedItem = null;

        this.panel.classList.add('hidden');
    }

    restockSelectedItem() {
        const item = this.selectedItem;

        if (!item) return;

        if (
            !this.delivery.scene.placement.items
                .includes(item)
        ) {
            this.selectedItem = null;
            this.refresh();
            return;
        }

        if (
            this.delivery.scene.buildSystem?.active ||
            this.delivery.scene.buildSystem?.pending
        ) {
            this.showMessage(
                'Finish building first.',
                false
            );

            return;
        }

        const quantity =
            this.inventory.restockFurniture(item);

        if (quantity <= 0) {
            this.showMessage(
                'Shelf is full or stockroom is empty.',
                false
            );

            return;
        }

        this.economy.addXP(1);

        this.showMessage(
            `${quantity} products added to shelf!`,
            true
        );

        this.refresh();
    }

    formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remaining = seconds % 60;

        if (minutes === 0) {
            return `${remaining}s`;
        }

        return `${minutes}m ${remaining}s`;
    }

    refresh() {
        const used = this.inventory.getTotalStock();
        const reserved = this.inventory.reserved;
        const capacity = this.inventory.capacity;

        this.panel.querySelector(
            '#warehouse-summary'
        ).textContent =
            `Stockroom: ${used}/${capacity} | Incoming: ${reserved}`;

        this.panel.querySelector(
            '#warehouse-fill'
        ).style.width =
            `${Math.min(100, (used + reserved) / capacity * 100)}%`;

        this.renderProductTabs();
        this.renderSelectedProduct();
        this.renderSuppliers();
        this.renderDeliveries();
    }

    renderProductTabs() {
        const tabs = this.panel.querySelector(
            '#product-tabs'
        );

        tabs.innerHTML = Object.entries(ProductData)
            .map(([type, product]) => `
                <button
                    class="product-tab ${type === this.selectedType
                    ? 'active'
                    : ''
                }"
                    data-product="${type}"
                >
                    <span>${product.icon}</span>
                    <small>${product.name}</small>
                </button>
            `).join('');
    }

    renderSelectedProduct() {
        const product =
            ProductData[this.selectedType];

        const stock = this.inventory.getStock(
            this.selectedType
        );

        const item = this.selectedItem;

        const validItem =
            item &&
            this.delivery.scene.placement.items
                .includes(item);

        if (!validItem) {
            this.selectedItem = null;
        }

        this.panel.querySelector(
            '#selected-product'
        ).innerHTML = `
            <div class="selected-product-icon">
                ${product.icon}
            </div>

            <div class="selected-product-info">
                <h3>${product.name}</h3>

                <p>In stockroom: ${stock}</p>

                <p>
                    Sell price:
                    🪙 ${product.sellPrice}
                </p>

                ${validItem
                ? `
                            <p>
                                Shelf stock:
                                ${item.stock}/${item.data.capacity}
                            </p>

                            <button
                                id="restock-shelf"
                                ${stock === 0 ||
                    item.stock >= item.data.capacity
                    ? 'disabled'
                    : ''
                }
                            >
                                📦 Restock Shelf
                            </button>
                        `
                : ''
            }
            </div>
        `;
    }

    renderSuppliers() {
        const product =
            ProductData[this.selectedType];

        const grid = this.panel.querySelector(
            '#supplier-grid'
        );

        grid.innerHTML = product.suppliers.map(
            supplier => {
                const offer = getSupplierOffer(
                    this.selectedType,
                    supplier.id
                );

                const disabled =
                    !this.economy.canAfford(offer.cost) ||
                    this.inventory.getAvailableSpace() <
                    offer.quantity ||
                    this.delivery.orders.length >=
                    this.delivery.maxOrders;

                return `
                    <div class="supplier-card">
                        <div class="supplier-icon">
                            ${offer.icon}
                        </div>

                        <h3>${offer.name}</h3>

                        <div class="supplier-details">
                            <p>📦 ${offer.quantity} units</p>

                            <p>
                                ⏱ ${this.formatTime(offer.duration)}
                            </p>

                            <p>
                                Cost: 🪙 ${offer.cost}
                            </p>

                            <p class="supplier-profit">
                                Profit: +${offer.profit}
                            </p>
                        </div>

                        <button
                            data-supplier="${offer.id}"
                            ${disabled ? 'disabled' : ''}
                        >
                            Order
                        </button>
                    </div>
                `;
            }
        ).join('');
    }

    renderDeliveries() {
        const list = this.panel.querySelector(
            '#delivery-list'
        );

        if (this.delivery.orders.length === 0) {
            list.innerHTML = `
                <p class="empty-deliveries">
                    No active deliveries.
                </p>
            `;

            return;
        }

        list.innerHTML = this.delivery.orders.map(
            order => {
                const product = ProductData[order.type];

                const ready =
                    order.status === 'ready';

                const progress = Math.min(
                    100,
                    (1 - order.remaining / order.duration) * 100
                );

                return `
                    <div class="delivery-card ${ready ? 'delivery-ready' : ''
                    }">
                        <div class="delivery-info">
                            <span>
                                ${product.icon}
                                ${order.quantity}
                                ${product.name}
                            </span>

                            <strong>
                                ${ready
                        ? 'Ready!'
                        : this.formatTime(order.remaining)
                    }
                            </strong>
                        </div>

                        <small>
                            ${order.supplierName}
                        </small>

                        <div class="delivery-track">
                            <div
                                class="delivery-fill"
                                style="width: ${progress}%"
                            ></div>
                        </div>

                        ${ready
                        ? `
                                    <button
                                        class="collect-delivery"
                                        data-collect="${order.id}"
                                    >
                                        ✓ Collect Delivery
                                    </button>
                                `
                        : ''
                    }
                    </div>
                `;
            }
        ).join('');
    }

    showMessage(message, success) {
        const element = this.panel.querySelector(
            '#product-message'
        );

        element.textContent = message;

        element.style.color = success
            ? '#36872c'
            : '#c43b3b';
    }
}