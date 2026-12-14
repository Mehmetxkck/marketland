export async function offline116(){
 if(!import.meta.env.PROD || location.protocol!=='https:' || window.Capacitor?.isNativePlatform?.() || !('serviceWorker' in navigator))return;
 const box=document.createElement('div');
 box.setAttribute('role','status');
 box.style.cssText='position:fixed;top:16%;left:50%;transform:translateX(-50%);border-radius:10px;background:#183e56ed;color:white;padding:6px 10px;pointer-events:none;z-index:50000;font:600 13px system-ui;text-align:center';
 function note(msg,ms=0){box.textContent=msg;document.body.append(box);if(ms)setTimeout(()=>box.remove(),ms)}
 try{
  const reg=await navigator.serviceWorker.register('/sw113.js');
  const worker=reg.installing;
  if(!worker)return;
  note('Çevrimdışı oyun hazırlanıyor…');
  worker.addEventListener('statechange',()=>{
   if(worker.state==='activated')note('Çevrimdışı oynamaya hazır',4000);
   if(worker.state==='installed' && reg.active)note('Güncelleme hazır. Oyunu kapatıp açabilirsin.',5000);
   if(worker.state==='redundant')note('İndirme tamamlanamadı. Bağlantını ve boş alanı kontrol et.',6000);
  });
 }catch(e){console.warn(e);note('Çevrimdışı kurulum tamamlanamadı.',5000)}
}
