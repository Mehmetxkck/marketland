// ML10.7

export function available106(system,config,level){
 const rows=[];
 for(const daily of [false,true]){
  const claimed=daily?system.claimedDaily:system.claimedQuests;
  for(const q of daily?config.dailyQuests:config.quests){
   const min=q.requiredLevel??q.level??(['kiosk994','online'].includes(q.id)?10:1);
   if(level<min||claimed.has(q.id)||(q.after&&!claimed.has(q.after)))continue;
   if(q.id==='kiosk994'&&(system.scene.ecommerceSystem?.getMachineCount()||system.scene.furnitureInventory?.has('ecommerce')))continue;
   rows.push({q,daily});
  }
 }
 if(rows.length<3){
  const metrics=system.getMetrics();
  for(const [metric,n,name,text] of [['customers',20,'Mahallenin Favorisi','müşteriye hizmet ver'],['products',50,'Dolu Sepetler','ürün sat'],['sales',2000,'Kasa Bereketi','jeton ciroya ulaş']]){
   const prefix='extra106-'+metric+'-';
   let goal=system.extra106?.[metric];
   if(!goal||system.claimedQuests.has(prefix+goal)){
    goal=(Math.floor(metrics[metric]/n)+1)*n;
    while(system.claimedQuests.has(prefix+goal))goal+=n;
    (system.extra106??={})[metric]=goal;
   }
   rows.push({extra:true,daily:false,q:{id:prefix+goal,name,description:'Toplam '+goal.toLocaleString('tr-TR')+' '+text+'.',metric,target:goal,coins:250,xp:25}});
  }
 }
 return rows;
}
export function ring106(seconds,duration){
 return duration>0?Math.min(1,Math.max(0,seconds/duration)):0;
}
