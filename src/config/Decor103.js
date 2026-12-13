// ML10.7

// ML10.4

const names=`Çiçekli Dal|Plazma Küresi|Yılbaşı Şöminesi|Kırmızı Mumlar|Noel Topları|Kar Küresi|Yaprak Geyik|Sokak Saati|Beyaz Vazolar|Saksı Palmiyesi
Beyaz Damarlı Bitki|Oval Çalı|Zemin Spotları|Gülen Balkabağı|Kızgın Balkabağı|Şaşkın Balkabağı|Hasat Sepeti|Futbol Topu Sepeti|Kuru Dal|Meşe Sehpa
Kare Sehpa|Çiçekli Konsol|Ahşap Ayna|İnce Ayna|Boy Aynası|Oval Ayna|Girilmez Tabelası|Sigara İçilmez|Ahşap Dolap|Fotoğraf Yasak
Yiyecek Yasak|İçecek Yasak|Gri Geri Dönüşüm Kutusu|Yeşil Geri Dönüşüm Kutusu|Islak Zemin|Telefon Yasak|Küre Lambader|Klasik Lambader|Taksi Durağı|İndirim Bayrağı
Yangın Söndürücü|Lisa Figürü|Terzi Mankeni|Siyah Sandalye|Mavi Koltuk|Çiçekli Fener|Bordo Koltuk|İkili Bekleme Koltuğu|Tel Bariyer|Kadife Şerit
Ahşap Bariyer|Boru Bariyer|Kıvrımlı Bariyer|İnce Korkuluk|Ahşap Korkuluk|Modern Sandalye|Sıra Şeridi|Güvenlik Kapısı|Gümüş Hoparlör|Ahşap Hoparlör
Uzun Beyaz Hoparlör|Kule Hoparlör|Emanet Dolabı|Bilgi Panosu|Dijital Pano|Cam Bölme|Müzik Kutusu|Telefon Sütunu|Mavi Çam|Sonbahar Ağacı
Saksı Ağacı|Salon Palmiyesi|Bonsai|Tropik Bitki|Atatürk Çiçeği|Kuş Figürü|Bambu|İkiz Palmiye|Kırmızı Dal|Kızıl Ağaç
Spiral Çalı|İkiz Çalı|Ahşap Bank|Dal Demeti|İnce Palmiye|Çiçekli Bank|Danışma Maketi|Film Panosu|Yılbaşı Ağacı|Lisa Hologramı
Mavi Bilgi Terminali|Sıcak Nokta Tabelası|Mavi Tabela|Bankamatik Maketi|Elf Figürü|Akvaryum|Hediye Arabası|Golf Arabası|Altın Kazanı|Hazine Sandığı
Yunus Çeşmesi|Yonca Şapkası|Şeritli Çalı|Işıklı Ağaç|Baharat Çuvalları|Mini Golf`.split(/[|\n]/);
export const decor103=names.map((name,n)=>{
 const key='decor103_'+n;
 const wide=[2,12,21,47,48,49,50,51,52,53,54,56,65,82,85,86,87,95,96,97,99].includes(n);
 const big=[68,88,100,103,105].includes(n);
 const price=big?3500:wide?1500:[4,8,13,14,15,26,27,29,30,31,35,40].includes(n)?250:750;
 return {key,name,price,views:Array(4).fill(key),width:wide||big?2:1,height:big?2:1,
 decor103:true,category:[2,6,59,60,61,66,86,87,88,89,90,93,95,97].includes(n)?'attractions':'decoration',requiredLevel:1,capacity:0,visualHeight:75,color:0x96bcc5,
 luxuryPoints:price/50,maxHeight:[0,2,7,23,24,25,28,36,37,39,45,61,62,65,68,71,77,79,88,103].includes(n)?132:95};
});
export function register103(f,d){
 for(const row of decor103){
  f[row.key]={...row};
  d[row.key]={...row,category:row.category==='attractions'?'Attractions':'Decorations'};
 }
}
export function draw103(i,p){
 const key='m10-'+i.type;
 const a=i.art10??=i.scene.add.image(0,0,key).setOrigin(.5,1);
 i.graphics.clear();
 i.stockLabel.setVisible(false);
 const tall=/Palmiye|Ağacı|Lamba|Saat|Kapısı/.test(i.data.name);
 a.setScale(Math.min((i.width+i.height)*(tall?30:26)/a.width,(tall?140:i.data.maxHeight)/a.height))
  .setFlipX(i.rotation%2!==0).setPosition(p.x,p.y+(i.width+i.height)*8)
  .setDepth((i.gridX+i.gridY+i.width+i.height)*100);
}
export function fit103(items,rules,w,h){
 for(const i of items){
  if(!['books','stationery'].includes(i.type))continue;
  const valid=(x,y)=>rules.canPlace(x,y,i.width,i.height,i);
  if(valid(i.gridX,i.gridY))continue;
  let best=Infinity,spot;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const distance=Math.abs(x-i.gridX)+Math.abs(y-i.gridY);
   if(distance<best&&valid(x,y)){best=distance;spot={gridX:x,gridY:y};}
  }
  if(spot){Object.assign(i,spot);i.draw();}
 }
}
