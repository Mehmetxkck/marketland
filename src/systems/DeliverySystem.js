import { recordOrder } from './OrderMastery.js';
import {
    initializeDeliveryClock,
    restoreDeliveryClock,
    getRemainingSeconds,
    finishDeliveryClock
} from './DeliveryClock.js';

import {
    getProduct,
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

        this.maxOrders =
            DeliveryConfig.maxOrders;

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

        this.timer = this.scene.time.addEvent({
            delay: DeliveryConfig.updateInterval,

            loop: true,

            callback: () => this.update()
        });
    }

    success(message, extra = {}) {
        return {
            success: true,
            message,
            ...extra
        };
    }

    failure(message) {
        return {
            success: false,
            message
        };
    }

    findOrder(id) {
        return this.orders.find(
            item => item.id === Number(id)
        ) ?? null;
    }

    getDamageChance(supplierId) {
        return DeliveryConfig.damage
            .supplierChances[supplierId] ??
            DeliveryConfig.damage.defaultChance;
    }

    getAvailableSlots() {
        return Math.max(
            0,
            this.maxOrders - this.orders.length
        );
    }

    getActiveOrders() {
        return this.orders.filter(
            order =>
                order.status === 'delivering'
        );
    }

    getReadyOrders() {
        return this.orders.filter(
            order =>
                order.status === 'ready' ||
                order.status === 'damaged'
        );
    }

    canPlaceOrder(type, supplierId) {
        const offer = getSupplierOffer(
            type,
            supplierId
        );

        if (!offer) {
            return this.failure(
                'Invalid supplier.'
            );
        }

        if (this.getAvailableSlots() === 0) {
            return this.failure(
                'All delivery slots are occupied.'
            );
        }

        if (
            !this.economy.canAfford(offer.cost)
        ) {
            return this.failure(
                'Not enough coins.'
            );
        }

        if (
            offer.quantity >
            this.inventory.getAvailableSpace(type)
        ) {
            return this.failure(
                'Not enough stockroom space.'
            );
        }

        return this.success(
            'Order available.',
            { offer }
        );
    }

    placeOrder(type, supplierId) {
        const validation = this.canPlaceOrder(
            type,
            supplierId
        );

        if (!validation.success) {
            return validation;
        }

        const offer = validation.offer;

        if (
            !this.inventory.reserve(offer.quantity, type)
        ) {
            return this.failure(
                'Not enough stockroom space.'
            );
        }

        if (
            !this.economy.spend(
                offer.cost
            )
        ) {
            this.inventory.release(offer.quantity, type);

            return this.failure(
                'Payment failed.'
            );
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

            refundAmount: 0,

            rewardXP: Number.isSafeInteger(offer.xp)
                ? offer.xp
                : null
        };

        initializeDeliveryClock(order);

        this.orders.push(order);

        this.statistics.totalOrders++;
        recordOrder(type, order.quantity);

        this.notify();

        return this.success(
            'Order placed successfully!',
            { order }
        );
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

        const chance =
            this.getDamageChance(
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
                Math.floor(
                    order.quantity * ratio
                )
            )
        );
    }

    completeDelivery(order) {
        if (
            !order ||
            !this.orders.includes(order) ||
            order.status !== 'delivering'
        ) {
            return false;
        }

        finishDeliveryClock(order);

        const damagedQuantity =
            this.calculateDamage(order);

        order.damagedQuantity =
            damagedQuantity;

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
                `⚠️ Damaged delivery! ` +
                `${damagedQuantity} products damaged.`
            );

        } else {
            order.status = 'ready';

            order.refundAmount = 0;

            const productName =
                getProduct(order.type)?.name ??
                order.type;

            this.showNotification(
                `🚚 ${productName} delivery is ready!`
            );
        }

        this.notify();

        return true;
    }

    update() {
        let changed = false;

        for (const order of this.orders) {
            if (
                order.status !== 'delivering'
            ) {
                continue;
            }

            if (!Number.isFinite(order.readyAt)) {
                restoreDeliveryClock(
                    order,
                    Date.now()
                );
            }

            const remaining =
                getRemainingSeconds(order);

            if (remaining === order.remaining &&
                remaining > 0) {
                continue;
            }

            order.remaining = remaining;

            changed = true;

            if (order.remaining === 0) {
                this.completeDelivery(order);
            }
        }

        if (changed) {
            this.notify();
        }
    }

    awardDeliveryXP(quantity, order = null) {
        if (quantity <= 0) return;

        if (
            Number.isSafeInteger(order?.rewardXP) &&
            order.rewardXP >= 0 &&
            order.quantity > 0
        ) {
            const xp = Math.floor(
                order.rewardXP *
                Math.min(1, quantity / order.quantity)
            );

            this.economy.addXP(xp);
            return;
        }

        const rewards =
            DeliveryConfig.rewards;

        this.economy.addXP(
            Math.max(
                rewards.minimumXP,

                Math.floor(
                    quantity /
                    rewards.productsPerXP
                )
            )
        );
    }

    removeOrder(order) {
        const index =
            this.orders.indexOf(order);

        if (index !== -1) {
            this.orders.splice(index, 1);
        }
    }

    collectOrder(id) {
        const order = this.findOrder(id);

        if (
            !order ||
            order.status !== 'ready'
        ) {
            return this.failure(
                'Delivery is not ready.'
            );
        }

        const received =
            this.inventory.receive(
                order.type,
                order.quantity
            );

        if (!received) {
            return this.failure(
                'Unable to collect delivery.'
            );
        }

        this.removeOrder(order);

        this.statistics.completedOrders++;

        this.statistics.receivedProducts +=
            order.quantity;

        this.awardDeliveryXP(
            order.quantity,
            order
        );

        const productName =
            getProduct(order.type)?.name ??
            order.type;

        this.showNotification(
            `📦 ${order.quantity} ` +
            `${productName} collected!`
        );

        this.notify();

        return this.success(
            'Products added to stockroom.'
        );
    }

    collectDamagedOrder(id) {
        const order = this.findOrder(id);

        if (
            !order ||
            order.status !== 'damaged'
        ) {
            return this.failure(
                'Damaged delivery not found.'
            );
        }

        const usable =
            order.usableQuantity;

        const damaged =
            order.damagedQuantity;

        if (
            !Number.isSafeInteger(usable) ||
            !Number.isSafeInteger(damaged) ||
            usable < 0 ||
            damaged < 0 ||
            usable + damaged !== order.quantity ||
            order.quantity > this.inventory.getReservedStock(order.type)
        ) {
            return this.failure(
                'Invalid delivery data.'
            );
        }

        if (usable > 0) {
            const received =
                this.inventory.receive(
                    order.type,
                    usable
                );

            if (!received) {
                return this.failure(
                    'Unable to collect usable products.'
                );
            }
        }

        if (damaged > 0) {
            this.inventory.release(damaged, order.type);
        }

        this.removeOrder(order);

        if (order.refundAmount > 0) {
            this.economy.earn(
                order.refundAmount
            );

            this.statistics.refundedCoins +=
                order.refundAmount;
        }

        this.awardDeliveryXP(usable, order);

        this.statistics.completedOrders++;

        this.statistics.receivedProducts +=
            usable;

        this.showNotification(
            `📦 ${usable} products collected. ` +
            `Refund: ${order.refundAmount} coins.`
        );

        this.notify();

        return this.success(
            `${usable} usable products collected. ` +
            `${damaged} damaged products discarded. ` +
            `${order.refundAmount} coins refunded.`
        );
    }

    rejectOrder(id) {
        const order = this.findOrder(id);

        if (
            !order ||
            order.status !== 'damaged'
        ) {
            return this.failure(
                'Damaged delivery not found.'
            );
        }

        if (
            order.quantity > this.inventory.getReservedStock(order.type)
        ) {
            return this.failure(
                'Invalid stockroom reservation.'
            );
        }

        this.removeOrder(order);

        this.inventory.release(order.quantity, order.type);

        this.economy.earn(order.cost);

        this.statistics.rejectedOrders++;

        this.statistics.refundedCoins +=
            order.cost;

        this.showNotification(
            `↩️ Delivery rejected. ` +
            `${order.cost} coins refunded.`
        );

        this.notify();

        return this.success(
            'Delivery rejected. Full refund received.'
        );
    }

    getProgress(order) {
        if (
            !order ||
            order.duration <= 0
        ) {
            return 0;
        }

        return Math.min(
            100,

            Math.max(
                0,

                (
                    1 -
                    order.remaining /
                    order.duration
                ) * 100
            )
        );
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

        notification.textContent =
            message;

        document.body.appendChild(
            notification
        );

        setTimeout(() => {
            notification.remove();
        }, 3500);
    }

    subscribe(callback) {
        if (
            typeof callback !== 'function'
        ) {
            return () => { };
        }

        this.listeners.add(callback);

        return () => {
            this.listeners.delete(callback);
        };
    }

    notify() {
        for (const callback of this.listeners) {
            try {
                callback();
            } catch (error) {
                console.error(
                    'Delivery listener failed:',
                    error
                );
            }
        }
    }

    destroy() {
        this.timer?.remove();

        this.listeners.clear();
    }
}