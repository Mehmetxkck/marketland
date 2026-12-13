// ML10.15

const minute=60000;
export const week=7*24*60*minute;
export const boosts={
 cardTree10:['Kart Ağacı',['b04','b05','b06','b07'],30,'cash',8,'Her 30 dakikada bir rastgele müşteri, teslimat veya ürün kartı verir.'],
 cascade10:['Jeton Şelalesi',['b11','b09','b10','b08'],60,'cash',8,'Saatte bir 5.000 jeton verir.'],
 cleaner10:['Temizlik Robotu',['b03','b01','b02','b00'],0,'shopper',100,'Çevrim içi ve çevrim dışı zemini temizler.'],
 hotspot10:['Ünlü Mıknatısı',['b13','b12','b14','b15'],0,'quickDelivery',20,'Market açıkken ünlü müşteri ve hırsız gelme olasılığını iki katına çıkarır.']
};
export const machines=[["Atıştırmalık Otomatı", ["o03", "o00", "o02", "o01"]], ["Kakao Makinesi", ["o06", "o07", "o04", "o05"]], ["Kahve Makinesi", ["o10", "o11", "o09", "o08"]], ["Kola Otomatı", ["o15", "o12", "o13", "o14"]], ["Yeşil Çay Makinesi", ["o17", "o16", "o19", "o18"]], ["Patates Kızartması Makinesi", ["o22", "o23", "o20", "o21"]], ["Süt Otomatı", ["o24", "o25", "o26", "o27"]], ["Enerji İçeceği Otomatı", ["o29", "o28", "o30", "o31"]], ["Patlamış Mısır Makinesi", ["o32", "o33", "o35", "o34"]], ["Çikolata Şelalesi", ["o39", "o36", "o38", "o37"]], ["Meyve Otomatı", ["o40", "o43", "o41", "o42"]], ["Portakal Suyu Makinesi", ["o47", "o44", "o45", "o46"]], ["DVD Kiralama", ["o51", "o48", "o50", "o49"]], ["Espresso Makinesi", ["o52", "o55", "o54", "o53"]], ["Milkshake Otomatı", ["o58", "o59", "o56", "o57"]], ["Burç Makinesi", ["o63", "o60", "o61", "o62"]], ["Bankamatik", ["o64", "o67", "o65", "o66"]], ["Su Sebili", ["o71", "o68", "o69", "o70"]], ["Star Fighters", ["o75", "o72", "o74", "o73"]], ["Bilgi Kiosku", ["o76", "o79", "o78", "o77"]], ["Piyango Makinesi", ["o80", "o81", "o82", "o83"]], ["Jetonlu Oyun Makinesi", ["o86", "o87", "o85", "o84"]], ["Video Oyunları", ["o88", "o91", "o89", "o90"]], ["Telefon Kulübesi", ["o93", "o95", "o94", "o92"]], ["Bilardo Masası", ["o97", "o96", "o99", "o98"]], ["Fotoğraf Kabini", ["o101", "o100", "o102", "o103"]], ["Masaj Koltuğu", ["o107", "o104", "o106", "o105"]], ["Hava Hokeyi", ["o108", "o111", "o109", "o110"]], ["Langırt", ["o115", "o114", "o112", "o113"]], ["Dondurma Otomatı", ["o119", "o116", "o117", "o118"]], ["Jöle Şeker Otomatı", ["o120", "o121", "o122", "o123"]], ["Müzik Kutusu", ["o127", "o124", "o125", "o126"]], ["5D Sinema", ["o128", "o131", "o129", "o130"]], ["Sakız Makinesi", ["o135", "o132", "o134", "o133"]]];
export function register10(furniture,attractions){
 for(const [id,[name,views]] of Object.entries(boosts)){
    furniture[id]={name,views,category:'booster',requiredLevel:20,level:20,price:100000,width:1,height:1,capacity:0,visualHeight:84,icon:'',boost10:true};
 }
 machines.forEach(([name,views],i)=>{
    const big=[24,27,28,32].includes(i);
    const data={...attractions.vendingMachine,category:'coinop',name,views,machine10:true,width:big?2:1,height:big?2:1,visualHeight:big?76:90};
    attractions['auto10_'+i]=furniture['auto10_'+i]=data;
 });
}
export function newState(type,now=Date.now()){
 return {until:now+week,next:now+boosts[type][2]*minute};
}
export function isOn(scene,type,now=Date.now()){
 return !!scene.placement?.items?.some(i=>i.type===type&&i.power10?.until>now);
}
export function action10(item,s,now=Date.now(),rand=Math.random){
 const state=item.power10, [name,,period,currency,cost]=boosts[item.type];
 const shop=s.shopperCardSystem,delivery=s.deliveryCardSystem,eco=s.economy;
 const before={money:eco.money,cash:eco.cash,shopper:shop.amount,...delivery.amounts,...state};
 let msg;
 if(state.until<=now){
    if(currency==='cash'){
        if(!eco.spendCash(cost))return 'Yetersiz nakit.';
    }else if(currency==='shopper'){
        if(!(shop.amount>=cost))return 'Yetersiz müşteri kartı.';
        shop.amount-=cost;
    }else{
        if(!(delivery.amounts.quickDelivery>=cost))return 'Yetersiz teslimat kartı.';
        delivery.amounts.quickDelivery-=cost;
    }
    Object.assign(state,newState(item.type,now));
    msg=name+' 7 günlüğüne şarj edildi.';
 }else{
    if(!period||now<state.next)return 'Cihaz çalışıyor.';
    if(item.type==='cascade10'){
        if(!eco.earn(5000))return 'Jetonlar eklenemedi.';
        msg='+5.000 jeton';
    }else{
        const pick=Math.floor(rand()*3);
        if(!(pick===0?shop.addCards(1):delivery.addCards(pick===1?'quickDelivery':'product',1)))return 'Kart eklenemedi.';
        msg='+1 '+['müşteri kartı','teslimat kartı','ürün kartı'][pick];
    }
    state.next=now+period*minute;
 }
 try{
    if(s.saveSystem.save(false)===false)throw Error('save');
 }catch{
    eco.money=before.money;eco.cash=before.cash;shop.amount=before.shopper;
    for(const k of ['product','quickDelivery'])delivery.amounts[k]=before[k];
    state.until=before.until;state.next=before.next;
    msg='Kayıt başarısız. İşlem geri alındı.';
 }
 shop.ui?.refresh();delivery.ui?.refresh();eco.updateUI?.();
 return msg;
}
export function clean10(s,now=Date.now(),last=now){
 const cleaner=s.cleaningSystem;
 if(!cleaner?.dirt?.length)return 0;
 const end=Math.max(0,...s.placement.items.filter(i=>i.type==='cleaner10').map(i=>i.power10?.until||0));
 if(!end||end<=last)return 0;
 const available=Math.min(now,end)-last;
 const amount=last===now?1:Math.floor(available/4000);
 let count=0;
 for(const dirt of cleaner.dirt.slice(0,amount)){
    if(dirt.active){cleaner.cleanDirt(dirt,'robot');count++}
 }
 return count;
}
