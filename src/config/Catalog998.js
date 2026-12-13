// ML10.0

// ML999

const art = [
    ["w00", "Duvar Saati", 450, 48, 57, 83],
    ["w01", "Modem", 450, 48, 57, 83],
    ["w02", "Mavi Ekran", 950, 61, 69, 70],
    ["w03", "Lacivert Ekran", 950, 61, 69, 70],
    ["w04", "Hoş Geldiniz Panosu", 950, 61, 69, 70],
    ["w05", "Yangın Alarmı", 450, 48, 57, 83],
    ["w06", "Çıkış Levhası", 950, 61, 69, 70],
    ["w07", "7/24 Bankamatik", 750, 48, 115, 10],
    ["w08", "Telefon Afişi", 350, 48, 78, 46],
    ["w09", "İçecek Afişi", 350, 48, 78, 46],
    ["w10", "Fırın Afişi", 350, 48, 78, 46],
    ["w11", "Ruj Afişi", 350, 48, 78, 46],
    ["w12", "Ayakkabı Afişi", 350, 48, 78, 46],
    ["w13", "Giyim Afişi", 350, 48, 78, 46],
    ["w14", "Erkek Moda Afişi", 350, 48, 78, 46],
    ["w15", "Meşe Kapı", 600, 50, 138, 0],
    ["w16", "Siyah Kapı", 600, 50, 138, 0],
    ["w17", "Gümüş Spot", 450, 48, 57, 83],
    ["w18", "Siyah Spot", 450, 48, 57, 83],
    ["w19", "Floresan Lamba", 950, 61, 69, 70],
    ["w20", "Işık Şeridi", 950, 61, 69, 70],
    ["w21", "Güvenlik Kamerası", 450, 48, 57, 83],
    ["w22", "Beyaz Hoparlör", 450, 48, 57, 83],
    ["w23", "Ahşap Hoparlör", 450, 48, 57, 83],
    ["w24", "Altın Alışveriş Arabası", 1500, 58, 84, 42],
    ["w25", "Duvar Sensörü", 450, 48, 57, 83],
    ["w26", "Dijital Saat", 950, 61, 69, 70],
    ["w27", "Girilmez", 200, 36, 45, 72],
    ["w28", "Yiyecek Yasak", 200, 36, 45, 72],
    ["w29", "Evcil Hayvan Yasak", 200, 36, 45, 72],
    ["w30", "Fotoğraf Çekmek Yasak", 200, 36, 45, 72],
    ["w31", "Sigara İçilmez", 200, 36, 45, 72],
    ["w32", "Telefon Kullanılmaz", 200, 36, 45, 72],
    ["w33", "Kafesli Aplik", 450, 48, 57, 83],
    ["w34", "Modern Aplik", 450, 48, 57, 83],
    ["w35", "Altın Aplik", 450, 48, 57, 83],
    ["w36", "Endüstriyel Aplik", 450, 48, 57, 83],
    ["w37", "Kahraman Afişi", 350, 48, 78, 46],
    ["w38", "Moda Afişi", 350, 48, 78, 46],
    ["w39", "İndirim Afişi", 350, 48, 78, 46],
    ["w40", "İndirim Oku", 350, 48, 78, 46],
    ["w41", "Bahar Süsü", 950, 61, 69, 70],
    ["w42", "Kampanya Afişi", 350, 48, 78, 46],
    ["w43", "İlk Yardım Dolabı", 350, 48, 78, 46],
    ["w44", "Ankesörlü Telefon", 750, 48, 115, 10],
    ["w45", "Sarkan Çiçek", 450, 48, 57, 83],
    ["w46", "Posta Kutusu", 750, 48, 115, 10],
    ["w47", "Kahverengi Kapı", 600, 50, 138, 0],
    ["w48", "Kırmızı Kapı", 600, 50, 138, 0],
    ["w49", "Yeşil Kapı", 600, 50, 138, 0],
    ["w50", "Mavi Kapı", 600, 50, 138, 0],
    ["w51", "Turuncu Kapı", 600, 50, 138, 0],
    ["w52", "Pembe Kapı", 600, 50, 138, 0],
    ["w53", "Mor Kapı", 600, 50, 138, 0],
    ["w54", "Revir Kapısı", 600, 50, 138, 0],
    ["w55", "Aile Odası Kapısı", 600, 50, 138, 0],
    ["w56", "Erişilebilir Tuvalet Kapısı", 600, 50, 138, 0],
    ["w57", "Erkekler Tuvaleti", 600, 50, 138, 0],
    ["w58", "Kadınlar Tuvaleti", 600, 50, 138, 0],
    ["w59", "Işıklı Ayna", 750, 48, 115, 10],
    ["w60", "Koyu Ahşap Ayna", 750, 48, 115, 10],
    ["w61", "Açık Ahşap Ayna", 750, 48, 115, 10],
    ["w62", "Dikey Bahçe", 750, 48, 115, 10],
    ["w63", "Çerçevesiz Ayna", 750, 48, 115, 10],
    ["w64", "Dağ Manzarası", 1500, 58, 84, 42],
    ["w65", "Market Haritası", 350, 48, 78, 46],
    ["w66", "Portre", 1500, 58, 84, 42]
];
export const walls998 = {}, files998 = {}, sizes998 = {};
for (const [key,name,price,width,height,elevation] of art) {
    const id='wall998_'+key;
    walls998[id]={name,price,luxury:Math.round(price/20),width:2,requiredLevel:1};
    files998[id]='market998/'+key+'.webp';
    sizes998[id]={width,height,elevation};
}

export const counters998 = {
    checkout998_wood: ['Ahşap Kasa',400,[0,1,2,3]],
    checkout998_walnut: ['Ceviz Kasa',650,[4,5,6,7]],
    checkout998_metal: ['Çelik Kasa',850,[15,8,9,10]],
    checkout998_ivory: ['Fildişi Kasa',1100,[11,12,13,14]],
    checkout998_gold: ['Altın Kasa',1800,[16,17,18,19]],
    checkout998_glass: ['Cam Kasa',1400,[20,21,22,23]]
};
export function counterPath998(id,r=0) {
    const index=counters998[id][2][r];
    return 'assets/models10/c'+String(index).padStart(2,'0')+'.webp';
}

// Wall elevations are measured from the lower edge of the wall section.
for(const [id,size] of Object.entries(sizes998)){
    const i=Number(id.slice(-2));
    const data=walls998[id];
    if(i===2 || i===3){
        data.name=i===2?'Küçük Televizyon':'Büyük Televizyon';
        Object.assign(size,i===2?{width:38,height:51,elevation:65}:{width:63,height:88,elevation:45});
    }
    if((i>=8&&i<=14)||(i>=37&&i<=40)||[42,64,65,66].includes(i)){
        Object.assign(size,{width:62,height:116,elevation:22});
    }
    if(i===15||i===16||(i>=47&&i<=58)){
        Object.assign(size,{tall999:true,width:59,height:157,elevation:0});
        if(i<=53)data.name=data.name.replace('Kapı','Giyinme Kabini');
    }
    if(i===63)Object.assign(data,{price:2,currency:'cash'});
    if(i===60)data.price=20000;
    if(i===61)data.price=45000;
}



