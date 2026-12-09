import {
    ProductData,
    getSupplierOffer
} from '../data/ProductData.js';

export default class DeliverySystem {
    constructor(scene, economy, inventory) {
        this.scene = scene;
        this.economy = economy;
        this.inventory = inventory;

        this.orders = [];
        this.nextId = 1;

        this.maxOrders = 4;
        this.listeners = new Set();

        this.scene.time.addEvent({
            delay: 1000,
            loop: true,
            callback: () => this.update()
        });
    }

    placeOrder(type, supplierId) {
        const offer = getSupplierOffer(
            type,
            supplierId
        );

        if (!offer) {
            return {
                success: false,
                message: 'Invalid supplier.'
            };
        }

        if (this.orders.length >= this.maxOrders) {
            return {
                success: false,
                message: 'All delivery slots are occupied.'
            };
        }

        if (!this.economy.canAfford(offer.cost)) {
            return {
                success: false,
                message: 'Not enough coins.'
            };
        }

        if (!this.inventory.reserve(offer.quantity)) {
            return {
                success: false,
                message: 'Not enough stockroom space.'
            };
        }

        if (!this.economy.spend(offer.cost)) {
            this.inventory.release(offer.quantity);

            return {
                success: false,
                message: 'Payment failed.'
            };
        }

        const order = {
            id: this.nextId++,
            type,
            supplierId,
            supplierName: offer.name,
            quantity: offer.quantity,
            cost: offer.cost,
            duration: offer.duration,
            remaining: offer.duration,
            status: 'delivering'
        };

        this.orders.push(order);
        this.notify();

        return {
            success: true,
            message: 'Order placed successfully!'
        };
    }

    update() {
        let changed = false;

        for (const order of this.orders) {
            if (order.status !== 'delivering') {
                continue;
            }

            order.remaining = Math.max(
                0,
                order.remaining - 1
            );

            changed = true;

            if (order.remaining === 0) {
                order.status = 'ready';

                this.showNotification(
                    `🚚 ${ProductData[order.type].name} delivery is ready!`
                );
            }
        }

        if (changed) {
            this.notify();
        }
    }

    collectOrder(id) {
        const order = this.orders.find(
            item => item.id === id
        );

        if (!order || order.status !== 'ready') {
            return {
                success: false,
                message: 'Delivery is not ready.'
            };
        }

        const received = this.inventory.receive(
            order.type,
            order.quantity
        );

        if (!received) {
            return {
                success: false,
                message: 'Unable to collect delivery.'
            };
        }

        this.orders = this.orders.filter(
            item => item.id !== id
        );

        this.economy.addXP(
            Math.max(
                1,
                Math.floor(order.quantity / 10)
            )
        );

        this.showNotification(
            `📦 ${order.quantity} ${ProductData[order.type].name} collected!`
        );

        this.notify();

        return {
            success: true,
            message: 'Products added to stockroom.'
        };
    }

    showNotification(message) {
        const notification =
            document.createElement('div');

        notification.className =
            'delivery-notification';

        notification.textContent = message;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 3500);
    }

    subscribe(callback) {
        this.listeners.add(callback);

        return () => {
            this.listeners.delete(callback);
        };
    }

    notify() {
        for (const callback of this.listeners) {
            callback();
        }
    }
}