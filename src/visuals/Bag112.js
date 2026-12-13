export function carry112(c,x,y,depth){
    if(!c.basket.length || !c.scene.textures?.exists?.('bag112')){
        c.bag112?.setVisible(false);
        return;
    }
    const left = c.facing < 0;
    if(!c.bag112){
        c.bag112 = c.scene.add.image(x,y,'bag112')
            .setOrigin(493/1024,172/1024)
            .setDisplaySize(42,42);
    }
    c.bag112.setPosition(x+(left?-16:16),y-29)
        .setDepth(depth+(c.direction==='back'?0.1:0.5))
        .setFlipX(left).setVisible(true);
}
