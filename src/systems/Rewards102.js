// Each milestone is claimed once, in order.
export const rewards102=[
[3,'coins',15000],[6,'shopper',30],[12,'xp',3000],[20,'ticket'],
[25,'delivery',30],[32,'shopper',60],[43,'product',60],[60,'jelly'],
[66,'shopper',60],[72,'product',30],[84,'xp',6000],[100,'horoscope'],
[109,'xp',4500],[118,'delivery',45],[133,'coins',75000],[160,'sign'],
[169,'shopper',90],[178,'xp',4500],[193,'delivery',75],[220,'charger'],
[229,'coins',45000],[238,'delivery',45],[253,'product',75],[280,'perfume'],
[289,'shopper',90],[297,'coins',45000],[313,'xp',7500],[340,'map'],
[352,'product',60],[364,'shopper',120],[392,'coins',120000],[440,'lottery'],
[452,'shopper',120],[463,'xp',6000],[492,'delivery',120],[540,'survey'],
[551,'delivery',60],[564,'coins',60000],[592,'product',120],[640,'arcade'],
[652,'coins',60000],[664,'delivery',60],[692,'xp',12000],[740,'basket'],
[752,'shopper',120],[764,'delivery',60],[792,'product',120],[840,'lisa']
];
export const prizes102={
 ticket:['Bilet Makinesi',16],jelly:['Jöle Şeker Makinesi',30],horoscope:['Burç Makinesi',15],
 sign:['Dijital Tabela',18],charger:['Telefon Şarj İstasyonu',23],perfume:['Parfüm Otomatı',14],
 map:['Harita Kiosku',19],lottery:['Piyango Makinesi',20],survey:['Anket Makinesi',16],
 arcade:['Atari Makinesi',18],basket:['Gurme Sepeti',10],lisa:['Lisa Hologramı',19]
};
export function installPrizes102(furniture,attractions){
 for(const [key,[name,index]] of Object.entries(prizes102)){
    const type='prize102_'+key;
    const views=key==='lisa'?Array(4).fill('lisa102'):key==='sign'?['b13','b12','b14','b15']:attractions['auto10_'+index].views;
    furniture[type]=attractions[type]={...attractions['auto10_'+index],views,name,hiddenReplacement:true,prize102:true};
 }
}
export function award(sys,k){
 const st=sys.statistics,r=rewards102[k-1];
 if(!Number.isSafeInteger(k)||!r||k!==(st.gift993??0)+1||st.completedOrders<r[0])return '';
 const [,kind,n]=r,s=sys.scene;
 const labels={coins:'jeton',xp:'XP',shopper:'müşteri kartı',delivery:'teslimat kartı',product:'ürün kartı'};
 st.gift993=k;
 const granted=kind==='coins'?sys.economy.earn(n):kind==='xp'?sys.economy.addXP(n):
 kind==='shopper'?s.shopperCardSystem.addCards(n):
 kind==='delivery'||kind==='product'?s.deliveryCardSystem.addCards(kind==='delivery'?'quickDelivery':'product',n):
 s.furnitureInventory.add('prize102_'+kind);
 if(granted===false){st.gift993=k-1;return ''}
 return n?n.toLocaleString('tr-TR')+' '+labels[kind]:prizes102[kind][0]+' envantere eklendi.';
}
