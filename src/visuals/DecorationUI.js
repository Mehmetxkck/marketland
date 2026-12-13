import { catalogTR } from '../visuals/CatalogTR.js';
import { DecorationData } from '../data/DecorationData.js';
import { FurnitureData } from '../data/FurnitureData.js';

import './decorations.css';

const CATEGORIES = [
    { id: 'all', name: 'All', icon: '🏬' },
    { id: 'plants', name: 'Plants', icon: '🪴' },
    { id: 'decorations', name: 'Decorations', icon: '⛲' },
    { id: 'other', name: 'Other', icon: '✨' }
];

export default class DecorationUI {
    constructor(scene) {
        this.scene = scene;
        this.luxury = scene.luxurySystem;
        this.economy = scene.economy;
        this.placement = scene.placement;
        this.build = scene.buildSystem;

        this.activeCategory = 'all';
        this.selectedType = null;
        this.lastSignature = '';
        this.messageTimer = null;

        this.create();

        this.luxury.subscribe(
            () => this.refresh()
        );

        this.build.subscribe(
            () => this.refresh()
        );

        this.timer = scene.time.addEvent({
            delay: 250,
            loop: true,
            callback: () => this.update()
        });

        scene.events.once(
            'shutdown',
            () => this.destroy()
        );

        this.refresh();
    }

    create() {
        document.querySelector(
            '#decoration-panel'
        )?.remove();

        this.panel =
            document.createElement('div');

        this.panel.id = 'decoration-panel';
        this.panel.className = 'hidden';

        this.panel.innerHTML = `
            <div class="decoration-header">
                <h2>🪴 Dekorasyon</h2>

                <div id="luxury-summary">
                    💎 Lüks:
                    <strong id="luxury-total">0</strong>
                </div>

                <div id="decoration-count"></div>

                <button id="close-decorations"
                    title="Dekorasyonu kapat">
                    ✕
                </button>
            </div>

            <div class="decoration-toolbar">
                <div id="decoration-categories"></div>

                <button id="decoration-build-button">
                    🔨 İnşa Et
                </button>
            </div>

            <div class="decoration-catalog">
                <button
                    class="decoration-arrow"
                    id="decoration-previous"
                    title="Önceki eşyalar">
                    ‹
                </button>

                <div id="decoration-grid"></div>

                <button
                    class="decoration-arrow"
                    id="decoration-next"
                    title="Sonraki eşyalar">
                    ›
                </button>
            </div>

            <div class="decoration-footer">
                <div id="decoration-message">
                    Bir dekorasyon seç.
                </div>

                <button id="decoration-rotate">
                    ↻ Döndür
                </button>

                <button id="decoration-cancel">
                    İptal
                </button>
            </div>
        `;

        document.body.appendChild(this.panel);

        this.grid = this.panel.querySelector(
            '#decoration-grid'
        );

        this.categories =
            this.panel.querySelector(
                '#decoration-categories'
            );

        this.onToggle = () => this.toggle();

        document.querySelector('#decorate-button')
            ?.addEventListener(
                'click',
                this.onToggle
            );

        this.panel.querySelector(
            '#close-decorations'
        ).addEventListener(
            'click',
            () => this.close()
        );

        this.panel.querySelector(
            '#decoration-previous'
        ).addEventListener(
            'click',
            () => this.scroll(-1)
        );

        this.panel.querySelector(
            '#decoration-next'
        ).addEventListener(
            'click',
            () => this.scroll(1)
        );

        this.panel.querySelector(
            '#decoration-cancel'
        ).addEventListener(
            'click',
            () => this.cancelSelection()
        );

        this.panel.querySelector(
            '#decoration-rotate'
        ).addEventListener(
            'click',
            () => this.rotateSelection()
        );

        this.panel.querySelector(
            '#decoration-build-button'
        ).addEventListener('click', () => {
            this.close();

            document.querySelector(
                '#build-button'
            )?.click();
        });

        this.panel.addEventListener(
            'click',
            event => {
                const category =
                    event.target.closest(
                        '[data-category]'
                    );

                if (category) {
                    this.selectCategory(
                        category.dataset.category
                    );

                    return;
                }

                const decoration =
                    event.target.closest(
                        '[data-decoration]'
                    );

                if (decoration) {
                    this.selectDecoration(
                        decoration.dataset.decoration
                    );
                }
            }
        );

        this.onKeyDown = event => {
            if (
                event.key === 'Escape' &&
                this.isOpen()
            ) {
                this.close();
            }
        };

        document.addEventListener(
            'keydown',
            this.onKeyDown
        );

        this.otherMenuListeners = [];

        const otherMenus = [
            '#shop-button',
            '#products-button',
            '#build-button',
            '#quests-button',

            '#advertising-button'
        ];

        for (const selector of otherMenus) {
            const button =
                document.querySelector(selector);

            if (!button) continue;

            const listener = () => {
                if (this.isOpen()) {
                    this.close();
                }
            };

            button.addEventListener(
                'click',
                listener,
                true
            );

            this.otherMenuListeners.push({
                button,
                listener
            });
        }

        this.renderCategories();
    }

    isOpen() {
        return !this.panel.classList.contains(
            'hidden'
        );
    }

    syncDecorationMode() {
        

        document.body.classList.toggle(
            'decoration-mode',
            this.isOpen()
        );
    }

    toggle() {
        if (this.isOpen()) {
            this.close();
            return;
        }

        this.open();
    }

    open() {
        this.scene.productUI?.close?.();
        this.scene.closeExtraPanels?.();
        this.scene.closeExtendedPanels?.();

        for (const id of [
            'shop-panel',
            'build-panel'
        ]) {
            document.getElementById(id)
                ?.classList.add('hidden');
        }

        this.placement.cancel();

        this.selectedType = null;
        this.lastSignature = '';

        this.panel.classList.remove('hidden');

        this.syncDecorationMode();

        this.showMessage(
            'Bir dekorasyon seç.'
        );

        this.refresh();
    }

    close() {
        const wasOpen = this.isOpen();

        this.panel.classList.add('hidden');

        if (
            wasOpen &&
            this.selectedType &&
            this.placement.selectedType ===
            this.selectedType
        ) {
            this.placement.cancel();
        }

        this.selectedType = null;

        this.syncDecorationMode();
    }

    getCategory(type, decoration) {
        const name = (
            type + ' ' + decoration.name
        ).toLowerCase();

        if (
            /plant|palm|flower|tree|bush|garden/.test(
                name
            )
        ) {
            return 'plants';
        }

        if (
            /statue|fountain|clock|aquarium|sculpture/.test(
                name
            )
        ) {
            return 'decorations';
        }

        return 'other';
    }

    selectCategory(category) {
        if (
            !CATEGORIES.some(
                item => item.id === category
            )
        ) {
            return;
        }

        this.activeCategory = category;
        this.lastSignature = '';

        this.renderCategories();
        this.renderDecorations();

        this.grid.scrollLeft = 0;
    }

    renderCategories() {
        this.categories.replaceChildren();

        for (const category of CATEGORIES) {
            const button =
                document.createElement('button');

            button.type = 'button';

            button.className =
                'decoration-category-button';

            button.dataset.category =
                category.id;

            button.textContent =
                `${category.icon} ${catalogTR(category.name)}`;

            button.classList.toggle(
                'active',
                category.id ===
                this.activeCategory
            );

            this.categories.appendChild(button);
        }
    }

    scroll(direction) {
        this.grid.scrollBy({
            left: direction * 330,
            behavior: 'smooth'
        });
    }

    selectDecoration(type) {
        const decoration =
            DecorationData[type];

        const furniture =
            FurnitureData[type];

        if (!decoration || !furniture) {
            return;
        }

        if (
            this.economy.level <
            decoration.requiredLevel
        ) {
            this.showMessage(
                'Seviyen yetersiz.',
                true
            );

            return;
        }

        if (
            !this.economy.canAfford(
                furniture.price
            )
        ) {
            this.showMessage(
                'Jetonun yetersiz.',
                true
            );

            return;
        }

        if (!this.build.active) {
            if (!this.build.pending) {
                this.build.requestBuildMode();
            }

            if (!this.build.active) {
                this.showMessage(
                    'Müşteriler çıkınca eşyayı tekrar seç.'
                );

                this.refresh();
                return;
            }
        }

        this.placement.select(type);

        if (
            this.placement.selectedType !== type
        ) {
            this.showMessage(
                'Bu eşya seçilemiyor.',
                true
            );

            return;
        }

        this.selectedType = type;

        // Keep the horizontal catalog open.
        this.panel.classList.remove('hidden');

        this.syncDecorationMode();

        document.querySelector('#build-panel')
            ?.classList.add('hidden');

        this.showMessage(
            `Boş bir kare seç — ${catalogTR(decoration.name)}`
        );

        this.refresh();
    }

    rotateSelection() {
        if (!this.placement.selectedType) {
            return;
        }

        const keyboard =
            this.scene.input?.keyboard;

        if (keyboard) {
            keyboard.emit('keydown-R');
        }

        this.showMessage(
            'Eşya döndürüldü.'
        );
    }

    cancelSelection() {
        this.placement.cancel();

        this.selectedType = null;

        this.showMessage(
            'Başka bir dekorasyon seç.'
        );

        this.refresh();
    }

    getSignature() {
        return JSON.stringify([
            this.activeCategory,
            this.economy.money,
            this.economy.level,
            this.build.active,
            this.build.pending,
            this.selectedType,
            this.placement.selectedType,
            this.luxury.getPoints(),
            this.luxury.getDecorationCount()
        ]);
    }

    createCard(type, decoration, furniture) {
        const locked =
            this.economy.level <
            decoration.requiredLevel;

        const affordable =
            this.economy.canAfford(
                furniture.price
            );

        const card =
            document.createElement('div');

        card.className = 'decoration-card';

        card.classList.toggle(
            'decoration-locked',
            locked
        );

        card.classList.toggle(
            'decoration-selected',
            this.selectedType === type
        );

        const preview =
            document.createElement('div');

        preview.className =
            'decoration-icon';

        preview.textContent =
            decoration.icon || '✨';

        const name =
            document.createElement('h3');

        name.textContent =
            catalogTR(decoration.name);

        const luxury =
            document.createElement('div');

        luxury.className =
            'decoration-luxury';

        luxury.textContent =
            `💎 +${decoration.luxuryPoints}`;

        const price =
            document.createElement('div');

        price.className =
            'decoration-price';

        price.textContent =
            `🪙 ${furniture.price.toLocaleString()}`;

        const level =
            document.createElement('div');

        level.className =
            'decoration-level';

        level.textContent =
            `Seviye ${decoration.requiredLevel}`;

        const button =
            document.createElement('button');

        button.type = 'button';
        button.dataset.decoration = type;

        button.disabled =
            locked ||
            !affordable ||
            this.build.pending;

        if (locked) {
            button.textContent = '🔒 Kilitli';
        } else if (!affordable) {
            button.textContent = 'Jeton yetersiz';
        } else if (this.build.pending) {
            button.textContent = 'Bekleniyor...';
        } else if (this.selectedType === type) {
            button.textContent = 'Yerleştiriliyor...';
        } else {
            button.textContent = 'Satın Al';
        }

        card.append(
            preview,
            name,
            luxury,
            price,
            level,
            button
        );

        return card;
    }

    renderDecorations() {
        const scroll = this.grid.scrollLeft;

        this.grid.replaceChildren();

        let count = 0;

        for (
            const [type, decoration]
            of Object.entries(DecorationData)
        ) {
            const furniture =
                FurnitureData[type];

            if (!furniture) continue;

            const category =
                this.getCategory(
                    type,
                    decoration
                );

            if (
                this.activeCategory !== 'all' &&
                category !== this.activeCategory
            ) {
                continue;
            }

            this.grid.appendChild(
                this.createCard(
                    type,
                    decoration,
                    furniture
                )
            );

            count++;
        }

        if (count === 0) {
            const empty =
                document.createElement('div');

            empty.className =
                'decoration-empty';

            empty.textContent =
                'Bu kategoride eşya yok.';

            this.grid.appendChild(empty);
        }

        this.grid.scrollLeft = scroll;
    }

    refresh() {
        if (!this.panel) return;

        this.panel.querySelector(
            '#luxury-total'
        ).textContent =
            this.luxury.getPoints()
                .toLocaleString();

        this.panel.querySelector(
            '#decoration-count'
        ).textContent =
            `Yerleştirilen: ${this.luxury.getDecorationCount()}`;

        const signature =
            this.getSignature();

        if (
            signature !== this.lastSignature
        ) {
            this.lastSignature = signature;

            this.renderDecorations();
        }

        this.panel.querySelector(
            '#decoration-rotate'
        ).disabled =
            !this.placement.selectedType;

        this.panel.querySelector(
            '#decoration-cancel'
        ).disabled =
            !this.placement.selectedType;
    }

    showMessage(message, error = false) {
        const element =
            this.panel.querySelector(
                '#decoration-message'
            );

        element.textContent = message;

        element.classList.toggle(
            'decoration-error',
            error
        );
    }

    update() {
        if (!this.isOpen()) return;

        this.syncDecorationMode();

        if (
            this.selectedType &&
            !this.placement.selectedType
        ) {
            this.selectedType = null;

            this.showMessage(
                'Başka bir dekorasyon seç.'
            );
        }

        this.refresh();
    }

    destroy() {
        this.timer?.remove();

        document.querySelector(
            '#decorate-button'
        )?.removeEventListener(
            'click',
            this.onToggle
        );

        document.removeEventListener(
            'keydown',
            this.onKeyDown
        );

        for (
            const { button, listener }
            of this.otherMenuListeners
        ) {
            button.removeEventListener(
                'click',
                listener,
                true
            );
        }

        this.panel?.remove();

        document.body.classList.remove(
            'decoration-mode'
        );

        
    }
}