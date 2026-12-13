// ML10.5
import {pose105} from '../visuals/Motion105.js';
import Customer from '../entities/Customer.js';

const CUSTOMER_TYPES = [
    'daily',
    'student',
    'sporty',
    'fashionista',
    'homelover',
    'tourist',
    'clubber',
    'geek',
    'hobbyist',
    'celebrity',
    'tycoon',
    'royal'
];

const DIRECTIONS = [
    'front-left',
    'front-right',
    'back-left',
    'back-right'
];

const SPRITE_HEIGHT = 78;
const SPRITE_MAX_WIDTH = 64;
const WALK_SPEED = 95;

function getTextureKey(type, direction) {
    return `customer-four-${type}-${direction}`;
}

function getTextureURL(type, direction) {
    return `${import.meta.env.BASE_URL}assets/customers/four-directions/${type}-${direction}.png`;
}

function getDirection(customer) {
    const vertical =
        customer.direction === 'back'
            ? 'back'
            : 'front';

    const horizontal =
        customer.facing < 0
            ? 'left'
            : 'right';

    return `${vertical}-${horizontal}`;
}

function loadCustomerTextures(scene) {
    if (scene.originalCustomerTexturesRequested) {
        return;
    }

    scene.originalCustomerTexturesRequested = true;

    for (const type of CUSTOMER_TYPES) {
        for (const direction of DIRECTIONS) {
            const key = getTextureKey(type, direction);

            if (!scene.textures.exists(key)) {
                scene.load.image(
                    key,
                    getTextureURL(type, direction)
                );
            }
        }
    }

    scene.load.once('complete', () => {
        for (const customer of
            scene.customerSystem?.customers ?? []) {

            if (customer.active) {
                customer.draw();
            }
        }
    });

    if (!scene.load.isLoading()) {
        scene.load.start();
    }
}

function updateSpriteScale(customer, sprite) {
    const scale = Math.min(
        SPRITE_HEIGHT / Math.max(1, sprite.width * 0 + sprite.height),
        SPRITE_MAX_WIDTH / Math.max(1, sprite.width)
    );

    customer.originalSpriteScale = scale;

    sprite.setScale(scale);
}

function createCustomerSprite(customer, key) {
    const sprite = customer.scene.add.image(
        customer.position.x,
        customer.position.y,
        key
    );

    sprite.setOrigin(0.5, 1);
    sprite.setFlipX(false);

    customer.originalSprite = sprite;

    updateSpriteScale(customer, sprite);

    customer.characterAnimation = {
        previousBasketSize: customer.basket.length,
        pickupUntil: 0,
        phase: (Number(customer.id) || 0) * 0.7
    };

    customer.basketGraphics =
        customer.scene.add.graphics();

    return sprite;
}

function getCustomerSprite(customer) {
    const type = customer.type?.id ?? 'daily';
    const direction = getDirection(customer);

    const key = pose105(customer.scene,getTextureKey(type,direction),customer.walking?'walk':customer.trading105?'pay':'',customer.facing);
    if (!customer.scene.textures.exists(key)) {
        return null;
    }

    if (!customer.originalSprite) {
        return createCustomerSprite(customer, key);
    }

    const sprite = customer.originalSprite;

    if (sprite.texture.key !== key) {
        sprite.setTexture(key);
        sprite.setOrigin(0.5, 1);

        updateSpriteScale(customer, sprite);
    }

    return sprite;
}

function drawShadow(customer) {
    const g = customer.graphics;

    g.clear();

    g.fillStyle(0x000000, 0.16);

    g.fillEllipse(
        customer.position.x,
        customer.position.y,
        29,
        10
    );
}

function drawBasket(customer, x, y, depth) {
    const g = customer.basketGraphics;

    g.clear();

    const back = customer.direction === 'back';

    g.setDepth(
        back ? depth + 0.1 : depth + 0.5
    );

    if (!customer.basket.length) {
        return;
    }

    const facing =
        customer.facing < 0 ? -1 : 1;

    const bx = x + facing * 19;
    const by = y - 22;

    g.lineStyle(1.5, 0x69472f);

    g.strokeRoundedRect(
        bx - 5,
        by - 10,
        10,
        12,
        3
    );

    g.fillStyle(0x985337);

    g.fillRoundedRect(
        bx - 9,
        by - 3,
        18,
        12,
        3
    );

    g.fillStyle(0xd58a57);

    g.fillRoundedRect(
        bx - 7,
        by - 2,
        14,
        9,
        2
    );

    g.lineStyle(1, 0xa05a38);

    for (let i = -4; i <= 4; i += 4) {
        g.lineBetween(
            bx + i,
            by,
            bx + i,
            by + 5
        );
    }

    const colors = [
        0xe7c24b,
        0x76b64a,
        0x71aee0,
        0xe97757
    ];

    const count = Math.min(
        customer.basket.length,
        4
    );

    for (let i = 0; i < count; i++) {
        g.fillStyle(colors[i]);

        g.fillRoundedRect(
            bx - 7 + i * 4,
            by - 7,
            4,
            7,
            1
        );
    }
}

function drawVIP(customer, sprite) {
    if (!customer.isVIP) {
        return;
    }

    const g = customer.graphics;

    const x = customer.position.x;
    const y = customer.position.y;

    g.lineStyle(2, 0xffd34d, 0.95);

    g.strokeEllipse(x, y, 38, 14);

    const phase =
        customer.scene.time.now / 600;

    for (let i = 0; i < 3; i++) {
        const angle =
            phase + i * Math.PI * 2 / 3;

        const px =
            x + Math.cos(angle) * 24;

        const py =
            y - sprite.displayHeight * 0.5
            + Math.sin(angle) * 25;

        g.fillStyle(0xffdc64, 0.95);
        g.fillCircle(px, py, 1.8);
    }
}

function updateAnimation(customer) {
    const animation = customer.characterAnimation;
    const now = customer.scene.time.now;

    const basketSize = customer.basket.length;

    if (
        basketSize >
        animation.previousBasketSize
    ) {
        animation.pickupUntil = now + 400;
    }

    animation.previousBasketSize = basketSize;

    const phase =
        now / WALK_SPEED + animation.phase;

    let bounce = 0;
    let tilt = 0;
    let scaleX = 1;
    let scaleY = 1;

    if (customer.walking) {
        bounce =
            Math.abs(Math.sin(phase)) * 1.8;

        tilt =
            Math.sin(phase) * 0.018;

        scaleY =
            1 + Math.sin(phase * 2) * 0.012;
    }

    if (
        !customer.walking &&
        now < animation.pickupUntil
    ) {
        const progress =
            1 - (animation.pickupUntil - now) / 400;

        const movement =
            Math.sin(progress * Math.PI);

        tilt =
            movement * 0.065 *
            (customer.facing < 0 ? -1 : 1);

        scaleY = 1 - movement * 0.045;
        scaleX = 1 + movement * 0.025;
    }

    return {
        bounce,
        tilt,
        scaleX,
        scaleY
    };
}

function drawSpriteCustomer(customer) {
    const sprite = getCustomerSprite(customer);

    if (!sprite) {
        return false;
    }

    const x = customer.position.x;
    const groundY = customer.position.y;

    const animation = updateAnimation(customer);
    const scale = customer.originalSpriteScale;

    const depth =
        (groundY / 16 + 0.01) * 100;

    drawShadow(customer);

    customer.graphics.setPosition(0, 0);
    customer.graphics.setDepth(depth);

    sprite.setVisible(true);

    sprite.setPosition(
        x,
        groundY - animation.bounce
    );

    sprite.setScale(
        scale * animation.scaleX,
        scale * animation.scaleY
    );

    sprite.setRotation(animation.tilt);

    sprite.setFlipX(false);

    sprite.setDepth(depth + 0.2);

    drawVIP(customer, sprite);

    drawBasket(
        customer,
        x,
        groundY - animation.bounce,
        depth
    );

    customer.label
        .setPosition(
            x,
            groundY - sprite.displayHeight - 10
        )
        .setDepth(depth + 1);

    return true;
}

function installAnimationTimer(scene) {
    if (scene.characterAnimationTimer) {
        return;
    }

    scene.characterAnimationTimer =
        scene.time.addEvent({
            delay: 50,
            loop: true,

            callback: () => {
                for (const customer of
                    scene.customerSystem?.customers ?? []) {

                    if (
                        !customer.active ||
                        !customer.originalSprite
                    ) {
                        continue;
                    }

                    const pickingUp =
                        scene.time.now <
                        (
                            customer.characterAnimation
                                ?.pickupUntil ?? 0
                        );

                    if (
                        customer.walking ||
                        customer.trading105 || customer.isVIP ||
                        pickingUp
                    ) {
                        customer.draw();
                    } else {
                        const sprite =
                            customer.originalSprite;

                        sprite.setRotation(0);

                        sprite.setScale(
                            customer.originalSpriteScale
                        );
                    }
                }
            }
        });

    scene.events.once('shutdown', () => {
        scene.characterAnimationTimer?.remove();

        scene.characterAnimationTimer = null;
    });
}

export function installCustomerSpriteIntegration() {
    const prototype = Customer.prototype;

    if (prototype.originalSpriteIntegrationInstalled) {
        return;
    }

    prototype.originalSpriteIntegrationInstalled = true;

    const originalDraw = prototype.draw;
    const originalDestroy = prototype.destroy;

    prototype.draw = function (...args) {
        if (!this.active || !this.graphics) {
            return;
        }

        try {
            loadCustomerTextures(this.scene);
            installAnimationTimer(this.scene);

            if (drawSpriteCustomer(this)) {
                return;
            }
        } catch (error) {
            if (!this.originalSpriteWarning) {
                this.originalSpriteWarning = true;

                console.warn(
                    'Customer sprite error:',
                    error
                );
            }
        }

        this.originalSprite?.setVisible(false);
        this.basketGraphics?.clear();

        return originalDraw.apply(this, args);
    };

    prototype.destroy = function (...args) {
        this.originalSprite?.destroy();
        this.basketGraphics?.destroy();

        this.originalSprite = null;
        this.basketGraphics = null;
        this.characterAnimation = null;

        return originalDestroy.apply(this, args);
    };
}


