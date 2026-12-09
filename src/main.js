import Phaser from 'phaser';

import MarketScene from './scenes/MarketScene.js';

import ECommerceSystem from './systems/ECommerceSystem.js';

import AdvertisingSystem from './systems/AdvertisingSystem.js';

import './style.css';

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
            🪑 Decorate
        </button>

        <button id="build-button">
            🔨 Build
        </button>

        <button id="quests-button">
            📋 Quests
        </button>

        <button id="friends-button">
            👥 Friends
        </button>
    </div>
`;

class ExtendedMarketScene extends MarketScene {
  create() {
    super.create();

    this.ecommerceSystem =
      new ECommerceSystem(this);

    this.advertisingSystem =
      new AdvertisingSystem(this);

    const originalSelect =
      this.placement.select.bind(
        this.placement
      );

    this.placement.select = type => {
      this.ecommerceSystem.ui.close();

      this.advertisingSystem.close();

      return originalSelect(type);
    };

    const selectors = [
      '#shopper-card-button',
      '#product-card-button',
      '#quick-delivery-card-button',
      '#luxury-points',
      '#satisfaction-button',
      '#security-button',
      '#cleaning-button',
      '#outfits-button'
    ];

    for (const selector of selectors) {
      document.querySelector(selector)
        ?.addEventListener(
          'click',
          () => {
            this.ecommerceSystem.ui.close();

            this.advertisingSystem.close();
          }
        );
    }
  }
}

const config = {
  type: Phaser.AUTO,

  parent: 'game-container',

  width: window.innerWidth,

  height: window.innerHeight,

  backgroundColor: '#91bb79',

  scene: [
    ExtendedMarketScene
  ],

  scale: {
    mode: Phaser.Scale.RESIZE,

    autoCenter:
      Phaser.Scale.CENTER_BOTH
  },

  render: {
    antialias: true,

    pixelArt: false
  }
};

const game = new Phaser.Game(config);

if (import.meta.env.DEV) {
  window.marketGame = game;
}