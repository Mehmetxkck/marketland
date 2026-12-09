import Customer from '../entities/Customer.js';
import PathfindingSystem from './PathfindingSystem.js';

import { ProductData } from '../data/ProductData.js';
import { GameConfig } from '../config/GameConfig.js';

export default class CustomerSystem {
    constructor(scene, placement, economy) {
        this.scene = scene;
        this.placement = placement;
        this.economy = economy;

        this.pathfinding = new PathfindingSystem(placement);

        this.customers = [];
        this.nextId = 1;

        this.maxCustomers = 8;
        this.totalCustomers = 0;
        this.totalSales = 0;

        this.busyCheckouts = new Set();

        this.entrance = {
            x: 6,
            y: GameConfig.mapHeight - 1
        };

        this.scene.time.addEvent({
            delay: 3500,
            callback: () => this.spawnCustomer(),
            loop: true
        });

        this.updateUI();
    }

    getProductShelves() {
        return this.placement.items.filter(item =>
            ProductData[item.type] &&
            item.stock > 0
        );
    }

    getCheckouts() {
        return this.placement.items.filter(
            item => item.type === 'checkout'
        );
    }

    spawnCustomer() {
        if (this.customers.length >= this.maxCustomers) {
            return;
        }

        if (this.getProductShelves().length === 0) return;
        if (this.getCheckouts().length === 0) return;

        if (
            this.placement.isOccupied(
                this.entrance.x,
                this.entrance.y
            )
        ) {
            return;
        }

        const customer = new Customer(
            this.scene,
            this.nextId++,
            this.entrance.x,
            this.entrance.y
        );

        this.customers.push(customer);

        this.totalCustomers++;
        this.updateUI();

        this.runCustomer(customer).catch(error => {
            console.error('Customer error:', error);

            if (customer.active) {
                this.removeCustomer(customer);
            }
        });
    }

    async runCustomer(customer) {
        try {
            customer.setState('shopping', '🛒');

            const shelves = this.getProductShelves();

            let selectedShelf = null;
            let selectedPath = null;

            for (const shelf of shelves) {
                const path = await this.pathfinding.findPathToItem(
                    {
                        x: customer.gridX,
                        y: customer.gridY
                    },
                    shelf
                );

                if (
                    path &&
                    (!selectedPath ||
                        path.length < selectedPath.length)
                ) {
                    selectedShelf = shelf;
                    selectedPath = path;
                }
            }

            if (!selectedShelf || !selectedPath) return;

            const reachedShelf = await customer.moveAlong(
                selectedPath
            );

            if (!reachedShelf) return;

            customer.setState('choosing', '🤔');

            await customer.wait(1000);

            if (selectedShelf.stock <= 0) return;

            selectedShelf.stock--;
            selectedShelf.draw();

            customer.basket.push({
                type: selectedShelf.type,
                product: ProductData[selectedShelf.type],
                shelf: selectedShelf
            });

            customer.draw();

            customer.setState('checkout', '💳');

            let paid = false;

            // Wait for an available checkout.
            for (let attempt = 0; attempt < 20; attempt++) {
                const checkouts = this.getCheckouts();

                for (const checkout of checkouts) {
                    if (this.busyCheckouts.has(checkout)) {
                        continue;
                    }

                    const path =
                        await this.pathfinding.findPathToItem(
                            {
                                x: customer.gridX,
                                y: customer.gridY
                            },
                            checkout
                        );

                    if (
                        !path ||
                        this.busyCheckouts.has(checkout)
                    ) {
                        continue;
                    }

                    this.busyCheckouts.add(checkout);

                    try {
                        const reachedCheckout =
                            await customer.moveAlong(path);

                        if (!reachedCheckout) continue;

                        customer.setState('paying', '💵');

                        await customer.wait(1500);

                        this.processPayment(customer);

                        paid = true;
                    } finally {
                        this.busyCheckouts.delete(checkout);
                    }

                    if (paid) break;
                }

                if (paid) break;

                customer.setState('waiting', '⏳');

                await customer.wait(750);
            }
        } finally {
            // Return unpaid products to their shelves.
            for (const entry of customer.basket) {
                entry.shelf.stock++;
                entry.shelf.draw();
            }

            customer.basket = [];

            try {
                await this.exitCustomer(customer);
            } finally {
                if (customer.active) {
                    this.removeCustomer(customer);
                }
            }
        }
    }

    processPayment(customer) {
        let total = 0;
        let xp = 0;

        for (const entry of customer.basket) {
            total += entry.product.sellPrice;
            xp += entry.product.xp;
        }

        this.economy.earn(total);
        this.economy.addXP(xp);

        this.totalSales += total;

        this.showFloatingText(
            customer.position.x,
            customer.position.y - 70,
            `+${total} 🪙`,
            '#62ed49'
        );

        this.showFloatingText(
            customer.position.x + 25,
            customer.position.y - 95,
            `+${xp} XP`,
            '#55caff'
        );

        customer.basket = [];
        customer.draw();

        this.updateUI();
    }

    async exitCustomer(customer) {
        customer.setState('leaving', '😊');

        const path = await this.pathfinding.findPath(
            {
                x: customer.gridX,
                y: customer.gridY
            },
            this.entrance
        );

        if (path) {
            await customer.moveAlong(path);
        }
    }

    removeCustomer(customer) {
        this.customers = this.customers.filter(
            item => item !== customer
        );

        customer.destroy();

        this.updateUI();
    }

    showFloatingText(x, y, text, color) {
        const label = this.scene.add.text(x, y, text, {
            fontFamily: 'Arial',
            fontSize: '20px',
            fontStyle: 'bold',
            color,
            stroke: '#254123',
            strokeThickness: 3
        });

        label.setOrigin(0.5);
        label.setDepth(200000);

        this.scene.tweens.add({
            targets: label,
            y: y - 65,
            alpha: 0,
            duration: 1500,
            onComplete: () => label.destroy()
        });
    }

    updateUI() {
        const customers = document.querySelector(
            '#customer-count'
        );

        const sales = document.querySelector(
            '#total-sales'
        );

        if (customers) {
            customers.textContent =
                `👥 ${this.customers.length}`;
        }

        if (sales) {
            sales.textContent =
                `📈 ${this.totalSales.toLocaleString()}`;
        }
    }
}