// Cart entries retain the legacy image and price fields for existing sessions.
let cart=[], changes=[], checking=false;
function countCart(){return cart.reduce((n,item)=>n+item.quantity,0);}
function save(){
    localStorage.setItem('xam-cart',JSON.stringify(cart));
}
function reconcile(){
    const verified=[];
    for(const item of read('xam-cart')){
        // Old catalog entries 57 and 116 shared their IDs with a second design.
        let id=item.id;
        if(id===116&&item.imagen?.includes('aretes hoe.'))id=117;
        if(id===57&&item.imagen?.includes('aretes esqueleto.'))id=58;
        const p=product(id);
        if(!p||!Number.isSafeInteger(item.quantity)||item.quantity<1){
            changes.push('#'+id+t(' ya no está disponible.',' is no longer available.'));
            continue;
        }
        if(p.precio!==item.precio)changes.push('#'+id+' '+money(Number(item.precio))+' → '+money(p.precio));
        verified.push({id:p.id,nombre:p.nombre,imagen:p.imagenes[0],precio:p.precio,quantity:item.quantity});
    }
    cart=verified;
    if(changes.length)sessionStorage.setItem('xam-changes',JSON.stringify(changes));
    save();
}
function notice(text){
    if(window.showNotice)return window.showNotice(text);
    const bar=$('#notice')||document.createElement('div');
    bar.id='notice';
    bar.setAttribute('role','status');
    bar.textContent=text;
    $('.header-wrapper').after(bar);
    setTimeout(()=>bar.remove(),4000);
}
function updateBagCount(){
    const count=$('#bag-count');
    if(!count)return;
    const n=countCart();
    count.parentElement.setAttribute('aria-label',t('Carrito','Cart')+(n?' '+n:''));
    if(Number(count.textContent)===n)return;
    count.textContent=n||'';
    if(n&&!reducedMotion.matches)count.animate(
        [{transform:'scale(1)'},{transform:'scale(1.55)',color:'#a62144'},{transform:'scale(1)'}],
        {duration:380,easing:'ease-out'});
}
function renderCart(){
    for(const control of all('[data-clear], .bag > a[href="cart.html"]'))control.hidden=!cart.length;
    if($('#cart-page')||$('#bag-body')){
        if(!changes.length)changes=JSON.parse(sessionStorage.getItem('xam-changes')||'[]');
        if($('#cart-page')||$('#bag-body')?.closest('dialog')?.open)sessionStorage.removeItem('xam-changes');
    }
    updateBagCount();
    const total=cart.reduce((sum,p)=>sum+p.precio*p.quantity,0);
    const items=cart.map(p=>`<div class="bag-row">
        <a href="products.html?id=${p.id}"><img ${atributosImagen(esc(p.imagen))} alt="${esc(p.nombre[idiomaActual])}"></a>
        <div><small>#${p.id}</small><br>${esc(p.nombre[idiomaActual])}
        <div class="stepper"><button data-minus="${p.id}" aria-label="${t('Restar','Decrease')}" ${p.quantity<=1?'disabled':''}>−</button> ${p.quantity} <button data-plus="${p.id}" aria-label="${t('Sumar','Increase')}">+</button></div></div>
        <div><strong>${money(p.precio*p.quantity)}</strong><button data-delete="${p.id}">${t('Quitar','Remove')}</button></div>
    </div>`).join('');
    for(const box of all('#cart-page,#bag-body')){
        box.innerHTML=(changes.length?`<p role="alert">${t('Revisa estos cambios','Review these changes')}<br>${changes.map(esc).join('<br>')}</p>`:'')+
        (items?items+`<dl class="bill">
          <dt>Subtotal</dt><dd>${money(total)}</dd>
          <dt>${icon('truck')} ${t('Envío','Shipping')}</dt>
          <dd>${t('Por cotizar según destino','Quoted by destination')}</dd>
        </dl>
        <button class="add wide" data-order ${checking?'disabled':''}>${icon('whatsapp')} ${traducciones['cart-checkout'][idiomaActual]}</button>`:
        `<p>${traducciones['cart-empty'][idiomaActual]}</p>`);
    }
}
function orderURL(){
    const lines=cart.map(p=>`#${p.id} · ${p.nombre[idiomaActual]} × ${p.quantity} — ${money(p.precio*p.quantity)}`);
    const total=cart.reduce((n,p)=>n+p.precio*p.quantity,0);
    const message=['🖤 *XAM Goth Apparel*','',...lines,'','*Subtotal '+money(total)+'*',
        t('Envío por cotizar. ¿Me confirman disponibilidad y costo de envío?','Shipping pending. Could you confirm availability and shipping costs?')].join('\n');
    return 'https://wa.me/573123271353?text='+encodeURIComponent(message);
}
async function checkout(){
    if(checking||!cart.length)return;
    checking=true;
    const before=JSON.stringify(cart);
    renderCart();
    try{
        productos=await catalog();
        reconcile();
        if(!cart.length||before!==JSON.stringify(cart)){
            changes.push(t('El carrito cambió. Revísalo antes de continuar.','Cart updated. Review before continuing.'));
            return;
        }
        location.assign(orderURL());
    }catch{
        changes.push(t('No se pudo verificar el pedido. Reintenta.','Order verification failed. Try again.'));
    }finally{checking=false;renderCart();}
}
document.addEventListener('click',e=>{
    const el=e.target.closest('button,a');
    if(!el)return;
    const d=el.dataset;
    if('order' in d)return checkout();
    if(d.add||d.buy){
        const input=el.closest('dialog')?.querySelector('#units');
        if(input&&!input.reportValidity())return;
        const qty=input?input.valueAsNumber:1;
        if(!Number.isSafeInteger(qty)||qty<1)return;
        const p=product(d.add||d.buy);
        if(!p)return;
        const old=cart.find(row=>row.id===p.id);
        if(old)old.quantity+=qty;
        else cart.push({id:p.id,nombre:p.nombre,precio:p.precio,imagen:p.imagenes[0],quantity:qty});
        save();renderCart();
        if(dialog.open)dialog.close();
        if(d.buy)location.assign('cart.html');
        else notice(p.nombre[idiomaActual]+t(' · En tu carrito',' · Added to cart'));
        return;
    }
    if('clear' in d){
        if(!cart.length||!confirm(t('¿Vaciar el carrito?','Clear your cart?')))return;
        cart=[];
    }else if(d.minus||d.plus||d.delete){
        const item=cart.find(p=>p.id===Number(d.minus||d.plus||d.delete));
        if(!item)return;
        if(d.delete)cart=cart.filter(p=>p!==item);
        else item.quantity=Math.max(1,item.quantity+(d.plus?1:-1));
    }else return;
    save();renderCart();
});
window.addEventListener('storage',e=>{
    if(e.key==='xam-cart'&&productos.length){cart=read('xam-cart');renderCart();}
});
window.addEventListener('pageshow',e=>{
    if(e.persisted&&productos.length){reconcile();renderCart();}
});
