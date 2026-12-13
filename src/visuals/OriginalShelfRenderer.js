// ML10.9
import {turn109} from '../config/Play109.js';
// ML10.7
import {shelf107} from '../config/Play107.js';
// ML10.6

// ML10.4

// ML10.2

// ML999

import {
    getProduceSprite
} from '../data/ProduceDisplays.js';

import Furniture from '../entities/Furniture.js';

import {
    FurnitureData
} from '../data/FurnitureData.js';

import {
    toIso
} from '../utils/Isometric.js';

import {
    OriginalShelfCatalog
} from '../data/OriginalShelfCatalog.js';

const EmptyShelfSprites = new Set(['ice107','frame107','bedding', 'board-game', 'care-cart', 'espresso', 'golf', 'jar-display', 'mixer', 'poster-record', 'swimwear', 'slippers', 'tv-monitor', 'hat-rack', 'hair-dryer']);

function textureKey(name) {
    return `original-shelf-${name}`;
}

function textureURL(name) {
    return `${import.meta.env.BASE_URL}assets/shelves/${name}.png`;
}

export function preloadOriginalShelves(scene) {
    for(let i=1;i<=133;i++)for(let r=0;r<4;r++){
      scene.load.image(textureKey('s109-'+i+'-'+r),import.meta.env.BASE_URL+'assets/stands109/s'+i+'-'+r+'.webp');
    }
    for (const name of [
        'produce-empty',
        'produce-bread',
        'produce-fruit',
        'produce-vegetables',
        'produce-nuts'
    ]) {
        for (let r = 0; r < 4; r++) {
            const variant = `${name}-${r}`;
            scene.load.image(textureKey(variant), textureURL(variant));
        }
        const key = textureKey(name);

        if (!scene.textures.exists(key)) {
            scene.load.image(key, textureURL(name));
        }
    }

    for (const base of EmptyShelfSprites) {
        for (let r = 0; r < 4; r++) {
            const name = `${base}-empty-${r}`;
            scene.load.image(textureKey(name), textureURL(name));
        }
    }

    for (const category of OriginalShelfCatalog) {
        if (EmptyShelfSprites.has(category.sprite) || ["sut106","et106","kitap106","icecek106","stationery", "seafood", "bottle-display", "strawberry", "espresso", "golf", "jar-display", "mixer", "bedding", "poster-record", "board-game", "care-cart", "swimwear"].includes(category.sprite)) {
            for (let r=0;r<4;r++) {
                const name = `${category.sprite}-${r}`;
                scene.load.image(textureKey(name), textureURL(name));
            }
        }
        const key = textureKey(category.sprite);

        if (!scene.textures.exists(key)) {
            scene.load.image(
                key,
                textureURL(category.sprite)
            );
        }
    }
}

function drawOriginalShelf(item) {
    const data = FurnitureData[item.type];

    if (!data?.originalSprite) {
        return false;
    }

    const produce = getProduceSprite(item.type, item.stock);
    const stationery104=['books','stationery'].includes(item.type);
    const {frame:rotation,flip}=shelf107(data.originalSprite,item.rotation,item.width,item.height);
    const variant = `${data.originalSprite}-${rotation}`;
    const directional = item.scene.textures.exists(textureKey(variant));
    const emptyVariant = `${data.originalSprite}-empty-${rotation}`;
    const empty = !produce && (item.stock ?? 0) <= 0 &&
        EmptyShelfSprites.has(data.originalSprite) &&
        item.scene.textures.exists(textureKey(emptyVariant));
    const spriteName = produce ? `${produce}-${rotation}` : empty ? emptyVariant : directional ? variant : data.originalSprite;

    const n109=item.stock>0||!data.empty109?data.sheet109:data.empty109;
    const r109=(item.rotation%4+4)%4;
    const index109=item.width===item.height?[0,1,3,2][r109]:
        (r109&2)+Number(item.width<item.height);
    const key = textureKey(n109?'s109-'+n109+'-'+index109:spriteName);

    if (!item.scene.textures.exists(key)) {
        return false;
    }

    const position = toIso(
        item.gridX + item.width / 2,
        item.gridY + item.height / 2
    );

    const depth = (
        item.gridX +
        item.gridY +
        item.width +
        item.height
    ) * 100;

    if (!item.originalShelfSprite) {
        item.originalShelfSprite =
            item.scene.add.image(
                position.x,
                position.y,
                key
            );

        item.originalShelfSprite.setOrigin(
            0.5,
            1
        );
    }

    const sprite = item.originalShelfSprite;

    const targetWidth = (
        item.width + item.height
    ) * 32;

    sprite.setTexture(key);

    if(n109){
        const scale=Math.min(targetWidth/sprite.width,138/sprite.height);
        sprite.setScale(scale,scale);
    }else if (produce) {
        sprite.setScale(targetWidth / 256);
    } else {
        const fullWidth = empty && directional
            ? item.scene.textures.get(textureKey(variant)).getSourceImage().width
            : sprite.width;
        const scale = targetWidth / Math.max(1, fullWidth);

        sprite.setScale(scale, scale);
    }

    if(['kitchenAppliances','espresso','beauty','care-cart'].includes(item.type))sprite.setScale(sprite.scaleX*.7,sprite.scaleY*.7);
    if(!n109&&stationery104){
        const ref=textureKey('bottle-display-'+rotation);
        const image=item.scene.textures.exists(ref)?item.scene.textures.get(ref).getSourceImage():sprite;
        const width=targetWidth*0.7;
        sprite.setDisplaySize(width,width*image.height/Math.max(1,image.width));
    }
    if(!produce&&!stationery104){
        const h=({ice107:81,frame107:102,icecek106:128,kitap106:128,sut106:88,et106:79,seafood:78,'bottle-display':125,'jar-display':124})[data.originalSprite];
        if(h&&empty&&data.originalSprite==='frame107')sprite.setDisplaySize(targetWidth,82);else if(h)sprite.setDisplaySize(targetWidth,h);
    }
    sprite.setPosition(
        position.x,
        position.y + (
            item.width + item.height
        ) * 8
    );

    sprite.setFlipX(
        n109 ? item.width!==item.height && !!(turn109[n109] & (1<<index109)) : !produce && (directional ? flip : item.rotation % 2 !== 0)
    );

    sprite.setDepth(depth);

    sprite.setVisible(true);

    item.graphics.clear();

    if (item.productSprite) {
        item.productSprite.destroy();
        item.productSprite = null;
    }

    const capacity = Math.max(
        1,
        data.capacity
    );

    const stock = Math.max(
        0,
        item.stock ?? 0
    );

    const stockColor = stock > 0 ? '#ffffff' : '#ff5555';

    item.stockLabel
        .setVisible(true)
        .setText(`${stock}/${capacity}`)
        .setColor(stockColor)
        .setPosition(
            position.x,
            sprite.y - sprite.displayHeight - 10
        )
        .setDepth(100001);

    return true;
}

export function installOriginalShelfRenderer() {
    if (
        Furniture.prototype
            .originalShelfRendererInstalled
    ) {
        return;
    }

    Furniture.prototype
        .originalShelfRendererInstalled = true;

    const originalDraw =
        Furniture.prototype.draw;

    const originalDestroy =
        Furniture.prototype.destroy;

    Furniture.prototype.draw = function (...args) {
        try {
            if (drawOriginalShelf(this)) {
                return;
            }
        } catch (error) {
            if (!this.originalShelfWarning) {
                this.originalShelfWarning = true;

                console.warn(
                    'Original shelf error:',
                    error
                );
            }
        }

        this.originalShelfSprite?.setVisible(false);

        return originalDraw.apply(this, args);
    };

    Furniture.prototype.destroy = function (...args) {
        if (this.originalShelfSprite) {
            this.originalShelfSprite.destroy();

            this.originalShelfSprite = null;
        }

        return originalDestroy.apply(this, args);
    };
}
