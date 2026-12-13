// ML999

// ML998
import Renderer998 from './WallDecorationRenderer.js';
import {getWallDecorationTexture} from './WallDecorationAssets.js';
import { catalogTR } from '../visuals/CatalogTR.js';
import { WallDecorationData }
    from '../config/WallDecorationData.js';

import { wallLayout }
    from '../systems/WallLayout.js';

import {
    placeWall999,storeWall999,canPlaceDecoration,
    purchaseDecoration,
    moveDecoration,
    sellDecoration
} from '../systems/WallDecorationSystem.js';

import {
    getWallSectionAt,
    getWallSectionPolygon
} from '../utils/WallHitTest.js';

export default class WallDecorationPlacement {
    constructor(scene) {
        this.scene = scene;
        this.active = false;
        this.mode = null;
        this.type = null;
        this.selected = null;

        this.preview = scene.add.graphics();
        this.preview.setDepth(100012);

        this.status = document.createElement('div');
        this.status.id = 'wall-decoration-status';
        this.status.hidden = true;

        document.body.appendChild(this.status);

        this.onMove = pointer => this.drawPreview(pointer);

        this.onClick = pointer => {
            if (this.active && pointer.button === 0) {
                this.handleClick(pointer);
            }
        };

        this.onKey = event => {
            if (event.key === 'Escape' && this.active) {
                this.stop();
            }
        };

        scene.input.on('pointermove', this.onMove);
        scene.input.on('pointerup', this.onClick);

        window.addEventListener('keydown', this.onKey);

        this.unsubscribe = scene.buildSystem.subscribe(() => {
            if (!scene.buildSystem.active && this.active) {
                this.stop(false);
            }
        });

        scene.events.once('shutdown', () => {
            scene.input.off('pointermove', this.onMove);
            scene.input.off('pointerup', this.onClick);

            window.removeEventListener('keydown', this.onKey);

            if (typeof this.unsubscribe === 'function') {
                this.unsubscribe();
            }

            this.ghost998?.destroy();
            this.preview.destroy();
            this.status.remove();
        });
    }

    prepare() {
        this.scene.floorTilePlacement?.stop(false);
        if (!this.scene.buildSystem.active) return false;

        this.scene.wallEditor?.stop();
        this.scene.wallpaperPlacement?.stop();
        this.scene.wallpaperUI?.close();
        this.scene.placement.cancel?.();
        this.scene.buildSystem.clearSelection();

        this.active = true;
        this.selected = null;

        this.scene.buildUI.panel.classList.add('hidden');

        return true;
    }

    selectAt999(pointer) {
        const s=this.scene;
        if(!s.buildSystem.active || this.active || s.buildSystem.moving || s.placement.selectedType ||
           s.wallpaperPlacement?.active || s.floorTilePlacement?.active || s.wallEditor?.active)return false;
        const renderer=s.walls?.wallDecorationRenderer;
        const p=s.cameras.main.getWorldPoint(pointer.x,pointer.y);
        for(const item of [...wallLayout.decorations].reverse()){
            const sprite=renderer?.sprites.get(item.id);
            if(!sprite?.visible || !sprite.getBounds().contains(p.x,p.y))continue;
            if(!this.prepare())return false;
            this.selected=item;
            this.type=item.type;
            this.mode='selected';
            this.updateStatus(catalogTR(WallDecorationData[item.type].name));
            return true;
        }
        return false;
    }

    startStored999(type){
        if(!Object.hasOwn(WallDecorationData,type)||!this.scene.furnitureInventory?.has(type)||!this.prepare())return false;
        this.type=type;
        this.mode='stored';
        this.updateStatus('Envanterden yerleştir · '+catalogTR(WallDecorationData[type].name));
        return true;
    }

    store999(){
        if(!this.active||this.mode!=='selected'||!this.scene.buildSystem.active||!this.selected)return;
        if(!storeWall999(this.scene.furnitureInventory,this.selected))return;
        this.commit();
        this.stop();
    }

    startPurchase(type) {
        if (!Object.hasOwn(WallDecorationData, type)) {
            return false;
        }

        const data = WallDecorationData[type];
        const economy = this.scene.economy;

        if (
            economy.level < data.requiredLevel ||
            !(data.currency==='cash'?economy.canAffordCash(data.price):economy.canAfford(data.price))
        ) {
            return false;
        }

        if (!this.prepare()) return false;

        this.mode = 'buy';
        this.type = type;

        this.updateStatus(
            `${catalogTR(data.name)} — ${data.price} ${data.currency==='cash'?'nakit':'jeton'}. Duvar bölümü seç.`
        );

        return true;
    }

    startEdit() {
        if (!this.prepare()) return false;

        this.mode = 'select';
        this.type = null;

        this.updateStatus('Duvar süsü seç.');

        return true;
    }

    stop(reopen = true) {
        this.active = false;
        this.mode = null;
        this.type = null;
        this.selected = null;

        this.preview.clear();
        this.ghost998?.setVisible(false);
        this.status.hidden = true;

        if (reopen && this.scene.buildSystem.active) {
            this.scene.buildUI.panel.classList.remove('hidden');
            this.scene.buildUI.refresh();
        }
    }

    updateStatus(message) {
        this.status.hidden = false;
        this.status.replaceChildren();

        const label = document.createElement('strong');
        label.textContent = message;

        this.status.appendChild(label);

        if (this.selected && this.mode === 'selected') {
            const move = document.createElement('button');
            move.textContent = 'Taşı';

            move.onclick = () => {
                this.mode = 'move';

                this.updateStatus(
                    'Yeni bir duvar bölümü seç.'
                );
            };

            const sell = document.createElement('button');

            const price = Math.floor(
                WallDecorationData[this.selected.type].price / 2
            );

            sell.textContent = `Sat (${price})`;
            sell.onclick = () => this.sellSelected();

            const store=document.createElement('button');
            store.textContent='Depoya kaldır';
            store.onclick=()=>this.store999();
            if(WallDecorationData[this.selected.type].currency==='cash')sell.textContent='Sat ('+price+' nakit)';
            this.status.append(move,store,sell);
        }

        const cancel = document.createElement('button');
        cancel.textContent = 'İptal';
        cancel.onclick = () => this.stop();

        this.status.appendChild(cancel);
    }

    getTarget(pointer) {
        const point = this.scene.cameras.main.getWorldPoint(
            pointer.x,
            pointer.y
        );

        return getWallSectionAt(point.x, point.y);
    }

    getDecorationAt(target) {
        return wallLayout.decorations.find(item =>
            item.side === target.side &&
            Math.floor(item.position / 2) === target.section
        ) ?? null;
    }

    isValid(target) {
        return canPlaceDecoration(
            this.type,
            target.side,
            target.section * 2,
            this.mode === 'move' ? this.selected : null
        );
    }

    drawPreview(pointer) {
        this.preview.clear();
        this.ghost998?.setVisible(false);

        if (!this.active) return;

        const target = this.getTarget(pointer);

        if (!target) return;

        let valid;

        if (this.mode === 'buy' || this.mode === 'stored' || this.mode === 'move') {
            valid = this.isValid(target);
            const texture=getWallDecorationTexture(this.type);
            if(valid && this.scene.textures.exists(texture)){
                if(!this.ghost998) this.ghost998=this.scene.add.image(0,0,texture).setDepth(100013).setAlpha(.8);
                this.ghost998.setTexture(texture).setVisible(true);
                Renderer998.prototype.fit998(this.ghost998,{
                    type:this.type,side:target.side,position:target.section*2,width:WallDecorationData[this.type].width
                });
            }
        } else {
            valid = Boolean(this.getDecorationAt(target));
        }

        const points = getWallSectionPolygon(
            target.side,
            target.section
        );

        const color = valid ? 0x79c83e : 0xe34d4d;

        this.preview.fillStyle(color, 0.20);
        this.preview.fillPoints(points, true);

        this.preview.lineStyle(3, color, 0.95);
        this.preview.strokePoints(points, true);
    }

    handleClick(pointer) {
        if (!this.scene.buildSystem.active) {
            this.stop(false);
            return;
        }

        const target = this.getTarget(pointer);

        if (!target) return;

        if (
            this.mode === 'select' ||
            this.mode === 'selected'
        ) {
            const item = this.getDecorationAt(target);

            if (!item) return;

            this.selected = item;
            this.type = item.type;
            this.mode = 'selected';

            this.updateStatus(
                catalogTR(WallDecorationData[item.type].name)
            );

            return;
        }

        if (!this.isValid(target)) {
            this.updateStatus('Bu duvar bölümü dolu.');
            return;
        }

        let success = false;
        if(this.mode==='stored')success=placeWall999(this.scene.furnitureInventory,this.type,target.side,target.section*2);

        if (this.mode === 'buy') {
            success = purchaseDecoration(
                this.scene.economy,
                this.type,
                target.side,
                target.section * 2
            );
        }

        if (this.mode === 'move') {
            success = moveDecoration(
                this.selected.id,
                target.side,
                target.section * 2
            );
        }

        if (!success) {
            this.updateStatus('Yerleştirme başarısız.');
            return;
        }

        this.commit();
        this.stop();
    }

    sellSelected() {
        if (!this.active || !this.selected) return;

        if (!this.scene.buildSystem.active) {
            this.stop(false);
            return;
        }

        if (!sellDecoration(
            this.scene.economy,
            this.selected.id
        )) {
            return;
        }

        this.commit();
        this.stop();
    }

    commit() {
        this.scene.walls.draw();

        this.scene.luxurySystem?.refresh();

        this.scene.saveSystem?.save(false);
    }
}




