import { FriendConfig } from '../config/FriendConfig.js';

import '../ui/friends.css';

const STORAGE_KEY = 'marketland-friends-v1';

export default class FriendSystem {
    constructor(scene) {
        this.scene = scene;
        this.economy = scene.economy;

        this.friends = structuredClone(
            FriendConfig.startingFriends
        );

        this.dailyDate = this.getDate();

        this.visited = new Set();
        this.helped = new Set();
        this.gifted = new Set();

        this.inbox = [];

        this.statistics = {
            visits: 0,
            helps: 0,
            giftsSent: 0,
            giftsReceived: 0,
            earnedCoins: 0
        };

        this.activeTab = 'neighbors';
        this.selectedFriend = null;

        this.load();

        this.createUI();

        this.checkDailyReset();

        this.refresh();

        scene.time.addEvent({
            delay: 10000,
            loop: true,
            callback: () => {
                this.checkDailyReset();
                this.refresh();
            }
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

    checkDailyReset() {
        const today = this.getDate();

        if (today === this.dailyDate) return;

        this.dailyDate = today;

        this.visited.clear();
        this.helped.clear();
        this.gifted.clear();

        this.save();
    }

    getFriend(id) {
        return this.friends.find(
            friend => friend.id === id
        );
    }

    addFriend(name) {
        name = String(name).trim().slice(0, 24);

        if (!name) return false;

        if (
            this.friends.length >=
            FriendConfig.maxFriends
        ) {
            this.scene.showMessage(
                'Friend list is full!'
            );

            return false;
        }

        if (
            this.friends.some(
                friend =>
                    friend.name.toLowerCase() ===
                    name.toLowerCase()
            )
        ) {
            this.scene.showMessage(
                'This neighbor already exists!'
            );

            return false;
        }

        this.friends.push({
            id: crypto.randomUUID(),
            name,
            marketName: `${name}'s Market`,
            level: 1 + Math.floor(Math.random() * 30),
            avatar: '👤',
            shelves: 4 + Math.floor(Math.random() * 12)
        });

        this.save();
        this.refresh();

        return true;
    }

    visitFriend(id) {
        this.checkDailyReset();

        const friend = this.getFriend(id);

        if (!friend) return;

        this.selectedFriend = id;
        this.activeTab = 'visit';

        if (!this.visited.has(id)) {
            this.visited.add(id);

            this.statistics.visits++;

            this.statistics.earnedCoins +=
                FriendConfig.dailyVisitReward;

            this.economy.earn(
                FriendConfig.dailyVisitReward
            );

            this.scene.showMessage(
                `Visit reward: +${FriendConfig.dailyVisitReward} coins`
            );
        }

        this.save();
        this.refresh();
    }

    helpFriend(id) {
        this.checkDailyReset();

        const friend = this.getFriend(id);

        if (!friend) return false;

        if (this.helped.has(id)) {
            return false;
        }

        if (!this.visited.has(id)) {
            return false;
        }

        this.helped.add(id);

        this.statistics.helps++;

        this.statistics.earnedCoins +=
            FriendConfig.dailyHelpReward;

        this.economy.earn(
            FriendConfig.dailyHelpReward
        );

        this.economy.addXP(
            FriendConfig.dailyHelpXP
        );

        this.scene.showMessage(
            `You helped ${friend.name}! +100 coins`
        );

        this.save();
        this.refresh();

        return true;
    }

    sendGift(friendId, giftId) {
        this.checkDailyReset();

        const friend = this.getFriend(friendId);

        const gift = FriendConfig.gifts.find(
            item => item.id === giftId
        );

        if (!friend || !gift) return false;

        if (this.gifted.has(friendId)) {
            this.scene.showMessage(
                'Daily gift already sent!'
            );

            return false;
        }

        this.gifted.add(friendId);

        this.statistics.giftsSent++;

        const returnGift = FriendConfig.gifts[
            Math.floor(
                Math.random() *
                FriendConfig.gifts.length
            )
        ];

        this.inbox.push({
            id: crypto.randomUUID(),
            sender: friend.name,
            giftId: returnGift.id,
            claimed: false
        });

        this.scene.showMessage(
            `Gift sent to ${friend.name}!`
        );

        this.save();
        this.refresh();

        return true;
    }

    claimGift(id) {
        const entry = this.inbox.find(
            item => item.id === id
        );

        if (!entry || entry.claimed) {
            return false;
        }

        const gift = FriendConfig.gifts.find(
            item => item.id === entry.giftId
        );

        if (!gift) return false;

        switch (gift.id) {
            case 'coins':
                this.economy.earn(gift.quantity);
                break;

            case 'xp':
                this.economy.addXP(gift.quantity);
                break;

            case 'groceries':
            case 'fruits': {
                const type = gift.id === 'groceries'
                    ? 'shelf'
                    : 'fruit';

                const inventory = this.scene.inventory;

                if (!inventory.reserve(gift.quantity)) {
                    this.scene.showMessage(
                        'Warehouse is full!'
                    );

                    return false;
                }

                if (
                    !inventory.receive(
                        type,
                        gift.quantity
                    )
                ) {
                    inventory.release(gift.quantity);

                    return false;
                }

                break;
            }

            default:
                return false;
        }

        entry.claimed = true;

        this.statistics.giftsReceived++;

        this.scene.showMessage(
            `Gift received: ${gift.name}`
        );

        this.save();
        this.refresh();

        return true;
    }

    getPendingGifts() {
        return this.inbox.filter(
            item => !item.claimed
        ).length;
    }

    escape(value) {
        const element =
            document.createElement('div');

        element.textContent = String(value);

        return element.innerHTML;
    }

    createUI() {
        this.button =
            document.querySelector('#friends-button');

        this.panel =
            document.createElement('section');

        this.panel.id = 'friends-panel';
        this.panel.className = 'hidden';

        this.panel.innerHTML = `
            <div class="friends-header">
                <h2>👥 Friends & Neighbors</h2>
                <button id="close-friends">✕</button>
            </div>

            <div class="friends-tabs">
                <button data-tab="neighbors">
                    Neighbors
                </button>

                <button data-tab="gifts">
                    Gifts
                </button>

                <button data-tab="statistics">
                    Statistics
                </button>
            </div>

            <div id="friends-content"></div>
        `;

        document.body.appendChild(this.panel);

        this.button.addEventListener(
            'click',
            () => this.toggle()
        );

        this.panel.querySelector('#close-friends')
            .addEventListener(
                'click',
                () => this.close()
            );

        this.panel.addEventListener(
            'click',
            event => this.handleClick(event)
        );

        this.panel.addEventListener(
            'submit',
            event => {
                if (
                    event.target.id !==
                    'add-friend-form'
                ) return;

                event.preventDefault();

                const input = event.target.querySelector(
                    'input'
                );

                this.addFriend(input.value);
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

    handleClick(event) {
        const button =
            event.target.closest('button');

        if (!button || button.disabled) return;

        const data = button.dataset;

        if (data.tab) {
            this.activeTab = data.tab;
            this.refresh();

        } else if (data.visit) {
            this.visitFriend(data.visit);

        } else if (data.help) {
            this.helpFriend(data.help);

        } else if (data.gift) {
            this.sendGift(
                data.friend,
                data.gift
            );

        } else if (data.claim) {
            this.claimGift(data.claim);

        } else if (data.back) {
            this.activeTab = 'neighbors';
            this.selectedFriend = null;
            this.refresh();
        }
    }

    toggle() {
        if (
            !this.panel.classList.contains('hidden')
        ) {
            this.close();
            return;
        }

        const s = this.scene;

        s.placement.cancel();

        s.productUI?.close?.();
        s.decorationUI?.close?.();
        s.checkoutSystem?.ui?.close?.();
        s.attractionSystem?.ui?.close?.();
        s.satisfactionSystem?.close?.();
        s.securitySystem?.close?.();
        s.cleaningSystem?.close?.();
        s.deliveryCardSystem?.close?.();
        s.ecommerceSystem?.ui?.close?.();
        s.advertisingSystem?.close?.();
        s.questSystem?.close?.();

        s.shopperCardSystem?.cancelSelection?.();
        s.shopperCardSystem?.ui?.closeCustomer?.();

        document.querySelector('#shop-panel')
            ?.classList.add('hidden');

        this.activeTab = 'neighbors';

        this.panel.classList.remove('hidden');

        this.checkDailyReset();
        this.refresh();
    }

    close() {
        this.panel.classList.add('hidden');
    }

    renderNeighbors() {
        return `
            <div class="friends-summary">
                Neighbors:
                ${this.friends.length} /
                ${FriendConfig.maxFriends}
            </div>

            <form id="add-friend-form">
                <input
                    type="text"
                    maxlength="24"
                    placeholder="Neighbor name"
                    required
                >

                <button type="submit">
                    + Add Neighbor
                </button>
            </form>

            <div class="friends-grid">
                ${this.friends.map(friend => `
                    <div class="friend-card">
                        <div class="friend-avatar">
                            ${friend.avatar}
                        </div>

                        <h3>
                            ${this.escape(friend.name)}
                        </h3>

                        <p>
                            ⭐ Level ${friend.level}
                        </p>

                        <small>
                            ${this.visited.has(friend.id)
                ? '✓ Visited today'
                : 'Not visited today'
            }
                        </small>

                        <button data-visit="${friend.id}">
                            Visit Market
                        </button>
                    </div>
                `).join('')}
            </div>
        `;
    }

    renderMarket(friend) {
        const colors = [
            '#bc945f',
            '#75b7d1',
            '#87b75a',
            '#d7a25f'
        ];

        const shelves = Array.from(
            { length: Math.min(friend.shelves, 18) },
            (_, index) => {
                const x = index % 5;
                const y = Math.floor(index / 5);

                return { x, y };
            }
        ).sort(
            (a, b) => a.x + a.y - b.x - b.y
        );

        return `
            <svg
                viewBox="0 0 500 280"
                class="neighbor-market-preview"
            >
                <rect
                    width="500"
                    height="280"
                    fill="#94be76"
                />

                <polygon
                    points="30,135 250,25 470,135 250,245"
                    fill="#f4e5c8"
                    stroke="#b6a27e"
                    stroke-width="3"
                />

                <polygon
                    points="30,135 250,25 250,0 30,110"
                    fill="#fff2d7"
                />

                <polygon
                    points="250,25 470,135 470,110 250,0"
                    fill="#d9c6a5"
                />

                ${shelves.map((item, index) => {
            const px =
                250 + (item.x - item.y) * 36;

            const py =
                55 + (item.x + item.y) * 18;

            const color =
                colors[index % colors.length];

            return `
                        <g transform="translate(${px},${py})">
                            <polygon
                                points="-22,-28 0,-39 24,-27 2,-16"
                                fill="#ead2a7"
                            />

                            <polygon
                                points="-22,-28 2,-16 2,16 -22,4"
                                fill="${color}"
                            />

                            <polygon
                                points="2,-16 24,-27 24,5 2,16"
                                fill="#8e7455"
                            />

                            <rect
                                x="-18"
                                y="-20"
                                width="6"
                                height="10"
                                rx="1"
                                fill="#e56d50"
                            />

                            <rect
                                x="-10"
                                y="-16"
                                width="6"
                                height="10"
                                rx="1"
                                fill="#f5d15c"
                            />
                        </g>
                    `;
        }).join('')}

                <text
                    x="250"
                    y="268"
                    text-anchor="middle"
                    font-size="13"
                    font-weight="bold"
                    fill="#41652c"
                >
                    Neighbor Market Preview
                </text>
            </svg>
        `;
    }

    renderVisit() {
        const friend = this.getFriend(
            this.selectedFriend
        );

        if (!friend) {
            return this.renderNeighbors();
        }

        return `
            <button data-back="true">
                ← Back to Neighbors
            </button>

            <h2 class="neighbor-title">
                ${this.escape(friend.marketName)}
            </h2>

            <p class="neighbor-level">
                ⭐ Level ${friend.level}
            </p>

            ${this.renderMarket(friend)}

            <div class="neighbor-help">
                <h3>Help your neighbor</h3>

                <p>
                    Reward: 100 Coins + 10 XP
                </p>

                <button
                    data-help="${friend.id}"
                    ${this.helped.has(friend.id)
                ? 'disabled'
                : ''}
                >
                    ${this.helped.has(friend.id)
                ? '✓ Helped Today'
                : 'Help Market'}
                </button>
            </div>

            <h3>🎁 Send a Gift</h3>

            <div class="gift-grid">
                ${FriendConfig.gifts.map(gift => `
                    <div class="gift-card">
                        <span>${gift.icon}</span>

                        <strong>${gift.name}</strong>

                        <button
                            data-friend="${friend.id}"
                            data-gift="${gift.id}"
                            ${this.gifted.has(friend.id)
                        ? 'disabled'
                        : ''}
                        >
                            ${this.gifted.has(friend.id)
                        ? 'Sent'
                        : 'Send'}
                        </button>
                    </div>
                `).join('')}
            </div>
        `;
    }

    renderGifts() {
        const entries = this.inbox.filter(
            item => !item.claimed
        );

        if (!entries.length) {
            return `
                <div class="friends-empty">
                    <span>🎁</span>
                    <h3>No new gifts</h3>
                    <p>
                        Send gifts to your neighbors
                        to receive gifts in return.
                    </p>
                </div>
            `;
        }

        return `
            <div class="gift-grid">
                ${entries.map(entry => {
            const gift =
                FriendConfig.gifts.find(
                    item =>
                        item.id === entry.giftId
                );

            if (!gift) return '';

            return `
                        <div class="gift-card">
                            <span>${gift.icon}</span>

                            <strong>${gift.name}</strong>

                            <small>
                                From:
                                ${this.escape(entry.sender)}
                            </small>

                            <button data-claim="${entry.id}">
                                Accept
                            </button>
                        </div>
                    `;
        }).join('')}
            </div>
        `;
    }

    renderStatistics() {
        const stats = [
            ['Neighbors', this.friends.length],
            ['Market visits', this.statistics.visits],
            ['Neighbors helped', this.statistics.helps],
            ['Gifts sent', this.statistics.giftsSent],
            ['Gifts received', this.statistics.giftsReceived],
            ['Coins earned', this.statistics.earnedCoins]
        ];

        return `
            <div class="friend-statistics">
                ${stats.map(([label, value]) => `
                    <div>
                        <span>${label}</span>
                        <strong>
                            ${value.toLocaleString()}
                        </strong>
                    </div>
                `).join('')}
            </div>
        `;
    }

    refresh() {
        const pending = this.getPendingGifts();

        const label = pending
            ? `Friends (${pending})`
            : 'Friends';

        const labelElement = this.button.querySelector(
            '.market-menu-label'
        );

        if (labelElement) {
            labelElement.textContent = label;
        } else {
            this.button.textContent = `👥 ${label}`;
        }

        if (
            this.panel.classList.contains('hidden')
        ) return;

        this.panel.querySelectorAll('[data-tab]')
            .forEach(button => {
                button.classList.toggle(
                    'selected',
                    button.dataset.tab === this.activeTab
                );
            });

        const content = this.panel.querySelector(
            '#friends-content'
        );

        if (content.contains(document.activeElement)) {
            if (
                document.activeElement.tagName === 'INPUT'
            ) return;
        }

        let html = '';

        switch (this.activeTab) {
            case 'neighbors':
                html = this.renderNeighbors();
                break;

            case 'visit':
                html = this.renderVisit();
                break;

            case 'gifts':
                html = this.renderGifts();
                break;

            case 'statistics':
                html = this.renderStatistics();
                break;
        }

        if (html !== this.lastHTML) {
            content.innerHTML = html;
            this.lastHTML = html;
        }
    }

    save() {
        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify({
                    version: 1,
                    friends: this.friends,
                    dailyDate: this.dailyDate,
                    visited: [...this.visited],
                    helped: [...this.helped],
                    gifted: [...this.gifted],
                    inbox: this.inbox,
                    statistics: this.statistics
                })
            );

            this.scene.saveSystem?.save(false);

            return true;

        } catch (error) {
            console.error(
                'Friend save failed:',
                error
            );

            return false;
        }
    }

    load() {
        try {
            const raw =
                localStorage.getItem(STORAGE_KEY);

            if (!raw) return;

            const data = JSON.parse(raw);

            if (data.version !== 1) return;

            this.friends =
                data.friends ?? this.friends;

            this.dailyDate =
                data.dailyDate ?? this.getDate();

            this.visited = new Set(
                data.visited ?? []
            );

            this.helped = new Set(
                data.helped ?? []
            );

            this.gifted = new Set(
                data.gifted ?? []
            );

            this.inbox = data.inbox ?? [];

            Object.assign(
                this.statistics,
                data.statistics ?? {}
            );

        } catch (error) {
            console.error(
                'Friend load failed:',
                error
            );
        }
    }
}