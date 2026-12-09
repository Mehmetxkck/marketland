import {
    ProductData
} from '../data/ProductData.js';

import './delivery-cards.css';

export default class DeliveryCardUI {
    constructor(system) {
        this.system = system;

        this.lastRenderedOrders = '';

        this.createToolbar();

        this.createPanel();

        this.refresh();
    }

    createToolbar() {
        this.toolbar =
            document.createElement('div');

        this.toolbar.id =
            'delivery-card-toolbar';

        this.toolbar.innerHTML = `
            <button
                id="product-card-button"
                class="delivery-card-button"
                title="Product Card"
            >
                <span class="delivery-card-icon">
                    📦
                </span>

                <span class="delivery-card-name">
                    Product
                </span>

                <span
                    id="product-card-count"
                    class="delivery-card-count"
                >
                    0
                </span>
            </button>

            <button
                id="quick-delivery-card-button"
                class="delivery-card-button"
                title="Quick Delivery Card"
            >
                <span class="delivery-card-icon">
                    ⚡
                </span>

                <span class="delivery-card-name">
                    Quick Delivery
                </span>

                <span
                    id="quick-delivery-card-count"
                    class="delivery-card-count"
                >
                    0
                </span>
            </button>
        `;

        const existingToolbar =
            document.querySelector('#card-toolbar');

        if (existingToolbar) {
            existingToolbar.appendChild(
                this.toolbar
            );
        } else {
            document.body.appendChild(
                this.toolbar
            );
        }

        this.productButton =
            this.toolbar.querySelector(
                '#product-card-button'
            );

        this.quickButton =
            this.toolbar.querySelector(
                '#quick-delivery-card-button'
            );

        this.productButton.addEventListener(
            'click',
            () => {
                this.system.toggleProductSelection();
            }
        );

        this.quickButton.addEventListener(
            'click',
            () => {
                this.system.openQuickDeliveryPanel();
            }
        );

        this.selectionMessage =
            document.createElement('div');

        this.selectionMessage.id =
            'product-card-selection-message';

        this.selectionMessage.className =
            'hidden';

        this.selectionMessage.textContent =
            '📦 Select a product shelf — ESC to cancel';

        document.body.appendChild(
            this.selectionMessage
        );
    }

    createPanel() {
        this.panel =
            document.createElement('section');

        this.panel.id =
            'delivery-card-panel';

        this.panel.className = 'hidden';

        this.panel.innerHTML = `
            <div class="delivery-card-header">
                <h2>⚡ Quick Delivery</h2>

                <button id="close-delivery-cards">
                    ✕
                </button>
            </div>

            <div class="delivery-card-summary">
                <div class="quick-card-large">
                    ⚡
                </div>

                <strong id="quick-card-available">
                    0 Cards Available
                </strong>

                <p>
                    Complete an incoming delivery
                    instantly using one card.
                </p>
            </div>

            <h3>Incoming Deliveries</h3>

            <div id="quick-delivery-orders"></div>

            <h3>Card Statistics</h3>

            <div class="delivery-card-statistics">
                <div>
                    <span>Product Cards used</span>

                    <strong id="product-cards-used">
                        0
                    </strong>
                </div>

                <div>
                    <span>Products generated</span>

                    <strong id="card-products-generated">
                        0
                    </strong>
                </div>

                <div>
                    <span>Quick Cards used</span>

                    <strong id="quick-cards-used">
                        0
                    </strong>
                </div>

                <div>
                    <span>Delivery time saved</span>

                    <strong id="card-time-saved">
                        0s
                    </strong>
                </div>
            </div>
        `;

        document.body.appendChild(this.panel);

        this.panel.querySelector(
            '#close-delivery-cards'
        ).addEventListener(
            'click',
            () => this.closePanel()
        );

        this.panel.addEventListener(
            'click',
            event => {
                const button =
                    event.target.closest(
                        '[data-quick-order]'
                    );

                if (!button) return;

                const id = Number(
                    button.dataset.quickOrder
                );

                this.system.useQuickDeliveryCard(id);
            }
        );
    }

    formatTime(seconds) {
        const hours =
            Math.floor(seconds / 3600);

        const minutes =
            Math.floor(
                (seconds % 3600) / 60
            );

        const remaining = seconds % 60;

        if (hours > 0) {
            return `${hours}h ${minutes}m ${remaining}s`;
        }

        if (minutes > 0) {
            return `${minutes}m ${remaining}s`;
        }

        return `${remaining}s`;
    }

    togglePanel() {
        this.panel.classList.toggle(
            'hidden'
        );

        this.refresh();
    }

    closePanel() {
        this.panel.classList.add(
            'hidden'
        );
    }

    renderOrders() {
        const orders =
            this.system.getActiveOrders();

        const cards =
            this.system.getAmount(
                'quickDelivery'
            );

        let html = '';

        if (orders.length === 0) {
            html = `
                <div class="quick-delivery-empty">
                    <span>🚚</span>

                    <p>No incoming deliveries.</p>

                    <small>
                        Order products from a supplier first.
                    </small>
                </div>
            `;
        } else {
            html = orders.map(order => {
                const product =
                    ProductData[order.type];

                const progress = Math.min(
                    100,
                    Math.max(
                        0,
                        (
                            1 -
                            order.remaining /
                            order.duration
                        ) * 100
                    )
                );

                return `
                    <div class="quick-order-card">
                        <div class="quick-order-header">
                            <span>
                                ${product.icon}
                                ${product.name}
                            </span>

                            <strong>
                                ${this.formatTime(
                    order.remaining
                )}
                            </strong>
                        </div>

                        <p>
                            ${order.supplierName}
                            · ${order.quantity} units
                        </p>

                        <div class="quick-order-track">
                            <div
                                class="quick-order-fill"

                                style="width: ${progress}%"
                            ></div>
                        </div>

                        <button
                            data-quick-order="${order.id}"

                            ${cards <= 0 ? 'disabled' : ''}
                        >
                            ⚡ Complete Now — 1 Card
                        </button>
                    </div>
                `;
            }).join('');
        }

        if (
            html !== this.lastRenderedOrders
        ) {
            this.panel.querySelector(
                '#quick-delivery-orders'
            ).innerHTML = html;

            this.lastRenderedOrders = html;
        }
    }

    refresh() {
        const productAmount =
            this.system.getAmount('product');

        const quickAmount =
            this.system.getAmount(
                'quickDelivery'
            );

        this.toolbar.querySelector(
            '#product-card-count'
        ).textContent = productAmount;

        this.toolbar.querySelector(
            '#quick-delivery-card-count'
        ).textContent = quickAmount;

        this.productButton.disabled =
            productAmount <= 0;

        this.productButton.classList.toggle(
            'card-selected',

            this.system.activeCard === 'product'
        );

        this.selectionMessage.classList.toggle(
            'hidden',

            this.system.activeCard !== 'product'
        );

        if (
            this.panel.classList.contains('hidden')
        ) {
            return;
        }

        this.panel.querySelector(
            '#quick-card-available'
        ).textContent =
            `${quickAmount} Cards Available`;

        const stats =
            this.system.getStatistics();

        const values = {
            'product-cards-used':
                stats.productCardsUsed,

            'card-products-generated':
                stats.productsGenerated,

            'quick-cards-used':
                stats.quickDeliveryCardsUsed,

            'card-time-saved':
                this.formatTime(
                    stats.secondsSaved
                )
        };

        for (
            const [id, value]
            of Object.entries(values)
        ) {
            this.panel.querySelector(
                `#${id}`
            ).textContent = value;
        }

        this.renderOrders();
    }
}