import './ReferenceNormalMenu.css';

const BASE = import.meta.env.BASE_URL;
const ASSETS = `${BASE}assets/normal-menu/`;
function createFriendPanel(bar) {
    if (document.getElementById('rn-friends')) return;
    const panel=document.createElement('div');
    panel.id='rn-friends';
    panel.className='rn-static996';
    panel.setAttribute('aria-hidden','true');
    panel.setAttribute('inert','');
    panel.style.backgroundImage='url("'+ASSETS+'friends996.png")';
    bar.appendChild(panel);
}

function refreshNormalMenu() {
    const bar = document.getElementById('bottom-bar');
    const hud = document.getElementById('top-bar');

    if (!bar || !hud) return;

    bar.classList.add('reference-normal-menu');

    createFriendPanel(bar);

    const marketButton =
        document.getElementById('market-status-button');

    if (marketButton) {
        if (marketButton.parentElement !== hud) {
            hud.appendChild(marketButton);
        }

        const closed =
            marketButton.classList.contains('market-closed');

        marketButton.title = closed
            ? 'Marketi aç'
            : 'Marketi kapat';

        marketButton.setAttribute(
            'aria-label',
            marketButton.title
        );
    }

    const menuOrder = [
        'build-button',
        'decorate-button',
        'products-button',
        'shop-button',
        'quests-button',
    ];

    menuOrder.forEach((id, index) => {
        const button = document.getElementById(id);

        if (!button) return;

        if (!button.classList.contains('rn-custom-icon')) button.style.order = index;

        if (!button.title) {
            button.title = button.textContent.trim();
        }
    });
}

function initialize() {
    refreshNormalMenu();

    setInterval(refreshNormalMenu, 500);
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
