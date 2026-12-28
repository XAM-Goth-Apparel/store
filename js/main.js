// ==================================================
// 1. SISTEMA DE IDIOMAS
// ==================================================

let idiomaActual = 'es';
let productos = [];

// Rutas relativas compatibles con GitHub Pages y con carritos anteriores.
function corregirRutaImagen(ruta) {
    if (!ruta) return '';
    return ruta.replace(/^\/assets\//, 'assets/')
        .replace(/^(assets\/images\/product1(?:-[234])?)\.png$/, '$1.webp');
}

function atributosImagen(ruta, diferida = false, inmediata = false) {
    const original = corregirRutaImagen(ruta);
    const miniatura = original.replace(/^assets\/images\/(.+\.webp)$/i, 'assets/thumbs/$1');
    const atributo = diferida ? 'data-src' : 'src';
    const carga = inmediata ? 'eager' : 'lazy';
    return `${atributo}="${miniatura}" data-original="${original}" loading="${carga}" decoding="async"`;
}

// Los productos nuevos pueden publicarse antes de generar sus miniaturas.
document.addEventListener('error', ({ target }) => {
    if (!target.matches?.('img[data-original]')) return;
    const original = target.dataset.original;
    delete target.dataset.original;
    if (original && target.getAttribute('src') !== original) target.src = original;
}, true);

document.addEventListener('slide.bs.carousel', ({ relatedTarget }) => {
    const img = relatedTarget?.querySelector('img[data-src]');
    if (!img) return;
    img.loading = 'eager';
    img.src = img.dataset.src;
    delete img.dataset.src;
});

const traducciones = {
    'nav-home': { es: 'Inicio', en: 'Home' },
    'nav-products': { es: 'Productos', en: 'Products' },
    'hero-title': { es: 'XAM', en: 'XAM' },
    'hero-subtitle': { es: 'Para los que viven fuera del molde', en: 'For those who break the mold' },
    'hero-cta': { es: 'Explorar colección', en: 'Explore collection' },
    'about-title': { es: 'Sobre XAM', en: 'About XAM' },
    'about-highlight-1': { es: 'Nacimos lejos.', en: 'We were born far away.' },
    'about-highlight-2': { es: 'Pero encontramos nuestro lugar aquí.', en: 'But we found our place here.' },
    'about-text1': { 
        es: 'XAM Goth Apparel nació en Australia, Perth WA, buscando algo que simplemente no encontrábamos: una propuesta diferente para quienes querían vestir fuera de lo convencional.', 
        en: 'XAM Goth Apparel was born in Australia, Perth WA, searching for something we simply couldn\'t find: a different proposal for those who wanted to dress outside the conventional.' },
    'about-text2': { 
        es: 'Hoy, desde Colombia, seguimos con esa misma obsesión. Usamos las conexiones que hicimos en Australia para traer productos únicos a nuestro país. Amamos esta moda y queremos que más personas se enamoren de ella al entrar a nuestra tienda.', 
        en: 'Today, from Colombia, we continue with that same obsession. We use the connections we made in Australia to bring unique products to our country. We love this fashion and want more people to fall in love with it when they walk into our store.' },
    'about-highlight-3': { es: 'No queremos vestir a todos.', en: 'We don\'t want to dress everyone.' },
    'about-highlight-4': { es: 'Queremos vestir a los que siempre fueron diferentes.', en: 'We want to dress those who were always different.' },
    'new-title': { es: '🌙 Últimos productos', en: ' 🌙 New arrivals' },
    'new-subtitle': { es: 'Lo más nuevo que tenemos para ti', en: 'The newest we have for you' },
    'new-cta': { es: 'Ver todos los productos →', en: 'View all products →' },
    'new-empty': { es: 'Pronto tendremos nuevos productos.', en: 'We\'ll have new products soon.' },
    'value1-title': { es: 'Hecho a mano', en: 'Handcrafted' },
    'value1-desc': { es: 'Cada pieza es única y elaborada con atención al detalle.', en: 'Each piece is unique and crafted with attention to detail.' },
    'value2-title': { es: 'Sostenible', en: 'Sustainable' },
    'value2-desc': { es: 'Materiales eco-amigables y producción responsable.', en: 'Eco-friendly materials and responsible production.' },
    'value3-title': { es: 'Comunidad', en: 'Community' },
    'value3-desc': { es: 'Somos una tribu. Cada compra apoya el arte alternativo.', en: 'We are a tribe. Every purchase supports alternative art.' },
    'catalog-title': { es: 'Nuestros Productos', en: 'Our Products' },
    'filter-all': { es: 'Todos', en: 'All' },
    'add-to-cart': { es: 'Agregar al carrito', en: 'Add to cart' },
    'cart-title': { es: '✦ Tu selección', en: '✦ Your selection' },
    'cart-title-p': { es: 'Carrito', en: 'Cart' },
    'cart-empty': { es: 'Tu carrito está vacío.', en: 'Your cart is empty.' },
    'cart-total': { es: 'Total', en: 'Total' },
    'cart-checkout': { es: 'Comprar por WhatsApp', en: 'Buy via WhatsApp' },
    'cart-clear': { es: 'Vaciar carrito', en: 'Clear cart' },
    'cart-continue': { es: 'Seguir comprando', en: 'Continue shopping' },
    'no-products': { es: 'No hay productos disponibles en esta categoría.', en: 'No products available in this category.' },
    'why-title': { es: '¿Por qué XAM?', en: 'Why XAM?' },
    'why-subtitle': { es: 'Diferente por diseño. Auténtico por naturaleza.', en: 'Different by design. Authentic by nature.' },
    'why-point1-title': { es: 'No se ve en cualquier calle', en: 'Not seen on any street' },
    'why-point1-desc': { es: 'En Villavicencio, somos los únicos. En Colombia, de los pocos. Porque hay estilos que no se ven en cualquier calle, y el nuestro es uno de ellos.', en: 'In Villavicencio, we are the only ones. In Colombia, one of the few. Because there are styles that aren\'t seen on any street, and ours is one of them.' },
    'why-point2-title': { es: 'Comunidad antes que ventas', en: 'Community over sales' },
    'why-point2-desc': { es: 'No queremos que nos compres una vez y te olvides. Queremos que entres, te quedes, y sientas que esto también es tuyo.', en: 'We don\'t want you to buy once and forget us. We want you to walk in, stay, and feel that this is yours too.' },
    'why-point3-title': { es: 'Estilo que cruza océanos', en: 'Style that crosses oceans' },
    'why-point3-desc': { es: 'Cruzamos un océano para que no tengas que hacerlo tú. El estilo ya está aquí, solo falta que lo uses. Y cuando lo hagas, vas a entender por qué valió la pena.', en: 'We crossed an ocean so you don\'t have to. The style is already here, you just need to wear it. And when you do, you\'ll understand why it was worth it.' },
    'map-title': { es: '🕯️ Nuestra casa, Tu próxima parada', en: '🕯️ Our home, Your next stop' },
    'map-subtitle': { 
        es: 'Actualmente nuestros productos están disponibles en nuestros puntos de venta.<br><small>¡Visítanos y descubre nuestra colección en persona!</small>', 
        en: 'Our products are currently available at our stores.<br><small>Visit us and discover our collection in person!</small>' },
    'map-partner': { es: 'Nuestro socio', en: 'Our partner' },
    'map-partner-name': { es: 'Restaurante y Minimarket Coreano Saranghae', en: 'Saranghae Korean Restaurant & Minimarket' },
    'map-address-text': { es: 'Cra. 44 A N 18 70 Sur, Villavicencio', en: 'Cra. 44 A N 18 70 Sur, Villavicencio' },
    'map-hours-text': { es: 'Dom - Jue: 1:00 PM - 9:00 PM', en: 'Sun - Thu: 1:00 PM - 9:00 PM' },
    'map-store2-name': { es: 'Rincón XAM', en: 'XAM Corner' },
    'map-store2-address': { es: 'Calle 38A N29-29, Centro Comercial Covemeta', en: 'Calle 38A N29-29, Covemeta Shopping Center' },
    'map-store2-hours': { es: 'Lun - Vie: 10 AM - 4:30 PM. Sab: 10 AM - 2 PM', en: 'Mon - Fri: 10 AM - 4:30 PM. Sat: 10 AM - 2 PM' },
    'map-store2-type': { es: 'XAM Tienda oficial', en: 'XAM official store' },
    'map-note': { 
        es: 'XAM Goth Apparel es una marca independiente. Nuestros productos están disponibles en estos puntos de venta.', 
        en: 'XAM Goth Apparel is an independent brand. Our products are available at these stores.' },
    'shipping-title': { es: 'de nuestro armario al tuyo', en: 'From our closet to yours' },
    'shipping-text1': { 
        es: 'Sabemos lo que es querer algo y no poder tenerlo porque está lejos. Por eso decidimos que ningún rincón de Colombia se quede sin XAM.', 
        en: 'We know what it\'s like to want something and not be able to have it because it\'s far away. That\'s why we decided that no corner of Colombia should be without XAM.' },
    'shipping-text2': { 
        es: 'Hacemos envíos a todo el país con mensajería certificada. Tiempo estimado: <strong>3 a 7 días hábiles</strong>. El costo se calcula según tu ubicación.', 
        en: 'We ship nationwide with certified courier. Estimated time: <strong>3 to 7 business days</strong>. The cost is calculated based on your location.' 
    },
    'shipping-cta': { es: 'Donde sea que estés, XAM te espera.', en: 'Wherever you are, XAM awaits you.' },
    'footer-rights': { es: 'Todos los derechos reservados.', en: 'All rights reserved.' },
    'surprise': {es : 'Sorpréndeme', en: 'Surprise me'},

};

// ==================================================
function animarHero() {
    const titulo = document.querySelector('.hero-title');
    const subtitulo = document.querySelector('.hero-subtitle');
    const boton = document.querySelector('.hero-btn');

    if (titulo) {
        setTimeout(() => {
            titulo.classList.add('visible');
        }, 500); // 0.5 segundos
    }

    if (subtitulo) {
        setTimeout(() => {
            subtitulo.classList.add('visible');
        }, 500); // 0.5 segundos
    }

    if (boton) {
        setTimeout(() => {
            boton.classList.add('visible');
        }, 500); // 0.5 segundos
    }
}

// Ejecutar cuando la página esté completamente cargada
document.addEventListener('DOMContentLoaded', function() {
    // Esperar 0.3 segundos antes de iniciar la animación
    setTimeout(animarHero, 300);
});

// ==================================================
