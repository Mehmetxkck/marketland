// ML10.2

// ML10.0

// ML999

// ML998

import { drawCheckoutOutline } from './CheckoutGeometry.js';
import BuildRules from './BuildRules.js';
import { FurnitureData } from '../data/FurnitureData.js';
import { getEntrance } from '../utils/Isometric.js';
import { GameConfig } from '../config/GameConfig.js';
import { ProductData } from '../data/ProductData.js';
import { toIso, toGrid } from '../utils/Isometric.js';

export default class BuildSystem {
    constructor(scene) {
        this.scene = scene;
        this.placement = scene.placement;
        this.economy = scene.economy;
        this.customers = scene.customerSystem;

        this.active = false;
        this.pending = false;
        this.selected = null;
        this.moving = false;

        this.expansionCount = 0;
        this.maxMapSize = 30;

        this.highlight = scene.add.graphics();
        this.highlight.setDepth(150000);

        this.listeners = new Set();

        this.setupCustomerControl();
        this.setupInput();
    }

    setupCustomerControl() {
        const originalSpawn =
            this.customers.spawnCustomer.bind(
                this.customers
            );

        this.customers.spawnCustomer = () => {
            if (this.active || this.pending) return;

            originalSpawn();
        };

        this.scene.time.addEvent({
            delay: 250,
            loop: true,

            callback: () => {
                if (
                    this.pending &&
                    this.customers.customers.length === 0
                ) {
                    this.activate();
                }
            }
        });
    }

    requestBuildMode() {
        if (this.active || this.pending) return;

        this.placement.cancel();

        if (this.customers.customers.length > 0) {
            this.pending = true;

            this.scene.showMessage(
                'Müşterilerin çıkması bekleniyor...'
            );

            this.notify();
            return;
        }

        this.activate();
    }

    activate() {
        this.pending = false;
        this.active = true;

        this.scene.showMessage(
            'İnşa modu açıldı!'
        );

        this.notify();
    }

    finishBuildMode() {
        this.active = false;
        this.pending = false;
        this.moving = false;
        this.selected = null;

        this.placement.cancel();
        this.highlight.clear();

        this.scene.showMessage(
            'Market açıldı!'
        );

        this.notify();
    }

    setupInput() {
        let startX = 0;
        let startY = 0;
        let wasPlacing = false;

        this.scene.game.canvas.addEventListener(
            'pointerdown',
            () => {
                wasPlacing = Boolean(
                    this.placement.selectedType
                );
            },
            true
        );

        this.scene.input.on('pointerdown', pointer => {
            startX = pointer.x;
            startY = pointer.y;
        });

        this.scene.input.on('pointerup', pointer => {
            if (
                    this.scene.wallEditor?.active ||
                    this.scene.wallpaperPlacement?.active ||
                    this.scene.wallDecorationPlacement?.active ||
                    this.scene.floorTilePlacement?.active
                ) return;
            if (!this.active) return;
            if (wasPlacing) return;
            if (pointer.button !== 0) return;

            const distance = Math.hypot(
                pointer.x - startX,
                pointer.y - startY
            );

            if (distance > 8) return;

            const grid = this.getGrid(pointer);

            if (this.moving && this.selected) {
                this.moveSelected(grid.x, grid.y);
                return;
            }


            this.selectAt(grid.x, grid.y);
        });

        this.scene.input.on('pointermove', pointer => {
            if (!this.active || !this.moving) return;
            if (!this.selected) return;

            const grid = this.getGrid(pointer);

            const valid = this.canFit(
                this.selected,
                grid.x,
                grid.y,
                this.selected.rotation
            );

            this.drawHighlight(
                grid.x,
                grid.y,
                this.selected.width,
                this.selected.height,
                valid ? 0x43e65d : 0xff4141
            );
        });

        this.scene.input.keyboard.on('keydown-R', () => {
            if (!this.active || !this.selected) return;
            if (this.placement.selectedType) return;

            this.rotateSelected();
        });

        this.scene.input.keyboard.on('keydown-ESC', () => {
            if (!this.active) return;

            this.clearSelection();
        });
    }

    getGrid(pointer) {
        const world =
            this.scene.cameras.main.getWorldPoint(
                pointer.x,
                pointer.y
            );

        return toGrid(world.x, world.y);
    }

    selectAt(x, y) {
        this.selected = this.placement.items.find(item =>
            x >= item.gridX &&
            x < item.gridX + item.width &&
            y >= item.gridY &&
            y < item.gridY + item.height
        ) ?? null;

        this.moving = false;

        this.refreshHighlight();
        this.notify();
    }

    clearSelection() {
        this.selected = null;
        this.moving = false;

        this.highlight.clear();

        this.notify();
    }

    refreshHighlight() {
        this.highlight.clear();

        if (!this.selected) return;

        this.drawHighlight(
            this.selected.gridX,
            this.selected.gridY,
            this.selected.width,
            this.selected.height,
            0xffdc43
        );
    }

    drawHighlight(x, y, width, height, color) {
        this.highlight.clear();
        if (this.selected?.type === 'checkout') {
            drawCheckoutOutline(this.highlight,x,y,this.selected.rotation,color);
            return;
        }

        const points = [
            toIso(x, y),
            toIso(x + width, y),
            toIso(x + width, y + height),
            toIso(x, y + height)
        ];

        this.highlight.fillStyle(color, 0.25);
        this.highlight.lineStyle(3, color, 1);

        this.highlight.fillPoints(points, true);
        this.highlight.strokePoints(points, true);
    }

    canFit(item, x, y, rotation) {
        const width = rotation % 2 === 0
            ? item.data.width
            : item.data.height;

        const height = rotation % 2 === 0
            ? item.data.height
            : item.data.width;

        if (
            x < 0 ||
            y < 0 ||
            x + width > GameConfig.mapWidth ||
            y + height > GameConfig.mapHeight
        ) {
            return false;
        }

        for (let dx = 0; dx < width; dx++) {
            for (let dy = 0; dy < height; dy++) {
                const tileX = x + dx;
                const tileY = y + dy;

                if (
                    tileX === this.customers.entrance.x &&
                    tileY === this.customers.entrance.y
                ) {
                    return false;
                }

                const occupied =
                    this.placement.items.some(other =>
                        other !== item &&
                        tileX >= other.gridX &&
                        tileX < other.gridX + other.width &&
                        tileY >= other.gridY &&
                        tileY < other.gridY + other.height
                    );

                if (occupied) return false;
            }
        }

        return true;
    }

    startMove() {
        if (!this.active || !this.selected) return;

        this.placement.cancel();
        this.moving = true;

        this.scene.showMessage(
            'Yeni bir konuma tıkla.'
        );

        this.notify();
    }

    moveSelected(x, y) {
        if (!this.active || !this.selected) return;

        const item = this.selected;

        if (!this.canFit(item, x, y, item.rotation)) {
            this.scene.showMessage(
                'Buraya yerleştiremezsin!'
            );

            return;
        }

        item.gridX = x;
        item.gridY = y;

        item.draw();

        this.moving = false;

        this.refreshHighlight();
        this.notify();

        this.scene.showMessage(
            'Eşya taşındı!'
        );
    }

    rotateSelected() {
        if (!this.active || !this.selected) return;

        const item = this.selected;

        const rotation = (item.rotation + 1) % 4;

        if (
            !this.canFit(
                item,
                item.gridX,
                item.gridY,
                rotation
            )
        ) {
            this.scene.showMessage(
                'Döndürmek için yeterli alan yok!'
            );

            return;
        }

        item.rotation = rotation;

        item.width = rotation % 2 === 0
            ? item.data.width
            : item.data.height;

        item.height = rotation % 2 === 0
            ? item.data.height
            : item.data.width;

        item.draw();

        this.refreshHighlight();
        this.notify();
    }

    storeSelected() {
        const item = this.selected;
        const storage = this.scene.furnitureInventory;
        if (!this.active || this.moving || !item || !storage) return false;
        if (!Object.hasOwn(FurnitureData, item.type) || !new BuildRules(this.scene).canSell(item) || this.scene.checkoutSystem?.cashiers.get(item)?.busy) {
            this.scene.showMessage('Bu eşya şu an envantere kaldırılamıyor.');
            return false;
        }
        const stock = item.stock || 0;
        const inventory = this.scene.inventory;
        const key = inventory.getFurnitureStorageKey(item);
        if (stock > 0 && inventory.getAvailableSpace(key) < stock) {
            this.scene.showMessage('Depoda yeterli alan yok!');
            return false;
        }
        if (!storage.add(item.checkoutModel998 ?? item.type)) return false;
        if (stock > 0 && !inventory.addStock(key, stock)) {
            storage.remove(item.checkoutModel998 ?? item.type);
            return false;
        }
        if(['coinop','attraction'].includes(item.data.category)){
            const bag=this.scene.packed102??={};
            (bag[item.type]??=[]).push({loads:item.loads,uses:item.totalUses,revenue:item.totalRevenue,
                charge:Math.max(0,(item.chargedUntil||0)-this.scene.time.now)});
        }
        if(item.power10){
            const saved=this.scene.stored10??={};
            (saved[item.type]??=[]).push({...item.power10});
        }
        this.placement.items = this.placement.items.filter(furniture => furniture !== item);
        item.destroy();
        this.clearSelection();
        this.scene.luxurySystem?.update();
        this.scene.productUI?.refresh();
        this.scene.saveSystem?.save(false);
        this.scene.showMessage('Eşya envantere kaldırıldı!');
        return true;
    }

    getSellPrice() {
        if (!this.selected) return 0;
        if(this.selected.data.boost10)return this.selected.data.price;
        return Math.floor(
            this.selected.data.price * 0.5
        );
    }

    sellSelected() { return false; }

    getExpansionCost() {
        return Math.floor(
            1500 * Math.pow(1.6, this.expansionCount)
        );
    }

    expand(direction) {
        if (!this.active) return;

        if (
            direction !== 'width' &&
            direction !== 'height'
        ) {
            return;
        }

        const newWidth = GameConfig.mapWidth +
            (direction === 'width' ? 2 : 0);

        const newHeight = GameConfig.mapHeight +
            (direction === 'height' ? 2 : 0);

        if (
            newWidth > this.maxMapSize ||
            newHeight > this.maxMapSize
        ) {
            this.scene.showMessage(
                'Market en büyük boyutuna ulaştı!'
            );

            return;
        }

        const cost = this.getExpansionCost();

        if (!this.economy.spend(cost)) {
            this.scene.showMessage(
                'Yeterli jeton yok!'
            );

            return;
        }

        GameConfig.mapWidth = newWidth;
        GameConfig.mapHeight = newHeight;

        this.customers.entrance = getEntrance();

        this.scene.floor.draw();
        this.scene.walls.graphics.clear();
        this.scene.walls.draw();

        this.expansionCount++;

        this.economy.addXP(50);

        this.scene.productUI.refresh();

        this.notify();

        this.scene.showMessage(
            `Market genişletildi! ${newWidth / 2} × ${newHeight / 2}`
        );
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








