// ML10.7

import { receiveForShelves } from './StockTransfers.js';
import { WarehouseConfig } from '../config/WarehouseConfig.js';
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
                'Geçersiz tedarikçi.'
            );
        }

        if(offer.unlock107>this.economy.level)return this.failure(offer.unlock107+'. seviyede açılır.');
        if (this.getAvailableSlots() === 0) {
            return this.failure(
                'Tüm kargo araçları kullanımda.'
            );
        }

        if (
            !this.economy.canAfford(offer.cost)
        ) {
            return this.failure(
                'Yeterli jeton yok.'
            );
        }

        if (
            offer.quantity >
            this.inventory.getAvailableSpace(type)
        ) {
            return this.failure(
                'Depoda yeterli yer yok.'
            );
        }

        return this.success(
            'Sipariş verilebilir.',
            { offer }
        );
    }

    placeOrder(type, supplierId, stand = null) {
        const validation = this.canPlaceOrder(
            type,
            supplierId
        );

        if (!validation.success) {
            return validation;
        }

        const offer = validation.offer;
        if (stand && (!this.scene.placement.items.includes(stand) ||
            this.inventory.getFurnitureStorageKey(stand) !== type)) {
            return this.failure('Seçili stand artık bu ürüne uygun değil.');
        }
        if (stand && !stand.deliveryStandId) {
            stand.deliveryStandId = Array.from(
                crypto.getRandomValues(new Uint8Array(16)),
                x => x.toString(16).padStart(2, '0')
            ).join('');
        }
        const targetStandId = stand?.deliveryStandId ?? null;

        if (
            !this.inventory.reserve(offer.quantity, type)
        ) {
            return this.failure(
                'Depoda yeterli yer yok.'
            );
        }

        if (
            !this.economy.spend(
                offer.cost
            )
        ) {
            this.inventory.release(offer.quantity, type);

            return this.failure(
                'Ödeme başarısız.'
            );
        }

        const order = {
            id: this.nextId++,
            targetStandId,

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
        this.scene.saveSystem?.save(false);

        this.notify();

        return this.success(
            'Sipariş verildi!',
            { order }
        );
    }

    calculateDamage(order) {
        return 0;
    }

    completeDelivery(order) {
        if (
            !order ||
            !this.orders.includes(order) ||
            order.status !== 'delivering'
        ) {
            return false;
        }

        const now = Date.now();

        order.readyAt = Number.isFinite(order.readyAt)
            ? Math.min(order.readyAt, now)
            : now;

        order.remaining = 0;
        order.status = 'ready';

        order.damagedQuantity = 0;
        order.usableQuantity = order.quantity;
        order.refundAmount = 0;

        order.spoilAt =
            order.readyAt +
            WarehouseConfig.spoilage.durationMs;

        if (!this.checkSpoilage(order, now)) {
            this.showNotification(
                'Siparişin hazır!'
            );
        }

        this.notify();

        return true;
    }

    checkSpoilage(order, now = Date.now()) {
        if (
            !WarehouseConfig.spoilage.enabled ||
            order.status !== 'ready' ||
            order.insured === true
        ) {
            return false;
        }

        if (!Number.isFinite(order.spoilAt)) {
            order.spoilAt =
                (Number.isFinite(order.readyAt)
                    ? order.readyAt
                    : now) +
                WarehouseConfig.spoilage.durationMs;
        }

        if (now < order.spoilAt) {
            return false;
        }

        order.status = 'damaged';
        order.damagedQuantity = order.quantity;
        order.usableQuantity = 0;
        order.refundAmount = 0;
        order.spoiled = true;
        order.damagedAt = order.spoilAt;

        this.statistics.damagedOrders++;
        this.statistics.damagedProducts +=
            order.quantity;

        this.showNotification(
            'Ürünlerin bozuldu!'
        );

        return true;
    }

    renewalInfo(order) {
        const free = this.economy.level <=
            WarehouseConfig.spoilage.freeRenewalMaxLevel;

        const paid =
            Number.isFinite(order?.cost) &&
            order.cost > 0
                ? order.cost
                : 0;

        const fee = free
            ? 0
            : 5 + Math.floor(paid / 1000);

        const n = this.scene.deliveryCardSystem
            ?.getAmount('product');

        const balance =
            Number.isSafeInteger(n) && n > 0
                ? n
                : 0;

        return {
            free,
            fee,
            balance,
            allowed: balance >= fee
        };
    }

    insuranceQuote(o) {
        if (
            !o ||
            o.insured ||
            this.economy.level < 15 ||
            o.status !== 'delivering' ||
            !(getRemainingSeconds(o) > 0) ||
            !Number.isSafeInteger(o.cost) ||
            o.cost <= 0
        ) {
            return null;
        }

        return Math.ceil(o.cost / 10);
    }

    insureOrder(id, price) {
        const o = this.findOrder(id);

        const fee =
            this.insuranceQuote(o);

        if (
            fee === null ||
            fee !== price
        ) {
            return this.failure(
                'Bu sipariş sigortalanamıyor.'
            );
        }

        if (!this.economy.spend(fee)) {
            return this.failure(
                'Yeterli jeton yok.'
            );
        }

        o.insured = true;

        o.insuranceCost = fee;

        this.scene.saveSystem?.save(false);

        this.notify();

        return this.success(
            'Sipariş sigortalandı!'
        );
    }

    renewOrder(id) {
        const order = this.findOrder(id);

        if (!order || order.status !== 'damaged') {
            return this.failure(
                'Bozulmuş teslimat bulunamadı.'
            );
        }

        if (
            !Number.isSafeInteger(order.quantity) ||
            order.quantity <= 0 ||
            this.inventory.getReservedStock(order.type)
                < order.quantity
        ) {
            return this.failure(
                'Depo rezervasyonu geçersiz.'
            );
        }

        const {
            free,
            fee,
            balance,
            allowed
        } = this.renewalInfo(order);

        const cards =
            this.scene.deliveryCardSystem;

        if (!allowed) {
            return this.failure(
                'Yenilemek için ' +
                (fee - balance) +
                ' Ürün Kartı daha gerekiyor.'
            );
        }

        if (!free) {
            cards.amounts.product -= fee;

            cards.statistics.productCardsUsed += fee;
        }

        order.status = 'ready';
        order.damagedQuantity = 0;
        order.usableQuantity = order.quantity;
        order.refundAmount = 0;
        order.spoiled = false;
        order.damagedAt = null;

        order.readyAt = Date.now();

        order.spoilAt =
            order.readyAt +
            WarehouseConfig.spoilage.durationMs;

        this.notify();
        this.scene.saveSystem?.save(false);

        if (!free) {
            cards.ui?.refresh?.();
        }

        return this.success(
            'Ürünlerin yenilendi!'
        );
    }

    update() {
        let changed = false;
        const now = Date.now();

        for (const order of this.orders) {
            if (order.status === 'ready') {
                if (this.checkSpoilage(order, now)) {
                    changed = true;
                }

                continue;
            }

            if (order.status !== 'delivering') {
                continue;
            }

            if (!Number.isFinite(order.readyAt)) {
                restoreDeliveryClock(order, now);
            }

            const remaining =
                getRemainingSeconds(order, now);

            if (remaining !== order.remaining) {
                order.remaining = remaining;
                changed = true;
            }

            if (remaining === 0) {
                this.completeDelivery(order);
                changed = true;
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

    placeDelivery(id) {
        return this.collectOrder(id, true);
    }

    collectOrder(id, toShelves = false) {
        const order = this.findOrder(id);

        if (
            !order ||
            order.status !== 'ready'
        ) {
            return this.failure(
                'Sipariş henüz hazır değil.'
            );
        }

        if (this.checkSpoilage(order)) {
            this.notify();

            return this.failure(
                'Ürünlerin bozuldu!'
            );
        }

        const transfer = toShelves ? receiveForShelves(this, order) : null;
        const received = toShelves ? transfer !== null
            : this.inventory.receive(order.type, order.quantity);
        if (!received) return this.failure('Teslimat alınamadı. İnşaatı ve depo rezervasyonunu kontrol et.');
        this.removeOrder(order);
        if (transfer) {
            this.inventory.notify();
            for (const [item] of transfer.plan) item.draw();
        }

        this.statistics.completedOrders++;

        this.statistics.receivedProducts +=
            order.quantity;

        this.awardDeliveryXP(
            order.quantity,
            order
        );

        if (transfer) {
            const {placed, stored} = transfer;
            const msg = !placed ? 'Hedef stant dolu veya uygun değil. ' + stored + ' ürün depoya alındı.'
                : placed + ' ürün reyona yerleştirildi.' + (stored ? ' Depoya giden: ' + stored : '');
            this.notify();
            this.scene.saveSystem?.save(false);
            this.showNotification(msg);
            return this.success(msg, {placed, stored});
        }

        const productName =
            getProduct(order.type)?.name ??
            order.type;

        this.showNotification(
            `📦 ${order.quantity} ` +
            `${productName} teslim alındı!`
        );

        this.notify();
        this.scene.saveSystem?.save(false);

        return this.success(
            'Ürünler depoya eklendi.'
        );
    }

    collectDamagedOrder(id) {
        const order = this.findOrder(id);

        if (
            !order ||
            order.status !== 'damaged'
        ) {
            return this.failure(
                'Bozulmuş teslimat bulunamadı.'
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
                'Teslimat bilgileri geçersiz.'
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
                    'Sağlam ürünler teslim alınamadı.'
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
        this.scene.saveSystem?.save(false);

        return this.success(
            `${usable} sağlam ürün teslim alındı. ` +
            `${damaged} bozuk ürün atıldı. ` +
            `${order.refundAmount} jeton iade edildi.`
        );
    }

    rejectOrder(id) {
        const order = this.findOrder(id);

        if (
            !order ||
            order.status !== 'damaged'
        ) {
            return this.failure(
                'Bozulmuş teslimat bulunamadı.'
            );
        }

        if (
            order.quantity > this.inventory.getReservedStock(order.type)
        ) {
            return this.failure(
                'Depo rezervasyonu geçersiz.'
            );
        }

        this.removeOrder(order);

        this.inventory.release(order.quantity, order.type);

        const refund = order.spoiled ? 0 : order.cost;

        if (refund > 0) {
            this.economy.earn(refund);
        }

        this.statistics.rejectedOrders++;

        this.statistics.refundedCoins += refund;

        this.showNotification(
            `↩️ Teslimat reddedildi. ` +
            `${refund} jeton iade edildi.`
        );

        this.notify();
        this.scene.saveSystem?.save(false);

        return this.success(
            order.spoiled
                ? 'Bozuk ürünler atıldı.'
                : 'Teslimat reddedildi. Ücretin tamamı iade edildi.'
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
