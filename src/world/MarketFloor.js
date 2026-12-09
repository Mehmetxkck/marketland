import { GameConfig } from '../config/GameConfig.js';
import { toIso } from '../utils/Isometric.js';

export default class MarketFloor {
    constructor(scene) {
        this.scene = scene;
        this.graphics = scene.add.graphics();

        this.draw();
    }

    draw() {
        const {
            mapWidth,
            mapHeight,
            tileWidth,
            tileHeight,
            colors
        } = GameConfig;

        this.graphics.clear();

        for (let y = 0; y < mapHeight; y++) {
            for (let x = 0; x < mapWidth; x++) {
                const pos = toIso(x, y);

                const color = (x + y) % 2 === 0
                    ? colors.floorLight
                    : colors.floorDark;

                this.graphics.fillStyle(color, 1);
                this.graphics.lineStyle(
                    1, colors.floorBorder, 1
                );

                this.graphics.beginPath();

                this.graphics.moveTo(pos.x, pos.y);

                this.graphics.lineTo(
                    pos.x + tileWidth / 2,
                    pos.y + tileHeight / 2
                );

                this.graphics.lineTo(
                    pos.x,
                    pos.y + tileHeight
                );

                this.graphics.lineTo(
                    pos.x - tileWidth / 2,
                    pos.y + tileHeight / 2
                );

                this.graphics.closePath();
                this.graphics.fillPath();
                this.graphics.strokePath();
            }
        }
        const entrance = toIso(
            6,
            GameConfig.mapHeight - 1
        );

        this.graphics.fillStyle(0x52b95a, 0.8);

        this.graphics.fillPoints([
            {
                x: entrance.x,
                y: entrance.y + 3
            },
            {
                x: entrance.x + 24,
                y: entrance.y + 16
            },
            {
                x: entrance.x,
                y: entrance.y + 29
            },
            {
                x: entrance.x - 24,
                y: entrance.y + 16
            }
        ], true);
    }
}