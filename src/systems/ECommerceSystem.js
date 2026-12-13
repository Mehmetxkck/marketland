import {ECommerceConfig} from '../config/ECommerceConfig.js';
import {ProductData,getProduct} from '../data/ProductData.js';
import {FurnitureData} from '../data/FurnitureData.js';
import {choose,expire,start,deliver,award,restore,quest} from './Goals994.js';
import {open993} from '../visuals/Online993.js';

export default class ECommerceSystem{
    constructor(scene){
        this.scene=scene;this.placement=scene.placement;this.inventory=scene.inventory;this.economy=scene.economy;
        this.nextOrderId=1;
        this.statistics={generatedOrders:0,completedOrders:0,expiredOrders:0,rejectedOrders:0,productsSold:0,totalRevenue:0};
        FurnitureData.ecommerce={...ECommerceConfig.machine,hiddenReplacement:true};
        this.ui={refresh:()=>{},close:()=>this.dialog993?.close(),toggle:()=>this.open()};
        scene.time.addEvent({delay:250,loop:true,callback:()=>this.update()});
        scene.events.on('render',this.pin,this);
        scene.events.once('shutdown',()=>{scene.events.off('render',this.pin,this);this.arrow?.remove();this.badge?.remove();this.ui.close()});
    }
    getMachines(){return this.placement.items.filter(f=>f.type==='ecommerce'&&f.active)}
    getMachineCount(){return this.getMachines().length}
    canBuyMachine(){return false}
    buyMachine(){this.scene.showMessage('Kiosku 10. seviye görevinden alabilirsin.');return false}
    getStatistics(){return {...this.statistics}}
    open(){const m=this.getMachines()[0];if(m)open993(this,m)}
    make(type){
        const p=getProduct(type);if(!p)return null;
        const c=ECommerceConfig.orders,quantity=c.minimumQuantity+Math.floor(Math.random()*(1+c.maximumQuantity-c.minimumQuantity));
        const unitPrice=Math.ceil(p.sellPrice*c.priceMultiplier);
        return {id:this.nextOrderId++,type,quantity,unitPrice,revenue:quantity*unitPrice,xp:quantity*c.xpPerProduct,createdAt:this.scene.time.now};
    }
    activate(m){
        const s=this.scene;
        if(!m||m!==this.getMachines()[0]||m.orders.length||s.buildSystem.active||s.buildSystem.pending)return;
        const st=this.statistics;
        if(st.queue994?.length){
            m.orders=[];
            for(const old of [...st.queue994]){
                if(m.orders.length===3)break;
                if(!m.orders.some(o=>o.type===old.type)){
                    m.orders.push(old);st.queue994.splice(st.queue994.indexOf(old),1);
                }
            }
            st.end994=Date.now()+86400000;
            const used=new Set(m.orders.map(o=>o.type));
            for(const t of Object.keys(ProductData)){
                if(m.orders.length===3)break;
                if(!used.has(t)&&FurnitureData[t]?.capacity>0&&!FurnitureData[t].hiddenReplacement&&(FurnitureData[t].requiredLevel??1)<=this.economy.level){
                    const o=this.make(t);
                    if(o)m.orders.push({...o,status:'pending',readyAt:null});
                }
            }
            for(const o of m.orders)o.expiresAt=s.time.now+86400000;
        }else{
            const keys=Object.keys(ProductData).filter(t=>{
                const d=FurnitureData[t],p=getProduct(t);
                return d?.capacity>0&&!d.hiddenReplacement&&(d.requiredLevel??1)<=this.economy.level&&
                    Number.isFinite(p?.sellPrice)&&this.inventory.isValidProduct(t);
            });
            const available=new Set(this.placement.items.filter(f=>f.data?.capacity>0).map(f=>this.inventory.getFurnitureStorageKey(f)));
            if(!start(this,m,choose(keys,available)))return s.showMessage('Üç uygun reyon gerekli.');
        }
        this.arrow.hidden=true;s.saveSystem.save(false);this.open();
    }
    update(){
        const s=this.scene,m=this.getMachines()[0];
        if(!s.saveSystem||s.saveSystem.loading)return;
        if(m&&expire(this,m)){s.saveSystem.save(false);s.showMessage('Süre doldu. Yeni hedefler için mavi oka tıkla.')}
        const ready=this.economy.level>=10&&!m&&!s.furnitureInventory.has('ecommerce')&&!s.questSystem.claimedQuests.has(quest);
        if(ready&&!this.badge){
            const b=this.badge=document.createElement('button');
            b.id='kioskQuest994';b.textContent='10. Seviye · Kiosk ödülünü al';
            b.onclick=()=>{if(s.questSystem.claimQuest(quest)){b.remove();this.badge=null}};
            document.body.append(b);
        }
        if(this.badge)this.badge.hidden=!ready||s.buildSystem.active||s.buildSystem.pending;
    }
    pin(){
        const s=this.scene,m=this.getMachines()[0];
        if(!m||m.orders.length||s.buildSystem.active||s.buildSystem.pending||s.placement.selectedType||s.shopperCardSystem?.active||s.deliveryCardSystem?.activeCard||s.classicWarehouseUI?.pickKey){
            if(this.arrow)this.arrow.hidden=true;return;
        }
        if(!this.arrow){
            const b=this.arrow=document.createElement('button');b.id='kioskArrow994';
            b.title='24 saatlik online siparişleri başlat';b.setAttribute('aria-label',b.title);
            b.style.backgroundImage='url("'+import.meta.env.BASE_URL+'assets/signals991/2_yesil_asagi_ok.png")';
            b.onclick=()=>this.activate(this.getMachines()[0]);document.body.append(b);
        }
        const cam=s.cameras.main,origin=cam.getWorldPoint(0,0),r=s.game.canvas.getBoundingClientRect(),p=m.kiosk993;
        const x=(p.x-origin.x)*cam.zoom*r.width/s.scale.width,y=(p.y-p.displayHeight*.82-origin.y)*cam.zoom*r.height/s.scale.height;
        this.arrow.hidden=x<0||x>r.width||y<0||y>r.height;
        this.arrow.style.left=r.left+x+'px';this.arrow.style.top=r.top+y+'px';
    }
    restore994(){restore(this)}
    send(m,id){const ok=deliver(this,m,id);if(ok)this.scene.saveSystem.save(false);return ok}
    reward(k){const msg=award(this,k);if(msg)this.scene.saveSystem.save(false);return msg}
}
