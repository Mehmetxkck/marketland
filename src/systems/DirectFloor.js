import {FloorTileData} from '../config/FloorTileData.js';
import {getFloorTileId,getFloorTileStock,canApplyFloorTile,applyFloorTile,
    isValidFloorPosition,FloorTileState} from './FloorTileSystem.js';

export function remaining(id,mode,eco){
    if(!Object.hasOwn(FloorTileData,id))return 0;
    if(mode==='inventory')return getFloorTileStock(id);
    const item=FloorTileData[id];
    if(!eco || !(eco.level>=item.requiredLevel) || item.legacy)return 0;
    const cost=mode==='coins'?item.price:mode==='cash'?item.cashPrice:0;
    const money=mode==='coins'?eco.money:eco.cash;
    return cost>0 && Number.isSafeInteger(money) && money>=cost ? Math.floor(money/cost):0;
}
export function allowed(x,y,id,mode,eco){
    if(mode==='inventory')return canApplyFloorTile(x,y,id);
    if(!remaining(id,mode,eco)||!isValidFloorPosition(x,y))return false;
    const old=getFloorTileId(x,y);
    return old!==id && getFloorTileStock(old)<Number.MAX_SAFE_INTEGER;
}
export function lay(x,y,id,mode,eco){
    if(mode==='inventory')return applyFloorTile(x,y,id);
    if(!allowed(x,y,id,mode,eco))return false;
    const old=getFloorTileId(x,y),item=FloorTileData[id];
    if(!(mode==='cash'?eco.spendCash(item.cashPrice):eco.spend(item.price)))return false;
    FloorTileState.inventory[old]=getFloorTileStock(old)+1;
    FloorTileState.tiles[x+','+y]=id;
    return true;
}
