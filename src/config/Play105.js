export const rules105={stepMs:340,bonus:.10,hours:9,useCoins:12,useXP:2,chargeCoins:35,chargeXP:5,luxury:180};
export const titles105={daily:'Günlük Alışverişçi',student:'Öğrenci',sporty:'Sporcu',fashionista:'Moda Tutkunu',homelover:'Ev Tutkunu',tourist:'Turist',clubber:'Gece Kuşu',geek:'Teknoloji Tutkunu',hobbyist:'Koleksiyoncu',celebrity:'Ünlü',tycoon:'İş İnsanı',royal:'Kraliyet Üyesi'};
export function registerFun105(f,a,d){
 const r=rules105;
 for(const [key,row] of Object.entries(f)){
  if(!row.decor103||row.category!=='attractions')continue;
  const item={...row,category:'attraction',fun105:true,icon:'',chargeDuration:r.hours*3600000,
    useTime:1650,budgetBonus:r.bonus,chargeReward:r.chargeCoins,xp:r.chargeXP,
    luxuryPoints:Math.max(r.luxury,row.luxuryPoints*4)};
  a[key]=f[key]=item;
  d[key].luxuryPoints=item.luxuryPoints;
 }
}
export function enjoy105(sys,c,i){
 if(!c.active||!i.active||i.getRemainingCharge()<=0||c.used105)return 0;
 const bonus=Math.max(1,Math.floor(c.budget*i.data.budgetBonus));
 c.budget+=bonus;c.used105=bonus;
 const coins=i.data.useReward??rules105.useCoins;
 sys.economy.earn(coins);sys.economy.addXP(rules105.useXP);
 i.totalRevenue+=coins;sys.totalRevenue+=coins;
 return bonus;
}
export function points105(data,item){
 const n=data?.luxuryPoints??item.data?.luxuryPoints;
 if(n>0)return n;
 return item.data?.boost10?150:item.data?.currency==='cash'?80:Math.max(1,Math.round((item.data?.price||100)/100));
}
export function route105(start,targets,w,h,blocked){
 const key=(x,y)=>y*w+x, end=new Set(targets.map(d=>key(d.gridX,d.gridY)));
 const open=[{...start}],seen=new Set([key(start.x,start.y)]);
 for(let k=0;k<open.length;k++){
  let p=open[k];
  if(end.has(key(p.x,p.y))){
   const path=[];
   while(p){path.push({x:p.x,y:p.y});p=p.parent}
   return path.reverse();
  }
  for(const [x,y] of [[p.x-1,p.y],[p.x+1,p.y],[p.x,p.y-1],[p.x,p.y+1]]){
   if(x<0||y<0||x>=w||y>=h||seen.has(key(x,y))||blocked(x,y))continue;
   seen.add(key(x,y));open.push({x,y,parent:p});
  }
 }
 return [];
}
