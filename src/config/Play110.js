// User-provided catalog. Columns: key, name, cost, luxury, retail, capacity.
// Fruit capacity is the only inferred cell in this list.
export const wiki110={
 'Giyim':[[53,'Gömlek',100000,25,32,1800],[99,'Pantolon',72500,25,45,1000],[101,'Bebek Giyimi',225000,26,84,1200]],
 'Kozmetik':[[103,'El Bakımı',120000,53,39,1100],[113,'Cilt Bakımı',145000,53,41,1600],[107,'Makyaj',185000,55,56,1400],['beauty','Parfüm',265000,57,86,1200],[105,'Saç Bakımı',130000,53,35,1700]],
 'Kitap ve Yayın':[['books','Gazete',5000,33,5,2500],[31,'Dergi',35000,26,18,1500],['kitap106','Kitap',55000,51,18,2200],[35,'Çocuk Kitabı',70000,25,27,1900]],
 'Soğuk Gıda':[['ice107','Dondurma',10000,53,8,3100],['sut106','Süt ve Yumurta',20000,50,9,3000],[23,'Dondurulmuş Gıda',50000,52,20,1400],['et106','Et ve Tavuk',60000,51,19,2200]],
 'Bahçe':[[27,'Mandalina',155000,25,55,1400]],
 'Market':[['icecek106','İçecek',10000,52,6,3500],['toys','Atıştırmalık',10000,52,7,2200],[1,'Tahıl',40000,52,16,3600],['jar-display','Konserve',100000,52,31,1800]],
 'Ev İhtiyaçları':[[117,'Deterjan',10000,51,8,3100],[109,'Kadın Hijyen Ürünleri',60000,52,22,1400],['household','Havlu ve Mendil',85000,52,26,1900]],
 'Mutfak Aletleri':[[11,'Su Isıtıcısı',100000,55,59,2100],[12,'Elektrikli Izgara',285000,57,89,1200]],
 'Müzik ve Film':[[14,'Film',60000,25,21,2100],[16,'Müzik Albümü',90000,25,29,1200],[3,'Yazılım',145000,26,55,1400],['computer','Bilgisayar Oyunu',200000,26,77,1300]],
 'Manav ve Fırın':[['bakery','Ekmek',5000,33,6,2300],['product:fresh_fruit','Meyve',5000,33,5,2500],['fruit','Sebze',10000,29,9,3000],['nuts','Kuruyemiş',25000,26,15,2400]],
 'Oyuncak':[[7,'Oyuncak Bebek',130000,116,33,2700],[133,'Pelüş Oyuncak',320000,126,83,1200]]
};
export const key110=id=>typeof id==='number'?'stand109_'+id:id;
// Remaining products grouped by the value and scale of comparable shelves.
const groups=[
 ['Market','shelf',1],['Soğuk Gıda','frozen',1],['Manav ve Fırın','strawberry 39 43 51 69',1],['Bahçe','41 garden 80',1],
 ['Giyim','apparels shoes accessories 38 45 47 49 83 89 90 97',1],
 ['Oyuncak','92 132',1.25],
 ['Ev İhtiyaçları','115 homeImprovement',1],
 ['Müzik ve Film','musicMovies 5 frame107 62 118 125',.96],
 ['Mutfak Aletleri','kitchenAppliances kitchenware homeAppliances 54 56 57 65 66 67 71 72 130',1],
 ['Spor ve Müzik','sports musicalInstruments 74 76 78 82 85 87 96',1.1],
 ['Ev ve Teknoloji','homeEntertainment furniture 60 61 63 119 120 124 126 128 129',1.09]
];
const curve=[[5,5000,2500],[8,10000,3100],[15,25000,2400],[20,55000,2000],[30,95000,1800],[40,135000,1600],[55,155000,1400],[77,200000,1300],[89,285000,1200],[110,365000,1100]];
function interpolate(v,i){
 let n=1;while(n<curve.length-1&&curve[n][0]<v)n++;
 const a=curve[n-1],b=curve[n];
 return a[i]+(b[i]-a[i])*(v-a[0])/(b[0]-a[0]);
}
// Estimated unit prices by close substitutes. Preserve catalog prices for pre-existing named contracts.
const retail={
 shelf:18,frozen:22,musicMovies:26,apparels:39,garden:42,kitchenAppliances:64,
 sports:55,homeImprovement:34,kitchenware:52,shoes:44,accessories:36,homeAppliances:48,
 musicalInstruments:72,homeEntertainment:88,furniture:81,strawberry:24,frame107:32,
 5:23,38:29,39:17,41:32,43:8,45:73,49:49,51:21,54:84,56:76,57:54,
 60:68,61:75,62:48,63:79,65:53,66:68,67:82,69:9,71:92,72:97,74:27,78:47,
 80:39,82:49,83:56,85:71,87:108,89:48,90:59,92:42,96:81,97:52,115:24,
 118:41,119:53,124:94,125:72,126:65,128:90,129:69,130:45,132:38
};
export function apply110(f,p,c){
 const known=new Map();
 for(const [group,rows] of Object.entries(wiki110))for(const [id,name,price,lux,sell,cap] of rows)
  known.set(key110(id),{group,name,price,lux,sell,cap});
 for(const [k,d] of Object.entries(f)){
  const product=p[k];
  if(!product||d.hiddenReplacement||!d.originalSprite)continue;
  const fixed=known.get(k);
  const [group,,factor]=groups.find(([,keys])=>keys.split(' ').some(t=>t===k||'stand109_'+t===k))||['Genel',null,1];
  const sell=fixed?.sell??retail[k.replace('stand109_','')]??product.sellPrice;
  const price=fixed?.price??Math.round(interpolate(sell,1)*factor/2500)*2500;
  const cap=fixed?.cap??Math.round(interpolate(sell,2)/100)*100;
  const lux=fixed?.lux??Math.round((group==='Oyuncak'?110:d.width*d.height===1?24:49)+sell/12);
  if(fixed){d.name=fixed.name+' Reyonu';product.name=fixed.name}
  Object.assign(d,{price,capacity:cap,luxuryPoints:lux,department110:fixed?.group??group,startsEmpty:true});
  Object.assign(product,{sellPrice:sell,restockPrice:Math.ceil(sell*.65)});
  const orig=c[product.productId];
  if(orig){orig.sellPrice=sell;continue}
  // Small, medium and bulk deliveries. Costs are final amounts before mastery bonuses.
  const rows=k==='stand109_11'?[['Janice',3600,3380,80],['Laura',43200,20818,502],['Bernard',172800,61556,1412]]:
   [['Rupert',240,0,Math.max(18,Math.round(cap*.012))],['Laura',43200,0,Math.round(cap*.24)],['Bernard',172800,0,Math.round(cap*.67)]];
  if(k==='stand109_99'){rows[0]=['Rupert',240,538,18];rows[1][4]=30;rows[2][4]=34}
  product.suppliers=rows.map(([name,duration,amount,quantity,unlock107],i)=>({
    id:name.toLowerCase(),name,duration,quantity,unlock107,final110:true,
    cost:amount||Math.round(sell*quantity*[.72,.69,.65][i]),xp:Math.max(1,Math.round(quantity*(1+i*.25)))
  }));
  if(k==='stand109_11')d.level=d.requiredLevel=product.requiredLevel=25;
 }
}
