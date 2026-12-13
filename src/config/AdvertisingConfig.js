// ML10.6

export const AdvertisingConfig = {
    baseSpawnInterval: 3500,
    campaigns: {
        flyers: { name: 'Broşür', icon: '📄', art: 'brochure', price: 5, duration: 3600, customersPerHour: 50, requiredLevel: 1 },
        newspaper: { name: 'Gazete İlanı', icon: '📰', art: 'newspaper', price: 10, duration: 7200, customersPerHour: 50, requiredLevel: 1 },
        sms: { name: 'SMS', icon: '📱', art: 'sms', price: 25, duration: 14400, customersPerHour: 75, requiredLevel: 1 },
        internet: { name: 'İnternet', icon: '📡', art: 'internet', price: 50, duration: 28800, customersPerHour: 75, requiredLevel: 1 }
    }
};
