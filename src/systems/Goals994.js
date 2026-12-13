// ML10.2

export const day=86400000;
export const quest='kiosk994';
export function choose(products,available,random=Math.random){
    const pool=[...new Set(products)];
    for(let i=pool.length-1;i>0;i--){
        const j=Math.floor(random()*(i+1));
        [pool[i],pool[j]]=[pool[j],pool[i]];
    }
    return pool.sort((a,b)=>Number(available.has(b))-Number(available.has(a))).slice(0,3);
}
export function expire(sys,m,now=Date.now()){
    if(!m.orders.length||!sys.statistics.end994||now<sys.statistics.end994)return false;
    sys.statistics.expiredOrders+=m.orders.filter(o=>o.status==='pending').length;
    const credits=m.orders.filter(o=>o.prepaid994&&o.status==='pending');
    if(credits.length)sys.statistics.queue994=[...(sys.statistics.queue994??[]),...credits];
    m.orders=[];sys.statistics.end994=0;
    return true;
}
export function start(sys,m,types,now=Date.now()){
    if(!m?.active||sys.getMachines()[0]!==m||m.orders.length||new Set(types).size!==3||types.length!==3)return false;
    const orders=types.map(t=>sys.make(t));
    if(orders.some(o=>!o))return false;
    sys.statistics.version994=1;sys.statistics.end994=now+day;
    m.orders=orders.map(o=>({...o,status:'pending',expiresAt:sys.scene.time.now+day,readyAt:null}));
    sys.statistics.generatedOrders+=3;
    return true;
}
export function deliver(sys,m,id,now=Date.now()){
    if(!m?.active||sys.getMachines()[0]!==m||!sys.statistics.end994||now>=sys.statistics.end994)return false;
    const o=m.orders.find(o=>o.id===id);
    if(!o||o.status!=='pending'||!Number.isSafeInteger(o.quantity)||o.quantity<=0)return false;
    o.status='processing';
    if(!o.prepaid994&&!sys.inventory.removeStock(o.type,o.quantity)){o.status='pending';return false}
    o.status='done';
    const stats=sys.statistics;
    stats.completedOrders++;stats.productsSold+=o.quantity;stats.totalRevenue+=o.revenue;
    m.completedOrders++;m.totalSales+=o.revenue;
    if(m.orders.every(row=>row.status==='done')){m.orders=[];stats.end994=0}
    sys.economy.earn(o.revenue);sys.economy.addXP(o.xp);
    return true;
}
export {award} from './Rewards102.js';
export function restore(sys,now=Date.now()){
    const s=sys.scene,st=sys.statistics,bag=s.furnitureInventory;
    const [m,...extra]=sys.getMachines();
    const count=bag.getQuantity('ecommerce');
    const excess=extra.length+Math.max(0,count-(m?0:1));
    if(m||count)s.questSystem.claimedQuests.add(quest);
    if(count>(m?0:1))bag.remove('ecommerce',count-(m?0:1));
    if(!m){st.version994=1;return}
    for(const old of extra){
        m.orders.push(...old.orders);m.completedOrders+=old.completedOrders;m.totalSales+=old.totalSales;
        sys.placement.items=sys.placement.items.filter(f=>f!==old);old.destroy();
    }
    if(excess)sys.economy.earn(2500*excess);
    if(st.version994!==1){
        st.version994=1;
        const old=m.orders;
        m.orders=[];
        st.queue994=old.map(o=>({...o,prepaid994:['preparing','ready'].includes(o.status),status:'pending',readyAt:null}));
        st.end994=0;

    }
    expire(sys,m,now);
}


