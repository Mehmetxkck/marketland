import { GameConfig } from '../config/GameConfig.js';
import { FurnitureData } from '../data/FurnitureData.js';
import { toIso, toGrid } from '../utils/Isometric.js';
import Furniture from '../entities/Furniture.js';

export default class PlacementSystem {
    constructor(scene, economy) {
        this.scene = scene;
        this.economy = economy;

        this.items = [];
        this.selectedType = null;
        this.rotation = 0;

        this.preview = scene.add.graphics();
        this.preview.setDepth(100000);

        this.setupInput();
    }

    setupInput() {
        this.scene.input.on('pointermove', (pointer) => {
            if (!this.selectedType) return;

            const grid = this.getGrid(pointer);

            this.drawPreview(grid.x, grid.y);
        });

        this.scene.input.on('pointerdown', (pointer) => {
            if (!this.selectedType) return;
            if (pointer.button !== 0) return;

            const grid = this.getGrid(pointer);

            this.place(grid.x, grid.y);
        });

        this.scene.input.keyboard.on('keydown-R', () => {
            if (!this.selectedType) return;

            this.rotation = (this.rotation + 1) % 2;

            const grid = this.getGrid(
                this.scene.input.activePointer
            );

            this.drawPreview(grid.x, grid.y);
        });

        this.scene.input.keyboard.on('keydown-ESC', () => {
            this.cancel();
        });
    }

    getGrid(pointer) {
        const world = this.scene.cameras.main.getWorldPoint(
            pointer.x,
            pointer.y
        );

        return toGrid(world.x, world.y);
    }

    select(type) {
        if (!FurnitureData[type]) return;

        this.selectedType = type;
        this.rotation = 0;

        const grid = this.getGrid(
            this.scene.input.activePointer
        );

        this.drawPreview(grid.x, grid.y);
    }

    getSize() {
        const data = FurnitureData[this.selectedType];

        return {
            width: this.rotation === 0
                ? data.width : data.height,

            height: this.rotation === 0
                ? data.height : data.width
        };
    }

    isOccupied(x, y) {
        return this.items.some(item =>
            x >= item.gridX &&
            x < item.gridX + item.width &&
            y >= item.gridY &&
            y < item.gridY + item.height
        );
    }

    canPlace(x, y) {
        const { width, height } = this.getSize();

        if (
            x < 0 || y < 0 ||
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
                    tileX === 6 &&
                    tileY === GameConfig.mapHeight - 1
                ) {
                    return false;
                }

                if (this.isOccupied(tileX, tileY)) {
                    return false;
                }

                const customers =
                    this.scene.customerSystem?.customers ?? [];

                if (customers.length > 0) {
                    return false;
                }
            }
        }

        return this.economy.canAfford(
            FurnitureData[this.selectedType].price
        );
    }

    drawPreview(x, y) {
        this.preview.clear();

        const { width, height } = this.getSize();

        const valid = this.canPlace(x, y);
        const color = valid ? 0x43e65d : 0xff4141;

        const points = [
            toIso(x, y),
            toIso(x + width, y),
            toIso(x + width, y + height),
            toIso(x, y + height)
        ];

        this.preview.fillStyle(color, 0.45);
        this.preview.lineStyle(3, color, 1);

        this.preview.beginPath();

        this.preview.moveTo(
            points[0].x,
            points[0].y
        );

        points.slice(1).forEach(point => {
            this.preview.lineTo(point.x, point.y);
        });

        this.preview.closePath();
        this.preview.fillPath();
        this.preview.strokePath();
    }

    place(x, y) {
        if (!this.canPlace(x, y)) return;

        const data = FurnitureData[this.selectedType];

        if (!this.economy.spend(data.price)) return;

        const item = new Furniture(
            this.scene,
            this.selectedType,
            x,
            y,
            this.rotation
        );

        this.items.push(item);

        this.economy.addXP(10);

        this.cancel();
    }

    cancel() {
        this.selectedType = null;
        this.preview.clear();
    }
}