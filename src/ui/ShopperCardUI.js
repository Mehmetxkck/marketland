import './shopper-cards.css';

export default class ShopperCardUI {
    constructor(system) {
        this.system = system;
        this.customer = null;

        this.createToolbar();
        this.createCustomerPanel();

        this.refresh();
    }

    createToolbar() {
        this.toolbar =
            document.createElement('div');

        this.toolbar.id = 'card-toolbar';

        this.toolbar.innerHTML = `
            <button id="shopper-card-button">
                <span class="shopper-card-icon">
                    🎫
                </span>

                <span id="shopper-card-count">
                    0
                </span>

                <small>Shopper</small>
            </button>

            <div id="card-selection-message"
                 class="hidden">
                Select a customer
            </div>
        `;

        document.body.appendChild(this.toolbar);

        this.toolbar.querySelector(
            '#shopper-card-button'
        ).addEventListener('click', () => {
            this.system.toggleSelection();
        });
    }

    createCustomerPanel() {
        this.panel =
            document.createElement('div');

        this.panel.id = 'customer-info-panel';
        this.panel.className = 'hidden';

        this.panel.innerHTML = `
            <div class="customer-info-header">
                <h3>Customer</h3>

                <button id="close-customer-info">
                    ✕
                </button>
            </div>

            <div id="customer-portrait"></div>

            <h3 id="customer-info-name"></h3>

            <div id="customer-vip-status"></div>

            <div id="customer-budget"></div>

            <div class="customer-budget-track">
                <div id="customer-budget-fill"></div>
            </div>

            <div id="customer-basket"></div>

            <div id="customer-mood"></div>

            <div id="customer-comment"></div>

            <div id="customer-card-status"></div>

            <button id="use-shopper-card">
                🎫 Use Shopper Card
            </button>
        `;

        document.body.appendChild(this.panel);

        this.panel.querySelector(
            '#close-customer-info'
        ).addEventListener('click', () => {
            this.closeCustomer();
        });

        this.panel.querySelector(
            '#use-shopper-card'
        ).addEventListener('click', () => {
            if (this.customer) {
                this.system.useCard(this.customer);
            }
        });
    }

    openCustomer(customer) {
        this.customer = customer;

        this.system.selectedCustomer = customer;

        this.panel.classList.remove('hidden');

        this.refreshCustomer();
    }

    closeCustomer() {
        this.customer = null;

        this.system.selectedCustomer = null;

        this.panel.classList.add('hidden');
    }

    getCustomerComment(customer) {
        if (customer.state === 'unhappy') {
            return 'I could not find what I wanted.';
        }

        if (customer.state === 'waiting') {
            return 'I am waiting for a checkout.';
        }

        if (customer.state === 'paying') {
            return 'I am paying for my products.';
        }

        if (customer.state === 'leaving') {
            return customer.happiness >= 70
                ? 'Thank you for shopping!'
                : 'I hope my next visit is better.';
        }

        if (customer.shopperCardUsed) {
            return 'I can spend more now!';
        }

        if (customer.basket.length > 0) {
            return 'I found some nice products!';
        }

        return 'I am looking for products.';
    }

    refreshCustomer() {
        const customer = this.customer;

        if (!customer || !customer.active) {
            return;
        }

        const spent = customer.getBasketTotal();

        const remaining =
            customer.getRemainingBudget();

        const progress = customer.budget > 0
            ? spent / customer.budget * 100
            : 0;

        this.panel.querySelector(
            '#customer-portrait'
        ).textContent = customer.type.icon;

        this.panel.querySelector(
            '#customer-info-name'
        ).textContent = customer.type.name;

        this.panel.querySelector(
            '#customer-vip-status'
        ).textContent = customer.isVIP
                ? '★ VIP Customer ★'
                : '';

        this.panel.querySelector(
            '#customer-budget'
        ).innerHTML = `
            <p>
                Budget:
                🪙 ${customer.budget.toLocaleString()}
            </p>

            <p>
                Remaining:
                ${remaining.toLocaleString()}
            </p>
        `;

        this.panel.querySelector(
            '#customer-budget-fill'
        ).style.width =
            `${Math.min(100, progress)}%`;

        this.panel.querySelector(
            '#customer-basket'
        ).innerHTML = `
            <strong>Shopping Basket</strong>

            <p>
                Products:
                ${customer.basket.length}
                /
                ${customer.maxPurchases}
            </p>

            <p>
                Total: 🪙 ${spent.toLocaleString()}
            </p>

            <div class="basket-products">
                ${customer.basket.map(
            item => `
                            <span>
                                ${item.product.icon}
                            </span>
                        `
        ).join('')
            }
            </div>
        `;

        this.panel.querySelector(
            '#customer-mood'
        ).textContent =
            customer.happiness >= 70
                ? '😊 Happy'
                : '😠 Unhappy';

        this.panel.querySelector(
            '#customer-comment'
        ).textContent =
            this.getCustomerComment(customer);

        this.panel.querySelector(
            '#customer-card-status'
        ).textContent =
            customer.shopperCardUsed
                ? '✓ Shopper Card used'
                : '';

        const button = this.panel.querySelector(
            '#use-shopper-card'
        );

        button.disabled =
            !this.system.canUseCard(customer);

        button.textContent =
            customer.shopperCardUsed
                ? '✓ Card Used'
                : '🎫 Use Shopper Card';
    }

    refresh() {
        this.toolbar.querySelector(
            '#shopper-card-count'
        ).textContent =
            this.system.getAmount();

        this.toolbar.querySelector(
            '#shopper-card-button'
        ).classList.toggle(
            'card-selected',
            this.system.active
        );

        this.toolbar.querySelector(
            '#card-selection-message'
        ).classList.toggle(
            'hidden',
            !this.system.active
        );

        this.refreshCustomer();
    }
}