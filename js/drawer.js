const drawer=document.createElement('dialog');
drawer.className='bag';
drawer.setAttribute('aria-labelledby','bag-title');
document.body.append(drawer);
document.addEventListener('click',e=>{
    if(!e.target.closest('[data-cart]')||e.ctrlKey||e.metaKey||e.shiftKey||$('#cart-page')||!productos.length)return;
    e.preventDefault();
    drawer.innerHTML=`<button class="dismiss" data-close aria-label="${t('Cerrar','Close')}">×</button>
      <h2 id="bag-title">${traducciones['cart-title'][idiomaActual]}</h2>
      <div id="bag-body"></div>
      <a href="cart.html">${t('Ver carrito completo','View full cart')} →</a>
      <button class="wide outline" data-close>${traducciones['cart-continue'][idiomaActual]}</button>`;
    drawer.showModal();
    renderCart();
});
