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

            if (!audio) return;

            if (audio.state === 'suspended') {
                return;
            }

            let start = audio.currentTime;

            for (const [frequency, duration] of notes) {
                const oscillator =
                    audio.createOscillator();

                const gain =
                    audio.createGain();

                oscillator.type = type;

                oscillator.frequency.setValueAtTime(
                    frequency,
                    start
                );

                gain.gain.setValueAtTime(
                    0.001,
                    start
                );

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

            const audio = this.getAudio();

            audio?.resume().catch(() => { });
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

    installPersistence() {
        const s = this.scene;
        const save = s.saveSystem;

        const originalSnapshot =
            save.createSnapshot.bind(save);

        save.createSnapshot = () => {
            const snapshot = originalSnapshot();

            snapshot.experience = {
                shopperCards:
                    s.shopperCardSystem.amount,

                deliveryCards: {
                    ...s.deliveryCardSystem.amounts
                },

                deliveryCardStatistics: {
                    ...s.deliveryCardSystem.statistics
                }
            };

            return snapshot;
        };

        try {
            const raw = localStorage.getItem(
                'marketland-save-v1'
            );

            const data = raw
                ? JSON.parse(raw)
                : null;

            const experience = data?.experience;

            if (experience) {
                if (
                    Number.isInteger(experience.shopperCards) &&
                    experience.shopperCards >= 0
                ) {
                    s.shopperCardSystem.amount =
                        experience.shopperCards;
                }

                for (const type of Object.keys(
                    s.deliveryCardSystem.amounts
                )) {
                    const amount =
                        experience.deliveryCards?.[type];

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
                    experience.deliveryCardStatistics ?? {}
                );
            }

            s.shopperCardSystem.lastLevel =
                s.economy.level;

            s.deliveryCardSystem.lastLevel =
                s.economy.level;

        } catch (error) {
            console.error(
                'Card restoration failed:',
                error
            );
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