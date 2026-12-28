// Run from the project root with node scripts/validate.cjs. Read only.
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const products = JSON.parse(fs.readFileSync('data/productos.json','utf8'));
const categories = JSON.parse(fs.readFileSync('js/categories.js','utf8').split('=')[1].trim().slice(0,-1));
const cms = fs.readFileSync('.pages.yml','utf8');
const ids = new Set(), names = new Map(), hashes = new Map(), used = new Set();
const files = new Set(fs.readdirSync('assets/images'));
function error(message) { console.error(message); process.exitCode = 1; }
for (const key of Object.keys(categories)) if (!cms.includes('value: "'+key+'"')) error('Falta en CMS: '+key);
if(!Array.isArray(products) || !products.length) throw Error('Catálogo vacío o inválido');
for (const p of products) {
    const fail = msg => error('#'+p.id+' '+msg);
    if(!Number.isSafeInteger(p.id) || p.id < 1 || ids.has(p.id)) fail('ID inválido o repetido');
    ids.add(p.id);
    if(!Object.hasOwn(categories,p.categoria)) fail('Categoría inválida');
    if(!Number.isSafeInteger(p.precio) || p.precio <= 0) fail('Precio inválido');
    if(typeof p.activo !== 'boolean') fail('Estado inválido');
    for(const lang of ['es','en']) for(const key of ['nombre','descripcion']) {
        if(typeof p[key]?.[lang] !== 'string' || !p[key][lang].trim()) fail(key+' '+lang);
    }
    const name=p.nombre?.es?.toLowerCase();
    if(names.has(name)) console.warn('Nombre repetido',names.get(name),p.id);
    names.set(name,p.id);
    if(!Array.isArray(p.imagenes) || !p.imagenes.length) {fail('Faltan fotos'); continue;}
    for(const url of p.imagenes){
        const file=path.basename(url);
        if(!['assets/images/'+file,'/assets/images/'+file].includes(url)||!files.has(file)){fail('Ruta inválida '+url);continue;}
        const data=fs.readFileSync('assets/images/'+file);
        if(!data.length) fail('Foto vacía '+url);
        if(data.length>500000) console.warn('Foto pesada',url);
        if(!fs.existsSync('assets/thumbs/'+file)) console.warn('Sin miniatura',file);
        const hash=createHash('sha256').update(data).digest('hex');
        if(hashes.has(hash)) console.warn('Foto repetida',file,hashes.get(hash));
        hashes.set(hash,file);
        used.add(file);
    }
}
const unused=[...files].filter(f=>/\.(webp|png|jpeg|jpg)$/i.test(f)&&!used.has(f));
console.log(products.length,'productos,',products.filter(p=>p.activo).length,'activos,',used.size,'fotos');
console.log(unused.length,'archivos fuera del catálogo (incluye recursos de la web). Usa --list para revisarlos.');
if(process.argv.includes('--list')) console.log(unused);
