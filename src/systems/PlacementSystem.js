import { shelfLimit } from './ShelfLimit117.js';
// ML10.15

// ML10.12

// ML10.2

// ML10.0

// ML998

import { drawCheckoutOutline } from './CheckoutGeometry.js';
import ECommerceMachine from '../entities/ECommerceMachine.js';
import Attraction from '../entities/Attraction.js';
import { AttractionData } from '../data/AttractionData.js';
import { recordDecorationSpending, isDecoration } from './DecorationSpending.js';
import { GameConfig } from '../config/GameConfig.js';
import { BuildConfig } from '../config/BuildConfig.js';
import { FurnitureData } from '../data/FurnitureData.js';

import { toIso, toGrid } from '../utils/Isometric.js';

import Furniture from '../entities/Furniture.js';
import BuildRules from './BuildRules.js';

export default class PlacementSystem {
    constructor(scene, economy) {
        this.scene = scene;
        this.economy = economy;

        this.items = [];

        this.selectedType = null;
        this.rotation = 0;

        this.rules = new BuildRules(scene);

        this.preview = scene.add.graphics();

        this.preview.setDepth(100000);

        this.setupInput();
    }

    setupInput() {
        this.scene.input.on(
            'pointermove',
            pointer => {
                if (
                    this.scene.wallEditor?.active ||
                    this.scene.wallpaperPlacement?.active ||
                    this.scene.wallDecorationPlacement?.active ||
                    this.scene.floorTilePlacement?.active
                ) return;
                if (!this.selectedType) return;

                const grid = this.getGrid(pointer);

                this.drawPreview(
                    grid.x,
                    grid.y
                );
            }
        );

        this.scene.input.on(
            'pointerdown',
            pointer => {
                if (
                    this.scene.wallEditor?.active ||
                    this.scene.wallpaperPlacement?.active ||
                    this.scene.wallDecorationPlacement?.active ||
                    this.scene.floorTilePlacement?.active
                ) return;
                if (!this.selectedType) return;
                if (pointer.button !== 0) return;

                const grid = this.getGrid(pointer);

                this.place(
                    grid.x,
                    grid.y
                );
            }
        );

        this.scene.input.keyboard.on(
            'keydown-R',
            () => {
                if (!this.selectedType) return;

                this.rotation = (
                    this.rotation + 1
                ) % 4;

                const grid = this.getGrid(
                    this.scene.input.activePointer
                );

                this.drawPreview(
                    grid.x,
                    grid.y
                );
            }
        );

        this.scene.input.keyboard.on(
            'keydown-ESC',
            () => this.cancel()
        );
    }

    getGrid(pointer) {
        const world =
            this.scene.cameras.main.getWorldPoint(
                pointer.x,
                pointer.y
            );

        return toGrid(
            world.x,
            world.y
        );
    }

    select(type) {
        const slots = shelfLimit(type, this.items, this.economy.level);
        if (slots && this.economy.level < 2 && !this.selectingStored118) {
            this.cancel();
            this.scene.showMessage('Yeni reyon eklemek için 2. seviyeye ulaşmalısın.');
            return false;
        }
        if (slots?.full) {
            this.cancel();
            this.scene.showMessage('Reyon sınırı dolu. Yeni hak ' + slots.next + '. seviyede açılır.');
            return false;
        }
        this.inventorySelection = false;
        if (
            !Object.hasOwn(
                FurnitureData,
                type
            )
        ) {
            return false;
        }

        if (this.scene.buildSystem?.pending) {
            return false;
        }

        this.selectedType = type;
        this.rotation = 0;

        const grid = this.getGrid(
            this.scene.input.activePointer
        );

        this.drawPreview(
            grid.x,
            grid.y
        );

        return true;
    }

    getSize() {
        const data =
            FurnitureData[this.selectedType];

        if (!data) {
            return {
                width: 0,
                height: 0
            };
        }

        return {
            width: this.rotation % 2 === 0
                ? data.width
                : data.height,

            height: this.rotation % 2 === 0
                ? data.height
                : data.width
        };
    }

    isOccupied(x, y) {
        return this.items.some(
            item =>
                x >= item.gridX &&
                x < item.gridX + item.width &&
                y >= item.gridY &&
                y < item.gridY + item.height
        );
    }

    getItemAt(x, y) {
        return this.items.find(
            item =>
                x >= item.gridX &&
                x < item.gridX + item.width &&
                y >= item.gridY &&
                y < item.gridY + item.height
        ) ?? null;
    }

    canPlace(x, y) {
        const slots = this.items && shelfLimit(this.selectedType, this.items, this.economy.level);
        if (slots && (slots.full || (!this.inventorySelection && this.economy.level < 2))) return false;
        if(this.selectedType==='ecommerce'&&(!this.inventorySelection||this.items.some(f=>f.type==='ecommerce')))return false;
        if (!this.selectedType) {
            return false;
        }

        const data =
            FurnitureData[this.selectedType];

        if (!data) return false;

        if (
            this.scene.buildSystem?.pending
        ) {
            return false;
        }

        const customers =
            this.scene.customerSystem
                ?.customers ?? [];

        if (customers.length > 0) {
            return false;
        }

        if (
            !this.inventorySelection && !this.economy.canAfford(
                data.price
            )
        ) {
            return false;
        }

        if (
            (!this.inventorySelection || data.boost10) && this.economy.level <
            (data.requiredLevel ?? 1)
        ) {
            return false;
        }

        const {
            width,
            height
        } = this.getSize();

        return this.rules.canPlace(
            x,
            y,
            width,
            height
        );
    }

    drawPreview(x, y) {
        this.preview.clear();

        if (!this.selectedType) return;

        const {
            width,
            height
        } = this.getSize();

        const valid = this.canPlace(x, y);

        const color = valid
            ? BuildConfig.colors.validPlacement
            : BuildConfig.colors.invalidPlacement;

        if (this.selectedType === 'checkout' || FurnitureData[this.selectedType]?.checkoutModel998) {
            drawCheckoutOutline(this.preview,x,y,this.rotation,color,.35);
            return;
        }

        const points = [
            toIso(x, y),

            toIso(
                x + width,
                y
            ),

            toIso(
                x + width,
                y + height
            ),

            toIso(
                x,
                y + height
            )
        ];

        this.preview.fillStyle(
            color,
            0.35
        );

        this.preview.lineStyle(
            3,
            color,
            1
        );

        this.preview.fillPoints(
            points,
            true
        );

        this.preview.strokePoints(
            points,
            true
        );

        this.preview.lineStyle(
            1,
            color,
            0.6
        );

        for (
            let dx = 1;
            dx < width;
            dx++
        ) {
            const start = toIso(
                x + dx,
                y
            );

            const end = toIso(
                x + dx,
                y + height
            );

            this.preview.lineBetween(
                start.x,
                start.y,
                end.x,
                end.y
            );
        }

        for (
            let dy = 1;
            dy < height;
            dy++
        ) {
            const start = toIso(
                x,
                y + dy
            );

            const end = toIso(
                x + width,
                y + dy
            );

            this.preview.lineBetween(
                start.x,
                start.y,
                end.x,
                end.y
            );
        }
    }

    place(x, y) {
        if (this.inventorySelection) return this.placeStored(x, y);
        if (!this.canPlace(x, y)) {
            return false;
        }

        const type = this.selectedType;

        const data = FurnitureData[type];

        if (
            !this.economy.spend(
                data.price
            )
        ) {
            return false;
        }

        let item;

        try {
            item = new Furniture(
                this.scene,
                type,
                x,
                y,
                this.rotation
            );

        } catch (error) {
            this.economy.earn(
                data.price
            );

            console.error(
                'Furniture placement failed:',
                error
            );

            this.scene.showMessage(
                'Eşya yerleştirilemedi.'
            );

            return false;
        }

        this.items.push(item);

        if(item.power10)this.scene.saveSystem?.save(false);
        if (isDecoration(type, data)) {
            recordDecorationSpending(
                this.economy,
                data.price
            );
        }

        this.economy.addXP(
            BuildConfig.furniture.placementXP
        );

        this.cancel();

        return true;
    }

    selectStored(type) {
        if (!this.scene.buildSystem.active || !this.scene.furnitureInventory?.has(type)) return false;
        const data=FurnitureData[type];
        if(data?.boost10 && this.economy.level<data.requiredLevel)return false;
        this.selectingStored118 = true;
        try { this.select(type); } finally { this.selectingStored118 = false; }
        if (this.selectedType !== type) return false;
        this.inventorySelection = true;
        const grid = this.getGrid(this.scene.input.activePointer);
        this.drawPreview(grid.x, grid.y);
        return true;
    }

    placeStored(x, y) {
        const type = this.selectedType;
        const inventory = this.scene.furnitureInventory;
        if (!this.inventorySelection || !this.scene.buildSystem.active || !this.canPlace(x, y) || !inventory.has(type)) return false;
        let item;
        try {
            item = type === 'ecommerce'
                ? new ECommerceMachine(this.scene, x, y, this.rotation)
                : Object.hasOwn(AttractionData, type)
                    ? new Attraction(this.scene, type, x, y, this.rotation)
                    : new Furniture(this.scene, type, x, y, this.rotation);
        } catch (error) {
            console.error('Stored furniture placement failed', error);
            return false;
        }
        if (!inventory.remove(type)) { item.destroy(); return false; }
        const packed=this.scene.packed102?.[type]?.shift();
        if(packed){
            item.loads=packed.loads;item.totalUses=packed.uses;item.totalRevenue=packed.revenue;
            item.chargedUntil=this.scene.time.now+packed.charge;item.draw();
        }
        if(item.power10){
            item.power10=this.scene.stored10?.[type]?.shift()??{until:0,next:0};
            item.draw();
        }
        this.items.push(item);
        this.cancel();
        this.scene.luxurySystem?.update?.();
        this.scene.saveSystem?.save(false);
        const ui=this.scene.buildUI;
        if(ui && this.scene.buildSystem.active){
            ui.panel?.classList.remove('hidden');
            ui.refresh?.();
        }
        this.scene.showMessage('Envanterdeki eşya yerleştirildi!');
        return true;
    }

    cancel() {
        this.inventorySelection = false;
        this.selectedType = null;

        this.preview.clear();
    }
}
