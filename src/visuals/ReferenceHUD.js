const BASE = import.meta.env.BASE_URL;
const NAME_KEY = 'marketland-store-name-v1';

function initializeReferenceHUD() {
    const bar = document.getElementById('top-bar');

    if (!bar) return false;
    if (bar.dataset.referenceReady) return true;

    bar.dataset.referenceReady = 'true';

    const logo = bar.querySelector('.game-logo');

    function renameStore() {
        const current =
            localStorage.getItem(NAME_KEY)
            || "Mehmet's Store";

        const value = prompt(
            'Enter your store name:',
            current
        );

        if (!value?.trim()) return;

        localStorage.setItem(
            NAME_KEY,
            value.trim().slice(0, 28)
        );

        refreshStoreName();
    }

    function refreshStoreName() {
        const name = bar.querySelector(
            '[data-store-name]'
        );

        if (name) {
            name.textContent =
                localStorage.getItem(NAME_KEY)
                || "Mehmet's Store";
        }
    }

    if (logo) {
        logo.innerHTML = `
            <img
                class="classic-store-profile"
                src="${BASE}assets/classic-hud/profile.png"
                alt=""
            >
            <span data-store-name></span>
        `;

        logo.onclick = renameStore;
        logo.title = 'Change store name';
        refreshStoreName();
    }

    function addButton(id, file, title, action) {
        document.getElementById(id)?.remove();

        const button = document.createElement('button');

        button.id = id;
        button.className = 'classic-hud-action';
        button.title = title;
        button.setAttribute('aria-label', title);

        button.innerHTML = `
            <img
                src="${BASE}assets/classic-hud/${file}"
                alt=""
            >
        `;

        button.onclick = action;

        bar.appendChild(button);
    }

    addButton(
        'classic-cash-add',
        'cash-add.png',
        'Cash',
        () => alert(
            'Cash purchases are disabled.'
        )
    );

    addButton(
        'classic-fullscreen',
        'fullscreen.png',
        'Fullscreen',
        async () => {
            try {
                if (document.fullscreenElement) {
                    await document.exitFullscreen();
                } else {
                    await document.documentElement
                        .requestFullscreen();
                }
            } catch (error) {
                console.warn(error);
            }
        }
    );

    addButton(
        'classic-settings',
        'settings.png',
        'Settings',
        renameStore
    );

    function refresh() {
        const level = bar.querySelector('#level');

        if (level) {
            const number =
                level.textContent.match(/\d+/)?.[0];

            if (number &&
                level.textContent !== number) {
                level.textContent = number;
            }
        }

        const xp = bar.querySelector('.xp-label');

        if (xp) {
            const value = xp.textContent
                .replace(/XP/gi, '')
                .replace(/^\s+/, '')
                .trim();

            if (xp.textContent !== value) {
                xp.textContent = value;
            }
        }
    }

    refresh();

    setInterval(refresh, 250);

    return true;
}

const timer = setInterval(() => {
    if (initializeReferenceHUD()) {
        clearInterval(timer);
    }
}, 100);
