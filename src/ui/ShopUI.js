import { FurnitureData } from '../data/FurnitureData.js';

export default class ShopUI {
    constructor(placement) {
        this.placement = placement;

        this.create();
    }

    create() {
        const panel = document.createElement('div');

        panel.id = 'shop-panel';
        panel.classList.add('hidden');

        panel.innerHTML = `
            <div class="shop-header">
                <h2>🛒 Market Shop</h2>
                <button id="close-shop">✕</button>
            </div>

            <div class="shop-grid"></div>

            <div class="shop-help">
                Click to place • R to rotate • ESC to cancel
            </div>
        `;

        document.body.appendChild(panel);

        const grid = panel.querySelector('.shop-grid');

        Object.entries(FurnitureData).forEach(
            ([type, data]) => {
                const card = document.createElement('div');

                card.className = 'shop-item';

                card.innerHTML = `
                    <div class="item-icon">${data.icon}</div>
                    <h3>${data.name}</h3>
                    <p>🪙 ${data.price}</p>
                    <button>Buy</button>
                `;

                card.querySelector('button')
                    .addEventListener('click', () => {
                        this.placement.select(type);
                        panel.classList.add('hidden');
                    });

                grid.appendChild(card);
            }
        );

        document.querySelector('#shop-button')
            .addEventListener('click', () => {
                panel.classList.toggle('hidden');
            });

        document.querySelector('#close-shop')
            .addEventListener('click', () => {
                panel.classList.add('hidden');
            });
    }
}