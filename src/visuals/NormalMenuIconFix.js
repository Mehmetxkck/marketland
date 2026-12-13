import './NormalMenuIconFix.css';

const BASE = import.meta.env.BASE_URL;

function setIcon(id, filename, order, title, folder = 'normal-menu') {
    const button = document.getElementById(id);

    if (!button) return;

    button.classList.add('rn-custom-icon');

    button.style.setProperty(
        '--rn-icon',
        `url("${BASE}assets/${folder}/${filename}.png")`
    );

    button.style.setProperty(
        'order',
        String(order),
        'important'
    );

    button.title = title;
    button.setAttribute('aria-label', title);
}

function createButton(id, action) {
    let button = document.getElementById(id);

    if (button) return button;

    const bar = document.getElementById('bottom-bar');

    if (!bar) return null;

    button = document.createElement('button');
    button.id = id;
    button.type = 'button';

    button.addEventListener('click', action);

    bar.appendChild(button);

    return button;
}

function clickButton(id) {
    document.getElementById(id)?.click();
}

function openExpansion() {
    const panel = document.getElementById('build-panel');

    if (!panel) return;

    if (panel.classList.contains('hidden')) {
        clickButton('build-button');
    }

    clickButton('cb-build-tab');

    panel.querySelector(
        '[data-build-category="expand"]'
    )?.click();
}

function refreshIcons() {
    const bar = document.getElementById('bottom-bar');

    if (!bar) return;

    createButton(
        'rn-expand-button',
        openExpansion
    );

    createButton(
        'rn-warehouse-button',
        () => clickButton('products-button')
    );

    createButton(
        'rn-discount-button',
        () => {} // Promotions is separate from advertising.
    );

    createButton(
        'rn-money-button',
        () => clickButton('classic-cash-add')
    );

    setIcon(
        'build-button',
        'build',
        0,
        'İnşa Et',
        'menu-icons'
    );

    setIcon(
        'rn-expand-button',
        'expand',
        1,
        'Marketi Genişlet'
    );

    setIcon(
        'products-button',
        'delivery',
        2,
        'Siparişler'
    );

    setIcon(
        'shop-button',
        'shop',
        3,
        'Koleksiyon',
        'menu-icons'
    );

    setIcon(
        'quests-button',
        'quests',
        4,
        'Başarıların'
    );

    setIcon(
        'rn-warehouse-button',
        'warehouse',
        5,
        'Depo'
    );

    setIcon(
        'rn-discount-button',
        'discount',
        6,
        'Kampanyalar'
    );

    setIcon(
        'rn-money-button',
        'money',
        7,
        'Banknot'
    );

    setIcon(
        'attractions-button',
        'attractions',
        8,
        'Eğlence',
        'menu-icons'
    );

    document.querySelectorAll(
        '.rn-invite-avatar span'
    ).forEach(element => element.remove());

    const status =
        document.getElementById('market-status-button');

    const topBar =
        document.getElementById('top-bar');

    if (status && topBar) {
        if (status.parentElement !== topBar) {
            topBar.appendChild(status);
        }

        status.classList.add(
            'rn-status-button',
            'classic-hud-action'
        );

        const closed =
            status.classList.contains('market-closed');

        status.title = closed
            ? 'Marketi aç'
            : 'Marketi kapat';

        status.setAttribute(
            'aria-label',
            status.title
        );
    }
}

function initialize() {
    refreshIcons();
    setInterval(refreshIcons, 500);
}

if (document.readyState === 'loading') {
    document.addEventListener(
        'DOMContentLoaded',
        initialize,
        { once: true }
    );
} else {
    initialize();
}
