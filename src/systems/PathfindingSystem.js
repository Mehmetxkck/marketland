import EasyStar from 'easystarjs';

import { GameConfig } from '../config/GameConfig.js';

import { isInsideMap } from '../utils/Isometric.js';

export default class PathfindingSystem {
    constructor(placement) {
        this.placement = placement;
    }

    createGrid() {
        const grid = [];

        for (
            let y = 0;
            y < GameConfig.mapHeight;
            y++
        ) {
            const row = [];

            for (
                let x = 0;
                x < GameConfig.mapWidth;
                x++
            ) {
                row.push(
                    this.placement.isOccupied(x, y)
                        ? 1
                        : 0
                );
            }

            grid.push(row);
        }

        return grid;
    }

    findPath(start, end) {
        if (!start || !end) {
            return Promise.resolve(null);
        }

        if (
            !isInsideMap(start.x, start.y) ||
            !isInsideMap(end.x, end.y)
        ) {
            return Promise.resolve(null);
        }

        const grid = this.createGrid();

        if (
            grid[start.y][start.x] !== 0 ||
            grid[end.y][end.x] !== 0
        ) {
            return Promise.resolve(null);
        }

        if (
            start.x === end.x &&
            start.y === end.y
        ) {
            return Promise.resolve([
                {
                    x: start.x,
                    y: start.y
                }
            ]);
        }

        return new Promise(resolve => {
            const finder = new EasyStar.js();

            finder.setGrid(grid);

            finder.setAcceptableTiles([0]);

            finder.enableSync();

            finder.findPath(
                start.x,
                start.y,
                end.x,
                end.y,
                path => resolve(path ?? null)
            );

            finder.calculate();
        });
    }

    getAdjacentTiles(item) {
        const tiles = [];

        for (
            let x = item.gridX;
            x < item.gridX + item.width;
            x++
        ) {
            tiles.push({
                x,
                y: item.gridY - 1
            });

            tiles.push({
                x,
                y: item.gridY + item.height
            });
        }

        for (
            let y = item.gridY;
            y < item.gridY + item.height;
            y++
        ) {
            tiles.push({
                x: item.gridX - 1,
                y
            });

            tiles.push({
                x: item.gridX + item.width,
                y
            });
        }

        return tiles.filter(tile =>
            isInsideMap(tile.x, tile.y) &&
            !this.placement.isOccupied(
                tile.x,
                tile.y
            )
        );
    }

    async findPathToItem(start, item) {
        if (!item) return null;

        const tiles = this.getAdjacentTiles(item);

        tiles.sort((a, b) => {
            const distanceA =
                Math.abs(a.x - start.x) +
                Math.abs(a.y - start.y);

            const distanceB =
                Math.abs(b.x - start.x) +
                Math.abs(b.y - start.y);

            return distanceA - distanceB;
        });

        let shortest = null;

        for (const tile of tiles) {
            const minimumLength =
                Math.abs(tile.x - start.x) +
                Math.abs(tile.y - start.y) + 1;

            if (
                shortest &&
                minimumLength >= shortest.length
            ) {
                continue;
            }

            const path = await this.findPath(
                start,
                tile
            );

            if (
                path &&
                (
                    !shortest ||
                    path.length < shortest.length
                )
            ) {
                shortest = path;
            }
        }

        return shortest;
    }

    async isReachable(start, end) {
        const path = await this.findPath(start, end);

        return path !== null;
    }
}