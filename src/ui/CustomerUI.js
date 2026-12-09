import {
    CustomerData,
    getUnlockedCustomers
} from '../data/CustomerData.js';

import './customers.css';

export default class CustomerUI {
    constructor(scene) {
        this.scene = scene;

        this.create();

        this.scene.time.addEvent({
            delay: 500,
            loop: true,
            callback: () => {
                if (
                    !this.panel.classList
                        .contains('hidden')
                ) {
                    this.refresh();
                }
            }
        });
    }

    create() {
        this.panel = document.createElement('div');

        this.panel.id = 'customer-panel';
        this.panel.className = 'hidden';

        this.panel.innerHTML = `
            <div class="customer-header">
                <h2>💎 Luxury Points</h2>

                <button id="close-customers">
                    ✕
                </button>
            </div>

            <div id="customer-luxury-summary">
            </div>

            <div id="customer-progress-track">
                <div id="customer-progress-fill">
                </div>
            </div>

            <div id="next-customer">
            </div>

            <div id="customer-type-grid">
            </div>
        `;

        document.body.appendChild(this.panel);

        document.addEventListener(
            'click',
            event => {
                if (
                    event.target.closest(
                        '#luxury-points'
                    )
                ) {
                    this.toggle();
                }

                if (
                    event.target.closest(
                        '#close-customers'
                    )
                ) {
                    this.close();
                }

                if (
                    event.target.closest(
                        '#bottom-bar button'
                    )
                ) {
                    this.close();
                }
            }
        );
    }

    toggle() {
        const wasHidden =
            this.panel.classList.contains('hidden');

        if (!wasHidden) {
            this.close();
            return;
        }

        if (
            this.scene.buildSystem?.active ||
            this.scene.buildSystem?.pending
        ) {
            this.scene.showMessage(
                'Finish building first.'
            );

            return;
        }

        this.scene.productUI?.close();
        this.scene.decorationUI?.close();

        document.querySelector('#shop-panel')
            ?.classList.add('hidden');

        this.panel.classList.remove('hidden');

        this.refresh();
    }

    close() {
        this.panel.classList.add('hidden');
    }

    refresh() {
        const luxury =
            this.scene.luxurySystem?.getPoints() ?? 0;

        const unlocked =
            getUnlockedCustomers(luxury);

        const next = CustomerData.find(
            customer =>
                customer.luxuryRequired > luxury
        );

        this.panel.querySelector(
            '#customer-luxury-summary'
        ).innerHTML = `
            <strong>
                💎 ${luxury.toLocaleString()}
            </strong>

            <span>
                ${unlocked.length}/12 Customer Types
            </span>
        `;

        const previous =
            unlocked[unlocked.length - 1];

        const progress = next
            ? (
                (luxury - previous.luxuryRequired) /
                (
                    next.luxuryRequired -
                    previous.luxuryRequired
                )
            ) * 100
            : 100;

        this.panel.querySelector(
            '#customer-progress-fill'
        ).style.width =
            `${Math.max(0, Math.min(100, progress))}%`;

        this.panel.querySelector(
            '#next-customer'
        ).textContent = next
                ? `Next: ${next.name} — ${(
                    next.luxuryRequired - luxury
                ).toLocaleString()
                } more Luxury Points`
                : 'All customer types unlocked!';

        this.renderCustomers(luxury);
    }

    renderCustomers(luxury) {
        const grid = this.panel.querySelector(
            '#customer-type-grid'
        );

        grid.innerHTML = CustomerData.map(
            customer => {
                const unlocked =
                    luxury >= customer.luxuryRequired;

                return `
                    <div class="customer-type-card ${unlocked
                        ? 'customer-unlocked'
                        : 'customer-locked'
                    }">
                        <div class="customer-type-icon">
                            ${customer.icon}
                        </div>

                        <h3>
                            ${customer.name}
                        </h3>

                        <p>
                            🪙
                            ${customer.minBudget.toLocaleString()}
                            -
                            ${customer.maxBudget.toLocaleString()}
                        </p>

                        <p>
                            🛒 Max:
                            ${customer.maxPurchases}
                        </p>

                        <p class="customer-luxury">
                            💎
                            ${customer.luxuryRequired.toLocaleString()}
                        </p>

                        <div class="customer-lock-status">
                            ${unlocked
                        ? '✓ Unlocked'
                        : '🔒 Locked'
                    }
                        </div>
                    </div>
                `;
            }
        ).join('');
    }
}