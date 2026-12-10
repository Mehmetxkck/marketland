const STORE_NAME_KEY = 'marketland-store-name-v1';
const DEFAULT_NAME = "Mehmet's Store";

export function getStoreName() {
    return localStorage.getItem(STORE_NAME_KEY)
        || DEFAULT_NAME;
}

export function setStoreName(value) {
    const name = String(value ?? '')
        .trim()
        .slice(0, 28);

    if (!name) return false;

    localStorage.setItem(STORE_NAME_KEY, name);

    document.querySelectorAll('[data-store-name]')
        .forEach(element => {
            element.textContent = name;
            element.title = name;
        });

    return true;
}

export function installStoreIdentity() {
    const logo = document.querySelector(
        '#top-bar .game-logo'
    );

    if (!logo) return;

    logo.innerHTML = `
        <img
            class="classic-store-profile"
            src="${import.meta.env.BASE_URL}assets/classic-hud/profile.png"
            alt=""
        >
        <span data-store-name></span>
    `;

    logo.setAttribute('role', 'button');
    logo.tabIndex = 0;

    const rename = () => {
        const value = window.prompt(
            'Enter your store name:',
            getStoreName()
        );

        if (value !== null) {
            setStoreName(value);
        }
    };

    logo.addEventListener('click', rename);

    logo.addEventListener('keydown', event => {
        if (event.key === 'Enter' ||
            event.key === ' ') {
            event.preventDefault();
            rename();
        }
    });

    setStoreName(getStoreName());
}

if (document.readyState === 'loading') {
    document.addEventListener(
        'DOMContentLoaded',
        installStoreIdentity,
        { once: true }
    );
} else {
    installStoreIdentity();
}
