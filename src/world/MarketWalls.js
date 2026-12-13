// ML10.6

// ML10.3
import {paperKey103} from './Paper103.js';
// ML10.2

import {
    getWallpaper,
    syncWallSections
} from '../systems/WallpaperSystem.js';

import { wallLayout } from '../systems/WallLayout.js';
import { GameConfig } from '../config/GameConfig.js';

import { toIso } from '../utils/Isometric.js';

export default class MarketWalls {
    constructor(scene) {
        this.scene = scene;

        this.graphics = scene.add.graphics();

        this.graphics.setDepth(-1);

        this.draw();
    }

    interpolate(start, end, amount) {
        return {
            x: start.x + (end.x - start.x) * amount,
            y: start.y + (end.y - start.y) * amount
        };
    }

    wallPoint(start, end, amount, height) {
        const p = this.interpolate(
            start,
            end,
            amount
        );

        return {
            x: p.x,
            y: p.y - height
        };
    }

    panel(
        start,
        end,
        from,
        to,
        bottom,
        top,
        color,
        alpha = 1
    ) {
        const points = [
            this.wallPoint(start, end, from, bottom),
            this.wallPoint(start, end, to, bottom),
            this.wallPoint(start, end, to, top),
            this.wallPoint(start, end, from, top)
        ];

        this.graphics.fillStyle(color, alpha);

        this.graphics.fillPoints(points, true);

        return points;
    }

    horizontalLine(
        start,
        end,
        height,
        color,
        width = 1
    ) {
        this.graphics.lineStyle(width, color);

        this.graphics.lineBetween(
            start.x,
            start.y - height,
            end.x,
            end.y - height
        );
    }

    drawWall(start, end, color, length) {
        const g = this.graphics;

        const h = GameConfig.wallHeight;

        // Main blue-gray surface.
        this.panel(
            start, end,
            0, 1,
            0, h,
            color
        );

        // Lower wall section.
        this.panel(
            start, end,
            0, 1,
            0, 22,
            0x6f8998
        );

        // Subtle vertical panels.
        for (let i = 0; i < length; i++) {
            this.panel(
                start,
                end,
                i / length + 0.002,
                (i + 1) / length - 0.002,
                24,
                h - 7,
                0xffffff,
                i % 2 === 0 ? 0.035 : 0.01
            );
        }

        // Baseboard.
        this.horizontalLine(
            start, end,
            3,
            0x4d6878,
            6
        );

        // Lower decorative trim.
        this.horizontalLine(
            start, end,
            22,
            0xc5d4da,
            3
        );

        // Upper shadow.
        this.panel(
            start, end,
            0, 1,
            h - 8, h,
            0x405e70,
            0.18
        );

        // Upper white wall cap.
        this.horizontalLine(
            start, end,
            h,
            0xe3e9e9,
            7
        );

        this.horizontalLine(
            start, end,
            h + 3,
            0xf7faf9,
            2
        );

        // Vertical structural edges.
        g.lineStyle(3, 0x617e8d);

        g.lineBetween(
            start.x,
            start.y,
            start.x,
            start.y - h
        );

        g.lineBetween(
            end.x,
            end.y,
            end.x,
            end.y - h
        );
    }

    drawWindow(x, y, direction) {
        const g = this.graphics;

        const start = toIso(x, y);

        const end = direction === 'right'
            ? toIso(x + 1.8, y)
            : toIso(x, y + 1.8);

        const top = 110;

        const bottom = 60;

        // Window shadow.
        this.panel(
            start, end,
            0, 1,
            bottom - 3,
            top + 3,
            0x405a69,
            0.35
        );

        // Outer frame.
        this.panel(
            start, end,
            0, 1,
            bottom,
            top,
            0xdde6e8
        );

        // Inner frame.
        this.panel(
            start, end,
            0.07, 0.93,
            bottom + 4,
            top - 4,
            0x647f8e
        );

        // Glass.
        this.panel(
            start, end,
            0.11, 0.89,
            bottom + 7,
            top - 7,
            0xb6d9e3
        );

        // Sky reflection.
        this.panel(
            start, end,
            0.11, 0.89,
            bottom + 23,
            top - 7,
            0xe1f1f4
        );

        const middle = this.interpolate(
            start,
            end,
            0.5
        );

        g.lineStyle(3, 0xf2f6f5);

        g.lineBetween(
            middle.x,
            middle.y - bottom - 4,
            middle.x,
            middle.y - top + 4
        );

        this.horizontalLine(
            start,
            end,
            (top + bottom) / 2,
            0xe8efef,
            3
        );

        // Glass reflection.
        for (const offset of [0.18, 0.58]) {
            const a = this.wallPoint(
                start,
                end,
                offset,
                top - 10
            );

            const b = this.wallPoint(
                start,
                end,
                offset + 0.18,
                bottom + 12
            );

            g.lineStyle(2, 0xffffff, 0.45);

            g.lineBetween(
                a.x,
                a.y,
                b.x,
                b.y
            );
        }

        // Window sill.
        this.horizontalLine(
            start,
            end,
            bottom - 2,
            0x526e7c,
            5
        );

        this.horizontalLine(
            start,
            end,
            bottom,
            0xf0f4f4,
            3
        );
    }

    draw() {
        this.graphics.clear();

        const {
            mapWidth,
            mapHeight,
            colors
        } = GameConfig;

        const origin = toIso(0, 0);

        const right = toIso(mapWidth, 0);

        const left = toIso(0, mapHeight);

        syncWallSections();
        for(const sprite of this.paper102||[])sprite.destroy();
        this.paper102=[];
        const paper=(side,section)=>{
            const art=getWallpaper(side,section).art;
            if(!art)return;
            const p=side==='right'?toIso(section*2+1,0):toIso(0,section*2+1);
            const width=GameConfig.tileWidth;
            this.paper102.push(this.scene.add.image(p.x,p.y-GameConfig.wallHeight/2,paperKey103(this.scene,art))
                .setDisplaySize(width+1.6,GameConfig.wallHeight+GameConfig.tileHeight+0.8)
                .setFlipX(side==='left').setDepth(this.graphics.depth+.02));
        };

        for (let x = 0; x < mapWidth; x += 2) {
            const endX = Math.min(x + 2, mapWidth);
            const section = Math.floor(x / 2);
            const door=wallLayout.door;
            if(this.open106 && door.side==='right' && x<door.position+door.width && x+2>door.position){
                const at=t=>toIso(t,0);
                const color=getWallpaper('right',section).color;
                if(x<door.position)this.drawWall(at(x),at(door.position),color,1);
                if(x+2>door.position+door.width)this.drawWall(at(door.position+door.width),at(x+2),color,1);
                continue;
            }
            this.drawWall(
                toIso(x, 0),
                toIso(endX, 0),
                getWallpaper('right', section).color,
                1
            );
            paper('right',section);
        }

        for (let y = 0; y < mapHeight; y += 2) {
            const endY = Math.min(y + 2, mapHeight);
            const section = Math.floor(y / 2);
            const door=wallLayout.door;
            if(this.open106 && door.side==='left' && y<door.position+door.width && y+2>door.position){
                const at=t=>toIso(0,t);
                const color=getWallpaper('left',section).color;
                if(y<door.position)this.drawWall(at(y),at(door.position),color,1);
                if(y+2>door.position+door.width)this.drawWall(at(door.position+door.width),at(y+2),color,1);
                continue;
            }
            this.drawWall(
                toIso(0, y),
                toIso(0, endY),
                getWallpaper('left', section).color,
                1
            );
            paper('left',section);
        }

        for (const window of wallLayout.windows) {
            if (window.side === 'right') {
                this.drawWindow(
                    window.position,
                    0,
                    'right'
                );
            } else {
                this.drawWindow(
                    0,
                    window.position,
                    'left'
                );
            }
        }

    }

    destroy() {
        for(const sprite of this.paper102||[])sprite.destroy();
        this.graphics.destroy();
    }
}
