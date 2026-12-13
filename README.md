# Marketland Fan Remake

An unofficial, single-player remake of Gamegos’s Facebook supermarket game. I played Marketland growing up and wanted to bring back the experience of building a small shop, stocking shelves, and watching it grow into a busy supermarket.

## Gameplay

- **Run the store:** Order shipments, stock displays, serve customers, and earn coins and XP at checkout.
- **Build and decorate:** Move and rotate fixtures, change floors and walls, and expand the store as you level up.
- **Manage inventory:** Store products in the warehouse, restock shelves, and fulfill e-commerce orders.
- **Progress at your own pace:** Complete quests, unlock new displays and products, and attract more customers with decorations.
- **Pick up where you left off:** Progress is saved locally in the browser.

The Friends strip is part of the classic interface. It is decorative and does not require a Facebook account, online friends, or neighbor bonuses.

<!--
## Screenshots

Add your screenshots under docs/screenshots/, then remove this comment wrapper.

| Store | Build mode |
| --- | --- |
| ![Store in operation](docs/screenshots/store.png) | ![Build mode and catalog](docs/screenshots/build-mode.png) |
-->

## Run locally

Requires Git, Node.js 22.12 or later on a supported release line, and npm. See [Vite’s Node.js requirements](https://vite.dev/guide/#scaffolding-your-first-vite-project).

```bash
git clone https://github.com/Mehmetxkck/marketland.git
cd marketland
npm ci
npm run dev
```

Open the local URL printed by Vite.

## Build and test

```bash
npm run build      # Generate the production build in dist/
npm run preview    # Preview the production build locally
node --test       # Run the Node.js test suite
```

## Tech stack

- **JavaScript and Phaser:** Isometric rendering, game scenes, and simulation.
- **Vite:** Development server and production builds.
- **CSS:** Menus, catalogs, and overlays.
- **Browser storage:** Local save data.

## Project status and credits

This remake is in active development. Some prices and unlocks are reconstructed from available references and may differ from the original.

The original Marketland was created by Gamegos. This fan project is not affiliated with or endorsed by Gamegos. Original artwork and branding belong to their respective rights holders.

Fan remake by [Mehmet Koçak](https://github.com/Mehmetxkck).
