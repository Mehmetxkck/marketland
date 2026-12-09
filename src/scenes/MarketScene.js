import Phaser from 'phaser';

import { GameConfig } from '../config/GameConfig.js';

import MarketFloor from '../world/MarketFloor.js';
import MarketWalls from '../world/MarketWalls.js';

import EconomySystem from '../systems/EconomySystem.js';
import PlacementSystem from '../systems/PlacementSystem.js';

import ShopUI from '../ui/ShopUI.js';

import CustomerSystem from '../systems/CustomerSystem.js';

export default class MarketScene extends Phaser.Scene {
    constructor() {
        super('MarketScene');
    }

    create() {
        this.cameras.main.setBackgroundColor(
            GameConfig.colors.background
        );

        this.floor = new MarketFloor(this);
        this.walls = new MarketWalls(this);

        this.floor.graphics.setDepth(-2);
        this.walls.graphics.setDepth(-1);

        this.economy = new EconomySystem();

        this.placement = new PlacementSystem(
            this,
            this.economy
        );

        this.shop = new ShopUI(this.placement);

        this.customerSystem = new CustomerSystem(
            this,
            this.placement,
            this.economy
        );

        this.cameras.main.centerOn(32, 150);

        this.setupCameraControls();
    }

    setupCameraControls() {
        const camera = this.cameras.main;

        this.input.on('pointermove', (pointer) => {
            if (!pointer.isDown) return;

            if (this.placement.selectedType) return;

            camera.scrollX -=
                (pointer.x - pointer.prevPosition.x)
                / camera.zoom;

            camera.scrollY -=
                (pointer.y - pointer.prevPosition.y)
                / camera.zoom;
        });

        this.input.on(
            'wheel',
            (pointer, objects, dx, dy) => {
                const zoom = Phaser.Math.Clamp(
                    camera.zoom - dy * 0.001,
                    GameConfig.minZoom,
                    GameConfig.maxZoom
                );

                camera.setZoom(zoom);
            }
        );
    }
}