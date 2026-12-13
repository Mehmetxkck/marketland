// ML10.6

// ML10.5

import Cashier from '../entities/Cashier.js';
import OutfitUI from '../ui/OutfitUI.js';
import PhysicalQueueSystem from './PhysicalQueueSystem.js';

export default class CheckoutSystem {
    constructor(scene) {
        this.scene = scene;
        this.customers = scene.customerSystem;

        this.cashiers = new Map();
        this.queues = new Map();

        this.marketOpen = true;

        this.paymentTime = 1500;
        this.maxQueueLength = 3;
        this.maxWaitingTime = 20000;

        this.scene.checkoutSystem = this;

        this.physicalQueue =
            new PhysicalQueueSystem(scene);

        this.ui = new OutfitUI(this);

        this.setupCustomerIntegration();

        this.timer = scene.time.addEvent({
            delay: 100,
            loop: true,
            callback: () => this.update()
        });
    }

    getCheckouts() {
        return this.scene.placement.items.filter(
            item => item.type === 'checkout'
        );
    }

    syncCashiers() {
        const checkouts = this.getCheckouts();

        for (const checkout of checkouts) {
            if (!this.cashiers.has(checkout)) {
                this.cashiers.set(
                    checkout,
                    new Cashier(this.scene, checkout)
                );

                this.queues.set(checkout, []);
            }
        }

        for (const [checkout, cashier] of this.cashiers) {
            if (!checkouts.includes(checkout)) {
                cashier.destroy();

                this.cashiers.delete(checkout);
                this.queues.delete(checkout);

                this.physicalQueue.release(checkout);
            }
        }

        for (const [checkout, queue] of this.queues) {
            for (let i = queue.length - 1; i >= 0; i--) {
                if (!queue[i].active) {
                    queue.splice(i, 1);
                }
            }

            this.physicalQueue.release(checkout);
        }
    }

    getCashiers() {
        return [...this.cashiers.values()];
    }

    getQueue(checkout) {
        return this.queues.get(checkout) ?? [];
    }

    getCapacity() {
        return (
            this.getCheckouts().length *
            this.maxQueueLength
        );
    }

    getWaitingCount() {
        let total = 0;

        for (const queue of this.queues.values()) {
            total += queue.length;
        }

        return total;
    }

    toggleMarket() {
        this.marketOpen = !this.marketOpen;

        this.scene.showMessage(
            this.marketOpen
                ? 'Market açıldı!'
                : 'Market kapandı!'
        );

        this.ui.refresh();
    }

    setupCustomerIntegration() {
        const originalSpawn =
            this.customers.spawnCustomer.bind(
                this.customers
            );

        this.customers.spawnCustomer = (...args) => {
            if (!this.marketOpen) return;

            const capacity = this.getCapacity();

            if (capacity === 0) return;

            if (
                this.customers.customers.length >= capacity
            ) {
                return;
            }

            return originalSpawn(...args);
        };

        this.customers.goToCheckout = customer =>
            this.processCustomer(customer);
    }

    async findCheckout(customer) {
        if (!customer.active) return null;

        let best = null;

        for (const checkout of this.getCheckouts()) {
            const queue = this.getQueue(checkout);

            if (queue.length >= this.maxQueueLength) {
                continue;
            }

            const path =
                await this.physicalQueue.getPath(
                    checkout,
                    customer,
                    queue.length
                );

            if (!customer.active) return null;
            if (!path) continue;

            const score =
                queue.length * 10 + path.length;

            if (!best || score < best.score) {
                best = {
                    checkout,
                    path,
                    score
                };
            }
        }

        return best;
    }

    complain(customer, type) {
        if (!customer.active) return;

        this.scene.satisfactionSystem
            ?.complain?.(customer, type);
    }

    async hasReachableCheckout(customer) {
        for (const checkout of this.getCheckouts()) {
            const layouts = this.physicalQueue.createLayouts(checkout);

            for (const layout of layouts) {
                const path = await this.customers.pathfinding.findPath(
                    {
                        x: customer.gridX,
                        y: customer.gridY
                    },
                    layout[0]
                );

                if (path) return true;
            }
        }

        return false;
    }

    async processCustomer(customer) {
        if (!customer.active) return false;

        customer.setState('checkout', '💳');

        this.syncCashiers();

        const started = this.scene.time.now;
        const deadline = started + this.maxWaitingTime;

        let target = null;
        let queue = null;

        while (
            customer.active &&
            this.scene.time.now < deadline
        ) {
            target = await this.findCheckout(customer);

            if (!customer.active) return false;

            if (target) {
                queue = this.queues.get(target.checkout);

                if (
                    queue &&
                    queue.length < this.maxQueueLength
                ) {
                    queue.push(customer);
                    break;
                }
            }

            target = null;
            queue = null;

            customer.setState('waiting', '⏳');

            await customer.wait(500);
        }

        if (!target || !queue) {
            const reachable =
                await this.hasReachableCheckout(customer);

            this.complain(
                customer,
                reachable ? 'queue' : 'checkoutPath'
            );

            return false;
        }

        const checkout = target.checkout;

        let cashier = null;
        let ownsCashier = false;

        try {
            customer.setState('waiting', '⏳');

            while (customer.active) {
                if (
                    this.scene.time.now >= deadline ||
                    !this.cashiers.has(checkout)
                ) {
                    this.complain(customer, 'queue');

                    return false;
                }

                cashier = this.cashiers.get(checkout);

                const index = queue.indexOf(customer);

                if (index === -1) return false;

                if (
                    index === 0 &&
                    cashier.active &&
                    !cashier.busy
                ) {
                    cashier.setBusy(true);
                    ownsCashier = true;

                    break;
                }

                if (index > 0) {
                    await this.physicalQueue.moveCustomer(
                        checkout,
                        customer,
                        index
                    );
                }

                await customer.wait(250);
            }

            if (
                !customer.active ||
                !cashier ||
                !ownsCashier
            ) {
                return false;
            }

            let path =
                await this.physicalQueue.getPath(
                    checkout,
                    customer,
                    0
                );

            if (!path) {
                this.complain(customer, 'checkoutPath');

                return false;
            }

            const moved = await customer.moveAlong(path);

            if (
                !moved ||
                !customer.active ||
                !cashier.active
            ) {
                return false;
            }

            if (this.scene.time.now - started >= 8000) {
                this.complain(customer, 'queue');
            }

            this.physicalQueue.face106?.(checkout,customer);
            customer.setState('paying', '💵');

            customer.trading105=cashier.trading105=true;
            const gesture=this.scene.time.addEvent({delay:80,loop:true,callback:()=>{
                if(cashier.active)cashier.draw();
                if(customer.active)customer.draw();
            }});
            try{await customer.wait(this.paymentTime);}
            finally{
                gesture.remove(false);
                customer.trading105=cashier.trading105=false;
                if(cashier.active)cashier.draw();
                if(customer.active)customer.draw();
            }

            if (
                !customer.active ||
                !cashier.active ||
                !this.cashiers.has(checkout)
            ) {
                return false;
            }

            const total = customer.getBasketTotal();

            this.customers.processPayment(customer);

            cashier.registerSale(total);

            return true;

        } finally {
            if (ownsCashier) {
                cashier?.setBusy(false);
            }

            const index = queue.indexOf(customer);

            if (index !== -1) {
                queue.splice(index, 1);
            }

            this.physicalQueue.release(checkout);

            this.ui.refresh();
        }
    }

    update() {
        this.syncCashiers();

        for (const cashier of this.cashiers.values()) {
            cashier.draw();
        }

        this.ui.refresh();
    }

    destroy() {
        this.timer?.remove();

        this.physicalQueue.destroy();

        for (const cashier of this.cashiers.values()) {
            cashier.destroy();
        }

        this.cashiers.clear();
        this.queues.clear();
    }
}
