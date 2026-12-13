import {pixel994} from '../visuals/ShelfHints99.js';
import {open993} from '../visuals/Online993.js';
import Phaser from 'phaser';

import { GameConfig } from '../config/GameConfig.js';

import MarketFloor from '../world/MarketFloor.js';
import MarketWalls from '../world/MarketWalls.js';

import EconomySystem from '../systems/EconomySystem.js';
import PlacementSystem from '../systems/PlacementSystem.js';
import CustomerSystem from '../systems/CustomerSystem.js';
import InventorySystem from '../systems/InventorySystem.js';
import DeliverySystem from '../systems/DeliverySystem.js';
import BuildSystem from '../systems/BuildSystem.js';
import LuxurySystem from '../systems/LuxurySystem.js';
import ShopperCardSystem from '../systems/ShopperCardSystem.js';
import CheckoutSystem from '../systems/CheckoutSystem.js';
import AttractionSystem from '../systems/AttractionSystem.js';
import SatisfactionSystem from '../systems/SatisfactionSystem.js';
import SecuritySystem from '../systems/SecuritySystem.js';
import CleaningSystem from '../systems/CleaningSystem.js';
import DeliveryCardSystem from '../systems/DeliveryCardSystem.js';

import ShopUI from '../ui/ShopUI.js';
import ProductUI from '../ui/ProductUI.js';
import BuildUI from '../ui/BuildUI.js';
import DecorationUI from '../ui/DecorationUI.js';

import { toGrid } from '../utils/Isometric.js';
import { ProductData } from '../data/ProductData.js';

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

        this.inventory = new InventorySystem();

        this.placement = new PlacementSystem(
            this,
            this.economy
        );

        this.delivery = new DeliverySystem(
            this,
            this.economy,
            this.inventory
        );

        this.shop = new ShopUI(
            this.placement
        );

        this.productUI = new ProductUI(
            this.inventory,
            this.delivery,
            this.economy
        );

        this.customerSystem = new CustomerSystem(
            this,
            this.placement,
            this.economy
        );

        this.buildSystem =
            new BuildSystem(this);

        this.buildUI =
            new BuildUI(this.buildSystem);

        this.luxurySystem =
            new LuxurySystem(this);

        this.decorationUI =
            new DecorationUI(this);

        this.shopperCardSystem =
            new ShopperCardSystem(this);

        this.checkoutSystem =
            new CheckoutSystem(this);

        this.attractionSystem =
            new AttractionSystem(this);

        this.satisfactionSystem =
            new SatisfactionSystem(this);

        this.securitySystem =
            new SecuritySystem(this);

        this.cleaningSystem =
            new CleaningSystem(this);

        this.deliveryCardSystem =
            new DeliveryCardSystem(this);

        this.setupPlacementRules();

        this.setupMenuControls();

        this.cameras.main.centerOn(
            32,
            150
        );

        this.setupCameraControls();

        this.setupProductControls();

        this.time.addEvent({
            delay: 500,

            loop: true,

            callback: () => {
                if (
                    !this.productUI.panel.classList
                        .contains('hidden')
                ) {
                    this.productUI.refresh();
                }

                if (
                    !this.decorationUI.panel.classList
                        .contains('hidden')
                ) {
                    this.decorationUI.refresh();
                }

                if(!this.buildUI.panel.querySelector('.show95'))this.buildUI.refresh();
            }
        });
    }

    closeExtraPanels() {
        this.checkoutSystem.ui.close();

        this.attractionSystem.ui.close();

        this.satisfactionSystem.close();

        this.securitySystem.close();

        this.cleaningSystem.close();

        this.deliveryCardSystem.close();
    }

    setupPlacementRules() {
        const originalCanPlace =
            this.placement.canPlace.bind(
                this.placement
            );

        this.placement.canPlace = (x, y) => {
            if (this.buildSystem.pending) {
                return false;
            }

            if (!originalCanPlace(x, y)) {
                return false;
            }

            const { width, height } =
                this.placement.getSize();

            const entrance =
                this.customerSystem.entrance;

            if (
                entrance.x >= x &&
                entrance.x < x + width &&
                entrance.y >= y &&
                entrance.y < y + height
            ) {
                return false;
            }

            return true;
        };

        const originalSelect =
            this.placement.select.bind(
                this.placement
            );

        this.placement.select = type => {
            if (this.buildSystem.pending) {
                this.showMessage(
                    'Wait for customers to leave.'
                );

                return;
            }

            this.productUI.close();

            this.decorationUI.close();

            this.closeExtraPanels();

            this.shopperCardSystem
                .cancelSelection();

            this.shopperCardSystem
                .ui.closeCustomer();

            if (this.buildSystem.active) {
                this.buildSystem.clearSelection();
            }

            originalSelect(type);
        };
    }

    setupMenuControls() {
        document.querySelector('#shop-button')
            .addEventListener('click', () => {
                this.productUI.close();

                this.decorationUI.close();

                this.closeExtraPanels();

                document.querySelector('#build-panel')
                    ?.classList.add('hidden');
            });

        document.querySelector('#products-button')
            .addEventListener('click', () => {
                this.decorationUI.close();

                this.closeExtraPanels();

                document.querySelector('#build-panel')
                    ?.classList.add('hidden');

                this.placement.cancel();
            });

        document.querySelector('#build-button')
            .addEventListener('click', () => {
                this.productUI.close();

                this.decorationUI.close();

                this.closeExtraPanels();

                this.shopperCardSystem
                    .cancelSelection();

                this.shopperCardSystem
                    .ui.closeCustomer();
            });

        document.querySelector('#luxury-points')
            ?.addEventListener('click', () => {
                this.closeExtraPanels();

                this.shopperCardSystem
                    .cancelSelection();

                this.shopperCardSystem
                    .ui.closeCustomer();
            });

        document.querySelector('#shopper-card-button')
            ?.addEventListener('click', () => {
                this.closeExtraPanels();
            });

        document.querySelector('#satisfaction-button')
            ?.addEventListener('click', () => {
                this.securitySystem.close();

                this.cleaningSystem.close();

                this.deliveryCardSystem.close();
            });

        document.querySelector('#security-button')
            ?.addEventListener('click', () => {
                this.cleaningSystem.close();

                this.deliveryCardSystem.close();
            });

        document.querySelector('#cleaning-button')
            ?.addEventListener('click', () => {
                this.deliveryCardSystem.close();
            });
    }

    setupCameraControls() {
        const camera = this.cameras.main;

        this.input.on(
            'pointermove',
            pointer => {
                if (!pointer.isDown) return;
                if(this.floorTilePlacement?.active || this.wallpaperPlacement?.active)return;

                if (
                    this.placement.selectedType
                ) {
                    return;
                }

                if (this.buildSystem.moving) {
                    return;
                }

                if (
                    this.shopperCardSystem.active ||
                    this.deliveryCardSystem.activeCard
                ) {
                    return;
                }

                camera.scrollX -= (
                    pointer.x -
                    pointer.prevPosition.x
                ) / camera.zoom;

                camera.scrollY -= (
                    pointer.y -
                    pointer.prevPosition.y
                ) / camera.zoom;
            }
        );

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

    setupProductControls() {
        let startX = 0;

        let startY = 0;

        let wasPlacing = false;

        let wasUsingDeliveryCard = false;

        this.game.canvas.addEventListener(
            'pointerdown',
            () => {
                wasPlacing = Boolean(
                    this.placement.selectedType
                );

                wasUsingDeliveryCard = Boolean(
                    this.deliveryCardSystem.activeCard
                );
            },
            true
        );

        this.input.on(
            'pointerdown',
            pointer => {
                startX = pointer.x;

                startY = pointer.y;
            }
        );

        this.input.on(
            'pointerup',
            pointer => {
                if (
                    this.buildSystem.active ||
                    this.buildSystem.pending
                ) {
                    return;
                }

                if (
                    wasPlacing ||
                    wasUsingDeliveryCard ||
                    this.placement.selectedType ||
                    this.shopperCardSystem.active ||
                    this.deliveryCardSystem.activeCard
                ) {
                    return;
                }

                if (pointer.button !== 0) {
                    return;
                }

                const distance = Math.hypot(
                    pointer.x - startX,
                    pointer.y - startY
                );

                if (distance > 8) return;

                this.satisfactionSystem.close();

                this.securitySystem.close();

                this.cleaningSystem.close();

                this.deliveryCardSystem
                    .ui.closePanel();

                const point993=this.cameras.main.getWorldPoint(pointer.x,pointer.y);
                if(!this.classicWarehouseUI?.pickKey&&!this.orderMarker99?.(point993)){
                    const front=this.placement.items.filter(f=>{
                        const spr=f.kiosk993||f.originalShelfSprite;
                        if(!spr?.visible||!spr.getBounds().contains(point993.x,point993.y))return false;
                        return pixel994(spr,point993);
                    }).sort((a,b)=>(b.kiosk993||b.originalShelfSprite).depth-(a.kiosk993||a.originalShelfSprite).depth)[0];
                    if(front?.kiosk993){open993(this.ecommerceSystem,front);return}
                }
                const clickedCustomer =
                    this.shopperCardSystem
                        .findCustomerAt(pointer);

                if (clickedCustomer) {
                    this.checkoutSystem.ui.close();

                    this.attractionSystem.ui.close();

                    if (clickedCustomer.isCaught) {
                        this.shopperCardSystem
                            .ui.closeCustomer();
                    }

                    return;
                }

                const world =
                    this.cameras.main.getWorldPoint(
                        pointer.x,
                        pointer.y
                    );

                const grid = toGrid(
                    world.x,
                    world.y
                );

                const clickedShelf = this.orderMarker99?.(world) || this.placement.items
                    .filter(furniture => {
                        const sprite = furniture.originalShelfSprite;

                        return (
                            ProductData[furniture.type] &&
                            sprite?.visible &&
                            pixel994(sprite,world)
                        );
                    })
                    .sort((a, b) =>
                        b.originalShelfSprite.depth -
                        a.originalShelfSprite.depth
                    )[0];

                const item =
                    clickedShelf ||
                    this.placement.items.find(
                        furniture =>
                            grid.x >= furniture.gridX &&
                            grid.x <
                            furniture.gridX +
                            furniture.width &&
                            grid.y >= furniture.gridY &&
                            grid.y <
                            furniture.gridY +
                            furniture.height
                    );

                if (!item) return;

                if (this.classicWarehouseUI?.selectWarehouseStand(item)) return;
                if(item.kiosk993){open993(this.ecommerceSystem,item);return}

                if (item.type === 'checkout') {
                    this.attractionSystem.ui.close();

                    this.checkoutSystem.syncCashiers();

                    this.checkoutSystem.ui.selectedCashier =
                        this.checkoutSystem.cashiers.get(
                            item
                        );

                    if (
                        this.checkoutSystem.ui.panel
                            .classList.contains('hidden')
                    ) {
                        this.checkoutSystem.ui.toggle();
                    } else {
                        this.checkoutSystem.ui.refresh();
                    }

                    return;
                }

                if (!ProductData[item.type]) {
                    return;
                }

                this.checkoutSystem.ui.close();

                this.attractionSystem.ui.close();

                this.decorationUI.close();

                this.shopperCardSystem
                    .ui.closeCustomer();

                this.productUI.openForFurniture(
                    item
                );
            }
        );
    }

    showMessage(message) {
        const notification =
            document.createElement('div');

        notification.className =
            'delivery-notification';

        notification.textContent = message;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 2500);
    }
}