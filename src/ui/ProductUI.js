// ML10.9

// ML10.8

// ML10.6

import { productMessageTR } from '../visuals/ProductTurkish.js';
import {
    ProductData,
    getProduct,
    getSupplierOffer
} from '../data/ProductData.js';

import {
    DeliveryConfig
} from '../config/DeliveryConfig.js';

import './suppliers.css';
import './damaged-deliveries.css';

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

            <div id="delivery-statistics"></div>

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

        this.panel.addEventListener(
            'click',
            event => this.handleClick(event)
        );
    }

    handleClick(event) {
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
                supplier.dataset.supplier,
                this.selectedItem
            );

            if (result.success) {
                this.showMessage('', true);
                this.close();
            } else {
                this.handleResult(result);
            }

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

            this.handleResult(result);

            return;
        }

        const damaged = event.target.closest(
            '[data-collect-damaged]'
        );

        if (damaged) {
            const result =
                this.delivery.collectDamagedOrder(
                    Number(
                        damaged.dataset.collectDamaged
                    )
                );

            this.handleResult(result);

            return;
        }

        const reject = event.target.closest(
            '[data-reject-delivery]'
        );

        if (reject) {
            const confirmed = window.confirm(
                'Reject this delivery and receive a full refund?'
            );

            if (!confirmed) return;

            const result =
                this.delivery.rejectOrder(
                    Number(
                        reject.dataset.rejectDelivery
                    )
                );

            this.handleResult(result);

            return;
        }

        if (
            event.target.closest('#restock-shelf')
        ) {
            this.restockSelectedItem();
        }
    }

    handleResult(result) {
        this.showMessage(
            result.message,
            result.success
        );

        this.refresh();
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

    setHTML(selector, html) {
        const element =
            this.panel.querySelector(selector);

        if (!element) return;

        if (element.dataset.renderedHtml === html) {
            return;
        }

        element.innerHTML = html;

        element.dataset.renderedHtml = html;
    }

    refresh() {
        const used =
            this.inventory.getTotalStock();

        const reserved =
            this.inventory.reserved;

        const capacity =
            this.inventory.capacity;

        this.panel.querySelector(
            '#warehouse-summary'
        ).textContent =
            `Stockroom: ${used}/${capacity} | Incoming: ${reserved}`;

        this.panel.querySelector(
            '#warehouse-fill'
        ).style.width =
            `${Math.min(
                100,
                (used + reserved) / capacity * 100
            )}%`;

        this.renderProductTabs();

        this.renderSelectedProduct();

        this.renderSuppliers();

        this.renderDeliveryStatistics();

        this.renderDeliveries();
    }

    renderProductTabs() {
        const html = Object.entries(ProductData).filter(([,d])=>!d.hiddenReplacement).sort(([,a],[,b])=>a.sellPrice-b.sellPrice||(a.rank108??999)-(b.rank108??999))
            .map(([type, product]) => `
                <button
                    class="product-tab ${type === this.selectedType
                    ? 'active'
                    : ''
                }"

                    data-product="${type}"
                >
                    <span>${product.sheet109?'<img width="38" height="38" style="object-fit:contain" src="'+import.meta.env.BASE_URL+'assets/stands109/s'+product.sheet109+'-0.webp" alt="">':product.icon}</span>

                    <small>${product.name}</small>
                </button>
            `).join('');

        this.setHTML(
            '#product-tabs',
            html
        );
    }

    renderSelectedProduct() {
        const product =
            ProductData[this.selectedType];

        const stock =
            this.inventory.getStock(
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

        const html = `
            <div class="selected-product-icon">
                ${product.sheet109?'<img width="38" height="38" style="object-fit:contain" src="'+import.meta.env.BASE_URL+'assets/stands109/s'+product.sheet109+'-0.webp" alt="">':product.icon}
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
                    item.stock >=
                    item.data.capacity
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

        this.setHTML(
            '#selected-product',
            html
        );
    }

    renderSuppliers() {
        const product =
            ProductData[this.selectedType];

        const html = product.suppliers.map(
            supplier => {
                const offer = getSupplierOffer(
                    this.selectedType,
                    supplier.id
                );

                const damageEnabled =
                    DeliveryConfig.damage.enabled &&
                    this.economy.level >=
                    DeliveryConfig.damage.minimumLevel;

                const risk = damageEnabled
                    ? Math.round(
                        this.delivery.getDamageChance(
                            supplier.id
                        ) * 100
                    )
                    : 0;

                const disabled =
                    !this.economy.canAfford(
                        offer.cost
                    ) ||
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
                            <p>
                                📦 ${offer.quantity} units
                            </p>

                            <p>
                                ⏱ ${this.formatTime(
                    offer.duration
                )}
                            </p>

                            <p>
                                Cost: 🪙 ${offer.cost}
                            </p>

                            <p class="supplier-profit">
                                Potential profit: +${offer.profit}
                            </p>

                            <p class="supplier-risk">
                                Damage risk: ${risk}%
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

        this.setHTML(
            '#supplier-grid',
            html
        );
    }

    renderDeliveryStatistics() {
        const stats =
            this.delivery.getStatistics();

        const html = `
            <div class="delivery-statistics-grid">
                <div>
                    <span>Orders</span>

                    <strong>
                        ${stats.totalOrders}
                    </strong>
                </div>

                <div>
                    <span>Completed</span>

                    <strong>
                        ${stats.completedOrders}
                    </strong>
                </div>

                <div>
                    <span>Damaged</span>

                    <strong class="damaged-stat">
                        ${stats.damagedOrders}
                    </strong>
                </div>

                <div>
                    <span>Rejected</span>

                    <strong>
                        ${stats.rejectedOrders}
                    </strong>
                </div>

                <div>
                    <span>Refunds</span>

                    <strong>
                        🪙 ${stats.refundedCoins}
                    </strong>
                </div>
            </div>
        `;

        this.setHTML(
            '#delivery-statistics',
            html
        );
    }

    renderDeliveries() {
        if (this.delivery.orders.length === 0) {
            this.setHTML(
                '#delivery-list',
                `
                    <p class="empty-deliveries">
                        No active deliveries.
                    </p>
                `
            );

            return;
        }

        const html = this.delivery.orders.map(
            order => {
                const product =
                    getProduct(order.type) ?? {
                        name: 'Unknown Product',
                        icon: '📦'
                    };

                const ready =
                    order.status === 'ready';

                const damaged =
                    order.status === 'damaged';

                const progress = Math.min(
                    100,
                    (
                        1 -
                        order.remaining /
                        order.duration
                    ) * 100
                );

                let statusText =
                    this.formatTime(
                        order.remaining
                    );

                if (ready) {
                    statusText = 'Ready!';
                }

                if (damaged) {
                    statusText = '⚠️ Damaged!';
                }

                return `
                    <div class="
                        delivery-card
                        ${ready ? 'delivery-ready' : ''}
                        ${damaged ? 'delivery-damaged' : ''}
                    ">
                        <div class="delivery-info">
                            <span>
                                ${product.sheet109?'<img width="38" height="38" style="object-fit:contain" src="'+import.meta.env.BASE_URL+'assets/stands109/s'+product.sheet109+'-0.webp" alt="">':product.icon}
                                ${order.quantity}
                                ${product.name}
                            </span>

                            <strong>
                                ${statusText}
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
                        ? this.renderReadyOrder(
                            order
                        )
                        : ''
                    }

                        ${damaged
                        ? this.renderDamagedOrder(
                            order
                        )
                        : ''
                    }
                    </div>
                `;
            }
        ).join('');

        this.setHTML(
            '#delivery-list',
            html
        );
    }

    renderReadyOrder(order) {
        return `
            <button
                class="collect-delivery"

                data-collect="${order.id}"
            >
                ✓ Collect Delivery
            </button>
        `;
    }

    renderDamagedOrder(order) {
        return `
            <div class="damaged-delivery-details">
                <div class="damaged-delivery-title">
                    ⚠️ Damaged Delivery
                </div>

                <div class="damage-detail-row">
                    <span>Ordered products</span>

                    <strong>
                        ${order.quantity}
                    </strong>
                </div>

                <div class="damage-detail-row">
                    <span>Usable products</span>

                    <strong class="usable-quantity">
                        ${order.usableQuantity}
                    </strong>
                </div>

                <div class="damage-detail-row">
                    <span>Damaged products</span>

                    <strong class="damaged-quantity">
                        ${order.damagedQuantity}
                    </strong>
                </div>

                <div class="damage-detail-row">
                    <span>Partial refund</span>

                    <strong>
                        🪙 ${order.refundAmount}
                    </strong>
                </div>

                <div class="damaged-delivery-actions">
                    <button
                        class="collect-usable"

                        data-collect-damaged="${order.id}"
                    >
                        Collect ${order.usableQuantity} & Refund
                    </button>

                    <button
                        class="reject-delivery"

                        data-reject-delivery="${order.id}"
                    >
                        Reject — 🪙 ${order.cost}
                    </button>
                </div>
            </div>
        `;
    }

    showMessage(message, success) {
        const element =
            this.panel.querySelector(
                '#product-message'
            );

        element.textContent = productMessageTR(message);

        element.style.color = success
            ? '#36872c'
            : '#c43b3b';
    }
}
