// ML10.5

import { ProductData } from '../data/ProductData.js';

import './satisfaction.css';

export const ComplaintData = {
    budget:{name:'Bütçem yetmedi',icon:'☹',penalty:20},
    empty: {
        name: 'Empty shelves',
        icon: '📦',
        penalty: 15
    },

    variety: {
        name: 'Limited product variety',
        icon: '🛒',
        penalty: 10
    },

    shelfPath: {
        name: 'Cannot reach shelf',
        icon: '🚧',
        penalty: 20
    },

    checkoutPath: {
        name: 'Cannot reach checkout',
        icon: '💳',
        penalty: 25
    },

    queue: {
        name: 'Long checkout wait',
        icon: '⏳',
        penalty: 15
    },

    crowd: {
        name: 'Crowded market',
        icon: '👥',
        penalty: 10
    },

    charge: {
        name: 'Attraction needs charging',
        icon: '⚡',
        penalty: 10
    },

    reload: {
        name: 'Coin-op machine empty',
        icon: '🥤',
        penalty: 10
    }
};

export default class SatisfactionSystem {
    constructor(scene) {
        this.scene = scene;

        this.customers = scene.customerSystem;

        this.history = [];
        this.historyLimit = 50;

        this.totalVisits = 0;
        this.happyVisits = 0;
        this.unhappyVisits = 0;

        this.queueThreshold = 8000;

        this.createUI();

        this.setupCustomerIntegration();
        this.setupCheckoutIntegration();
        this.setupAttractionIntegration();

        this.scene.time.addEvent({
            delay: 500,
            loop: true,
            callback: () => this.update()
        });
    }

    initializeCustomer(customer) {
        if (customer.satisfactionInitialized) {
            return;
        }

        customer.satisfactionInitialized = true;

        customer.complaints = new Set();

        customer.satisfactionRecorded = false;

        customer.happiness = Math.max(
            0,
            Math.min(100, customer.happiness ?? 100)
        );

        customer.getRemainingBudget = () => {
            const adjustedBudget = Math.floor(
                customer.budget *
                (0.5 + customer.happiness / 200)
            );

            return Math.max(
                0,
                adjustedBudget -
                customer.getBasketTotal()
            );
        };
    }

    complain(customer, reason) {
        if (!customer.active) return false;

        const complaint = ComplaintData[reason];

        if (!complaint) return false;

        this.initializeCustomer(customer);

        if (customer.complaints.has(reason)) {
            return false;
        }

        customer.complaints.add(reason);

        customer.happiness = Math.max(
            0,
            customer.happiness - complaint.penalty
        );

        customer.lastComplaint = complaint.name;
        const reasons={dirty:'Zemin çok kirli.',queue:'Kuyruk çok uzun.',checkoutPath:'Kasaya ulaşamıyorum.',empty:'Reyon boş.',budget:'Bütçem yetmedi.',shelfPath:'Reyona ulaşamıyorum.'};
        if(reasons[reason]){
            customer.reason105=reasons[reason];
            
        }

        this.customers.showFloatingText(
            customer.position.x,
            customer.position.y - 95,
            reasons[reason]?(customer.happiness<60?'😠 ':'☹ ')+reasons[reason]:`${complaint.icon} ${complaint.name}`,
            '#ff7777'
        );

        this.refresh();

        return true;
    }

    assessMarket(customer) {
        const shelves =
            this.scene.placement.items.filter(
                item => Boolean(ProductData[item.type])
            );

        if (
            shelves.length === 0 ||
            shelves.some(item => item.stock <= 0)
        ) {
            this.complain(customer, 'empty');
        }

        const availableTypes = new Set(
            shelves
                .filter(item => item.stock > 0)
                .map(item => item.type)
        );

        if (availableTypes.size < 2) {
            this.complain(customer, 'variety');
        }

        const capacity = Math.min(
            this.customers.maxCustomers,
            this.scene.checkoutSystem.getCapacity()
        );

        if (
            capacity > 0 &&
            this.customers.customers.length >= capacity
        ) {
            this.complain(customer, 'crowd');
        }
    }

    setupCustomerIntegration() {
        const system = this.customers;

        const originalRun =
            system.runCustomer.bind(system);

        system.runCustomer = async customer => {
            this.initializeCustomer(customer);

            this.assessMarket(customer);

            return originalRun(customer);
        };

        const originalFindShelf =
            system.findReachableShelf.bind(system);

        system.findReachableShelf = async customer => {
            const affordableShelves =
                system.getAffordableShelves(customer);

            const result =
                await originalFindShelf(customer);

            if (
                !result &&
                affordableShelves.length > 0
            ) {
                this.complain(customer, 'shelfPath');
            }

            return result;
        };

        const originalRemove =
            system.removeCustomer.bind(system);

        system.removeCustomer = customer => {
            this.recordCustomer(customer);

            originalRemove(customer);
        };
    }

    setupCheckoutIntegration() {
        const system = this.customers;

        const originalCheckout =
            system.goToCheckout.bind(system);

        system.goToCheckout = async customer => {
            customer.checkoutStartedAt =
                this.scene.time.now;

            try {
                const result =
                    await originalCheckout(customer);

                if (!result && customer.active) {
                    let reachable = false;

                    for (
                        const checkout
                        of system.getCheckouts()
                    ) {
                        const path =
                            await system.pathfinding
                                .findPathToItem(
                                    {
                                        x: customer.gridX,
                                        y: customer.gridY
                                    },
                                    checkout
                                );

                        if (path) {
                            reachable = true;
                            break;
                        }
                    }

                    if (reachable) {
                        this.complain(customer, 'queue');
                    } else {
                        this.complain(
                            customer,
                            'checkoutPath'
                        );
                    }
                }

                return result;

            } finally {
                customer.checkoutStartedAt = null;
            }
        };
    }

    setupAttractionIntegration() {
        const system = this.scene.attractionSystem;

        if (!system) return;

        const originalUseItem =
            system.useItem.bind(system);

        system.useItem = async (customer, category) => {
            const items = system.getItems().filter(
                item => item.data.category === category
            );

            if (items.length > 0) {
                const unavailable = items.every(item => {
                    if (category === 'attraction') {
                        return item.getRemainingCharge() <= 0;
                    }

                    return item.loads <= 0;
                });

                if (unavailable) {
                    this.complain(
                        customer,
                        category === 'attraction'
                            ? 'charge'
                            : 'reload'
                    );

                    return false;
                }
            }

            return originalUseItem(
                customer,
                category
            );
        };
    }

    updateWaitingCustomers() {
        for (const customer of this.customers.customers) {
            if (!customer.active) continue;

            if (customer.checkoutStartedAt == null) {
                continue;
            }

            if (customer.state !== 'waiting') {
                continue;
            }

            const elapsed =
                this.scene.time.now -
                customer.checkoutStartedAt;

            if (elapsed >= this.queueThreshold) {
                this.complain(customer, 'queue');
            }
        }
    }

    recordCustomer(customer) {
        if (customer.satisfactionRecorded) {
            return;
        }

        customer.satisfactionRecorded = true;

        const happiness = Math.max(
            0,
            Math.min(100, customer.happiness)
        );

        this.totalVisits++;

        if (happiness >= 70) {
            this.happyVisits++;
        } else {
            this.unhappyVisits++;
        }

        this.history.push({
            happiness,
            complaints: [
                ...(customer.complaints ?? [])
            ]
        });

        if (this.history.length > this.historyLimit) {
            this.history.shift();
        }

        this.refresh();
    }

    getAverageHappiness() {
        const samples = this.history.length > 0
            ? this.history
            : this.customers.customers;

        if (samples.length === 0) {
            return 100;
        }

        const total = samples.reduce(
            (sum, customer) =>
                sum + customer.happiness,
            0
        );

        return Math.round(
            total / samples.length
        );
    }

    getComplaintCount(reason) {
        return this.history.filter(
            customer =>
                customer.complaints.includes(reason)
        ).length;
    }

    getMoodIcon(happiness) {
        if (happiness >= 80) return '😄';
        if (happiness >= 70) return '🙂';
        if (happiness >= 40) return '😕';

        return '😠';
    }

    createUI() {
        this.button = document.createElement('button');

        this.button.id = 'satisfaction-button';
        this.button.className = 'stat';

        this.button.title = 'Customer Happiness';

        document.querySelector('#top-bar')
            .appendChild(this.button);

        this.panel = document.createElement('section');

        this.panel.id = 'satisfaction-panel';
        this.panel.className = 'hidden';

        this.panel.innerHTML = `
            <div class="satisfaction-header">
                <h2>Customer Happiness</h2>

                <button id="close-satisfaction">
                    ✕
                </button>
            </div>

            <div class="satisfaction-overview">
                <div id="satisfaction-mood">
                    😄
                </div>

                <div id="satisfaction-average">
                    100%
                </div>

                <p>Average customer happiness</p>

                <div class="satisfaction-track">
                    <div id="satisfaction-fill"></div>
                </div>
            </div>

            <div class="satisfaction-statistics">
                <div>
                    <span>Completed visits</span>
                    <strong id="satisfaction-visits">0</strong>
                </div>

                <div>
                    <span>Happy customers</span>
                    <strong id="satisfaction-happy">0</strong>
                </div>

                <div>
                    <span>Unhappy customers</span>
                    <strong id="satisfaction-unhappy">0</strong>
                </div>
            </div>

            <h3>Customer Complaints</h3>

            <p class="satisfaction-description">
                Last 50 completed visits
            </p>

            <div id="satisfaction-reasons"></div>
        `;

        document.body.appendChild(this.panel);

        this.button.addEventListener(
            'click',
            () => this.toggle()
        );

        this.panel.querySelector('#close-satisfaction')
            .addEventListener(
                'click',
                () => this.close()
            );

        document.querySelector('#bottom-bar')
            .addEventListener(
                'click',
                () => this.close()
            );

        this.refresh();
    }

    toggle() {
        if (!this.panel.classList.contains('hidden')) {
            this.close();
            return;
        }

        this.scene.productUI?.close();
        this.scene.decorationUI?.close();
        this.scene.checkoutSystem?.ui.close();
        this.scene.attractionSystem?.ui.close();

        this.scene.shopperCardSystem?.cancelSelection();
        this.scene.shopperCardSystem?.ui.closeCustomer();

        this.customers.customerUI?.close();

        document.querySelector('#shop-panel')
            ?.classList.add('hidden');

        this.panel.classList.remove('hidden');

        this.refresh();
    }

    close() {
        this.panel.classList.add('hidden');
    }

    refresh() {
        const happiness = this.getAverageHappiness();

        const mood = this.getMoodIcon(happiness);

        this.button.textContent =
            `${mood} ${happiness}%`;

        if (this.panel.classList.contains('hidden')) {
            return;
        }

        this.panel.querySelector('#satisfaction-mood')
            .textContent = mood;

        this.panel.querySelector('#satisfaction-average')
            .textContent = `${happiness}%`;

        const fill = this.panel.querySelector(
            '#satisfaction-fill'
        );

        fill.style.width = `${happiness}%`;

        fill.style.background =
            happiness >= 70
                ? '#75b548'
                : happiness >= 40
                    ? '#e3b744'
                    : '#d65353';

        this.panel.querySelector('#satisfaction-visits')
            .textContent = this.totalVisits;

        this.panel.querySelector('#satisfaction-happy')
            .textContent = this.happyVisits;

        this.panel.querySelector('#satisfaction-unhappy')
            .textContent = this.unhappyVisits;

        this.panel.querySelector('#satisfaction-reasons')
            .innerHTML = Object.entries(ComplaintData)
                .map(([reason, complaint]) => `
                    <div class="complaint-row">
                        <span>
                            ${complaint.icon}
                            ${complaint.name}
                        </span>

                        <strong>
                            ${this.getComplaintCount(reason)}
                        </strong>
                    </div>
                `).join('');
    }

    update() {
        this.updateWaitingCustomers();
        this.refresh();
    }
}

