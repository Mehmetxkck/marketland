import Attraction from '../entities/Attraction.js';
import Dirt from '../entities/Dirt.js';

import { CleaningConfig } from '../config/CleaningConfig.js';
import { GameConfig } from '../config/GameConfig.js';
import { toIso } from '../utils/Isometric.js';

const SAVE_KEY = 'marketland-save-v1';
const FRIEND_KEY = 'marketland-friends-v1';

export default class ExperienceSystem {
    constructor(scene) {
        this.scene = scene;
        this.audio = null;

        this.muted =
            localStorage.getItem('marketland-muted') === 'true';

        this.installPersistence();
        this.installSounds();
        this.createButton();
    }

    getAudio() {
        if (!this.audio) {
            const AudioContext =
                window.AudioContext ||
                window.webkitAudioContext;

            if (!AudioContext) return null;

            this.audio = new AudioContext();
        }

        return this.audio;
    }

    play(notes, type = 'sine', volume = 0.06) {
        if (this.muted) return;

        try {
            const audio = this.getAudio();

            if (!audio || audio.state !== 'running') {
                return;
            }

            let start = audio.currentTime;

            for (const [frequency, duration] of notes) {
                const oscillator = audio.createOscillator();
                const gain = audio.createGain();

                oscillator.type = type;

                oscillator.frequency.setValueAtTime(
                    frequency,
                    start
                );

                gain.gain.setValueAtTime(0.001, start);

                gain.gain.exponentialRampToValueAtTime(
                    volume,
                    start + 0.01
                );

                gain.gain.exponentialRampToValueAtTime(
                    0.001,
                    start + duration
                );

                oscillator.connect(gain);
                gain.connect(audio.destination);

                oscillator.start(start);
                oscillator.stop(start + duration);

                oscillator.onended = () => {
                    oscillator.disconnect();
                    gain.disconnect();
                };

                start += duration * 0.8;
            }
        } catch (error) {
            console.warn('Audio unavailable:', error);
        }
    }

    clickSound() {
        this.play([
            [520, 0.06],
            [680, 0.05]
        ], 'sine', 0.035);
    }

    coinSound() {
        this.play([
            [880, 0.07],
            [1175, 0.08],
            [1568, 0.12]
        ], 'triangle');
    }

    deliverySound() {
        this.play([
            [440, 0.10],
            [660, 0.10],
            [880, 0.16]
        ], 'triangle');
    }

    levelSound() {
        this.play([
            [523, 0.12],
            [659, 0.12],
            [784, 0.12],
            [1047, 0.25]
        ], 'triangle', 0.08);
    }

    installSounds() {
        const s = this.scene;

        document.addEventListener('pointerdown', () => {
            if (this.muted) return;

            this.getAudio()?.resume().catch(() => { });
        });

        document.addEventListener('click', event => {
            const button = event.target.closest('button');

            if (button && !button.disabled) {
                this.clickSound();
            }
        });

        const originalEarn =
            s.economy.earn.bind(s.economy);

        s.economy.earn = (...args) => {
            const before = s.economy.money;
            const result = originalEarn(...args);

            if (s.economy.money > before) {
                this.coinSound();
            }

            return result;
        };

        const originalXP =
            s.economy.addXP.bind(s.economy);

        s.economy.addXP = (...args) => {
            const before = s.economy.level;
            const result = originalXP(...args);

            if (s.economy.level > before) {
                this.levelSound();
            }

            return result;
        };

        const originalDelivery =
            s.delivery.completeDelivery.bind(s.delivery);

        s.delivery.completeDelivery = order => {
            const before = order.status;
            const result = originalDelivery(order);

            if (
                before === 'delivering' &&
                order.status !== before
            ) {
                this.deliverySound();
            }

            return result;
        };
    }

    safeNumber(value, fallback = 0) {
        return Number.isFinite(value)
            ? Math.max(0, value)
            : fallback;
    }

    isValidTile(x, y) {
        return (
            Number.isInteger(x) &&
            Number.isInteger(y) &&
            x >= 0 &&
            y >= 0 &&
            x < GameConfig.mapWidth &&
            y < GameConfig.mapHeight &&
            !this.scene.placement.isOccupied(x, y)
        );
    }

    serializeCleaning() {
        const cleaning = this.scene.cleaningSystem;
        const robot = cleaning.robot;

        return {
            nextId: cleaning.nextId,

            dirt: cleaning.dirt
                .filter(item => item.active)
                .map(item => ({
                    id: item.id,
                    x: item.gridX,
                    y: item.gridY,
                    type: item.type.id
                })),

            robot: robot ? {
                x: robot.gridX,
                y: robot.gridY,
                battery: robot.battery,
                enabled: robot.enabled,
                charging: robot.charging,
                cleaned: robot.cleaned,

                remainingRecharge: Math.max(
                    0,
                    robot.rechargeUntil -
                    this.scene.time.now
                )
            } : null
        };
    }

    restoreCleaning(data) {
        if (!data) return;

        const s = this.scene;
        const cleaning = s.cleaningSystem;

        for (const item of cleaning.dirt) {
            item.destroy();
        }

        cleaning.dirt = [];

        const usedIds = new Set();
        const usedTiles = new Set();

        for (const saved of data.dirt ?? []) {
            const type = CleaningConfig.dirtTypes.find(
                item => item.id === saved.type
            );

            const tileKey = `${saved.x}:${saved.y}`;

            if (
                !type ||
                !this.isValidTile(saved.x, saved.y) ||
                !Number.isInteger(saved.id) ||
                saved.id < 1 ||
                usedIds.has(saved.id) ||
                usedTiles.has(tileKey)
            ) {
                continue;
            }

            const dirt = new Dirt(
                s,
                saved.id,
                saved.x,
                saved.y,
                type
            );

            cleaning.dirt.push(dirt);

            usedIds.add(saved.id);
            usedTiles.add(tileKey);
        }

        cleaning.nextId = Math.max(
            1,
            this.safeNumber(data.nextId, 1),
            ...cleaning.dirt.map(item => item.id + 1)
        );

        if (cleaning.robot) {
            cleaning.robot.graphics.destroy();
            cleaning.robot = null;
        }

        if (data.robot) {
            const saved = data.robot;

            let tile = {
                x: saved.x,
                y: saved.y
            };

            if (!this.isValidTile(tile.x, tile.y)) {
                tile = cleaning.findRobotSpawnTile();
            }

            if (tile) {
                const remaining = this.safeNumber(
                    saved.remainingRecharge
                );

                const capacity =
                    CleaningConfig.robot.batteryCapacity;

                cleaning.robot = {
                    gridX: tile.x,
                    gridY: tile.y,

                    position: toIso(
                        tile.x + 0.5,
                        tile.y + 0.5
                    ),

                    battery: Math.min(
                        capacity,
                        this.safeNumber(saved.battery)
                    ),

                    enabled: saved.enabled !== false,
                    busy: false,

                    charging:
                        saved.charging === true &&
                        remaining > 0,

                    rechargeUntil:
                        s.time.now + remaining,

                    cleaned:
                        this.safeNumber(saved.cleaned),

                    graphics: s.add.graphics()
                };

                if (
                    saved.charging &&
                    remaining === 0
                ) {
                    cleaning.robot.battery = capacity;
                }

                cleaning.drawRobot();
            }
        }

        cleaning.refresh();
    }

    serializeAttractions() {
        const s = this.scene;

        return s.placement.items
            .filter(item => item instanceof Attraction)
            .map(item => ({
                type: item.type,
                x: item.gridX,
                y: item.gridY,

                loads: item.loads,
                totalUses: item.totalUses,
                totalRevenue: item.totalRevenue,

                remainingCharge: Math.max(
                    0,
                    item.chargedUntil - s.time.now
                )
            }));
    }

    restoreAttractions(data) {
        if (!Array.isArray(data)) return;

        const s = this.scene;

        for (const saved of data) {
            const item = s.placement.items.find(
                entry =>
                    entry instanceof Attraction &&
                    entry.type === saved.type &&
                    entry.gridX === saved.x &&
                    entry.gridY === saved.y
            );

            if (!item) continue;

            item.loads = Math.min(
                item.data.maxLoads ?? 0,
                this.safeNumber(saved.loads)
            );

            item.totalUses =
                this.safeNumber(saved.totalUses);

            item.totalRevenue =
                this.safeNumber(saved.totalRevenue);

            item.chargedUntil =
                s.time.now +
                this.safeNumber(saved.remainingCharge);

            item.busy = false;

            item.draw();
        }

        s.attractionSystem.ui?.refresh?.();
    }

    serializeFriends() {
        const f = this.scene.friendSystem;

        return {
            version: 1,
            friends: f.friends,
            dailyDate: f.dailyDate,
            visited: [...f.visited],
            helped: [...f.helped],
            gifted: [...f.gifted],
            inbox: f.inbox,
            statistics: f.statistics
        };
    }

    restoreFriends(data) {
        if (
            !data ||
            data.version !== 1 ||
            !Array.isArray(data.friends)
        ) {
            return;
        }

        const f = this.scene.friendSystem;

        f.friends = data.friends;
        f.dailyDate = data.dailyDate ?? f.getDate();

        f.visited = new Set(data.visited ?? []);
        f.helped = new Set(data.helped ?? []);
        f.gifted = new Set(data.gifted ?? []);

        f.inbox = data.inbox ?? [];

        Object.assign(
            f.statistics,
            data.statistics ?? {}
        );

        localStorage.setItem(
            FRIEND_KEY,
            JSON.stringify(data)
        );

        f.checkDailyReset();
        f.refresh();
    }

    serializeCards() {
        const s = this.scene;

        return {
            shopperCards:
                s.shopperCardSystem.amount,

            deliveryCards: {
                ...s.deliveryCardSystem.amounts
            },

            deliveryCardStatistics: {
                ...s.deliveryCardSystem.statistics
            }
        };
    }

    restoreCards(data) {
        const s = this.scene;

        if (data) {
            if (
                Number.isInteger(data.shopperCards) &&
                data.shopperCards >= 0
            ) {
                s.shopperCardSystem.amount =
                    data.shopperCards;
            }

            for (const type of Object.keys(
                s.deliveryCardSystem.amounts
            )) {
                const amount =
                    data.deliveryCards?.[type];

                if (
                    Number.isInteger(amount) &&
                    amount >= 0
                ) {
                    s.deliveryCardSystem.amounts[type] =
                        amount;
                }
            }

            Object.assign(
                s.deliveryCardSystem.statistics,
                data.deliveryCardStatistics ?? {}
            );
        }

        s.shopperCardSystem.lastLevel =
            s.economy.level;

        s.deliveryCardSystem.lastLevel =
            s.economy.level;
    }

    installPersistence() {
        const s = this.scene;
        const save = s.saveSystem;

        const originalSnapshot =
            save.createSnapshot.bind(save);

        save.createSnapshot = () => {
            const snapshot = originalSnapshot();

            snapshot.experience = {
                ...this.serializeCards(),

                cleaning:
                    this.serializeCleaning(),

                attractions:
                    this.serializeAttractions(),

                friends:
                    this.serializeFriends()
            };

            return snapshot;
        };

        try {
            if (save.loading) return;

            const raw = localStorage.getItem(SAVE_KEY);

            const data = raw
                ? JSON.parse(raw)
                : null;

            const experience = data?.experience;

            this.restoreCards(experience);

            if (experience) {
                this.restoreCleaning(
                    experience.cleaning
                );

                this.restoreAttractions(
                    experience.attractions
                );

                this.restoreFriends(
                    experience.friends
                );
            }

            save.save(false);

        } catch (error) {
            console.error(
                'Extended restoration failed:',
                error
            );

            // Protect the existing save.
            save.loading = true;

            save.status.textContent =
                '⚠ Extended save could not load';

            save.status.classList.add('save-error');
        }
    }

    createButton() {
        const button = document.createElement('button');

        button.id = 'sound-toggle-button';

        Object.assign(button.style, {
            position: 'fixed',
            right: '15px',
            bottom: '40px',
            width: '45px',
            minWidth: '45px',
            height: '45px',
            fontSize: '23px',
            zIndex: '90',
            borderRadius: '12px'
        });

        const refresh = () => {
            button.textContent = this.muted
                ? '🔇'
                : '🔊';

            button.title = this.muted
                ? 'Enable sound'
                : 'Mute sound';
        };

        button.addEventListener('click', () => {
            this.muted = !this.muted;

            localStorage.setItem(
                'marketland-muted',
                String(this.muted)
            );

            if (!this.muted) {
                this.getAudio()?.resume().catch(() => { });
            }

            refresh();
        });

        document.body.appendChild(button);

        refresh();
    }
}