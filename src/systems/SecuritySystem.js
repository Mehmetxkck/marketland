// ML10.0
import {isOn} from './Gadgets10.js';
import { getProductStorageKey } from '../data/ProductIdentity.js';
import { SecurityConfig } from '../config/SecurityConfig.js';

import { ProductData } from '../data/ProductData.js';

import './security.css';

export default class SecuritySystem {
    constructor(scene) {
        this.scene = scene;

        this.customers = scene.customerSystem;
        this.economy = scene.economy;

        this.totalShoplifters = 0;
        this.caughtShoplifters = 0;
        this.escapedShoplifters = 0;

        this.totalStolenProducts = 0;
        this.totalLostRevenue = 0;
        this.totalRewards = 0;

        this.activeShoplifters = new Set();

        this.createUI();

        this.setupCustomerIntegration();
        this.setupInput();

        this.scene.time.addEvent({
            delay: 200,
            loop: true,
            callback: () => this.update()
        });
    }

    shouldSpawnShoplifter(customer) {
        if (!SecurityConfig.enabled) {
            return false;
        }

        if (
            this.economy.level <
            SecurityConfig.minimumLevel
        ) {
            return false;
        }

        if (customer.isVIP) {
            return false;
        }

        if (this.activeShoplifters.size > 0) {
            return false;
        }

        return (
            Math.random() <
            SecurityConfig.spawnChance*(this.scene.checkoutSystem?.marketOpen&&isOn(this.scene,'hotspot10')?2:1)
        );
    }

    setupCustomerIntegration() {
        const system = this.customers;

        const originalRun =
            system.runCustomer.bind(system);

        system.runCustomer = async customer => {
            customer.isShoplifter = false;
            customer.isCaught = false;
            customer.hasEscaped = false;

            if (this.shouldSpawnShoplifter(customer)) {
                return this.runShoplifter(customer);
            }

            return originalRun(customer);
        };

        const originalRemove =
            system.removeCustomer.bind(system);

        system.removeCustomer = customer => {
            this.activeShoplifters.delete(customer);

            originalRemove(customer);

            this.refresh();
        };
    }

    initializeShoplifter(customer) {
        customer.isShoplifter = true;

        customer.isCaught = false;
        customer.hasEscaped = false;

        customer.stolenProducts = [];

        customer.theftTarget =
            SecurityConfig.minStolenProducts +
            Math.floor(
                Math.random() *
                (
                    SecurityConfig.maxStolenProducts -
                    SecurityConfig.minStolenProducts +
                    1
                )
            );

        this.totalShoplifters++;

        this.activeShoplifters.add(customer);

        this.refresh();
    }

    async findTarget(customer) {
        const shelves =
            this.scene.placement.items.filter(
                item =>
                    ProductData[item.type] &&
                    item.stock > 0
            );

        let bestTarget = null;

        for (const shelf of shelves) {
            const path =
                await this.customers.pathfinding
                    .findPathToItem(
                        {
                            x: customer.gridX,
                            y: customer.gridY
                        },
                        shelf
                    );

            if (!path) continue;

            if (
                !bestTarget ||
                path.length < bestTarget.path.length
            ) {
                bestTarget = {
                    shelf,
                    path
                };
            }
        }

        return bestTarget;
    }

    async runShoplifter(customer) {
        this.initializeShoplifter(customer);

        try {
            customer.setState(
                'shopping',
                '🛒'
            );

            while (
                customer.active &&
                !customer.isCaught &&
                customer.stolenProducts.length <
                customer.theftTarget
            ) {
                const target =
                    await this.findTarget(customer);

                if (!target) break;

                if (customer.isCaught) break;

                const moved =
                    await customer.moveAlong(
                        target.path
                    );

                if (!moved) break;

                if (customer.isCaught) break;

                customer.setState(
                    'suspicious',
                    '👀'
                );

                await customer.wait(
                    SecurityConfig.warningDuration
                );

                if (
                    !customer.active ||
                    customer.isCaught
                ) {
                    break;
                }

                const shelf = target.shelf;

                if (shelf.stock <= 0) {
                    break;
                }

                this.stealProduct(
                    customer,
                    shelf
                );

                await customer.wait(500);
            }

            if (
                customer.isCaught ||
                !customer.active
            ) {
                return;
            }

            await this.attemptEscape(customer);

        } catch (error) {
            console.error(
                'Shoplifter error:',
                error
            );

        } finally {
            if (!customer.hasEscaped) {
                this.returnStolenProducts(customer);
            }

            if (customer.active) {
                if (customer.isCaught) {
                    customer.setState(
                        'caught',
                        '❗'
                    );

                    await customer.wait(500);

                    await this.customers.exitCustomer(
                        customer
                    );
                }

                this.customers.removeCustomer(
                    customer
                );
            }

            this.activeShoplifters.delete(customer);

            this.refresh();
        }
    }

    stealProduct(customer, shelf) {
        const product = shelf.getAssignedProduct?.() ?? ProductData[shelf.type];

        if (!product || shelf.stock <= 0) {
            return false;
        }

        shelf.stock--;

        shelf.draw();

        customer.stolenProducts.push({
            type: shelf.type,
            productId: shelf.productId,
            product,
            shelf
        });

        customer.setState(
            'stealing',
            '❗'
        );

        this.customers.showFloatingText(
            customer.position.x,
            customer.position.y - 80,
            '!',
            SecurityConfig.colors.warning
        );

        this.refresh();

        return true;
    }

    async attemptEscape(customer) {
        if (
            customer.stolenProducts.length === 0
        ) {
            await this.customers.exitCustomer(
                customer
            );

            return;
        }

        customer.setState(
            'escaping',
            '❗'
        );

        const path =
            await this.customers.pathfinding.findPath(
                {
                    x: customer.gridX,
                    y: customer.gridY
                },
                this.customers.entrance
            );

        if (!path) {
            return;
        }

        for (const tile of path.slice(1)) {
            if (
                customer.isCaught ||
                !customer.active
            ) {
                return;
            }

            const moved =
                await customer.moveAlong([
                    {
                        x: customer.gridX,
                        y: customer.gridY
                    },
                    tile
                ]);

            if (!moved) {
                return;
            }
        }

        if (
            !customer.isCaught &&
            customer.active
        ) {
            this.escape(customer);
        }
    }

    canCatch(customer) {
        if (!customer) return false;

        if (!customer.active) return false;

        if (!customer.isShoplifter) {
            return false;
        }

        if (
            customer.isCaught ||
            customer.hasEscaped
        ) {
            return false;
        }

        return [
            'suspicious',
            'stealing',
            'escaping'
        ].includes(customer.state);
    }

    catchShoplifter(customer) {
        if (!this.canCatch(customer)) {
            return false;
        }

        customer.isCaught = true;

        this.caughtShoplifters++;

        this.returnStolenProducts(customer);

        this.economy.earn(
            SecurityConfig.catchReward
        );

        this.economy.addXP(
            SecurityConfig.catchXP
        );

        this.totalRewards +=
            SecurityConfig.catchReward;

        customer.setState(
            'caught',
            '❗'
        );

        this.customers.showFloatingText(
            customer.position.x,
            customer.position.y - 95,
            `+${SecurityConfig.catchReward} 🪙`,
            SecurityConfig.colors.caught
        );

        this.customers.showFloatingText(
            customer.position.x,
            customer.position.y - 120,
            `+${SecurityConfig.catchXP} XP`,
            '#62b9ff'
        );

        this.scene.showMessage(
            'Shoplifter caught!'
        );

        this.refresh();

        return true;
    }

    returnStolenProducts(customer) {
        const remaining = [];

        for (
            const item
            of customer.stolenProducts ?? []
        ) {
            const shelf = item.shelf;

            if (
                this.scene.placement.items.includes(
                    shelf
                ) &&
                this.scene.inventory.getFurnitureStorageKey(shelf) ===
                    (getProductStorageKey(item.productId) ?? item.type) &&
                shelf.stock < shelf.data.capacity
            ) {
                shelf.stock++;

                shelf.draw();

                continue;
            }

            const inventory =
                this.scene.inventory;

            const key =
                getProductStorageKey(item.productId)
                ?? item.type;

            if (inventory.addStock(key, 1)) {
                continue;
            }

            remaining.push(item);
        }

        customer.stolenProducts = remaining;

        if (remaining.length > 0) {
            this.scene.showMessage(
                'Not enough space for recovered products.'
            );
        }
    }

    escape(customer) {
        if (customer.hasEscaped) return;

        customer.hasEscaped = true;

        this.escapedShoplifters++;

        const quantity =
            customer.stolenProducts.length;

        const lostRevenue =
            customer.stolenProducts.reduce(
                (total, item) =>
                    total + item.product.sellPrice,
                0
            );

        this.totalStolenProducts += quantity;

        this.totalLostRevenue += lostRevenue;

        customer.stolenProducts = [];

        this.scene.showMessage(
            `Shoplifter escaped! ${quantity} products stolen.`
        );

        this.refresh();
    }

    setupInput() {
        let startX = 0;
        let startY = 0;

        let wasPlacing = false;

        this.scene.game.canvas.addEventListener(
            'pointerdown',
            () => {
                wasPlacing = Boolean(
                    this.scene.placement.selectedType
                );
            },
            true
        );

        this.scene.input.on(
            'pointerdown',
            pointer => {
                startX = pointer.x;
                startY = pointer.y;
            }
        );

        this.scene.input.on(
            'pointerup',
            pointer => {
                if (pointer.button !== 0) {
                    return;
                }

                if (
                    wasPlacing ||
                    this.scene.placement.selectedType ||
                    this.scene.buildSystem.active ||
                    this.scene.buildSystem.pending ||
                    this.scene.shopperCardSystem.active
                ) {
                    return;
                }

                const distance = Math.hypot(
                    pointer.x - startX,
                    pointer.y - startY
                );

                if (distance > 8) return;

                const customer =
                    this.scene.shopperCardSystem
                        .findCustomerAt(pointer);

                if (!this.canCatch(customer)) {
                    return;
                }

                this.catchShoplifter(customer);

                this.scene.shopperCardSystem
                    .ui.closeCustomer();
            }
        );
    }

    getCatchRate() {
        const completed =
            this.caughtShoplifters +
            this.escapedShoplifters;

        if (completed === 0) {
            return 0;
        }

        return Math.round(
            this.caughtShoplifters /
            completed *
            100
        );
    }

    createUI() {
        this.button =
            document.createElement('button');

        this.button.id = 'security-button';

        this.button.className = 'stat';

        this.button.textContent = '🛡️ 0';

        this.button.title = 'Market Security';

        document.querySelector('#top-bar')
            .appendChild(this.button);

        this.panel =
            document.createElement('section');

        this.panel.id = 'security-panel';

        this.panel.className = 'hidden';

        this.panel.innerHTML = `
            <div class="security-header">
                <h2>Market Security</h2>

                <button id="close-security">
                    ✕
                </button>
            </div>

            <div class="security-overview">
                <div class="security-icon">
                    🛡️
                </div>

                <div id="security-status">
                    Market Safe
                </div>

                <p id="security-description">
                    No suspicious customers
                </p>
            </div>

            <div class="security-statistics">
                <div>
                    <span>Shoplifters</span>
                    <strong id="security-total">0</strong>
                </div>

                <div>
                    <span>Caught</span>
                    <strong id="security-caught">0</strong>
                </div>

                <div>
                    <span>Escaped</span>
                    <strong id="security-escaped">0</strong>
                </div>

                <div>
                    <span>Stolen products</span>
                    <strong id="security-stolen">0</strong>
                </div>

                <div>
                    <span>Lost sales value</span>
                    <strong id="security-loss">0</strong>
                </div>

                <div>
                    <span>Rewards earned</span>
                    <strong id="security-rewards">0</strong>
                </div>

                <div>
                    <span>Catch rate</span>
                    <strong id="security-rate">0%</strong>
                </div>
            </div>

            <div class="security-help">
                Watch suspicious customers carefully.
                Click on a shoplifter before they escape!
            </div>
        `;

        document.body.appendChild(this.panel);

        this.button.addEventListener(
            'click',
            () => this.toggle()
        );

        this.panel.querySelector('#close-security')
            .addEventListener(
                'click',
                () => this.close()
            );

        document.querySelector('#bottom-bar')
            .addEventListener(
                'click',
                () => this.close()
            );

        this.refresh();
    }

    toggle() {
        if (
            !this.panel.classList.contains('hidden')
        ) {
            this.close();

            return;
        }

        this.scene.productUI?.close();

        this.scene.decorationUI?.close();

        this.scene.checkoutSystem?.ui.close();

        this.scene.attractionSystem?.ui.close();

        this.scene.satisfactionSystem?.close();

        this.scene.shopperCardSystem
            ?.cancelSelection();

        this.scene.shopperCardSystem
            ?.ui.closeCustomer();

        this.customers.customerUI?.close();

        document.querySelector('#shop-panel')
            ?.classList.add('hidden');

        this.panel.classList.remove('hidden');

        this.refresh();
    }

    close() {
        this.panel.classList.add('hidden');
    }

    refresh() {
        const active =
            [...this.activeShoplifters].filter(
                customer =>
                    customer.active &&
                    !customer.isCaught &&
                    !customer.hasEscaped
            ).length;

        this.button.textContent =
            active > 0
                ? `⚠️ ${active}`
                : '🛡️ Safe';

        this.button.classList.toggle(
            'security-alert',
            active > 0
        );

        if (
            this.panel.classList.contains('hidden')
        ) {
            return;
        }

        const values = {
            'security-total':
                this.totalShoplifters,

            'security-caught':
                this.caughtShoplifters,

            'security-escaped':
                this.escapedShoplifters,

            'security-stolen':
                this.totalStolenProducts,

            'security-loss':
                `🪙 ${this.totalLostRevenue}`,

            'security-rewards':
                `🪙 ${this.totalRewards}`,

            'security-rate':
                `${this.getCatchRate()}%`
        };

        for (
            const [id, value]
            of Object.entries(values)
        ) {
            this.panel.querySelector(
                `#${id}`
            ).textContent = value;
        }

        this.panel.querySelector(
            '#security-status'
        ).textContent =
            active > 0
                ? 'Suspicious Activity!'
                : 'Market Safe';

        this.panel.querySelector(
            '#security-description'
        ).textContent =
            active > 0
                ? 'Find the shoplifter!'
                : 'No suspicious customers';
    }

    update() {
        this.refresh();
    }
}

