// ML10.4

// ML10.3

import { FurnitureData } from '../data/FurnitureData.js';

export const FurnitureFootprints = {
    small: { width: 1, height: 1 },
    large: { width: 2, height: 1 }
};

export function applyFurnitureFootprints() {
    const smallTypes = [
        'fruit',
        'bakery',

        'plant'
    ];

    for (const [id, data] of Object.entries(FurnitureData)) {
        const name = String(data.name ?? '').toLowerCase();

        const small =
            smallTypes.includes(id) ||
            name.includes('stand') ||
            name.includes('fruit display') ||
            name.includes('vegetable display') ||
            name.includes('newspaper display') ||
            name.includes('bread display');

        if (small) {
            Object.assign(data, FurnitureFootprints.small);
        }
    }

    for(const id of ['books','stationery']){
        if(FurnitureData[id])Object.assign(FurnitureData[id],{width:1,height:2});
    }
    for (const id of ['fridge', 'shelf', 'checkout']) {
        if (FurnitureData[id]) {
            Object.assign(
                FurnitureData[id],
                FurnitureFootprints.large
            );
        }
    }
}




