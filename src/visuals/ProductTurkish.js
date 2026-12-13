// ML10.9

const names = {
    vegetables: 'Sebze', fresh_fruit: 'Meyve', bread: 'Ekmek',
    nuts: 'Kuruyemiş', newspaper: 'Gazete', magazine: 'Dergi',
    cheese: 'Peynir', frozen_food: 'Dondurulmuş Gıda', cereal: 'Gevrek',
    hand_care: 'El Bakımı', beauty: 'Kozmetik', snacks: 'Atıştırmalık'
};
export function productNameTR(p) {
    const key = p.productId ?? p.id ?? p.key;
    return Object.hasOwn(names, key) ? names[key] : p.name;
}
const messages = {
    'Order placed successfully!': 'Sipariş verildi!',
    'Order available.': 'Sipariş verilebilir.',
    'Invalid supplier.': 'Geçersiz tedarikçi.',
    'All delivery slots are occupied.': 'Tüm kargo araçları kullanımda.',
    'Not enough stockroom space.': 'Depoda yeterli yer yok.',
    'Not enough coins.': 'Yeterli jeton yok.',
    'Payment failed.': 'Ödeme başarısız.',
    'Finish building first.': 'Önce inşaatı tamamla.',
    'Products added to stockroom.': 'Ürünler depoya eklendi.',
    'Delivery is not ready.': 'Teslimat henüz hazır değil.'
};
export function productMessageTR(text) {
    return Object.hasOwn(messages, text) ? messages[text] : text;
}
