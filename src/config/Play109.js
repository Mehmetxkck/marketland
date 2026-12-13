// ML10.15

// sheet, empty sheet, label, unlock level, estimated retail price, optional existing key, small footprint
export const stands109=[
[1,2,'Paketli Gıda',2,10],[3,4,'Kırtasiye Malzemeleri',3,13,0,1],[5,6,'Fotoğraf Albümü',6,24,0,1],
[7,8,'Bez Bebek',6,24,0,1],[9,10,'Kavanoz Ürünleri',2,10,'jar-display'],
[11,13,'Su Isıtıcısı',10,39],[12,13,'Tost Makinesi',10,41],
[14,15,'Film',5,23,0,1],[16,2,'Müzik Albümü',5,23,0,1],[17,18,'Masa Oyunları',6,25,'toys'],
[19,20,'Dondurma',3,12,'ice107'],[21,22,'Süt ve Yumurta',4,19,'sut106'],
[23,24,'Dondurulmuş Gıda',4,18],[25,26,'Et ve Tavuk',5,22,'et106'],
[27,28,'Narenciye',3,12,0,1],[29,30,'Gazete',1,5,'books',1],[31,32,'Dergi',3,18,0,1],
[33,34,'Kitap',4,18,'kitap106'],[35,36,'Kartpostal',2,10,0,1],[37,18,'Parfüm',7,29,'beauty'],
[38,102,'Tişört',8,32,0,1],[39,40,'Karpuz',3,13,0,1],[41,42,'Ayçiçeği',4,16,0,1],
[43,44,'Simit',2,9,0,1],[45,46,'Takım Elbise',13,50],[47,48,'Şapka',9,32,'accessories',1],
[49,50,'Güneş Gözlüğü',10,40,0,1],[51,52,'Pasta',4,17,0,1],[53,102,'Yağmurluk',9,35,0,1],
[54,59,'Bulaşık Makinesi',22,82,0,1],[56,58,'Klima',19,68],[57,58,'Elektrikli Isıtıcı',16,58],
[60,55,'Fotoğraf Makinesi',16,60],[61,64,'Tablet',20,72],[62,64,'Müzik Çalar',14,50],[63,64,'Cep Telefonu',18,66],
[65,55,'Blender',11,42],[66,55,'Mikrodalga Fırın',13,48],[67,59,'Fırın',18,66,0,1],
[69,70,'Baget Ekmek',3,12],[71,73,'Çamaşır Makinesi',23,88,0,1],[72,73,'Buzdolabı',23,90,0,1],
[74,75,'Spor Topları',8,30,0,1],[76,77,'Bahçe Malzemeleri',9,36,'garden',1],[78,79,'Kaykay',11,43],
[80,70,'Bahçe Aletleri',9,36],[81,70,'Boya',12,45,'homeImprovement'],[82,68,'Tenis Raketi',11,42,0,1],
[83,84,'Topuklu Ayakkabı',14,52],[85,86,'Saksafon',18,65,0,1],[87,88,'Kuyruklu Piyano',25,103,0,1],
[89,91,'Klasik Ayakkabı',14,51],[90,91,'Çizme',15,54],[92,93,'Oyuncak Seti',7,28,0,1],
[94,95,'Gitar',18,65,'musicalInstruments'],[96,86,'Viyolonsel',19,70,0,1],[97,91,'Bot',14,53],
[99,100,'Palto',12,46,0,1],[101,102,'Elbise',10,38,0,1],
[103,104,'Oje',6,24],[105,106,'Şampuan',5,20],[107,108,'Ruj',7,28],[109,110,'Mendil',3,13],
[111,112,'Kâğıt Havlu',4,16,'household'],[113,114,'Kişisel Bakım',6,25],
[115,116,'Havlu',6,25],[117,106,'Deterjan',5,20],[118,122,'Kulaklık',12,46],
[119,121,'Hoparlör',14,51],[120,121,'Televizyon',20,73,'homeEntertainment'],[123,121,'Bilgisayar',21,77,'computer'],
[124,121,'Dizüstü Bilgisayar',22,82],[125,127,'Oyun Konsolu',19,69],[126,127,'Yazıcı',17,62],
[128,127,'Ev Sinema Sistemi',21,78],[129,127,'Müzik Sistemi',17,63],[130,98,'Ütü',10,38],
[132,0,'Palyaço',6,24,0,1],[133,131,'Pelüş Ayı',6,25,0,1]
];
export const standKey109=row=>row[5]||'stand109_'+row[0];
export const art109=(n,r=0)=>'assets/stands109/s'+n+'-'+r+'.webp';
export function apply109(f,p){
 for(const id of ['fitness','whiteGoods','auto','antiques','homeLuxury','watercrafts','exoticItems','robots','electronics','coffee','snacks','clock','wallLamp']){
  for(const d of [f[id],p[id]])if(d)d.hiddenReplacement=true;
 }
 f.shelf.name='Zeytinyağı Reyonu';p.shelf.name='Zeytinyağı';
 for(const row of stands109){
  const [sheet,empty,name,level,sell,id,small]=row,k=standKey109(row);
  if(!id){f[k]={color:0x8ba9b5,capacity:20,visualHeight:80,originalCategory:true,expandedCatalog:true,level,icon:''};p[k]={xp:Math.max(3,level),deliveryTime:15+3*level,suppliers:p.shelf.suppliers,originalCategory:true,icon:''}}
  const a=f[k],b=p[k];
  if(!a||!b)throw Error('Eksik reyon '+k);
  a.originalSprite=b.originalSprite='stand109-'+sheet;
  Object.assign(a,{sheet109:sheet,empty109:empty,startsEmpty:!!empty,name:name+' Reyonu'});
  Object.assign(b,{sheet109:sheet,name});
  if(small)Object.assign(a,{width:1,height:1});
  if(id)continue;
  const price=Math.round((level<=2?5000:level===3?7500:level<=8?5000*level:40000*Math.pow(1.14,level-8))/500)*500;
  Object.assign(a,{price,width:small?1:2,height:1,requiredLevel:level,luxuryPoints:Math.ceil(price/1000)});
  Object.assign(b,{requiredLevel:level,sellPrice:sell,restockPrice:Math.ceil(sell*.55)});
 }
}

// Bit per frame where the base projects on the opposite grid axis.
export const turn109={1: 14, 9: 7, 10: 6, 11: 3, 12: 2, 13: 3, 17: 6, 23: 4, 24: 4, 55: 3, 57: 15, 58: 15, 60: 2, 61: 14, 62: 4, 63: 2, 64: 2, 65: 2, 66: 14, 69: 2, 70: 2, 78: 14, 79: 14, 80: 7, 81: 3, 82: 9, 84: 3, 85: 15, 86: 15, 90: 12, 91: 4, 94: 11, 95: 11, 96: 3, 97: 4, 98: 14, 107: 4, 108: 4, 113: 4, 114: 4, 115: 4, 116: 4, 117: 14, 118: 12, 122: 15, 130: 3};
