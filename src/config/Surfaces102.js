// ML10.9

// ML10.7

const split=s=>s.split('|');
const names={
 f:split('Bordo Halı|Antrasit Taş|Krem Mermer|Buzlu Cam|Meşe Parke|Yeşil Mermer|Turkuaz Çini|Dama|Balıksırtı Parke|Kiremit|Terrazo|Beyaz Mermer|Siyah Mermer|Çelik|Pembe Dama|Mint Cam'),
 w:split('Zümrüt Desen|Kara Tahta|Mavi Çini|Tropik Yaprak|Bordo Lambri|Damalı Duvar|Ahşap Kaplama|Güneş Sarısı|Mavi Çizgiler|Kırmızı Tuğla|Beyaz Tuğla|Fildişi|Beton|Pembe Lambri|Lacivert Panel|Krem Desen|Terrakota|Gri Tuğla|Adaçayı'),
 n:split('Kırmızı Bölmeli|Kırmızı Çerçeve|Yeşil Çerçeve|Boy Camı|Beyaz Kemer|Siyah Kemer|Gümüş Kemer|Panjurlu|Altın Kemer|Ahşap Dikey|Geniş Vitrin|Beyaz Vitrin|Vasistas|Açılır Cam|İkili Vitrin|Kırmızı Vitrin|Kareli Vitrin|İnce Kareli|İnce Bölmeli|Yuvarlak|Kahve Kemer|Klasik Kemer|Krem Panel|Aynalı|Bordo Bölmeli|Sarı Kemer'),
 d:split('Ahşap Perdeli|Kahverengi Kafesli|Beyaz Kemerli|Siyah Camlı|Altın Kemerli|Oval Camlı|Cam|İşlemeli|Altın Çerçeveli|Siyah Bölmeli|Koyu Meşe|Gümüş Eşikli|Bordo Bölmeli|Klasik Kemerli|Açık Meşe|Ceviz|Yeşil|Sürgülü|Buzlu Cam|Çift Camlı|Kırmızı|Geniş Kemerli')
};
const pairs=[[0,1],[2,3],[4,5],[6,7],[8,9],[19,10],[11,12],[13,14],[15,16],[17,18],[29,20],[21,22],[23,24],[25,26],[27,28],[30,31],[32,33],[35,36],[37,34],[43,38],[39,40],[41,42]];
const code=(prefix,i)=>prefix+String(i).padStart(3,'0');
export const floors102={},papers102={},frames102={};
names.f.forEach((name,i)=>floors102['floor102_'+i]={name,price:[3000,2000,1500,3000,6000,6000,3000,3000,6000,6000,2000,1500,3000,3000,6000,3000][i],color:0xdedbd0,requiredLevel:1,cashPrice:0,image:code('f',i)+'.webp'});
names.w.forEach((name,i)=>papers102['paper102_'+i]={name,price:/Lambri/.test(name)?6000:4000,color:0xc9d5da,art:code('w',i)});
names.n.forEach((name,i)=>frames102['window102_'+i]={name:name+' Pencere',price:250+100*i,kind:'windows',art:code('n',i),wide:i>=10&&i<=16,round:i===19});
names.d.forEach((name,i)=>frames102['door102_'+i]={name:name+' Kapı',price:500+150*i,kind:'doors',art:code('d',pairs[i][1]),open:code('d',pairs[i][0]),slide:i===18||i===19});
frames102.window102_base={name:'Klasik Pencere',price:250,kind:'windows',art:null};
export const frameList=kind=>Object.entries(frames102).filter(([,v])=>v.kind===kind).sort(([,a],[,b])=>a.price-b.price);
export const asset102=art=>(import.meta.env?.BASE_URL??'/')+(art?'assets/interior102/'+art+'.webp':'assets/walls/window.png');
export function preload102(scene){
 for(const {art,open} of [...Object.values(frames102),...Object.values(papers102)])
    for(const key of [art,open])if(key)scene.load.image('ml102-'+key,asset102(key));
}
