import EconomySystem from '../systems/EconomySystem.js';

import { FurnitureData } from '../data/FurnitureData.js';

import './reward-effects.css';

const QUALITY_SETTINGS = {
    high: {
        particles: 8,
        confetti: 36,
        duration: 850
    },

    medium: {
        particles: 4,
        confetti: 16,
        duration: 650
    },

    low: {
        particles: 1,
        confetti: 0,
        duration: 350
    }
};

function getSettings() {
    let quality = 'high';

    try {
        quality =
            localStorage.getItem(
                'marketland-graphics-quality'
            ) ?? 'high';
    } catch {
        // Continue with default quality.
    }

    if (
        window.matchMedia(
            '(prefers-reduced-motion: reduce)'
        ).matches
    ) {
        quality = 'low';
    }

    return QUALITY_SETTINGS[quality]
        ?? QUALITY_SETTINGS.high;
}

function formatNumber(value) {
    return Number(value || 0)
        .toLocaleString('en-US');
}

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

function getCenter(element) {
    const rect =
        element?.getBoundingClientRect();

    if (!rect) {
        return {
            x: window.innerWidth / 2,
            y: window.innerHeight / 2
        };
    }

    return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2
    };
}

class RewardEffects {
    constructor() {
        this.layer = null;

        this.pendingCoins = 0;
        this.pendingXP = 0;

        this.rewardTimer = null;

        this.levelQueue = [];
        this.levelPopup = null;

        this.activeParticles = new Set();

        this.audio = null;

        this.lastPointer = null;

        this.createLayer();
        this.setupPointerTracking();
    }

    createLayer() {
        this.layer = document.createElement('div');

        this.layer.id = 'reward-effects-layer';

        this.layer.setAttribute(
            'aria-hidden',
            'true'
        );

        document.body.appendChild(this.layer);
    }

    setupPointerTracking() {
        document.addEventListener(
            'pointerdown',
            event => {
                this.lastPointer = {
                    x: event.clientX,
                    y: event.clientY,
                    time: performance.now()
                };

                if (!this.audio) {
                    try {
                        const AudioContext =
                            window.AudioContext ||
                            window.webkitAudioContext;

                        if (
                            AudioContext &&
                            localStorage.getItem(
                                'marketland-sound-enabled'
                            ) !== 'false'
                        ) {
                            this.audio =
                                new AudioContext();
                        }
                    } catch {
                        // Audio is optional.
                    }
                }

                if (
                    this.audio?.state === 'suspended'
                ) {
                    this.audio.resume().catch(
                        () => { }
                    );
                }
            },
            { passive: true }
        );
    }

    getOrigin() {
        if (
            this.lastPointer &&
            performance.now() -
            this.lastPointer.time < 700
        ) {
            return {
                x: this.lastPointer.x,
                y: this.lastPointer.y
            };
        }

        return {
            x: window.innerWidth * 0.5,
            y: window.innerHeight * 0.45
        };
    }

    addCoins(amount) {
        if (amount <= 0) return;

        this.pendingCoins += amount;

        this.scheduleRewards();
    }

    addXP(amount) {
        if (amount <= 0) return;

        this.pendingXP += amount;

        this.scheduleRewards();
    }

    scheduleRewards() {
        if (this.rewardTimer !== null) {
            return;
        }

        this.rewardTimer = window.setTimeout(
            () => {
                this.rewardTimer = null;

                this.flushRewards();
            },
            100
        );
    }

    flushRewards() {
        const coins = this.pendingCoins;
        const xp = this.pendingXP;

        this.pendingCoins = 0;
        this.pendingXP = 0;

        if (document.hidden) {
            return;
        }

        const origin = this.getOrigin();

        if (coins > 0) {
            this.spawnReward(
                'coin',
                coins,
                {
                    x: origin.x - 24,
                    y: origin.y
                },
                '#money'
            );
        }

        if (xp > 0) {
            this.spawnReward(
                'xp',
                xp,
                {
                    x: origin.x + 24,
                    y: origin.y - 20
                },
                '.xp-track'
            );
        }
    }

    spawnReward(
        type,
        amount,
        origin,
        targetSelector
    ) {
        const target =
            document.querySelector(
                targetSelector
            );

        if (!target) return;

        const settings = getSettings();

        const destination =
            getCenter(target);

        const count = Math.min(
            settings.particles,
            Math.max(
                1,
                Math.ceil(
                    Math.log10(amount + 1) * 2
                )
            )
        );

        this.spawnFloatingText(
            type,
            amount,
            origin
        );

        for (let i = 0; i < count; i++) {
            this.spawnParticle(
                type,
                origin,
                destination,
                i,
                settings.duration
            );
        }

        window.setTimeout(() => {
            this.pulseTarget(target);
        }, settings.duration);
    }

    spawnParticle(
        type,
        origin,
        destination,
        index,
        duration
    ) {
        if (this.activeParticles.size >= 60) {
            return;
        }

        const particle =
            document.createElement('div');

        particle.className =
            `reward-particle reward-${type}`;

        particle.textContent =
            type === 'coin' ? '$' : '★';

        particle.style.left =
            `${origin.x}px`;

        particle.style.top =
            `${origin.y}px`;

        this.layer.appendChild(particle);

        this.activeParticles.add(particle);

        const dx =
            destination.x - origin.x;

        const dy =
            destination.y - origin.y;

        const spreadX =
            (Math.random() - 0.5) * 100;

        const spreadY =
            -30 - Math.random() * 50;

        const animation = particle.animate(
            [
                {
                    transform:
                        'translate(-50%, -50%) scale(0.3)',
                    opacity: 0
                },
                {
                    transform: `
                        translate(-50%, -50%)
                        translate(${spreadX}px, ${spreadY}px)
                        scale(1.15)
                    `,
                    opacity: 1,
                    offset: 0.3
                },
                {
                    transform: `
                        translate(-50%, -50%)
                        translate(${dx}px, ${dy}px)
                        scale(0.45)
                    `,
                    opacity: 0.9
                }
            ],
            {
                duration,
                delay: index * 45,
                easing: 'cubic-bezier(.2,.7,.3,1)',
                fill: 'both'
            }
        );

        const cleanup = () => {
            particle.remove();

            this.activeParticles.delete(
                particle
            );
        };

        animation.onfinish = cleanup;
        animation.oncancel = cleanup;
    }

    spawnFloatingText(type, amount, origin) {
        const label =
            document.createElement('div');

        label.className =
            `reward-floating reward-floating-${type}`;

        label.textContent =
            type === 'coin'
                ? `+${formatNumber(amount)}`
                : `+${formatNumber(amount)} XP`;

        label.style.left =
            `${origin.x}px`;

        label.style.top =
            `${origin.y}px`;

        this.layer.appendChild(label);

        window.setTimeout(
            () => label.remove(),
            1000
        );
    }

    pulseTarget(target) {
        target.animate(
            [
                {
                    filter: 'brightness(1)'
                },
                {
                    filter: 'brightness(1.45)'
                },
                {
                    filter: 'brightness(1)'
                }
            ],
            {
                duration: 350,
                easing: 'ease-out'
            }
        );
    }

    getUnlockedItems(level) {
        return Object.entries(FurnitureData)
            .filter(([type, data]) => {
                const requiredLevel =
                    Number(
                        data.requiredLevel ??
                        data.level ??
                        1
                    );

                return requiredLevel === level;
            })
            .map(([type, data]) => ({
                type,

                name:
                    data.name ?? type,

                icon:
                    data.icon ?? '📦',

                sprite:
                    data.originalSprite ?? null
            }));
    }

    addLevelUp(level, bonus) {
        this.levelQueue.push({
            level,
            bonus,

            unlocked:
                this.getUnlockedItems(level)
        });

        this.showNextLevel();
    }

    renderUnlockedItems(items) {
        if (!items.length) {
            return `
                <div class="level-unlock-empty">
                    Keep growing your market!
                </div>
            `;
        }

        return `
            <h3 class="level-unlock-title">
                New Items Unlocked!
            </h3>

            <div class="level-unlock-grid">
                ${items.map(item => `
                    <div class="level-unlock-card">
                        ${item.sprite
                ? `
                                    <img
                                        src="${import.meta.env.BASE_URL}assets/shelves/${encodeURIComponent(item.sprite)}.png"
                                        alt=""
                                    >
                                `
                : `
                                    <div class="level-unlock-icon">
                                        ${escapeHTML(item.icon)}
                                    </div>
                                `
            }

                        <span>
                            ${escapeHTML(item.name)}
                        </span>
                    </div>
                `).join('')}
            </div>
        `;
    }

    showNextLevel() {
        if (
            this.levelPopup ||
            !this.levelQueue.length
        ) {
            return;
        }

        const reward =
            this.levelQueue.shift();

        const overlay =
            document.createElement('div');

        overlay.id = 'level-up-overlay';

        overlay.innerHTML = `
            <section
                class="level-up-window"
                role="dialog"
                aria-modal="true"
                aria-labelledby="level-up-title"
            >
                <div class="level-up-rays"></div>

                <div class="level-up-ribbon">
                    <h2 id="level-up-title">
                        LEVEL UP!
                    </h2>
                </div>

                <div class="level-up-subtitle">
                    Congratulations!
                </div>

                <div class="level-up-star">
                    <svg viewBox="0 0 120 120">
                        <path
                            d="M60 5 L77 39 L115 45
                               L87 72 L94 110
                               L60 92 L26 110
                               L33 72 L5 45
                               L43 39 Z"
                            fill="#ffd34e"
                            stroke="#c89424"
                            stroke-width="4"
                            stroke-linejoin="round"
                        />
                    </svg>

                    <strong>
                        ${reward.level}
                    </strong>
                </div>

                <div class="level-up-description">
                    You have reached Level
                    ${reward.level}!
                </div>

                <div class="level-up-bonus">
                    <span>🪙</span>

                    +${formatNumber(reward.bonus)}
                    Coins
                </div>

                ${this.renderUnlockedItems(
            reward.unlocked
        )}

                <button
                    class="level-up-continue"
                    type="button"
                >
                    Continue
                </button>

                ${this.levelQueue.length
                ? `
                            <small class="level-up-queue">
                                ${this.levelQueue.length}
                                more level rewards
                            </small>
                        `
                : ''
            }
            </section>
        `;

        this.levelPopup = overlay;

        this.previousFocus =
            document.activeElement;

        document.body.appendChild(overlay);

        const button =
            overlay.querySelector(
                '.level-up-continue'
            );

        button.addEventListener(
            'click',
            () => this.closeLevel()
        );

        overlay.addEventListener(
            'keydown',
            event => {
                if (event.key === 'Escape') {
                    event.preventDefault();
                    event.stopPropagation();

                    this.closeLevel();
                }

                if (event.key === 'Tab') {
                    event.preventDefault();

                    button.focus();
                }
            }
        );

        button.focus();

        this.spawnConfetti(overlay);
        this.playLevelSound();
    }

    closeLevel() {
        if (!this.levelPopup) {
            return;
        }

        this.levelPopup.remove();

        this.levelPopup = null;

        this.previousFocus?.focus?.();

        window.setTimeout(
            () => this.showNextLevel(),
            150
        );
    }

    spawnConfetti(overlay) {
        const settings = getSettings();

        const colors = [
            '#ffd34e',
            '#4ca9e3',
            '#82c64c',
            '#ef8664',
            '#b68ce0'
        ];

        for (
            let i = 0;
            i < settings.confetti;
            i++
        ) {
            const confetti =
                document.createElement('div');

            confetti.className =
                'level-confetti';

            confetti.style.background =
                colors[i % colors.length];

            confetti.style.left =
                `${Math.random() * 100}%`;

            overlay.appendChild(confetti);

            const drift =
                (Math.random() - 0.5) * 250;

            const rotation =
                Math.random() * 1080;

            const animation = confetti.animate(
                [
                    {
                        transform:
                            'translateY(-30px) rotate(0deg)',

                        opacity: 1
                    },
                    {
                        transform: `
                            translate(
                                ${drift}px,
                                ${window.innerHeight + 40}px
                            )
                            rotate(${rotation}deg)
                        `,

                        opacity: 0
                    }
                ],
                {
                    duration:
                        1600 + Math.random() * 1300,

                    delay:
                        Math.random() * 450,

                    easing: 'ease-in',
                    fill: 'both'
                }
            );

            animation.onfinish =
                () => confetti.remove();
        }
    }

    isMuted() {
        try {
            const scene =
                window.marketGame
                    ?.scene
                    ?.getScene('MarketScene');

            if (scene?.experienceSystem) {
                return Boolean(
                    scene.experienceSystem.muted
                );
            }

            const button =
                document.querySelector(
                    '#sound-toggle-button'
                );

            if (!button) {
                return true;
            }

            const text = button.textContent;

            return (
                text.includes('🔇') ||
                text.includes('🔕')
            );
        } catch {
            return true;
        }
    }

    playLevelSound() {
        if (
            !this.audio ||
            this.audio.state !== 'running' ||
            this.isMuted()
        ) {
            return;
        }

        try {
            const notes = [
                523.25,
                659.25,
                783.99,
                1046.50
            ];

            const now =
                this.audio.currentTime;

            notes.forEach(
                (frequency, index) => {
                    const oscillator =
                        this.audio.createOscillator();

                    const gain =
                        this.audio.createGain();

                    const start =
                        now + index * 0.11;

                    oscillator.type = 'sine';

                    oscillator.frequency.value =
                        frequency;

                    gain.gain.setValueAtTime(
                        0.0001,
                        start
                    );

                    gain.gain.exponentialRampToValueAtTime(
                        0.045,
                        start + 0.025
                    );

                    gain.gain.exponentialRampToValueAtTime(
                        0.0001,
                        start + 0.25
                    );

                    oscillator.connect(gain);

                    gain.connect(
                        this.audio.destination
                    );

                    oscillator.start(start);

                    oscillator.stop(
                        start + 0.26
                    );
                }
            );
        } catch {
            // Sound must not interrupt gameplay.
        }
    }
}

let effects = null;

function getEffects() {
    if (!effects) {
        effects = new RewardEffects();
    }

    return effects;
}

function safelyShow(callback) {
    try {
        callback(getEffects());
    } catch (error) {
        console.warn(
            'Reward effect skipped:',
            error
        );
    }
}

export function installRewardEffects() {
    const prototype =
        EconomySystem.prototype;

    if (prototype.rewardEffectsInstalled) {
        return;
    }

    prototype.rewardEffectsInstalled = true;

    const originalEarn =
        prototype.earn;

    const originalAddXP =
        prototype.addXP;

    prototype.earn = function (
        amount,
        ...args
    ) {
        const before = this.money;

        const result = originalEarn.call(
            this,
            amount,
            ...args
        );

        const earned =
            this.money - before;

        if (
            result !== false &&
            earned > 0
        ) {
            safelyShow(
                visual => visual.addCoins(earned)
            );
        }

        return result;
    };

    prototype.addXP = function (
        amount,
        ...args
    ) {
        const previousLevel = this.level;
        const previousMoney = this.money;

        const result = originalAddXP.call(
            this,
            amount,
            ...args
        );

        if (result === false) {
            return result;
        }

        if (
            Number.isSafeInteger(amount) &&
            amount > 0
        ) {
            safelyShow(
                visual => visual.addXP(amount)
            );
        }

        const gainedLevels =
            this.level - previousLevel;

        if (gainedLevels > 0) {
            const totalBonus = Math.max(
                0,
                this.money - previousMoney
            );

            const bonusPerLevel =
                Math.floor(
                    totalBonus / gainedLevels
                );

            safelyShow(visual => {
                visual.addCoins(totalBonus);

                for (
                    let level = previousLevel + 1;
                    level <= this.level;
                    level++
                ) {
                    visual.addLevelUp(
                        level,
                        bonusPerLevel
                    );
                }
            });
        }

        return result;
    };
}

installRewardEffects();