// İlk sayfa 0:92 ve 3:267. Okunamayan değerler tahminidir.
// Reyon, seviye, jeton, katalog dışı ürünün satış fiyatı
export const rows108=[
 ['bakery',1,2500],['product:fresh_fruit',1,2500],['books',1,2500],
 ['fruit',2,5000],['jar-display',2,5000,10],['icecek106',2,5000,12],
 ['ice107',3,5000],['frozen',3,5500,15],['household',4,17500,16],
 ['shelf',4,20000,17],['kitap106',4,27500,18],['sut106',4,30000,19],
 ['et106',5,30000,22],['musicMovies',5,31000,23],['nuts',5,31500],
 ['toys',6,32500,25],['beauty',7,34000,29],['frame107',8,35000],
 ['apparels',8,37500,34],['strawberry',9,40000,35],['garden',9,42500,36],
 ['kitchenAppliances',10,45000,39],['sports',11,50000,42],
 ['homeImprovement',12,55000,45],['kitchenware',13,60000,48],
 ['shoes',14,70000,51],['electronics',15,80000,55],['accessories',16,90000,58],
 ['homeAppliances',17,100000,62],['musicalInstruments',18,115000,65],
 ['fitness',19,130000,69],['homeEntertainment',20,150000,73],['computer',21,175000],
 ['furniture',22,200000,82],['whiteGoods',23,225000,88],['auto',24,250000,95],
 ['antiques',25,300000,103],['homeLuxury',26,360000,112],
 ['watercrafts',27,425000,122],['exoticItems',28,500000,133],['robots',30,650000,155]
];
const vending=[30000,32500,35000,37500,32500,45000,40000,50000,42500,60000,40000,45000,80000,55000,55000,75000,120000,25000,125000,100000,95000,90000,110000,85000,200000,140000,180000,225000,175000,65000,27500,150000,350000,20000];
export function balance108(f,p,catalog){
 rows108.forEach(([id,level,price,sell],rank108)=>{
  if(!f[id]||!p[id])return;
  Object.assign(f[id],{price,rank108,level,requiredLevel:level});
  const product=p[id];
  Object.assign(product,{rank108,requiredLevel:level});
  const original=catalog[product.productId];
  if(original)original.requiredLevel=level;
  else if(sell)Object.assign(product,{sellPrice:sell,restockPrice:Math.ceil(sell*.55)});
 });
 for(const [id,d] of Object.entries(f)){
  if(d.hiddenReplacement&&p[id])p[id].hiddenReplacement=true;
  if(d.decor103){
   const n=Number(id.slice(9));
   const premium={2:220000,6:125000,59:100000,60:180000,61:270000,66:150000,86:250000,87:300000,88:360000,89:450000,90:270000,93:320000,95:400000,97:500000};
   const accents={1:15000,7:12000,21:12500,28:15000,47:12500,57:25000,58:50000,62:20000,64:35000,68:18000,72:8500,85:15000,96:20000,98:45000,99:60000,100:75000,103:30000,105:90000};
   d.price=premium[n]??accents[n]??d.price;
  }
  if(d.machine10)d.price=vending[Number(id.slice(7))]??d.price;
  if(d.checkoutModel998)d.price=({checkout998_metal:562500,checkout998_walnut:900000,checkout998_glass:1350000,checkout998_gold:1800000})[id]??d.price;
 }
}
