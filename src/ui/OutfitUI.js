import { OutfitData } from '../data/OutfitData.js';

import './outfits.css';

export default class OutfitUI {
    constructor(system) {
        this.system = system;

        this.selectedCashier = null;

        this.createButtons();
        this.createPanel();
    }

    createButtons() {
        const bottomBar =
            document.querySelector('#bottom-bar');

        this.outfitButton =
            document.createElement('button');

        this.outfitButton.id = 'outfits-button';

        this.outfitButton.textContent =
            '👕 Outfits';

        bottomBar.appendChild(
            this.outfitButton
        );

        this.marketButton =
            document.createElement('button');

        this.marketButton.id =
            'market-status-button';

        bottomBar.appendChild(
            this.marketButton
        );

        this.outfitButton.addEventListener(
            'click',
            () => this.toggle()
        );

        this.marketButton.addEventListener(
            'click',
            () => this.system.toggleMarket()
        );

        document.addEventListener(
            'click',
            event => {
                const button =
                    event.target.closest(
                        '#bottom-bar button'
                    );

                if (
                    button &&
                    button !== this.outfitButton &&
                    button !== this.marketButton
                ) {
                    this.close();
                }
            }
        );
    }

    createPanel() {
        this.panel =
            document.createElement('div');

        this.panel.id = 'outfits-panel';
        this.panel.className = 'hidden';

        this.panel.innerHTML = `
            <div class="outfits-header">
                <h2>👕 Cashier Outfits</h2>

                <button id="close-outfits">
                    ✕
                </button>
            </div>

            <div id="checkout-summary"></div>

            <div id="cashier-list"></div>

            <div id="cashier-details"></div>

            <div id="outfit-grid"></div>
        `;

        document.body.appendChild(this.panel);

        this.panel.querySelector(
            '#close-outfits'
        ).addEventListener(
            'click',
            () => this.close()
        );

        this.panel.addEventListener(
            'click',
            event => {
                const cashierButton =
                    event.target.closest(
                        '[data-cashier]'
                    );

                if (cashierButton) {
                    const index = Number(
                        cashierButton.dataset.cashier
                    );

                    this.selectedCashier =
                        this.system.getCashiers()[index];

                    this.refresh();

                    return;
                }

                const outfitButton =
                    event.target.closest(
                        '[data-outfit]'
                    );

                if (
                    outfitButton &&
                    this.selectedCashier
                ) {
                    this.selectedCashier.setOutfit(
                        outfitButton.dataset.outfit
                    );

                    this.refresh();
                }
            }
        );
    }

    toggle() {
        if (
            !this.panel.classList.contains(
                'hidden'
            )
        ) {
            this.close();
            return;
        }

        const scene = this.system.scene;

        if (
            scene.buildSystem.active ||
            scene.buildSystem.pending
        ) {
            scene.showMessage(
                'Finish building first.'
            );

            return;
        }

        scene.placement.cancel();

        scene.productUI?.close();
        scene.decorationUI?.close();

        scene.customerSystem.customerUI?.close();

        scene.shopperCardSystem
            ?.cancelSelection();

        scene.shopperCardSystem
            ?.ui.closeCustomer();

        document.querySelector('#shop-panel')
            ?.classList.add('hidden');

        this.panel.classList.remove('hidden');

        this.refresh();
    }

    close() {
        this.panel.classList.add('hidden');
    }

    refresh() {
        this.marketButton.textContent =
            this.system.marketOpen
                ? '🟢 Open'
                : '🔴 Closed';

        this.marketButton.classList.toggle(
            'market-closed',
            !this.system.marketOpen
        );

        if (
            this.panel.classList.contains(
                'hidden'
            )
        ) {
            return;
        }

        const cashiers =
            this.system.getCashiers();

        if (
            !cashiers.includes(
                this.selectedCashier
            )
        ) {
            this.selectedCashier =
                cashiers[0] ?? null;
        }

        this.panel.querySelector(
            '#checkout-summary'
        ).textContent =
            `Cashiers: ${cashiers.length} | Queue: ${this.system.getWaitingCount()}`;

        this.renderCashiers(cashiers);
        this.renderDetails();
        this.renderOutfits();
    }

    renderCashiers(cashiers) {
        const list = this.panel.querySelector(
            '#cashier-list'
        );

        if (cashiers.length === 0) {
            list.innerHTML = `
                <p>No cash registers placed.</p>
            `;

            return;
        }

        list.innerHTML = cashiers.map(
            (cashier, index) => `
                <button
                    class="cashier-select ${cashier === this.selectedCashier
                    ? 'selected'
                    : ''
                }"
                    data-cashier="${index}"
                >
                    👤 Cashier ${index + 1}
                </button>
            `
        ).join('');
    }

    renderDetails() {
        const details = this.panel.querySelector(
            '#cashier-details'
        );

        const cashier = this.selectedCashier;

        if (!cashier) {
            details.innerHTML = '';
            return;
        }

        const outfit =
            OutfitData[cashier.outfit];

        details.innerHTML = `
            <h3>${outfit.name}</h3>

            <p>
                Status:
                ${cashier.busy
                ? '💳 Serving customer'
                : '✓ Available'}
            </p>

            <p>
                Transactions:
                ${cashier.transactions}
            </p>

            <p>
                Revenue:
                🪙 ${cashier.totalRevenue.toLocaleString()}
            </p>
        `;
    }

    renderOutfits() {
        const grid = this.panel.querySelector(
            '#outfit-grid'
        );

        if (!this.selectedCashier) {
            grid.innerHTML = '';
            return;
        }

        grid.innerHTML = Object.entries(
            OutfitData
        ).map(([id, outfit]) => {
            const selected =
                this.selectedCashier.outfit === id;

            return `
                <div class="outfit-card">
                    <div class="outfit-icon">
                        ${outfit.icon}
                    </div>

                    <h3>${outfit.name}</h3>

                    <button
                        data-outfit="${id}"
                        ${selected ? 'disabled' : ''}
                    >
                        ${selected
                    ? '✓ Equipped'
                    : 'Equip'
                }
                    </button>
                </div>
            `;
        }).join('');
    }
}