// ML10.13

export function greeting111(store){
 const name=(store||'Marketim').trim().replace(/['’]s Store$/i,'').trim();
 return name?'Merhaba '+name+', ben Lisa!':'Merhaba, ben Lisa!';
}
export function welcome111(scene){
 const save=scene.saveSystem;
 if(!save?.newMarket111)return;
 save.newMarket111=false;
 const dialog=document.createElement('dialog');
 dialog.id='welcome111';
 dialog.setAttribute('aria-labelledby','hello111');
 dialog.setAttribute('aria-describedby','intro111');
 dialog.innerHTML='<div class="portrait111" aria-hidden="true"></div><section><h2 id="hello111"></h2><p id="intro111">Yeni marketin hayırlı olsun!<br>Başlamaya hazır mısın?</p><button type="button" autofocus>Evet!</button></section>';
 dialog.querySelector('h2').textContent=greeting111(localStorage.getItem('marketland-store-name-v1'));
 const title=dialog.querySelector("h2");if(title.textContent.length>28)title.classList.add("long111");
 document.body.append(dialog);
 const input=scene.input,enabled=input?.enabled;
 if(input)input.enabled=false;
 const finish=()=>{
  if(input)input.enabled=enabled;
  dialog.remove();
  if(!save.loading)save.save(false);
 };
 dialog.addEventListener('close',finish,{once:true});
 dialog.querySelector('button').onclick=()=>dialog.close();
 scene.events?.once('shutdown',()=>dialog.remove());
 dialog.showModal();
}
