import { bindDecorationSpending } from '../systems/DecorationSpending.js';
import './ClassicAchievementsUI.css';

const ROOT = '/assets/classic-panels/';
const ART = ROOT + 'achievements/';

import { QuestConfig } from '../config/QuestConfig.js';

const ACHIEVEMENTS = [
    {
        name: 'Daha çok jeton kazan!',
        key: 'totalSales',
        targets: [100000, 25000000, 100000000]
    },
    {
        name: 'Dekorasyona jeton harca!',
        key: 'decorationSpent',
        targets: [500000, 2500000, 10000000]
    },
    {
        name: 'Daha çok müşteriye hizmet ver!',
        key: 'totalServed',
        targets: [1000, 10000, 100000]
    },
    {
        name: 'Arkadaşlarına hediye gönder!',
        key: 'giftsSent',
        targets: [100, 1000, 5000]
    }
 ];

for (const [name, key, targets] of [
    [
        'Ürün sat!',
        'customerSystem.totalProductsSold',
        [50, 500, 5000]
    ],
    [
        'Sipariş ver!',
        'delivery.statistics.totalOrders',
        [10, 100, 500]
    ],
    [
        'Sipariş teslim al!',
        'delivery.statistics.completedOrders',
        [10, 100, 500]
    ],
    [
        'Marketini temiz tut!',
        'cleaningSystem.totalCleaned',
        [10, 100, 1000]
    ],
    [
        'Ürün teslim al!',
        'delivery.statistics.receivedProducts',
        [100, 1000, 10000]
    ],
    [
        'Hırsız yakala!',
        'securitySystem.totalCaught',
        [3, 30, 300]
    ],
    [
        'Çevrim içi sipariş tamamla!',
        'ecommerceSystem.statistics.completedOrders',
        [5, 50, 500]
    ],
    [
        'Reklam kampanyası tamamla!',
        'advertisingSystem.statistics.campaignsCompleted',
        [3, 20, 100]
    ]
]) {
    ACHIEVEMENTS.push({
        name,
        key,
        targets
    });
}

const last =
    Math.ceil(ACHIEVEMENTS.length / 4) - 1;

export class ClassicAchievementsUI {
    constructor(scene) {
        this.scene = scene;

        bindDecorationSpending(scene);
        this.page = 0;

        this.panel = document.createElement('div');
        this.panel.id = 'classic-achievements';
        this.panel.hidden = true;

        document.body.appendChild(this.panel);

        this.panel.addEventListener('click', event => {
            const nav = event.target.closest(
                '[data-page-ca]'
            );

            if (nav) {
                this.page = Number(
                    nav.dataset.pageCa
                );

                this.render();
                return;
            }

            if (event.target.closest('[data-claim-rookie]')) {
                this.claimRookie();
                return;
            }
            if (
                event.target === this.panel ||
                event.target.closest('[data-close]')
            ) {
                this.close();
            }
        });

        this.timer = setInterval(() => {
            if (!this.panel.hidden) this.render();
        }, 1000);

        scene.events.once('shutdown', () => {
            clearInterval(this.timer);
            this.panel.remove();
        });
    }

    getProgress(achievement) {
        const value = Math.max(
            0,
            (achievement.key.includes('.')
        ? achievement.key.split('.').reduce(
            (v, k) => v?.[k],
            this.scene
        )
        : this.scene.customerSystem[achievement.key]
    ) || 0
        );

        const earned = achievement.targets.filter(
            target => value >= target
        ).length;

        const target = achievement.targets[
            Math.min(earned, achievement.targets.length - 1)
        ];

        return {
            value,
            earned,
            target,
            percentage: Math.min(100, value / target * 100)
        };
    }

    getRibbonCount() {
        return ACHIEVEMENTS.reduce(
            (sum, item) =>
                sum + this.getProgress(item).earned,
            0
        );
    }

    claimRookie() {
        const s = this.scene;
        if (this.getRibbonCount() < 10 || s.customerSystem.rookieAwardClaimed) return false;

        if (!s.economy.earnCash(3)) {

            return false;
        }
        s.customerSystem.rookieAwardClaimed = 1;
        if (!s.saveSystem.save(false)) {
            s.customerSystem.rookieAwardClaimed = 0;
            s.economy.spendCash(3);

            return false;
        }
        this.render();
        return true;
    }

    ribbon(earned) {
        return `
            <img class="ca-ribbon"
                src="${ART}ribbon-${earned
                    ? 'earned'
                    : 'locked'}.png">
        `;
    }

    renderAchievement(achievement) {
        const progress = this.getProgress(achievement);

        return `
            <article class="ca-achievement">
                <div class="ca-progress-section">
                    <strong>${achievement.name}</strong>

                    <div class="ca-progress"
        ${progress.earned === 3 ? 'hidden' : ''}>
                        <div class="ca-progress-fill"
                            style="width:${progress.percentage}%">
                        </div>

                        <span>
                            ${progress.value.toLocaleString('tr-TR')}
                            /
                            ${progress.target.toLocaleString('tr-TR')}
                        </span>
                    </div>
                </div>

                ${progress.earned === 3
        ? '<i class="ca-ok">✓</i>'
        : ''}

        <div class="ca-ribbons">
                    ${[0, 1, 2].map(index =>
                        this.ribbon(index < progress.earned)
                    ).join('')}
                </div>
            </article>
        `;
    }

    render() {
        const count = this.getRibbonCount();

        this.panel.innerHTML = `
            <section class="ca-window">

                <button class="ca-close" data-close>
                    <img src="${ROOT}common/close.png">
                </button>

                <h1>Başarıların!</h1>

                <div class="ca-summary">

                    <div class="ca-award">
                        <h2>Çaylak Ödülü!</h2>

                        <div class="ca-award-body">
                            <div class="ca-award-ribbon">
                                ${this.ribbon(true)}
                                <b>${Math.min(count, 10)}/10</b>
                            </div>

                            <strong>
                                Özel ödüller için
                                10 kurdele topla!
                            </strong>
                        </div>
                    </div>

                    <div class="ca-rewards">
                        <h2>Ödüller</h2>

                        <div class="ca-reward-items">
                            <div>
                                <img src="${ROOT}level-up/cash.png">
                                <b>3</b>
                            </div>
                        </div>
                        ${this.scene.customerSystem.rookieAwardClaimed
                            ? '<strong>Ödül Alındı!</strong>'
                            : count >= 10 ? '<button class="ca-claim" data-claim-rookie>Ödülü Al</button>' : ''}
                    </div>
                </div>

                <div class="ca-list">
                    <div class="ca-rows">
                        ${ACHIEVEMENTS.slice(this.page * 4, this.page * 4 + 4).map(item =>
                            this.renderAchievement(item)
                        ).join('')}
                    </div>

                    <div class="ca-arrows">
                        <button data-page-ca="${0}" ${this.page===0?"disabled":""}>⇈</button>
                        <button data-page-ca="${this.page-1}" ${this.page===0?"disabled":""}>⌃</button>
                        <button data-page-ca="${this.page+1}" ${this.page===last?"disabled":""}>⌄</button>
                        <button data-page-ca="${last}" ${this.page===last?"disabled":""}>⇊</button>
                    </div>

                    <footer>
                        Sayfa <b>${this.page + 1} / ${last + 1}</b>
                    </footer>
                </div>
            </section>
        `;
    }

    open() {
        this.render();
        this.panel.hidden = false;
    }

    close() {
        this.panel.hidden = true;
    }

    toggle() {
        this.panel.hidden ? this.open() : this.close();
    }
}

export function installClassicAchievementsUI(game) {
    const timer = setInterval(() => {
        const scene = game.scene.getScenes(true).find(
            scene => scene.customerSystem && scene.questSystem
        );

        if (!scene) return;

        const button = document.getElementById('quests-button');

        if (!button) return;

        clearInterval(timer);

        const ui = new Ribbons9971(scene);
        scene.classicAchievementsUI = ui;

        const basket =
            document.getElementById('shop-button');

        function album(e) {
            if (basket.dataset.oldShop) return;

            e.preventDefault();
            e.stopImmediatePropagation();

            ui.close();
            scene.questSystem.close();

            document.getElementById('shop-panel')
                ?.classList.add('hidden');

            openAlbum(scene, basket);
        }

        basket.addEventListener(
            'click',
            album,
            true
        );

        scene.events.once('shutdown', () => {
            basket.removeEventListener(
                'click',
                album,
                true
            );
        });

        button.title = 'Market Başarımları';

        button.addEventListener('click', event => {
            if (!event.isTrusted) return;

            event.preventDefault();
            event.stopImmediatePropagation();

            ui.toggle();
        }, true);

        if (import.meta.env.DEV) {
            window.marketAchievements = ui;
        }
    }, 200);
}


function openAlbum(scene, basket) {
    if (document.getElementById('mlAlbum')) {
        return;
    }

    const q = scene.questSystem;

    const list = QuestConfig.collections;

    const end = Math.ceil(list.length / 2) - 1;

    const d = document.createElement('dialog');

    d.id = 'mlAlbum';
    d.setAttribute('aria-label', 'Koleksiyon');

    let page = 0;
    let note = '';
    let old = '';

    const help =
        '';

    const pic = id =>
        '<img src="/assets/' + id + '.png" alt="">';

    function draw() {
        const rows = list.slice(
            page * 2,
            page * 2 + 2
        );

        const key = JSON.stringify([
            page,
            note,
            q.collectionItems
        ]);

        if (key === old) return;

        old = key;

        d.innerHTML = `
            <main>

                <h2>Koleksiyon</h2>

                <button data-go="x"
                    aria-label="Kapat">
                    ${pic('classic-panels/common/close')}
                </button>

                ${rows.map(k => `
                    <section>

                        <div class="ml-set">

                            <b>${k.name}</b>

                            <nav>

                                ${k.items.map(i => `
                                    <button
                                        data-go="hint"
                                        data-item="${i.id}">

                                        <span>

                                            ${tile923(i)}

                                            <small
                                                class="${
                                                    q.getItemCount(i.id) === 0
                                                    ? 'ml-missing'
                                                    : ''
                                                }">
                                                ${q.getItemCount(i.id)}/20
                                            </small>

                                            <i>+</i>

                                        </span>

                                        ${i.name}

                                    </button>
                                `).join('')}

                            </nav>

                        </div>

                        
    <aside>

        ${k.card
            ? `
                <div style="grid-column:1/-1">

                    ${pic(
                        'classic-cards/' +
                        (k.card === 'product'
                            ? 'instant-serve-card'
                            : 'quick-delivery-card')
                    )}

                    5 ${k.card === 'product'
                        ? 'Ürün Kartı'
                        : 'Hızlı Teslimat Kartı'}

                </div>
            `
            : `
                ${k.coins
                    ? `
                        <div>
                            ${pic('icons/coin')}
                            ${k.coins.toLocaleString('tr-TR')}
                            Jeton
                        </div>
                    `
                    : ''}

                <div style="${
                    k.coins
                        ? ''
                        : 'grid-column:1/-1'
                }">

                    ${pic('icons/xp-star')}
                    ${k.xp} XP

                </div>
            `
        }

    <button data-go="trade"
                                data-id="${k.id}"
                                ${q.canRedeemCollection(k)
                                    ? ''
                                    : 'disabled'}>
                                Takas Et
                            </button>

                        </aside>

                    </section>
                `).join('')}

                ${[
                    page - 1,
                    0,
                    page + 1,
                    end
                ].map((n, i) => `

                    <button
                        class="arrow"
                        data-go="${n}"
                        style="
                            ${i < 2 ? 'left' : 'right'}:-3cqw;
                            top:${i % 2 ? 55 : 36}%;
                            height:${i % 2 ? 5 : 11}cqw;
                        "
                        ${n < 0 || n > end || page === n
                            ? 'disabled'
                            : ''}>

                        ${['‹', '«', '›', '»'][i]}

                    </button>

                `).join('')}

                <footer>

                    

                    <span>
                        ${note || help}
                    </span>

                    <strong>
                        Sayfa ${page + 1} / ${end + 1}
                    </strong>

                </footer>

            </main>
        `;
    }

    d.onclick = e => {
        const btn = e.target.closest('button');

        if (!btn || btn.disabled) return;

        const g = btn.dataset.go;

        if (g === 'x' || g === 'shop') {
            d.close();

            if (g === 'shop') {
                basket.dataset.oldShop = '1';

                try {
                    basket.click();
                } finally {
                    delete basket.dataset.oldShop;
                }
            }

            return;
        }

        if (g === 'trade') {
            if (!q.redeemCollection(btn.dataset.id)) {
                return;
            }

            note = scene.saveSystem.save(false) === false
                ? 'Takas yapıldı, kayıt başarısız.'
                : 'Takas tamamlandı. Ödülünü aldın!';

        } else if (g === 'hint') {

            const item = list
                .flatMap(k => k.items)
                .find(i => i.id === btn.dataset.item);

            note =
                item.name +
                ' · ' +
                q.getItemCount(item.id) +
                ' adet. ' +
                help;

        } else {
            page = Number(g);
            note = '';
        }

        draw();
    };

    draw();

    document.body.append(d);

    d.showModal();

    const timer = setInterval(draw, 600);

    d.onclose = () => {
        clearInterval(timer);
        d.remove();
    };
}

const sheets923 = [];


function tile923(t) {

    if (t.png) {
        return `
            <img
                class="ml-real-collection-icon"
                src="${t.png}"
                alt=""
                draggable="false"

                style="
                    width: 67%;
                    height: 67%;
                    object-fit: contain;

                    position: absolute;

                    left: 16%;
                    top: 16%;

                    pointer-events: none;

                    filter:
                        drop-shadow(
                            0 2px 1px
                            rgba(0,0,0,.12)
                        );
                "
            >
        `;
    }

    const sheet = Math.floor(t.r / 2);

    if (!sheets923.includes(sheet)) {
        return t.icon;
    }

    const x = [332, 398, 463, 529][t.i];

    const y = t.r % 2 ? 319 : 216;

    return `
        <div style="
            width:65%;
            aspect-ratio:1;

            clip-path:polygon(
                0 0,
                76% 0,
                76% 10%,
                100% 10%,
                100% 100%,
                0 100%
            );

            background:
                url('/assets/album923/${sheet}.png')
                ${(x - 20) / 904 * 100}%
                ${(y - 20) / 492 * 100}%
                /2360% 1330%
                no-repeat;
        "></div>
    `;
}


import {Ribbons9971} from './Ribbons9971.js';
import './Ribbons9971.css';
