// ML10.9

// Cache mirrored variants in grid coordinates, without the baked bevel.
export function seamPoint109(x,y,c,r){
 let u=y+x-.5,v=y-x+.5;
 if(c&1)u=1-u;
 if(r&1)v=1-v;
 return [.5+.452*(u-v),.478+.452*(u+v-1)];
}
function seamless109(tm,src,c,r){
 if(!tm.createCanvas||!tm.exists(src))return src;
 const key=src+'-109-'+(c&1)+(r&1);
 if(tm.exists(key))return key;
 const image=tm.get(src).getSourceImage(),w=image.width,h=image.height;
 const temp=document.createElement('canvas');
 temp.width=w;temp.height=h;
 const g=temp.getContext('2d');g.drawImage(image,0,0);
 const pixels=g.getImageData(0,0,w,h).data;
 const tex=tm.createCanvas(key,256,128),ctx=tex.getContext(),out=ctx.createImageData(256,128);
 for(let y=0;y<128;y++)for(let x=0;x<256;x++){
    const a=(x+.5)/256,b=(y+.5)/128;
    if(Math.abs(a-.5)+Math.abs(b-.5)>.5)continue;
    const [u,v]=seamPoint109(a,b,c,r);
    const i=4*(Math.floor(v*h)*w+Math.floor(u*w)),j=4*(y*256+x);
    out.data[j]=pixels[i];out.data[j+1]=pixels[i+1];out.data[j+2]=pixels[i+2];out.data[j+3]=pixels[i+3];
 }
 ctx.putImageData(out,0,0);tex.refresh();return key;
}

import { toIso } from '../utils/Isometric.js';

import {
    getFloorTileId,
    getFloorTile
} from '../systems/FloorTileSystem.js';

import {
    getFloorTileTexture
} from './FloorTileAssets.js';

export default class FloorTileRenderer {
    constructor(floor) {
        this.floor = floor;
        this.scene = floor.scene;
        this.graphics = floor.graphics;

        this.sprites = new Map();
        this.activeKeys = new Set();

        this.scene.events.once('shutdown', () => {
            this.destroy();
        });
    }

    begin() {
        this.activeKeys.clear();
    }

    draw(x, y, w, h) {
        const column = x / 2;
        const row = y / 2;

        const id = getFloorTileId(column, row);
        const data = getFloorTile(column, row);

        if (!data) return;

        const key = `${column},${row}`;

        const points = [
            toIso(x, y),
            toIso(x + w, y),
            toIso(x + w, y + h),
            toIso(x, y + h)
        ];

        this.floor.polygon(points, data.color);

        if(id==='classic')return;
        const texture = seamless109(this.scene.textures,getFloorTileTexture(id),column,row);

        if (!this.scene.textures.exists(texture)) {
            this.graphics.lineStyle(
                1, 0x929b95, .8
            );

            this.graphics.strokePoints(
                points, true
            );

            return;
        }

        this.activeKeys.add(key);

        const xs = points.map(p => p.x);
        const ys = points.map(p => p.y);

        const minX = Math.min(...xs);
        const maxX = Math.max(...xs);

        const minY = Math.min(...ys);
        const maxY = Math.max(...ys);

        let sprite = this.sprites.get(key);

        if (!sprite) {
            sprite = this.scene.add.image(
                minX,
                minY,
                texture
            );

            this.sprites.set(key, sprite);
        }

        if (sprite.texture.key !== texture) {
            sprite.setTexture(texture);
        }

        sprite.setOrigin(0, 0);

        sprite.setPosition(
            minX-1.5,
            minY-.75
        );

        sprite.setDisplaySize(
            maxX - minX+3,
            maxY - minY+1.5
        );

        sprite.setDepth(
            this.graphics.depth + .01
        );

        sprite.setVisible(true);
    }

    end() {
        for (const [key, sprite] of this.sprites) {
            if (!this.activeKeys.has(key)) {
                sprite.destroy();
                this.sprites.delete(key);
            }
        }
    }

    destroy() {
        for (const sprite of this.sprites.values()) {
            sprite.destroy();
        }

        this.sprites.clear();
        this.activeKeys.clear();
    }
}
