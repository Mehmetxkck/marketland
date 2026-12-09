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
                <h2>📢 Advertising</h2>

                <button id="close-advertising">
                    ✕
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
        const minutes = Math.floor(seconds / 60);
        const remaining = seconds % 60;

        return `${minutes}:${String(remaining)
            .padStart(2, '0')}`;
    }

    renderActiveCampaign() {
        const campaign = this.system.activeCampaign;

        if (!campaign) {
            return `
                <div class="advertising-inactive">
                    <span>📢</span>

                    <h3>No Active Campaign</h3>

                    <p>
                        Advertise your market
                        to attract more customers.
                    </p>
                </div>
            `;
        }

        return `
            <div class="active-campaign">

                <div class="active-campaign-heading">
                    <span>
                        ${campaign.icon}
                        ${campaign.name}
                    </span>

                    <strong>ACTIVE</strong>
                </div>

                <div class="campaign-multiplier">
                    ×${campaign.multiplier}
                </div>

                <p>Customer arrival rate</p>

                <div class="campaign-timer">
                    ⏱ ${this.formatTime(
            this.system.getRemainingTime()
        )}
                </div>

                <div class="campaign-progress">
                    <div style="width: ${this.system.getProgress()
            }%"></div>
                </div>

                <button id="cancel-campaign">
                    Cancel Campaign
                </button>

            </div>
        `;
    }

    renderCampaigns() {
        return Object.entries(
            this.system.getCampaigns()
        ).map(([type, campaign]) => {
            const locked =
                this.scene.economy.level <
                campaign.requiredLevel;

            const available =
                this.system.canStartCampaign(type);

            return `
                <div class="advertising-card">

                    <div class="advertising-icon">
                        ${campaign.icon}
                    </div>

                    <h3>${campaign.name}</h3>

                    <p>${campaign.description}</p>

                    <div class="advertising-details">

                        <div>
                            <span>Duration</span>

                            <strong>
                                ${campaign.duration / 60} min
                            </strong>
                        </div>

                        <div>
                            <span>Customer rate</span>

                            <strong>
                                ×${campaign.multiplier}
                            </strong>
                        </div>

                        <div>
                            <span>Required level</span>

                            <strong>
                                ⭐ ${campaign.requiredLevel}
                            </strong>
                        </div>

                    </div>

                    <button
                        data-campaign="${type}"
                        ${available ? '' : 'disabled'}
                    >
                        ${locked
                    ? `🔒 Level ${campaign.requiredLevel}`
                    : `🪙 ${campaign.price.toLocaleString()}`
                }
                    </button>

                </div>
            `;
        }).join('');
    }

    renderStatistics() {
        const stats = this.system.getStatistics();

        return `
            <div class="advertising-statistics">

                <div>
                    <span>Campaigns started</span>

                    <strong>
                        ${stats.campaignsStarted}
                    </strong>
                </div>

                <div>
                    <span>Campaigns completed</span>

                    <strong>
                        ${stats.campaignsCompleted}
                    </strong>
                </div>

                <div>
                    <span>Campaigns cancelled</span>

                    <strong>
                        ${stats.campaignsCancelled}
                    </strong>
                </div>

                <div>
                    <span>Additional customers</span>

                    <strong>
                        ${stats.additionalCustomers}
                    </strong>
                </div>

                <div>
                    <span>Total advertising cost</span>

                    <strong>
                        🪙 ${stats.totalSpent.toLocaleString()}
                    </strong>
                </div>

            </div>
        `;
    }

    refresh() {
        const campaign = this.system.activeCampaign;

        // Keep the icon unchanged.
        // Update only the campaign label.

        const label = campaign
            ? `×${campaign.multiplier}`
            : 'Advertising';

        if (this.labelElement.textContent !== label) {
            this.labelElement.textContent = label;
        }

        this.button.classList.toggle(
            'advertising-active-button',
            Boolean(campaign)
        );

        if (this.panel.classList.contains('hidden')) {
            return;
        }

        const html = `
            ${this.renderActiveCampaign()}

            <h3 class="advertising-section-title">
                Available Campaigns
            </h3>

            <div class="advertising-grid">
                ${this.renderCampaigns()}
            </div>

            <h3 class="advertising-section-title">
                Advertising Statistics
            </h3>

            ${this.renderStatistics()}
        `;

        if (html === this.lastHTML) return;

        if (this.panel.matches(':active')) return;

        this.panel.querySelector(
            '#advertising-content'
        ).innerHTML = html;

        this.lastHTML = html;
    }
}