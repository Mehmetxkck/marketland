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

        claimed.add(id);

        this.economy.earn(quest.coins);
        this.economy.addXP(quest.xp);

        this.scene.showMessage(
            `Quest completed! +${quest.coins} coins, +${quest.xp} XP`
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
                this.tryCollectionDrop();
            }

            return result;
        };
    }

    tryCollectionDrop() {
        if (
            Math.random() >=
            QuestConfig.collectionDropChance
        ) {
            return;
        }

        const collections =
            QuestConfig.collections;

        const collection = collections[
            Math.floor(
                Math.random() * collections.length
            )
        ];

        const item = collection.items[
            Math.floor(
                Math.random() * collection.items.length
            )
        ];

        this.collectionItems[item.id] =
            (this.collectionItems[item.id] ?? 0) + 1;

        this.scene.showMessage(
            `Collection item found: ${item.icon} ${item.name}!`
        );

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
        const collection =
            QuestConfig.collections.find(
                item => item.id === id
            );

        if (!collection) return false;

        if (!this.canRedeemCollection(collection)) {
            return false;
        }

        for (const item of collection.items) {
            this.collectionItems[item.id]--;
        }

        this.completedCollections[id] =
            (this.completedCollections[id] ?? 0) + 1;

        this.economy.earn(collection.coins);
        this.economy.addXP(collection.xp);

        this.scene.showMessage(
            `${collection.name} completed!`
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
                <h2>📋 Quests & Collections</h2>
                <button id="close-quests">✕</button>
            </div>

            <div class="quest-tabs">
                <button data-tab="quests">
                    Quests
                </button>

                <button data-tab="daily">
                    Daily
                </button>

                <button data-tab="collections">
                    Collections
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
                    this.redeemCollection(
                        button.dataset.collection
                    );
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
                ? 'Claimed'
                : completed
                    ? 'Claim Reward'
                    : 'In Progress'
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
                                    <span>${item.icon}</span>
                                    <small>${item.name}</small>
                                    <strong>
                                        ×${this.getItemCount(item.id)}
                                    </strong>
                                </div>
                            `
            ).join('')}
                    </div>

                    <div class="quest-rewards">
                        <span>🪙 ${collection.coins}</span>
                        <span>⭐ ${collection.xp} XP</span>
                    </div>

                    <p>
                        Completed:
                        ${this.completedCollections[collection.id] ?? 0}
                    </p>

                    <button
                        data-collection="${collection.id}"
                        ${this.canRedeemCollection(collection)
                    ? ''
                    : 'disabled'
                }
                    >
                        Redeem Collection
                    </button>
                </div>
            `
        ).join('');
    }

    refresh() {
        const count = this.getClaimableCount();

        this.button.textContent = count > 0
            ? `📋 Quests (${count})`
            : '📋 Quests';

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
            html = QuestConfig.quests.map(
                quest => this.renderQuest(quest)
            ).join('');
        }

        if (this.activeTab === 'daily') {
            html = `
                <p class="quest-help">
                    Daily quests reset at local midnight.
                </p>

                ${QuestConfig.dailyQuests.map(
                quest => this.renderQuest(quest, true)
            ).join('')}
            `;
        }

        if (this.activeTab === 'collections') {
            html = `
                <p class="quest-help">
                    Serve customers to discover collection items.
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