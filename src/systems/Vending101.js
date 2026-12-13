export function sellOne(system,customer,item){
    const {usePrice:price,xp}=item.data;
    if(!item.active || !customer.active || item.data.category!=='coinop' ||
        !Number.isSafeInteger(item.loads) || item.loads<1 ||
        customer.getRemainingBudget()<price || !system.economy.earn(price))return false;
    item.loads--;
    customer.budget-=price;
    system.totalRevenue+=price;
    item.totalRevenue+=price;
    system.economy.addXP(xp);
    return true;
}

export function fillNow(system,item){
    if(!item?.active||item.busy||item.data.category!=='coinop'||item.loads!==0||
       !system.placement.items.includes(item))return false;
    if(!system.economy.spend(item.data.reloadCost)){
        system.scene.showMessage('Yeterli jeton yok.');
        return false;
    }
    item.loads=item.data.maxLoads;
    item.draw();
    system.ui.refresh();
    const saved=system.scene.saveSystem?.save(false);
    system.scene.showMessage(saved===false?'Otomat doldu ancak kayıt başarısız oldu.':item.data.name+' dolduruldu. −'+item.data.reloadCost+' jeton');
    return true;
}
