// ML10.14

// ML10.11

// ML10.7

// ML10.6

// ML10.5

// ML10.3
import {fit103} from '../config/Decor103.js';
// ML10.2

// ML10.0

// ML998

import { serializeOrderMastery, restoreOrderMastery } from './OrderMastery.js';
import {
    restoreDeliveryClock
} from './DeliveryClock.js';

import {
    serializeFloorTiles,
    restoreFloorTiles,
    resetFloorTiles
} from './FloorTileSystem.js';

import { serializeWallpapers, restoreWallpapers, resetWallpapers } from './WallpaperSystem.js';
import { restoreWallLayout } from './WallLayout.js';
import {
    wallLayout,
    serializeWallLayout
} from './WallLayout.js';
import {
    initializeStarterMarket
} from './StarterMarket.js';

import {
    migrateProduceType
} from '../data/ProduceDisplays.js';

import { getProductStorageKey } from '../data/ProductIdentity.js';
import { getEntrance } from '../utils/Isometric.js';
import Phaser from 'phaser';

import { GameConfig } from '../config/GameConfig.js';
import { FurnitureData } from '../data/FurnitureData.js';
import { ProductData } from '../data/ProductData.js';

import Furniture from '../entities/Furniture.js';
import Attraction from '../entities/Attraction.js';
import ECommerceMachine from '../entities/ECommerceMachine.js';

import { toIso } from '../utils/Isometric.js';

import '../ui/save.css';

import {
    productMastery
} from './ProductMasterySystem.js';

const SAVE_KEY = 'marketland-save-v1';

const clone = value =>
    JSON.parse(JSON.stringify(value));

export function setupExpandedFurniture() {
    const originalDraw = Furniture.prototype.draw;

    Furniture.prototype.draw = function () {
        if (!this.data.expandedCatalog) {
            return originalDraw.call(this);
        }

        this.graphics.clear();

        const x = this.gridX;
        const y = this.gridY;
        const w = this.width;
        const h = this.height;

        this.box(
            x, y, w, h,
            6, 0x8c765a
        );

        if (this.data.capacity > 0) {
            this.box(
                x + 0.05,
                y + 0.05,
                w - 0.1,
                h - 0.1,
                this.data.visualHeight,
                this.data.color,
                6
            );

            const center = toIso(
                x + w / 2,
                y + h / 2
            );

            if (this.stock > 0) {
                for (let row = 0; row < 3; row++) {
                    for (let col = 0; col < 4; col++) {
                        const colors = [
                            0xffd45a,
                            0xe97757,
                            0x83bd61,
                            0x79b7dc
                        ];

                        this.graphics.fillStyle(
                            colors[col]
                        );

                        this.graphics.fillRoundedRect(
                            center.x - 23 + col * 12,
                            center.y - 25 - row * 18,
                            9,
                            13,
                            2
                        );
                    }
                }
            }

            this.stockLabel.setPosition(
                center.x,
                center.y -
                this.data.visualHeight - 15
            );

            this.stockLabel.setVisible(true);

            this.stockLabel.setText(
                `${this.stock}/${this.data.capacity}`
            );

            this.stockLabel.setColor(
                this.stock > 0
                    ? '#ffffff'
                    : '#ff5555'
            );

            this.stockLabel.setDepth(100001);
        } else {
            this.box(
                x + 0.15,
                y + 0.15,
                w - 0.3,
                h - 0.3,
                this.data.visualHeight,
                this.data.color,
                6
            );

            const center = toIso(
                x + w / 2,
                y + h / 2
            );

            this.stockLabel.setPosition(
                center.x,
                center.y -
                this.data.visualHeight / 2
            );

            this.stockLabel.setText(
                this.data.icon
            );

            this.stockLabel.setVisible(true);

            this.stockLabel.setDepth(100001);
        }

        this.graphics.setDepth(
            (x + y + w + h) * 100
        );
    };
}

export default class SaveSystem {
    constructor(scene) {
        this.scene = scene;

        this.loading = false;
        this.lastSavedAt = null;

        this.createUI();

        this.load();

        this.scene.time.addEvent({
            delay: 10000,
            loop: true,
            callback: () => this.save(false)
        });

        window.addEventListener(
            'pagehide',
            () => this.save(false)
        );

        document.addEventListener(
            'visibilitychange',
            () => {
                if (document.hidden) {
                    this.save(false);
                }
            }
        );
    }

    createUI() {
        this.button = document.createElement('button');

        this.button.id = 'save-game-button';
        this.button.textContent = '💾 Kaydet';

        document.querySelector('#bottom-bar')
            .appendChild(this.button);

        this.button.addEventListener(
            'click',
            () => this.save(true)
        );

        this.status = document.createElement('div');

        this.status.id = 'save-status';
        this.status.textContent = 'Otomatik kayıt açık';

        document.body.appendChild(this.status);
    }

    getStatistics(system, keys) {
        const result = {};

        if (!system) return result;

        for (const key of keys) {
            if (typeof system[key] === 'number') {
                result[key] = system[key];
            }
        }

        return result;
    }

    serializeFurniture(item) {
        const result = {
            power10:item.power10,
            type: item.checkoutModel998 ?? item.type,
            gridX: item.gridX,
            gridY: item.gridY,
            rotation: item.rotation ?? 0,
            stock: item.stock ?? 0,
            productId: item.productId ?? null,
            deliveryStandId: item.deliveryStandId ?? null,
            entity: 'furniture'
        };

        if (item instanceof Attraction) {
            result.entity = 'attraction';

            for (const key of [
                'uses',
                'loads',
                'remainingLoads',
                'totalRevenue'
            ]) {
                if (typeof item[key] === 'number') {
                    result[key] = item[key];
                }
            }
        }

        if (item instanceof ECommerceMachine) {
            result.entity = 'ecommerce';
            result.opened993 = !!item.opened993;

            result.completedOrders =
                item.completedOrders;

            result.totalSales =
                item.totalSales;

            result.orders = item.orders.map(order => ({
                ...order,

                remainingExpiration: Math.max(
                    0,
                    order.expiresAt -
                    this.scene.time.now
                ),

                remainingPreparation:
                    order.readyAt === null
                        ? null
                        : Math.max(
                            0,
                            order.readyAt -
                            this.scene.time.now
                        )
            }));
        }

        return result;
    }

    createSnapshot() {
        const s = this.scene;
        const q = s.questSystem;

        const furniture =
            s.placement.items.map(
                item => this.serializeFurniture(item)
            );

        const inventoryStock =
            clone(s.inventory.stock);

        // Preserve unpaid products currently
        // carried by ordinary customers.
        for (const customer of s.customerSystem.customers) {
            for (const entry of customer.basket ?? []) {
                const key =
                    getProductStorageKey(entry.productId)
                    ?? entry.type;

                if (!s.inventory.isValidProduct(key)) continue;

                const index =
                    s.placement.items.indexOf(entry.shelf);

                const shelf = furniture[index];

                const capacity =
                    FurnitureData[entry.type]?.capacity ?? 0;

                if (
                    shelf &&
                    shelf.type === entry.type &&
                    (getProductStorageKey(shelf.productId) ?? shelf.type) === key &&
                    shelf.stock < capacity
                ) {
                    shelf.stock++;
                } else {
                    inventoryStock[key] =
                        (inventoryStock[key] ?? 0) + 1;
                }
            }
        }

        return {
            version: 1,

            packed102:s.packed102??{},
            stored10:s.stored10??{},
            furnitureInventory: s.furnitureInventory.serialize(),
            productMastery: productMastery.serialize(),
            orderMastery: serializeOrderMastery(),

            wallLayout: serializeWallLayout(),
            wallpapers: serializeWallpapers(),
            floorTiles: serializeFloorTiles(),

            savedAt: Date.now(),

            economy: {
                money: s.economy.money,
                cash: s.economy.cash,
                level: s.economy.level,
                xp: s.economy.xp,
                requiredXP: s.economy.requiredXP
            },

            map: {
                width: GameConfig.mapWidth,
                height: GameConfig.mapHeight,
                expansionCount:
                    s.buildSystem.expansionCount
            },

            inventory: {
                capacity: s.inventory.capacity,
                stock: inventoryStock,
                reserved: s.inventory.reserved
            },

            furniture,

            deliveries: {
                maxOrders: s.delivery.maxOrders,
                orders: clone(s.delivery.orders),
                nextId: s.delivery.nextId
            },

            customers: this.getStatistics(
                s.customerSystem,
                [
                    'totalCustomers',
                    'totalSales',
                    'totalProductsSold',
                    'totalServed',
                    'decorationSpent',
                    'rookieAwardClaimed',
                    'giftsSent'
                ]
            ),

            security: this.getStatistics(
                s.securitySystem,
                [
                    'totalShoplifters',
                    'totalCaught',
                    'totalEscaped',
                    'totalStolen',
                    'totalLostRevenue',
                    'totalRewards'
                ]
            ),

            cleaning: this.getStatistics(
                s.cleaningSystem,
                [
                    'totalGenerated',
                    'totalCleaned',
                    'manualCleaned',
                    'robotCleaned',
                    'totalRewards'
                ]
            ),

            ecommerce: {
                nextOrderId:
                    s.ecommerceSystem.nextOrderId,

                statistics:
                    clone(s.ecommerceSystem.statistics)
            },

            advertising: {
                statistics:
                    clone(s.advertisingSystem.statistics),

                campaign:
                    s.advertisingSystem.activeCampaign
                        ? {
                            ...s.advertisingSystem.activeCampaign,

                            remaining: Math.max(
                                0,
                                s.advertisingSystem
                                    .activeCampaign.endsAt -
                                Date.now()
                            )
                        }
                        : null
            },

            quests: {
                stats107:{...q.stats107},
                extra106: {...q.extra106},
                claimedQuests:
                    [...q.claimedQuests],

                claimedDaily:
                    [...q.claimedDaily],

                collectionItems:
                    clone(q.collectionItems),

                completedCollections:
                    clone(q.completedCollections),

                dailyDate:
                    q.dailyDate,

                dailyBaseline:
                    clone(q.dailyBaseline)
            },

            marketOpen:
                s.checkoutSystem.marketOpen
        };
    }

    save(showMessage = false) {
        if (this.loading) return false;

        try {
            const snapshot =
                this.createSnapshot();

            localStorage.setItem(
                SAVE_KEY,
                JSON.stringify(snapshot)
            );

            productMastery.clearLegacySave();

            this.lastSavedAt = Date.now();

            this.status.textContent =
                '✓ Kaydedildi ' +
                new Date().toLocaleTimeString();

            this.status.classList.remove(
                'save-error'
            );

            if (showMessage) {
                this.scene.showMessage(
                    'Oyun kaydedildi!'
                );
            }

            return true;
        } catch (error) {
            console.error('Save failed:', error);

            this.status.textContent =
                '⚠ Kayıt başarısız';

            this.status.classList.add(
                'save-error'
            );

            return false;
        }
    }

    validate(data) {
        if (
            !data ||
            data.version !== 1 ||
            !data.economy ||
            !data.map ||
            !data.inventory ||
            !Array.isArray(data.furniture)
        ) {
            throw new Error('Invalid save format.');
        }

        if (
            !Number.isInteger(data.map.width) ||
            !Number.isInteger(data.map.height) ||
            data.map.width < 1 ||
            data.map.height < 1 ||
            data.map.width > 30 ||
            data.map.height > 30
        ) {
            throw new Error('Invalid map dimensions.');
        }

        for (const key of [
            'money',
            'cash',
            'level',
            'xp',
            'requiredXP'
        ]) {
            if (
                !Number.isFinite(data.economy[key]) ||
                data.economy[key] < 0
            ) {
                throw new Error(
                    `Invalid economy field: ${key}`
                );
            }
        }

        if (
            data.economy.level < 1 ||
            data.economy.requiredXP < 1
        ) {
            throw new Error('Invalid level or XP target.');
        }

        for (const item of data.furniture) {
            if (!FurnitureData[item.type]) {
                throw new Error(
                    `Unknown furniture: ${item.type}`
                );
            }
        }
    }

    restoreFurniture(items) {
        const s = this.scene;

        for (const item of s.placement.items) {
            item.destroy();
        }

        s.placement.items = [];

        for (const saved of items) {
            let item;

            if (saved.entity === 'ecommerce') {
                item = new ECommerceMachine(
                    s,
                    saved.gridX,
                    saved.gridY,
                    saved.rotation
                );

                item.totalSales =
                    saved.totalSales ?? 0;

                item.opened993 = !!saved.opened993;
                item.completedOrders =
                    saved.completedOrders ?? 0;

                item.orders =
                    (saved.orders ?? []).map(order => ({
                        ...order,

                        expiresAt:
                            s.time.now +
                            order.remainingExpiration,

                        readyAt:
                            order.remainingPreparation === null
                                ? null
                                : s.time.now +
                                order.remainingPreparation
                    }));
            } else if (
                saved.entity === 'attraction'||FurnitureData[saved.type]?.fun105
            ) {
                item = new Attraction(
                    s,
                    saved.type,
                    saved.gridX,
                    saved.gridY,
                    saved.rotation
                );

                for (const key of [
                    'uses',
                    'loads',
                    'remainingLoads',
                    'totalRevenue'
                ]) {
                    if (typeof saved[key] === 'number') {
                        item[key] = saved[key];
                    }
                }
            } else {
                item = new Furniture(
                    s,
                    migrateProduceType(
                        saved.type,
                        saved.productId
                    ),
                    saved.gridX,
                    saved.gridY,
                    saved.rotation
                );
            }

            if(item.power10){
                item.power10=Number.isFinite(saved.power10?.until)&&Number.isFinite(saved.power10?.next)?{...saved.power10}:{until:0,next:0};
                item.draw();
            }
            if (saved.productId) {
                item.productId = saved.productId;
            }

            if (typeof saved.deliveryStandId === 'string' && saved.deliveryStandId) {
                item.deliveryStandId = saved.deliveryStandId;
            }
            item.stock = saved.stock ?? 0;

            item.draw();

            s.placement.items.push(item);
        }
        if(s.placement.rules?.canPlace)fit103(s.placement.items,s.placement.rules,GameConfig.mapWidth,GameConfig.mapHeight);
    }

    restoreStatistics(system, data) {
        if (!system || !data) return;

        for (const [key, value] of Object.entries(data)) {
            if (
                typeof system[key] === 'number' &&
                Number.isFinite(value)
            ) {
                system[key] = value;
            }
        }
    }

    load() {
        const s = this.scene;

        try {
            const raw =
                localStorage.getItem(SAVE_KEY);

            if (!raw) {
                productMastery.reset();
                restoreOrderMastery();
                resetFloorTiles('pavement');
                resetWallpapers();
                s.floor.draw();
                this.newMarket111 = initializeStarterMarket(this);
                if (this.newMarket111) {
                    s.checkoutSystem.syncCashiers();
                    s.luxurySystem?.updateUI?.();
                }

                this.status.textContent =
                    'Yeni oyun · Otomatik kayıt açık';

                return false;
            }

            const data = JSON.parse(raw);

            this.validate(data);

            this.loading = true;

            s.last10=data.savedAt;
            s.packed102=data.packed102??{};
            s.stored10=data.stored10??{};
            if (!s.furnitureInventory.restore(data.furnitureInventory ?? {})) {
                throw new Error('Invalid furniture inventory');
            }

            Object.assign(
                s.economy,
                data.economy
            );

            GameConfig.mapWidth =
                data.map.width;

            GameConfig.mapHeight =
                data.map.height;

            s.buildSystem.expansionCount =
                data.map.expansionCount ?? 0;

            restoreWallpapers(data.wallpapers);

            if (data.wallLayout) {
                if (!restoreWallLayout(data.wallLayout)) {
                    console.warn(
                        'Invalid wall layout. Default retained.'
                    );
                }
            }

            s.customerSystem.entrance = getEntrance();

            restoreFloorTiles(data.floorTiles);
            s.floor.graphics.clear();
            s.floor.draw();

            s.walls.graphics.clear();
            s.walls.draw();

            s.inventory.capacity = Math.max(
                10000,
                Number(data.inventory.capacity) || 10000
            );

            s.inventory.stock =
                data.inventory.stock;

            for (const type of s.inventory.getStorageKeys()) {
                s.inventory.stock[type] ??= 0;
            }

            s.inventory.reserved =
                data.inventory.reserved ?? 0;

            this.restoreFurniture(
                data.furniture
            );

            if (data.deliveries) {
                const limit = data.deliveries.maxOrders;
                if (Number.isSafeInteger(limit) && limit >= s.delivery.maxOrders) {
                    s.delivery.maxOrders = limit;
                }
                s.delivery.orders =
                    data.deliveries.orders ?? [];

                for (const order of s.delivery.orders) {
                    restoreDeliveryClock(
                        order,
                        data.savedAt
                    );
                }

                s.delivery.nextId =
                    data.deliveries.nextId ?? 1;
            }

            s.inventory.restoreReservations(
                s.delivery.orders
            );

            this.restoreStatistics(
                s.customerSystem,
                data.customers
            );

            this.restoreStatistics(
                s.securitySystem,
                data.security
            );

            this.restoreStatistics(
                s.cleaningSystem,
                data.cleaning
            );

            if (data.ecommerce) {
                s.ecommerceSystem.nextOrderId =
                    data.ecommerce.nextOrderId ?? 1;

                Object.assign(
                    s.ecommerceSystem.statistics,
                    data.ecommerce.statistics
                );
            }

            if (data.advertising) {
                Object.assign(
                    s.advertisingSystem.statistics,
                    data.advertising.statistics
                );

                const campaign =
                    data.advertising.campaign;

                const now = Date.now();

                s.advertisingSystem.activeCampaign = null;
                s.advertisingSystem.nextExtraSpawnAt = null;

                if (campaign) {
                    const config =
                        s.advertisingSystem.getCampaign(
                            campaign.type
                        );

                    if (config) {
                        const duration =
                            config.duration * 1000;

                        // Support existing save files.
                        const savedAt =
                            Number.isFinite(data.savedAt)
                                ? data.savedAt
                                : now;

                        const elapsed = Math.max(
                            0,
                            now - savedAt
                        );

                        const remaining =
                            campaign.endsAt > 1000000000000
                                ? campaign.endsAt - now
                                : (campaign.remaining ?? 0)
                                    - elapsed;

                        const safeRemaining = Math.min(
                            duration,
                            Math.max(0, remaining)
                        );

                        if (safeRemaining > 0) {
                            s.advertisingSystem.activeCampaign = {
                                type: campaign.type,
                                ...config,
                                startedAt:
                                    now - (duration - safeRemaining),
                                endsAt:
                                    now + safeRemaining
                            };

                            s.advertisingSystem.nextExtraSpawnAt =
                                now +
                                s.advertisingSystem
                                    .getExtraSpawnInterval();
                        } else {
                            s.advertisingSystem
                                .statistics.campaignsCompleted++;
                            s.time.delayedCall(300, () => {
                                s.advertisingSystem.ui.showCampaignCompleted(campaign);
                            });
                        }
                    }
                }
            }

            if (data.quests) {
                const q = s.questSystem;

                q.stats107={...data.quests.stats107};
                q.extra106={...data.quests.extra106};
                q.claimedQuests = new Set(
                    data.quests.claimedQuests ?? []
                );

                q.claimedDaily = new Set(
                    data.quests.claimedDaily ?? []
                );

                q.collectionItems =
                    data.quests.collectionItems ?? {};

                q.completedCollections =
                    data.quests.completedCollections ?? {};

                q.dailyDate =
                    data.quests.dailyDate;

                q.dailyBaseline =
                    data.quests.dailyBaseline ??
                    q.getMetrics();

                q.checkDailyReset();
            }

            s.checkoutSystem.marketOpen =
                data.marketOpen ?? true;

            s.economy.updateUI();

            s.inventory.notify();

            s.customerSystem.updateUI();

            s.checkoutSystem.syncCashiers?.();

            s.luxurySystem?.updateUI?.();

            restoreOrderMastery(data.orderMastery);
            if (Object.hasOwn(data, 'productMastery')) {
                if (!productMastery.restore(data.productMastery)) {
                    throw new Error('Invalid product mastery data');
                }
            }

            s.productUI?.refresh?.();

            s.ecommerceSystem.restore994();
            s.ecommerceSystem.ui.refresh();

            s.advertisingSystem.ui.refresh();

            s.questSystem.refresh();

            this.lastSavedAt = data.savedAt;

            this.status.textContent =
                '✓ Kayıt yüklendi';

            s.showMessage(
                'Marketland’e tekrar hoş geldin!'
            );

            return true;
        } catch (error) {
            console.error('Load failed:', error);

            this.status.textContent =
                '⚠ Kayıt yüklenemedi';

            this.status.classList.add(
                'save-error'
            );

            // Prevent autosave from overwriting
            // a failed or incompatible save.
            this.loading = true;

            return false;
        } finally {
            if (
                !this.status.classList.contains(
                    'save-error'
                )
            ) {
                this.loading = false;
            }
        }
    }

    exportSave() {
        const raw =
            localStorage.getItem(SAVE_KEY);

        if (!raw) return false;

        const blob = new Blob(
            [raw],
            { type: 'application/json' }
        );

        const url =
            URL.createObjectURL(blob);

        const link =
            document.createElement('a');

        link.href = url;
        link.download = 'marketland-save.json';

        link.click();

        setTimeout(
            () => URL.revokeObjectURL(url),
            1000
        );

        return true;
    }

    resetGame() {
        if (!window.confirm(
            'Kayıtlı marketin kalıcı olarak silinsin mi?'
        )) {
            return false;
        }

        this.loading = true;

        localStorage.removeItem(SAVE_KEY);

        productMastery.reset();
                restoreOrderMastery();
        resetFloorTiles();
        resetWallpapers();

        window.location.reload();

        return true;
    }
}
/* Siparis TR 7.2 */
