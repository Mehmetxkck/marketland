import './outfits.css';

// Keep the market status control; cashier selection lives in ClassicCheckout.
export default class OutfitUI {
    constructor(system) {
        this.system = system;
        this.marketButton = document.createElement('button');
        this.marketButton.id = 'market-status-button';
        document.querySelector('#bottom-bar').appendChild(this.marketButton);
        this.marketButton.addEventListener('click', () => system.toggleMarket());
        this.refresh();
    }
    toggle() {}
    close() {}
    refresh() {
        this.marketButton.textContent = this.system.marketOpen ? '🟢 Open' : '🔴 Closed';
        this.marketButton.classList.toggle('market-closed', !this.system.marketOpen);
    }
}
