const BASE = import.meta.env.BASE_URL;

const MENU_ICONS = {
    'shop-button': 'basket.png',
    'build-button': 'build.png',
    'inventory-button': 'inventory-category.png'
};

const CATEGORY_ICONS = {
    checkout: 'checkout.png',
    wallpapers: 'wallpapers.png',
    inventory: 'inventory-category.png',
    'expand-market': 'expand-market.png'
};

function applyIcon(button, filename) {
    if (!button) return;

    const existing = button.querySelector(
        '.marketland-menu-icon'
    );

    if (existing?.dataset.asset === filename) {
        return;
    }

    const oldIcon = button.querySelector(
        'svg, img, .menu-icon, .button-icon, .icon'
    );

    const image = document.createElement('img');

    image.src = `${BASE}assets/build-ui/${filename}`;
    image.className = 'marketland-menu-icon';
    image.dataset.asset = filename;
    image.alt = '';
    image.draggable = false;

    if (oldIcon) {
        oldIcon.replaceWith(image);
    } else {
        button.prepend(image);
    }
}

export function refreshBuildAssets() {
    for (const [id, filename] of Object.entries(MENU_ICONS)) {
        applyIcon(
            document.getElementById(id),
            filename
        );
    }

    for (const [category, filename] of Object.entries(CATEGORY_ICONS)) {
        document.querySelectorAll(
            `button[data-category="${category}"]`
        ).forEach(button => {
            applyIcon(button, filename);
        });
    }
}

function startBuildAssets() {
    refreshBuildAssets();

    let scheduled = false;

    const observer = new MutationObserver(() => {
        if (scheduled) return;

        scheduled = true;

        requestAnimationFrame(() => {
            scheduled = false;
            refreshBuildAssets();
        });
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
}

if (document.readyState === 'loading') {
    document.addEventListener(
        'DOMContentLoaded',
        startBuildAssets,
        { once: true }
    );
} else {
    startBuildAssets();
}
