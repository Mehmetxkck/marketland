// ML10.7

// ML10.5
import {profile105,refresh105} from '../visuals/Panels105.js';
import './shopper-cards.css';

export default class ShopperCardUI {
    constructor(system) {
        this.system = system;
        this.customer = null;

        this.createToolbar();
        this.createCustomerPanel();

        this.refresh();
    }

    createToolbar() {
        this.toolbar =
            document.createElement('div');

        this.toolbar.id = 'card-toolbar';

        this.toolbar.innerHTML = `
            <button id="shopper-card-button">
                <span class="shopper-card-icon">
                    🎫
                </span>

                <span id="shopper-card-count">
                    0
                </span>

                <small>Shopper</small>
            </button>

            <div id="card-selection-message"
                 class="hidden">
                Select a customer
            </div>
        `;

        document.body.appendChild(this.toolbar);

        this.toolbar.querySelector(
            '#shopper-card-button'
        ).addEventListener('click', () => {
            this.system.toggleSelection();
        });
    }

    createCustomerPanel() {
        this.panel =
            document.createElement('div');

        this.panel.id = 'customer-info-panel';
        this.panel.className = 'hidden';

        this.panel.innerHTML=profile105();
        document.body.appendChild(this.panel);

        this.panel.querySelector(
            '#close-customer-info'
        ).addEventListener('click', () => {
            this.closeCustomer();
        });

        this.panel.querySelector(
            '#use-shopper-card'
        ).addEventListener('click', () => {
            if (this.customer) {
                this.system.useCard(this.customer);
            }
        });
    }

    openCustomer(customer) {
        const sys=this.system.scene?.questSystem;
        if(sys&&customer?.active&&!customer.heard107){
          customer.heard107=true;
          const stats=sys.stats107??={};
          stats.feedback=(stats.feedback||0)+1;
          this.system.scene.saveSystem?.save(false);
        }
        this.profileKey=null;this.customer = customer;

        this.system.selectedCustomer = customer;

        this.panel.classList.remove('hidden');

        this.refreshCustomer();
    }

    closeCustomer() {
        this.customer = null;

        this.system.selectedCustomer = null;

        this.panel.classList.add('hidden');
    }

    getCustomerComment(customer) {
        if (customer.state === 'unhappy') {
            return 'I could not find what I wanted.';
        }

        if (customer.state === 'waiting') {
            return 'I am waiting for a checkout.';
        }

        if (customer.state === 'paying') {
            return 'I am paying for my products.';
        }

        if (customer.state === 'leaving') {
            return customer.happiness >= 70
                ? 'Thank you for shopping!'
                : 'I hope my next visit is better.';
        }

        if (customer.shopperCardUsed) {
            return 'I can spend more now!';
        }

        if (customer.basket.length > 0) {
            return 'I found some nice products!';
        }

        return 'I am looking for products.';
    }

    refreshCustomer() {refresh105(this);}

    refresh() {
        this.toolbar.querySelector(
            '#shopper-card-count'
        ).textContent =
            this.system.getAmount();

        this.toolbar.querySelector(
            '#shopper-card-button'
        ).classList.toggle(
            'card-selected',
            this.system.active
        );

        this.toolbar.querySelector(
            '#card-selection-message'
        ).classList.toggle(
            'hidden',
            !this.system.active
        );

        this.refreshCustomer();
    }
}
