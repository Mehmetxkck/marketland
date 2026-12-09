import { AttractionData } from '../data/AttractionData.js';

import './attractions.css';

export default class AttractionUI {
    constructor(system) {
        this.system = system;
        this.scene = system.scene;

        this.category = 'attraction';
        this.selectedItem = null;

        this.createButton();
        this.createPanel();
        this.createItemPanel();
    }

    createButton() {
        this.button = document.createElement('button');

        this.button.id = 'attractions-button';
        this.button.textContent = '🎠 Attractions';

        document.querySelector('#bottom-bar')
            .appendChild(this.button);

        this.button.addEventListener('click', () => {
            this.toggle();
        });

        document.querySelector('#bottom-bar')
            .addEventListener('click', event => {
                const button = event.target.closest('button');

                if (button && button !== this.button) {
                    this.close();
                }
            });
    }

    createPanel() {
        this.panel = document.createElement('div');

        this.panel.id = 'attractions-panel';
        this.panel.className = 'hidden';

        this.panel.innerHTML = `
            <div class="attractions-header">
                <h2>Entertainment</h2>
                <button data-close>✕</button>
            </div>

            <div class="attraction-tabs">
                <button data-category="attraction">
                    🎠 Attractions
                </button>

                <button data-category="coinop">
                    🥤 Coin-Op Items
                </button>
            </div>

            <div id="attraction-grid"></div>

            <div id="attraction-summary"></div>
        `;

        document.body.appendChild(this.panel);

        this.panel.addEventListener('click', event => {
            if (event.target.closest('[data-close]')) {
                this.close();
                return;
            }

            const tab = event.target.closest('[data-category]');

            if (tab) {
                this.category = tab.dataset.category;
                this.renderCatalog();
                return;
            }

            const buy = event.target.closest('[data-buy]');

            if (buy) {
                this.scene.placement.select(buy.dataset.buy);
                this.close();
            }
        });
    }

    createItemPanel() {
        this.itemPanel = document.createElement('div');

        this.itemPanel.id = 'attraction-info-panel';
        this.itemPanel.className = 'hidden';

        this.itemPanel.innerHTML = `
            <div class="attractions-header">
                <h3>Machine</h3>
                <button data-close>✕</button>
            </div>

            <div id="attraction-item-icon"></div>
            <h3 id="attraction-item-name"></h3>

            <div id="attraction-item-details"></div>

            <button id="attraction-service-button">
                Service
            </button>
        `;

        document.body.appendChild(this.itemPanel);

        this.itemPanel.querySelector('[data-close]')
            .addEventListener('click', () => {
                this.closeItem();
            });

        this.itemPanel.querySelector('#attraction-service-button')
            .addEventListener('click', () => {
                const item = this.selectedItem;

                if (!item) return;

                if (item.data.category === 'attraction') {
                    this.system.charge(item);
                } else {
                    this.system.reload(item);
                }
            });
    }

    closeOtherPanels() {
        this.scene.productUI?.close();
        this.scene.decorationUI?.close();
        this.scene.checkoutSystem?.ui.close();

        this.scene.customerSystem.customerUI?.close();

        this.scene.shopperCardSystem?.cancelSelection();
        this.scene.shopperCardSystem?.ui.closeCustomer();

        document.querySelector('#shop-panel')
            ?.classList.add('hidden');
    }

    toggle() {
        if (!this.panel.classList.contains('hidden')) {
            this.close();
            return;
        }

        if (this.scene.buildSystem.pending) {
            this.scene.showMessage(
                'Wait for customers to leave.'
            );

            return;
        }

        this.closeOtherPanels();

        this.closeItem();

        this.scene.placement.cancel();

        this.panel.classList.remove('hidden');

        this.renderCatalog();
        this.refresh();
    }

    renderCatalog() {
        this.panel.querySelectorAll('[data-category]')
            .forEach(button => {
                button.classList.toggle(
                    'selected',
                    button.dataset.category === this.category
                );
            });

        const items = Object.entries(AttractionData)
            .filter(([, data]) =>
                data.category === this.category
            );

        this.panel.querySelector('#attraction-grid')
            .innerHTML = items.map(([type, data]) => `
                <div class="attraction-card">
                    <div class="attraction-icon">
                        ${data.icon}
                    </div>

                    <h3>${data.name}</h3>

                    <p>🪙 ${data.price}</p>

                    <p>💎 ${data.luxuryPoints}</p>

                    <p>
                        ${data.category === 'attraction'
                    ? `Budget +${data.budgetBonus * 100}%`
                    : `Income: ${data.usePrice} coins`
                }
                    </p>

                    <button data-buy="${type}">
                        Buy
                    </button>
                </div>
            `).join('');

        this.refresh();
    }

    openItem(item) {
        this.closeOtherPanels();

        this.panel.classList.add('hidden');

        this.selectedItem = item;

        this.itemPanel.classList.remove('hidden');

        this.refresh();
    }

    closeItem() {
        this.selectedItem = null;

        this.itemPanel.classList.add('hidden');
    }

    close() {
        this.panel.classList.add('hidden');
        this.closeItem();
    }

    refresh() {
        if (!this.panel.classList.contains('hidden')) {
            this.panel.querySelector('#attraction-summary')
                .textContent =
                `Total uses: ${this.system.totalUses} | Revenue: ${this.system.totalRevenue} coins`;

            this.panel.querySelectorAll('[data-buy]')
                .forEach(button => {
                    const data = AttractionData[button.dataset.buy];

                    button.disabled =
                        !this.system.economy.canAfford(data.price);
                });
        }

        const item = this.selectedItem;

        if (!item) return;

        if (!item.active) {
            this.closeItem();
            return;
        }

        const data = item.data;

        this.itemPanel.querySelector('#attraction-item-icon')
            .textContent = data.icon;

        this.itemPanel.querySelector('#attraction-item-name')
            .textContent = data.name;

        const service = this.itemPanel.querySelector(
            '#attraction-service-button'
        );

        let status;

        if (data.category === 'attraction') {
            const seconds = item.getRemainingCharge();

            status = `Charge: ${seconds}s`;

            service.textContent = '⚡ Charge';

            service.disabled =
                seconds > 0 || item.busy;
        } else {
            status = `Stock: ${item.loads}/${data.maxLoads}`;

            service.textContent =
                `Reload — ${data.reloadCost} coins`;

            service.disabled =
                item.loads > 0 ||
                item.busy ||
                !this.system.economy.canAfford(data.reloadCost);
        }

        this.itemPanel.querySelector('#attraction-item-details')
            .innerHTML = `
                <p>${status}</p>

                <p>💎 ${data.luxuryPoints}</p>

                <p>Uses: ${item.totalUses}</p>

                <p>Revenue: ${item.totalRevenue}</p>

                <p>${item.busy ? 'In use' : 'Available'}</p>
            `;
    }
}