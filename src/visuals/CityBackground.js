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

        this.scene.events.on('update', this.update, this);

        this.scene.events.once('shutdown', () => {
            this.destroy();
        });
    }

    draw() {
        if (!this.scene.textures.exists(TEXTURE_KEY)) {
            return false;
        }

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

        this.scene.cameras.main.setBackgroundColor(
            0x80b232
        );

        this.update();

        return true;
    }

    update() {
        if (!this.image) return;

        const camera = this.scene.cameras.main;

        const texture = this.scene.textures
            .get(TEXTURE_KEY)
            .getSourceImage();

        const zoom = Math.max(camera.zoom, 0.1);

        const screenScale =
            camera.width / zoom / texture.width;

        const mapScale =
            (GameConfig.mapWidth + GameConfig.mapHeight)
            * GameConfig.tileWidth / 2 / 680;

        const scale = Math.max(
            1.6,
            screenScale * 1.2,
            mapScale
        );

        if (Math.abs(this.scale - scale) > 0.001) {
            this.scale = scale;
        }

        this.image.setScale(this.scale);

        this.image.setPosition(
            -366 * this.scale,
            -420 * this.scale
        );
    }

    destroy() {
        this.scene.events.off(
            'update',
            this.update,
            this
        );

        this.image?.destroy();
        this.image = null;
    }
}
