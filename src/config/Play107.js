// ML10.8

// Rotations are indexed by the ground axes. Some sheets have rear views in reading order.
export function shelf107(sprite,rotation,width,height){
 const r=(rotation%4+4)%4;
 const orientation=width===height?r:((r&2)+Number(width<height));
 let frame=orientation,flip=false;
 if(sprite==='icecek106'){
   frame=[0,1,3,2][orientation];flip=orientation===0;
 }else if(sprite==='golf')frame=[1,0,2,3][orientation];
 else if(!['seafood','sut106','ice107','frame107'].includes(sprite)&&width!==height)frame=[0,1,3,2][orientation];
 return {frame,flip};
}
// videoplayback5 04:27, 12:17, 15:17, 15:42, 25:42. Remaining prices are progression estimates.
export function balance107(f,p){
 const prices={ice107:5000,frame107:35000,bakery:2500,'product:fresh_fruit':2500,books:2500,fruit:5000,icecek106:5000,
  shelf:5000,frozen:5500,sut106:30000,kitap106:27500,et106:30000,
  checkout:450000,checkout998_wood:1125000,checkout998_ivory:675000,
  decor103_49:10000,decor103_52:10000,decor103_53:10000,decor103_54:10000,decor103_56:10000,
  decor103_65:10000,decor103_59:100000,decor103_61:270000};
 for(const [id,d] of Object.entries(f)){
  if(!d.luxuryPoints&&!d.boost10)d.luxuryPoints=Math.max(1,Math.round((d.price||100)/100));
  if(prices[id])d.price=prices[id];
  else if(d.originalSprite&&!d.hiddenReplacement)d.price=Math.round((5000+2500*((d.requiredLevel||1)-1)**1.35)/500)*500;
  else if(d.checkoutModel998)d.price=Math.max(450000,d.price*750);
  else if(d.fun105)d.price=d.width===2?250000:100000;
  else if(d.decor103)d.price=d.width===2?10000:Math.max(1000,d.price*4);
  if(d.originalSprite&&p[id]&&!p[id].productId&&!d.hiddenReplacement){
   const price=({icecek106:12,kitap106:18,sut106:16,et106:22,shelf:10,frozen:15})[id]??Math.round(10+3.2*(d.requiredLevel||1));
   Object.assign(p[id],{sellPrice:price,restockPrice:Math.ceil(price*.55)});
  }
 }
}
export const extraProducts107={
 ice107:{category:'ice107',name:'Dondurma',sellPrice:12,warehouseCapacity:2000,requiredLevel:3,
 offers:[['Rupert',180,136,20,25],['Janice',14400,2916,405,950],['Eric',43200,7680,1000,2210]]},
 frame107:{category:'frame107',name:'Dijital Fotoğraf Çerçevesi',sellPrice:32,warehouseCapacity:1400,requiredLevel:8,
 offers:[['Rupert',240,358,18,30],['Janice',14400,7280,350,1080],['Eric',43200,20320,940,2500]]},
 magazine:{category:'books',name:'Dergi',sellPrice:18,warehouseCapacity:1500,requiredLevel:3,
 offers:[['Janice',120,175,17,20],['Laura',14400,4729,417,1076],['Bernard',43200,12502,988,2351]]},
 games107:{category:'computer',name:'Bilgisayar Oyunları',sellPrice:77,warehouseCapacity:1300,requiredLevel:21,
 offers:[['Rupert',300,956,16,33],['Janice',21600,18632,298,1364],['Eric',86400,54654,838,4742]]}
};
for(const [id,p] of Object.entries(extraProducts107)){
 p.id=id;p.icon=p.name;
 p.suppliers=p.offers.map(([name,duration,cost,quantity,xp])=>({id:name.toLowerCase(),name,duration,cost,quantity,xp}));
}
const listen=['feedback','Müşterilerin görüşlerini al.',2,'customers/four-directions/daily-front-right.png'];
const orders=(id,label,level,art)=>({id:'supply107-'+id,name:label+' 1',requiredLevel:level,
 description:label+' reyonunu kur ve ilk siparişini teslim al.',coins:10000,xp:500,
 steps:[['place',label+' reyonunu yerleştir.',1,art,id],['fill','Sipariş ver ve ürünü reyona yerleştir.',1,'normal-menu/delivery.png',id]]});
export const stories107=[
 {id:'news107',name:'Günlük Gelişmeler 1',requiredLevel:2,description:'Gazeteleri yerleştir ve bir teslimatı hızlandır.',coins:10000,xp:200,
 steps:[['fill','Gazete siparişi ver ve standa yerleştir.',25,'shelves/stationery-0.png','books'],['anyQuick','Siparişi hızlı teslimat kartıyla hızlandır.',1,'classic-cards/quick-delivery-card.png','books']]},
 {id:'list108',name:'Alışveriş Listesi 9',requiredLevel:11,description:'Her evin bir alışveriş listesi var! Peki marketin bu listelerdeki ihtiyaçları karşılayacak kapasiteye sahip mi? İşte sana listede üstü çizilecek bir sipariş!',coins:20000,xp:4000,skip:10,
 steps:[['fill','Şarküteri ürünleri sipariş et ve standa yerleştir.',10,'shelves/et106-0.png','et106']]},
 {id:'list107',name:'Alışveriş Listesi 2',requiredLevel:2,description:'Müşterilerin için içecek stoklarını hazırla.',coins:10000,xp:2000,skip:10,
 steps:[['fill','İçecek siparişi ver ve standa yerleştir.',10,'shelves/icecek106-0.png','icecek106']]},
 {id:'cold2',after:'supply107-ice107',requiredLevel:3,name:'Soğuk Tatlı 2',coins:10000,xp:1000,
 description:'Yaz sıcağı gelmeden ilk parti dondurmaları hazırla.',steps:[['fill','Reyona toplam 20 dondurma yerleştir.',20,'shelves/ice107-0.png','ice107']]},
 {id:'cold3',after:'cold2',requiredLevel:3,name:'Soğuk Tatlı 3',coins:10000,xp:2000,skip:6,
 description:'Stantlarının boş kalmaması için dondurma siparişini hızlı teslimat kartıyla hızlandır.',
 steps:[['fill','Dondurma siparişi ver ve standa yerleştir.',40,'shelves/ice107-0.png','ice107'],['quick','Dondurma siparişinde hızlı teslimat kartı kullan.',1,'classic-cards/quick-delivery-card.png','ice107']]},
 {...orders('ice107','Dondurma',3,'shelves/ice107-0.png'),name:'Soğuk Tatlı 1',description:'Dondurma yaz aylarının favori ürünü! Farklı çeşitler için büyükçe bir dolabı marketine koymayı sakın ihmal etme.'},
 orders('frame107','Dijital Fotoğraf Çerçevesi',8,'shelves/frame107-0.png'),
 {id:'listen107',name:'İyi Dinle!',requiredLevel:1,description:'Müşterilerin ne düşündüğünü öğrenmek için marketteki iki farklı müşteriye dokun.',coins:10000,xp:2000,cards:10,skip:10,steps:[listen]},
 {id:'supply107',name:'Arz - Talep 1',requiredLevel:2,description:'Gözünü dört aç! Manav reyonlarını taze meyve ve sebzelerle doldur.',coins:10000,xp:2000,skip:4,
 steps:[['fill','Meyve siparişi ver ve standa yerleştir.',45,'products/fruit.webp','product:fresh_fruit'],['fill','Sebze siparişi ver ve standa yerleştir.',45,'products/vegetables.webp','fruit']]},
 orders('icecek106','İçecek',2,'shelves/icecek106-0.png'),orders('kitap106','Kitap',4,'shelves/kitap106-0.png'),
 orders('sut106','Süt ve Yumurta',4,'shelves/sut106-0.png'),orders('et106','Et ve Tavuk',5,'shelves/et106-0.png'),
 {id:'friend107',name:'Buyrun Bayan?',requiredLevel:5,description:'Müşterileri dinle ve alışveriş kartıyla bütçelerini artır.',coins:20000,xp:4000,skip:10,
 steps:[[...listen.slice(0,2),3,listen[3]],['cards','İki müşteriye alışveriş kartı ver.',2,'classic-cards/shopper-card.png']]},
 {...orders('computer','Bilgisayar Oyunları',21,'shelves/computer.png'),name:'Oyun Bağımlısı 1',coins:20000,xp:5000,skip:10}
];
export function step107(s,[kind,,target,,type]){
 const stats=s.questSystem.stats107||{};
 const n=kind==='anyQuick'?stats.anyQuick107:kind==='quick'?stats.quick107:kind==='place'?Number(s.placement.items.some(i=>i.type===type)):kind==='fill'?stats[type]:kind==='cards'?s.shopperCardSystem?.totalUsed:stats.feedback;
 return Math.min(target,n||0);
}
export function stock107(scene,item,n){
 const q=scene?.questSystem;
 if(!q||!item||!(n>0))return;
 if(item.type==='books'&&item.productId&&item.productId!=='newspaper')return;
 const stats=q.stats107??={};
 stats[item.type]=(stats[item.type]||0)+n;
}
export function pack107(s){
 if(!s.economy.spendCash(5))return false;
 if(!s.deliveryCardSystem.addCards('product',15)){s.economy.earnCash(5);return false}
 s.saveSystem.save(false);return true;
}
