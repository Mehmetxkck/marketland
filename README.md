# Marketland

**An isometric supermarket management game built with Phaser and JavaScript.**

Start with a blue checkout, a cashier, a fruit stand, a newspaper rack, and a potted tree. Order stock before opening the doors, then watch how customers move through the aisles. A new display can bring in more sales, but it can also block the route to the checkout.

[Gameplay](#gameplay) · [Screenshots](#screenshots) · [Run locally](#run-locally) · [Build and share](#build-and-share) · [Tests](#tests)

## Gameplay

- **Design the floor plan.** Place and rotate displays, move furniture into storage, and customize floors, walls, windows, and doors. Build mode stays active until you confirm your changes.
- **Manage stock.** Compare supplier prices, quantities, and delivery times. Collect deliveries, transfer goods from the warehouse, and refill shelves before they run out.
- **Keep customers moving.** Leave room for shoppers to reach displays and queue at staffed checkouts. Add registers as the store grows.
- **Earn upgrades.** Complete quests, fulfill timed online orders, and trade completed collections for rewards. Four booster devices unlock at level 20.
- **Maintain the store.** Clean spills, manage vending machines, and track customer satisfaction.

Each player runs an independent store. The game saves progress locally on the current device. Desktop apps and browsers keep separate saves, and there is no account sync or multiplayer.

## Screenshots

These screenshots show development builds with the Turkish interface. Some controls and starting items have changed since they were captured.

| Store layout | Build mode |
| :---: | :---: |
| [![Store with three staffed checkouts, product displays and vending machines](docs/screenshots/store.png)](docs/screenshots/store.png) | [![Door catalog open while editing the store layout](docs/screenshots/build.png)](docs/screenshots/build.png) |
| **Timed online orders** | **Shopping collection** |
| [![Fruit, bread and freezer orders with delivery timers and rewards](docs/screenshots/orders.png)](docs/screenshots/orders.png) | [![Shopping collection showing item counts and completion rewards](docs/screenshots/collections.png)](docs/screenshots/collections.png) |

## Run locally

Use Node.js 24 and npm. From the project root, run

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. On first launch, enter a store name and follow Lisa’s welcome prompt.

To try the game on a phone connected to the same trusted Wi-Fi network, run `npm start` and open the network URL on the phone. Landscape mode gives the toolbar more room. Keep the development server running while you play.

## Build and share

### Browser

```sh
npm run build
npm run preview
```

Vite writes the production build to `dist/`. The preview command serves that build locally.

### Desktop and installable web app

Run the packaging script on macOS with Python 3, Node.js, npm, and the macOS command-line tools installed. The first build needs internet access to download Electron and its packaging tools.

```sh
python3 family/build.py
```

The script creates a new `Marketland-10.15-*` folder on the Desktop. Share the archive for the recipient’s platform.

| Archive | Platform |
| --- | --- |
| `Marketland-Windows-x64.zip` | Windows x64 |
| `Marketland-Mac-Apple-Silicon.zip` | Apple silicon Macs |
| `Marketland-Mac-Intel.zip` | Intel Macs |
| `Marketland-Web.zip` | Static hosting for desktop and mobile browsers |

Extract the full desktop archive before launching the game. The macOS builds use ad hoc signing and are not notarized.

For the installable web version alone, run `python3 family/build.py --web`. Serve the contents of `Marketland-Web.zip` at the root of an HTTPS site, then use **Install app** or **Add to Home Screen** in a supported browser. This package includes the offline cache worker.

## Codebase

Phaser renders the isometric scene, EasyStar.js calculates walking routes, and HTML and CSS provide the menus. Vite bundles the game for the browser. Electron wraps the web build for desktop use.

| Path | Responsibility |
| --- | --- |
| [src/Start113.js](src/Start113.js) | First launch and store naming |
| [src/main.js](src/main.js) | Catalog registration and game startup |
| [src/scenes/MarketScene.js](src/scenes/MarketScene.js) | Scene setup, camera, and player input |
| [src/systems](src/systems) | Inventory, deliveries, shopping, queues, and persistence |
| [src/entities](src/entities) | Customers, cashiers, furniture, and attractions |
| [src/ui](src/ui) and [src/visuals](src/visuals) | Menus, sprites, and rendering |
| [family](family) | Desktop packaging and mobile web builds |

## Tests

Run the 15 regression tests covering the welcome screen, inventory placement, app startup, starter store, and display sizing with Node.js 24.

```sh
node --test tests/market111.test.js tests/market112.test.js tests/market113.test.js tests/market114.test.js tests/market115.test.js
```

Run the full suite with `node --test tests/*.test.js`. The 10.15 development snapshot has 30 known failures in the wider suite.

## Credits

Developed by **Mehmet Koçak**. This independent fan project is inspired by the original Marketland game. The original game and third-party artwork belong to their respective rights holders.
