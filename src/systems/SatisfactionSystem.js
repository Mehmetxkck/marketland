import { ProductData } from '../data/ProductData.js';
import './satisfaction.css';

export const complaints = {
    empty: ['Empty shelves', 15],
    variety: ['Limited product variety', 10],
    shelfPath: ['Cannot reach shelf', 20],
    checkoutPath: ['Cannot reach checkout', 25],
    queue: ['Long checkout wait', 15],
    crowd: ['Crowded market', 10],
    charge: ['Attraction needs charging', 10],
    reload: ['Coin-op machine empty', 10]
};

export default class SatisfactionSystem {
    constructor(scene) {
        this.scene = scene;
        this.history = [];
        this.createUI();
        scene.time.addEvent({ delay: 500, loop: true, callback: () => this.refresh() });
    }

    complain(customer, reason) {
        if (!customer.active || !complaints[reason]) return;
        customer.complaints ??= new Set();
        if (customer.complaints.has(reason)) return;
        customer.complaints.add(reason);
        const [message, penalty] = complaints[reason];
        customer.happiness = Math.max(0, customer.happiness - penalty);
        this.scene.customerSystem.showFloatingText(customer.position.x, customer.position.y - 95, message, '#ff7777');
    }

    assessMarket(customer) {
        const shelves = this.scene.placement.items.filter(item => ProductData[item.type]);
        if (!shelves.length || shelves.some(item => item.stock === 0)) this.complain(customer, 'empty');
        if (new Set(shelves.filter(item => item.stock > 0).map(item => item.type)).size < 2) this.complain(customer, 'variety');
        const system = this.scene.customerSystem;
        if (system.customers.length >= system.maxCustomers) this.complain(customer, 'crowd');
    }

    record(customer) {
        if (customer.satisfactionRecorded) return;
        customer.satisfactionRecorded = true;
        this.history.push({ happiness: customer.happiness, reasons: [...(customer.complaints ?? [])] });
        if (this.history.length > 50) this.history.shift();
        this.refresh();
    }

    createUI() {
        this.button = document.createElement('button');
        this.button.id = 'satisfaction-button';
        this.button.className = 'stat';
        document.querySelector('#top-bar').appendChild(this.button);
        this.panel = document.createElement('section');
        this.panel.id = 'satisfaction-panel';
        this.panel.className = 'hidden';
        this.panel.innerHTML = '<header><h2>Customer Happiness</h2><button id="close-satisfaction">✕</button></header><p id="satisfaction-summary"></p><div id="satisfaction-reasons"></div>';
        document.body.appendChild(this.panel);
        this.button.addEventListener('click', () => { this.panel.classList.toggle('hidden'); this.refresh(); });
        this.panel.querySelector('#close-satisfaction').addEventListener('click', () => this.panel.classList.add('hidden'));
        document.querySelector('#bottom-bar').addEventListener('click', () => this.panel.classList.add('hidden'));
        this.refresh();
    }

    refresh() {
        const active = this.scene.customerSystem.customers;
        const samples = this.history.length ? this.history : active;
        const average = samples.length ? Math.round(samples.reduce((sum, c) => sum + c.happiness, 0) / samples.length) : null;
        this.button.textContent = `😊 ${average === null ? '—' : average + '%'}`;
        if (this.panel.classList.contains('hidden')) return;
        this.panel.querySelector('#satisfaction-summary').textContent = `Average: ${average === null ? '—' : average + '%'} | Completed visits: ${this.history.length} (last 50)`;
        this.panel.querySelector('#satisfaction-reasons').innerHTML = Object.entries(complaints).map(([key, [name]]) => `<p>${name}: <strong>${this.history.filter(c => c.reasons.includes(key)).length}</strong></p>`).join('');
    }
}
