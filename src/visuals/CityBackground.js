// ML10.12
import { GameConfig } from '../config/GameConfig.js';
const TEXTURE_KEY = 'marketland-city-summer';

const WORLD_SCALE = 3.5;
const PLOT_ORIGIN = {
    x: 620 / 1344,
    y: 450 / 756
};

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

        this.updateBounds = () => {
            if (!this.image) return;

            const camera = this.scene.cameras.main;
            const bounds = this.image.getBounds();

            const minZoom = Math.max(
                camera.width / bounds.width,
                camera.height / bounds.height
            );

            if (camera.zoom < minZoom) {
                camera.setZoom(minZoom);
            }

            camera.setBounds(
                bounds.x,
                bounds.y,
                bounds.width,
                bounds.height
            );

            camera.scrollX = camera.clampX(camera.scrollX);
            camera.scrollY = camera.clampY(camera.scrollY);
        };

        scene.events.on('postupdate', this.updateBounds);
        scene.events.once('shutdown', () => this.destroy());
    }

    draw() {
        if (!this.scene.textures.exists(TEXTURE_KEY)) {
            return false;
        }

        if (!this.image) {
            this.image = this.scene.add.image(0, 0, TEXTURE_KEY)
                .setOrigin(0, 0)
                .setDepth(-1001)
                .setScrollFactor(1)
                .setScale(WORLD_SCALE);
        }

        const source = this.scene.textures
            .get(TEXTURE_KEY)
            .getSourceImage();

        this.image.setPosition(
            -source.width * PLOT_ORIGIN.x * WORLD_SCALE - GameConfig.tileWidth,
            -source.height * PLOT_ORIGIN.y * WORLD_SCALE
        );

        this.scene.cameras.main.setBackgroundColor(0x80b232);

        this.updateBounds();

        return true;
    }

    destroy() {
        this.scene.events.off('postupdate', this.updateBounds);

        this.image?.destroy();
        this.image = null;
    }
}
