import { moveWarehouseStock } from '../systems/StockTransfers.js';
import { productNameTR } from './ProductTurkish.js';
import { ProductData } from '../data/ProductData.js';

import {
    getProductById
} from '../data/ProductCatalog.js';

import {
    getProductIdFromStorageKey
} from '../data/ProductIdentity.js';

import {
    WarehouseConfig
} from '../config/WarehouseConfig.js';

import './ClassicWarehouseUI.css';

const BASE = import.meta.env.BASE_URL;

const format = value =>
    Number(value).toLocaleString('tr-TR');

const escapeHTML = value =>
    String(value ?? '').replace(
        /[&<>"']/g,
        char => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        })[char]
    );

export class ClassicWarehouseUI {
    constructor(scene) {
        this.scene = scene;
        this.inventory = scene.inventory;
        this.page = 0;

        this.panel = document.createElement('div');
        this.panel.id = 'classic-warehouse';
        this.panel.hidden = true;

        document.body.appendChild(this.panel);

        this.panel.addEventListener(
            'click',
            event => this.handleClick(event)
        );

        this.escape = event => {
            if (event.key === 'Escape') {
                this.cancelWarehousePick();
                this.close();
            }
        };

        document.addEventListener(
            'keydown',
            this.escape
        );

        this.unsubscribe = this.inventory.subscribe(
            () => {
                if (!this.panel.hidden) {
                    this.render();
                }
            }
        );

        scene.events.once('shutdown', () => {
            this.cancelWarehousePick();
            this.unsubscribe?.();

            document.removeEventListener(
                'keydown',
                this.escape
            );

            this.panel.remove();
        });
    }

    getProducts() {
        return Object.entries(this.inventory.stock)
            .filter(([key, quantity]) =>
                quantity > 0 &&
                this.inventory.isValidProduct(key)
            )
            .map(([key, quantity]) => {
                const id =
                    getProductIdFromStorageKey(key);

                const product =
                    getProductById(id) ??
                    ProductData[key];

                return {
                    key,
                    quantity,
                    ...product
                };
            });
    }

    getPageCount() {
        return Math.max(
            1,
            Math.ceil(
                this.getProducts().length /
                WarehouseConfig.productsPerPage
            )
        );
    }

    getCards() {
        return this.scene.deliveryCardSystem
            ?.getAmount('product') ?? 0;
    }

    getUpgrade() {
        return WarehouseConfig.upgrades.find(
            item =>
                item.capacity ===
                this.inventory.capacity
        );
    }

    open() {
        this.cancelWarehousePick();
        if (
            this.scene.buildSystem?.active ||
            this.scene.buildSystem?.pending
        ) {
            this.scene.showMessage(
                'Önce inşaatı tamamla.'
            );

            return;
        }

        this.scene.productUI?.close();

        this.page = 0;
        this.panel.hidden = false;

        this.render();
    }

    close() {
        this.panel.hidden = true;
    }

    toggle() {
        if (this.panel.hidden) {
            this.open();
        } else {
            this.close();
        }
    }

    productImage(product) {
        const trProductImage = new Map([
            ['fresh_fruit','fruit.webp'], ['vegetables','vegetables.webp'], ['bread','bread.webp']
        ]).get(product.id);
        if (trProductImage) {
            return `<img class="cw-product-image" src="${BASE}assets/products/${trProductImage}" alt="${escapeHTML(productNameTR(product))}">`;
        }
        if (product.originalSprite) {
            return `
                <img class="cw-product-image"
                     src="${BASE}assets/shelves/${encodeURIComponent(product.originalSprite)}.png"
                     alt="">
            `;
        }

        return `
            <span class="cw-product-fallback">
                ${escapeHTML(product.icon ?? '📦')}
            </span>
        `;
    }

    render() {
        const products = this.getProducts();
        const pages = this.getPageCount();

        this.page = Math.max(
            0,
            Math.min(this.page, pages - 1)
        );

        const visible = products.slice(
            this.page * 4,
            this.page * 4 + 4
        );

        const stock = this.inventory.getTotalStock();
        const capacity = this.inventory.capacity;

        const percentage = Math.min(
            100,
            (stock + this.inventory.getReservedStock()) / capacity * 100
        );

        const upgrade = this.getUpgrade();

        this.panel.innerHTML = `
            <section class="cw-window"
                     role="dialog"
                     aria-modal="true"
                     aria-label="Depo">

                <button class="cw-close"
                        data-action="close">
                    ×
                </button>

                <h2>Depo</h2>

                <div class="cw-content">

                    <div class="cw-navigation cw-left">
                        <button data-action="previous"
                            ${this.page === 0 ? 'disabled' : ''}>
                            ❮
                        </button>

                        <button data-action="first"
                            ${this.page === 0 ? 'disabled' : ''}>
                            «
                        </button>
                    </div>

                    ${
                        visible.length
                        ? `
                        <div class="cw-grid">
                            ${visible.map(product => `
                                <article class="cw-product">

                                    <span class="cw-quantity">
                                        x${format(product.quantity)}
                                    </span>

                                    ${this.productImage(product)}

                                    <strong>
                                        ${escapeHTML(productNameTR(product))}
                                    </strong>

                                    <div class="cw-actions">

                                        <button
                                            data-action="serve"
                                            data-key="${escapeHTML(product.key)}">
                                            Yerleştir
                                        </button>

                                        <button
                                            data-action="sell"
                                            data-key="${escapeHTML(product.key)}">
                                            Tümünü Sat
                                        </button>

                                    </div>

                                </article>
                            `).join('')}
                        </div>
                        `
                        : `
                        <div class="cw-empty">
                            Depo boş. Ürün eklemek için bir standa tıkla ve “Depoya Gönder”i seç.
                        </div>
                        `
                    }

                    <div class="cw-navigation cw-right">
                        <button data-action="next"
                            ${this.page >= pages - 1 ? 'disabled' : ''}>
                            ❯
                        </button>

                        <button data-action="last"
                            ${this.page >= pages - 1 ? 'disabled' : ''}>
                            »
                        </button>
                    </div>

                    <div class="cw-page">
                        Sayfa
                        <span>
                            ${this.page + 1} / ${pages}
                        </span>
                    </div>

                </div>

                <footer class="cw-footer">

                    <div style="
                        display:flex;
                        align-items:center;
                        justify-content:space-between;
                        gap:6px;
                        flex-wrap:wrap;
                    ">

                        <strong>
                            Stok: ${format(stock)}
                            · Ayrılan: ${format(this.inventory.getReservedStock())}

                            <br>

                            Boş: ${format(this.inventory.getAvailableSpace())}
                        </strong>

                        <button
                            class="cw-upgrade"
                            data-action="buy-cards">

                            <img
                                src="${BASE}assets/cards/product-card.png"
                                alt="">

                            ${format(this.getCards())} · Kart Al

                        </button>

                    </div>

                    <div class="cw-capacity-row">

                        <div class="cw-capacity">

                            <div class="cw-fill"
                                style="width:${percentage}%">
                            </div>

                            <span>
                                ${format(stock + this.inventory.getReservedStock())} / ${format(capacity)}
                            </span>

                        </div>

                        <button class="cw-upgrade"
                                data-action="upgrade"
                                ${!upgrade?.nextCapacity ? 'disabled' : ''}>

                            <img
                                src="${BASE}assets/cards/product-card.png"
                                alt="Ürün Kartı">

                            ${upgrade?.nextCapacity ? upgrade.cost + ' Genişlet' : 'Maksimum'}

                        </button>

                    </div>

                </footer>

            </section>
        `;
    }

    showDialog(title, message, buttons = []) {
        this.panel.querySelector('.cw-dialog-overlay')
            ?.remove();

        const overlay = document.createElement('div');

        overlay.className = 'cw-dialog-overlay';

        overlay.innerHTML = `
            <section class="cw-dialog">
                <h2>${escapeHTML(title)}</h2>

                <div class="cw-dialog-message">
                    ${escapeHTML(message)}
                </div>

                <div class="cw-dialog-actions"></div>
            </section>
        `;

        const actions = overlay.querySelector(
            '.cw-dialog-actions'
        );

        if (!buttons.length) {
            buttons = [
                { label: 'Tamam', action: () => {} }
            ];
        }

        for (const item of buttons) {
            const button =
                document.createElement('button');

            button.textContent = item.label;

            button.onclick = () => {
                if (!overlay.isConnected || button.disabled) return;

                button.disabled = true;
                overlay.remove();
                item.action();
            };

            actions.appendChild(button);
        }

        this.panel.appendChild(overlay);
    }

    cancelWarehousePick() {
        clearTimeout(this.pickTimeout);
        this.pickButton?.remove();
        this.pickButton = null;
        this.pickKey = null;
    }

    serve(key) {
        const product = this.getProducts().find(p => p.key === key);
        if (!product) return;
        if (this.scene.deliveryCardSystem?.activeCard) {
            this.scene.showMessage('Önce etkin kartı kapat.');
            return;
        }
        const available = this.scene.placement.items.some(item =>
            this.inventory.getFurnitureStorageKey(item) === key &&
            item.stock < item.data?.capacity);
        if (!available) {
            this.showDialog('Uygun stant yok', 'Bu ürün için boş yeri olan bir stant bulunamadı.');
            return;
        }
        this.cancelWarehousePick();
        this.close();
        this.pickKey = key;
        const b = this.pickButton = document.createElement('button');
        b.type = 'button';
        b.style.cssText = 'position:fixed;top:11%;left:50%;transform:translateX(-50%);z-index:30010;background:#245772;color:white;border:2px solid white;border-radius:14px;box-shadow:0 3px 8px #0004;font:600 16px Fredoka,sans-serif;padding:9px 15px;cursor:pointer;max-width:90vw';
        b.textContent = productNameTR(product) + ' için stant seç  ·  İptal (Esc)';
        b.onclick = () => this.cancelWarehousePick();
        document.body.appendChild(b);
        this.pickTimeout = setTimeout(() => this.cancelWarehousePick(), 30000);
    }

    selectWarehouseStand(item) {
        const key = this.pickKey;
        if (!key) return false;
        if (this.scene.buildSystem?.active || this.scene.buildSystem?.pending ||
            this.inventory.getStock(key) <= 0) {
            this.cancelWarehousePick();
            this.scene.showMessage('Aktarım iptal edildi.');
            return true;
        }
        const n = moveWarehouseStock(this.scene,key,item);
        if (n === 0) {
            this.scene.showMessage('Bu stant dolu veya farklı bir ürün satıyor. Başka bir stant seç.');
            return true;
        }
        this.cancelWarehousePick();
        this.scene.showMessage(n < 0 ? 'Kayıt başarısız. Aktarım geri alındı.'
            : n + ' ürün yerleştirildi. Depoda kalan: ' + format(this.inventory.getStock(key)));
        return true;
    }

    sellAll(key) {
        const product = this.getProducts().find(
            item => item.key === key
        );

        if (!product) return;

        const quantity = product.quantity;

        const price = Math.max(
            0,
            Math.floor(product.sellPrice ?? 0)
        );

        const total = quantity * price;

        if (!Number.isSafeInteger(total) || total <= 0) {
            this.showDialog(
                'Tümünü Sat',
                'Bu ürün henüz satılamıyor.'
            );

            return;
        }

        this.showDialog(
            'Tümünü Sat',
            `${format(quantity)} adet ${productNameTR(product)} toplam ${format(total)} jetona satılsın mı?`,
            [
                {
                    label: 'İptal',
                    action: () => {}
                },
                {
                    label: 'Tümünü Sat',
                    action: () => {
                        if (
                            this.inventory.getStock(key)
                            !== quantity
                        ) {
                            this.render();
                            return;
                        }

                        if (
                            !this.inventory.removeStock(
                                key,
                                quantity
                            )
                        ) return;

                        if (!this.scene.economy.earn(total)) {
                            this.inventory.addStock(
                                key,
                                quantity
                            );

                            return;
                        }

                        this.scene.saveSystem?.save(false);
                        this.render();
                    }
                }
            ]
        );
    }

    upgrade() {
        const upgrade = this.getUpgrade();

        if (!upgrade?.nextCapacity) return;

        if (this.getCards() < upgrade.cost) {
            this.showDialog(
                'Ürün kartı yetersiz',
                `Gereken kart: ${upgrade.cost} · Mevcut kart: ${this.getCards()}`,
                [
                    {
                        label: 'Tamam',
                        action: () => {}
                    },
                    {
                        label: 'Kart Al',
                        action: () => this.buyCards()
                    }
                ]
            );

            return;
        }

        this.showDialog(
            'Depoyu Genişlet',
            `${upgrade.cost} ürün kartı karşılığında depo kapasitesi ${format(upgrade.nextCapacity)} olsun mu?`,
            [
                {
                    label: 'İptal',
                    action: () => {}
                },
                {
                    label: 'Genişlet',
                    action: () => {
                        const cards =
                            this.scene.deliveryCardSystem;

                        if (
                            this.inventory.capacity !==
                                upgrade.capacity ||
                            this.getCards() < upgrade.cost
                        ) return;

                        cards.amounts.product -= upgrade.cost;

                        cards.statistics.productCardsUsed += upgrade.cost;

                        this.inventory.capacity =
                            upgrade.nextCapacity;

                        cards.ui?.refresh();

                        this.inventory.notify();

                        this.scene.saveSystem?.save(false);

                        this.render();
                    }
                }
            ]
        );
    }

    buyCards() {
        const cards = this.scene.deliveryCardSystem;

        if (!cards) return;

        const config = WarehouseConfig.productCards;

        this.showDialog(
            'Ürün Kartı Al',
            `${config.purchaseCashCost} banknot karşılığında ${config.purchaseAmount} ürün kartı alınsın mı?`,
            [
                {
                    label: 'İptal',
                    action: () => {}
                },
                {
                    label: 'Satın Al',
                    action: () => {
                        if (
                            !this.scene.economy.spendCash(
                                config.purchaseCashCost
                            )
                        ) {
                            this.showDialog(
                                'Banknot yetersiz',
                                'Yeterli banknotun yok.'
                            );

                            return;
                        }

                        if (!cards.addCards(
                            'product',
                            config.purchaseAmount
                        )) {

                            this.scene.economy.earnCash(
                                config.purchaseCashCost
                            );

                            this.showDialog(
                                'Satın alma başarısız',
                                'Banknotlar iade edildi.'
                            );

                            return;
                        }

                        this.scene.saveSystem?.save(false);
                        this.render();
                    }
                }
            ]
        );
    }

    handleClick(event) {
        if (event.target === this.panel) {
            this.close();
            return;
        }

        const button = event.target.closest(
            '[data-action]'
        );

        if (!button || button.disabled) return;

        const action = button.dataset.action;

        switch (action) {
            case 'close':
                this.close();
                return;

            case 'previous':
                this.page--;
                break;

            case 'next':
                this.page++;
                break;

            case 'first':
                this.page = 0;
                break;

            case 'last':
                this.page = this.getPageCount() - 1;
                break;

            case 'serve':
                this.serve(button.dataset.key);
                return;

            case 'sell':
                this.sellAll(button.dataset.key);
                return;

            case 'buy-cards':
                this.buyCards();
                return;

            case 'upgrade':
                this.upgrade();
                return;
        }

        this.render();
    }
}

export function installClassicWarehouseUI(game) {
    const timer = setInterval(() => {
        const scene = game.scene.getScenes(true)
            .find(item =>
                item.inventory &&
                item.placement &&
                item.economy
            );

        if (!scene) return;

        if (!scene.classicWarehouseUI) {
            scene.classicWarehouseUI =
                new ClassicWarehouseUI(scene);
        }

        const button = document.getElementById(
            'rn-warehouse-button'
        );

        if (!button) return;

        if (button.dataset.warehouseInstalled) return;

        button.dataset.warehouseInstalled = 'true';

        button.addEventListener('click', event => {
            event.preventDefault();
            event.stopImmediatePropagation();

            scene.classicWarehouseUI.toggle();
        }, true);

    }, 200);

    return () => clearInterval(timer);
}
