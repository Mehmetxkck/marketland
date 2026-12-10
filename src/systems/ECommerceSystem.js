import {
    ECommerceConfig
} from '../config/ECommerceConfig.js';

import {
    ProductData
} from '../data/ProductData.js';

import {
    FurnitureData
} from '../data/FurnitureData.js';

import {
    toIso
} from '../utils/Isometric.js';

import ECommerceMachine from '../entities/ECommerceMachine.js';

import ECommerceUI from '../ui/ECommerceUI.js';

export default class ECommerceSystem {
    constructor(scene) {
        this.scene = scene;

        this.economy = scene.economy;
        this.inventory = scene.inventory;
        this.placement = scene.placement;

        this.nextOrderId = 1;

        this.statistics = {
            generatedOrders: 0,
            completedOrders: 0,
            expiredOrders: 0,
            rejectedOrders: 0,
            productsSold: 0,
            totalRevenue: 0
        };

        FurnitureData.ecommerce = {
            ...ECommerceConfig.machine
        };

        this.setupPlacement();

        this.setupBuildProtection();

        this.ui = new ECommerceUI(this);

        this.scene.time.addEvent({
            delay: 250,
            loop: true,
            callback: () => this.update()
        });
    }

    getMachines() {
        return this.placement.items.filter(
            item =>
                item instanceof ECommerceMachine &&
                item.active
        );
    }

    getMachineCount() {
        return this.getMachines().length;
    }

    canBuyMachine() {
        return (
            this.economy.level >=
            ECommerceConfig.machine.requiredLevel &&

            this.economy.canAfford(
                ECommerceConfig.machine.price
            )
        );
    }

    buyMachine() {
        if (!this.canBuyMachine()) {
            this.scene.showMessage(
                'Machine is locked or not enough coins.'
            );

            return false;
        }

        if (!this.scene.buildSystem.active) {
            this.scene.buildSystem.requestBuildMode();
        }

        if (!this.scene.buildSystem.active) {
            this.scene.showMessage(
                'Wait for customers to leave, then try again.'
            );

            return false;
        }

        this.ui.close();

        this.placement.select('ecommerce');

        document.querySelector('#build-panel')
            ?.classList.remove('hidden');

        this.scene.showMessage(
            'Choose a location for E-Commerce Machine.'
        );

        return true;
    }

    setupPlacement() {
        const originalPlace =
            this.placement.place.bind(
                this.placement
            );

        this.placement.place = (x, y) => {
            if (this.placement.inventorySelection) return this.placement.placeStored(x, y);
            if (
                this.placement.selectedType !==
                'ecommerce'
            ) {
                return originalPlace(x, y);
            }

            if (!this.scene.buildSystem.active) {
                return false;
            }

            if (!this.canBuyMachine()) {
                return false;
            }

            if (!this.placement.canPlace(x, y)) {
                return false;
            }

            const price =
                ECommerceConfig.machine.price;

            if (!this.economy.spend(price)) {
                return false;
            }

            const machine =
                new ECommerceMachine(
                    this.scene,
                    x,
                    y,
                    this.placement.rotation
                );

            this.placement.items.push(machine);

            this.economy.addXP(25);

            this.placement.cancel();

            this.scene.showMessage(
                'E-Commerce Machine purchased!'
            );

            this.ui.refresh();

            return true;
        };
    }

    setupBuildProtection() {
        const build = this.scene.buildSystem;

        const originalSell =
            build.sellSelected.bind(build);

        build.sellSelected = () => {
            const item = build.selected;

            if (
                item instanceof ECommerceMachine &&
                item.orders.length > 0
            ) {
                this.scene.showMessage(
                    'Complete or reject all online orders before selling.'
                );

                return false;
            }

            return originalSell();
        };
    }

    generateOrder(machine) {
        if (!machine.active) return null;

        const config =
            ECommerceConfig.orders;

        if (
            machine.orders.length >=
            config.maxOrdersPerMachine
        ) {
            return null;
        }

        const productTypes =
            Object.keys(ProductData);

        if (productTypes.length === 0) {
            return null;
        }

        const type =
            productTypes[
            Math.floor(
                Math.random() *
                productTypes.length
            )
            ];

        const product = ProductData[type];

        const quantity =
            config.minimumQuantity +
            Math.floor(
                Math.random() *
                (
                    config.maximumQuantity -
                    config.minimumQuantity + 1
                )
            );

        const unitPrice = Math.ceil(
            product.sellPrice *
            config.priceMultiplier
        );

        const now = this.scene.time.now;

        const order = {
            id: this.nextOrderId++,

            type,

            quantity,

            unitPrice,

            revenue:
                unitPrice * quantity,

            xp:
                quantity *
                config.xpPerProduct,

            status: 'pending',

            createdAt: now,

            expiresAt:
                now +
                config.expirationTime * 1000,

            preparationDuration:
                quantity *
                config.preparationTimePerProduct,

            readyAt: null
        };

        machine.orders.push(order);

        this.statistics.generatedOrders++;

        machine.updateLabel();

        this.scene.showMessage(
            `💻 New online order: ${quantity} ${product.name}!`
        );

        return order;
    }

    findOrder(id) {
        for (const machine of this.getMachines()) {
            const order = machine.orders.find(
                item => item.id === id
            );

            if (order) {
                return {
                    machine,
                    order
                };
            }
        }

        return null;
    }

    canAcceptOrder(order, machine) {
        if (!order || !machine?.active) {
            return false;
        }

        if (
            this.scene.buildSystem.active ||
            this.scene.buildSystem.pending
        ) {
            return false;
        }

        if (order.status !== 'pending') {
            return false;
        }

        if (
            this.scene.time.now >=
            order.expiresAt
        ) {
            return false;
        }

        if (machine.isWorking()) {
            return false;
        }

        return (
            this.inventory.getStock(order.type) >=
            order.quantity
        );
    }

    acceptOrder(id) {
        const target = this.findOrder(id);

        if (!target) return false;

        const { machine, order } = target;

        if (!this.canAcceptOrder(order, machine)) {
            this.scene.showMessage(
                'Not enough products, machine busy or order unavailable.'
            );

            return false;
        }

        const removed =
            this.inventory.removeStock(
                order.type,
                order.quantity
            );

        if (!removed) {
            return false;
        }

        order.status = 'preparing';

        order.readyAt =
            this.scene.time.now +
            order.preparationDuration * 1000;

        machine.draw();

        this.scene.showMessage(
            'Online order is being prepared.'
        );

        this.ui.refresh();

        return true;
    }

    rejectOrder(id) {
        const target = this.findOrder(id);

        if (!target) return false;

        const { machine, order } = target;

        if (order.status !== 'pending') {
            return false;
        }

        machine.orders = machine.orders.filter(
            item => item !== order
        );

        this.statistics.rejectedOrders++;

        machine.updateLabel();

        this.ui.refresh();

        return true;
    }

    collectOrder(id) {
        const target = this.findOrder(id);

        if (!target) return false;

        const { machine, order } = target;

        if (order.status !== 'ready') {
            return false;
        }

        // Remove before granting the reward.
        machine.orders = machine.orders.filter(
            item => item !== order
        );

        this.economy.earn(order.revenue);

        this.economy.addXP(order.xp);

        machine.completedOrders++;

        machine.totalSales += order.revenue;

        this.statistics.completedOrders++;

        this.statistics.productsSold +=
            order.quantity;

        this.statistics.totalRevenue +=
            order.revenue;

        const position = toIso(
            machine.gridX + machine.width / 2,
            machine.gridY + machine.height / 2
        );

        this.scene.customerSystem.showFloatingText(
            position.x,
            position.y - 100,
            `+${order.revenue} 🪙`,
            '#65cf43'
        );

        this.scene.customerSystem.showFloatingText(
            position.x,
            position.y - 125,
            `+${order.xp} XP`,
            '#62b9ff'
        );

        machine.draw();

        this.scene.showMessage(
            'Online order completed!'
        );

        this.ui.refresh();

        return true;
    }

    getRemainingTime(order) {
        const now = this.scene.time.now;

        if (order.status === 'pending') {
            return Math.max(
                0,
                Math.ceil(
                    (order.expiresAt - now) / 1000
                )
            );
        }

        if (order.status === 'preparing') {
            return Math.max(
                0,
                Math.ceil(
                    (order.readyAt - now) / 1000
                )
            );
        }

        return 0;
    }

    getStatistics() {
        return {
            ...this.statistics
        };
    }

    update() {
        const now = this.scene.time.now;

        const building =
            this.scene.buildSystem.active ||
            this.scene.buildSystem.pending;

        for (const machine of this.getMachines()) {
            for (const order of [...machine.orders]) {
                if (
                    order.status === 'pending' &&
                    now >= order.expiresAt
                ) {
                    machine.orders =
                        machine.orders.filter(
                            item => item !== order
                        );

                    this.statistics.expiredOrders++;

                    continue;
                }

                if (
                    order.status === 'preparing' &&
                    now >= order.readyAt
                ) {
                    order.status = 'ready';

                    this.scene.showMessage(
                        '📦 Online order is ready!'
                    );
                }
            }

            if (
                !building &&
                now - machine.lastOrderTime >=
                ECommerceConfig.orders.generationInterval
            ) {
                machine.lastOrderTime = now;

                this.generateOrder(machine);
            }

            machine.draw();
        }

        this.ui.refresh();
    }
}