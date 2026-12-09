import { DecorationData } from '../data/DecorationData.js';
import { AttractionData } from '../data/AttractionData.js';

export default class LuxurySystem {
    constructor(scene) {
        this.scene = scene;
        this.placement = scene.placement;

        this.points = 0;
        this.listeners = new Set();

        this.createUI();
        this.update();

        this.scene.time.addEvent({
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
        return this.points;
    }

    getDecorationCount() {
        return this.placement.items.filter(
            item => Boolean(
                DecorationData[item.type]
            )
        ).length;
    }

    update() {
        const newPoints = this.calculatePoints();

        if (newPoints === this.points) {
            return;
        }

        const previousPoints = this.points;

        this.points = newPoints;

        this.updateUI();

        this.notify({
            previousPoints,
            points: this.points,
            difference:
                this.points - previousPoints
        });
    }

    createUI() {
        if (document.querySelector('#luxury-points')) {
            return;
        }

        const element = document.createElement('div');

        element.id = 'luxury-points';

        element.className = 'stat luxury-stat';

        element.textContent = '💎 0';

        element.title = 'Luxury Points';

        const topBar = document.querySelector(
            '#top-bar'
        );

        const xpContainer = topBar.querySelector(
            '.xp-container'
        );

        topBar.insertBefore(
            element,
            xpContainer
        );
    }

    updateUI() {
        const element = document.querySelector(
            '#luxury-points'
        );

        if (!element) return;

        element.textContent =
            `💎 ${this.points.toLocaleString()}`;
    }

    subscribe(callback) {
        this.listeners.add(callback);

        return () => {
            this.listeners.delete(callback);
        };
    }

    notify(event) {
        for (const callback of this.listeners) {
            callback(event);
        }
    }
}