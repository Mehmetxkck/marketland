// ML10.16
import {offline116} from './visuals/Offline116.js';
import {storeName} from './visuals/App113.js';
async function boot(){
 void offline116();
 const key='marketland-store-name-v1';
 if(!localStorage.getItem(key)&&!localStorage.getItem('marketland-save-v1')){
   localStorage.setItem(key,await storeName('',true));
 }
 await import('./main.js');
}
boot().catch(e=>{
 console.error(e);
 document.getElementById('app').textContent='Market açılamadı. Cihazdaki kayıt iznini ve boş alanı kontrol et. '+e.message;
});
