import './advertising.css';

export default class AdvertisingUI {
    constructor(system) {
        this.system = system;
        this.scene = system.scene;
        this.lastHTML = '';

        this.createButton();
        this.createPanel();
        this.refresh();
    }

    createButton() {
        this.button = document.createElement('button');
        this.button.id = 'advertising-button';

        this.iconElement = document.createElement('span');
        this.iconElement.className = 'market-menu-icon';
        this.iconElement.textContent = '📢';

        this.labelElement = document.createElement('span');
        this.labelElement.className = 'market-menu-label';
        this.labelElement.textContent = 'Advertising';

        this.button.append(
            this.iconElement,
            this.labelElement
        );

        document.querySelector('#bottom-bar')
            .appendChild(this.button);

        this.button.addEventListener(
            'click',
            () => this.toggle()
        );

        document.querySelector('#bottom-bar')
            .addEventListener('click', event => {
                const button = event.target.closest('button');

                if (button && button !== this.button) {
                    this.close();
                }
            });
    }

    createPanel() {
        this.panel = document.createElement('section');
        this.panel.id = 'advertising-panel';
        this.panel.className = 'hidden';

        this.panel.innerHTML = `
            <div class="advertising-header">
                <h2>Start Campaign!</h2>

                <button id="close-advertising">
                    <img alt="Close" src="${import.meta.env.BASE_URL}assets/classic-panels/common/close.png">
                </button>
            </div>

            <div id="advertising-content"></div>
        `;

        document.body.appendChild(this.panel);

        this.panel.querySelector('#close-advertising')
            .addEventListener(
                'click',
                () => this.close()
            );

        this.panel.addEventListener(
            'click',
            event => this.handleClick(event)
        );

        this.scene.input.keyboard.on(
            'keydown-ESC',
            () => this.close()
        );
    }

    handleClick(event) {
        const button = event.target.closest('button');

        if (!button) return;

        if (button.dataset.campaign) {
            this.system.startCampaign(
                button.dataset.campaign
            );

            return;
        }

        if (button.id === 'cancel-campaign') {
            this.system.cancelCampaign();
        }
    }

    closeOtherPanels() {
        this.scene.placement.cancel();

        this.scene.productUI?.close?.();
        this.scene.decorationUI?.close?.();
        this.scene.checkoutSystem?.ui?.close?.();
        this.scene.attractionSystem?.ui?.close?.();
        this.scene.satisfactionSystem?.close?.();
        this.scene.securitySystem?.close?.();
        this.scene.cleaningSystem?.close?.();
        this.scene.deliveryCardSystem?.close?.();
        this.scene.ecommerceSystem?.ui?.close?.();

        this.scene.shopperCardSystem
            ?.cancelSelection?.();

        this.scene.shopperCardSystem
            ?.ui?.closeCustomer?.();

        this.scene.customerSystem
            ?.customerUI?.close?.();

        document.querySelector('#shop-panel')
            ?.classList.add('hidden');

        document.querySelector('#build-panel')
            ?.classList.add('hidden');
    }

    toggle() {
        if (!this.panel.classList.contains('hidden')) {
            this.close();
            return;
        }

        this.closeOtherPanels();
        this.panel.classList.remove('hidden');
        this.refresh();
    }

    close() {
        this.panel.classList.add('hidden');
    }

    formatTime(seconds) {
        return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(n => String(n).padStart(2, '0')).join(':');
    }

    refresh() {
        if (this.panel.classList.contains('hidden')) return;
        const base = `${import.meta.env.BASE_URL}assets/`;
        const art = base + 'classic-panels/advertising/';
        const active = this.system.activeCampaign;
        const html = `
            ${active ? `<div class="ad-active">${active.name} · ${this.formatTime(this.system.getRemainingTime())} <button id="cancel-campaign">Cancel</button></div>` : ''}
            <div class="ad-grid">${Object.entries(this.system.getCampaigns()).map(([type,c]) => `
                <article class="ad-card ${active?.type === type ? 'ad-selected' : ''}">
                    <h3>${c.name}</h3><div class="ad-time">◷ ${c.duration / 3600} hour${c.duration === 3600 ? '' : 's'}</div>
                    <img class="ad-art" src="${art}${c.art}.png" alt="">
                    <div class="ad-badge" style="background-image:url('${art}customer-badge.png')"><b>${c.customersPerHour}</b><span>Customers/Hour</span></div>
                    <button class="ad-start" data-campaign="${type}" ${this.system.canStartCampaign(type) ? '' : 'disabled'}><img src="${base}icons/shopper-card.png" alt="Shopper Cards"> ${c.price} &nbsp; Start</button>
                </article>`).join('')}</div>
            <footer class="ad-page">Page <b>1 / 1</b></footer>`;
        if (html !== this.lastHTML && !this.panel.matches(':active')) {
            this.panel.querySelector('#advertising-content').innerHTML = html;
            this.lastHTML = html;
        }
    }
}
