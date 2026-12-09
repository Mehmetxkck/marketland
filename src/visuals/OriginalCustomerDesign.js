export const OriginalCustomerDesign = {
    daily: {
        skin: 0xffdfba,
        hair: 0x44231e,
        hairLight: 0x784039,
        eyes: 0x76502d,
        shirt: 0x8952b5,
        pants: 0x423047,
        hairstyle: 'bob',
        dress: false
    },

    student: {
        skin: 0xffdfca,
        hair: 0xe5bb00,
        hairLight: 0xffdf45,
        eyes: 0x93632d,
        shirt: 0xd52a37,
        pants: 0x43292c,
        hairstyle: 'ponytail',
        dress: true
    },

    sporty: {
        skin: 0xffe0ce,
        hair: 0x54301e,
        hairLight: 0x865032,
        eyes: 0x62422e,
        shirt: 0xfff8f5,
        pants: 0x48688b,
        hairstyle: 'messy',
        dress: false
    },

    fashionista: {
        skin: 0xffdedb,
        hair: 0x242326,
        hairLight: 0x555158,
        eyes: 0x554b91,
        shirt: 0xe23b8d,
        pants: 0x76264d,
        hairstyle: 'wavy',
        dress: true
    },

    homelover: {
        skin: 0xffdfd1,
        hair: 0x141519,
        hairLight: 0x414147,
        eyes: 0x326d4c,
        shirt: 0xf7f6f0,
        pants: 0x6282ad,
        hairstyle: 'spiky',
        dress: false
    },

    tourist: {
        skin: 0xf5c8aa,
        hair: 0x674027,
        hairLight: 0x966743,
        eyes: 0x704e37,
        shirt: 0x8b78b3,
        pants: 0x655644,
        hairstyle: 'short',
        hat: 'cowboy',
        beard: true,
        dress: false
    },

    clubber: {
        skin: 0xc98b60,
        hair: 0x542a17,
        hairLight: 0x8d5031,
        eyes: 0x407b53,
        shirt: 0x278cae,
        pants: 0x22576e,
        hairstyle: 'bun',
        flower: true,
        dress: true
    },

    geek: {
        skin: 0xd9a47d,
        hair: 0x422418,
        hairLight: 0x70452e,
        eyes: 0x5b432e,
        shirt: 0x78a45c,
        pants: 0x554a40,
        hairstyle: 'curly',
        glasses: true,
        dress: false
    },

    hobbyist: {
        skin: 0xffdfd3,
        hair: 0x3c2634,
        hairLight: 0x694661,
        eyes: 0x36775a,
        shirt: 0xf9f6ef,
        pants: 0x71667c,
        hairstyle: 'short',
        hat: 'beret',
        dress: false
    },

    celebrity: {
        skin: 0xffe4c9,
        hair: 0xf0d642,
        hairLight: 0xfff08c,
        eyes: 0x4683ba,
        shirt: 0x24232a,
        pants: 0x17171c,
        hairstyle: 'blonde',
        dress: true
    },

    tycoon: {
        skin: 0xf9d8c5,
        hair: 0x252025,
        hairLight: 0x51414a,
        eyes: 0x563d37,
        shirt: 0x353438,
        pants: 0x28272b,
        hairstyle: 'short',
        hat: 'fedora',
        suit: true,
        dress: false
    },

    royal: {
        skin: 0xffe2d7,
        hair: 0x463641,
        hairLight: 0x77606d,
        eyes: 0x397a67,
        shirt: 0x68a8e9,
        pants: 0x3b76b7,
        hairstyle: 'short',
        hat: 'royal',
        dress: true
    }
};

export function getOriginalCustomerDesign(type) {
    return OriginalCustomerDesign[type]
        ?? OriginalCustomerDesign.daily;
}