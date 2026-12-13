import './App113.css';
export function storeName(current,first=false){
 return new Promise(resolve=>{
  const d=document.createElement('dialog');
  d.className='name113';
  d.innerHTML='<form><img alt="" width="74" src="/assets/normal-menu/warehouse.png"><h2>Marketine ad ver</h2><label>Market adı<input required maxlength="28" autocomplete="off" placeholder="Mahalle Market" autofocus></label><p>İlerlemen bu cihazda saklanır.</p><button type="submit"></button></form>';
  const i=d.querySelector('input');
  i.value=current;
  d.querySelector('button').textContent=first?'Marketimi aç':'Kaydet';
  if(first)d.oncancel=e=>e.preventDefault();
  else{
   const b=document.createElement('button'); b.textContent='Vazgeç';b.onclick=()=>d.close();d.append(b);
  }
  let name=null;
  d.querySelector('form').onsubmit=e=>{
   e.preventDefault();if(!i.value.trim()){i.focus();return}
   name=i.value.trim().slice(0,28);d.close()
  };
  d.onclose=()=>{d.remove();resolve(name)};
  document.body.append(d);d.showModal();
 });
}
export function enableApp(scene){
 const save=()=>{if(!scene.saveSystem.loading && !scene.saveSystem.newMarket111)scene.saveSystem.save(false)};
 const visibility=()=>{if(document.hidden)save()};
 window.addEventListener('pagehide',save);
 document.addEventListener('visibilitychange',visibility);
 scene.events.once('shutdown',()=>{
   window.removeEventListener('pagehide',save);
   document.removeEventListener('visibilitychange',visibility);
 });
 if(matchMedia('(pointer:coarse)').matches){
   const cam=scene.cameras.main;
   cam.setZoom(Math.max(.5,Math.min(1,innerHeight/610,innerWidth/840)));
 }
 if(import.meta.env.PROD && location.protocol==='https:' && 'serviceWorker' in navigator){
    navigator.serviceWorker.register('/sw113.js').catch(console.warn);
 }
}
