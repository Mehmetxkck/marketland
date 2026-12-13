// ML10.7
import {step107} from '../config/Play107.js';
import { QuestConfig } from '../config/QuestConfig.js';

import '../ui/quests.css';

export default class QuestSystem {
    constructor(scene) {
        this.scene = scene;
        this.economy = scene.economy;

        this.claimedQuests = new Set();
        this.claimedDaily = new Set();

        this.collectionItems = {};
        this.completedCollections = {};

        this.dailyDate = this.getDate();

        this.dailyBaseline = this.getMetrics();

        this.activeTab = 'quests';

        this.lastHTML = '';

        this.createUI();
        this.setupPaymentIntegration();

        this.scene.time.addEvent({
            delay: 500,
            loop: true,
            callback: () => this.update()
        });
    }

    getDate() {
        const date = new Date();

        return [
            date.getFullYear(),
            date.getMonth() + 1,
            date.getDate()
        ].join('-');
    }

    getMetrics() {
        const scene = this.scene;

        return {
            customers:
                scene.customerSystem.totalCustomers ?? 0,

            sales:
                scene.customerSystem.totalSales ?? 0,

            products:
                scene.customerSystem.totalProductsSold ?? 0,

            expansions:
                scene.buildSystem.expansionCount ?? 0,

            luxury:
                scene.luxurySystem?.calculatePoints?.() ?? 0,

            caught:
                scene.securitySystem?.totalCaught ?? 0,

            onlineOrders:
                scene.ecommerceSystem
                    ?.statistics.completedOrders ?? 0,

            campaigns:
                scene.advertisingSystem
                    ?.statistics.campaignsCompleted ?? 0,

            level:
                this.economy.level
        };
    }

    checkDailyReset() {
        const today = this.getDate();

        if (today === this.dailyDate) return;

        this.dailyDate = today;

        this.claimedDaily.clear();

        this.dailyBaseline = this.getMetrics();
    }

    getProgress(quest, daily = false) {
        if(quest.steps&&(this.economy.level<quest.requiredLevel||(quest.after&&!this.claimedQuests.has(quest.after))))return 0;
        if(quest.steps)return quest.steps.filter(step=>step107(this.scene,step)>=step[2]).length;
        const metrics = this.getMetrics();

        const current = metrics[quest.metric] ?? 0;

        if (!daily) return current;

        return Math.max(
            0,
            current -
            (this.dailyBaseline[quest.metric] ?? 0)
        );
    }

    isCompleted(quest, daily = false) {
        return this.getProgress(
            quest,
            daily
        ) >= quest.target;
    }

    claimQuest(id, daily = false) {
        this.checkDailyReset();

        const quests = daily
            ? QuestConfig.dailyQuests
            : QuestConfig.quests;

        const claimed = daily
            ? this.claimedDaily
            : this.claimedQuests;

        const quest = quests.find(
            item => item.id === id
        );

        if (!quest) return false;

        if (claimed.has(id)) return false;

        if (!this.isCompleted(quest, daily)) {
            return false;
        }

        if(id==='kiosk994'){
            const s=this.scene;
            if(daily||s.economy.level<10||s.ecommerceSystem.getMachineCount()||s.furnitureInventory.has('ecommerce'))return false;
            if(!s.furnitureInventory.add('ecommerce'))return false;
            claimed.add(id);this.refresh();
            s.saveSystem.save(false);s.showMessage('E-Ticaret Kiosku envanterine eklendi!');
            return true;
        }
        claimed.add(id);

        if(quest.cards)this.scene.shopperCardSystem.addCards(quest.cards);
        this.economy.earn(quest.coins);
        this.economy.addXP(quest.xp);

        this.scene.showMessage(
            `Görev tamamlandı! +${quest.coins} jeton, +${quest.xp} XP`
        );

        this.refresh();

        return true;
    }

    setupPaymentIntegration() {
        const customers = this.scene.customerSystem;

        const originalPayment =
            customers.processPayment.bind(customers);

        customers.processPayment = (...args) => {
            this.checkDailyReset();

            const before =
                customers.totalProductsSold;

            const result = originalPayment(...args);

            if (
                customers.totalProductsSold > before
            ) {
                this.tryCollectionDrop(args[0]);
            }

            return result;
        };
    }


    tryCollectionDrop(customer) {
        if (
            Math.random() >=
            QuestConfig.collectionDropChance
        ) {
            return;
        }

        const pool = QuestConfig.collections
            .flatMap(k => k.items)
            .filter(
                i => this.getItemCount(i.id) < 20
            );

        if (!pool.length) return;

        const item = pool[
            Math.floor(Math.random() * pool.length)
        ];

        this.collectionItems[item.id] =
            this.getItemCount(item.id) + 1;

        const ok =
            this.scene.saveSystem?.save(false);

        this.scene.showMessage(
            'Koleksiyon +1 · ' +
            item.name +
            (ok === false
                ? ' (kayıt başarısız)'
                : '')
        );

        fly926(this.scene, customer, item);
        this.refresh();
    }

    getItemCount(id) {
        return this.collectionItems[id] ?? 0;
    }

    canRedeemCollection(collection) {
        return collection.items.every(
            item => this.getItemCount(item.id) > 0
        );
    }


    redeemCollection(id) {
        const k = QuestConfig.collections.find(
            t => t.id === id
        );

        if (!k || !this.canRedeemCollection(k)) {
            return false;
        }

        if (
            k.card &&
            !this.scene.deliveryCardSystem?.addCards(
                k.card,
                5
            )
        ) {
            return false;
        }

        for (const i of k.items) {
            this.collectionItems[i.id]--;
        }

        this.completedCollections[id] =
            (this.completedCollections[id] ?? 0) + 1;

        if (k.coins) {
            this.economy.earn(k.coins);
        }

        if (k.xp) {
            this.economy.addXP(k.xp);
        }

        this.scene.showMessage(
            k.name + ' tamamlandı!'
        );

        this.refresh();

        return true;
    }

    getClaimableCount() {
        const normal = QuestConfig.quests.filter(
            quest =>
                !this.claimedQuests.has(quest.id) &&
                this.isCompleted(quest)
        ).length;

        const daily = QuestConfig.dailyQuests.filter(
            quest =>
                !this.claimedDaily.has(quest.id) &&
                this.isCompleted(quest, true)
        ).length;

        const collections =
            QuestConfig.collections.filter(
                collection =>
                    this.canRedeemCollection(collection)
            ).length;

        return normal + daily + collections;
    }

    createUI() {
        this.button =
            document.querySelector('#quests-button');

        this.panel =
            document.createElement('section');

        this.panel.id = 'quests-panel';

        this.panel.className = 'hidden';

        this.panel.innerHTML = `
            <div class="quests-header">
                <h2>📋 Görevler ve Koleksiyonlar</h2>
                <button id="close-quests">✕</button>
            </div>

            <div class="quest-tabs">
                <button data-tab="quests">
                    Görevler
                </button>

                <button data-tab="daily">
                    Günlük
                </button>

                <button data-tab="collections">
                    Koleksiyonlar
                </button>
            </div>

            <div id="quests-content"></div>
        `;

        document.body.appendChild(this.panel);

        this.button.addEventListener(
            'click',
            () => this.toggle()
        );

        this.panel.querySelector('#close-quests')
            .addEventListener(
                'click',
                () => this.close()
            );

        this.panel.addEventListener(
            'click',
            event => {
                const button =
                    event.target.closest('button');

                if (!button) return;

                if (button.dataset.tab) {
                    this.activeTab =
                        button.dataset.tab;

                    this.refresh();

                    return;
                }

                if (button.dataset.quest) {
                    this.claimQuest(
                        button.dataset.quest,
                        button.dataset.daily === 'true'
                    );

                    return;
                }

                if (button.dataset.collection) {
                    if (
        this.redeemCollection(button.dataset.collection)
    ) {
        this.scene.saveSystem.save(false);
    }
                }
            }
        );

        document.querySelector('#bottom-bar')
            .addEventListener(
                'click',
                event => {
                    const button =
                        event.target.closest('button');

                    if (
                        button &&
                        button !== this.button
                    ) {
                        this.close();
                    }
                }
            );

        this.scene.input.keyboard.on(
            'keydown-ESC',
            () => this.close()
        );
    }

    toggle() {
        if (
            !this.panel.classList.contains('hidden')
        ) {
            this.close();
            return;
        }

        this.scene.placement.cancel();

        this.scene.productUI?.close?.();
        this.scene.decorationUI?.close?.();
        this.scene.checkoutSystem?.ui?.close?.();
        this.scene.attractionSystem?.ui?.close?.();
        this.scene.satisfactionSystem?.close?.();
        this.scene.securitySystem?.close?.();
        this.scene.cleaningSystem?.close?.();
        this.scene.ecommerceSystem?.ui?.close?.();
        this.scene.advertisingSystem?.close?.();

        this.scene.shopperCardSystem
            ?.cancelSelection?.();

        this.scene.shopperCardSystem
            ?.ui?.closeCustomer?.();

        document.querySelector('#shop-panel')
            ?.classList.add('hidden');

        this.panel.classList.remove('hidden');

        this.refresh();
    }

    close() {
        this.panel.classList.add('hidden');
    }

    renderQuest(quest, daily = false) {
        const claimed = daily
            ? this.claimedDaily.has(quest.id)
            : this.claimedQuests.has(quest.id);

        const progress = Math.min(
            quest.target,
            this.getProgress(quest, daily)
        );

        const completed =
            progress >= quest.target;

        const percent =
            progress / quest.target * 100;

        return `
            <div class="quest-card ${claimed ? 'claimed' : ''}">
                <div class="quest-title">
                    <h3>${quest.name}</h3>

                    <span>
                        ${claimed ? '✓' : completed ? '⭐' : '📋'}
                    </span>
                </div>

                <p>${quest.description}</p>

                <div class="quest-progress-label">
                    ${progress.toLocaleString()} /
                    ${quest.target.toLocaleString()}
                </div>

                <div class="quest-progress">
                    <div style="width:${percent}%"></div>
                </div>

                <div class="quest-rewards">
                    <span>🪙 ${quest.coins}</span>
                    <span>⭐ ${quest.xp} XP</span>
                </div>

                <button
                    data-quest="${quest.id}"
                    data-daily="${daily}"
                    ${!completed || claimed ? 'disabled' : ''}
                >
                    ${claimed
                ? 'Alındı'
                : completed
                    ? 'Ödülü Al'
                    : 'Devam Ediyor'
            }
                </button>
            </div>
        `;
    }

    renderCollections() {
        return QuestConfig.collections.map(
            collection => `
                <div class="collection-card">
                    <h3>${collection.name}</h3>

                    <div class="collection-items">
                        ${collection.items.map(
                item => `
                                <div class="collection-item ${this.getItemCount(item.id) > 0
                        ? 'owned'
                        : 'missing'
                    }">
                                    <span>
        ${item.png
            ? `<img
                src="${item.png}"
                width="46"
                height="46"
                style="object-fit:contain"
                alt="">`
            : item.icon}
    </span>
                                    <small>${item.name}</small>
                                    <strong>
                                        ×${this.getItemCount(item.id)}
                                    </strong>
                                </div>
                            `
            ).join('')}
                    </div>

                    <div class="quest-rewards">
                        ${collection.card
            ? (collection.card === 'product'
                ? '5 Ürün Kartı'
                : '5 Hızlı Teslimat Kartı')
            : (collection.coins
                ? collection.coins + ' Jeton · '
                : '') + collection.xp + ' XP'}
        </div>

                    <p>
                        Tamamlanma sayısı:
                        ${this.completedCollections[collection.id] ?? 0}
                    </p>

                    <button
                        data-collection="${collection.id}"
                        ${this.canRedeemCollection(collection)
                    ? ''
                    : 'disabled'
                }
                    >
                        Koleksiyonu Teslim Et
                    </button>
                </div>
            `
        ).join('');
    }

    refresh() {
        const count = this.getClaimableCount();

        this.button.textContent = count > 0
            ? `📋 Görevler (${count})`
            : '📋 Görevler';

        if (
            this.panel.classList.contains('hidden')
        ) {
            return;
        }

        this.panel.querySelectorAll('[data-tab]')
            .forEach(button => {
                button.classList.toggle(
                    'selected',
                    button.dataset.tab === this.activeTab
                );
            });

        let html = '';

        if (this.activeTab === 'quests') {
            html = QuestConfig.quests.filter(q=>q.id!=='kiosk994'||this.economy.level>=10).map(
                quest => this.renderQuest(quest)
            ).join('');
        }

        if (this.activeTab === 'daily') {
            html = `
                <p class="quest-help">
                    Günlük görevler gece yarısında yenilenir.
                </p>

                ${QuestConfig.dailyQuests.map(
                quest => this.renderQuest(quest, true)
            ).join('')}
            `;
        }

        if (this.activeTab === 'collections') {
            html = `
                <p class="quest-help">
                    Koleksiyon parçaları bulmak için müşterilere hizmet ver.
                </p>

                ${this.renderCollections()}
            `;
        }

        if (html === this.lastHTML) return;

        if (this.panel.matches(':active')) return;

        this.panel.querySelector(
            '#quests-content'
        ).innerHTML = html;

        this.lastHTML = html;
    }

    update() {
        this.checkDailyReset();
        this.refresh();
    }
}

function fly926(scene, customer, item) {
    if (
        typeof document === 'undefined' ||
        !customer?.position
    ) {
        return;
    }

    if (
        window.matchMedia(
            '(prefers-reduced-motion: reduce)'
        ).matches
    ) {
        return;
    }

    const button =
        document.getElementById('shop-button');

    const camera = scene.cameras?.main;

    const canvas = scene.game?.canvas;

    if (
        !camera ||
        !canvas ||
        !button ||
        !button.offsetWidth
    ) {
        return;
    }

    const rect =
        canvas.getBoundingClientRect();

    const target =
        button.getBoundingClientRect();

    const x =
        rect.left +
        (
            camera.x +
            (
                customer.position.x -
                camera.worldView.x
            ) * camera.zoom
        ) *
        rect.width /
        scene.scale.width;

    const y =
        rect.top +
        (
            camera.y +
            (
                customer.position.y -
                camera.worldView.y
            ) * camera.zoom
        ) *
        rect.height /
        scene.scale.height - 42;

    const endX =
        target.left + target.width / 2;

    const endY =
        target.top + target.height / 2;

    const el = document.createElement(
        item.png ? 'img' : 'span'
    );

    if (item.png) {
        el.src = item.png;
        el.alt = '';
    } else {
        el.textContent = item.icon;
    }

    el.style.cssText = `
        position: fixed;

        left: 0;
        top: 0;

        width: 46px;
        height: 46px;

        object-fit: contain;

        display: grid;
        place-items: center;

        font-size: 34px;

        z-index: 50000;

        pointer-events: none;
        user-select: none;

        will-change: transform, opacity;

        filter:
            drop-shadow(
                0 2px 3px
                rgba(0,0,0,.35)
            );
    `;

    const pos = (u, v, scale) =>
        `translate(
            ${u - 23}px,
            ${v - 23}px
        ) scale(${scale})`;

    document.body.appendChild(el);

    const anim = el.animate(
        [
            {
                transform: pos(x, y, .4),
                opacity: 0
            },
            {
                transform: pos(x, y - 40, 1.1),
                offset: .25,
                opacity: 1
            },
            {
                transform: pos(x, y - 40, 1),
                offset: .45,
                opacity: 1
            },
            {
                transform: pos(
                    x + (endX - x) * .45,
                    y + (endY - y) * .3 - 55,
                    .85
                ),
                offset: .7,
                opacity: 1
            },
            {
                transform: pos(endX, endY, .35),
                opacity: 0
            }
        ],
        {
            duration: 1250,
            easing: 'ease-in-out'
        }
    );

    anim.onfinish = () => {
        el.remove();

        button.animate(
            [
                { scale: '1' },
                { scale: '1.16' },
                { scale: '1' }
            ],
            {
                duration: 240,
                easing: 'ease-out'
            }
        );
    };

    anim.oncancel = () => {
        el.remove();
    };
}
