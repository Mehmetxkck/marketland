// ML10.15

// ML10.7

// ML10.5
import {drive105} from '../visuals/Motion105.js';
// ML10.3
import {decor103} from '../config/Decor103.js';
// ML10.2

/* ML10.1 */

import {toIso} from '../utils/Isometric.js';
import {boosts,machines,clean10,action10} from '../systems/Gadgets10.js';
import './Gadgets10.css';
export function preload10(scene,base){
    for(const {key} of decor103)scene.load.image('m10-'+key,base+'assets/models10/'+key+'.webp');
    scene.load.image('m10-lisa102',base+'assets/models10/lisa102.webp');
    for(const [,views] of [...Object.values(boosts),...machines])
        for(const key of views)scene.load.image('m10-'+key,base+'assets/models10/'+key+'.webp');
}
function time10(ms){
    const m=Math.ceil(Math.max(ms,0)/60000);
    return (m>=1440?Math.floor(m/1440)+' gün ':'')+Math.floor(m%1440/60)+' sa '+m%60+' dk';
}
function open10(i){
    const s=i.scene;
    if(s.buildSystem.active||s.buildSystem.pending||!s.placement.items.includes(i))return;
    const dialog=document.createElement('dialog');
    dialog.className='device10';
    const [name,views,period,currency,cost,info]=boosts[i.type];
    const unit={cash:'nakit',shopper:'müşteri kartı',quickDelivery:'teslimat kartı'}[currency];
    const state=i.power10,now=Date.now(),expired=state.until<=now;
    const ready=!expired&&period&&now>=state.next;
    const status=expired?'Şarj bitti':('Kalan şarj · '+time10(state.until-now));
    dialog.innerHTML=`<h2>${name}</h2><img src="${import.meta.env.BASE_URL}assets/models10/${views[0]}.webp" alt="">
    <p>${info} ${period?'Ödülü almak için cihaza tıkla. Ödüller birikmez.':''}</p>
    <strong>${status}</strong><p>${period&&!expired&&!ready?'Sonraki ödül · '+time10(state.next-now):''}</p>
    <small>7 günlük şarj · ${cost} ${unit}</small><footer>${expired||ready?'<button class="action10">'+(expired?'Şarj et':'Ödülü al')+'</button>':''}<button class="close10">Kapat</button></footer>`;
    document.body.append(dialog);
    dialog.onclose=()=>dialog.remove();
    dialog.querySelector('.close10').onclick=()=>dialog.close();
    dialog.querySelector('.action10')?.addEventListener('click',()=>{
        dialog.close();
        if(!s.placement.items.includes(i)||s.buildSystem.active)return;
        if(expired!==(state.until<=Date.now()))return;
        s.showMessage(action10(i,s));label10(i);
    },{once:true});
    dialog.showModal();
}
function label10(i){
    if(!i.power10||!i.art10)return;
    const now=Date.now();
    const text=i.power10.until<=now?'Şarj et':boosts[i.type][2]&&now>=i.power10.next?'Ödülü al':'';
    i.stockLabel.setText(text).setVisible(!!text).setDepth(100003)
        .setPosition(i.art10.x,i.art10.y-i.art10.displayHeight-9);
}
export function draw10(i){
    const s=i.scene, key='m10-'+i.data.views[((i.rotation%4)+4)%4];
    const p=toIso(i.gridX+i.width/2,i.gridY+i.height/2);
    if(!i.art10){
        const art=i.art10=s.add.image(0,0,key).setOrigin(.5,1);
        if(i.data.boost10){
            const open=()=>open10(i);
            art.setInteractive({useHandCursor:true,pixelPerfect:true,alphaTolerance:40}).on('pointerup',open);
            i.stockLabel.setInteractive({useHandCursor:true}).on('pointerup',open);
        }else{
            const use=pointer=>{
                if(pointer?.button>0||pointer?.getDistance?.()>8||s.buildSystem.active||s.buildSystem.pending||
                   s.shopperCardSystem?.active||s.deliveryCardSystem?.activeCard||i.busy||!i.active)return;
                if(i.data.category==='attraction'){
                    if(!i.getRemainingCharge())s.attractionSystem.charge(i);
                    else s.attractionSystem.ui.openItem(i);
                }else if(i.loads===0)s.attractionSystem.reload(i);
                else s.attractionSystem.ui.openItem(i);
            };
            art.setInteractive({useHandCursor:true,pixelPerfect:true,alphaTolerance:40}).on('pointerup',use);
            i.label.setInteractive({useHandCursor:true}).on('pointerup',use);
        }
    }
    i.graphics.clear();
    const art=i.art10.setTexture(key);
    if(i.data.fun105)art.setFlipX(i.rotation%2!==0);
    const tree=i.type==='cardTree10';
    const cap=({decor103_59:96,decor103_61:136,decor103_66:98,decor103_88:162,decor103_93:115,decor103_95:109})[i.type];
    const size115=i.data.machine10 && !i.data.prize102 ? 1.3 : 1;
    art.setScale(size115*Math.min((tree?94:(i.width+i.height)*31)/art.width,(cap??(tree?127:i.width===2?110:96))/art.height))
       .setPosition(p.x,p.y+(i.width+i.height)*8).setDepth((i.gridX+i.gridY+i.width+i.height)*100);
    if(i.data.boost10)label10(i);
    else{
        i.label.setDepth(100002).setPosition(art.x,art.y-art.displayHeight-9);
        i.updateLabel();
    }
}
export function start10(s){
    drive105(s);
    const now=Date.now();
    if(clean10(s,now,s.last10||now))s.saveSystem.save(false);
    s.time.addEvent({loop:true,delay:4000,callback:()=>{
        
        for(const i of s.placement.items)if(i.data?.boost10)label10(i);
    }});
    s.events.once('shutdown',()=>document.querySelector('dialog.device10')?.close());
}
