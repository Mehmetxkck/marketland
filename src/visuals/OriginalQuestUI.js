import QuestSystem from '../systems/QuestSystem.js';

import './original-quests.css';

const QUEST_CHARACTERS = {
    first_market: {
        name: 'Market Müdürü',
        icon: '👨🏻‍💼',
        color: 'blue',
        message: 'Hoş geldin! Marketini birlikte büyütelim.'
    },

    first_sales: {
        name: 'İş Danışmanı',
        icon: '👩🏻‍💼',
        color: 'green',
        message: 'Müşterilerinin alışverişe devam etmesini sağla!'
    },

    products: {
        name: 'Reyon Görevlisi',
        icon: '👨🏻‍🍳',
        color: 'orange',
        message: 'Reyonların boş kalmasın.'
    },

    expansion: {
        name: 'İnşaat Sorumlusu',
        icon: '👷🏻',
        color: 'orange',
        message: 'Daha fazla müşteriye yer aç!'
    },

    luxury: {
        name: 'İç Mimar',
        icon: '👩🏻',
        color: 'purple',
        message: 'Marketini güzelleştir.'
    },

    security: {
        name: 'Güvenlik Görevlisi',
        icon: '👮🏻',
        color: 'blue',
        message: 'Marketini güvende tut.'
    },

    online: {
        name: 'Teknoloji Uzmanı',
        icon: '👨🏻‍💻',
        color: 'blue',
        message: 'Çevrim içi satışlarını artır.'
    },

    advertising: {
        name: 'Pazarlama Müdürü',
        icon: '👩🏻‍💼',
        color: 'green',
        message: 'Marketine daha fazla müşteri çek.'
    },

    level: {
        name: 'Market Müdürü',
        icon: '👨🏻‍💼',
        color: 'blue',
        message: 'Başarılı bir market sahibi ol!'
    }
};

const DEFAULT_CHARACTER = {
    name: 'Market Asistanı',
    icon: '👩🏻‍💼',
    color: 'blue',
    message: 'Ödül kazanmak için bu görevi tamamla.'
};

const DAILY_CHARACTER = {
    name: 'Günlük Görev',
    icon: '👨🏻‍💼',
    color: 'green',
    message: 'Günlük hedeflerini tamamla.'
};

function escapeHTML(value) {
    return String(value ?? '').replace(
        /[&<>"']/g,
        character => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        })[character]
    );
}

function getCharacter(quest, daily) {
    if (daily) {
        return DAILY_CHARACTER;
    }

    return QUEST_CHARACTERS[quest.id]
        ?? DEFAULT_CHARACTER;
}

function formatNumber(value) {
    return Number(value || 0)
        .toLocaleString('tr-TR');
}

function renderOriginalQuest(quest, daily = false) {
    const claimed = daily
        ? this.claimedDaily.has(quest.id)
        : this.claimedQuests.has(quest.id);

    const target = Math.max(
        1,
        Number(quest.target) || 1
    );

    const progress = Math.max(
        0,
        Math.min(
            target,
            Number(this.getProgress(
                quest,
                daily
            )) || 0
        )
    );

    const completed = progress >= target;

    const percent =
        progress / target * 100;

    const character =
        getCharacter(quest, daily);

    const state = claimed
        ? 'claimed'
        : completed
            ? 'ready'
            : 'pending';

    const status = claimed
        ? 'Tamamlandı'
        : completed
            ? 'Ödül Hazır'
            : 'Devam Ediyor';

    return `
        <article class="
            original-quest-card
            original-quest-${state}
        ">
            <div class="
                original-quest-character
                character-${character.color}
            ">
                <div class="quest-character-avatar">
                    ${character.icon}
                </div>

                <div class="quest-character-name">
                    ${escapeHTML(character.name)}
                </div>

                <span class="quest-character-symbol">
                    ${claimed
            ? '✓'
            : completed
                ? '★'
                : '!'}
                </span>
            </div>

            <div class="original-quest-details">
                <div class="original-quest-heading">
                    <h3>
                        ${escapeHTML(quest.name)}
                    </h3>

                    <span class="original-quest-status">
                        ${status}
                    </span>
                </div>

                <div class="original-quest-dialogue">
                    ${escapeHTML(character.message)}
                </div>

                <p class="original-quest-objective">
                    ${escapeHTML(quest.description)}
                </p>

                <div class="original-quest-progress-label">
                    <span>İlerleme</span>

                    <strong>
                        ${formatNumber(progress)}
                        /
                        ${formatNumber(target)}
                    </strong>
                </div>

                <div
                    class="original-quest-progress"
                    role="progressbar"
                    aria-valuemin="0"
                    aria-valuemax="${target}"
                    aria-valuenow="${progress}"
                >
                    <div
                        class="original-quest-progress-fill"
                        style="width:${percent}%"
                    ></div>
                </div>

                <div class="original-quest-bottom">
                    <div class="original-quest-rewards">
                        ${quest.id==='kiosk994'?'E-Ticaret Kiosku':''}
                        <div style="display:${quest.id==='kiosk994'?'none':'contents'}">
                        <span class="quest-coin-reward">
                            🪙 ${formatNumber(quest.coins)}
                        </span>

                        <span class="quest-xp-reward">
                            ⭐ ${formatNumber(quest.xp)} XP
                        </span></div>
                    </div>

                    <button
                        class="original-quest-claim"
                        data-quest="${escapeHTML(quest.id)}"
                        data-daily="${daily}"
                        ${!completed || claimed
            ? 'disabled'
            : ''}
                    >
                        ${claimed
            ? '✓ Alındı'
            : completed
                ? 'Ödülü Al'
                : 'Devam Ediyor'}
                    </button>
                </div>
            </div>
        </article>
    `;
}

function updateQuestSummary(system) {
    const panel = system.panel;

    if (!panel) return;

    panel.classList.add(
        'original-quests-panel'
    );

    let summary = panel.querySelector(
        '#original-quest-summary'
    );

    if (!summary) {
        summary = document.createElement('div');

        summary.id = 'original-quest-summary';

        const content = panel.querySelector(
            '#quests-content'
        );

        if (!content) return;

        content.parentNode.insertBefore(
            summary,
            content
        );
    }

    const available =
        system.getClaimableCount();

    const completed =
        system.claimedQuests.size;

    const daily =
        system.claimedDaily.size;

    const signature = [
        available,
        completed,
        daily
    ].join(':');

    if (
        summary.dataset.signature === signature
    ) {
        return;
    }

    summary.dataset.signature = signature;

    summary.innerHTML = `
        <div class="quest-summary-item">
            <span>⭐</span>
            <strong>${available}</strong>
            <small>Hazır Ödüller</small>
        </div>

        <div class="quest-summary-item">
            <span>🏆</span>
            <strong>${completed}</strong>
            <small>Biten Görevler</small>
        </div>

        <div class="quest-summary-item">
            <span>📅</span>
            <strong>${daily}</strong>
            <small>Biten Günlükler</small>
        </div>
    `;
}

function showRewardAnimation(system, coins, xp) {
    const panel = system.panel;

    if (!panel) return;

    panel.querySelector(
        '.original-quest-reward-popup'
    )?.remove();

    const popup =
        document.createElement('div');

    popup.className =
        'original-quest-reward-popup';

    popup.innerHTML = `
        <div class="quest-reward-star">⭐</div>

        <h3>Görev Tamamlandı!</h3>

        <div class="quest-reward-popup-coins">
            +${formatNumber(coins)} Jeton
        </div>

        <div class="quest-reward-popup-xp">
            +${formatNumber(xp)} XP
        </div>
    `;

    panel.appendChild(popup);

    system.scene.time.delayedCall(
        1800,
        () => popup.remove()
    );
}

export function installOriginalQuestUI() {
    const prototype =
        QuestSystem.prototype;

    if (
        prototype.originalQuestUIInstalled
    ) {
        return;
    }

    prototype.originalQuestUIInstalled = true;

    prototype.renderQuest =
        renderOriginalQuest;

    const originalRefresh =
        prototype.refresh;

    prototype.refresh = function (...args) {
        const result =
            originalRefresh.apply(
                this,
                args
            );

        updateQuestSummary(this);

        return result;
    };

    const originalClaim =
        prototype.claimQuest;

    prototype.claimQuest = function (
        id,
        daily = false
    ) {
        if(id==="kiosk994")return originalClaim.call(this,id,daily);
        const claimedBefore = daily
            ? this.claimedDaily.has(id)
            : this.claimedQuests.has(id);

        const moneyBefore =
            this.economy.money;

        const rewardButton =
            Array.from(
                this.panel.querySelectorAll(
                    '[data-quest]'
                )
            ).find(button =>
                button.dataset.quest === id &&
                button.dataset.daily === String(daily)
            );

        const card = rewardButton?.closest(
            '.original-quest-card'
        );

        const xpText = card?.querySelector(
            '.quest-xp-reward'
        )?.textContent ?? '';

        const xp = Number(
            xpText.replace(/[^\d]/g, '')
        ) || 0;

        const result =
            originalClaim.call(
                this,
                id,
                daily
            );

        const claimedAfter = daily
            ? this.claimedDaily.has(id)
            : this.claimedQuests.has(id);

        if (!claimedBefore && claimedAfter) {
            const coins = Math.max(
                0,
                this.economy.money - moneyBefore
            );

            showRewardAnimation(
                this,
                coins,
                xp
            );

            updateQuestSummary(this);
        }

        return result;
    };
}

// Automatically install when imported.
installOriginalQuestUI();