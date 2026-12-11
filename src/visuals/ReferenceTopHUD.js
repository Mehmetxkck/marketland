const BASE = import.meta.env.BASE_URL;
const ASSETS = `${BASE}assets/hud-reference/`;

function initialize() {
    const bar = document.getElementById('top-bar');

    if (!bar || !bar.dataset.referenceReady) return;

    if (bar.dataset.newReferenceHUD) return;

    const ids = [
        'money',
        'cash',
        'customer-count',
        'luxury-points',
        'level',
        'classic-cash-add',
        'classic-fullscreen',
        'classic-settings'
    ];

    if (!ids.every(id => bar.querySelector(`#${id}`))) {
        return;
    }

    const logo = bar.querySelector('.game-logo');
    const xp = bar.querySelector('.xp-container');

    if (!logo || !xp) return;

    const get = id => bar.querySelector(`#${id}`);

    const money = get('money');
    const cash = get('cash');
    const customers = get('customer-count');
    const luxury = get('luxury-points');
    const level = get('level');

    const cashAdd = get('classic-cash-add');
    const fullscreen = get('classic-fullscreen');
    const settings = get('classic-settings');

    function setIcon(button, file) {
        button.innerHTML =
            `<img src="${ASSETS}${file}" alt="">`;
    }

    const profile = logo.querySelector('img');

    if (profile) {
        profile.src = `${ASSETS}profile.png`;
    }

    setIcon(cashAdd, 'cash-add.png');
    setIcon(fullscreen, 'fullscreen.png');
    setIcon(settings, 'settings.png');

    const coinAdd = document.createElement('button');

    coinAdd.id = 'classic-coin-add';
    coinAdd.className = 'classic-hud-action';
    coinAdd.title = 'Coins';
    coinAdd.setAttribute('aria-label', 'Coins');

    setIcon(coinAdd, 'coin-add.png');

    coinAdd.onclick = () => {
        alert('Coin purchases are disabled.');
    };

    function group(name, ...elements) {
        const wrapper = document.createElement('div');

        wrapper.className =
            `reference-hud-group hud-${name}`;

        wrapper.append(...elements);

        return wrapper;
    }

    bar.append(
        logo,
        group('money', money, coinAdd),
        group('cash', cash, cashAdd),
        group('customers', customers),
        group('luxury', luxury),
        group('experience', level, xp),
        fullscreen,
        settings
    );

    bar.dataset.newReferenceHUD = 'true';
}

setInterval(initialize, 200);
