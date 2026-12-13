// ML10.13

// ML10.7

import {
    getRemainingSeconds
} from './DeliveryClock.js';

import {
    DeliveryCardConfig
} from '../config/DeliveryCardConfig.js';

import {
    ProductData
} from '../data/ProductData.js';

import {
    toGrid,
    toIso
} from '../utils/Isometric.js';

import DeliveryCardUI from '../ui/DeliveryCardUI.js';

export default class DeliveryCardSystem {
    constructor(scene) {
        this.scene = scene;

        this.economy = scene.economy;
        this.delivery = scene.delivery;
        this.placement = scene.placement;

        this.amounts = {
            product:
                DeliveryCardConfig.product.startingAmount,

            quickDelivery:
                DeliveryCardConfig.quickDelivery.startingAmount
        };

        this.statistics = {
            productCardsUsed: 0,
            quickDeliveryCardsUsed: 0,
            productsGenerated: 0,
            secondsSaved: 0
        };

        this.lastLevel = this.economy.level;

        this.activeCard = null;

        this.ui = new DeliveryCardUI(this);

        this.setupInput();
        this.setupMenuIntegration();

        this.scene.time.addEvent({
            delay: 250,
            loop: true,
            callback: () => this.update()
        });
    }

    getAmount(type) {
        return this.amounts[type] ?? 0;
    }

    addCards(type, amount) {
        if (!(type in this.amounts)) {
            return false;
        }

        if (
            !Number.isInteger(amount) ||
            amount <= 0
        ) {
            return false;
        }

        this.amounts[type] += amount;

        this.ui.refresh();

        return true;
    }

    consumeCard(type) {
        if (this.getAmount(type) <= 0) {
            return false;
        }

        this.amounts[type]--;

        return true;
    }

    isBuildMode() {
        return Boolean(
            this.scene.buildSystem.active ||
            this.scene.buildSystem.pending
        );
    }

    canUseProductCard(item) {
        if (!item) return false;

        if (this.isBuildMode()) {
            return false;
        }

        if (
            !this.placement.items.includes(item)
        ) {
            return false;
        }

        if (!ProductData[item.type]) {
            return false;
        }

        if (this.getAmount('product') <= 0) {
            return false;
        }

        return item.stock < item.data.capacity;
    }

    getRefillQuantity(item) {
        if (!item || !ProductData[item.type]) {
            return 0;
        }

        const missing = Math.max(
            0,
            item.data.capacity - item.stock
        );

        const refillLimit = Math.max(
            1,
            Math.floor(
                item.data.capacity *
                DeliveryCardConfig.product.refillRatio
            )
        );

        return Math.min(
            missing,
            refillLimit
        );
    }

    useProductCard(item) {
        if (!this.canUseProductCard(item)) {
            this.scene.showMessage(
                'Ürün Kartı burada kullanılamaz.'
            );

            return false;
        }

        const quantity =
            this.getRefillQuantity(item);

        if (quantity <= 0) {
            return false;
        }

        if (!this.consumeCard('product')) {
            return false;
        }

        item.stock += quantity;

        item.draw();

        this.statistics.productCardsUsed++;

        this.statistics.productsGenerated +=
            quantity;

        const position = toIso(
            item.gridX + item.width / 2,
            item.gridY + item.height / 2
        );

        this.scene.customerSystem.showFloatingText(
            position.x,
            position.y - item.data.visualHeight,
            `+${quantity} 📦`,
            '#65cf43'
        );

        this.scene.showMessage(
            `Ürün Kartı kullanıldı! ${quantity} ürün eklendi.`
        );

        this.cancelSelection();

        this.scene.productUI.refresh();

        this.ui.refresh();

        return true;
    }

    canUseQuickDeliveryCard(order) {
        if (!order) return false;

        if (
            !this.delivery.orders.includes(order)
        ) {
            return false;
        }

        if (
            this.getAmount('quickDelivery') <= 0
        ) {
            return false;
        }

        return (
            order.status === 'delivering' &&
            order.remaining > 0
        );
    }

    useQuickDeliveryCard(id) {
        const order = this.delivery.orders.find(
            item => item.id === id
        );

        if (
            !this.canUseQuickDeliveryCard(order)
        ) {
            this.scene.showMessage(
                'Hızlı Teslimat Kartı kullanılamaz.'
            );

            return false;
        }

        const savedSeconds =
            getRemainingSeconds(order);

        if (savedSeconds <= 0) {
            this.delivery.completeDelivery(order);

            this.ui.refresh();

            return false;
        }

        if (!this.consumeCard('quickDelivery')) {
            return false;
        }

        order.remaining = 0;

        // Preserve the damaged delivery system.
        this.delivery.completeDelivery(order);

        this.statistics.quickDeliveryCardsUsed++;
        if(this.scene.questSystem){
            (this.scene.questSystem.stats107??={}).anyQuick107=1;
        }
        if(order.type==='ice107'&&this.scene.questSystem){
            (this.scene.questSystem.stats107??={}).quick107=1;
        }

        this.statistics.secondsSaved +=
            savedSeconds;
        this.scene.saveSystem?.save(false);

        this.delivery.notify();

        this.scene.showMessage(
            'Hızlı Teslimat Kartı kullanıldı!'
        );

        this.ui.refresh();

        return true;
    }

    closeOtherPanels() {
        this.scene.productUI?.close();

        this.scene.decorationUI?.close();

        this.scene.checkoutSystem?.ui.close();

        this.scene.attractionSystem?.ui.close();

        this.scene.satisfactionSystem?.close();

        this.scene.securitySystem?.close();

        this.scene.cleaningSystem?.close();

        this.scene.shopperCardSystem
            ?.cancelSelection();

        this.scene.shopperCardSystem
            ?.ui.closeCustomer();

        

        document.querySelector('#shop-panel')
            ?.classList.add('hidden');

        document.querySelector('#build-panel')
            ?.classList.add('hidden');
    }

    toggleProductSelection() {
        if (this.activeCard === 'product') {
            this.cancelSelection();

            return;
        }

        if (this.isBuildMode()) {
            this.scene.showMessage(
                'Önce inşa modundan çık.'
            );

            return;
        }

        if (this.getAmount('product') <= 0) {
            this.scene.showMessage(
                'Ürün Kartın kalmadı.'
            );

            return;
        }

        this.placement.cancel();

        this.closeOtherPanels();

        this.ui.closePanel();

        this.activeCard = 'product';

        this.scene.game.canvas.style.cursor =
            'crosshair';

        this.scene.showMessage(
            'Bir ürün reyonu seç.'
        );

        this.ui.refresh();
    }

    openQuickDeliveryPanel() {
        if (this.isBuildMode()) {
            this.scene.showMessage(
                'Önce inşa modundan çık.'
            );

            return;
        }

        this.cancelSelection();

        this.placement.cancel();

        this.closeOtherPanels();

        this.ui.togglePanel();
    }

    cancelSelection() {
        const wasActive = Boolean(
            this.activeCard
        );

        this.activeCard = null;

        if (
            wasActive &&
            !this.scene.shopperCardSystem.active
        ) {
            this.scene.game.canvas.style.cursor =
                'default';
        }

        this.ui.refresh();
    }

    close() {
        this.cancelSelection();

        this.ui.closePanel();
    }

    findFurnitureAt(pointer) {
        const world =
            this.scene.cameras.main.getWorldPoint(
                pointer.x,
                pointer.y
            );

        const grid = toGrid(
            world.x,
            world.y
        );

        return this.placement.items.find(
            item =>
                grid.x >= item.gridX &&
                grid.x < item.gridX + item.width &&
                grid.y >= item.gridY &&
                grid.y < item.gridY + item.height
        );
    }

    setupInput() {
        let startX = 0;
        let startY = 0;

        this.scene.input.on(
            'pointerdown',
            pointer => {
                startX = pointer.x;
                startY = pointer.y;
            }
        );

        this.scene.input.on(
            'pointerup',
            pointer => {
                if (
                    this.activeCard !== 'product'
                ) {
                    return;
                }

                if (pointer.button !== 0) {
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

                const item =
                    this.findFurnitureAt(pointer);

                if (!item) {
                    this.scene.showMessage(
                        'Bir ürün reyonu seç.'
                    );

                    return;
                }

                if (!ProductData[item.type]) {
                    this.scene.showMessage(
                        'Bu eşyaya ürün yerleştirilemez.'
                    );

                    return;
                }

                if (
                    item.stock >= item.data.capacity
                ) {
                    this.scene.showMessage(
                        'Bu reyon zaten dolu.'
                    );

                    return;
                }

                this.useProductCard(item);
            }
        );

        this.scene.input.keyboard.on(
            'keydown-ESC',
            () => this.close()
        );
    }

    setupMenuIntegration() {
        document.querySelector('#bottom-bar')
            .addEventListener(
                'click',
                () => this.close()
            );

        const buttons = [
            '#shopper-card-button',
            '#satisfaction-button',
            '#security-button',
            '#cleaning-button'
        ];

        for (const selector of buttons) {
            document.querySelector(selector)
                ?.addEventListener(
                    'click',
                    () => this.close()
                );
        }

        const shopperCards =
            this.scene.shopperCardSystem;

        const originalToggle =
            shopperCards.toggleSelection.bind(
                shopperCards
            );

        shopperCards.toggleSelection = () => {
            this.close();

            return originalToggle();
        };
    }

    updateLevelRewards() {
        const currentLevel =
            this.economy.level;

        if (currentLevel <= this.lastLevel) {
            return;
        }

        const gainedLevels =
            currentLevel - this.lastLevel;

        this.lastLevel = currentLevel;

        const productReward =
            gainedLevels *
            DeliveryCardConfig.product.rewardPerLevel;

        const quickReward =
            gainedLevels *
            DeliveryCardConfig.quickDelivery.rewardPerLevel;

        this.addCards(
            'product',
            productReward
        );

        this.addCards(
            'quickDelivery',
            quickReward
        );

        this.scene.showMessage(
            `Seviye ödülleri · +${productReward} Ürün Kartı, +${quickReward} Hızlı Teslimat Kartı!`
        );
    }

    getActiveOrders() {
        return this.delivery.orders.filter(
            order =>
                order.status === 'delivering'
        );
    }

    getStatistics() {
        return {
            ...this.statistics
        };
    }

    update() {
        this.updateLevelRewards();

        if (
            this.activeCard &&
            this.isBuildMode()
        ) {
            this.cancelSelection();
        }

        this.ui.refresh();
    }
}
