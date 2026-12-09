import { ProductData } from '../data/ProductData.js';

export default class ProductUI {
    constructor(inventory, delivery, economy) {
        this.inventory = inventory;
        this.delivery = delivery;
        this.economy = economy;

        this.quantities = {};

        for (const type of Object.keys(ProductData)) {
            this.quantities[type] = 10;
        }

        this.create();

        this.inventory.subscribe(() => this.refresh());
        this.delivery.subscribe(() => this.refresh());

        this.refresh();
    }

    create() {
        this.panel = document.createElement('div');

        this.panel.id = 'product-panel';
        this.panel.className = 'hidden';

        this.panel.innerHTML = `
            <div class="product-header">
                <h2>📦 Product Orders</h2>
                <button id="close-products">✕</button>
            </div>

            <div id="warehouse-summary"></div>

            <div class="warehouse-track">
                <div id="warehouse-fill"></div>
            </div>

            <div id="product-message"></div>

            <div id="product-grid"></div>

            <h3 class="delivery-title">
                🚚 Active Deliveries
            </h3>

            <div id="delivery-list"></div>
        `;

        document.body.appendChild(this.panel);

        document.querySelector('#products-button')
            .addEventListener('click', () => {
                document.querySelector('#shop-panel')
                    ?.classList.add('hidden');

                this.panel.classList.toggle('hidden');

                this.refresh();
            });

        document.querySelector('#close-products')
            .addEventListener('click', () => {
                this.panel.classList.add('hidden');
            });

        this.createProductCards();
    }

    createProductCards() {
        const grid = this.panel.querySelector(
            '#product-grid'
        );

        for (const [type, product] of Object.entries(
            ProductData
        )) {
            const card = document.createElement('div');

            card.className = 'product-card';

            card.innerHTML = `
                <div class="product-icon">
                    ${product.icon}
                </div>

                <h3>${product.name}</h3>

                <p id="stock-${type}"></p>

                <p>Buy: ${product.restockPrice} coins</p>
                <p>Sell: ${product.sellPrice} coins</p>

                <select id="quantity-${type}">
                    ${product.orderSizes.map(quantity => `
                        <option value="${quantity}">
                            ${quantity} units
                        </option>
                    `).join('')}
                </select>

                <p id="cost-${type}"></p>
                <p id="time-${type}"></p>

                <button id="order-${type}">
                    Order
                </button>
            `;

            grid.appendChild(card);

            card.querySelector('select')
                .addEventListener('change', event => {
                    this.quantities[type] = Number(
                        event.target.value
                    );

                    this.refresh();
                });

            card.querySelector('button')
                .addEventListener('click', () => {
                    const result = this.delivery.placeOrder(
                        type,
                        this.quantities[type]
                    );

                    this.showMessage(
                        result.message,
                        result.success
                    );

                    this.refresh();
                });
        }
    }

    refresh() {
        const used = this.inventory.getTotalStock();
        const reserved = this.inventory.reserved;
        const capacity = this.inventory.capacity;

        this.panel.querySelector(
            '#warehouse-summary'
        ).textContent =
            `Warehouse: ${used}/${capacity} | Incoming: ${reserved}`;

        this.panel.querySelector(
            '#warehouse-fill'
        ).style.width =
            `${(used + reserved) / capacity * 100}%`;

        for (const [type, product] of Object.entries(
            ProductData
        )) {
            const quantity = this.quantities[type];

            const cost = product.restockPrice * quantity;

            const duration = Math.ceil(
                product.deliveryTime *
                Math.sqrt(quantity / 10)
            );

            this.panel.querySelector(
                `#stock-${type}`
            ).textContent =
                `In warehouse: ${this.inventory.getStock(type)}`;

            this.panel.querySelector(
                `#cost-${type}`
            ).textContent = `🪙 ${cost}`;

            this.panel.querySelector(
                `#time-${type}`
            ).textContent = `⏱ ${duration}s`;

            this.panel.querySelector(
                `#order-${type}`
            ).disabled =
                !this.economy.canAfford(cost) ||
                this.inventory.getAvailableSpace() < quantity ||
                this.delivery.orders.length >=
                this.delivery.maxOrders;
        }

        this.renderDeliveries();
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

        list.innerHTML = this.delivery.orders.map(order => {
            const product = ProductData[order.type];

            const progress =
                (1 - order.remaining / order.duration) * 100;

            return `
                <div class="delivery-card">
                    <div class="delivery-info">
                        <span>
                            ${product.icon}
                            ${order.quantity} ${product.name}
                        </span>

                        <strong>
                            ${Math.max(0, order.remaining)}s
                        </strong>
                    </div>

                    <div class="delivery-track">
                        <div
                            class="delivery-fill"
                            style="width: ${progress}%"
                        ></div>
                    </div>
                </div>
            `;
        }).join('');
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