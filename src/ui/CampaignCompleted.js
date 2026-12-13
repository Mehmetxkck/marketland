import './campaign-completed.css';
export function showCampaignCompleted(scene, campaign) {
    document.getElementById('campaign-completed')?.remove();
    const base = `${import.meta.env.BASE_URL}assets/classic-panels/`;
    const art = ['brochure','newspaper','sms','internet'].includes(campaign.art) ? campaign.art : ({flyers:'brochure',newspaper:'newspaper',sms:'sms',internet:'internet'}[campaign.type] || 'brochure');
    const overlay = document.createElement('div');
    overlay.id = 'campaign-completed';
    overlay.innerHTML = `<section class="cc-window" role="dialog" aria-modal="true" aria-labelledby="cc-title">
      <button class="cc-close" aria-label="Kapat"><img src="${base}common/close.png" alt=""></button>
      <h2 id="cc-title">Kampanya Tamamlandı!</h2>
      <div class="cc-blue"><div class="cc-card"><div class="cc-art"><img src="${base}advertising/${art}.png" alt=""></div><p>Kampanyan sona erdi. Başarılar ekranından kaç kampanya tamamladığını görebilirsin.</p></div>
      </div>
      <button class="cc-celebrate">Harika!</button></section>`;
    const close = () => { overlay.remove(); document.removeEventListener('keydown', escape); scene.events.off('shutdown', close); };
    const escape = e => { if (e.key === 'Escape') close(); };
    overlay.querySelector('.cc-close').onclick = close;
    overlay.querySelector('.cc-celebrate').onclick = close;
    document.addEventListener('keydown', escape);
    scene.events.once('shutdown', close);
    document.body.appendChild(overlay);
    overlay.querySelector('.cc-celebrate').focus();
}
