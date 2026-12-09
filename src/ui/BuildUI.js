import { GameConfig } from '../config/GameConfig.js';
import './build.css';

export default class BuildUI {
    constructor(buildSystem) {
        this.build = buildSystem;

        this.create();

        this.build.subscribe(() => this.refresh());

        this.refresh();
    }

    create() {
        this.panel = document.createElement('div');

        this.panel.id = 'build-panel';
        this.panel.className = 'hidden';

        this.panel.innerHTML = `
            <div class="build-header">
                <h2>🔨 Build Mode</h2>
            </div>

            <div id="build-status"></div>

            <div id="build-tools">
                <div class="build-section">
                    <h3>Selected Furniture</h3>

                    <div id="selected-furniture">
                        Select an item in your market.
                    </div>

                    <div class="build-actions">
                        <button id="move-furniture">
                            ✋ Move
                        </button>

                        <button id="rotate-furniture">
                            🔄 Rotate
                        </button>

                        <button id="sell-furniture">
                            🪙 Sell
                        </button>
                    </div>
                </div>

                <div class="build-section">
                    <h3>Market Expansion</h3>

                    <div id="market-size"></div>

                    <div id="expansion-cost"></div>

                    <div class="build-actions">
                        <button id="expand-width">
                            ↔ Width +2
                        </button>

                        <button id="expand-height">
                            ↕ Length +2
                        </button>
                    </div>
                </div>

                <div class="build-help">
                    Select furniture by clicking its floor tile.
                    R to rotate · ESC to deselect
                </div>
            </div>

            <button id="finish-building">
                ✓ Finish Building
            </button>
        `;

        document.body.appendChild(this.panel);

        this.bindEvents();
    }

    bindEvents() {
        document.querySelector('#build-button')
            .addEventListener('click', () => {
                if (this.build.active || this.build.pending) {
                    this.panel.classList.toggle('hidden');
                    return;
                }

                document.querySelector('#shop-panel')
                    ?.classList.add('hidden');

                document.querySelector('#product-panel')
                    ?.classList.add('hidden');

                this.panel.classList.remove('hidden');

                this.build.requestBuildMode();
            });

        this.panel.querySelector('#move-furniture')
            .addEventListener('click', () => {
                this.build.startMove();
            });

        this.panel.querySelector('#rotate-furniture')
            .addEventListener('click', () => {
                this.build.rotateSelected();
            });

        this.panel.querySelector('#sell-furniture')
            .addEventListener('click', () => {
                this.build.sellSelected();
            });

        this.panel.querySelector('#expand-width')
            .addEventListener('click', () => {
                this.build.expand('width');
            });

        this.panel.querySelector('#expand-height')
            .addEventListener('click', () => {
                this.build.expand('height');
            });

        this.panel.querySelector('#finish-building')
            .addEventListener('click', () => {
                this.build.finishBuildMode();

                this.panel.classList.add('hidden');
            });
    }

    refresh() {
        const selected = this.build.selected;

        const active = this.build.active;
        const pending = this.build.pending;

        const status = this.panel.querySelector(
            '#build-status'
        );

        const tools = this.panel.querySelector(
            '#build-tools'
        );

        const finish = this.panel.querySelector(
            '#finish-building'
        );

        if (pending) {
            status.textContent =
                'Waiting for customers to leave...';
        } else if (active) {
            status.textContent =
                'Market closed for construction';
        } else {
            status.textContent = 'Market is open';
        }

        tools.classList.toggle('hidden', !active);

        finish.textContent = pending
            ? 'Cancel'
            : '✓ Finish Building';

        this.panel.querySelector(
            '#selected-furniture'
        ).textContent = selected
                ? `${selected.data.name} · ${selected.width
                } × ${selected.height}`
                : 'Select an item in your market.';

        this.panel.querySelector(
            '#move-furniture'
        ).disabled = !selected || !active;

        this.panel.querySelector(
            '#rotate-furniture'
        ).disabled = !selected || !active;

        const sell = this.panel.querySelector(
            '#sell-furniture'
        );

        sell.disabled = !selected || !active;

        sell.textContent = selected
            ? `🪙 Sell ${this.build.getSellPrice()}`
            : '🪙 Sell';

        this.panel.querySelector(
            '#move-furniture'
        ).textContent = this.build.moving
                ? '📍 Select location'
                : '✋ Move';

        this.panel.querySelector(
            '#market-size'
        ).textContent =
            `${GameConfig.mapWidth} × ${GameConfig.mapHeight
            } tiles`;

        const cost = this.build.getExpansionCost();

        this.panel.querySelector(
            '#expansion-cost'
        ).textContent =
            `Expansion cost: ${cost.toLocaleString()} coins`;

        const canAfford =
            this.build.economy.canAfford(cost);

        this.panel.querySelector(
            '#expand-width'
        ).disabled =
            !active ||
            !canAfford ||
            GameConfig.mapWidth + 2 >
            this.build.maxMapSize;

        this.panel.querySelector(
            '#expand-height'
        ).disabled =
            !active ||
            !canAfford ||
            GameConfig.mapHeight + 2 >
            this.build.maxMapSize;
    }
}