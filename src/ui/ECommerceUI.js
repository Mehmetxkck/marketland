import {
    ECommerceConfig
} from '../config/ECommerceConfig.js';

import {
    ProductData
} from '../data/ProductData.js';

import './ecommerce.css';

export default class ECommerceUI {
    constructor(system) {
        this.system = system;

        this.scene = system.scene;

        this.lastHTML = '';

        this.createButton();

        this.createPanel();

        this.refresh();
    }

    createButton() {
        this.button =
            document.createElement('button');

        this.button.id = 'ecommerce-button';

        this.button.textContent = '💻 E-Commerce';

        document.querySelector('#bottom-bar')
            .appendChild(this.button);

        this.button.addEventListener(
            'click',
            () => this.toggle()
        );

        document.querySelector('#bottom-bar')
            .addEventListener(
                'click',
                event => {
                    const button =
                        event.target.closest('button');

                    if (
                        button &&
                        button !== this.button
                    ) {
                        this.close();
                    }
                }
            );
    }

    createPanel() {
        this.panel =
            document.createElement('section');

        this.panel.id = 'ecommerce-panel';

        this.panel.className = 'hidden';

        this.panel.innerHTML = `
            <div class="ecommerce-header">
                <h2>💻 E-Commerce</h2>

                <button id="close-ecommerce">
                    ✕
                </button>
            </div>

            <div id="ecommerce-content"></div>
        `;

        document.body.appendChild(this.panel);

        this.panel.querySelector('#close-ecommerce')
            .addEventListener(
                'click',
                () => this.close()
            );

        this.panel.addEventListener(
            'click',
            event => this.handleClick(event)
        );

        this.scene.input.keyboard.on(
            'keydown-ESC',
            () => this.close()
        );
    }

    handleClick(event) {
        const button =
            event.target.closest('button');

        if (!button) return;

        if (button.id === 'buy-ecommerce-machine') {
            this.system.buyMachine();

            return;
        }

        if (button.dataset.acceptOrder) {
            this.system.acceptOrder(
                Number(button.dataset.acceptOrder)
            );

            return;
        }

        if (button.dataset.rejectOrder) {
            this.system.rejectOrder(
                Number(button.dataset.rejectOrder)
            );

            return;
        }

        if (button.dataset.collectOrder) {
            this.system.collectOrder(
                Number(button.dataset.collectOrder)
            );
        }
    }

    toggle() {
        if (
            !this.panel.classList.contains('hidden')
        ) {
            this.close();

            return;
        }

        this.scene.placement.cancel();

        this.scene.productUI?.close?.();

        this.scene.decorationUI?.close?.();

        this.scene.checkoutSystem?.ui?.close?.();

        this.scene.attractionSystem?.ui?.close?.();

        this.scene.satisfactionSystem?.close?.();

        this.scene.securitySystem?.close?.();

        this.scene.cleaningSystem?.close?.();

        this.scene.deliveryCardSystem?.close?.();

        this.scene.shopperCardSystem
            ?.cancelSelection?.();

        this.scene.shopperCardSystem
            ?.ui?.closeCustomer?.();

        this.scene.customerSystem
            ?.customerUI?.close?.();

        document.querySelector('#shop-panel')
            ?.classList.add('hidden');

        this.panel.classList.remove('hidden');

        this.refresh();
    }

    close() {
        this.panel.classList.add('hidden');
    }

    formatTime(seconds) {
        const minutes = Math.floor(
            seconds / 60
        );

        const remaining = seconds % 60;

        return minutes > 0
            ? `${minutes}m ${remaining}s`
            : `${remaining}s`;
    }

    renderMachineShop() {
        const config =
            ECommerceConfig.machine;

        const locked =
            this.scene.economy.level <
            config.requiredLevel;

        return `
            <div class="ecommerce-shop-card">
                <div class="ecommerce-machine-icon">
                    💻
                </div>

                <div class="ecommerce-shop-info">
                    <h3>E-Commerce Machine</h3>

                    <p>
                        Receive and prepare
                        online customer orders.
                    </p>

                    <p>
                        Required level:
                        ⭐ ${config.requiredLevel}
                    </p>

                    <p>
                        Owned:
                        ${this.system.getMachineCount()}
                    </p>

                    <button
                        id="buy-ecommerce-machine"

                        ${this.system.canBuyMachine()
                ? ''
                : 'disabled'
            }
                    >
                        ${locked
                ? `🔒 Level ${config.requiredLevel}`
                : `Buy — 🪙 ${config.price.toLocaleString()}`
            }
                    </button>
                </div>
            </div>
        `;
    }

    renderStatistics() {
        const stats =
            this.system.getStatistics();

        return `
            <div class="ecommerce-statistics">
                <div>
                    <small>Completed</small>

                    <strong>
                        ${stats.completedOrders}
                    </strong>
                </div>

                <div>
                    <small>Products sold</small>

                    <strong>
                        ${stats.productsSold}
                    </strong>
                </div>

                <div>
                    <small>Revenue</small>

                    <strong>
                        🪙 ${stats.totalRevenue.toLocaleString()}
                    </strong>
                </div>

                <div>
                    <small>Expired</small>

                    <strong>
                        ${stats.expiredOrders}
                    </strong>
                </div>
            </div>
        `;
    }

    renderOrder(order, machine) {
        const product =
            ProductData[order.type];

        const remaining =
            this.system.getRemainingTime(order);

        const stock =
            this.scene.inventory.getStock(
                order.type
            );

        let actions = '';

        let statusText = '';

        if (order.status === 'pending') {
            statusText =
                `Expires in ${this.formatTime(remaining)}`;

            actions = `
                <div class="ecommerce-stock ${stock >= order.quantity
                    ? 'stock-available'
                    : 'stock-insufficient'
                }">
                    Stockroom:
                    ${stock}/${order.quantity}
                </div>

                <div class="ecommerce-order-actions">
                    <button
                        data-accept-order="${order.id}"

                        ${this.system.canAcceptOrder(
                    order,
                    machine
                )
                    ? ''
                    : 'disabled'
                }
                    >
                        Accept
                    </button>

                    <button
                        class="ecommerce-reject"

                        data-reject-order="${order.id}"
                    >
                        Reject
                    </button>
                </div>
            `;
        }

        if (order.status === 'preparing') {
            statusText =
                `Preparing: ${this.formatTime(remaining)}`;

            const progress = Math.min(
                100,
                Math.max(
                    0,
                    (
                        1 -
                        remaining /
                        order.preparationDuration
                    ) * 100
                )
            );

            actions = `
                <div class="ecommerce-progress">
                    <div
                        style="width: ${progress}%"
                    ></div>
                </div>

                <p class="ecommerce-preparing-text">
                    📦 Preparing products...
                </p>
            `;
        }

        if (order.status === 'ready') {
            statusText = '✓ Ready!';

            actions = `
                <button
                    class="ecommerce-collect"

                    data-collect-order="${order.id}"
                >
                    Collect 🪙 ${order.revenue}
                </button>
            `;
        }

        return `
            <div class="ecommerce-order ${order.status}">
                <div class="ecommerce-order-header">
                    <strong>
                        ${product.icon}
                        ${product.name}
                    </strong>

                    <small>
                        #${order.id}
                    </small>
                </div>

                <div class="ecommerce-order-status">
                    ${statusText}
                </div>

                <div class="ecommerce-order-details">
                    <span>
                        📦 ${order.quantity} units
                    </span>

                    <span>
                        🪙 ${order.revenue}
                    </span>

                    <span>
                        ⭐ ${order.xp} XP
                    </span>
                </div>

                ${actions}
            </div>
        `;
    }

    renderMachines() {
        const machines =
            this.system.getMachines();

        if (machines.length === 0) {
            return `
                <div class="ecommerce-empty">
                    <span>💻</span>

                    <p>No E-Commerce Machine owned.</p>

                    <small>
                        Purchase a machine to receive
                        online orders.
                    </small>
                </div>
            `;
        }

        return machines.map(
            (machine, index) => `
                <div class="ecommerce-machine-section">
                    <h3>
                        💻 Machine ${index + 1}

                        <small>
                            ${machine.orders.length}/${ECommerceConfig.orders
                    .maxOrdersPerMachine
                }
                        </small>
                    </h3>

                    <p class="machine-revenue">
                        Sales:
                        🪙 ${machine.totalSales.toLocaleString()}
                    </p>

                    ${machine.orders.length > 0

                    ? machine.orders.map(
                        order => this.renderOrder(
                            order,
                            machine
                        )
                    ).join('')

                    : `
                                <div class="ecommerce-empty">
                                    Waiting for online orders...
                                </div>
                            `
                }
                </div>
            `
        ).join('');
    }

    refresh() {
        const readyOrders =
            this.system.getMachines()
                .reduce(
                    (total, machine) =>
                        total +
                        machine.orders.filter(
                            order =>
                                order.status === 'ready'
                        ).length,
                    0
                );

        this.button.textContent =
            readyOrders > 0

                ? `💻 E-Commerce (${readyOrders})`

                : '💻 E-Commerce';

        if (
            this.panel.classList.contains('hidden')
        ) {
            return;
        }

        const html = `
            ${this.renderMachineShop()}

            <h3 class="ecommerce-section-title">
                Online Sales
            </h3>

            ${this.renderStatistics()}

            <h3 class="ecommerce-section-title">
                Online Orders
            </h3>

            ${this.renderMachines()}
        `;

        if (html === this.lastHTML) {
            return;
        }

        // Avoid replacing buttons during a click.
        if (this.panel.matches(':active')) {
            return;
        }

        this.panel.querySelector(
            '#ecommerce-content'
        ).innerHTML = html;

        this.lastHTML = html;
    }
}