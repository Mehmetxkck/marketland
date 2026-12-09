import { DecorationData } from '../data/DecorationData.js';
import { AttractionData } from '../data/AttractionData.js';

export default class LuxurySystem {
    constructor(scene) {
        this.scene = scene;
        this.placement = scene.placement;

        this.points = 0;
        this.decorationCount = 0;

        this.listeners = new Set();

        this.createUI();
        this.update();

        this.timer = this.scene.time.addEvent({
            delay: 250,
            loop: true,
            callback: () => this.update()
        });
    }

    calculatePoints() {
        return this.placement.items.reduce(
            (total, item) => {
                const data =
                    DecorationData[item.type] ??
                    AttractionData[item.type];

                return total +
                    (data?.luxuryPoints ?? 0);
            },
            0
        );
    }

    getPoints() {
        return this.calculatePoints();
    }

    getLuxuryPoints() {
        return this.getPoints();
    }

    getDecorationCount() {
        return this.placement.items.filter(
            item => Object.hasOwn(
                DecorationData,
                item.type
            )
        ).length;
    }

    update() {
        const newPoints = this.calculatePoints();

        const newCount =
            this.getDecorationCount();

        const previousPoints = this.points;

        const previousCount =
            this.decorationCount;

        this.points = newPoints;

        this.decorationCount = newCount;

        this.updateUI();

        if (
            previousPoints !== newPoints ||
            previousCount !== newCount
        ) {
            this.notify({
                previousPoints,

                points: this.points,

                difference:
                    this.points - previousPoints,

                decorationCount:
                    this.decorationCount
            });
        }
    }

    refresh() {
        this.update();
    }

    createUI() {
        if (
            document.querySelector('#luxury-points')
        ) {
            return;
        }

        const element =
            document.createElement('div');

        element.id = 'luxury-points';

        element.className =
            'stat luxury-stat';

        element.textContent = '💎 0';

        element.title = 'Luxury Points';

        const topBar =
            document.querySelector('#top-bar');

        if (!topBar) return;

        const xpContainer =
            topBar.querySelector('.xp-container');

        topBar.insertBefore(
            element,
            xpContainer
        );
    }

    updateUI() {
        const element =
            document.querySelector('#luxury-points');

        if (!element) return;

        const text =
            `💎 ${this.getPoints().toLocaleString()}`;

        if (element.textContent !== text) {
            element.textContent = text;
        }
    }

    subscribe(callback) {
        if (typeof callback !== 'function') {
            return () => { };
        }

        this.listeners.add(callback);

        return () => {
            this.listeners.delete(callback);
        };
    }

    notify(event) {
        for (const callback of this.listeners) {
            try {
                callback(event);
            } catch (error) {
                console.error(
                    'Luxury listener failed:',
                    error
                );
            }
        }
    }

    destroy() {
        this.timer?.remove();

        this.listeners.clear();

        document.querySelector(
            '#luxury-points'
        )?.remove();
    }
}