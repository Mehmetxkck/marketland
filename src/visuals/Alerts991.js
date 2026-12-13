import {CleaningConfig} from '../config/CleaningConfig.js';

const icons={
    ready:['2_yesil_asagi_ok.png','Siparişi yerleştir'],
    damaged:['4_kirmizi_unlem.png','Siparişi kurtar'],
    battery:['battery994.png','Ücretsiz şarj et']
};
export function currentOrder(s,item){
    if(!item.deliveryStandId)return null;
    const key=s.inventory?.getFurnitureStorageKey?.(item);
    if(!key)return null;
    let match=null;
    for(const o of s.delivery?.orders??[]){
        if(o.targetStandId!==item.deliveryStandId||o.type!==key)continue;
        if(o.status==='damaged')return o;
        if(o.status==='ready'||(!match&&o.status==='delivering'))match=o;
    }
    return match;
}
export function actionFor(s,item){
    if(!item)return null;
    if(item===s.cleaningSystem?.robot)
        return !item.charging&&!item.busy&&item.battery<=0?'battery':null;
    const order=currentOrder(s,item);
    if(!order||!icons[order.status])return null;
    const stands=s.placement.items.filter(f=>f.deliveryStandId===item.deliveryStandId);
    return stands.length===1&&stands[0]===item?order.status+':'+order.id:null;
}
export function activate(s,item,token){
    if(!token||actionFor(s,item)!==token)return false;
    if(token==='battery')return s.cleaningSystem.rechargeRobot();
    const order=currentOrder(s,item);
    if(order.status==='damaged'){
        const detail=s.classicShipmentUI?.deliveryDetail;
        if(!detail){s.showMessage?.('Sipariş ekranı hazırlanıyor.');return false}
        detail.open(order.id);
        return true;
    }
    const result=s.delivery.placeDelivery(order.id);
    if(result?.message)s.showMessage?.(result.message);
    return !!result?.success;
}
export function chargePercent(robot,now){
    const config=CleaningConfig.robot;
    const start=Math.max(0,Math.min(1,robot.battery/config.batteryCapacity));
    const left=Math.max(0,Math.min(1,(robot.rechargeUntil-now)/config.rechargeDuration));
    return Math.min(99,Math.floor(100*(1-(1-start)*left)+1e-7));
}
export function installAlerts(s,enabled,shelf,anchor){
    const nodes=new Map();
    let robot=null,charging=false,until=0,track=null;
    function clear(){
        for(const {el} of nodes.values())el.remove();
        nodes.clear();track?.remove();track=null;
    }
    function update(frame){
        const now=Number.isFinite(frame)?frame:s.time.now;
        if(!enabled(s)){if(nodes.size||track)clear();return}
        
        
        const bot=s.cleaningSystem?.robot;
        if(robot!==bot){robot=bot;charging=false;until=0}
        if(charging&&!bot?.charging&&bot?.battery>=CleaningConfig.robot.batteryCapacity)until=now+1100;
        charging=!!bot?.charging;
        const desired=new Map();
        for(const f of s.placement.items){
            if(!f.deliveryStandId||!shelf(f))continue;
            const token=actionFor(s,f);
            if(token)desired.set(f,token);
        }
        if(bot&&actionFor(s,bot))desired.set(bot,'battery');
        for(const [item,row] of nodes){
            if(desired.get(item)!==row.token){row.el.remove();nodes.delete(item)}
        }
        const show=bot&&(charging||now<until);
        if(!show&&track){track.remove();track=null}
        if(!show&&!desired.size)return;
        const canvas=s.game.canvas, rect=canvas.getBoundingClientRect(),cam=s.cameras.main;
        const origin=cam.getWorldPoint(0,0);
        const sx=cam.zoom*rect.width/s.scale.width,sy=cam.zoom*rect.height/s.scale.height;
        function position(el,item){
            const p=item===bot?bot.position:anchor(item);
            const robotHeight=bot?.art993?.displayHeight??46;
            const x=(p.x-origin.x)*sx,y=(p.y-origin.y+(item===bot?-(robotHeight-24):9))*sy+3;
            el.hidden=x<0||x>rect.width||y<0||y>rect.height;
            
            el.style.left=(rect.left+x)+'px';
            el.style.top=(rect.top+y)+'px';
        }
        for(const [item,token] of desired){
            if(!nodes.has(item)){
                const [file,label]=icons[token.split(':')[0]];
                const el=document.createElement('button');
                el.type='button';el.className='ml-alert991';el.title=label;
                el.setAttribute('aria-label',label);
                el.style.backgroundImage='url("'+(import.meta.env?.BASE_URL??'/')+'assets/signals991/'+file+'")';
                el.addEventListener('click',e=>{
                    e.preventDefault();e.stopPropagation();
                    if(!enabled(s)||nodes.get(item)?.el!==el||e.detail>1)return;
                    activate(s,item,token);update(s.time.now);
                });
                document.body.append(el);nodes.set(item,{el,token});
            }
            position(nodes.get(item).el,item);
        }
        if(show){
            if(!track){
                track=document.createElement('div');track.className='ml-charge991';
                track.setAttribute('role','progressbar');track.setAttribute('aria-label','Şarj');
                track.innerHTML='<span></span><b></b>';document.body.append(track);
            }
            const pct=charging?chargePercent(bot,s.time.now):100;
            track.setAttribute('aria-valuenow',String(pct));
            track.style.setProperty('--fill',pct+'%');
            track.firstChild.textContent=charging?'Şarj oluyor':'Şarj tamamlandı';
            track.lastChild.textContent='%'+pct;
            position(track,bot);
        }
    }
    s.events.on('render',update);
    return ()=>{s.events.off('render',update);clear()};
}
