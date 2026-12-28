const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const t = (es,en) => idiomaActual === 'es' ? es : en;
const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const money = n => '$'+n.toLocaleString(t('es-CO','en-US')) + t('',' COP');
const active = () => productos.filter(p=>p.activo);
const product = id => productos.find(p=>p.id===Number(id)&&p.activo);
const label = key => categories[key] ? t(...categories[key]) : key;
const fold = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const icon = name => `<i aria-hidden="true" class="bi bi-${name}"></i>`;
const read = key => {
    try {
        const a=JSON.parse(localStorage.getItem(key));
        return Array.isArray(a) ? a : [];
    } catch { return []; }
};
const favorites = new Set(read('xam-favorites'));
const params = new URLSearchParams(location.search);
const grid = $('#product-grid');
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
// Use only the already loaded thumbnail to fill space around wide photos.
document.addEventListener('load',({target:img})=>{
    if(img.id==='feature'&&!reducedMotion.matches){
        img.animate([{opacity:.45},{opacity:1}],{duration:230});
    }
    if(!img.matches?.('.shop-grid .carousel-item img'))return;
    const frame=img.parentElement;
    const ratio=img.naturalWidth/img.naturalHeight;
    if(Math.abs(ratio-.8)>.015){
        frame.style.setProperty('--photo','url("'+img.currentSrc.replaceAll('"','%22')+'")');
        frame.classList.add('framed');
        frame.classList.toggle('portrait',ratio<.8);
    }
    img.classList.add('ready');
},true);
const reveal=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){
        entry.target.classList.add('revealed');
        reveal.unobserve(entry.target);
    }
});
function revealCards(container,skip=0){
    for(const card of Array.from(container.children).slice(skip)){
        if(!card.matches('.product-card'))continue;
        card.classList.add('entering');
        reveal.observe(card);
    }
}
const filters = {q:'',category:'',price:'',sort:'new',limit:24,fav:params.has('favorites'),...history.state?.filters};
let current, photo=0, lastPick;
const dialog = document.createElement('dialog');
dialog.className='sheet';
dialog.setAttribute('aria-labelledby','detail-name');
document.body.append(dialog);
const urlFor = id => new URL('products.html?id='+id,location.href).href;
function heart(id){
    const on=favorites.has(id);
    return `<button class="like" data-like="${id}" aria-pressed="${on}" aria-label="${t('Favoritos','Favorites')}">${icon(on?'heart-fill':'heart')}</button>`;
}
function updateFavorites(){
    const n=[...favorites].filter(product).length;
    const badge=n?`<small>${n}</small>`:'';
    const title=t('Favoritos','Favorites');
    if(!grid){
        const link=$('#quick [data-favorites]');
        if(!link)return;
        link.setAttribute('aria-label',title+(n?' '+n:''));
        link.innerHTML=icon('heart')+badge;
        return;
    }
    const fav=$('[data-fav]');
    fav.hidden=false;
    fav.setAttribute('aria-pressed',String(filters.fav));
    fav.innerHTML=icon(filters.fav?'heart-fill':'heart')+' '+title+badge;
}
function navigation(){
    $('#quick').innerHTML=`${$('#cart-page')?'<a href="products.html?favorites" data-favorites></a>':''}
    <a href="cart.html" data-cart aria-label="${t('Carrito','Cart')}">${icon('bag')}<small id="bag-count"></small></a>`;
    if(!grid)updateFavorites();
}
function card(p,index,home=false){
    const id='slides-'+p.id;
    const multiple=p.imagenes.length>1;
    return `<article class="product-card">
      <div class="media-box">
        <div class="carousel slide" id="${id}" data-bs-interval="false">
          <div class="carousel-inner">
          ${p.imagenes.map((src,i)=>`<a href="products.html?id=${p.id}" data-open="${p.id}" data-photo="${i}" class="carousel-item ${i?'':'active'}">
             <img ${atributosImagen(esc(src),i>0,!home&&index<4&&!i)} alt="${esc(p.nombre[idiomaActual])}">
          </a>`).join('')}
          </div>
          ${multiple?['prev','next'].map((dir,i)=>`<button class="carousel-control-${dir}" data-bs-target="#${id}" data-bs-slide="${dir}" aria-label="${i?t('Siguiente','Next'):t('Anterior','Previous')}"><span class="carousel-control-${dir}-icon"></span></button>`).join(''):''}
        </div>
        ${heart(p.id)}
      </div>
      <div class="info">
        <a href="products.html?id=${p.id}" data-open="${p.id}">${esc(p.nombre[idiomaActual])}</a>
        <strong>${money(p.precio)}</strong>
        <button class="add" data-add="${p.id}">${icon('bag-plus')} ${t('Agregar','Add to cart')}</button>
      </div>
    </article>`;
}
function tools(){
    const counts=new Map();
    active().forEach(p=>counts.set(p.categoria,(counts.get(p.categoria)||0)+1));
    const select=(key,title,values)=>`<select id="${key}" aria-label="${title}">${values.map(([k,v])=>`<option value="${k}" ${k===filters[key]?'selected':''}>${v}</option>`).join('')}</select>`;
    const search=t('Busca por nombre, color o referencia','Search by name, color or ID');
    $('#tools').innerHTML=`<div class="toolbar">
      <label>${icon('search')}<input type="search" id="q" aria-label="${search}" placeholder="${search}" value="${esc(filters.q)}"></label>
      ${select('category',t('Categoría','Category'),[['',t('Todas las categorías','All categories')],...[...counts].sort(([a],[b])=>label(a).localeCompare(label(b))).map(([k,n])=>[k,label(k)+' ('+n+')'])])}
      ${select('price',t('Precio','Price in COP'),[
        ['',t('Precios','Price (COP)')],
        ['low',t('Menos de $20.000','Under $20,000')],
        ['mid',t('$20.000 – $50.000','$20,000 – $50,000')],
        ['high',t('$50.001 – $100.000','$50,001 – $100,000')],
        ['top',t('Más de $100.000','Over $100,000')]
      ])}
      ${select('sort',t('Orden','Sort'),[['new',t('Novedades','Newest')],['asc',t('Precio ↑','Price ↑')],['desc',t('Precio ↓','Price ↓')],['az','A – Z'],['za','Z – A']])}
    </div>`;
    updateFavorites();
    $('[data-reset]').innerHTML=icon('arrow-counterclockwise')+' '+t('Limpiar','Reset');
}
function renderGrid(skip=0){
    if(!grid)return;
    const url=new URL(location.href);
    if(filters.fav)url.searchParams.set('favorites','1');else url.searchParams.delete('favorites');
    history.replaceState({...history.state,filters},'',url);
    const words=fold(filters.q.trim()).split(/\s+/);
    const list=active().filter(p=>{
        if(filters.fav&&!favorites.has(p.id)||filters.category&&filters.category!==p.categoria)return false;
        const range=p.precio<20000?'low':p.precio<=50000?'mid':p.precio<=100000?'high':'top';
        if(filters.price&&range!==filters.price)return false;
        const text=fold([...Object.values(p.nombre),...Object.values(p.descripcion),...(categories[p.categoria]||[])].join(' '));
        return words.every(w=>/^#?\d+$/.test(w)?Number(w.replace('#',''))===p.id:text.includes(w));
    });
    list.sort((a,b)=>{
        const cmp=a.nombre[idiomaActual].localeCompare(b.nombre[idiomaActual],idiomaActual);
        return ({asc:a.precio-b.precio,desc:b.precio-a.precio,az:cmp,za:-cmp,new:b.id-a.id})[filters.sort];
    });
    const visible=list.slice(0,filters.limit);
    $('#results').innerHTML=`<strong>${visible.length}</strong> ${t('de','of')} ${list.length}<span class="visually-hidden">${t(' productos',' products')}</span>`;
    $('[data-reset]').hidden=!(filters.q||filters.category||filters.price||filters.fav||filters.sort!=='new');
    for(const card of grid.children)reveal.unobserve(card);
    all('#product-grid .carousel').forEach(el=>window.bootstrap?.Carousel.getInstance(el)?.dispose());
    grid.innerHTML=visible.map((p,i)=>card(p,i)).join('')||`<p class="empty">${filters.fav?t('No hay favoritos con estos filtros.','No favorites match these filters.'):t('Sin resultados. Prueba otra búsqueda.','No results. Try another search.')}</p>`;
    revealCards(grid,skip);
    $('#more').innerHTML=list.length>visible.length?`<button class="outline" data-more>✦ ${t('Cargar más','Load more')}</button>`:'';
}
function showPhoto(i){
    photo=(i+current.imagenes.length)%current.imagenes.length;
    $('#feature').src=corregirRutaImagen(current.imagenes[photo]);
    $('#feature').classList.remove('zoomed');
    all('[data-thumb]').forEach((el,n)=>el.setAttribute('aria-pressed',String(n===photo)));
}
function openDetail(p,i=0,random=false){
    if(!p)return;
    current=p;
    const related=active().filter(q=>q.id!==p.id&&q.categoria===p.categoria).slice(-3);
    dialog.innerHTML=`<button class="dismiss" data-close aria-label="${t('Cerrar','Close')}">×</button>
    <div class="detail-layout">
      <div><button class="zoom" aria-label="Zoom" data-zoom><img id="feature" alt="${esc(p.nombre[idiomaActual])}"></button>
      <div class="thumbs">${p.imagenes.length>1?p.imagenes.map((src,n)=>`<button data-thumb="${n}" aria-label="${t('Foto','Photo')} ${n+1}"><img ${atributosImagen(esc(src))} alt=""></button>`).join(''):''}</div></div>
      <div class="summary">
        <small>${label(p.categoria)} · #${p.id}</small>
        <h2 id="detail-name">${esc(p.nombre[idiomaActual])}</h2>
        <strong>${money(p.precio)}</strong>
        <p>${esc(p.descripcion[idiomaActual])}</p>
        <div class="detail-actions"><input id="units" aria-label="${t('Cantidad','Quantity')}" type="number" min="1" step="1" value="1"><button class="add" data-add="${p.id}">${t('Agregar al carrito','Add to cart')}</button>${heart(p.id)}</div>
        <button class="outline wide" data-buy="${p.id}">${t('Comprar ahora','Buy now')}</button>
        <button data-share>${icon('share')} ${t('Compartir','Share')}</button> · <button data-copy>${t('Copiar enlace','Copy link')}</button>
        <small id="copy-status" role="status"></small>
        ${random?`<button class="outline wide" data-random>✦ ${t('Sorpréndeme otra vez','Surprise me again')}</button>`:''}
        ${related.length?`<h3>${t('Completa tu look','Complete your look')}</h3><div class="related">${related.map(q=>`<button data-open="${q.id}"><img ${atributosImagen(esc(q.imagenes[0]))} alt="${esc(q.nombre[idiomaActual])}"><small>${money(q.precio)}</small></button>`).join('')}</div>`:''}
      </div>
    </div>`;
    showPhoto(i);
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
}
function pick(){
    const choices=active().filter(p=>p.id!==lastPick);
    const p=choices[Math.floor(Math.random()*choices.length)]||active()[0];
    if(p){lastPick=p.id;openDetail(p,0,true);}
}

const spanishTitle = document.title;
function render(){
    document.documentElement.lang=idiomaActual;
    $('#to-top')?.setAttribute('aria-label',t('Volver arriba','Back to top'));
    const pageName = grid ? 'Catalog' : $('#cart-page') ? 'Cart' : 'Gothic & Alternative Fashion in Colombia';
    document.title=t(spanishTitle,pageName+' | XAM Goth Apparel');
    $('.navbar-toggler').setAttribute('aria-label',t('Menú','Menu'));
    $('#languageDropdown').setAttribute('aria-label',t('Idioma','Language'));
    const about=$('img[src$="about-placeholder.webp"]');
    if(about){
        about.alt=traducciones['about-title'][idiomaActual];
        $('.chain-divider').alt='';
        $('img[src$="shipping-colombia.webp"]').alt=t('Envíos a toda Colombia','Shipping across Colombia');
        all('.location-card iframe').forEach(frame=>{
            const key=frame.closest('.location-card').querySelector('.location-name').dataset.i18n;
            frame.title=t('Mapa de ','Map of ')+traducciones[key][idiomaActual];
        });
    }
    $('#current-lang').textContent=idiomaActual.toUpperCase();
    all('[data-i18n]').forEach(el=>{
        const text=traducciones[el.dataset.i18n];
        if(text)el.innerHTML=text[idiomaActual];
    });
    navigation();
    if(grid){tools();renderGrid();}
    if($('#new-products-grid')){
        const home=$('#new-products-grid');
        for(const card of home.children)reveal.unobserve(card);
        home.innerHTML=active().sort((a,b)=>b.id-a.id).slice(0,4).map((p,i)=>card(p,i,true)).join('');
        revealCards(home);
    }
    renderCart();
    faq();
}
function faq(){
    const box=$('#faq')||document.createElement('section');
    box.id='faq';
    box.innerHTML=`<div class="container"><h2 class="section-title">✦ ${t('Preguntas frecuentes','Frequently asked questions')}</h2>`+[
      [t('¿Hacen envíos a toda Colombia?','Do you ship across Colombia?'),traducciones['shipping-text2'][idiomaActual]],
      [t('¿Cómo hago mi pedido?','How do I place my order?'),t('Agrega tus productos, revisa el carrito y envía el mensaje de WhatsApp para confirmar disponibilidad, envío y pago.','Add items, review your cart and send the WhatsApp message to confirm availability, shipping and payment.')],
      [t('¿Dónde puedo ver los productos?','Where can I see the products?'),`<a href="index.html#locations">${t('Puntos de venta y horarios en Villavicencio','Villavicencio locations and hours')}</a>`],
      [t('Tallas, pagos y cambios','Sizing, payment and exchanges'),`<a href="https://wa.me/573123271353">${t('Consulta las opciones de tu producto por WhatsApp antes de comprar.','Ask us about options for your item on WhatsApp before ordering.')}</a>`]
    ].map(([q,a],i)=>`<div class="question">
        <button type="button" aria-expanded="false" aria-controls="answer-${i}">${q}</button>
        <div id="answer-${i}" class="answer" inert><div><p>${a}</p></div></div>
    </div>`).join('')+'</div>';
    box.onclick=e=>{
        const button=e.target.closest('button[aria-controls]');
        if(!button)return;
        const open=button.getAttribute('aria-expanded')==='true';
        button.setAttribute('aria-expanded',String(!open));
        button.nextElementSibling.inert=open;
    };
    $('.footer-wrapper').before(box);
}
$('#tools')?.addEventListener('input',e=>{
    filters[e.target.id]=e.target.value;
    filters.limit=24;
    renderGrid();
});
document.addEventListener('click',async e=>{
    const el=e.target.closest('button,a');
    if(!el||e.ctrlKey||e.metaKey||e.shiftKey)return;
    const d=el.dataset;
    if(d.lang){
        idiomaActual=d.lang;
        localStorage.setItem('xam-lang',d.lang);
        render();
    }else if(d.open){
        e.preventDefault();
        openDetail(product(d.open),Number(d.photo||0));
    }else if(d.i18n==='surprise'||'random' in d){
        e.preventDefault();pick();
    }else if('close' in d)el.closest('dialog').close();
    else if('thumb' in d)showPhoto(+d.thumb);
    else if('zoom' in d)$('#feature').classList.toggle('zoomed');
    else if('copy' in d||'share' in d){
        const url=urlFor(current.id);
        try{
            if('share' in d&&navigator.share)await navigator.share({title:current.nombre[idiomaActual],url});
            else {await navigator.clipboard.writeText(url);$('#copy-status').textContent=t('Enlace copiado','Link copied');}
        }catch(err){if(err.name!=='AbortError')$('#copy-status').textContent=url;}
    }else if(d.like){
        const id=Number(d.like);
        if(favorites.has(id))favorites.delete(id);else favorites.add(id);
        localStorage.setItem('xam-favorites',JSON.stringify([...favorites]));
        all('[data-like="'+id+'"]').forEach(b=>b.outerHTML=heart(id));
        updateFavorites();
        if(filters.fav)renderGrid();
    }else if('more' in d){
        filters.limit+=24;
        renderGrid(filters.limit-24);
        grid.children[filters.limit-24]?.querySelector('a')?.focus({preventScroll:true});
    }else if('reset' in d||'fav' in d){
        if('reset' in d)Object.assign(filters,{q:'',category:'',price:'',sort:'new',fav:false});
        else filters.fav=!filters.fav;
        filters.limit=24;
        tools();renderGrid();
    }
});
dialog.addEventListener('keydown',e=>{
    if(e.target.tagName==='INPUT')return;
    if(e.key==='ArrowRight')showPhoto(photo+1);
    if(e.key==='ArrowLeft')showPhoto(photo-1);
});
dialog.addEventListener('close',()=>{
    const url=new URL(location.href);
    url.searchParams.delete('id');
    history.replaceState(history.state,'',url);
});
document.addEventListener('click',e=>{
    if(e.target.tagName==='DIALOG'){
        const r=e.target.getBoundingClientRect();
        if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();
    }
});
async function catalog(){
    const response=await fetch('data/productos.json',{cache:'no-cache'});
    if(!response.ok)throw Error('catalog');
    const rows=await response.json();
    if(!Array.isArray(rows)||!rows.length)throw Error('catalog');
    return rows;
}
async function start(){
    idiomaActual=localStorage.getItem('xam-lang')==='en'?'en':'es';
    try{productos=await catalog();}
    catch{
        const message=document.createElement('button');
        message.className='outline';
        message.textContent=t('Error de carga. Reintentar','Loading failed. Retry');
        message.onclick=()=>location.reload();
        $('section').prepend(message);
        return;
    }
    reconcile();
    render();
    if(grid&&history.state?.scrollY)document.body.scrollTop=history.state.scrollY;
    if(params.has('id')){
        const p=product(params.get('id'));
        if(p)openDetail(p);
        else notice(t('Este producto no está disponible','This product is unavailable'));
    }
}
window.addEventListener('pagehide',()=>{if(grid)history.replaceState({...history.state,scrollY:document.body.scrollTop||window.scrollY},'');});
if(grid){
    const topButton=document.createElement('button');
    topButton.id='to-top';
    topButton.innerHTML=icon('arrow-up');
    topButton.hidden=true;
    document.body.append(topButton);
    document.addEventListener('scroll',()=>{
        topButton.hidden=Math.max(window.scrollY,document.body.scrollTop)<innerHeight;
    },{capture:true,passive:true});
    topButton.onclick=()=>{
        $('.header-wrapper').scrollIntoView({behavior:reducedMotion.matches?'instant':'smooth'});
        $('#q')?.focus({preventScroll:true});
    };
}
start();
