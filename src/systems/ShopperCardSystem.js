import { CardConfig } from '../config/CardConfig.js';
import ShopperCardUI from '../ui/ShopperCardUI.js';

export default class ShopperCardSystem {
    constructor(scene) {
        this.scene = scene;
        this.economy = scene.economy;
        this.customerSystem = scene.customerSystem;

        this.amount = CardConfig.shopper.startingAmount;

        this.active = false;
        this.totalUsed = 0;
        this.totalVIPCustomers = 0;

        this.lastLevel = this.economy.level;

        this.selectedCustomer = null;

        this.ui = new ShopperCardUI(this);

        this.setupCustomerTracking();
        this.setupInput();

        this.scene.time.addEvent({
            delay: 100,
            loop: true,
            callback: () => this.update()
        });
    }

    setupCustomerTracking() {
        const originalSpawn =
            this.customerSystem.spawnCustomer.bind(
                this.customerSystem
            );

        this.customerSystem.spawnCustomer = () => {
            const previous = new Set(
                this.customerSystem.customers
            );

            originalSpawn();

            for (
                const customer of
                this.customerSystem.customers
            ) {
                if (!previous.has(customer)) {
                    this.initializeCustomer(customer);
                }
            }
        };
    }

    initializeCustomer(customer) {
        customer.originalBudget = customer.budget;

        customer.shopperCardUsed = false;

        customer.isVIP =
            CardConfig.vip.enabled &&
            Math.random() <
            CardConfig.vip.spawnChance;

        if (customer.isVIP) {
            customer.budget *=
                CardConfig.vip.budgetMultiplier;

            this.totalVIPCustomers++;

            customer.vipLabel =
                this.scene.add.text(
                    customer.position.x,
                    customer.position.y - 100,
                    '★ VIP ★',
                    {
                        fontFamily: 'Arial',
                        fontSize: '13px',
                        fontStyle: 'bold',
                        color: '#ffdf45',
                        stroke: '#704923',
                        strokeThickness: 4
                    }
                ).setOrigin(0.5);

            customer.vipLabel.setDepth(200001);

            const originalDraw =
                customer.draw.bind(customer);

            customer.draw = () => {
                originalDraw();

                if (customer.vipLabel?.active) {
                    customer.vipLabel.setPosition(
                        customer.position.x,
                        customer.position.y - 100
                    );
                }
            };

            const originalDestroy =
                customer.destroy.bind(customer);

            customer.destroy = () => {
                customer.vipLabel?.destroy();

                originalDestroy();
            };
        }

        this.ui.refresh();
    }

    getAmount() {
        return this.amount;
    }

    addCards(quantity) {
        if (
            !Number.isInteger(quantity) ||
            quantity <= 0
        ) {
            return false;
        }

        this.amount += quantity;

        this.ui.refresh();

        return true;
    }

    toggleSelection() {
        if (this.active) {
            this.cancelSelection();
            return;
        }

        if (this.amount <= 0) {
            this.scene.showMessage(
                'Müşteri Kartın kalmadı!'
            );

            return;
        }

        if (
            this.scene.buildSystem?.active ||
            this.scene.buildSystem?.pending
        ) {
            this.scene.showMessage(
                'Önce inşa modundan çık.'
            );

            return;
        }

        this.scene.placement.cancel();

        this.scene.productUI?.close();
        this.scene.decorationUI?.close();

        this.customerSystem.customerUI?.close();

        document.querySelector('#shop-panel')
            ?.classList.add('hidden');

        this.active = true;

        this.scene.game.canvas.style.cursor =
            'crosshair';

        this.scene.showMessage(
            'Müşteri Kartını kullanmak için bir müşteri seç.'
        );

        this.ui.refresh();
    }

    cancelSelection() {
        this.active = false;

        this.scene.game.canvas.style.cursor =
            'default';

        this.ui.refresh();
    }

    canUseCard(customer) {
        return Boolean(
            customer &&
            customer.active &&
            !customer.shopperCardUsed &&
            customer.state !== 'leaving' &&
            customer.state !== 'paying' &&
            customer.state !== 'checkout' &&
            customer.state !== 'waiting' &&
            customer.state !== 'unhappy' &&
            this.amount > 0
        );
    }

    useCard(customer) {
        if (!this.canUseCard(customer)) {
            this.scene.showMessage(
                'Bu müşteri için kart kullanılamaz.'
            );

            return false;
        }

        customer.budget *=
            CardConfig.shopper.budgetMultiplier;

        customer.shopperCardUsed = true;

        this.amount--;
        this.totalUsed++;

        this.cancelSelection();

        this.customerSystem.showFloatingText(
            customer.position.x,
            customer.position.y - 100,
            'Budget ×3!',
            '#ffdf45'
        );

        this.selectedCustomer = customer;

        this.ui.openCustomer(customer);
        this.ui.refresh();

        return true;
    }

    findCustomerAt(pointer) {
        const world =
            this.scene.cameras.main.getWorldPoint(
                pointer.x,
                pointer.y
            );

        const customers =
            [...this.customerSystem.customers]
                .filter(customer => customer.active)
                .sort(
                    (a, b) =>
                        b.position.y - a.position.y
                );

        return customers.find(customer => {
            const x = customer.position.x;
            const y = customer.position.y;

            return (
                world.x >= x - 22 &&
                world.x <= x + 22 &&
                world.y >= y - 90 &&
                world.y <= y + 5
            );
        }) ?? null;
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
                if (pointer.button !== 0) return;

                if (
                    this.scene.buildSystem?.active ||
                    this.scene.buildSystem?.pending
                ) {
                    return;
                }

                if (
                    wasPlacing ||
                    this.scene.placement.selectedType
                ) {
                    return;
                }

                const distance = Math.hypot(
                    pointer.x - startX,
                    pointer.y - startY
                );

                if (distance > 8) return;

                const customer =
                    this.findCustomerAt(pointer);

                if (!customer) return;

                this.scene.productUI?.close();
                this.scene.decorationUI?.close();

                if (this.active) {
                    this.useCard(customer);
                    return;
                }

                this.selectedCustomer = customer;

                this.ui.openCustomer(customer);
            }
        );

        this.scene.input.keyboard.on(
            'keydown-ESC',
            () => {
                this.cancelSelection();
                this.ui.closeCustomer();
            }
        );

        document.querySelector('#bottom-bar')
            .addEventListener('click', () => {
                this.cancelSelection();
                this.ui.closeCustomer();
            });
    }

    update() {
        const currentLevel = this.economy.level;

        if (currentLevel > this.lastLevel) {
            const gainedLevels =
                currentLevel - this.lastLevel;

            const reward =
                gainedLevels *
                CardConfig.shopper.rewardPerLevel;

            this.lastLevel = currentLevel;

            this.addCards(reward);

            this.scene.showMessage(
                `🎫 +${reward} Müşteri Kartı!`
            );
        }

        if (
            this.selectedCustomer &&
            !this.selectedCustomer.active
        ) {
            this.selectedCustomer = null;

            this.ui.closeCustomer();
        }

        if (this.selectedCustomer) {
            this.ui.refreshCustomer();
        }
    }
}