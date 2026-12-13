import './ClassicSettingsPanel.css';

const BASE = import.meta.env.BASE_URL;

const ASSETS = `${BASE}assets/classic-settings/`;

const MUSIC_KEY = 'marketland-music-enabled';
const SOUND_KEY = 'marketland-sound-enabled';
const QUALITY_KEY = 'marketland-graphics-quality';

function readSetting(key, fallback) {
    try {
        return localStorage.getItem(key) ?? fallback;
    } catch {
        return fallback;
    }
}

function saveSetting(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch {
        // Continue without persistence.
    }
}

export function installClassicSettings(game, config) {
    let panel;
    let trigger;

    let musicEnabled =
        readSetting(MUSIC_KEY, 'false') === 'true';

    let soundEnabled =
        readSetting(SOUND_KEY, 'true') === 'true';

    const music = new Audio(
        `${BASE}assets/audio/marketland-theme.wav`
    );

    music.loop = true;
    music.volume = 0.18;
    music.preload = 'none';

    function getScene() {
        return game.scene.getScenes(true).find(
            scene => scene.cameras?.main
        );
    }

    function zoom(amount) {
        const camera = getScene()?.cameras.main;

        if (!camera) return;

        const min = config.minZoom ?? 0.5;
        const max = config.maxZoom ?? 2;

        const value = Math.max(
            min,
            Math.min(max, camera.zoom + amount)
        );

        camera.setZoom(value);
    }

    async function playMusic() {
        if (!musicEnabled) return;

        try {
            await music.play();
        } catch (error) {
            console.warn('Music playback:', error);
        }
    }

    function toggleMusic() {
        musicEnabled = !musicEnabled;

        saveSetting(
            MUSIC_KEY,
            String(musicEnabled)
        );

        if (musicEnabled) {
            playMusic();
        } else {
            music.pause();
        }

        refresh();
    }

    function toggleSound() {
        soundEnabled = !soundEnabled;

        saveSetting(
            SOUND_KEY,
            String(soundEnabled)
        );

        if (game.sound) {
            game.sound.mute = !soundEnabled;
        }

        refresh();
    }

    function takeScreenshot() {
        const renderer = game.renderer;

        if (!renderer?.snapshot) {
            console.warn('Screenshot unavailable.');
            return;
        }

        renderer.snapshot(image => {
            const link = document.createElement('a');

            link.download =
                `marketland-${Date.now()}.png`;

            link.href = image.src;

            document.body.appendChild(link);
            link.click();
            link.remove();
        }, 'image/png');
    }

    function changeQuality() {
        const levels = ['high', 'medium', 'low'];

        const current =
            readSetting(QUALITY_KEY, 'high');

        const index = levels.indexOf(current);

        const next =
            levels[(index + 1) % levels.length];

        const button = document.querySelector(
            `#performance-panel [data-quality="${next}"]`
        );

        if (!button) {
            console.warn(
                'Graphics quality control unavailable.'
            );
            return;
        }

        button.click();

        refresh();
    }

    function createButton(id, title, action) {
        const button = document.createElement('button');

        button.type = 'button';
        button.dataset.setting = id;
        button.title = title;

        button.setAttribute('aria-label', title);

        const image = document.createElement('img');

        image.src = `${ASSETS}${id}.svg`;
        image.alt = '';
        image.draggable = false;

        button.appendChild(image);
        button.addEventListener('click', action);

        return button;
    }

    function refresh() {
        if (!panel) return;

        const musicButton = panel.querySelector(
            '[data-setting="music"]'
        );

        const soundButton = panel.querySelector(
            '[data-setting="sound"]'
        );

        const qualityButton = panel.querySelector(
            '[data-setting="quality"]'
        );

        musicButton?.classList.toggle(
            'is-disabled',
            !musicEnabled
        );

        soundButton?.classList.toggle(
            'is-disabled',
            !soundEnabled
        );

        musicButton?.setAttribute(
            'aria-pressed',
            String(musicEnabled)
        );

        soundButton?.setAttribute(
            'aria-pressed',
            String(soundEnabled)
        );

        const quality =
            readSetting(QUALITY_KEY, 'high');

        if (qualityButton) {
            qualityButton.title =
                `Grafik kalitesi · ${({high:'Yüksek',medium:'Orta',low:'Düşük'})[quality] ?? quality}`;
        }
    }

    function positionPanel() {
        if (!trigger || !panel) return;

        const rect =
            trigger.getBoundingClientRect();

        panel.style.top =
            `${rect.bottom + 5}px`;

        panel.style.left =
            `${Math.max(4, rect.right - 52)}px`;
    }

    function closePanel() {
        if (!panel) return;

        panel.hidden = true;

        trigger?.setAttribute(
            'aria-expanded',
            'false'
        );
    }

    function initialize() {
        trigger = document.getElementById(
            'classic-settings'
        );

        if (!trigger) return false;

        if (panel) return true;

        panel = document.createElement('div');

        panel.id = 'classic-settings-panel';
        panel.hidden = true;

        panel.append(
            createButton(
                'zoom-in',
                'Yakınlaştır',
                () => zoom(0.1)
            ),
            createButton(
                'zoom-out',
                'Uzaklaştır',
                () => zoom(-0.1)
            ),
            createButton(
                'music',
                'Müzik',
                toggleMusic
            ),
            createButton(
                'sound',
                'Ses',
                toggleSound
            ),
            createButton(
                'camera',
                'Ekran görüntüsü al',
                takeScreenshot
            ),
            createButton(
                'quality',
                'Grafik kalitesi',
                changeQuality
            )
        );

        document.body.appendChild(panel);

        trigger.onclick = event => {
            event.stopPropagation();

            panel.hidden = !panel.hidden;

            trigger.setAttribute(
                'aria-expanded',
                String(!panel.hidden)
            );

            positionPanel();
            refresh();
        };

        trigger.setAttribute(
            'aria-expanded',
            'false'
        );

        trigger.setAttribute(
            'aria-controls',
            panel.id
        );

        document.addEventListener(
            'pointerdown',
            event => {
                if (
                    !panel.contains(event.target) &&
                    !trigger.contains(event.target)
                ) {
                    closePanel();
                }
            }
        );

        document.addEventListener(
            'keydown',
            event => {
                if (event.key === 'Escape') {
                    closePanel();
                }
            }
        );

        window.addEventListener(
            'resize',
            positionPanel
        );

        document.addEventListener(
            'fullscreenchange',
            positionPanel
        );

        document.addEventListener(
            'pointerdown',
            playMusic,
            { once: true }
        );

        if (game.sound) {
            game.sound.mute = !soundEnabled;
        }

        refresh();

        return true;
    }

    const timer = setInterval(() => {
        if (initialize()) {
            clearInterval(timer);
        }
    }, 100);
}
