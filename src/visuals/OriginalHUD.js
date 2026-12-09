import VisualUpgrade from './VisualUpgrade.js';

import './original-hud.css';

export default class OriginalHUD {
    constructor(scene) {
        this.scene = scene;

        this.lastNeighbors = '';
        this.lastQuestCount = -1;

        this.createQuestRail();
        this.createNeighborDock();

        this.refresh();

        this.timer = scene.time.addEvent({
            delay: 500,
            loop: true,
            callback: () => this.refresh()
        });

        scene.events.once(
            'shutdown',
            () => this.destroy()
        );
    }

    createQuestRail() {
        document.querySelector(
            '#original-quest-rail'
        )?.remove();

        this.questRail =
            document.createElement('aside');

        this.questRail.id =
            'original-quest-rail';

        this.questRail.innerHTML = `
            <button
                class="original-quest-button"
                data-action="quests"
                title="Quests"
            >
                <span class="quest-portrait">
                    👨🏻‍💼
                </span>

                <span class="quest-symbol">
                    !
                </span>

                <span
                    id="original-quest-count"
                    class="quest-count hidden"
                >
                    0
                </span>
            </button>

            <button
                class="original-quest-button"
                data-action="shopper"
                title="Shopper Cards"
            >
                <span class="quest-portrait">
                    👩🏻
                </span>

                <span class="quest-symbol">
                    ★
                </span>
            </button>

            <button
                class="original-quest-button"
                data-action="luxury"
                title="Luxury Points"
            >
                <span class="quest-portrait">
                    🤵🏻
                </span>

                <span class="quest-symbol">
                    ◆
                </span>
            </button>
        `;

        this.questRail.addEventListener(
            'click',
            event => {
                const button = event.target.closest(
                    '[data-action]'
                );

                if (!button) return;

                const actions = {
                    quests: '#quests-button',
                    shopper: '#shopper-card-button',
                    luxury: '#luxury-points'
                };

                document.querySelector(
                    actions[button.dataset.action]
                )?.click();
            }
        );

        document.body.appendChild(
            this.questRail
        );
    }

    createNeighborDock() {
        document.querySelector(
            '#original-neighbor-dock'
        )?.remove();

        this.neighborDock =
            document.createElement('section');

        this.neighborDock.id =
            'original-neighbor-dock';

        this.neighborDock.innerHTML = `
            <button
                class="neighbor-arrow"
                data-action="previous"
                title="Previous neighbors"
            >
                ‹
            </button>

            <div id="original-neighbor-list"></div>

            <button
                class="neighbor-arrow"
                data-action="next"
                title="Next neighbors"
            >
                ›
            </button>

            <button
                class="neighbor-add"
                data-action="add"
                title="Manage neighbors"
            >
                <span>+</span>
                <small>Neighbors</small>
            </button>
        `;

        this.neighborList =
            this.neighborDock.querySelector(
                '#original-neighbor-list'
            );

        this.neighborDock.addEventListener(
            'click',
            event => {
                const button = event.target.closest(
                    'button'
                );

                if (!button) return;

                if (
                    button.dataset.action ===
                    'previous'
                ) {
                    this.neighborList.scrollBy({
                        left: -210,
                        behavior: 'smooth'
                    });

                    return;
                }

                if (
                    button.dataset.action ===
                    'next'
                ) {
                    this.neighborList.scrollBy({
                        left: 210,
                        behavior: 'smooth'
                    });

                    return;
                }

                if (
                    button.dataset.action ===
                    'add'
                ) {
                    this.openFriends();

                    return;
                }

                if (button.dataset.friendId) {
                    this.visitNeighbor(
                        button.dataset.friendId
                    );
                }
            }
        );

        document.body.appendChild(
            this.neighborDock
        );
    }

    openFriends() {
        const friends =
            this.scene.friendSystem;

        if (!friends?.panel) {
            return;
        }

        if (
            friends.panel.classList.contains(
                'hidden'
            )
        ) {
            friends.toggle();
        } else {
            friends.activeTab = 'neighbors';

            friends.refresh();
        }
    }

    visitNeighbor(id) {
        const friends =
            this.scene.friendSystem;

        if (!friends) return;

        this.openFriends();

        friends.visitFriend(id);

        this.refreshNeighbors(true);
    }

    createNeighborCard(friend, visited) {
        const card =
            document.createElement('button');

        card.type = 'button';

        card.className =
            'original-neighbor-card';

        card.dataset.friendId =
            String(friend.id);

        card.title =
            `Visit ${friend.name}'s market`;

        const avatar =
            document.createElement('span');

        avatar.className =
            'original-neighbor-avatar';

        avatar.textContent =
            friend.avatar || '👤';

        const level =
            document.createElement('span');

        level.className =
            'original-neighbor-level';

        level.textContent =
            `★ ${friend.level}`;

        const name =
            document.createElement('span');

        name.className =
            'original-neighbor-name';

        name.textContent = friend.name;

        const status =
            document.createElement('span');

        status.className =
            'original-neighbor-status';

        status.textContent = visited
            ? '✓ Visited'
            : 'Visit';

        if (visited) {
            card.classList.add(
                'neighbor-visited'
            );
        }

        card.append(
            avatar,
            level,
            name,
            status
        );

        return card;
    }

    refreshNeighbors(force = false) {
        const system =
            this.scene.friendSystem;

        if (!system) return;

        const friends = system.friends ?? [];

        const signature = JSON.stringify(
            friends.map(friend => [
                friend.id,
                friend.name,
                friend.avatar,
                friend.level,
                system.visited.has(friend.id)
            ])
        );

        if (
            !force &&
            signature === this.lastNeighbors
        ) {
            return;
        }

        this.lastNeighbors = signature;

        const scroll =
            this.neighborList.scrollLeft;

        this.neighborList.replaceChildren();

        for (const friend of friends) {
            this.neighborList.appendChild(
                this.createNeighborCard(
                    friend,
                    system.visited.has(friend.id)
                )
            );
        }

        if (friends.length === 0) {
            const empty =
                document.createElement('span');

            empty.className =
                'original-neighbor-empty';

            empty.textContent =
                'Add neighbors to visit their markets';

            this.neighborList.appendChild(
                empty
            );
        }

        this.neighborList.scrollLeft = scroll;
    }

    refreshQuests() {
        const count =
            this.scene.questSystem
                ?.getClaimableCount?.() ?? 0;

        if (count === this.lastQuestCount) {
            return;
        }

        this.lastQuestCount = count;

        const badge =
            this.questRail.querySelector(
                '#original-quest-count'
            );

        badge.textContent = String(count);

        badge.classList.toggle(
            'hidden',
            count === 0
        );
    }

    refresh() {
        this.refreshNeighbors();
        this.refreshQuests();
    }

    destroy() {
        this.timer?.remove();

        this.questRail?.remove();

        this.neighborDock?.remove();
    }
}

export function installOriginalHUD() {
    const prototype =
        VisualUpgrade.prototype;

    if (prototype.originalHUDInstalled) {
        return;
    }

    prototype.originalHUDInstalled = true;

    const originalDraw =
        prototype.drawEnvironment;

    prototype.drawEnvironment =
        function (...args) {
            const result =
                originalDraw.apply(
                    this,
                    args
                );

            const scene = this.scene;

            if (
                !scene.originalHUD &&
                scene.friendSystem &&
                scene.questSystem
            ) {
                scene.originalHUD =
                    new OriginalHUD(scene);

                scene.events.once(
                    'shutdown',
                    () => {
                        scene.originalHUD = null;
                    }
                );
            }

            return result;
        };
}