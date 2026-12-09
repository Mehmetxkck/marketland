import { toIso } from '../utils/Isometric.js';
import VisualUpgrade from './VisualUpgrade.js';

const QUALITY_KEY = 'marketland-graphics-quality';

const QUALITY = {
    high: {
        interval: 33,
        animations: true,
        maxCoins: 8
    },

    medium: {
        interval: 66,
        animations: true,
        maxCoins: 4
    },

    low: {
        interval: 150,
        animations: false,
        maxCoins: 2
    }
};

const ICONS = {
    'shop-button': `
        <path d="M4 5h5l5 18h19l5-14H11"
            fill="#e8edf0" stroke="#486779"
            stroke-width="3" stroke-linejoin="round"/>
        <path d="M15 12v8M22 12v8M29 12v8"
            stroke="#9aaeb8" stroke-width="2"/>
        <circle cx="17" cy="30" r="4" fill="#354e5c"/>
        <circle cx="31" cy="30" r="4" fill="#354e5c"/>
        <circle cx="17" cy="30" r="1.5" fill="#cbd9df"/>
        <circle cx="31" cy="30" r="1.5" fill="#cbd9df"/>
    `,

    'products-button': `
        <path d="M5 13L21 5l16 8-16 9z"
            fill="#f7d393"/>
        <path d="M5 13v19l16 8V22z"
            fill="#bc8546"/>
        <path d="M21 22l16-9v19l-16 8z"
            fill="#dca963"/>
        <path d="M13 9l16 9v8l-6 3v-8L7 12z"
            fill="#fff0c7"/>
    `,

    'decorate-button': `
        <path d="M9 25h24l-5 15H14z"
            fill="#b76d3e"/>
        <rect x="7" y="23" width="28" height="6"
            rx="2" fill="#e2a170"/>
        <path d="M21 24V7" stroke="#39763c"
            stroke-width="3"/>
        <ellipse cx="13" cy="13" rx="9" ry="5"
            transform="rotate(35 13 13)"
            fill="#7cbd4e"/>
        <ellipse cx="29" cy="10" rx="9" ry="5"
            transform="rotate(-35 29 10)"
            fill="#4b963c"/>
        <ellipse cx="15" cy="21" rx="8" ry="4"
            fill="#559b42"/>
    `,

    'build-button': `
        <path d="M12 37L29 15" stroke="#754824"
            stroke-width="9" stroke-linecap="round"/>
        <path d="M11 35L28 14" stroke="#d6a568"
            stroke-width="5" stroke-linecap="round"/>
        <path d="M12 5l8-3 18 14-7 9z"
            fill="#a7b8c0" stroke="#536775"
            stroke-width="2"/>
        <path d="M20 5l14 11" stroke="#edf5f7"
            stroke-width="3"/>
    `,

    'quests-button': `
        <rect x="8" y="5" width="27" height="34"
            rx="4" fill="#986238"/>
        <rect x="11" y="8" width="21" height="27"
            rx="2" fill="#fff4d5"/>
        <rect x="15" y="2" width="13" height="8"
            rx="3" fill="#c3cdd2"/>
        <path d="M14 16l3 3 5-6M14 25l3 3 5-6"
            stroke="#5c9d39" stroke-width="2.5"
            fill="none"/>
        <path d="M24 17h5M24 26h5"
            stroke="#ab956d" stroke-width="2"/>
    `,

    'friends-button': `
        <circle cx="12" cy="13" r="8"
            fill="#edbf95"/>
        <circle cx="30" cy="13" r="8"
            fill="#dca578"/>
        <path d="M4 10q8-14 16 0"
            fill="#795136"/>
        <path d="M22 10q8-14 16 0"
            fill="#4c382b"/>
        <rect x="3" y="22" width="19" height="17"
            rx="7" fill="#75a9d2"/>
        <rect x="21" y="22" width="19" height="17"
            rx="7" fill="#e594ae"/>
        <path d="M9 16q3 3 6 0M27 16q3 3 6 0"
            stroke="#a36a4a" fill="none"/>
    `,

    'advertising-button': `
        <path d="M5 15h10L34 5v30L15 25H5z"
            fill="#f8e6b4" stroke="#9c672b"
            stroke-width="2"/>
        <rect x="6" y="15" width="10" height="10"
            rx="2" fill="#d58a3c"/>
        <path d="M11 25l5 14h7l-5-14"
            fill="#b97435"/>
        <path d="M37 10l4-3M38 20h4M37 30l4 3"
            stroke="#fff5cc" stroke-width="2.5"
            stroke-linecap="round"/>
    `,

    'save-game-button': `
        <rect x="5" y="4" width="33" height="35"
            rx="4" fill="#4d85ad"
            stroke="#2f5674" stroke-width="2"/>
        <rect x="12" y="5" width="20" height="13"
            rx="1" fill="#c8d7e0"/>
        <rect x="25" y="6" width="5" height="10"
            fill="#5d6d7a"/>
        <rect x="11" y="23" width="22" height="13"
            rx="2" fill="#fff4d8"/>
        <path d="M15 27h14M15 31h10"
            stroke="#bba987" stroke-width="2"/>
    `
};

const TOOLTIPS = {
    'shop-button': 'Buy shelves and checkout counters',
    'products-button': 'Manage stock and supplier orders',
    'decorate-button': 'Decorate your market and earn luxury points',
    'build-button': 'Move furniture and expand your market',
    'quests-button': 'Complete quests and collect rewards',
    'friends-button': 'Visit neighbors and exchange gifts',
    'advertising-button': 'Attract more customers with advertising',
    'save-game-button': 'Save and manage your market progress'
};

function createSVG(id) {
    const template = document.createElement('template');

    template.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 44 44"
            width="100%"
            height="100%"
            aria-hidden="true">
            ${ICONS[id]}
        </svg>
    `;

    return template.content.firstElementChild;
}

function ellipse(g, x, y, w, h, color, alpha = 1) {
    g.fillStyle(color, alpha);
    g.fillEllipse(x, y, w, h);
}

function circle(g, x, y, radius, color, alpha = 1) {
    g.fillStyle(color, alpha);
    g.fillCircle(x, y, radius);
}

function drawFish(g, x, y, color, direction) {
    ellipse(g, x, y, 12, 7, color);

    g.fillStyle(color);

    g.fillTriangle(
        x - direction * 4, y,
        x - direction * 10, y - 4,
        x - direction * 10, y + 4
    );

    circle(
        g,
        x + direction * 3,
        y - 1,
        1,
        0x283b43
    );
}

export default class PerformanceUpgrade {
    constructor(scene) {
        this.scene = scene;

        this.quality = this.loadQuality();

        this.samples = [];
        this.fps = 0;
        this.averageFPS = 0;
        this.minimumFPS = 0;

        this.lastAnimation = 0;
        this.lastMeasurement = 0;
        this.lastUIRefresh = 0;

        this.effects = new Map();

        this.panelOpen = false;
        this.destroyed = false;

        this.createUI();
        this.installIcons();
        this.installCoinLimit();

        this.updateHandler = (time, delta) => {
            this.update(time, delta);
        };

        scene.events.on(
            'update',
            this.updateHandler
        );

        scene.events.once(
            'shutdown',
            () => this.destroy()
        );

        scene.events.once(
            'destroy',
            () => this.destroy()
        );
    }

    loadQuality() {
        try {
            const saved =
                localStorage.getItem(QUALITY_KEY);

            return Object.hasOwn(QUALITY, saved)
                ? saved
                : 'high';

        } catch {
            return 'high';
        }
    }

    setQuality(quality) {
        if (!Object.hasOwn(QUALITY, quality)) {
            return;
        }

        this.quality = quality;

        try {
            localStorage.setItem(
                QUALITY_KEY,
                quality
            );
        } catch {
            // The game can continue without saving quality.
        }

        if (!QUALITY[quality].animations) {
            this.clearEffects();
        }

        this.refreshUI();
    }

    installIcons() {
        const visual = this.scene.visualUpgrade;

        const original =
            visual.decorateButtons.bind(visual);

        this.originalDecorateButtons = original;

        visual.decorateButtons = (...args) => {
            const result = original(...args);

            this.decorateButtons();

            return result;
        };

        this.decorateButtons();
    }

    decorateButtons() {
        for (const id of Object.keys(ICONS)) {
            const button =
                document.getElementById(id);

            if (!button) continue;

            const icon = button.querySelector(
                '.market-menu-icon'
            );

            if (!icon) continue;

            if (!icon.querySelector('svg')) {
                icon.replaceChildren(createSVG(id));
            }

            if (button.title !== TOOLTIPS[id]) {
                button.title = TOOLTIPS[id];
            }
        }
    }

    installCoinLimit() {
        const visual = this.scene.visualUpgrade;

        this.originalSpawnCoins =
            visual.spawnCoins.bind(visual);

        visual.spawnCoins = (x, y, amount) => {
            const limit =
                QUALITY[this.quality].maxCoins;

            if (this.quality === 'high') {
                return this.originalSpawnCoins(
                    x,
                    y,
                    amount
                );
            }

            const count = Math.min(
                limit,
                Math.max(1, Math.ceil(amount / 30))
            );

            for (let i = 0; i < count; i++) {
                const coin =
                    this.scene.add.graphics();

                coin.fillStyle(0xb37b21);
                coin.fillCircle(0, 2, 6);

                coin.fillStyle(0xffd34e);
                coin.fillCircle(0, 0, 6);

                coin.setPosition(x, y);
                coin.setDepth(200000);

                this.scene.tweens.add({
                    targets: coin,

                    x: x + (i - count / 2) * 12,
                    y: y - 55,

                    alpha: 0,
                    duration: 600,

                    onComplete: () => {
                        coin.destroy();
                    }
                });
            }
        };
    }

    createUI() {
        this.button =
            document.createElement('button');

        this.button.id = 'performance-button';
        this.button.type = 'button';
        this.button.textContent = 'FPS --';
        this.button.title = 'Graphics and performance';

        this.panel =
            document.createElement('div');

        this.panel.id = 'performance-panel';
        this.panel.hidden = true;

        this.panel.innerHTML = `
            <div class="performance-heading">
                <strong>Performance</strong>

                <button
                    type="button"
                    data-performance-close>
                    ×
                </button>
            </div>

            <div class="performance-metrics">
                <div>
                    <span>Current FPS</span>
                    <strong data-metric="fps">--</strong>
                </div>

                <div>
                    <span>Average FPS</span>
                    <strong data-metric="average">--</strong>
                </div>

                <div>
                    <span>Lowest sampled FPS</span>
                    <strong data-metric="minimum">--</strong>
                </div>

                <div>
                    <span>Customers</span>
                    <strong data-metric="customers">0</strong>
                </div>

                <div>
                    <span>Furniture</span>
                    <strong data-metric="furniture">0</strong>
                </div>

                <div>
                    <span>Animated decorations</span>
                    <strong data-metric="effects">0</strong>
                </div>

                <div>
                    <span>Game objects</span>
                    <strong data-metric="objects">0</strong>
                </div>
            </div>

            <div class="performance-quality-title">
                Graphics Quality
            </div>

            <div class="performance-quality">
                <button data-quality="high">High</button>
                <button data-quality="medium">Medium</button>
                <button data-quality="low">Low</button>
            </div>

            <p class="performance-description">
                High: full decoration animations.
                Medium: reduced animation frequency.
                Low: static decorations and fewer effects.
            </p>

            <button
                class="performance-reset"
                data-performance-reset>
                Reset FPS measurements
            </button>
        `;

        document.body.append(
            this.button,
            this.panel
        );

        this.button.addEventListener(
            'click',
            () => this.togglePanel()
        );

        this.panel.addEventListener(
            'click',
            event => {
                const button =
                    event.target.closest('button');

                if (!button) return;

                if (button.dataset.quality) {
                    this.setQuality(
                        button.dataset.quality
                    );
                }

                if (
                    button.hasAttribute(
                        'data-performance-close'
                    )
                ) {
                    this.closePanel();
                }

                if (
                    button.hasAttribute(
                        'data-performance-reset'
                    )
                ) {
                    this.samples = [];
                    this.averageFPS = 0;
                    this.minimumFPS = 0;

                    this.refreshUI();
                }
            }
        );

        this.escapeHandler = event => {
            if (event.key === 'Escape') {
                this.closePanel();
            }
        };

        document.addEventListener(
            'keydown',
            this.escapeHandler
        );

        this.refreshUI();
    }

    togglePanel() {
        this.panelOpen = !this.panelOpen;
        this.panel.hidden = !this.panelOpen;

        if (this.panelOpen) {
            this.refreshUI();
        }
    }

    closePanel() {
        this.panelOpen = false;
        this.panel.hidden = true;
    }

    measureFPS(delta) {
        if (
            !Number.isFinite(delta) ||
            delta <= 0 ||
            document.hidden
        ) {
            return;
        }

        const actualFPS =
            this.scene.game.loop.actualFps;

        const fps = Number.isFinite(actualFPS)
            && actualFPS > 0
            ? actualFPS
            : 1000 / delta;

        this.fps = Math.round(fps);

        this.samples.push(this.fps);

        // Retain the most recent 60 measurements.
        if (this.samples.length > 60) {
            this.samples.shift();
        }

        this.averageFPS = Math.round(
            this.samples.reduce(
                (sum, value) => sum + value,
                0
            ) / this.samples.length
        );

        this.minimumFPS =
            Math.min(...this.samples);
    }

    refreshUI() {
        if (this.destroyed) return;

        const values = {
            fps: this.fps || '--',

            average:
                this.averageFPS || '--',

            minimum:
                this.minimumFPS || '--',

            customers:
                this.scene.customerSystem
                    ?.customers?.length ?? 0,

            furniture:
                this.scene.placement
                    ?.items?.length ?? 0,

            effects:
                this.effects.size,

            objects:
                this.scene.children
                    ?.list?.length ?? 0
        };

        this.button.textContent =
            `FPS ${values.fps}`;

        this.button.dataset.status =
            this.fps >= 50
                ? 'good'
                : this.fps >= 30
                    ? 'medium'
                    : 'low';

        if (!this.panelOpen) return;

        for (const [key, value] of Object.entries(values)) {
            const element = this.panel.querySelector(
                `[data-metric="${key}"]`
            );

            if (element) {
                const text = String(value);

                if (element.textContent !== text) {
                    element.textContent = text;
                }
            }
        }

        for (
            const button of
            this.panel.querySelectorAll('[data-quality]')
        ) {
            button.classList.toggle(
                'selected',
                button.dataset.quality === this.quality
            );
        }
    }

    getAnimatedItems() {
        return this.scene.placement.items.filter(
            item =>
                item.type === 'fountain' ||
                item.type === 'aquarium'
        );
    }

    getEffect(item) {
        if (this.effects.has(item)) {
            return this.effects.get(item);
        }

        const graphics =
            this.scene.add.graphics();

        this.effects.set(item, graphics);

        return graphics;
    }

    drawFountainEffect(g, x, y, time) {
        const phase = time / 650;

        for (const side of [-1, 1]) {
            for (let i = 0; i < 6; i++) {
                const progress =
                    (phase + i / 6) % 1;

                const dx =
                    side * progress * 25;

                const dy =
                    -54
                    - Math.sin(progress * Math.PI) * 15
                    + progress * 40;

                circle(
                    g,
                    x + dx,
                    y + dy,
                    1.5,
                    0xe2f8ff,
                    0.85
                );
            }
        }

        for (let i = 0; i < 2; i++) {
            const progress =
                (time / 1400 + i / 2) % 1;

            g.lineStyle(
                1.5,
                0xe1f7ff,
                (1 - progress) * 0.65
            );

            g.strokeEllipse(
                x,
                y - 12,
                12 + progress * 55,
                5 + progress * 17
            );
        }
    }

    drawAquariumEffect(g, x, y, time) {
        const phase = time / 1500;

        // Repaint the swimming area so the static
        // fish underneath do not appear twice.
        g.fillStyle(0x75c4db);
        g.fillRect(
            x - 23,
            y - 67,
            46,
            33
        );

        for (const side of [-1, 1]) {
            for (let i = 0; i < 3; i++) {
                g.lineStyle(2, 0x4c985b);

                g.lineBetween(
                    x + side * 17,
                    y - 34,
                    x + side * (11 + i * 4),
                    y - 44 - i * 3
                );
            }
        }

        const colors = [
            0xf3a143,
            0xe47b6a,
            0xf1d15d
        ];

        for (let i = 0; i < 3; i++) {
            const angle = phase + i * 2.1;

            const fx =
                x + Math.sin(angle) * 11;

            const fy =
                y - 43 - i * 9
                + Math.sin(angle * 0.7) * 2;

            const direction =
                Math.cos(angle) >= 0 ? 1 : -1;

            drawFish(
                g,
                fx,
                fy,
                colors[i],
                direction
            );
        }

        // Rising air bubbles.
        for (let i = 0; i < 4; i++) {
            const progress =
                (time / 1800 + i / 4) % 1;

            g.lineStyle(
                1,
                0xe0f7ff,
                0.8
            );

            g.strokeCircle(
                x + 17 - progress * 5,
                y - 36 - progress * 27,
                1.5 + progress
            );
        }

        g.lineStyle(2, 0xd5f5ff, 0.7);

        g.lineBetween(
            x - 20,
            y - 65,
            x - 20,
            y - 38
        );
    }

    updateAnimations(time) {
        if (!QUALITY[this.quality].animations) {
            return;
        }

        const items = this.getAnimatedItems();

        const activeItems = new Set(items);

        // Remove graphics belonging to sold furniture.
        for (const [item, graphics] of this.effects) {
            if (!activeItems.has(item)) {
                graphics.destroy();
                this.effects.delete(item);
            }
        }

        for (const item of items) {
            const g = this.getEffect(item);

            const p = toIso(
                item.gridX + item.width / 2,
                item.gridY + item.height / 2
            );

            g.clear();

            g.setDepth(
                (
                    item.gridX +
                    item.gridY +
                    item.width +
                    item.height
                ) * 100 + 0.1
            );

            if (item.type === 'fountain') {
                this.drawFountainEffect(
                    g,
                    p.x,
                    p.y,
                    time
                );
            }

            if (item.type === 'aquarium') {
                this.drawAquariumEffect(
                    g,
                    p.x,
                    p.y,
                    time
                );
            }
        }
    }

    clearEffects() {
        for (const graphics of this.effects.values()) {
            graphics.destroy();
        }

        this.effects.clear();
    }

    update(time, delta) {
        if (this.destroyed || document.hidden) {
            return;
        }

        const settings = QUALITY[this.quality];

        if (
            time - this.lastAnimation
            >= settings.interval
        ) {
            this.lastAnimation = time;

            this.updateAnimations(time);
        }

        if (
            time - this.lastMeasurement >= 1000
        ) {
            this.lastMeasurement = time;

            this.measureFPS(delta);
        }

        if (
            time - this.lastUIRefresh >= 1000
        ) {
            this.lastUIRefresh = time;

            this.refreshUI();
        }
    }

    destroy() {
        if (this.destroyed) return;

        this.destroyed = true;

        this.scene.events.off(
            'update',
            this.updateHandler
        );

        document.removeEventListener(
            'keydown',
            this.escapeHandler
        );

        this.clearEffects();

        const visual = this.scene.visualUpgrade;

        if (visual) {
            visual.decorateButtons =
                this.originalDecorateButtons;

            visual.spawnCoins =
                this.originalSpawnCoins;
        }

        this.button?.remove();
        this.panel?.remove();
    }
}