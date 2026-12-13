import {remaining,allowed} from '../systems/DirectFloor.js';
import {getFloorTileAt,getFloorTilePolygon} from '../utils/FloorHitTest.js';

export default class FloorTilePlacement {
    constructor(scene){
        this.scene=scene;
        this.active=false;
        this.selected=null;
        this.preview=scene.add.graphics();
        this.preview.setDepth(100013);
        this.onMove=pointer=>{if(this.active)this.drawPreview(pointer)};
        scene.input.on('pointermove',this.onMove);
        const unsubscribe=scene.buildSystem.subscribe(()=>{
            if(this.active&&!scene.buildSystem.active)this.stop(false);
        });
        scene.events.once('shutdown',()=>{
            scene.input.off('pointermove',this.onMove);
            unsubscribe?.();
            this.preview.destroy();
        });
    }
    start(id,source='inventory'){
        const s=this.scene;
        if(!s.buildSystem.active||!remaining(id,source,s.buildSystem.economy))return false;
        s.wallEditor?.stop();
        s.wallpaperPlacement?.stop();
        s.wallDecorationPlacement?.stop(false);
        s.wallpaperUI?.close();
        s.placement.cancel();
        s.buildSystem.clearSelection();
        this.preview.clear();
        this.selected=id;
        this.source981=source;
        this.active=true;
        return true;
    }
    stop(reopen=true){
        this.active=false;
        this.selected=null;
        this.source981=null;
        this.preview.clear();
        if(reopen && this.scene.buildSystem.active)this.scene.buildUI.refresh();
    }
    updateStatus(){}
    getTarget(pointer){
        const w=this.scene.cameras.main.getWorldPoint(pointer.x,pointer.y);
        return getFloorTileAt(w.x,w.y);
    }
    drawPreview(pointer){
        this.preview.clear();
        const t=this.getTarget(pointer);
        if(!t)return;
        const ok=allowed(t.x,t.y,this.selected,this.source981,this.scene.buildSystem.economy);
        const color=ok?0x79c83e:0xe34d4d,poly=getFloorTilePolygon(t.x,t.y);
        this.preview.fillStyle(color,.18);
        this.preview.fillPoints(poly,true);
        this.preview.lineStyle(3,color,.95);
        this.preview.strokePoints(poly,true);
    }
}
