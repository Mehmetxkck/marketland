import { ProductData } from '../data/ProductData.js';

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

    placeOrder(type, quantity) {
        const product = ProductData[type];

        if (!product) {
            return {
                success: false,
                message: 'Invalid product.'
            };
        }

        if (!product.orderSizes.includes(quantity)) {
            return {
                success: false,
                message: 'Invalid order quantity.'
            };
        }

        if (this.orders.length >= this.maxOrders) {
            return {
                success: false,
                message: 'All delivery slots are occupied.'
            };
        }

        const cost = product.restockPrice * quantity;

        if (!this.economy.canAfford(cost)) {
            return {
                success: false,
                message: 'Not enough coins.'
            };
        }

        if (!this.inventory.reserve(quantity)) {
            return {
                success: false,
                message: 'Not enough warehouse space.'
            };
        }

        if (!this.economy.spend(cost)) {
            this.inventory.release(quantity);

            return {
                success: false,
                message: 'Payment failed.'
            };
        }

        const duration = Math.ceil(
            product.deliveryTime *
            Math.sqrt(quantity / 10)
        );

        const order = {
            id: this.nextId++,
            type,
            quantity,
            cost,
            duration,
            remaining: duration
        };

        this.orders.push(order);

        this.notify();

        return {
            success: true,
            message: 'Order placed successfully!'
        };
    }

    update() {
        if (this.orders.length === 0) {
            return;
        }

        for (const order of [...this.orders]) {
            order.remaining--;

            if (order.remaining <= 0) {
                this.completeOrder(order);
            }
        }

        this.notify();
    }

    completeOrder(order) {
        const received = this.inventory.receive(
            order.type,
            order.quantity
        );

        if (!received) {
            this.inventory.release(order.quantity);
            this.economy.earn(order.cost);
        } else {
            this.economy.addXP(
                Math.max(
                    1,
                    Math.floor(order.quantity / 10)
                )
            );

            this.showDeliveryNotification(order);
        }

        this.orders = this.orders.filter(
            item => item.id !== order.id
        );
    }

    showDeliveryNotification(order) {
        const product = ProductData[order.type];

        const notification = document.createElement('div');

        notification.className = 'delivery-notification';

        notification.textContent =
            `🚚 ${order.quantity} ${product.name} delivered!`;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 3500);
    }

    subscribe(callback) {
        this.listeners.add(callback);

        return () => this.listeners.delete(callback);
    }

    notify() {
        for (const callback of this.listeners) {
            callback();
        }
    }
}