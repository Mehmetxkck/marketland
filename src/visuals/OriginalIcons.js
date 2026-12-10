import './original-icons.css';

const BASE = import.meta.env.BASE_URL;

const ICONS = {
    inventory: 'inventory.png',
    coin: 'coin.png',
    xp: 'xp-star.png',
    luxury: 'luxury.png',
    cash: 'cash.png',
    shopper: 'shopper-card.png',
    delivery: 'quick-delivery-card.png',
    instant: 'instant-serve-card.png'
};

function createIcon(type, size = 24) {
    const image = document.createElement('img');

    image.src = `${BASE}assets/icons/${ICONS[type]}`;
    image.alt = type;
    image.draggable = false;

    image.className =
        `market-original-icon original-icon-${type}`;

    image.style.setProperty(
        '--icon-size',
        `${size}px`
    );

    return image;
}

function replaceIcon(element, type, size) {
    if (!element) return;

    if (
        element.querySelector(
            `.original-icon-${type}`
        )
    ) return;

    element.replaceChildren(
        createIcon(type, size)
    );

    element.classList.add(
        'original-icon-container'
    );
}

function updateStat(selector, type, size = 20) {
    const element = document.querySelector(selector);

    if (!element) return;

    const value = element.textContent.trim();

    const number = value.match(
        /[0-9][0-9,.]*/
    );

    if (!number) return;

    if (
        element.querySelector(
            `.original-icon-${type}`
        )
    ) return;

    element.replaceChildren(
        createIcon(type, size),
        document.createTextNode(` ${number[0]}`)
    );
}

function updateCard(selector, type) {
    const button = document.querySelector(selector);

    if (!button) return;

    if (
        button.querySelector(
            `.original-icon-${type}`
        )
    ) return;

    button.classList.add(
        `original-card-${type}`
    );

    const icon = button.querySelector(
        '.card-icon, .market-menu-icon, .hud-icon'
    );

    if (icon) {
        replaceIcon(icon, type, 40);
    }
}

function updateSupplierIcons() {
    document.querySelectorAll(
        '#product-panel .supplier-coin-icon'
    ).forEach(element => {
        replaceIcon(
            element,
            'coin',
            element.closest('.original-unit-price')
                ? 40
                : 24
        );
    });

    document.querySelectorAll(
        '#product-panel .classic-xp-icon'
    ).forEach(element => {
        replaceIcon(element, 'xp', 25);
    });

    document.querySelectorAll(
        '#product-panel .stock-all-button > span'
    ).forEach(element => {
        replaceIcon(element, 'inventory', 44);
    });

    document.querySelectorAll(
        '#product-panel .instant-serve-button > span'
    ).forEach(element => {
        replaceIcon(element, 'instant', 44);
    });
}

function updateXP() {
    const label = document.querySelector(
        '#top-bar .xp-label'
    );

    if (!label) return;

    if (
        label.querySelector('.original-icon-xp')
    ) return;

    label.prepend(createIcon('xp', 15));
}

function updateOriginalIcons() {
    updateStat('#money', 'coin');
    updateStat('#cash', 'cash');
    updateStat('#luxury-points', 'luxury');


    updateXP();

    updateCard(
        '#shopper-card-button',
        'shopper'
    );

    updateCard(
        '#quick-delivery-card-button',
        'delivery'
    );

    updateSupplierIcons();
}

export function installOriginalIcons() {
    if (window.marketOriginalIconsInstalled) {
        return;
    }

    window.marketOriginalIconsInstalled = true;

    updateOriginalIcons();

    const timer = window.setInterval(
        updateOriginalIcons,
        250
    );

    window.addEventListener(
        'pagehide',
        () => window.clearInterval(timer),
        { once: true }
    );

    console.log(
        '[Marketland] Original icons installed.'
    );
}

if (document.readyState === 'loading') {
    document.addEventListener(
        'DOMContentLoaded',
        installOriginalIcons,
        { once: true }
    );
} else {
    installOriginalIcons();
}
