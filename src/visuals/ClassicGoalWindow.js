
import { QuestConfig } from '../config/QuestConfig.js';

export function showGoals(q) {
    if (!q || document.querySelector('#mlGoals')) return;

    q.close();
    q.checkDailyReset();

    const d = document.createElement('dialog');

    d.id = 'mlGoals';
    d.setAttribute('aria-label', 'Görevler');

    const img = path =>
        '<img alt="" src="' +
        import.meta.env.BASE_URL +
        'assets/' + path + '.png">';

    const coin = img('icons/coin');
    const star = img('icons/xp-star');

    const sets = [
        [
            'Özel Hizmet!',
            'Müşterilerini bekletme. Reyonları dolu tut, satış yap ve ilk hedeflerine ulaş!',
            QuestConfig.quests.slice(0, 3)
        ],
        [
            'Marketini Büyüt!',
            'Alanını genişlet, marketini güzelleştir ve güvenliğini sağla.',
            QuestConfig.quests.slice(3, 6)
        ],
        [
            'İşinin Ustası!',
            'Yeni müşterilere ulaşmak için reklam ver ve çevrim içi siparişleri tamamla.',
            QuestConfig.quests.slice(6, 9)
        ],
        [
            'Günlük Görevler',
            'Bugünkü hedeflerin gece yarısında yenilenir.',
            QuestConfig.dailyQuests
        ]
    ];

    const icons = [
        'customers/daily',
        'icons/coin',
        'build-ui/basket',
        'normal-menu/expand',
        'icons/luxury',
        'build-ui/crown',
        'normal-menu/delivery',
        'normal-menu/discount',
        'icons/xp-star'
    ];

    const hints = [
        'Kasada ödemesini tamamlayan her müşteri sayılır.',
        'Müşteri ödemelerinden kazandığın jetonlar sayılır.',
        'Reyonları doldur. Müşterilerin satın aldığı ürünler sayılır.',
        'Alt menüden Marketi Genişlet seçeneğini aç.',
        'Dekorasyonlarla marketinin lüks puanını artır.',
        'Güvenlik sisteminle hırsızları yakala.',
        'E-ticaret makinesinden gelen siparişleri tamamla.',
        'Reklam kampanyası başlat ve bitmesini bekle.',
        'Satış ve görevlerden XP kazanarak seviye atla.'
    ];

    const taken = (i, t) =>
        (i === 3
            ? q.claimedDaily
            : q.claimedQuests
        ).has(t.id);

    let page = sets.findIndex(
        (g, i) => g[2].some(t => !taken(i, t))
    );

    if (page < 0) page = 0;

    let hint = -1;
    let prev = '';

    d.innerHTML = `
    <style>

    #mlGoals {
        position: fixed;
        inset: 0;
        margin: auto;
        padding: 0;
        border: 0;
        background: transparent;

        width: min(790px, 94vw, 110dvh);
        max-width: none;
        max-height: none;

        overflow: visible;
        color: #334f60;

        font: 600 16px Fredoka, Arial, sans-serif;
        container-type: inline-size;
    }

    #mlGoals::backdrop {
        background: rgba(8, 21, 38, 0.40);
    }

    #mlGoals * {
        box-sizing: border-box;
    }

    #mlGoals main {
        background: #e4edff;
        border: .8cqw solid white;
        border-radius: 1.8cqw;

        padding: 2.4cqw 4cqw 4.3cqw;
        text-align: center;

        box-shadow: 0 1cqw 3cqw #0005;
    }

    #mlGoals header,
    #mlGoals section {
        background: #a2becb;
        border-radius: 1.3cqw;
        position: relative;
    }

    #mlGoals header {
        height: 20cqw;
        padding: 2.5cqw 1.8cqw 0 12cqw;
    }

    #mlGoals header img {
        position: absolute;

        left: -8cqw;
        top: -7cqw;

        width: 27cqw;
        height: 29cqw;

        object-fit: cover;
        object-position: top;

        pointer-events: none;
    }

    #mlGoals b {
        position: absolute;

        top: -3cqw;
        left: 0;
        right: 0;

        color: #ffca23;
        font-size: 4.8cqw;
        line-height: 1.2;

        paint-order: stroke fill;

        -webkit-text-stroke: .65cqw #813900;

        text-shadow: 0 .35cqw #713400;
    }

    #mlGoals aside,
    #mlGoals article,
    #mlGoals footer {
        background: #faf9f4;
        border-radius: 1.2cqw;

        box-shadow: .18cqw .25cqw #58717e;
    }

    #mlGoals aside {
        padding: 2cqw 1.6cqw 1cqw 7cqw;

        text-align: left;
        font-size: 2.35cqw;
        line-height: 1.22;

        height: 13cqw;
    }

    #mlGoals section {
        margin-top: 1.7cqw;
        padding: 2.6cqw 1.5cqw 4.4cqw;
    }

    #mlGoals nav,
    #mlGoals footer,
    #mlGoals menu {
        display: flex;
        align-items: center;
        justify-content: space-around;
    }

    #mlGoals article {
        position: relative;

        width: 24cqw;
        height: 29cqw;

        padding: 1cqw;

        font-size: 1.95cqw;
        line-height: 1.06;
    }

    #mlGoals article img {
        display: block;

        margin: 0 auto 1cqw;

        width: 12cqw;
        height: 12cqw;

        object-fit: contain;
    }

    #mlGoals strong {
        position: absolute;

        bottom: 4.4cqw;
        left: 0;
        right: 0;

        font-size: 3.3cqw;
    }

    #mlGoals em {
        display: block;

        color: #8bc120;

        font: 900 7cqw/1 Arial;

        -webkit-text-stroke: .22cqw #51601b;
    }

    #mlGoals button {
        cursor: pointer;

        background: linear-gradient(
            #a2da52,
            #438d15
        );

        color: white;

        border: .22cqw solid #407422;
        border-radius: .65cqw;

        font: 600 2.5cqw Fredoka, Arial, sans-serif;

        text-shadow:
            0 .16cqw .24cqw #243b29;

        padding: 0 1.4cqw;

        height: 5.4cqw;

        white-space: nowrap;
    }

    #mlGoals button:hover {
        filter: brightness(1.12);
    }

    #mlGoals article button {
        position: absolute;

        bottom: -.8cqw;
        left: 50%;

        transform: translateX(-50%);

        height: 3.6cqw;
        font-size: 2cqw;
    }

    #mlGoals footer {
        height: 13.5cqw;
        margin-top: 3.5cqw;

        position: relative;
        justify-content: center;

        gap: 1cqw;
        font-size: 2.6cqw;
    }

    #mlGoals footer b {
        font-size: 3.6cqw;
        top: -2.2cqw;
    }

    #mlGoals footer img {
        width: 7cqw;
        height: 7cqw;
        object-fit: contain;
    }

    #mlGoals menu {
        position: absolute;

        bottom: -2.5cqw;
        left: 0;
        right: 0;

        padding: 0;
        margin: 0;

        justify-content: center;
        gap: 1cqw;

        font-size: 2cqw;
    }

    #mlGoals menu button:not(:last-child) {
        background: linear-gradient(
            #58b4df,
            #076492
        );

        border-color: #265a76;
    }

    #mlGoals menu button:last-child {
        width: 23cqw;
    }

    #mlGoals button[data-act=x] {
        position: absolute;

        top: -2cqw;
        right: -2cqw;

        background: none;
        border: 0;
        padding: 0;

        width: 5cqw;
    }

    #mlGoals button[data-act=x] img {
        width: 100%;
    }

    </style>

    <main></main>
    `;

    function draw() {
        const [title, text, items] = sets[page];

        const daily = page === 3;

        const state = items.map(t => [
            Math.min(
                q.getProgress(t, daily),
                t.target
            ),
            taken(page, t)
        ]);

        const key = JSON.stringify([
            page,
            hint,
            state
        ]);

        if (prev === key) return;

        prev = key;

        const base = daily ? 0 : page * 3;

        const left = items.filter(
            (t, i) => !state[i][1]
        );

        const sum = k =>
            left.reduce(
                (n, t) => n + t[k],
                0
            ).toLocaleString('tr-TR');

        d.querySelector('main').innerHTML = `
            <header>

                <aside>
                    ${hint < 0
                        ? text
                        : hints[base + hint]}
                </aside>

                ${img('suppliers/janice')}

                <b>${title}</b>

            </header>

            <section>

                <nav>
                    ${items.map((t, i) => {
                        const [n, done] = state[i];

                        const ready = n >= t.target;

                        return `
                            <article>

                                ${img(icons[base + i])}

                                ${t.description}

                                <strong>
                                    ${ready
                                        ? '<em>✓</em>'
                                        : n.toLocaleString('tr-TR')
                                          + '/'
                                          + t.target.toLocaleString('tr-TR')}
                                </strong>

                                ${done ? '' : `
                                    <button data-act="${i}">
                                        ${ready
                                            ? 'Ödülü Al'
                                            : hint === i
                                                ? 'Geri'
                                                : 'Göster'}
                                    </button>
                                `}

                            </article>
                        `;
                    }).join('')}
                </nav>

                <footer>

                    <b>
                        ${left.length === 3
                            ? 'Ödüller'
                            : 'Kalan Ödüller'}
                    </b>

                    ${left.length
                        ? coin
                          + sum('coins')
                          + ' Jeton '
                          + star
                          + sum('xp')
                          + ' XP'
                        : 'Tüm ödüller alındı!'}

                </footer>

                <menu>

                    <button data-act="prev"
                        aria-label="Önceki">
                        ‹
                    </button>

                    ${page + 1}/4

                    <button data-act="next"
                        aria-label="Sonraki">
                        ›
                    </button>

                    <button data-act="list">
                        Görev Listesi
                    </button>

                    <button data-act="ok">
                        Tamam
                    </button>

                </menu>

            </section>

            <button aria-label="Kapat"
                data-act="x">
                ${img('classic-panels/common/close')}
            </button>
        `;
    }

    d.onclick = e => {
        const act =
            e.target.closest('button')?.dataset.act;

        if (!act) return;

        if (['ok', 'x', 'list'].includes(act)) {
            d.close();

            if (act === 'list') {
                q.activeTab = 'quests';
                q.toggle();
            }

            return;
        }

        if (act === 'prev' || act === 'next') {
            page = (
                page + (act === 'prev' ? 3 : 1)
            ) % 4;

            hint = -1;
        } else {
            const i = Number(act);

            const t = sets[page][2][i];

            q.checkDailyReset();

            if (q.isCompleted(t, page === 3)) {
                q.claimQuest(t.id, page === 3);

                q.scene.saveSystem?.save(false);

                hint = -1;
            } else {
                hint = hint === i ? -1 : i;
            }
        }

        draw();
    };

    draw();

    document.body.append(d);

    d.showModal();

    const timer = setInterval(draw, 500);

    d.onclose = () => {
        clearInterval(timer);
        d.remove();
    };
}
