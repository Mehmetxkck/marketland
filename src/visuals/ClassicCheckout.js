// ML10.5
import {pose105} from '../visuals/Motion105.js';
// ML10.0

// ML999

// ML998
import {counters998,counterPath998} from '../config/Catalog998.js';
import { FurnitureData } from '../data/FurnitureData.js';
import { checkoutMissing } from '../systems/CheckoutGeometry.js';
import Furniture from '../entities/Furniture.js';
import Cashier from '../entities/Cashier.js';
import { OutfitData } from '../data/OutfitData.js';
import { toIso } from '../utils/Isometric.js';
import './ClassicCheckout.css';

const BASE = import.meta.env.BASE_URL;

const choices = {
    male: 'clubber',
    female: 'daily'
};

const DIRECTIONS = [
    'front-left',
    'back-left',
    'back-right',
    'front-right'
];

const CASHIER_HEIGHT = 78;
const CASHIER_MAX_WIDTH = 64;

const direction = item =>
    ((item.rotation % 4) + 4) % 4;

const key = i => `classic-checkout-${i}`;

function cashierKey(gender, facing) {
    return `classic-cashier-${gender}-${facing}`;
}

function cashierURL(art, facing) {
    return `${BASE}assets/customers/four-directions/${art}-${facing}.png`;
}

const texture998=(item,r)=>item.checkoutModel998 ? item.checkoutModel998+'-'+r : key(r);
export function preloadClassicCheckout(scene) {
    for(const id of Object.keys(counters998)){
        for(let r=0;r<4;r++)scene.load.image(id+'-'+r,BASE+counterPath998(id,r));
    }
    for (let i = 0; i < 4; i++) {
        scene.load.image(
            key(i),
            `${BASE}assets/models10/checkout-${i}.webp`
        );
    }

    for (const [gender, art] of Object.entries(choices)) {
        for (const facing of DIRECTIONS) {
            scene.load.image(
                cashierKey(gender, facing),
                cashierURL(art, facing)
            );
        }
    }
}

function choose(cashier) {
    const scene = cashier.scene;

    if (
        !cashier.active ||
        scene.buildSystem?.active ||
        scene.buildSystem?.pending
    ) {
        return;
    }

    document.getElementById(
        'classic-cashier-dialog'
    )?.remove();

    const overlay = document.createElement('div');

    overlay.id = 'classic-cashier-dialog';

    overlay.innerHTML = `
        <section role="dialog"
                 aria-modal="true"
                 aria-label="Change Cashier">

            <button class="cc-close"
                    aria-label="Close">
                <img src="${BASE}assets/classic-panels/common/close.png">
            </button>

            <h2>Change Cashier!</h2>

            <div class="cc-options">
                ${Object.entries(choices).map(
                    ([gender, art]) => `
                    <article>
                        <img src="${cashierURL(art, 'front-right')}"
                             alt="">

                        <h3>
                            ${gender === 'male'
                                ? 'Male'
                                : 'Female'} Cashier
                        </h3>

                        <button data-gender="${gender}">
                            ${
                                cashier.outfit === gender ||
                                (
                                    gender === 'male' &&
                                    cashier.outfit !== 'female'
                                )
                                    ? 'Selected'
                                    : 'Select'
                            }
                        </button>
                    </article>
                `).join('')}
            </div>
        </section>
    `;

    const close = () => {
        overlay.remove();

        document.removeEventListener(
            'keydown', escape
        );

        scene.events.off('shutdown', close);
    };

    const escape = e => {
        if (e.key === 'Escape') close();
    };

    overlay.addEventListener('click', e => {
        if (
            e.target === overlay ||
            e.target.closest('.cc-close')
        ) {
            return close();
        }

        const button =
            e.target.closest('[data-gender]');

        if (button && cashier.active) {
            cashier.setOutfit(
                button.dataset.gender
            );

            scene.saveSystem?.save(false);

            close();
        }
    });

    document.body.appendChild(overlay);

    document.addEventListener(
        'keydown', escape
    );

    scene.events.once('shutdown', close);
}

export function installClassicCheckout() {
    Object.assign(FurnitureData.checkout, {
        width: 2,
        height: 2
    });

    OutfitData.male = {
        ...OutfitData.classic,
        name: 'Male Cashier'
    };

    OutfitData.female = {
        ...OutfitData.classic,
        name: 'Female Cashier'
    };

    const draw = Furniture.prototype.draw;
    const destroy = Furniture.prototype.destroy;

    Furniture.prototype.draw = function (...args) {
        if (
            this.type !== 'checkout' ||
            !this.scene.textures.exists(
                texture998(this,direction(this))
            )
        ) {
            return draw.apply(this, args);
        }

        const p = toIso(
            this.gridX + this.width / 2,
            this.gridY + this.height / 2
        );

        const depth = (
            this.gridX +
            this.gridY +
            this.width +
            this.height
        ) * 100;

        if (!this.classicCheckoutSprite) {
            this.classicCheckoutSprite =
                this.scene.add.image(
                    p.x,
                    p.y,
                    texture998(this,direction(this))
                ).setOrigin(.5, 1);
        }

        const sprite = this.classicCheckoutSprite;

        const r = direction(this);

        sprite
            .setTexture(texture998(this,r))
            .setDisplaySize([96,128,96,128][r],[92,78,92,78][r])
            .setPosition(p.x+[-16,0,16,0][r],p.y+[32,16,32,32][r])
            .setDepth(depth);

        this.scene.checkoutSystem
            ?.cashiers?.get(this)?.draw();

        this.graphics.clear();
        this.stockLabel.setVisible(false);
    };

    Furniture.prototype.destroy = function (...args) {
        this.classicCheckoutSprite?.destroy();

        return destroy.apply(this, args);
    };

    const cashierDraw = Cashier.prototype.draw;
    const cashierDestroy = Cashier.prototype.destroy;

    Cashier.prototype.draw = function (...args) {
        if (!this.active) return;

        const gender =
            this.outfit === 'female'
                ? 'female'
                : 'male';

        const item = this.checkout;

        const r = direction(item);

        const facing = DIRECTIONS[r];

        const texture = pose105(this.scene,cashierKey(gender,facing),this.trading105?'pay':'',facing.endsWith('left')?-1:1);

        if (!this.scene.textures.exists(texture)) {
            this.classicCashierSprite?.setVisible(false);

            return cashierDraw.apply(this, args);
        }

        const p = toIso(
            item.gridX + item.width / 2,
            item.gridY + item.height / 2
        );

        const depth = (
            item.gridX +
            item.gridY +
            item.width +
            item.height
        ) * 100;

        const [cx, cy] = checkoutMissing(r);

        const staff = toIso(
            item.gridX + cx + .5,
            item.gridY + cy + .5
        );

        if (!this.classicCashierSprite) {
            this.classicCashierSprite =
                this.scene.add.image(
                    p.x,
                    p.y,
                    texture
                )
                .setOrigin(.5, 1)
                .setInteractive({
                    useHandCursor: true
                });

            this.classicCashierSprite.on(
                'pointerdown',
                (_p, _x, _y, event) => {
                    if (
                        this.scene.buildSystem?.active ||
                        this.scene.buildSystem?.pending
                    ) {
                        return;
                    }

                    event?.stopPropagation();

                    choose(this);
                }
            );
        }

        const sprite = this.classicCashierSprite;

        if (sprite.texture.key !== texture) {
            sprite.setTexture(texture);
        }

        const scale = Math.min(
            CASHIER_HEIGHT /
                Math.max(1, sprite.height),

            CASHIER_MAX_WIDTH /
                Math.max(1, sprite.width)
        );

        sprite
            .setOrigin(.5, 1)
            .setScale(scale)
            .setPosition(
                staff.x + (r === 0 ? 6 : 0),
                staff.y + (r === 0 ? 20 : 0)
            )
            .setFlipX(false)
            .setDepth(
                r === 0 || r === 1
                    ? depth + 1
                    : depth - 1
            )
            .setVisible(true);

        this.graphics.clear();
        this.label.setText('');
    };

    Cashier.prototype.destroy = function (...args) {
        this.classicCashierSprite?.destroy();

        this.classicCashierSprite = null;

        return cashierDestroy.apply(this, args);
    };
}








