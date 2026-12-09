import {
    ProductData,
    getSupplierOffer
} from '../data/ProductData.js';

import {
    DeliveryConfig
} from '../config/DeliveryConfig.js';

export default class DeliverySystem {
    constructor(scene, economy, inventory) {
        this.scene = scene;
        this.economy = economy;
        this.inventory = inventory;

        this.orders = [];
        this.nextId = 1;

        this.maxOrders = DeliveryConfig.maxOrders;

        this.listeners = new Set();

        this.statistics = {
            totalOrders: 0,
            completedOrders: 0,
            damagedOrders: 0,
            rejectedOrders: 0,
            receivedProducts: 0,
            damagedProducts: 0,
            refundedCoins: 0
        };

        this.scene.time.addEvent({
            delay: 1000,
            loop: true,
            callback: () => this.update()
        });
    }

    getDamageChance(supplierId) {
        return DeliveryConfig.damage
            .supplierChances[supplierId] ??
            DeliveryConfig.damage.defaultChance;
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

            status: 'delivering',

            damagedQuantity: 0,
            usableQuantity: offer.quantity,

            refundAmount: 0
        };

        this.orders.push(order);

        this.statistics.totalOrders++;

        this.notify();

        return {
            success: true,
            message: 'Order placed successfully!'
        };
    }

    calculateDamage(order) {
        const config = DeliveryConfig.damage;

        if (!config.enabled) {
            return 0;
        }

        if (
            this.economy.level <
            config.minimumLevel
        ) {
            return 0;
        }

        const chance = this.getDamageChance(
            order.supplierId
        );

        if (Math.random() >= chance) {
            return 0;
        }

        const ratio =
            config.minDamageRatio +
            Math.random() *
            (
                config.maxDamageRatio -
                config.minDamageRatio
            );

        return Math.min(
            order.quantity,
            Math.max(
                1,
                Math.floor(order.quantity * ratio)
            )
        );
    }

    completeDelivery(order) {
        if (order.status !== 'delivering') {
            return;
        }

        const damagedQuantity =
            this.calculateDamage(order);

        order.damagedQuantity = damagedQuantity;

        order.usableQuantity =
            order.quantity - damagedQuantity;

        if (damagedQuantity > 0) {
            order.status = 'damaged';

            order.refundAmount = Math.min(
                order.cost,
                Math.floor(
                    order.cost *
                    damagedQuantity /
                    order.quantity *
                    DeliveryConfig.damage.refundRatio
                )
            );

            this.statistics.damagedOrders++;

            this.statistics.damagedProducts +=
                damagedQuantity;

            this.showNotification(
                `⚠️ Damaged delivery! ${damagedQuantity} products damaged.`
            );

        } else {
            order.status = 'ready';

            this.showNotification(
                `🚚 ${ProductData[order.type].name} delivery is ready!`
            );
        }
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
                this.completeDelivery(order);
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

        this.statistics.completedOrders++;

        this.statistics.receivedProducts +=
            order.quantity;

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

    collectDamagedOrder(id) {
        const order = this.orders.find(
            item => item.id === id
        );

        if (!order || order.status !== 'damaged') {
            return {
                success: false,
                message: 'Damaged delivery not found.'
            };
        }

        const usable = order.usableQuantity;
        const damaged = order.damagedQuantity;

        if (usable > 0) {
            const received =
                this.inventory.receive(
                    order.type,
                    usable
                );

            if (!received) {
                return {
                    success: false,
                    message: 'Unable to collect usable products.'
                };
            }
        }

        this.inventory.release(damaged);

        this.orders = this.orders.filter(
            item => item.id !== id
        );

        if (order.refundAmount > 0) {
            this.economy.earn(
                order.refundAmount
            );

            this.statistics.refundedCoins +=
                order.refundAmount;
        }

        if (usable > 0) {
            this.economy.addXP(
                Math.max(
                    1,
                    Math.floor(usable / 10)
                )
            );
        }

        this.statistics.completedOrders++;

        this.statistics.receivedProducts += usable;

        this.showNotification(
            `📦 ${usable} products collected. Refund: ${order.refundAmount} coins.`
        );

        this.notify();

        return {
            success: true,

            message:
                `${usable} usable products collected. ` +
                `${damaged} damaged products discarded. ` +
                `${order.refundAmount} coins refunded.`
        };
    }

    rejectOrder(id) {
        const order = this.orders.find(
            item => item.id === id
        );

        if (!order || order.status !== 'damaged') {
            return {
                success: false,
                message: 'Damaged delivery not found.'
            };
        }

        this.orders = this.orders.filter(
            item => item.id !== id
        );

        this.inventory.release(order.quantity);

        this.economy.earn(order.cost);

        this.statistics.rejectedOrders++;

        this.statistics.refundedCoins +=
            order.cost;

        this.showNotification(
            `↩️ Delivery rejected. ${order.cost} coins refunded.`
        );

        this.notify();

        return {
            success: true,
            message: 'Delivery rejected. Full refund received.'
        };
    }

    getStatistics() {
        return {
            ...this.statistics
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