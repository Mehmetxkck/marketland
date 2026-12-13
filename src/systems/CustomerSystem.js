// ML10.5

// ML10.2

// ML10.0
import {isOn} from './Gadgets10.js';
import { getProductStorageKey } from '../data/ProductIdentity.js';
import { getEntrance } from '../utils/Isometric.js';
import Customer from '../entities/Customer.js';

import PathfindingSystem from './PathfindingSystem.js';

import { ProductData } from '../data/ProductData.js';

import {
    getRandomCustomer
} from '../data/CustomerData.js';

import { GameConfig } from '../config/GameConfig.js';

import CustomerUI from '../ui/CustomerUI.js';

export default class CustomerSystem {
    constructor(scene, placement, economy) {
        this.scene = scene;
        this.placement = placement;
        this.economy = economy;

        this.pathfinding =
            new PathfindingSystem(placement);

        this.customers = [];

        this.nextId = 1;
        this.maxCustomers = 8;

        this.totalCustomers = 0;
        this.totalSales = 0;
        this.totalServed = 0;
        this.decorationSpent = 0;
        this.rookieAwardClaimed = 0;
        this.giftsSent = 0;
        this.totalProductsSold = 0;

        this.busyCheckouts = new Set();

        this.entrance = getEntrance();

        this.customerUI = new CustomerUI(scene);

        this.scene.time.addEvent({
            delay: 3500,
            loop: true,
            callback: () => {
                this.spawnCustomer();
            }
        });

        this.updateUI();
    }

    getLuxuryPoints() {
        return this.scene.luxurySystem
            ?.getPoints() ?? 0;
    }

    getProductShelves() {
        return this.placement.items.filter(
            item =>
                ProductData[item.type] &&
                item.stock > 0
        );
    }

    getCheckouts() {
        return this.placement.items.filter(
            item => item.type === 'checkout'
        );
    }

    getAffordableShelves(customer) {
        return this.getProductShelves().filter(
            shelf => customer.canPurchase(
                (shelf.getAssignedProduct?.() ?? ProductData[shelf.type])
            )
        );
    }

    spawnCustomer() {
        if (
            this.scene.checkoutSystem?.marketOpen === false
        ) {
            return;
        }

        if (
            this.scene.buildSystem?.active ||
            this.scene.buildSystem?.pending
        ) {
            return;
        }

        if (
            this.customers.length >=
            this.maxCustomers
        ) {
            return;
        }

        if (this.getCheckouts().length === 0) {
            return;
        }

        if (
            this.placement.isOccupied(
                this.entrance.x,
                this.entrance.y
            )
        ) {
            return;
        }

        const customerType = getRandomCustomer(
            this.getLuxuryPoints(),isOn(this.scene,'hotspot10')
        );

        const customer = new Customer(
            this.scene,
            this.nextId++,
            this.entrance.x,
            this.entrance.y,
            customerType
        );

        this.customers.push(customer);

        this.totalCustomers++;

        this.updateUI();

        this.runCustomer(customer).catch(error => {
            console.error(
                'Customer error:',
                error
            );

            if (customer.active) {
                this.removeCustomer(customer);
            }
        });
    }

    async findReachableShelf(customer) {
        const shelves =
            this.getAffordableShelves(customer);

        const candidates = [];
        for (const shelf of shelves) {
            const path = await this.pathfinding.findPathToItem(
                { x: customer.gridX, y: customer.gridY }, shelf
            );
            if (!customer.active) return null;
            if (!path) continue;
            const visits = customer.basket.filter(item => item.shelf === shelf).length;
            candidates.push({ shelf, path, score: path.length + visits * 8 + Math.random() * 3 });
        }
        candidates.sort((a, b) => a.score - b.score);
        return candidates[0] ?? null;
    }

    async runCustomer(customer) {
        let paid = false;

        try {
            this.scene.satisfactionSystem?.assessMarket(customer);
            const fun=this.scene.attractionSystem;
            if(fun&&customer.active){
                try{
                    await fun.visitAttraction(customer);
                    if(customer.active)await fun.visitCoinOp(customer);
                }catch(e){console.error('Eğlence ziyareti',e);}
            }
            if(!customer.active)return;
            customer.setState('shopping', '🛒');

            let failedAttempts = 0;

            while (
                customer.active &&
                customer.basket.length <
                customer.maxPurchases &&
                failedAttempts < 3
            ) {
                const target =
                    await this.findReachableShelf(
                        customer
                    );

                if (!target) {
                    if(this.getAffordableShelves(customer).length){
                        customer.reason105='Reyona ulaşamıyorum.';
                        this.scene.satisfactionSystem?.complain(customer,'shelfPath');
                    }else if(!customer.basket.length){
                        const empty=!this.getProductShelves().length;
                        customer.reason105=empty?'Reyonlar boş.':'Bütçeme uygun ürün bulamadım.';
                        this.scene.satisfactionSystem?.complain(customer,empty?'empty':'budget');
                    }
                    break;
                }

                const moved =
                    await customer.moveAlong(
                        target.path
                    );

                if (!moved) {
                    failedAttempts++;
                    continue;
                }

                customer.setState(
                    'choosing',
                    '🤔'
                );

                await customer.wait(1000);

                const shelf = target.shelf;

                const product =
                    (shelf.getAssignedProduct?.() ?? ProductData[shelf.type]);

                if (!customer.active) return;

                if (
                    !this.placement.items.includes(shelf) ||
                    shelf.stock <= 0 ||
                    !product ||
                    !customer.canPurchase(product)
                ) {
                    if(shelf.stock<=0)this.scene.satisfactionSystem?.complain(customer,'empty');
                    failedAttempts++;
                    continue;
                }

                if (
                    customer.addProduct(
                        shelf.type,
                        product,
                        shelf
                    )
                ) {
                    shelf.stock--;customer.reason105='';
                    this.showFloatingText(customer.position.x-16,customer.position.y-64,'-1','#cf1010');
                    shelf.draw();

                    failedAttempts = 0;
                    customer.setState('shopping', product.icon || '🛒');
                    await customer.wait(650);
                } else {
                    failedAttempts++;
                }

                customer.setState('shopping', '🛒');
                await customer.wait(300);
            }

            if (customer.basket.length === 0) {
                customer.happiness = Math.min(customer.happiness, 50);

                customer.setState(
                    'unhappy',
                    '😠'
                );

                await customer.wait(1000);

                return;
            }

            paid = await this.goToCheckout(
                customer
            );

            if (!paid) {
                customer.happiness = Math.min(customer.happiness, 40);

                customer.setState(
                    'unhappy',
                    '😠'
                );

                await customer.wait(750);
            }

        } finally {
            if (!paid) {
                this.returnBasket(customer);
            }

            try {
                await this.exitCustomer(customer);
            } finally {
                if (customer.active) {
                    this.removeCustomer(customer);
                }
            }
        }
    }

    async goToCheckout(customer) {
        customer.setState(
            'checkout',
            '💳'
        );

        for (
            let attempt = 0;
            attempt < 20;
            attempt++
        ) {
            const checkouts = this.getCheckouts();

            for (const checkout of checkouts) {
                if (
                    this.busyCheckouts.has(checkout)
                ) {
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

                if (!path) continue;

                if (
                    this.busyCheckouts.has(checkout)
                ) {
                    continue;
                }

                this.busyCheckouts.add(checkout);

                try {
                    const moved =
                        await customer.moveAlong(path);

                    if (!moved) continue;

                    customer.setState(
                        'paying',
                        '💵'
                    );

                    await customer.wait(1500);

                    this.processPayment(customer);

                    return true;

                } finally {
                    this.busyCheckouts.delete(
                        checkout
                    );
                }
            }

            customer.setState(
                'waiting',
                '⏳'
            );

            await customer.wait(750);
        }

        return false;
    }

    processPayment(customer) {
        const total = customer.getBasketTotal();

        const xp = customer.basket.reduce(
            (sum, item) =>
                sum + item.product.xp,
            0
        );

        const quantity = customer.basket.length;

        this.economy.earn(total);
        this.economy.addXP(xp);

        this.totalSales += total;

        if (quantity > 0) {
            this.totalServed++;
        }
        this.totalProductsSold += quantity;

        this.showFloatingText(
            customer.position.x,
            customer.position.y - 60,
            `+${total} 🪙`,
            '#65cf43'
        );

        this.showFloatingText(
            customer.position.x,
            customer.position.y - 85,
            `+${xp} XP`,
            '#62b9ff'
        );

        customer.basket = [];

        customer.draw();

        this.updateUI();
    }

    returnBasket(customer) {
        const inventory = this.scene.inventory;

        for (const item of customer.basket) {
            const shelf = item.shelf;

            const key =
                getProductStorageKey(item.productId)
                ?? item.type;

            if (
                this.placement.items.includes(shelf) &&
                inventory.getFurnitureStorageKey(shelf) === key &&
                shelf.stock < shelf.data.capacity
            ) {
                shelf.stock++;
                shelf.draw();
            } else {
                inventory.addStock(key, 1);
            }
        }

        customer.basket = [];

        customer.draw();
    }

    async exitCustomer(customer) {
        if (customer.happiness >= 70) {
            customer.setState(
                'leaving',
                '😊'
            );
        } else {
            customer.setState(
                'leaving',
                '😠'
            );
        }

        const path =
            await this.pathfinding.findPath(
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
        this.customers =
            this.customers.filter(
                item => item !== customer
            );

        this.scene.satisfactionSystem?.recordCustomer(customer);
        customer.destroy();

        this.updateUI();
    }

    showFloatingText(x, y, text, color) {
        const label = this.scene.add.text(
            x,
            y,
            text,
            {
                fontFamily: 'Arial',
                fontSize: '20px',
                fontStyle: 'bold',
                color,
                stroke: text==='-1'?'#ffffff':'#333333',
                strokeThickness: text==='-1'?3:4
            }
        );

        label.setOrigin(0.5);
        label.setDepth(200000);

        this.scene.tweens.add({
            targets: label,

            y: y - 65,
            alpha: 0,

            duration: 1500,

            onComplete: () => {
                label.destroy();
            }
        });
    }

    updateUI() {
        // Customer capacity HUD
        const customerHUD =
            document.getElementById('customer-count');

        if (customerHUD) {
            const active = this.customers.length;
            const capacity = Math.max(1, this.maxCustomers);

            const percent = Math.min(
                100,
                Math.max(0, active / capacity * 100)
            );

            customerHUD.style.setProperty(
                '--customer-fill',
                `${percent}%`
            );

            customerHUD.title =
                `Customers: ${active} / ${capacity}`;
        }

        const count = document.querySelector(
            '#customer-count'
        );

        const sales = document.querySelector(
            '#total-sales'
        );

        if (count && count.textContent !== String(this.customers.length)) {
            count.textContent =
                `${this.customers.length}`;
        }

        if (sales) {
            sales.textContent =
                `📈 ${this.totalSales.toLocaleString()}`;
        }

        this.customerUI?.refresh();
    }
}





