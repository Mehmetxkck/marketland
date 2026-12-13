// ML999

import { recordDecorationSpending } from './DecorationSpending.js';
import {
    WallDecorationData
} from '../config/WallDecorationData.js';

import {
    wallLayout,
    canPlaceWallItem
} from './WallLayout.js';

export function getWallDecoration(id) {
    return wallLayout.decorations.find(
        item => item.id === id
    ) ?? null;
}

export function canPlaceDecoration(
    type,
    side,
    position,
    ignored = null
) {
    if (!Object.hasOwn(WallDecorationData, type)) {
        return false;
    }

    if (
        !Number.isInteger(position) ||
        position % 2 !== 0
    ) {
        return false;
    }

    return canPlaceWallItem({
        type,
        side,
        position,
        width: WallDecorationData[type].width
    }, ignored);
}

export function purchaseDecoration(
    economy,
    type,
    side,
    position
) {
    if (!Object.hasOwn(WallDecorationData, type)) {
        return false;
    }

    const data = WallDecorationData[type];

    if (economy.level < data.requiredLevel) {
        return false;
    }

    if (!canPlaceDecoration(type, side, position)) {
        return false;
    }

    const id = Math.max(
        0,
        ...wallLayout.decorations.map(item => item.id)
    ) + 1;

    if (!Number.isSafeInteger(id)) {
        return false;
    }

    if (!(data.currency==='cash'?economy.spendCash(data.price):economy.spend(data.price))) {
        return false;
    }

    wallLayout.decorations.push({
        id,
        type,
        side,
        position,
        width: data.width
    });

    if(data.currency!=='cash')recordDecorationSpending(
        economy,
        data.price
    );

    return true;
}

export function moveDecoration(id, side, position) {
    const item = getWallDecoration(id);

    if (!item) return false;

    if (!canPlaceDecoration(
        item.type,
        side,
        position,
        item
    )) {
        return false;
    }

    item.side = side;
    item.position = position;

    return true;
}

export function sellDecoration(economy, id) {
    const index = wallLayout.decorations.findIndex(
        item => item.id === id
    );

    if (index === -1) return false;

    const item = wallLayout.decorations[index];
    const data = WallDecorationData[item.type];

    wallLayout.decorations.splice(index, 1);

    if(data.currency==='cash')economy.earnCash(Math.floor(data.price/2));
    else economy.earn(Math.floor(data.price/2));

    return true;
}

export function getWallDecorationLuxury() {
    return wallLayout.decorations.reduce(
        (total, item) => total +
            (WallDecorationData[item.type]?.luxury ?? 0),
        0
    );
}

export function storeWall999(inventory,item){
    const index=wallLayout.decorations.indexOf(item);
    if(index<0 || !inventory?.add(item.type))return false;
    wallLayout.decorations.splice(index,1);
    return true;
}

export function placeWall999(inventory,type,side,position){
    if(!canPlaceDecoration(type,side,position))return false;
    const id=1+Math.max(0,...wallLayout.decorations.map(x=>x.id));
    if(!Number.isSafeInteger(id)||!inventory?.remove(type))return false;
    wallLayout.decorations.push({id,type,side,position,width:WallDecorationData[type].width});
    return true;
}

