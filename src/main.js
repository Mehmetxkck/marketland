// ML10.16

// ML10.13
import {enableApp} from './visuals/App113.js';
// ML10.12

// ML10.11

// ML10.10
import {apply110} from './config/Play110.js';
// ML10.9
import {apply109} from './config/Play109.js';
// ML10.8
import {balance108} from './config/Play108.js';
import {ProductCatalog} from './data/ProductCatalog.js';
// ML10.7
import {balance107} from './config/Play107.js';
// ML10.6
import {install106} from './visuals/Hud106.js';
import {FurnitureData as items106} from './data/FurnitureData.js';
import {AttractionData as fun106} from './data/AttractionData.js';
// ML10.2
import {preload102} from './config/Surfaces102.js';
// ML10.0
import {preload10,start10} from './visuals/Gadgets10.js';
import {preloadShelfHints99,installShelfHints99} from './visuals/ShelfHints99.js';
import './visuals/ShelfHints99.css';
import {installBrush98} from './ui/Decor98.js';

import '@fontsource/fredoka/500.css';
import '@fontsource/fredoka/600.css';
import '@fontsource/fredoka/700.css';
import FurnitureInventory from './systems/FurnitureInventory.js';
import { installClassicSettings } from './visuals/ClassicSettingsPanel.js';






import {
    preloadWallModels
} from './visuals/WallModelAssets.js';

import {
    installWallModels
} from './visuals/WallModelIntegration.js';

import {
    preloadCityBackground
} from './visuals/CityBackground.js';

import {
    preloadFloorTiles
} from './visuals/FloorTileAssets.js';

import FloorTilePlacement from './visuals/FloorTilePlacement.js';

import {
    preloadWallDecorations
} from './visuals/WallDecorationAssets.js';

import WallDecorationPlacement from './visuals/WallDecorationPlacement.js';
import {
    installWallDecorationIntegration
} from './visuals/WallDecorationIntegration.js';

import WallpaperPlacement from './visuals/WallpaperPlacement.js';
import WallpaperUI from './visuals/WallpaperUI.js';
import './visuals/wallpapers.css';
import WallEditor from './visuals/WallEditor.js';
import { applyFurnitureFootprints } from './config/FurnitureFootprints.js';
import './visuals/build-assets.css';
import {
    registerProduceDisplays
} from './data/ProduceDisplays.js';

import ProductSelection from './systems/ProductSelection.js';
import ProductDelivery from './systems/ProductDelivery.js';
import {
    registerOriginalSuppliers
} from './data/ProductData.js';


import {
    registerIndividualProducts,
    installProductShelfIntegration
} from './systems/ProductShelfIntegration.js';

import ProductInventory from './systems/ProductInventory.js';

import LuxuryShelfIntegration, {
    preloadLuxuryShelfIcon,
    installLuxuryShelfIntegration
} from './visuals/LuxuryShelfIntegration.js';

import './visuals/OriginalIcons.js';
import './visuals/OriginalSupplierUI.js';
import './visuals/RewardEffects.js';
import './visuals/OriginalQuestUI.js';
import Phaser from 'phaser';

import MarketScene from './scenes/MarketScene.js';

import ECommerceSystem from './systems/ECommerceSystem.js';
import AdvertisingSystem from './systems/AdvertisingSystem.js';
import QuestSystem from './systems/QuestSystem.js';
import ExperienceSystem from './systems/ExperienceSystem.js';

import { installClassicCheckout, preloadClassicCheckout } from './visuals/ClassicCheckout.js';
import CashierPersistence from './systems/CashierPersistence.js';
import DeliveryPersistence from './systems/DeliveryPersistence.js';
import BuildIntegration from './systems/BuildIntegration.js';

import SaveSystem, {
  setupExpandedFurniture
} from './systems/SaveSystem.js';

import {
  GameConfig
} from './config/GameConfig.js';

import {
  registerExpandedCatalog
} from './data/ExpandedCatalog.js';

import {
  registerOriginalShelfCatalog
} from './data/OriginalShelfCatalog.js';

import {
  ProductData
} from './data/ProductData.js';

import VisualUpgrade, {
  installVisualUpgrade
} from './visuals/VisualUpgrade.js';

import {
  installSpriteIntegration
} from './visuals/SpriteIntegration.js';

import {
  installCharacterDetails
} from './visuals/CharacterDetails.js';

import {
  installEnvironmentDetails
} from './visuals/EnvironmentDetails.js';

import VIPVisual, {
  installVIPVisual
} from './visuals/VIPVisual.js';

import PerformanceUpgrade
  from './visuals/PerformanceUpgrade.js';

import {
  installCustomerSpriteIntegration
} from './visuals/CustomerSpriteIntegration.js';

import {
  preloadOriginalShelves,
  installOriginalShelfRenderer
} from './visuals/OriginalShelfRenderer.js';

import {
  installOriginalCatalogUI
} from './visuals/OriginalCatalogUI.js';

import {
  installShelfStockVisual
} from './visuals/ShelfStockVisual.js';

import {
  installOriginalWorld
} from './visuals/OriginalWorld.js';



import {
  installMarketEntrance
} from './visuals/MarketEntrance.js';

import {
  installCustomerEntranceIntegration
} from './visuals/CustomerEntranceIntegration.js';

import {
  installOriginalHUD
} from './visuals/OriginalHUD.js';

/* CSS */

import './style.css';
import './visuals/performance.css';
import './visuals/nostalgia.css';
import './visuals/original-hud.css';

/* Final HUD layout corrections */

import './visuals/HUDLayoutFix.css';
import './visuals/ClassicTopHUD.css';

/* Register catalogs */

registerExpandedCatalog();
registerOriginalShelfCatalog();
registerIndividualProducts();
registerOriginalSuppliers();
registerProduceDisplays();
for(const id of 'fridge vegetables meat fish dairy snacks chocolate coffee cereal flowers plant palm flowerspot statue fountain clock aquarium arcade kiddieRide vendingMachine capsuleMachine'.split(' ')){
 for(const table of [items106,ProductData,fun106])if(table[id])table[id].hiddenReplacement=true;
}
applyFurnitureFootprints();
balance107(items106,ProductData);
balance108(items106,ProductData,ProductCatalog);
apply109(items106,ProductData);
apply110(items106,ProductData,ProductCatalog);
installProductShelfIntegration();

setupExpandedFurniture();

/* Visual integrations */

installCharacterDetails();
installVisualUpgrade();
installSpriteIntegration();
installVIPVisual();
installEnvironmentDetails();
installCustomerSpriteIntegration();
installOriginalShelfRenderer();
installShelfStockVisual();
installOriginalCatalogUI();
installOriginalWorld();




installMarketEntrance();
installWallModels();
installCustomerEntranceIntegration();

installOriginalHUD();
installLuxuryShelfIntegration();
installClassicCheckout();

/* Main interface */

document.querySelector('#app').innerHTML = `
    <div id="game-container"></div>

    <div id="top-bar">
        <div class="game-logo">
            MARKETLAND
        </div>

        <div class="stat" id="level">
            ⭐ Level 1
        </div>

        <div class="stat" id="money">
            🪙 5,000
        </div>

        <div class="stat" id="cash">
            💵 10
        </div>

        <div class="stat" id="customer-count">
            👥 0
        </div>

        <div class="stat" id="total-sales">
            📈 0
        </div>

        <div class="xp-container">
            <div class="xp-label">
                XP 0 / 100
            </div>

            <div class="xp-track">
                <div class="xp-fill"></div>
            </div>
        </div>
    </div>

    <div id="bottom-bar">
        <button id="shop-button">
            🛒 Shop
        </button>

        <button id="products-button">
            📦 Products
        </button>

        <button id="decorate-button">
            🪴 Decorate
        </button>

        <button id="build-button">
            🔨 Build
        </button>

        <button id="quests-button">
            📋 Quests
        </button>

        
    </div>
`;

/* Extended scene */

class ExtendedMarketScene extends MarketScene {

  preload() {
    preloadClassicCheckout(this);
    if (
      typeof super.preload ===
      'function'
    ) {
      super.preload();
    }

    preload10(this,import.meta.env.BASE_URL);
    preloadOriginalShelves(this);
    this.load.image('bag112',import.meta.env.BASE_URL+'assets/bag112.png');
    preloadShelfHints99(this);

    preload102(this);
    preloadWallModels(this);
    preloadCityBackground(this);
    preloadFloorTiles(this);
    preloadWallDecorations(this);
        preloadLuxuryShelfIcon(this);
  }

  create() {
    super.create();

    this.initializeCatalog();
    this.initializeSystems();
    start10(this);

    this.wallEditor = new WallEditor(this);
        this.wallpaperUI = new WallpaperUI(this);
        this.wallDecorationPlacement =
            new WallDecorationPlacement(this);
        this.floorTilePlacement =
            new FloorTilePlacement(this);


        this.wallpaperPlacement =
            new WallpaperPlacement(this);
        installBrush98(this);


        this.productSelection = new ProductSelection(this);

        if (import.meta.env.DEV) {
            window.marketProductSelection =
                this.productSelection;
        }

        this.productDelivery = new ProductDelivery(this);

        if (import.meta.env.DEV) {
            window.marketProductDelivery =
                this.productDelivery;
        }

        this.productInventory = new ProductInventory(
            this.inventory
        );

        if (import.meta.env.DEV) {
            window.marketProductInventory =
                this.productInventory;
        }
        this.luxuryShelfIntegration = new LuxuryShelfIntegration(this);
    this.initializeMenuIntegration();
    installShelfHints99(this);


    this.inventory.notify();

    this.productUI.refresh();
  }

  initializeCatalog() {
    for (
      const type of Object.keys(
        ProductData
      )
    ) {
      this.inventory.stock[type] ??= 0;
    }
  }

  initializeSystems() {
    this.ecommerceSystem =
      new ECommerceSystem(this);

    this.advertisingSystem =
      new AdvertisingSystem(this);

    this.questSystem =
      new QuestSystem(this);
    install106(this);

    this.furnitureInventory = new FurnitureInventory();

    this.saveSystem =
      new SaveSystem(this);

    this.cashierPersistence =
      new CashierPersistence(this);

    this.deliveryPersistence =
      new DeliveryPersistence(this);

    this.buildIntegration =
      new BuildIntegration(this);

    this.visualUpgrade =
      new VisualUpgrade(this);

    this.vipVisual =
      new VIPVisual(this);

    this.experienceSystem =
      new ExperienceSystem(this);

    this.performanceUpgrade =
      new PerformanceUpgrade(this);
    welcome111(this);
    enableApp(this);
  }

  closeExtendedPanels() {
    this.ecommerceSystem
      ?.ui?.close?.();

    this.advertisingSystem
      ?.close?.();

    this.questSystem
      ?.close?.();

    this.performanceUpgrade
      ?.closePanel?.();
  }

  initializeMenuIntegration() {
    const closePanels = () => {
      this.closeExtendedPanels();
    };

    const originalSelect =
      this.placement.select.bind(
        this.placement
      );

    this.placement.select = type => {
      closePanels();

      return originalSelect(type);
    };

    const selectors = [
      '#shopper-card-button',
      '#product-card-button',
      '#quick-delivery-card-button',
      '#satisfaction-button',
      '#security-button',
      '#cleaning-button',
      '#outfits-button'
    ];

    for (const selector of selectors) {
      document.querySelector(selector)
        ?.addEventListener(
          'click',
          closePanels
        );
    }
  }

  initializeResetProtection() {
    const originalReset =
      this.saveSystem.resetGame.bind(
        this.saveSystem
      );

    this.saveSystem.resetGame = () => {
      const result = originalReset();

      if (
        localStorage.getItem(
          'marketland-save-v1'
        ) === null &&
        this.saveSystem.loading
      ) {
        localStorage.removeItem(
          'marketland-friends-v1'
        );
      }

      return result;
    };
  }
}

/* Phaser configuration */

const config = {
  type: Phaser.AUTO,
  input: {mouse:true},

  parent: 'game-container',

  width: window.innerWidth,
  height: window.innerHeight,

  backgroundColor:
    GameConfig.colors.background,

  scene: [ExtendedMarketScene],

  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },

  render: {
    antialias: true,
    pixelArt: false,
    roundPixels: false
  },

  fps: {
    target: 60,
    forceSetTimeOut: false
  },

  disableContextMenu: true
};

installWallDecorationIntegration();

const game = new Phaser.Game(config);

installClassicSettings(game, GameConfig);

if (import.meta.env.DEV) {
  window.marketGame = game;
}
import './systems/ProductMasterySystem.js';

import './visuals/ProductMasteryUI.js';

import './visuals/BuildAssets.js';



import './visuals/HidePerformanceHUD.css';

import './visuals/ClassicBottomHUD.css';




import './visuals/QuestHUDIntegration.js';

import './visuals/ClassicQuestHUD.css';

import './visuals/ClassicMenuIcons.js';

import './visuals/SinglePlayerLayout.css';



import './visuals/ReferenceLayout.css';

import './visuals/ReferenceHUD.js';
import './visuals/ReferenceHUDCorrection.css';

import './visuals/ReferenceHUDFinal.css';

import './visuals/ReferenceBuildFinal.css';

import './visuals/ReferenceBuildPolish.css';



import './visuals/ReferenceBuildControls.css';



import './visuals/ReferenceNormalMenu.js';

import './visuals/NormalMenuIconFix.js';

import './visuals/ClassicFriendsTypography.css';

import './visuals/ClassicRightCards.css';

import './visuals/ClassicQuestPanel.js';

import './visuals/MasteryNotification.js';

import {
    installClassicShipmentUI
} from './visuals/ClassicShipmentUI.js';

installClassicShipmentUI(game);


import {
    installClassicAchievementsUI
} from './visuals/ClassicAchievementsUI.js';

installClassicAchievementsUI(game);

import './visuals/OriginalHUDDimensions.css';



import './visuals/OriginalTopHUD.js';

import './visuals/OriginalTopHUD.css';

import './visuals/CustomerCapacityHUD.css';


import './visuals/ClassicHUDPrecision.css';
import './visuals/Layout111.css';

import './visuals/ClassicHUDStability.css';

import './visuals/ClassicHUDCapacity.css';

import {welcome111} from './visuals/Welcome111.js';

import {
    installClassicWarehouseUI
} from './visuals/ClassicWarehouseUI.js';

installClassicWarehouseUI(game);
