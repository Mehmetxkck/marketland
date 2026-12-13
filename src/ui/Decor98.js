// ML10.3

// ML999

import {remaining,lay} from '../systems/DirectFloor.js';
import {GameConfig} from '../config/GameConfig.js';
import {getFloorTileStock,applyFloorTile} from '../systems/FloorTileSystem.js';
import {WallpaperCatalog,getWallpaperStock,applyWallpaper} from '../systems/WallpaperSystem.js';

export function stroke(wall,id,source='inventory',eco){
    const visited=new Set();
    let previous=null;
    const stock=()=>wall?(source==='coins'?Number(eco.canAfford(WallpaperCatalog[id].price)):getWallpaperStock(id)):remaining(id,source,eco);
    function visit(a,b){
        const key=a+':'+b;
        if(visited.has(key)||!stock())return 0;
        visited.add(key);
        return Number(wall?applyWallpaper(a,b,id,source,eco):lay(a,b,id,source,eco));
    }
    return {stock,pass(t){
        if(!t){previous=null;return 0}
        const last=previous;
        previous=t;
        if(wall){
            const start=last?.side===t.side?last.section:t.section;
            const dir=Math.sign(t.section-start);
            let count=0;
            for(let i=start;i!==t.section && stock();i+=dir)count+=visit(t.side,i);
            return count+visit(t.side,t.section);
        }
        let x=last?.x??t.x,y=last?.y??t.y;
        const dx=t.x-x,dy=t.y-y,n=Math.max(Math.abs(dx),Math.abs(dy));
        let count=visit(x,y);
        for(let i=1;i<=n && stock();i++){
            count+=visit(x+Math.round(i*dx/n),y+Math.round(i*dy/n));
        }
        return count;
    }};
}

function persist(scene){
    if(scene.saveSystem?.save(false)===false)
        scene.showMessage('Değişiklikler kaydedilemedi.');
}
export function installBrush98(s){
    const floor=s.floorTilePlacement,wall=s.wallpaperPlacement;
    const canvas=s.game.canvas;
    const ac=new AbortController();
    const on=(el,k,f)=>el.addEventListener(k,f,{capture:true,signal:ac.signal});
    let drag=null;
    function returnMenu(){
        const ui=s.buildUI;
        if(!s.buildSystem.active)return;
        ui.panel.classList.remove('hidden');
        ui.refresh();
    }
    function finish(){
        if(!drag)return;
        const {tool,changed,brush}=drag;
        drag=null;
        if(changed){persist(s);s.buildUI.refresh();}
        if(tool.active&&!brush.stock()){
            tool.stop(false);
            returnMenu();
        }
    }
    for(const tool of [floor,wall]){
        if(tool.onClick)s.input.off('pointerup',tool.onClick);
        const oldStart=tool.start.bind(tool);
        tool.start=(id,source)=>{
            finish();
            const ok=oldStart(id,source);
            if(ok)tool.updateStatus('Tıkla veya basılı tutarak sürükle.');
            return ok;
        };
    }
    function paint(e){
        const {tool,id,brush}=drag;
        if(!s.buildSystem.active||!tool.active||tool.selected!==id){finish();return;}
        if(document.elementFromPoint(e.clientX,e.clientY)!==canvas){
            brush.pass(null);tool.preview.clear();return;
        }
        const rect=canvas.getBoundingClientRect();
        if(!rect.width||!rect.height)return;
        const pointer={x:(e.clientX-rect.left)*s.scale.width/rect.width,
                       y:(e.clientY-rect.top)*s.scale.height/rect.height};
        const count=brush.pass(tool.getTarget(pointer));
        if(!count)return;
        drag.changed+=count;
        (tool===wall?s.walls:s.floor).draw();
        tool.preview.clear();
        tool.updateStatus(drag.changed+' bölüm değişti. Eski kaplama envanterde.');
    }
    on(window,'pointerdown',e=>{
        const tool=floor.active?floor:wall.active?wall:null;
        if(tool===floor && s.buildUI.panel?.classList?.contains?.('hidden')){floor.stop(false);return;}
        if(!tool||drag||e.button!==0||e.isPrimary===false||e.target!==canvas||!s.buildSystem.active)return;
        e.preventDefault();
        e.stopImmediatePropagation();
        const id=tool.selected;
        drag={pointer:e.pointerId,tool,id,changed:0,brush:stroke(tool===wall,id,tool.source981,s.buildSystem.economy)};
        paint(e);
    });
    on(window,'pointermove',e=>{
        if(drag?.pointer!==e.pointerId)return;
        if(!(e.buttons&1)){finish();return;}
        paint(e);
    });
    on(window,'pointerup',e=>{
        if(drag?.pointer!==e.pointerId)return;
        paint(e);
        finish();
    });
    on(window,'pointercancel',e=>{if(drag?.pointer===e.pointerId)finish()});
    on(window,'blur',finish);
    on(window,'keydown',e=>{
        if(e.key!=='Escape'||(!floor.active&&!wall.active))return;
        finish();
        if(floor.active)floor.stop(false);
        if(wall.active)wall.stop();
        returnMenu();
    });
    s.events.once('shutdown',()=>{ac.abort();drag=null});
}

export function quote98(build,direction){
    const {mapWidth:w,mapHeight:h}=GameConfig;
    if(!build.active||!['width','height'].includes(direction))return null;
    const x=w+(direction==='width'?2:0),y=h+(direction==='height'?2:0);
    if(x>build.maxMapSize||y>build.maxMapSize)return null;
    return {x,y,cost:build.getExpansionCost(),direction};
}
export function pay98(b,q){
    if(!q)return false;
    const next=quote98(b,q.direction);
    if(!next||next.x!==q.x||next.y!==q.y||next.cost!==q.cost||!b.economy.canAfford(q.cost))return false;
    b.expand(q.direction);
    if(GameConfig.mapWidth!==q.x||GameConfig.mapHeight!==q.y)return false;
    persist(b.scene);
    return true;
}
export function ask98(ui,direction){
    const b=ui.build,q=quote98(b,direction);
    if(!q||document.getElementById('expand98'))return;
    const dialog=document.createElement('dialog');
    dialog.id='expand98';
    dialog.setAttribute('aria-labelledby','expand-title98');
    dialog.innerHTML=`<h2 id="expand-title98">Marketi Genişlet</h2>
    <div>${GameConfig.mapWidth} × ${GameConfig.mapHeight} → ${q.x} × ${q.y}</div>
    <strong><img src="${import.meta.env.BASE_URL}assets/icons/coin.png" alt="">${q.cost.toLocaleString('tr-TR')} jeton</strong>
    <p>Bu tutarı ödeyip marketini genişletmek istiyor musun?</p>
    <form method="dialog"><button value="yes">Tamam</button><button autofocus value="no">İptal Et</button></form>`;
    document.body.append(dialog);
    dialog.addEventListener('close',()=>{
        dialog.remove();
        if(dialog.returnValue!=='yes'||ui.category!=='expand'||ui.panel.classList.contains('hidden'))return;
        if(!pay98(b,q))b.scene.showMessage('Genişletme yapılamadı. Boyutu ve bakiyeni kontrol et.');
        ui.refresh();
    },{once:true});
    dialog.showModal();
}




