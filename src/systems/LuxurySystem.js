// ML10.13

// ML10.5
import {points105} from '../config/Play105.js';
import {WallpaperState} from './WallpaperSystem.js';
import {
    getWallDecorationLuxury
} from './WallDecorationSystem.js';

import { wallLayout } from './WallLayout.js';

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

    calculateFloorPoints() {
        return this.placement.items.reduce(
            (total, item) => {
                const data =
                    DecorationData[item.type] ??
                    AttractionData[item.type];

                return total +
                    points105(data,item);
            },
            0
        );
    }

    calculateWallPoints() {
        return getWallDecorationLuxury()+[...WallpaperState.left,...WallpaperState.right].reduce((n,k)=>n+(k&&k!=='classic'?12:0),0);
    }

    calculatePoints() {
        return this.calculateFloorPoints() +
            this.calculateWallPoints();
    }

    getBreakdown() {
        const floor = this.calculateFloorPoints();
        const wall = this.calculateWallPoints();

        return {
            floor,
            wall,
            total: floor + wall
        };
    }

    getPoints() {
        return this.calculatePoints();
    }

    getLuxuryPoints() {
        return this.getPoints();
    }

    getDecorationCount() {
        const floorCount = this.placement.items.filter(
            item => Object.hasOwn(
                DecorationData,
                item.type
            )
        ).length;

        const wallCount =
            wallLayout.decorations?.length ?? 0;

        return floorCount + wallCount;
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

    createIcon() {
        const image = document.createElement('img');

        image.src =
            `${import.meta.env.BASE_URL}assets/icons/luxury.png`;

        image.alt = 'Luxury Points';

        image.className =
            'market-original-icon original-icon-luxury';

        image.style.setProperty(
            '--icon-size',
            '20px'
        );

        image.draggable = false;

        return image;
    }

    createUI() {
        let element =
            document.querySelector('#luxury-points');

        if (!element) {
            element = document.createElement('div');

            element.id = 'luxury-points';

            element.className =
                'stat luxury-stat';

            const topBar =
                document.querySelector('#top-bar');

            if (!topBar) return;

            const xpContainer =
                topBar.querySelector('.xp-container');

            let anchor = xpContainer;

            while (
                anchor &&
                anchor.parentElement !== topBar
            ) {
                anchor = anchor.parentElement;
            }

            topBar.insertBefore(
                element,
                anchor || null
            );
        }

        element.title = 'Lüks puanı';
        element.style.setProperty('cursor','default','important');

        const value = document.createElement('span');

        value.id = 'luxury-points-value';

        value.textContent =
            this.getPoints().toLocaleString();

        element.replaceChildren(
            this.createIcon(),
            value
        );
    }

    updateUI() {
        const element =
            document.querySelector('#luxury-points');

        if (!element) return;

        let value = element.querySelector(
            '#luxury-points-value'
        );

        const icon = element.querySelector(
            '.original-icon-luxury'
        );

        if (!value || !icon) {
            this.createUI();

            value = element.querySelector(
                '#luxury-points-value'
            );
        }

        if (!value) return;

        const breakdown = this.getBreakdown();

        element.title = [
            `Luxury Points: ${breakdown.total}`,
            `Floor & Attractions: ${breakdown.floor}`,
            `Wall Decorations: ${breakdown.wall}`,
            `Decorations: ${this.decorationCount}`
        ].join('\\n');

        const text =
            this.points.toLocaleString();

        if (value.textContent !== text) {
            value.textContent = text;
        }
    }

    subscribe(callback) {
        if (typeof callback !== 'function') {
            return () => {};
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
