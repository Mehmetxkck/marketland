import { GameConfig } from '../config/GameConfig.js';
import { toIso } from '../utils/Isometric.js';

export default class MarketWalls {
    constructor(scene) {
        this.scene = scene;
        this.graphics = scene.add.graphics();

        this.draw();
    }

    drawWall(start, end, color) {
        const h = GameConfig.wallHeight;
        const g = this.graphics;

        g.fillStyle(color, 1);
        g.lineStyle(2, 0x9cabb5, 1);

        g.beginPath();

        g.moveTo(start.x, start.y);
        g.lineTo(end.x, end.y);
        g.lineTo(end.x, end.y - h);
        g.lineTo(start.x, start.y - h);

        g.closePath();
        g.fillPath();
        g.strokePath();

        g.lineStyle(5, 0x6fa9cc, 1);

        g.lineBetween(
            start.x,
            start.y - 18,
            end.x,
            end.y - 18
        );
    }

    draw() {
        const {
            mapWidth,
            mapHeight,
            colors
        } = GameConfig;

        const origin = toIso(0, 0);
        const right = toIso(mapWidth, 0);
        const left = toIso(0, mapHeight);

        this.drawWall(
            origin,
            right,
            colors.wall
        );

        this.drawWall(
            origin,
            left,
            colors.wallSide
        );
    }
}