# Marketland

**[Play Marketland on Netlify](https://regal-manatee-a21a26.netlify.app/)** · [Screenshots](#screenshots) · [Controls](#controls) · [Local setup](#local-setup) · [Build and share](#build-and-share)

Marketland is a single-player isometric supermarket game built with Phaser and JavaScript. Start with a fruit stand, a newspaper rack and one cashier. Choose when to restock, where to put the next display and how much floor space to leave for the checkout queue.

The game interface is in Turkish. Each player runs an independent store. Progress stays in the current browser profile or desktop app on that device. Switching browsers, devices or site addresses starts a separate save. Clearing site data can erase your store.

## Your first day

1. Name your store and accept Lisa’s welcome message.
2. Select a display. Compare the suppliers’ costs, quantities and delivery times, then choose **Sipariş Ver** to order stock.
3. Collect your delivery, fill the display and open the store. Keep a clear path from the entrance to the displays and checkout.
4. Use build mode to move or rotate furniture, change the flooring and expand the store. The green check mark ends build mode.

## Screenshots

[![A working store with staffed checkouts, product displays and vending machines](docs/screenshots/store.png)](docs/screenshots/store.png)

| Build mode | Timed orders | Collections |
| --- | --- | --- |
| [![Door catalog in build mode](docs/screenshots/build.png)](docs/screenshots/build.png) | [![Online orders with delivery timers](docs/screenshots/orders.png)](docs/screenshots/orders.png) | [![Collection progress and rewards](docs/screenshots/collections.png)](docs/screenshots/collections.png) |

These screenshots show development builds. Select an image to view it at full size.

## Store progression

Level 1 starts with two product displays. You can buy your first additional display at level 2 and unlock another slot every two levels.

| Store level | 1 | 2–3 | 4–5 | 6–7 | 10–11 | 20–21 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Display slots | 2 | 3 | 4 | 5 | 7 | 12 |

Only product displays on the sales floor count. Moving one into storage frees a slot. Returning it uses a slot again. Checkouts, vending machines, decorations and boosters have separate rules. Four booster devices unlock at level 20.

## Controls

| Action | Desktop | Phone or tablet |
| --- | --- | --- |
| Select a display or menu item | Click | Tap |
| Move around the store | Drag the floor | Drag with one finger |
| Zoom | Mouse wheel | Pinch or spread two fingers |
| Rotate a selected item | R | Döndür |
| Cancel placement | Esc | İptal |
| Toggle full screen | Top toolbar | Top toolbar, where supported |

On phones, supplier offers stack vertically in portrait mode and sit side by side in landscape mode. On short screens, scroll inside the order panel. If the browser cannot hide its controls, try adding the game to the home screen and opening it from there.

## Local setup

Use Node.js 24 and npm.

```sh
git clone https://github.com/Mehmetxkck/marketland.git
cd marketland
npm ci
npm run dev
```

Open the URL printed by Vite. For a phone on the same trusted Wi-Fi network, run `npm start` and open the network URL. The [hosted game](https://regal-manatee-a21a26.netlify.app/) works independently of the development computer.

## Build and share

### Browser and Netlify

```sh
npm run build
npm run preview
```

Vite writes the browser build to `dist/`. For the installable web package with the offline cache, run the following on macOS with Python 3 and the macOS image utility `sips`.

```sh
python3 family/build.py --web
```

The script prints the output folder on your Desktop. Deploy the contents of its `web/` directory to the existing Netlify project, keeping `index.html` at the site root. Keep the same site address so returning players can access their local saves. Wait for the offline-ready message before disconnecting.

### Desktop and mobile packages

| Command on macOS | Output |
| --- | --- |
| `python3 family/build.py` | Web package and Electron archives for Windows x64, Apple silicon and Intel Macs |
| `python3 family/mobile.py android` | Capacitor Android project and a debug APK |
| `python3 family/mobile.py ios` | Capacitor iOS project for Xcode |

Run the web build before generating mobile projects. Android builds need the Android SDK and a compatible JDK. iOS devices require signing in Xcode. The desktop archives must be extracted before use. The macOS builds are ad hoc signed and have not been notarized.

## Tests

Run the regression tests for mobile gestures, store setup, display limits and full screen from the repository root.

```sh
node --test tests/market11*.test.js
```

Run the full suite with `node --test tests/*.test.js`. In the 10.18b snapshot, 483 of 513 tests pass. The 30 failing tests include older expectations for stock limits and supplier prices.

## Project structure

| Path | What it contains |
| --- | --- |
| [src/main.js](src/main.js) | Phaser startup and catalog registration |
| [src/scenes](src/scenes) | Store scene, camera and player input |
| [src/systems](src/systems) | Stock, deliveries, customer behavior, display limits and saves |
| [src/ui](src/ui) and [src/visuals](src/visuals) | Menus, sprites, touch controls and responsive layouts |
| [family](family) | Web, desktop and mobile packaging |
| [tests](tests) | Node.js regression tests |

## Credits

Developed by **Mehmet Koçak**. This independent fan project is inspired by the original Marketland game. The original game and third-party artwork belong to their respective rights holders.
