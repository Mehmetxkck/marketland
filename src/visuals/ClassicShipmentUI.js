import { installDeliveryDetail } from './ClassicDeliveryDetail.js';
import { getProduct } from '../data/ProductData.js';
import { getProductIdFromStorageKey } from '../data/ProductIdentity.js';

import './ClassicShipmentUI.css';

const ROOT = '/assets/classic-panels/';
const ASSETS = ROOT + 'shipments/';

const PAGE_SIZE = 4;
const trNames = {
    beauty:['Kozmetik','Güzellik'], snacks:['Atıştırmalık','Paketli Gıdalar'],
    fruit:['Sebze','Manav'], books:['Kırtasiye','Kırtasiye'],
    bakery:['Ekmek','Fırın'], fridge:['İçecek','Soğuk İçecekler'],
    frozen:['Dondurulmuş Ürün','Dondurulmuş Gıdalar'],
    musicMovies:['Müzik ve Film','Eğlence'], shelf:['Market Ürünleri','Paketli Gıdalar'],
    vegetables:['Sebze','Manav'], fresh_fruit:['Meyve','Manav'],
    nuts:['Kuruyemiş','Manav'], bread:['Ekmek','Fırın'],
    cereal:['Gevrek','Paketli Gıdalar'], cheese:['Peynir','Süt Ürünleri'],
    hand_care:['El Bakımı','Kişisel Bakım'], magazine:['Dergi','Kitap ve Dergi'],
    frozen_food:['Dondurulmuş Gıda','Dondurulmuş Gıdalar']
};

const PRODUCT_IMAGES = {
    hand_care: 'hand-care.png',
    magazine: 'magazine.png',
    cheese: 'cheese.png',
    frozen_food: 'frozen-food.png',
    cereal: 'cereal.png'
};

function formatTime(seconds) {
    seconds = Math.max(0, Math.floor(seconds || 0));

    return [
        Math.floor(seconds / 3600),
        Math.floor(seconds / 60) % 60,
        seconds % 60
    ].map(value =>
        String(value).padStart(2, '0')
    ).join(':');
}

function escapeHTML(value) {
    return String(value ?? '').replace(
        /[&<>"']/g,
        char => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        })[char]
    );
}

export default class ClassicShipmentUI {
    constructor(scene) {
        this.scene = scene;
        this.delivery = scene.delivery;
        this.cards = scene.deliveryCardSystem;

        this.page = 0;
        this.filter = 'all';

        this.create();
        this.bind();

        this.timer = setInterval(() => {
            if (!this.panel.hidden) {
                this.render();
            }
        }, 1000);

        scene.events.once('shutdown', () => {
            clearInterval(this.timer);
            this.panel.remove();
        });
    }

    create() {
        this.panel = document.createElement('div');
        this.panel.id = 'classic-shipment-overlay';
        this.panel.hidden = true;

        this.panel.innerHTML = `
            <section class="cs-window">
                <button class="cs-close"
                    data-action="close"
                    title="Kapat">
                    <img src="${ROOT}common/close.png">
                </button>

                <h1>Siparişlerini Düzenle!</h1>

                <div class="cs-body">
                    <div class="cs-orders"></div>

                    <div class="cs-navigation">
                        <button data-action="first">⌃⌃</button>
                        <button data-action="previous">⌃</button>
                        <button data-action="next">⌄</button>
                        <button data-action="last">⌄⌄</button>
                    </div>

                    <div class="cs-toolbar">
                        ${this.filterButton('all', 'star', 'Tümü')}
                        ${this.filterButton('ready', 'collect', 'Gelenler')}
                        ${this.filterButton('damaged', 'alert', 'Hasarlı siparişler')}
                        ${this.filterButton('delivering', 'clock', 'Yolda')}

                        <button class="cs-order-more"
                            data-action="order-more"
                            title="Yeni sipariş">+</button>

                        <div class="cs-page">
                            Sayfa <span></span>
                        </div>
                    </div>
                </div>

                <div class="cs-capacity"></div>
                <div class="cs-message"></div>
            </section>
        `;

        document.body.appendChild(this.panel);
    }

    filterButton(filter, image, title) {
        return `
            <button
                data-filter="${filter}"
                title="${title}">
                <img src="${ASSETS}${image}.png">
            </button>
        `;
    }

    getOrders() {
        const orders = [...this.delivery.orders];

        if (this.filter === 'all') {
            return orders;
        }

        return orders.filter(
            order => order.status === this.filter
        );
    }

    getPageCount() {
        return Math.max(
            1,
            Math.ceil(this.getOrders().length / PAGE_SIZE)
        );
    }

    getProductVisual(order, product) {
        const id = getProductIdFromStorageKey(order.type);

        const trShipmentImage = id === 'vegetables' ? 'vegetables.webp'
            : id === 'bread' ? 'bread.webp' : null;
        if (trShipmentImage) {
            return `<img src="/assets/products/${trShipmentImage}" alt="${id === 'bread' ? 'Ekmek' : 'Sebze'}">`;
        }
        const image = PRODUCT_IMAGES[id];

        if (image) {
            return `
                <img src="${ASSETS}${image}"
                    alt="${escapeHTML(product.name)}">
            `;
        }

        if (product.image &&
            /^[a-zA-Z0-9_.-]+$/.test(product.image)) {
            return `
                <img src="/assets/products/${product.image}"
                    alt="${escapeHTML(product.name)}"
                    onerror="this.hidden=true">
            `;
        }

        const sprite = {snacks:'grocery',beauty:'beauty',musicMovies:'music-movies',
            fridge:'bottle-display',frozen:'freezer'}[order.type] || product.originalSprite;
        if (sprite && /^[a-z0-9-]+$/i.test(sprite))
            return `<img src="/assets/shelves/${sprite}.png" alt="" onerror="this.onerror=null;this.src='${ASSETS}insurance-box.png'">`;
        return `<img src="${ASSETS}insurance-box.png" alt="">`;
    }

    buyTruck(cash) {
        const e = this.scene.economy;
        const price = cash ? 10 : 300000;
        if (!cash && e.level < 25) return this.message('Jetonla satın almak için 25. seviye gerekli.');
        const label = cash ? '10 banknot' : '300.000 jeton';
        if (!window.confirm(label + ' karşılığında bir kargo aracı alınsın mı?')) return;
        const key = cash ? 'cash' : 'money';
        const before = e[key];
        if (!(cash ? e.spendCash(price) : e.spend(price))) {
            return this.message(cash ? 'Yeterli banknot yok.' : 'Yeterli jeton yok.');
        }
        this.delivery.maxOrders++;
        if (!this.scene.saveSystem.save(false)) {
            this.delivery.maxOrders--;
            e[key] = before;
            e.updateUI();
            return this.message('Kayıt başarısız. Ödeme geri alındı.');
        }
        this.delivery.notify();
        this.message('Kargo aracı satın alındı.');
    }

    renderOrder(order) {
        const product = getProduct(order.type) || {
            name: order.type,
            icon: '📦'
        };

        const key = getProductIdFromStorageKey(order.type) || order.type;
        const [name, category] = trNames[key] || [product.name, product.category || product.name];
        const ready = order.status === 'ready';
        const damaged = order.status === 'damaged';
        const delivering = order.status === 'delivering';

        const statusText = ready
            ? 'Geldi!'
            : damaged
                ? 'Hasarlı!'
                : formatTime(order.remaining);

        const quantity = ready
            ? order.quantity
            : damaged
                ? order.usableQuantity
                : 0;

        return `
            <article class="cs-order ${order.status}">
                <div class="cs-order-time" data-time="${statusText}">
                    ${statusText}
                </div>

                <img class="tr-status" alt="" src="${ASSETS}${ready?'collect':damaged?'alert':'clock'}.png">
                <div class="cs-product-image">
                    ${this.getProductVisual(order, product)}
                </div>

                <div class="cs-product-info">
                    <strong>${escapeHTML(name)}</strong>

                    <span>
                        ${escapeHTML(category)}
                    </span>

                    <b class="cs-quantity">
                        ${quantity.toLocaleString('tr-TR')}/
                        ${order.quantity.toLocaleString('tr-TR')}
                    </b>
                </div>

                <div class="cs-order-actions">
                    ${ready ? `<button class="tr-place" data-action="collect" data-id="${order.id}"
                        title="Reyona yerleştir. Fazlası depoya gider.">Yerleştir</button>` : `${damaged ? `
                        <button data-action="reject"
                            data-id="${order.id}"
                            title="Siparişi reddet">
                            <img src="${ASSETS}cancel.png">
                        </button>
                    ` : `
                        <button data-action="cancel"
                            data-id="${order.id}"
                            title="Siparişi iptal et"
                            ${delivering ? '' : 'disabled'}>
                            <img src="${ASSETS}cancel.png">
                        </button>
                    `}

                    ${delivering ? `
                        <button class="cs-card"
                            data-action="quick"
                            data-id="${order.id}"
                            title="Hızlı teslimat"
                            ${this.cards?.canUseQuickDeliveryCard(order)
                                ? '' : 'disabled'}>
                            <img src="/assets/icons/quick-delivery-card.png">
                            <span>1</span>
                        </button>

                        <button class="cs-card"
                            title="Kargo sigortası"
                            data-action="insurance"
                            data-id="${order.id}">
                            <img src="/assets/cards/product-card.png" alt="">
                            <span>${order.insured
                                ? '✓'
                                : this.scene.economy.level < 15
                                    ? '15'
                                    : '?'}</span>
                        </button>
                    ` : `
                        <button class="cs-collect"
                            data-action="collect"
                            data-id="${order.id}"
                            title="Kurtar">
                            <img src="${ASSETS}collect.png">
                        </button>
                    `}
                    `}
                </div>
            </article>
        `;
    }

    render() {
        this.panel.querySelector('.cs-window').style.transform =
            'scale(' + Math.min(1,(innerWidth-38)/604,(innerHeight-32)/516) + ')';
        const orders = this.getOrders();
        const pages = this.getPageCount();

        this.page = Math.max(
            0,
            Math.min(this.page, pages - 1)
        );

        const visible = orders.slice(
            this.page * PAGE_SIZE,
            (this.page + 1) * PAGE_SIZE
        );

        this.panel.querySelector('.cs-orders').innerHTML =
            visible.length
                ? visible.map(order =>
                    this.renderOrder(order)
                ).join('')
                : '<div class="cs-empty">Henüz sipariş yok.</div>';

        this.panel.querySelector('.cs-page span')
            .textContent = `${this.page + 1} / ${pages}`;

        const used = this.delivery.orders.length;
        const max = this.delivery.maxOrders;

        this.panel.querySelector('.cs-capacity').innerHTML = `
            <img src="${ASSETS}fast-truck.png" alt="">
            <div><strong>${used} / ${max}</strong>Kargo Aracı<br>Kullanımda</div>
            <section class="tr-shop">
                <b>Yeni Kargo Aracı Satın Al!</b>
                <div>Jetonla satın<br>al! (25. seviye)
                    <button data-action="truck-coin" ${this.scene.economy.level<25?'disabled':''}>
                        <img src="/assets/icons/coin.png" alt="">300,000
                    </button>
                </div>
                <em>veya</em>
                <div>Banknotla al!
                    <button data-action="truck-cash"><img src="/assets/icons/cash.png" alt="">10</button>
                </div>
            </section>
        `;

        this.panel.querySelectorAll('[data-filter]')
            .forEach(button => {
                button.classList.toggle(
                    'selected',
                    button.dataset.filter === this.filter
                );
            });

        for (const action of ['first', 'previous']) {
            this.panel.querySelector(
                `[data-action="${action}"]`
            ).disabled = this.page === 0;
        }

        for (const action of ['next', 'last']) {
            this.panel.querySelector(
                `[data-action="${action}"]`
            ).disabled = this.page >= pages - 1;
        }
    }

    message(text) {
        clearTimeout(this.trTimer);
        this.trTimer = setTimeout(() => {
            this.panel.querySelector('.cs-message').textContent = '';
        }, 2400);
        this.panel.querySelector('.cs-message')
            .textContent = text || '';
    }

    cancelOrder(id) {
        const order = this.delivery.findOrder(id);

        if (!order || order.status !== 'delivering') {
            return;
        }

        if (!window.confirm(
            'Sipariş iptal edilsin mi? Jetonlar iade edilmeyecek.'
        )) return;

        const inventory = this.delivery.inventory;

        if (inventory.getReservedStock(order.type) <
            order.quantity) {
            this.message('Depo rezervasyonu geçersiz.');
            return;
        }

        if (!inventory.release(order.quantity, order.type)) {
            this.message('Depo rezervasyonu geçersiz.');
            return;
        }

        this.delivery.removeOrder(order);
        this.scene.saveSystem?.save(false);
        this.delivery.notify();

        this.message('Sipariş iptal edildi.');
    }

    bind() {
        this.panel.addEventListener('click', event => {
            if (event.target === this.panel) {
                this.close();
                return;
            }

            const button = event.target.closest('button');

            if (!button || button.disabled) return;

            if (button.dataset.filter) {
                this.filter = button.dataset.filter;
                this.page = 0;
                this.render();
                return;
            }

            const id = Number(button.dataset.id);
            const order = this.delivery.findOrder(id);

            switch (button.dataset.action) {
                case 'close':
                    this.close();
                    return;

                case 'first':
                    this.page = 0;
                    break;

                case 'previous':
                    this.page--;
                    break;

                case 'next':
                    this.page++;
                    break;

                case 'last':
                    this.page = this.getPageCount() - 1;
                    break;

                case 'insurance':
                    this.deliveryDetail.open(id);
                    return;

                case 'truck-coin':
                case 'truck-cash':
                    this.buyTruck(button.dataset.action === 'truck-cash');
                    break;
                case 'quick':
                    this.cards?.useQuickDeliveryCard(id);
                    break;

                case 'cancel':
                    this.cancelOrder(id);
                    break;

                case 'reject':
                    this.message(
                        this.delivery.rejectOrder(id).message
                    );
                    break;

                case 'collect':
                    if (!order) break;

                    if (order.status === 'damaged') {
                        this.deliveryDetail.open(id);
                        return;
                    }

                    const result =
                        this.delivery.placeDelivery(id);

                    this.message(result.message);
                    break;

                case 'order-more':
                    this.close();

                    document.querySelector(
                        '#products-button'
                    )?.click();

                    return;
            }

            this.render();
        });
    }

    open() {
        this.page = 0;
        this.filter = 'all';
        this.message('');
        this.panel.hidden = false;
        this.render();
    }

    close() {
        this.panel.hidden = true;
    }

    toggle() {
        this.panel.hidden
            ? this.open()
            : this.close();
    }
}

export function installClassicShipmentUI(game) {
    const timer = setInterval(() => {
        const scene = game.scene.getScenes(true).find(
            scene => scene.delivery &&
                     scene.deliveryCardSystem
        );

        if (!scene) return;

        clearInterval(timer);

        scene.classicShipmentUI =
            new ClassicShipmentUI(scene);

        installDeliveryDetail(scene.classicShipmentUI);

        if (import.meta.env.DEV) {
            window.marketShipments =
                scene.classicShipmentUI;
        }

        const button = document.querySelector(
            '#quick-delivery-card-button'
        );

        button?.addEventListener('click', event => {
            event.preventDefault();
            event.stopImmediatePropagation();

            scene.classicShipmentUI.toggle();
        }, true);

        const bottomTruck = document.getElementById(
            'products-button'
        );

        bottomTruck?.addEventListener('click', event => {
            if (!event.isTrusted) return;

            event.preventDefault();
            event.stopImmediatePropagation();

            scene.classicShipmentUI.toggle();
        }, true);


    }, 200);
}



/* Siparis TR 7.2 */
