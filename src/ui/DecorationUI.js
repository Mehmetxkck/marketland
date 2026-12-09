import { DecorationData } from '../data/DecorationData.js';
import { FurnitureData } from '../data/FurnitureData.js';

import './decorations.css';

export default class DecorationUI {
    constructor(scene) {
        this.scene = scene;

        this.luxury = scene.luxurySystem;
        this.economy = scene.economy;
        this.placement = scene.placement;
        this.build = scene.buildSystem;

        this.create();

        this.luxury.subscribe(
            () => this.refresh()
        );

        this.build.subscribe(
            () => this.refresh()
        );

        this.refresh();
    }

    create() {
        this.panel = document.createElement('div');

        this.panel.id = 'decoration-panel';
        this.panel.className = 'hidden';

        this.panel.innerHTML = `
            <div class="decoration-header">
                <h2>🪴 Decorations</h2>

                <button id="close-decorations">
                    ✕
                </button>
            </div>

            <div id="luxury-summary">
                <div class="luxury-diamond">
                    💎
                </div>

                <div>
                    <p>Luxury Points</p>
                    <strong id="luxury-total">
                        0
                    </strong>
                </div>
            </div>

            <div id="decoration-count"></div>

            <div id="decoration-message"></div>

            <div class="decoration-category">
                Plants
            </div>

            <div id="decoration-grid"></div>
        `;

        document.body.appendChild(this.panel);

        document.querySelector('#decorate-button')
            .addEventListener('click', () => {
                this.toggle();
            });

        this.panel.querySelector(
            '#close-decorations'
        ).addEventListener('click', () => {
            this.close();
        });

        this.panel.addEventListener(
            'click',
            event => {
                const button = event.target.closest(
                    '[data-decoration]'
                );

                if (!button) return;

                this.selectDecoration(
                    button.dataset.decoration
                );
            }
        );
    }

    toggle() {
        const wasHidden =
            this.panel.classList.contains('hidden');

        this.scene.productUI.close();

        for (const id of [
            'shop-panel',
            'build-panel'
        ]) {
            document.getElementById(id)
                ?.classList.add('hidden');
        }

        this.placement.cancel();

        if (wasHidden) {
            this.panel.classList.remove('hidden');
            this.refresh();
        } else {
            this.close();
        }
    }

    close() {
        this.panel.classList.add('hidden');
    }

    selectDecoration(type) {
        const decoration = DecorationData[type];
        const furniture = FurnitureData[type];

        if (!decoration || !furniture) return;

        if (
            this.economy.level <
            decoration.requiredLevel
        ) {
            this.showMessage(
                'Required level not reached.'
            );

            return;
        }

        if (!this.economy.canAfford(furniture.price)) {
            this.showMessage(
                'Not enough coins.'
            );

            return;
        }

        if (!this.build.active) {
            this.build.requestBuildMode();

            if (!this.build.active) {
                this.showMessage(
                    'Waiting for customers to leave. Try again when build mode is ready.'
                );

                return;
            }
        }

        this.placement.select(type);

        this.close();

        document.querySelector('#build-panel')
            ?.classList.remove('hidden');

        this.scene.showMessage(
            'Choose a location for your decoration.'
        );
    }

    refresh() {
        this.panel.querySelector(
            '#luxury-total'
        ).textContent =
            this.luxury.getPoints().toLocaleString();

        this.panel.querySelector(
            '#decoration-count'
        ).textContent =
            `Placed decorations: ${this.luxury.getDecorationCount()
            }`;

        this.renderDecorations();
    }

    renderDecorations() {
        const grid = this.panel.querySelector(
            '#decoration-grid'
        );

        grid.innerHTML = Object.entries(
            DecorationData
        ).map(([type, decoration]) => {
            const furniture = FurnitureData[type];

            if (!furniture) return '';

            const locked =
                this.economy.level <
                decoration.requiredLevel;

            const affordable =
                this.economy.canAfford(
                    furniture.price
                );

            const disabled =
                locked ||
                !affordable ||
                this.build.pending;

            return `
                <div class="decoration-card">
                    <div class="decoration-icon">
                        ${decoration.icon}
                    </div>

                    <h3>${decoration.name}</h3>

                    <p class="decoration-luxury">
                        💎 +${decoration.luxuryPoints}
                    </p>

                    <p>
                        🪙 ${furniture.price}
                    </p>

                    <p class="decoration-level">
                        Level ${decoration.requiredLevel}
                    </p>

                    <button
                        data-decoration="${type}"
                        ${disabled ? 'disabled' : ''}
                    >
                        ${locked
                    ? '🔒 Locked'
                    : this.build.pending
                        ? 'Waiting...'
                        : 'Buy'
                }
                    </button>
                </div>
            `;
        }).join('');
    }

    showMessage(message) {
        this.panel.querySelector(
            '#decoration-message'
        ).textContent = message;
    }
}