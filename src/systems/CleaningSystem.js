/* ML10.1 */

import { CleaningConfig } from '../config/CleaningConfig.js';

import { GameConfig } from '../config/GameConfig.js';

import { ComplaintData } from './SatisfactionSystem.js';

import { toIso, toGrid } from '../utils/Isometric.js';

import Dirt from '../entities/Dirt.js';

import './cleaning.css';
import {chargePercent} from '../visuals/Alerts991.js';

export default class CleaningSystem {
    constructor(scene) {
        this.scene = scene;

        this.economy = scene.economy;
        this.customers = scene.customerSystem;
        this.placement = scene.placement;

        this.dirt = [];

        this.nextId = 1;

        this.totalGenerated = 0;
        this.totalCleaned = 0;
        this.manualCleaned = 0;
        this.robotCleaned = 0;

        this.totalRewards = 0;

        this.robot = null;

        ComplaintData.dirty = {
            name: 'Dirty market',
            icon: '🧹',
            penalty: CleaningConfig.happinessPenalty
        };

        this.createUI();

        this.setupCustomerIntegration();

        this.setupInput();

        this.scene.time.addEvent({
            delay: 500,
            loop: true,
            callback: () => this.update()
        });
    }

    getDirtCount() {
        return this.dirt.length;
    }

    getCleanliness() {
        return Math.max(
            0,
            Math.round(
                100 -
                this.dirt.length /
                CleaningConfig.maxDirt *
                100
            )
        );
    }

    canSpawnDirt(x, y) {
        if (!CleaningConfig.enabled) {
            return false;
        }

        if (
            this.economy.level <
            CleaningConfig.minimumLevel
        ) {
            return false;
        }

        if (
            this.dirt.length >=
            CleaningConfig.maxDirt
        ) {
            return false;
        }

        if (
            x < 0 ||
            y < 0 ||
            x >= GameConfig.mapWidth ||
            y >= GameConfig.mapHeight
        ) {
            return false;
        }

        if (this.placement.isOccupied(x, y)) {
            return false;
        }

        const entrance = this.customers.entrance;

        if (
            x === entrance.x &&
            y === entrance.y
        ) {
            return false;
        }

        return !this.dirt.some(
            dirt =>
                dirt.gridX === x &&
                dirt.gridY === y
        );
    }

    spawnDirt(x, y) {
        if (!this.canSpawnDirt(x, y)) {
            return null;
        }

        const types = CleaningConfig.dirtTypes;

        const type = types[
            Math.floor(
                Math.random() * types.length
            )
        ];

        const dirt = new Dirt(
            this.scene,
            this.nextId++,
            x,
            y,
            type
        );

        this.dirt.push(dirt);

        this.totalGenerated++;

        this.refresh();

        return dirt;
    }

    setupCustomerIntegration() {
        const system = this.customers;

        const originalRun =
            system.runCustomer.bind(system);

        system.runCustomer = async customer => {
            const originalMove =
                customer.moveAlong.bind(customer);

            customer.moveAlong = async path => {
                const moved =
                    await originalMove(path);

                if (!moved || !customer.active) {
                    return moved;
                }

                if (
                    this.dirt.some(
                        dirt =>
                            dirt.gridX === customer.gridX &&
                            dirt.gridY === customer.gridY
                    )
                ) {
                    this.scene.satisfactionSystem
                        .complain(customer, 'dirty');
                }

                if (
                    !customer.isShoplifter &&
                    !customer.isCaught &&
                    !customer.hasCreatedDirt &&
                    Math.random() <
                    CleaningConfig.dirtSpawnChance
                ) {
                    const dirt = this.spawnDirt(
                        customer.gridX,
                        customer.gridY
                    );

                    if (dirt) {
                        customer.hasCreatedDirt = true;
                    }
                }

                return moved;
            };

            return originalRun(customer);
        };
    }

    cleanDirt(dirt, source = 'manual') {
        if (!dirt || !dirt.active) {
            return false;
        }

        if (!this.dirt.includes(dirt)) {
            return false;
        }

        this.dirt = this.dirt.filter(
            item => item !== dirt
        );

        this.totalCleaned++;

        if (source === 'manual') {
            this.manualCleaned++;

            this.economy.earn(
                CleaningConfig.cleanReward
            );

            this.economy.addXP(
                CleaningConfig.cleanXP
            );

            this.totalRewards +=
                CleaningConfig.cleanReward;

            this.customers.showFloatingText(
                dirt.position.x,
                dirt.position.y - 25,
                `+${CleaningConfig.cleanReward} 🪙`,
                '#65cf43'
            );

            this.customers.showFloatingText(
                dirt.position.x,
                dirt.position.y - 45,
                `+${CleaningConfig.cleanXP} XP`,
                '#62b9ff'
            );
        } else {
            this.robotCleaned++;

            this.customers.showFloatingText(
                dirt.position.x,
                dirt.position.y - 25,
                '✨ Clean!',
                '#65cf43'
            );
        }

        dirt.destroy();

        this.refresh();

        return true;
    }

    setupInput() {
        let startX = 0;
        let startY = 0;

        let wasPlacing = false;

        this.scene.game.canvas.addEventListener(
            'pointerdown',
            () => {
                wasPlacing = Boolean(
                    this.placement.selectedType
                );
            },
            true
        );

        this.scene.input.on(
            'pointerdown',
            pointer => {
                startX = pointer.x;
                startY = pointer.y;
            }
        );

        this.scene.input.on(
            'pointerup',
            pointer => {
                if (pointer.button !== 0) {
                    return;
                }

                if (
                    wasPlacing ||
                    this.placement.selectedType ||
                    this.scene.buildSystem.active ||
                    this.scene.buildSystem.pending ||
                    this.scene.shopperCardSystem.active
                ) {
                    return;
                }

                if (
                    Math.hypot(
                        pointer.x - startX,
                        pointer.y - startY
                    ) > 8
                ) {
                    return;
                }

                const customer =
                    this.scene.shopperCardSystem
                        .findCustomerAt(pointer);

                if (customer) return;

                const world =
                    this.scene.cameras.main
                        .getWorldPoint(
                            pointer.x,
                            pointer.y
                        );

                const grid = toGrid(
                    world.x,
                    world.y
                );

                const dirt = this.dirt.find(
                    item =>
                        item.gridX === grid.x &&
                        item.gridY === grid.y
                );

                if (dirt) {
                    this.cleanDirt(dirt);
                }
            }
        );
    }

    rechargeRobot() {
        const robot = this.robot;

        if (!robot) return false;

        if (
            robot.charging ||
            robot.busy ||
            robot.battery >=
            CleaningConfig.robot.batteryCapacity
        ) {
            return false;
        }

        robot.charging = true;

        robot.rechargeUntil =
            this.scene.time.now +
            CleaningConfig.robot.rechargeDuration;
        this.scene.saveSystem?.save(false);

        this.drawRobot();

        this.refresh();

        return true;
    }

    updateRobot() {
        if (!this.robot) return;

        const robot = this.robot;

        if (
            robot.charging &&
            this.scene.time.now >=
            robot.rechargeUntil
        ) {
            robot.charging = false;

            robot.battery = CleaningConfig.robot.batteryCapacity;
            robot.rechargeUntil = 0;
            this.scene.saveSystem?.save(false);

            this.scene.showMessage(
                'Temizlik robotu tamamen şarj oldu!'
            );

            this.drawRobot();
        }

        if (
            !robot.busy &&
            this.placement.isOccupied(
                robot.gridX,
                robot.gridY
            )
        ) {
            const tile =
                this.findRobotSpawnTile();

            if (tile) {
                robot.gridX = tile.x;
                robot.gridY = tile.y;

                robot.position = toIso(
                    tile.x + 0.5,
                    tile.y + 0.5
                );

                this.drawRobot();
            }
        }

        this.runRobot();
    }

    createUI() {
        this.button =
            document.createElement('button');

        this.button.id = 'cleaning-button';

        this.button.className = 'stat';

        this.button.title = 'Market Cleanliness';

        document.querySelector('#top-bar')
            .appendChild(this.button);

        this.panel =
            document.createElement('section');

        this.panel.id = 'cleaning-panel';

        this.panel.className = 'hidden';

        this.panel.innerHTML = `
            <div class="cleaning-header">
                <h2>Market Cleanliness</h2>

                <button id="close-cleaning">
                    ✕
                </button>
            </div>

            <div class="cleaning-overview">
                <div class="cleaning-icon">
                    🧹
                </div>

                <div id="cleanliness-value">
                    100%
                </div>

                <div class="cleanliness-track">
                    <div id="cleanliness-fill"></div>
                </div>

                <p id="cleaning-status"></p>
            </div>

            <div class="cleaning-statistics">
                <div>
                    <span>Dirty tiles</span>
                    <strong id="dirt-count">0</strong>
                </div>

                <div>
                    <span>Total cleaned</span>
                    <strong id="total-cleaned">0</strong>
                </div>

                <div>
                    <span>Elle temizlenen</span>
                    <strong id="manual-cleaned">0</strong>
                </div>

                <div>
                    <span>Robotla temizlenen</span>
                    <strong id="robot-cleaned">0</strong>
                </div>

                <div>
                    <span>Rewards earned</span>
                    <strong id="cleaning-rewards">0</strong>
                </div>
            </div>

            <p class="cleaning-help">
                Temizlemek için kirli karoya tıkla.
            </p>
        `;

        document.body.appendChild(this.panel);

        this.button.addEventListener(
            'click',
            () => this.toggle()
        );

        this.panel.querySelector('#close-cleaning')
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
        if (
            !this.panel.classList.contains('hidden')
        ) {
            this.close();

            return;
        }

        this.scene.productUI?.close();

        this.scene.decorationUI?.close();

        this.scene.checkoutSystem?.ui.close();

        this.scene.attractionSystem?.ui.close();

        this.scene.satisfactionSystem?.close();

        this.scene.securitySystem?.close();

        this.scene.shopperCardSystem
            ?.cancelSelection();

        this.scene.shopperCardSystem
            ?.ui.closeCustomer();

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
        const cleanliness =
            this.getCleanliness();

        this.button.textContent =
            `🧹 ${cleanliness}%`;

        this.button.classList.toggle(
            'cleaning-alert',
            cleanliness < 70
        );

        if (
            this.panel.classList.contains('hidden')
        ) {
            return;
        }

        this.panel.querySelector(
            '#cleanliness-value'
        ).textContent =
            `${cleanliness}%`;

        const fill = this.panel.querySelector(
            '#cleanliness-fill'
        );

        fill.style.width =
            `${cleanliness}%`;

        fill.style.background =
            cleanliness >= 80
                ? '#75b548'
                : cleanliness >= 50
                    ? '#e3b744'
                    : '#d65353';

        this.panel.querySelector(
            '#cleaning-status'
        ).textContent =
            cleanliness >= 80
                ? 'Clean Market'
                : cleanliness >= 50
                    ? 'Needs Cleaning'
                    : 'Dirty Market';

        const values = {
            'dirt-count':
                this.dirt.length,

            'total-cleaned':
                this.totalCleaned,

            'manual-cleaned':
                this.manualCleaned,

            'robot-cleaned':
                this.robotCleaned,

            'cleaning-rewards':
                `🪙 ${this.totalRewards}`
        };

        for (
            const [id, value]
            of Object.entries(values)
        ) {
            this.panel.querySelector(
                `#${id}`
            ).textContent = value;
        }


    }

    update() {
        for (const dirt of [...this.dirt]) {
            if (
                this.placement.isOccupied(
                    dirt.gridX,
                    dirt.gridY
                )
            ) {
                this.dirt = this.dirt.filter(
                    item => item !== dirt
                );

                dirt.destroy();
            }
        }



        this.refresh();
    }
}

