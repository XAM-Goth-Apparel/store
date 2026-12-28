let noticeTimer;
window.showNotice=text=>{
    clearTimeout(noticeTimer);
    const box=$('#flash')||document.createElement('aside');
    box.id='flash';
    box.setAttribute('role','status');
    box.innerHTML=`<span>${icon('bag-check')} ${esc(text)}</span>
        <a href="cart.html" data-cart>${t('Ver carrito','View cart')} →</a>
        <button aria-label="${t('Cerrar','Close')}">×</button>`;
    box.onclick=()=>box.remove();
    document.body.append(box);
    noticeTimer=setTimeout(()=>box.remove(),4500);
};
