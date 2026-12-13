export const achievements997=[
    ['Daha çok jeton kazan!',[100000,25000000,100000000],s=>s.customerSystem?.totalSales],
    ['Dekorasyona jeton harca!',[500000,2500000,10000000],s=>s.customerSystem?.decorationSpent],
    ['Müşterilere hizmet ver!',[1000,10000,100000],s=>s.customerSystem?.totalServed],
    ['Online sipariş teslim et!',[3,30,300],s=>s.ecommerceSystem?.statistics?.completedOrders],
    ['Reyonlardan ürün sat!',[100,5000,50000],s=>s.customerSystem?.totalProductsSold],
    ['Tedarikçi siparişlerini teslim al!',[10,100,1000],s=>s.delivery?.statistics?.completedOrders],
    ['Koleksiyon takası yap!',[1,10,50],s=>Object.values(s.questSystem?.completedCollections??{}).reduce((sum,n)=>sum+number(n),0)],
    ['Reklam kampanyası tamamla!',[1,10,100],s=>s.advertisingSystem?.statistics?.campaignsCompleted],
    ['Zemini kendin temizle!',[10,100,500],s=>s.cleaningSystem?.manualCleaned],
    ['Temizlik robotuyla zemini temizle!',[10,100,1000],s=>s.cleaningSystem?.robotCleaned],
    ['Online müşterilere ürün sat!',[50,500,5000],s=>s.ecommerceSystem?.statistics?.productsSold],
    ['Marketinin seviyesini yükselt!',[5,10,25],s=>s.economy?.level]
].map(([name,targets,read])=>({name,targets,read}));
function number(n){return Number.isFinite(n)?Math.max(0,Math.floor(n)):0}
export function progress997(scene,{read,targets}){
    const value=number(read(scene));
    const earned=targets.filter(t=>value>=t).length;
    const target=targets[Math.min(earned,targets.length-1)];
    return {value,earned,target,percentage:Math.min(100,100*value/target)};
}
export function page997(n){
    return Math.max(0,Math.min(Math.ceil(achievements997.length/4)-1,Math.trunc(n)||0));
}
