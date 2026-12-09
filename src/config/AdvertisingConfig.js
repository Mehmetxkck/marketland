export const AdvertisingConfig = {
    baseSpawnInterval: 3500,

    campaigns: {
        flyers: {
            name: 'Flyers',
            icon: '📄',
            price: 250,
            duration: 120,
            multiplier: 1.25,
            requiredLevel: 1,
            description: 'Distribute flyers around the neighborhood.'
        },

        newspaper: {
            name: 'Newspaper',
            icon: '📰',
            price: 750,
            duration: 300,
            multiplier: 1.5,
            requiredLevel: 3,
            description: 'Advertise your market in local newspapers.'
        },

        radio: {
            name: 'Radio',
            icon: '📻',
            price: 1500,
            duration: 600,
            multiplier: 2,
            requiredLevel: 5,
            description: 'Reach more shoppers through radio advertising.'
        },

        television: {
            name: 'Television',
            icon: '📺',
            price: 3000,
            duration: 900,
            multiplier: 3,
            requiredLevel: 8,
            description: 'Promote your market with a television commercial.'
        }
    }
};