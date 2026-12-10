import './ReferenceNormalMenu.css';

const BASE = import.meta.env.BASE_URL;
const ASSETS = `${BASE}assets/normal-menu/`;

function image(name, className = '') {
    return `
        <img
            src="${ASSETS}${name}.png"
            class="${className}"
            alt=""
            draggable="false"
        >
    `;
}

function createInviteCard() {
    return `
        <div class="rn-invite-card">
            <div class="rn-invite-avatar">
                ${image('profile')}
                
            </div>
            <div class="rn-invite-label">
                Invite
            </div>
        </div>
    `;
}

function createFriendPanel(bar) {
    if (document.getElementById('rn-friends')) return;

    const panel = document.createElement('div');

    panel.id = 'rn-friends';

    panel.innerHTML = `
        <div class="rn-lisa">
            ${image('lisa')}
        </div>

        <div class="rn-arrows">
            ${image('arrow-left')}
            ${image('arrow-first')}
        </div>

        <div class="rn-cards">
            <div class="rn-player-card">
                ${image('profile', 'rn-player-avatar')}

                <div class="rn-player-level">
                    <span id="rn-level">1</span>
                </div>

                <div class="rn-player-name">
                    me
                </div>
            </div>

            ${Array.from(
                { length: 4 },
                createInviteCard
            ).join('')}
        </div>

        <div class="rn-arrows">
            ${image('arrow-right')}
            ${image('arrow-last')}
        </div>
    `;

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
            ? 'Open market'
            : 'Close market';

        marketButton.setAttribute(
            'aria-label',
            marketButton.title
        );
    }

    const level = document.getElementById('level');
    const playerLevel = document.getElementById('rn-level');

    if (level && playerLevel) {
        const value = level.textContent.match(/\d+/);

        if (value) {
            playerLevel.textContent = value[0];
        }
    }

    const menuOrder = [
        'build-button',
        'decorate-button',
        'products-button',
        'shop-button',
        'quests-button',
        'attractions-button'
    ];

    menuOrder.forEach((id, index) => {
        const button = document.getElementById(id);

        if (!button) return;

        button.style.order = index;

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
