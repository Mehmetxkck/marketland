const BASE = import.meta.env.BASE_URL;

function initialize() {
    const bar = document.getElementById('top-bar');

    if (!bar) return false;

    const cash = document.getElementById('classic-cash-add');
    const fullscreen = document.getElementById('classic-fullscreen');
    const settings = document.getElementById('classic-settings');

    if (!cash || !fullscreen || !settings) return false;

    const assets = {
        'classic-cash-add': 'cash-add.png',
        'classic-fullscreen': 'fullscreen.png',
        'classic-settings': 'settings.png'
    };

    for (const [id, file] of Object.entries(assets)) {
        const image = document.querySelector(`#${id} img`);

        if (image) {
            image.src = `${BASE}assets/hud-reference/${file}`;
        }
    }

    const profile = bar.querySelector('.classic-store-profile');

    if (profile) {
        profile.src = `${BASE}assets/hud-reference/profile.png`;
    }

    if (!document.getElementById('classic-coin-add')) {
        const button = document.createElement('button');

        button.id = 'classic-coin-add';
        button.className = 'classic-hud-action';
        button.title = 'Coins';
        button.setAttribute('aria-label', 'Coins');

        button.innerHTML = `
            <img src="${BASE}assets/hud-reference/coin-add.png" alt="">
        `;

        button.onclick = () => {
            alert('Coin purchases are disabled.');
        };

        bar.appendChild(button);
    }

    return true;
}

const timer = setInterval(() => {
    if (initialize()) clearInterval(timer);
}, 100);
