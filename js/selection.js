// IDs de la selección editorial de la portada.
const selectedIds=[177,178,188,185];
window.renderSelection=()=>{
    const picks=selectedIds.map(product).filter(Boolean);
    const section=$('#selection')||document.createElement('section');
    section.id='selection';
    section.className='container';
    section.hidden=!picks.length;
    section.innerHTML=`<h2 class="section-title">✦ ${t('Selección de XAM','XAM picks')}</h2>
        <div class="shop-grid">${picks.map((p,i)=>card(p,i,true).replaceAll('slides-','pick-')).join('')}</div>`;
    $('#new-products-grid').closest('section').after(section);
};
if(productos.length)window.renderSelection();
