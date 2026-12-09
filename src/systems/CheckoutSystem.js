import Cashier from '../entities/Cashier.js';
import OutfitUI from '../ui/OutfitUI.js';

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

        this.ui = new OutfitUI(this);

        this.setupCustomerIntegration();

        this.scene.time.addEvent({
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
                    new Cashier(
                        this.scene,
                        checkout
                    )
                );

                this.queues.set(checkout, []);
            }
        }

        for (
            const [checkout, cashier]
            of this.cashiers
        ) {
            if (!checkouts.includes(checkout)) {
                cashier.destroy();

                this.cashiers.delete(checkout);
                this.queues.delete(checkout);
            }
        }
    }

    getCashiers() {
        return [...this.cashiers.values()];
    }

    getQueue(checkout) {
        return this.queues.get(checkout) ?? [];
    }

    getCapacity() {
        return this.getCheckouts().length *
            this.maxQueueLength;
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
                ? 'Market is now OPEN!'
                : 'Market is now CLOSED!'
        );

        this.ui.refresh();
    }

    setupCustomerIntegration() {
        const originalSpawn =
            this.customers.spawnCustomer.bind(
                this.customers
            );

        this.customers.spawnCustomer = () => {
            if (!this.marketOpen) return;

            const capacity = this.getCapacity();

            if (capacity === 0) return;

            if (
                this.customers.customers.length >=
                capacity
            ) {
                return;
            }

            originalSpawn();
        };

        this.customers.goToCheckout = customer =>
            this.processCustomer(customer);
    }

    async findCheckout(customer) {
        let best = null;

        for (const checkout of this.getCheckouts()) {
            const queue = this.getQueue(checkout);

            if (
                queue.length >=
                this.maxQueueLength
            ) {
                continue;
            }

            const path =
                await this.customers.pathfinding
                    .findPathToItem(
                        {
                            x: customer.gridX,
                            y: customer.gridY
                        },
                        checkout
                    );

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

    async processCustomer(customer) {
        customer.setState(
            'checkout',
            '💳'
        );

        this.syncCashiers();

        const started = this.scene.time.now;
        const deadline =
            this.scene.time.now +
            this.maxWaitingTime;

        let target = null;
        let queue = null;

        // Find an available checkout.
        while (
            customer.active &&
            this.scene.time.now < deadline
        ) {
            target = await this.findCheckout(
                customer
            );

            if (target) {
                queue = this.queues.get(
                    target.checkout
                );

                if (
                    queue &&
                    queue.length <
                    this.maxQueueLength
                ) {
                    queue.push(customer);
                    break;
                }
            }

            target = null;
            queue = null;

            customer.setState(
                'waiting',
                '⏳'
            );

            await customer.wait(500);
        }

        if (!target || !queue) {
            let reachable = false;
            for (const checkout of this.getCheckouts()) {
                if (await this.customers.pathfinding.findPathToItem({ x: customer.gridX, y: customer.gridY }, checkout)) { reachable = true; break; }
            }
            this.scene.satisfactionSystem?.complain(customer, reachable ? 'queue' : 'checkoutPath');
            return false;
        }

        const checkout = target.checkout;

        let cashier = null;

        try {
            customer.setState(
                'waiting',
                '⏳'
            );

            // Wait until this customer's turn.
            while (
                queue[0] !== customer &&
                customer.active
            ) {
                if (
                    this.scene.time.now >= deadline ||
                    !this.cashiers.has(checkout)
                ) {
                    this.scene.satisfactionSystem?.complain(customer, 'queue');
                    return false;
                }

                await customer.wait(250);
            }

            if (!customer.active) {
                return false;
            }

            cashier = this.cashiers.get(checkout);

            if (!cashier) return false;

            const path =
                await this.customers.pathfinding
                    .findPathToItem(
                        {
                            x: customer.gridX,
                            y: customer.gridY
                        },
                        checkout
                    );

            if (!path) { this.scene.satisfactionSystem?.complain(customer, 'checkoutPath'); return false; }

            const moved =
                await customer.moveAlong(path);

            if (!moved || !customer.active) {
                return false;
            }

            if (this.scene.time.now - started >= 8000) this.scene.satisfactionSystem?.complain(customer, 'queue');
            customer.setState(
                'paying',
                '💵'
            );

            cashier.setBusy(true);

            await customer.wait(
                this.paymentTime
            );

            if (!customer.active) {
                return false;
            }

            const total =
                customer.getBasketTotal();

            this.customers.processPayment(
                customer
            );

            cashier.registerSale(total);

            return true;

        } finally {
            cashier?.setBusy(false);

            const index = queue.indexOf(customer);

            if (index !== -1) {
                queue.splice(index, 1);
            }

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
}