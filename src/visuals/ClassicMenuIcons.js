import './ClassicMenuIcons.css';

const MENU_ICONS = {
    shop: 'shop.png',
    products: 'products.png',
    decorate: 'decorate.png',
    build: 'build.png',
    quests: 'quests.png',
    friends: 'friends.png',
    outfits: 'outfits.png',
    open: 'open.png',
    closed: 'closed.png',
    attractions: 'attractions.png',
    ecommerce: 'ecommerce.png',
    advertising: 'advertising.png',
    save: 'save.png'
};

const availableIcons = new Set();

function getMenuKey(button) {
    const label = (
        button.querySelector('.market-menu-label')
            ?.textContent ??
        button.textContent ??
        ''
    ).toLowerCase().trim();

    if (label.includes('closed')) return 'closed';
    if (label.includes('open')) return 'open';

    if (label.includes('e-commerce') ||
        label.includes('ecommerce')) {
        return 'ecommerce';
    }

    return Object.keys(MENU_ICONS).find(
        key => label.includes(key)
    );
}

export function refreshClassicMenuIcons() {
    const bar = document.getElementById('bottom-bar');

    if (!bar) return;

    for (const button of bar.querySelectorAll('button')) {
        const key = getMenuKey(button);

        const icon = button.querySelector(
            '.market-menu-icon, .marketland-menu-icon'
        );

        if (!icon) continue;

        if (!key || !availableIcons.has(key)) {
            icon.classList.remove('classic-png-icon');
            icon.style.removeProperty('--classic-icon');
            continue;
        }

        const url =
            `${import.meta.env.BASE_URL}assets/menu-icons/${MENU_ICONS[key]}`;

        icon.style.setProperty(
            '--classic-icon',
            `url("${url}")`
        );

        icon.classList.add('classic-png-icon');
    }
}

async function initializeClassicMenuIcons() {
    await Promise.all(
        Object.entries(MENU_ICONS).map(
            ([key, filename]) => new Promise(resolve => {
                const image = new Image();

                image.onload = () => {
                    availableIcons.add(key);
                    resolve();
                };

                image.onerror = resolve;

                image.src =
                    `${import.meta.env.BASE_URL}assets/menu-icons/${filename}`;
            })
        )
    );

    refreshClassicMenuIcons();

    const bar = document.getElementById('bottom-bar');

    if (bar) {
        const observer = new MutationObserver(
            refreshClassicMenuIcons
        );

        observer.observe(bar, {
            childList: true,
            subtree: true,
            characterData: true
        });
    }
}

if (document.readyState === 'loading') {
    document.addEventListener(
        'DOMContentLoaded',
        initializeClassicMenuIcons,
        { once: true }
    );
} else {
    initializeClassicMenuIcons();
}
