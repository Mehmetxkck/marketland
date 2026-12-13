import OriginalHUD from './OriginalHUD.js';
import './ClassicQuestPanel.css';

const ASSETS = '/assets/classic-quests/';

const originalCreate =
    OriginalHUD.prototype.createQuestRail;

OriginalHUD.prototype.createQuestRail = function (...args) {
    const result = originalCreate.apply(this, args);

    const rail = this.questRail;

    if (!rail) return result;

    const buttons = Array.from(
        rail.querySelectorAll('.original-quest-button')
    );

    buttons.forEach((button, index) => {
        const portrait = button.querySelector('.quest-portrait');

        if (portrait) {
            portrait.textContent = '';

            const image = document.createElement('img');

            image.src = ASSETS + (
                index === 0
                    ? 'quest-movie.png'
                    : 'quest-character.png'
            );

            image.className = 'classic-quest-image';
            image.alt = button.title;
            image.draggable = false;

            portrait.appendChild(image);
        }

        const label = document.createElement('span');

        
        label.className = 'classic-quest-click-me';
        label.textContent = 'Tıkla!';
        label.draggable = false;

        button.appendChild(label);
    });

    const createArrow = (direction) => {
        const button = document.createElement('button');

        button.type = 'button';
        button.className =
            `classic-quest-arrow classic-quest-${direction}`;

        button.title =
            direction === 'up'
                ? 'Önceki görevler'
                : 'Sonraki görevler';

        const image = document.createElement('img');

        image.src = ASSETS + `quest-${direction}.png`;
        image.draggable = false;
        image.alt = button.title;

        button.appendChild(image);

        // Additional quest pages are not implemented yet.
        button.disabled = true;

        return button;
    };

    rail.prepend(createArrow('up'));
    rail.appendChild(createArrow('down'));

    return result;
};
