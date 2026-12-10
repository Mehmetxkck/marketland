export const GridConfig = Object.freeze({
    cellsPerTile: 2,

    startingWidth: 5,
    startingHeight: 5,

    smallFurniture: {
        width: 1,
        height: 1
    },

    largeFurniture: {
        width: 2,
        height: 1
    }
});

export function cellsToTiles(cells) {
    return cells / GridConfig.cellsPerTile;
}

export function tilesToCells(tiles) {
    return tiles * GridConfig.cellsPerTile;
}
