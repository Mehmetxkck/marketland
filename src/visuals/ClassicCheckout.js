import { FurnitureData } from '../data/FurnitureData.js';
import { checkoutMissing } from '../systems/CheckoutGeometry.js';
import Furniture from '../entities/Furniture.js';
import Cashier from '../entities/Cashier.js';
import { OutfitData } from '../data/OutfitData.js';
import { toIso } from '../utils/Isometric.js';
import './ClassicCheckout.css';

const BASE = import.meta.env.BASE_URL;
const choices = { male: 'sporty', female: 'student' };
const direction = item => ((item.rotation % 4) + 4) % 4;
const key = i => `classic-checkout-${i}`;
export function preloadClassicCheckout(scene) {
    for (let i=0;i<4;i++) scene.load.image(key(i), `${BASE}assets/checkouts/checkout-${i}.png`);
    for (const [gender, art] of Object.entries(choices)) scene.load.image(`classic-cashier-${gender}`, `${BASE}assets/customers/${art}.png`);
}
function choose(cashier) {
    const scene = cashier.scene;
    if (!cashier.active || scene.buildSystem?.active || scene.buildSystem?.pending) return;
    document.getElementById('classic-cashier-dialog')?.remove();
    const overlay = document.createElement('div');
    overlay.id = 'classic-cashier-dialog';
    overlay.innerHTML = `<section role="dialog" aria-modal="true" aria-label="Change Cashier"><button class="cc-close" aria-label="Close"><img src="${BASE}assets/classic-panels/common/close.png"></button><h2>Change Cashier!</h2><div class="cc-options">${Object.entries(choices).map(([gender,art])=>`<article><img src="${BASE}assets/customers/${art}.png" alt=""><h3>${gender === 'male' ? 'Male' : 'Female'} Cashier</h3><button data-gender="${gender}">${cashier.outfit === gender || (gender === 'male' && cashier.outfit !== 'female') ? 'Selected' : 'Select'}</button></article>`).join('')}</div></section>`;
    const close = () => { overlay.remove(); document.removeEventListener('keydown', escape); scene.events.off('shutdown', close); };
    const escape = e => { if(e.key === 'Escape') close(); };
    overlay.addEventListener('click', e => {
        if(e.target === overlay || e.target.closest('.cc-close')) return close();
        const button = e.target.closest('[data-gender]');
        if(button && cashier.active) { cashier.setOutfit(button.dataset.gender); scene.saveSystem?.save(false); close(); }
    });
    document.body.appendChild(overlay);
    document.addEventListener('keydown', escape);
    scene.events.once('shutdown', close);
}
export function installClassicCheckout() {
    // Reserve the L return and staff cell, not just the main 2x1 strip.
    Object.assign(FurnitureData.checkout, {width:2,height:2});
    OutfitData.male = {...OutfitData.classic, name:'Male Cashier'};
    OutfitData.female = {...OutfitData.classic, name:'Female Cashier'};
    const draw = Furniture.prototype.draw, destroy = Furniture.prototype.destroy;
    Furniture.prototype.draw = function(...args) {
        if(this.type !== 'checkout' || !this.scene.textures.exists(key(direction(this)))) return draw.apply(this,args);
        const p = toIso(this.gridX+this.width/2,this.gridY+this.height/2);
        const depth = (this.gridX+this.gridY+this.width+this.height)*100;
        if(!this.classicCheckoutSprite) this.classicCheckoutSprite = this.scene.add.image(p.x,p.y,key(direction(this))).setOrigin(.5,1);
        const sprite=this.classicCheckoutSprite;
        const r=direction(this);
        const anchorX=[0,0,16,0][r];
        const anchorY=[32,16,32,32][r];
        const artWidth=[96,128,96,128][r];
        sprite.setTexture(key(r)).setScale(artWidth/sprite.width).setPosition(p.x+anchorX,p.y+anchorY).setDepth(depth);
        this.scene.checkoutSystem?.cashiers?.get(this)?.draw();
        this.graphics.clear(); this.stockLabel.setVisible(false);
    };
    Furniture.prototype.destroy = function(...args) { this.classicCheckoutSprite?.destroy(); return destroy.apply(this,args); };
    const cashierDraw=Cashier.prototype.draw, cashierDestroy=Cashier.prototype.destroy;
    Cashier.prototype.draw=function(...args) {
        if(!this.active) return;
        const gender=this.outfit==='female'?'female':'male';
        const texture=`classic-cashier-${gender}`;
        if(!this.scene.textures.exists(texture)) return cashierDraw.apply(this,args);
        const item=this.checkout, r=direction(item), p=toIso(item.gridX+item.width/2,item.gridY+item.height/2);
        const depth=(item.gridX+item.gridY+item.width+item.height)*100;
        const [cx,cy]=checkoutMissing(r);
        const staff=toIso(item.gridX+cx+.5,item.gridY+cy+.5);
        if(!this.classicCashierSprite) {
            this.classicCashierSprite=this.scene.add.image(p.x,p.y,texture).setOrigin(.5,1).setInteractive({useHandCursor:true});
            this.classicCashierSprite.on('pointerdown',(_p,_x,_y,event)=>{ if(this.scene.buildSystem?.active || this.scene.buildSystem?.pending) return; event?.stopPropagation(); choose(this); });
        }
        const sprite=this.classicCashierSprite;
        sprite.setTexture(texture).setScale(Math.min(70/sprite.height,60/sprite.width)).setPosition(staff.x+(r===0?6:0),staff.y+(r===0?20:0)).setFlipX(r===2||r===3).setDepth((r===0||r===1)?depth+1:depth-1);
        this.graphics.clear(); this.label.setText('');
    };
    Cashier.prototype.destroy=function(...args){this.classicCashierSprite?.destroy();return cashierDestroy.apply(this,args);};
}
