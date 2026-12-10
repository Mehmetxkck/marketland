import { AttractionData } from '../data/AttractionData.js';
import { FurnitureData } from '../data/FurnitureData.js';

import Attraction from '../entities/Attraction.js';
import AttractionUI from '../ui/AttractionUI.js';

import { toGrid } from '../utils/Isometric.js';

export default class AttractionSystem {
    constructor(scene) {
        this.scene = scene;
        this.economy = scene.economy;
        this.placement = scene.placement;
        this.customers = scene.customerSystem;

        this.totalRevenue = 0;
        this.totalUses = 0;

        this.registerFurniture();

        this.ui = new AttractionUI(this);

        this.setupPlacement();
        this.setupCustomerIntegration();
        this.setupInput();

        this.scene.time.addEvent({
            delay: 150,
            loop: true,
            callback: () => this.update()
        });
    }

    registerFurniture() {
        Object.assign(FurnitureData, AttractionData);
    }

    getItems() {
        return this.placement.items.filter(
            item => item instanceof Attraction
        );
    }

    setupPlacement() {
        const originalPlace =
            this.placement.place.bind(this.placement);

        this.placement.place = (x, y) => {
            if (this.placement.inventorySelection) return this.placement.placeStored(x, y);
            const type = this.placement.selectedType;

            if (!AttractionData[type]) {
                return originalPlace(x, y);
            }

            if (!this.placement.canPlace(x, y)) {
                return false;
            }

            const data = AttractionData[type];

            if (!this.economy.spend(data.price)) {
                return false;
            }

            const item = new Attraction(
                this.scene,
                type,
                x,
                y,
                this.placement.rotation
            );

            this.placement.items.push(item);

            this.economy.addXP(10);

            this.placement.cancel();

            this.scene.luxurySystem?.update?.();

            this.scene.showMessage(
                `${data.name} placed!`
            );

            this.ui.refresh();

            return true;
        };
    }

    setupCustomerIntegration() {
        const originalRun =
            this.customers.runCustomer.bind(this.customers);

        this.customers.runCustomer = async customer => {
            try {
                await this.visitAttraction(customer);
                await this.visitCoinOp(customer);
            } catch (error) {
                console.error('Attraction visit:', error);
            }

            if (customer.active) {
                return originalRun(customer);
            }
        };
    }

    async findItem(customer, category) {
        const items = this.getItems().filter(item =>
            item.data.category === category &&
            item.isReady() &&
            (
                category !== 'coinop' ||
                customer.getRemainingBudget() >= item.data.usePrice
            )
        );

        let best = null;

        for (const item of items) {
            const path =
                await this.customers.pathfinding.findPathToItem(
                    {
                        x: customer.gridX,
                        y: customer.gridY
                    },
                    item
                );

            if (!path || !item.isReady()) {
                continue;
            }

            if (!best || path.length < best.path.length) {
                best = { item, path };
            }
        }

        return best;
    }

    async visitAttraction(customer) {
        if (Math.random() >= 0.40) {
            return false;
        }

        return this.useItem(customer, 'attraction');
    }

    async visitCoinOp(customer) {
        if (Math.random() >= 0.30) {
            return false;
        }

        return this.useItem(customer, 'coinop');
    }

    async useItem(customer, category) {
        const target = await this.findItem(
            customer,
            category
        );

        if (!target) {
            const items = this.getItems().filter(item => item.data.category === category);
            if (items.length && items.every(item => category === 'attraction' ? item.getRemainingCharge() === 0 : item.loads === 0)) {
                this.scene.satisfactionSystem?.complain(customer, category === 'attraction' ? 'charge' : 'reload');
            }

            return false;
        }

        const { item, path } = target;

        if (!item.isReady() || !customer.active) {
            return false;
        }

        item.busy = true;
        item.draw();

        try {
            customer.setState(
                'attraction',
                item.data.icon
            );

            const moved = await customer.moveAlong(path);

            if (!moved || !customer.active || !item.active) {
                return false;
            }

            await customer.wait(item.data.useTime);

            if (!customer.active || !item.active) {
                return false;
            }

            if (category === 'attraction') {
                this.applyAttraction(customer, item);
            } else {
                if (
                    item.loads <= 0 ||
                    customer.getRemainingBudget() < item.data.usePrice
                ) {
                    return false;
                }

                this.applyCoinOp(customer, item);
            }

            item.totalUses++;
            this.totalUses++;

            customer.happiness = Math.min(
                100,
                customer.happiness + 10
            );

            return true;

        } finally {
            item.busy = false;

            if (item.active) {
                item.draw();
            }
        }
    }

    applyAttraction(customer, item) {
        const bonus = Math.max(
            1,
            Math.floor(
                customer.budget * item.data.budgetBonus
            )
        );

        customer.budget += bonus;

        this.customers.showFloatingText(
            customer.position.x,
            customer.position.y - 85,
            `Budget +${bonus}`,
            '#ffdf45'
        );
    }

    applyCoinOp(customer, item) {
        const price = item.data.usePrice;

        item.loads--;

        customer.budget -= price;

        item.totalRevenue += price;
        this.totalRevenue += price;

        this.economy.earn(price);

        this.customers.showFloatingText(
            customer.position.x,
            customer.position.y - 80,
            `+${price} 🪙`,
            '#65cf43'
        );
    }

    charge(item) {
        if (
            !item.active ||
            item.busy ||
            item.data.category !== 'attraction'
        ) {
            return false;
        }

        if (item.getRemainingCharge() > 0) {
            this.scene.showMessage(
                'Attraction is already charged.'
            );

            return false;
        }

        item.chargedUntil =
            this.scene.time.now +
            item.data.chargeDuration;

        this.economy.earn(item.data.chargeReward);
        this.economy.addXP(item.data.xp);

        item.totalRevenue += item.data.chargeReward;
        this.totalRevenue += item.data.chargeReward;

        item.draw();

        this.scene.showMessage(
            `⚡ Charged! +${item.data.chargeReward} coins`
        );

        this.ui.refresh();

        return true;
    }

    reload(item) {
        if (
            !item.active ||
            item.busy ||
            item.data.category !== 'coinop'
        ) {
            return false;
        }

        if (item.loads > 0) {
            this.scene.showMessage(
                'Machine is not empty yet.'
            );

            return false;
        }

        if (!this.economy.spend(item.data.reloadCost)) {
            this.scene.showMessage(
                'Not enough coins!'
            );

            return false;
        }

        item.loads = item.data.maxLoads;

        this.economy.addXP(item.data.xp);

        item.draw();

        this.scene.showMessage(
            'Machine reloaded!'
        );

        this.ui.refresh();

        return true;
    }

    setupInput() {
        let startX = 0;
        let startY = 0;
        let wasPlacing = false;

        this.scene.game.canvas.addEventListener(
            'pointerdown',
            () => {
                wasPlacing = Boolean(
                    this.placement.selectedType
                );
            },
            true
        );

        this.scene.input.on('pointerdown', pointer => {
            startX = pointer.x;
            startY = pointer.y;
        });

        this.scene.input.on('pointerup', pointer => {
            if (pointer.button !== 0) return;

            if (
                wasPlacing ||
                this.placement.selectedType ||
                this.scene.buildSystem.active ||
                this.scene.buildSystem.pending ||
                this.scene.shopperCardSystem.active
            ) {
                return;
            }

            if (
                Math.hypot(
                    pointer.x - startX,
                    pointer.y - startY
                ) > 8
            ) {
                return;
            }

            if (
                this.scene.shopperCardSystem.findCustomerAt(pointer)
            ) {
                return;
            }

            const world =
                this.scene.cameras.main.getWorldPoint(
                    pointer.x,
                    pointer.y
                );

            const grid = toGrid(world.x, world.y);

            const item = this.getItems().find(item =>
                grid.x >= item.gridX &&
                grid.x < item.gridX + item.width &&
                grid.y >= item.gridY &&
                grid.y < item.gridY + item.height
            );

            if (item) {
                this.ui.openItem(item);
            }
        });
    }

    update() {
        for (const item of this.getItems()) {
            if (item.busy) {
                item.draw();
            } else {
                item.updateLabel();
            }
        }

        this.ui.refresh();
    }
}