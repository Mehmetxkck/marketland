import EasyStar from 'easystarjs';
import { GameConfig } from '../config/GameConfig.js';

export default class PathfindingSystem {
    constructor(placement) {
        this.placement = placement;
    }

    createGrid() {
        const grid = [];

        for (let y = 0; y < GameConfig.mapHeight; y++) {
            const row = [];

            for (let x = 0; x < GameConfig.mapWidth; x++) {
                row.push(
                    this.placement.isOccupied(x, y) ? 1 : 0
                );
            }

            grid.push(row);
        }

        return grid;
    }

    findPath(start, end) {
        const grid = this.createGrid();

        if (
            !grid[start.y] ||
            grid[start.y][start.x] !== 0 ||
            !grid[end.y] ||
            grid[end.y][end.x] !== 0
        ) {
            return Promise.resolve(null);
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
                path => resolve(path)
            );

            finder.calculate();
        });
    }

    getAdjacentTiles(item) {
        const tiles = [];

        for (let x = item.gridX;
            x < item.gridX + item.width; x++) {

            tiles.push({
                x,
                y: item.gridY - 1
            });

            tiles.push({
                x,
                y: item.gridY + item.height
            });
        }

        for (let y = item.gridY;
            y < item.gridY + item.height; y++) {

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
            tile.x >= 0 &&
            tile.y >= 0 &&
            tile.x < GameConfig.mapWidth &&
            tile.y < GameConfig.mapHeight &&
            !this.placement.isOccupied(tile.x, tile.y)
        );
    }

    async findPathToItem(start, item) {
        const tiles = this.getAdjacentTiles(item);

        let bestPath = null;

        for (const tile of tiles) {
            const path = await this.findPath(start, tile);

            if (
                path &&
                (!bestPath || path.length < bestPath.length)
            ) {
                bestPath = path;
            }
        }

        return bestPath;
    }
}