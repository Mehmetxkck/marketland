import { GameConfig } from '../config/GameConfig.js';

const TEXTURE_KEY = 'marketland-city-summer';

export function preloadCityBackground(scene) {
    scene.load.image(
        TEXTURE_KEY,
        `${import.meta.env.BASE_URL}assets/world/city-summer.jpg`
    );
}

export default class CityBackground {
    constructor(scene) {
        this.scene = scene;
        this.image = null;
        this.scale = 1;

        this.scene.events.once('shutdown', () => {
            this.destroy();
        });
    }

    draw() {
        if (!this.scene.textures.exists(TEXTURE_KEY)) {
            return false;
        }

        const width = GameConfig.mapWidth;
        const height = GameConfig.mapHeight;

        this.scale = Math.max(
            1.6,
            (width + height) * GameConfig.tileWidth / 2 / 680
        );

        if (!this.image) {
            this.image = this.scene.add.image(
                0,
                0,
                TEXTURE_KEY
            );

            this.image.setOrigin(0, 0);
            this.image.setDepth(-1001);
            this.image.setScrollFactor(1);
        }

        this.image.setScale(this.scale);

        // Position the market inside the empty grass area.
        this.image.setPosition(
            -366 * this.scale,
            -420 * this.scale
        );

        this.scene.cameras.main.setBackgroundColor(
            0x80b232
        );

        this.image.setVisible(true);

        return true;
    }

    destroy() {
        this.image?.destroy();
        this.image = null;
    }
}
