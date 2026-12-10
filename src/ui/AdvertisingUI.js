import { showCampaignCompleted } from './CampaignCompleted.js';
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

        this.button.type = 'button';
        this.button.innerHTML = `<svg viewBox="0 0 60 60" aria-hidden="true"><circle class="ad-ring-track" cx="30" cy="30" r="26"/><circle class="ad-ring-value" cx="30" cy="30" r="26" pathLength="100" transform="rotate(-90 30 30)"/></svg><img class="ad-toolbar-art" alt="">`;
        this.ring = this.button.querySelector('.ad-ring-value');
        this.toolbarArt = this.button.querySelector('img');
        (document.querySelector('#card-toolbar') || document.body).appendChild(this.button);
        this.scene.events.once('shutdown', () => { this.button.remove(); this.panel.remove(); });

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

    showCampaignCompleted(campaign) {
        this.close();
        showCampaignCompleted(this.scene, campaign);
    }

    formatTime(seconds) {
        return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(n => String(n).padStart(2, '0')).join(':');
    }

    refresh() {
        const toolbar = document.querySelector('#card-toolbar');
        if (toolbar && this.button.parentElement !== toolbar) toolbar.appendChild(this.button);
        const campaign = this.system.activeCampaign;
        const seconds = this.system.getRemainingTime();
        const fraction = campaign && campaign.duration > 0 ? Math.max(0, Math.min(1, seconds / campaign.duration)) : 0;
        const toolbarArtName = campaign?.art || 'brochure';
        const url = `${import.meta.env.BASE_URL}assets/classic-panels/advertising/${toolbarArtName}.png`;
        if (this.toolbarArt.getAttribute('src') !== url) this.toolbarArt.src = url;
        this.ring.setAttribute('stroke-dasharray', `${fraction * 100} 100`);
        this.button.classList.toggle('ad-running', fraction > 0);
        this.button.title = campaign ? `${campaign.name} · ${this.formatTime(seconds)} remaining` : 'Start Campaign';
        this.button.setAttribute('aria-label', this.button.title);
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
