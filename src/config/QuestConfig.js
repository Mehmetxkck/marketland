// ML10.7
import {stories107} from './Play107.js';
export const QuestConfig = {
    quests: [
        ...stories107.map(q=>({...q,target:q.steps.length,metric:"story107"})),
        {id:'kiosk994',name:'Online satışa başla',description:'10. seviyeye ulaş ve E-Ticaret Kiosku’nu envanterine ekle.',metric:'level',target:10,coins:0,xp:0},
        {
            id: 'first_market',
            name: 'İlk Müşteriler',
            description: '10 müşteriye hizmet ver.',
            metric: 'customers',
            target: 10,
            coins: 250,
            xp: 25
        },
        {
            id: 'first_sales',
            name: 'Başarılı Market',
            description: 'Satışlardan 1.000 jeton kazan.',
            metric: 'sales',
            target: 1000,
            coins: 500,
            xp: 50
        },
        {
            id: 'products',
            name: 'Alışveriş Çılgınlığı',
            description: '50 ürün sat.',
            metric: 'products',
            target: 50,
            coins: 750,
            xp: 75
        },
        {
            id: 'expansion',
            name: 'İşler Büyüyor',
            description: 'Marketini bir kez genişlet.',
            metric: 'expansions',
            target: 1,
            coins: 1000,
            xp: 100
        },
        {
            id: 'luxury',
            name: 'Lüks Market',
            description: '300 lüks puanına ulaş.',
            metric: 'luxury',
            target: 300,
            coins: 1000,
            xp: 100
        },
        {
            id: 'security',
            name: 'Marketin Koruyucusu',
            description: '3 hırsız yakala.',
            metric: 'caught',
            target: 3,
            coins: 750,
            xp: 75
        },
        {
            id: 'online',
            name: 'Dijital Market',
            description: '5 çevrim içi sipariş tamamla.',
            metric: 'onlineOrders',
            target: 5,
            coins: 1500,
            xp: 150
        },
        {
            id: 'advertising',
            name: 'Ünlü Market',
            description: '3 reklam kampanyası tamamla.',
            metric: 'campaigns',
            target: 3,
            coins: 1500,
            xp: 150
        },
        {
            id: 'level10',
            name: 'Market Ustası',
            description: '10. seviyeye ulaş.',
            metric: 'level',
            target: 10,
            coins: 5000,
            xp: 500
        }
    ],

    dailyQuests: [
        {
            id: 'daily_customers',
            name: 'Yoğun Gün',
            description: 'Bugün 20 müşteriye hizmet ver.',
            metric: 'customers',
            target: 20,
            coins: 500,
            xp: 50
        },
        {
            id: 'daily_sales',
            name: 'Günlük Ciro',
            description: 'Bugün satışlardan 2.000 jeton kazan.',
            metric: 'sales',
            target: 2000,
            coins: 750,
            xp: 75
        },
        {
            id: 'daily_products',
            name: 'Günlük Satış',
            description: 'Bugün 30 ürün sat.',
            metric: 'products',
            target: 30,
            coins: 500,
            xp: 50
        }
    ],

    collectionDropChance: 0.15,

    collections: [
        {
            id: 'grocery',
            name: 'Gıda Koleksiyonu',
            coins: 1000,
            xp: 100,
            items: [
                { id: 'milk', name: 'Süt', icon: '🥛' },
                { id: 'cheese', name: 'Peynir', icon: '🧀' },
                { id: 'eggs', name: 'Yumurta', icon: '🥚' },
                { id: 'bread', name: 'Ekmek', icon: '🍞' },
                { id: 'butter', name: 'Tereyağı', icon: '🧈' }
            ]
        },
        {
            id: 'fruit',
            name: 'Meyve Koleksiyonu',
            coins: 1500,
            xp: 150,
            items: [
                { id: 'apple', name: 'Elma', icon: '🍎' },
                { id: 'banana', name: 'Muz', icon: '🍌' },
                { id: 'orange', name: 'Portakal', icon: '🍊' },
                { id: 'grapes', name: 'Üzüm', icon: '🍇' },
                { id: 'pear', name: 'Armut', icon: '🍐' }
            ]
        },
        {
            id: 'shopping',
            name: 'Alışveriş Koleksiyonu',
            coins: 2500,
            xp: 250,
            items: [
                { id: 'cart', name: 'Alışveriş Arabası', icon: '🛒' },
                { id: 'basket', name: 'Sepet', icon: '🧺' },
                { id: 'receipt', name: 'Fiş', icon: '🧾' },
                { id: 'wallet', name: 'Cüzdan', icon: '👛' },
                { id: 'bag', name: 'Poşet', icon: '🛍️' }
            ]
        }
    ]
};
// album923

const sets923 = [
    [
        'homeLux',
        'Ev Lüksü',
        0, 0, 'product',
        'Banyo Tuzu|Kristal|Lif|Çıra',
        '🧂💎🧽🪵'
    ],
    [
        'marine',
        'Denizcilik',
        0, 0, 'quickDelivery',
        'Can Simidi|Pusula|Çapa|Halat',
        '🛟🧭⚓🪢'
    ],
    [
        'exotic',
        'Egzotik Eşyalar',
        4000, 2000, '',
        'Penguen Yumurtası|Dağ Çiçeği|Köz|Ankh',
        '🥚🌺🔥☥'
    ],
    [
        'robot',
        'Robotlar',
        0, 0, 'product',
        'Yay|Robot Eli|Robot Gözü|Anten',
        '🌀🦾👁📡'
    ],
    [
        'attraction',
        'Eğlence',
        0, 500, '',
        'Hediye Kartı|İndirim Kartı|Kredi Kartı|İndirim Etiketi',
        '🎁💸💳🏷'
    ],
    [
        'arcade',
        'Jetonlu Oyunlar',
        0, 500, '',
        'Jeton|Ödül Bileti|Hologram|Şişe Kapağı',
        '🪙🎟🌈🔴'
    ],
    [
        'homelover',
        'Ev Tutkunları',
        2500, 500, '',
        'Çekiç|Çivi|Boya Rulosu|Merdiven',
        '🔨📌🖌🪜'
    ],
    [
        'tourist',
        'Turistler',
        3000, 500, '',
        'Uçak Bileti|Bavul|Turist Haritası|Pasaport',
        '🎫🧳🗺🛂'
    ]
];

QuestConfig.collections.unshift(
    ...sets923.map(
        ([id, name, coins, xp, card, names, icons], r) => ({
            id,
            name,
            coins,
            xp,
            card,

            items: names.split('|').map(
                (name, i) => ({
                    id: 'album_' + id + '_' + i,
                    name,
                    icon: Array.from(icons)[i],
                    r,
                    i
                })
            )
        })
    )
);

const album926 = [
    [
        "homeLux",
        "Ev Lüksü",
        0,
        0,
        "5c03086b b97ee93e b49ce5b6 bcd5eace",
        "Banyo Tuzu|Kristal|Lif|Çıra"
    ],
    [
        "marine",
        "Denizcilik",
        0,
        0,
        "bf3ef9d6 dcc66d39 23635718 77c9225f",
        "Can Simidi|Pusula|Çapa|Halat"
    ],
    [
        "toys",
        "Oyuncaklar",
        3000,
        1000,
        "3da20cc7 dfdbaf6e ecb3f66e 0bd938c8",
        "Oyuncak Blok|Yapboz|Düğme|Çizim Tahtası"
    ],
    [
        "beauty",
        "Güzellik",
        2000,
        0,
        "9fd5b27e e2345a81 de6d837a ddc7b9bd",
        "El Aynası|Tarak|Makyaj Çantası|Kozmetik Kutusu"
    ],
    [
        "music",
        "Müzik",
        2500,
        500,
        "8b75fddd b80c47cd 1f3ec901 d7819bf9",
        "Pena|Baget|Mikrofon|Nota Kitabı"
    ],
    [
        "fitness",
        "Fitness",
        2500,
        500,
        "aa406f9e 1084fa55 4dbbe953 8b587119",
        "Dambıl|Spor Ayakkabı|Matara|Baskül"
    ],
    [
        "sports",
        "Spor",
        2500,
        500,
        "93470e90 1825c59f 44335edd 5b5ed1c8",
        "Kask|Hava Pompası|Paten Tekerleği|Tenis Topu"
    ],
    [
        "breakfast",
        "Kahvaltı",
        2500,
        500,
        "c230249d fde3e8da ccf3e410 7ee7e129",
        "El Blenderi|Poşet Çay|Tost Ekmeği|Milkshake"
    ],
    [
        "kitchen",
        "Mutfak",
        2500,
        500,
        "e5497a68 0c98e6c4 bb71a13e 3624b7f6",
        "Ceviz Kıracağı|Ananas|Limon Sıkacağı|Sandviç"
    ],
    [
        "stationery",
        "Kırtasiye",
        2500,
        500,
        "001183df bdbf8696 96235d9b abb0583d",
        "Tüy Kalem|Kalemler|Takvim|Kitap Ayracı"
    ]
];


for (const [
    id,
    name,
    coins,
    xp,
    keys,
    names
] of album926) {

    let collection =
        QuestConfig.collections.find(
            item => item.id === id
        );

    if (!collection) {
        collection = {
            id,
            name,
            coins,
            xp,

            items: names.split('|').map(
                (name, i) => ({
                    id: 'album_' + id + '_' + i,
                    name,
                    icon: ''
                })
            )
        };

        QuestConfig.collections.push(
            collection
        );
    }

    collection.items.forEach(
        (item, i) => {
            item.png =
                '/assets/album926/' +
                keys.split(' ')[i] +
                '.png';
        }
    );
}
