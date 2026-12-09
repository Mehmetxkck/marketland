import { CleaningConfig } from '../config/CleaningConfig.js';

import { GameConfig } from '../config/GameConfig.js';

import { ComplaintData } from './SatisfactionSystem.js';

import { toIso, toGrid } from '../utils/Isometric.js';

import Dirt from '../entities/Dirt.js';

import './cleaning.css';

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

    findRobotSpawnTile() {
        const entrance = this.customers.entrance;

        for (
            let y = GameConfig.mapHeight - 1;
            y >= 0;
            y--
        ) {
            for (
                let x = 0;
                x < GameConfig.mapWidth;
                x++
            ) {
                if (
                    x === entrance.x &&
                    y === entrance.y
                ) {
                    continue;
                }

                if (!this.placement.isOccupied(x, y)) {
                    return { x, y };
                }
            }
        }

        return null;
    }

    buyRobot() {
        if (this.robot) {
            return false;
        }

        const config = CleaningConfig.robot;

        if (
            this.economy.level <
            config.requiredLevel
        ) {
            this.scene.showMessage(
                `Requires Level ${config.requiredLevel}`
            );

            return false;
        }

        const tile = this.findRobotSpawnTile();

        if (!tile) {
            this.scene.showMessage(
                'No free space for Robo-Cleaner.'
            );

            return false;
        }

        if (!this.economy.spend(config.price)) {
            this.scene.showMessage(
                'Not enough coins.'
            );

            return false;
        }

        this.robot = {
            gridX: tile.x,
            gridY: tile.y,

            position: toIso(
                tile.x + 0.5,
                tile.y + 0.5
            ),

            battery: config.batteryCapacity,

            enabled: true,

            busy: false,

            charging: false,

            rechargeUntil: 0,

            cleaned: 0,

            graphics: this.scene.add.graphics()
        };

        this.drawRobot();

        this.scene.showMessage(
            'Robo-Cleaner purchased!'
        );

        this.refresh();

        return true;
    }

    drawRobot() {
        if (!this.robot) return;

        const robot = this.robot;

        const g = robot.graphics;

        const x = robot.position.x;
        const y = robot.position.y;

        g.clear();

        g.fillStyle(0x000000, 0.18);

        g.fillEllipse(
            x,
            y + 3,
            34,
            15
        );

        g.fillStyle(0x414953);

        g.fillEllipse(
            x,
            y,
            32,
            15
        );

        g.fillStyle(0xb8c8d4);

        g.fillEllipse(
            x,
            y - 5,
            32,
            15
        );

        g.lineStyle(2, 0x6c7c88);

        g.strokeEllipse(
            x,
            y - 5,
            32,
            15
        );

        g.fillStyle(0xeaf5ff);

        g.fillEllipse(
            x,
            y - 7,
            23,
            9
        );

        g.fillStyle(
            robot.charging
                ? 0xffb83e
                : robot.battery > 0 && robot.enabled
                    ? 0x65cf43
                    : 0xff5555
        );

        g.fillCircle(
            x,
            y - 7,
            3
        );

        if (robot.busy) {
            g.lineStyle(2, 0x8cd9ff, 0.8);

            g.strokeEllipse(
                x,
                y,
                40,
                20
            );
        }

        g.setDepth(
            (robot.gridX + robot.gridY + 1) *
            100 + 5
        );
    }

    async findRobotTarget() {
        const robot = this.robot;

        if (!robot) return null;

        let best = null;

        for (const dirt of this.dirt) {
            const path =
                await this.customers.pathfinding
                    .findPath(
                        {
                            x: robot.gridX,
                            y: robot.gridY
                        },
                        {
                            x: dirt.gridX,
                            y: dirt.gridY
                        }
                    );

            if (!path) continue;

            if (
                !best ||
                path.length < best.path.length
            ) {
                best = {
                    dirt,
                    path
                };
            }
        }

        return best;
    }

    async moveRobot(path) {
        const robot = this.robot;

        for (const tile of path.slice(1)) {
            if (
                !robot.enabled ||
                this.scene.buildSystem.active ||
                this.scene.buildSystem.pending
            ) {
                return false;
            }

            if (
                this.placement.isOccupied(
                    tile.x,
                    tile.y
                )
            ) {
                return false;
            }

            const target = toIso(
                tile.x + 0.5,
                tile.y + 0.5
            );

            await new Promise(resolve => {
                this.scene.tweens.add({
                    targets: robot.position,

                    x: target.x,
                    y: target.y,

                    duration:
                        CleaningConfig.robot.moveDuration,

                    ease: 'Linear',

                    onUpdate: () => {
                        this.drawRobot();
                    },

                    onComplete: () => {
                        robot.gridX = tile.x;
                        robot.gridY = tile.y;

                        this.drawRobot();

                        resolve();
                    }
                });
            });
        }

        return true;
    }

    async runRobot() {
        const robot = this.robot;

        if (!robot) return;

        if (
            robot.busy ||
            robot.charging ||
            !robot.enabled ||
            robot.battery <= 0 ||
            this.dirt.length === 0 ||
            this.scene.buildSystem.active ||
            this.scene.buildSystem.pending
        ) {
            return;
        }

        robot.busy = true;

        try {
            const target =
                await this.findRobotTarget();

            if (!target) return;

            const moved =
                await this.moveRobot(
                    target.path
                );

            if (
                !moved ||
                !target.dirt.active
            ) {
                return;
            }

            this.drawRobot();

            await new Promise(resolve => {
                this.scene.time.delayedCall(
                    CleaningConfig.robot.cleanDuration,
                    resolve
                );
            });

            if (
                !robot.enabled ||
                this.scene.buildSystem.active ||
                this.scene.buildSystem.pending
            ) {
                return;
            }

            if (
                this.cleanDirt(
                    target.dirt,
                    'robot'
                )
            ) {
                robot.battery--;

                robot.cleaned++;

                if (robot.battery <= 0) {
                    this.scene.showMessage(
                        'Robo-Cleaner needs charging!'
                    );
                }
            }

        } catch (error) {
            console.error(
                'Robo-Cleaner error:',
                error
            );

        } finally {
            robot.busy = false;

            this.drawRobot();

            this.refresh();
        }
    }

    toggleRobot() {
        if (!this.robot) return;

        this.robot.enabled =
            !this.robot.enabled;

        this.drawRobot();

        this.refresh();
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

        if (
            !this.economy.spend(
                CleaningConfig.robot.rechargeCost
            )
        ) {
            this.scene.showMessage(
                'Not enough coins.'
            );

            return false;
        }

        robot.charging = true;

        robot.rechargeUntil =
            this.scene.time.now +
            CleaningConfig.robot.rechargeDuration;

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

            robot.battery =
                CleaningConfig.robot.batteryCapacity;

            this.scene.showMessage(
                'Robo-Cleaner fully charged!'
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
                    <span>Manual cleaning</span>
                    <strong id="manual-cleaned">0</strong>
                </div>

                <div>
                    <span>Robot cleaning</span>
                    <strong id="robot-cleaned">0</strong>
                </div>

                <div>
                    <span>Rewards earned</span>
                    <strong id="cleaning-rewards">0</strong>
                </div>
            </div>

            <h3>Robo-Cleaner</h3>

            <div class="robot-card">
                <div class="robot-icon">
                    🤖
                </div>

                <div id="robot-status"></div>

                <div id="robot-description"></div>

                <div class="robot-battery-track">
                    <div id="robot-battery-fill"></div>
                </div>

                <button id="buy-robot">
                    Buy Robo-Cleaner
                </button>

                <button id="toggle-robot">
                    Turn Off
                </button>

                <button id="recharge-robot">
                    Recharge
                </button>
            </div>

            <p class="cleaning-help">
                Click dirty floor tiles to clean them.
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

        this.panel.querySelector('#buy-robot')
            .addEventListener(
                'click',
                () => this.buyRobot()
            );

        this.panel.querySelector('#toggle-robot')
            .addEventListener(
                'click',
                () => this.toggleRobot()
            );

        this.panel.querySelector('#recharge-robot')
            .addEventListener(
                'click',
                () => this.rechargeRobot()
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

    refreshRobot() {
        const config = CleaningConfig.robot;

        const buy = this.panel.querySelector(
            '#buy-robot'
        );

        const toggle = this.panel.querySelector(
            '#toggle-robot'
        );

        const recharge = this.panel.querySelector(
            '#recharge-robot'
        );

        const status = this.panel.querySelector(
            '#robot-status'
        );

        const description = this.panel.querySelector(
            '#robot-description'
        );

        const battery = this.panel.querySelector(
            '#robot-battery-fill'
        );

        if (!this.robot) {
            status.textContent = 'Not Owned';

            description.textContent =
                `Requires Level ${config.requiredLevel}`;

            buy.textContent =
                `Buy — ${config.price} 🪙`;

            buy.disabled =
                this.economy.level <
                config.requiredLevel ||
                !this.economy.canAfford(
                    config.price
                );

            buy.classList.remove('hidden');

            toggle.classList.add('hidden');

            recharge.classList.add('hidden');

            battery.style.width = '0%';

            return;
        }

        const robot = this.robot;

        buy.classList.add('hidden');

        toggle.classList.remove('hidden');

        recharge.classList.remove('hidden');

        battery.style.width = `${robot.battery /
            config.batteryCapacity *
            100
            }%`;

        description.textContent =
            `Battery: ${robot.battery}/${config.batteryCapacity}`;

        toggle.textContent =
            robot.enabled
                ? 'Turn Off'
                : 'Turn On';

        recharge.textContent =
            `Recharge — ${config.rechargeCost} 🪙`;

        recharge.disabled =
            robot.busy ||
            robot.charging ||
            robot.battery >= config.batteryCapacity ||
            !this.economy.canAfford(
                config.rechargeCost
            );

        if (robot.charging) {
            const remaining = Math.max(
                0,
                Math.ceil(
                    (
                        robot.rechargeUntil -
                        this.scene.time.now
                    ) / 1000
                )
            );

            status.textContent =
                `Charging... ${remaining}s`;

        } else if (robot.battery <= 0) {
            status.textContent =
                'Battery Empty';

        } else if (!robot.enabled) {
            status.textContent =
                'Turned Off';

        } else if (robot.busy) {
            status.textContent =
                'Cleaning...';

        } else {
            status.textContent =
                'Ready';
        }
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

        this.refreshRobot();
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

        this.updateRobot();

        this.refresh();
    }
}