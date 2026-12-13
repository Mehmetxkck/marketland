// ML10.6

import { catalogTR } from '../visuals/CatalogTR.js';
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
                <h2>🛒 Mağaza</h2>
                <button id="close-shop">✕</button>
            </div>

            <div class="shop-grid"></div>

            <div class="shop-help">
                Yerleştirmek için tıkla • R döndür • ESC iptal
            </div>
        `;

        document.body.appendChild(panel);

        const grid = panel.querySelector('.shop-grid');

        Object.entries(FurnitureData).filter(([,d])=>!d.hiddenReplacement).filter(([key])=>key!=='ecommerce').forEach(
            ([type, data]) => {
                const card = document.createElement('div');

                card.className = 'shop-item';

                card.innerHTML = `
                    <div class="item-icon">${data.icon}</div>
                    <h3>${catalogTR(data.name)}</h3>
                    <p>🪙 ${data.price}</p>
                    <button>Satın Al</button>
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

function trItem(name) {
    return ({
        'Product Shelf': 'Ürün Reyonu',
        'Fruit Stand': 'Meyve Standı',
        'Refrigerator': 'Buzdolabı',
        'Checkout': 'Kasa',
        'Bakery Shelf': 'Ekmek Reyonu',
        'Plant': 'Bitki'
    })[name] ?? name;
}
