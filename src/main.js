import Phaser from 'phaser';
import MarketScene from './scenes/MarketScene.js';
import './style.css';

document.querySelector('#app').innerHTML = `
    <div id="game-container"></div>

    <div id="top-bar">
        <div class="game-logo">MARKETLAND</div>

        <div class="stat" id="level">⭐ Level 1</div>
        <div class="stat" id="money">🪙 5,000</div>
        <div class="stat" id="cash">💵 10</div>
        <div class="stat" id="customer-count">👥 0</div>
        <div class="stat" id="total-sales">📈 0</div>

        <div class="xp-container">
            <div class="xp-label">XP 0 / 100</div>
            <div class="xp-track">
                <div class="xp-fill"></div>
            </div>
        </div>
    </div>

    <div id="bottom-bar">
        <button id="shop-button">🛒 Shop</button>
        <button>📦 Products</button>
        <button>🪑 Decorate</button>
        <button>🔨 Build</button>
        <button>📋 Quests</button>
        <button>👥 Friends</button>
    </div>
`;

const config = {
  type: Phaser.AUTO,

  parent: 'game-container',

  width: window.innerWidth,
  height: window.innerHeight,

  backgroundColor: '#91bb79',

  scene: [MarketScene],

  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },

  render: {
    antialias: true,
    pixelArt: false
  }
};

new Phaser.Game(config);