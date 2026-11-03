const $ = id => document.getElementById(id);
document.title = CONFIG.nombre + " - Catálogo";
$("nombre").textContent = CONFIG.nombre;
$("marca").textContent = CONFIG.nombre;
$("bajada").textContent = CONFIG.bajada;
$("pie").textContent = CONFIG.pie;
$("ubicacion").textContent = CONFIG.ubicacion ? "Vivero en " + CONFIG.ubicacion : "";
// api.whatsapp.com y no wa.me: con wa.me, la app de WhatsApp para Windows rompe los emojis
function urlWA(texto){
  return "https://api.whatsapp.com/send?phone=" + CONFIG.whatsapp + (texto ? "&text=" + encodeURIComponent(texto) : "");
}
["nav-wa", "hero-wa"].forEach(id => {
  if (CONFIG.whatsapp) $(id).href = urlWA();
  else $(id).hidden = true;
});
// Tipo de planta (categoria) y lugar (interior/exterior) son dos datos aparte, con filtros que se combinan.
// categoriasDe acepta texto o lista por compatibilidad; la primera es la que agrupa el pedido de WhatsApp.
function categoriasDe(p){ return [].concat(p.categoria || []); }
const CATEGORIAS = [...new Set(PLANTAS.flatMap(categoriasDe))];
const NOMBRE_LUGAR = { interior: "Interior", exterior: "Exterior" };
const lugaresDe = p => [].concat(p.lugar || []).filter(l => l in NOMBRE_LUGAR);
function lugarTexto(p){
  const l = lugaresDe(p);
  return l.length === 2 ? "Interior y exterior" : l.map(x => NOMBRE_LUGAR[x]).join("");
}

// Datos del encabezado: salen del catálogo, así se actualizan solos al cargar plantas
[[PLANTAS.length, "variedades"], [CATEGORIAS.length, "categorías"]].forEach(([n, txt]) => {
  const li = document.createElement("li");
  li.append(Object.assign(document.createElement("b"), { textContent: n }), " " + txt);
  $("facts").appendChild(li);
});

const leaf = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 4C10 4 4 9 4 15c0 3 2 5 5 5 6 0 11-6 11-16z"/><path d="M4 20c3-6 7-9 12-11"/></svg>';
const ICONOS = {
  luz: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  riego: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/></svg>'
};
const ETIQUETAS = { luz: "Luz", riego: "Riego" };
let activa = "Todas";        // filtro de tipo
let lugarActivo = "Todos";   // filtro de lugar: "Todos", "interior" o "exterior"

function el(tag, cls, texto){
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (texto) e.textContent = texto;
  return e;
}

function foto(p, cls){
  const ph = el("div", cls);
  if (p.foto){ const i = el("img"); i.src = p.foto; i.alt = p.nombre; i.loading = "lazy"; ph.appendChild(i); }
  else ph.innerHTML = leaf;
  return ph;
}

function cuidados(p, conEtiqueta){
  const c = el("div", conEtiqueta ? "care big" : "care");
  Object.keys(ICONOS).forEach(k => {
    if (!p[k]) return;
    const s = el("span"); s.innerHTML = ICONOS[k];
    if (conEtiqueta) s.appendChild(el("b", "", ETIQUETAS[k] + ":"));
    s.append(" " + p[k]);
    s.title = ETIQUETAS[k] + ": " + p[k];
    c.appendChild(s);
  });
  return c;
}

const TAMANOS = ["chica", "mediana", "grande"];
const NOMBRE_TAMANO = { chica: "Chica", mediana: "Mediana", grande: "Grande" };
const fmt = n => "$ " + n.toLocaleString("es-AR");

// Devuelve [{ tamano, precio }] según el grupo de precios (o precios propios) y los tamaños que tiene la planta.
// precio puede ser número o null ("Consultar"); tamano es null si la planta se vende en un solo tamaño.
function preciosDe(p){
  let tabla = p.precio;
  if (typeof tabla === "string"){
    tabla = (CONFIG.precios || {})[tabla];
    if (!tabla) { console.warn("Grupo de precios inexistente:", p.precio, "en", p.nombre); return []; }
  }
  if (typeof tabla === "number") return [{ tamano: null, precio: tabla }];
  if (!tabla || typeof tabla !== "object") return [];
  return TAMANOS
    .filter(t => t in tabla && (!p.tamanos || p.tamanos.includes(t)))
    .map(t => ({ tamano: t, precio: tabla[t] }));
}

function precio(p, elegido){
  const ops = preciosDe(p);
  if (elegido){
    const o = ops.find(x => x.tamano === elegido);
    return o && typeof o.precio === "number" ? el("span", "price", fmt(o.precio)) : el("span", "price ask", "Consultar precio");
  }
  const nums = ops.map(o => o.precio).filter(n => typeof n === "number");
  if (!nums.length) return el("span", "price ask", "Consultar precio");
  return el("span", "price", (ops.length > 1 ? "Desde " : "") + fmt(Math.min(...nums)));
}

function linkWA(p, cls, texto, tamano){
  const a = el("a", cls, texto); a.target = "_blank"; a.rel = "noopener";
  a.href = urlWA("Hola! Quiero consultar por: " + p.nombre + (tamano ? " (" + tamano + ")" : ""));
  return a;
}

function crearTarjeta(p){
  const c = el("article", "card");
  const ph = foto(p, "photo");
  const badges = el("div", "badges");
  categoriasDe(p).forEach(cat => badges.appendChild(el("span", "badge", cat)));
  if (lugarTexto(p)) badges.appendChild(el("span", "badge lugar", lugarTexto(p)));
  const h = el("h3");
  const b = el("button", "open", p.nombre); b.type = "button";
  b.setAttribute("aria-haspopup", "dialog");
  b.onclick = () => abrir(p);
  h.appendChild(b);
  const f = el("div", "foot");
  f.appendChild(precio(p));
  // Agregar al pedido: si la planta tiene varios tamaños, abre el detalle para elegir uno
  const tamanos = preciosDe(p).filter(o => o.tamano);
  const add = el("button", "btn", "Agregar"); add.type = "button";
  add.setAttribute("aria-label", tamanos.length > 1 ? "Agregar " + p.nombre + ": elegir tamaño" : "Agregar " + p.nombre + " al pedido");
  add.onclick = () => {
    if (tamanos.length > 1){ abrir(p); pedirTamano(); }
    else Carrito.agregar(p.id, tamanos.length ? tamanos[0].tamano : null);
  };
  f.appendChild(add);
  c.append(ph, h);
  if (p.alias) c.appendChild(el("p", "alias", "Otro nombre: " + p.alias));
  if (badges.children.length) c.appendChild(badges);   // debajo del nombre, no sobre la foto
  c.append(cuidados(p), el("p", "desc", p.desc || ""), f);
  return c;
}

function pedirTamano(){
  $("det-sizes-error").textContent = "Elegí un tamaño para agregarlo al pedido.";
  const b = $("det-sizes").querySelector(".size");
  if (b) b.focus();
}

const dlg = $("detalle");
let abierta = null;

function abrir(p, desdeURL){
  abierta = p;
  $("det-foto").replaceWith(Object.assign(foto(p, "det-photo"), { id: "det-foto" }));
  $("det-cat").textContent = [...categoriasDe(p), lugarTexto(p)].filter(Boolean).join(" · ");
  $("det-nombre").textContent = p.nombre;
  $("det-alias").textContent = p.alias ? "Otro nombre: " + p.alias : "";
  $("det-sci").textContent = p.cientifico || "";
  $("det-care").replaceWith(Object.assign(cuidados(p, true), { id: "det-care" }));
  $("det-desc").textContent = p.desc || "";

  // Selector de tamaño: tocar uno muestra su precio y es el que se agrega al pedido; tocarlo de nuevo lo deselecciona.
  let tamano = null;
  const pintarFoot = () => {
    const f = $("det-foot"); f.replaceChildren(precio(p, tamano));
    const add = el("button", "btn add", "Agregar al pedido"); add.type = "button";
    add.onclick = () => {
      if (ops.length > 1 && !tamano) return pedirTamano();
      if (Carrito.agregar(p.id, tamano || (ops[0] ? ops[0].tamano : null))) add.textContent = "✓ Agregado";
    };
    f.appendChild(add);
    if (CONFIG.whatsapp) f.appendChild(linkWA(p, "btn wa", "Consultar", tamano));
  };
  $("det-sizes-error").textContent = "";
  $("det-aviso").textContent = "";
  const sz = $("det-sizes"); sz.replaceChildren();
  const ops = preciosDe(p).filter(o => o.tamano);
  $("det-sizes-wrap").hidden = !ops.length;
  ops.forEach(o => {
    const b = el("button", "size"); b.type = "button";
    b.append(el("span", "", NOMBRE_TAMANO[o.tamano]), el("small", "", typeof o.precio === "number" ? fmt(o.precio) : "Consultar"));
    b.setAttribute("aria-pressed", "false");
    b.onclick = () => {
      tamano = tamano === o.tamano ? null : o.tamano;
      sz.querySelectorAll(".size").forEach(x => x.setAttribute("aria-pressed", x === b && tamano !== null));
      if (tamano) $("det-sizes-error").textContent = "";
      pintarFoot();
    };
    sz.appendChild(b);
  });
  pintarFoot();
  if (ops.length === 1) sz.querySelector(".size").click();   // un solo tamaño: queda elegido
  $("det-share").textContent = "Compartir esta planta";
  // Cada planta abierta deja su #id en la URL: así el link se puede compartir
  // y el botón "atrás" del celular cierra el detalle en vez de salir de la página.
  if (!desdeURL && p.id) history.pushState({ planta: p.id }, "", "#" + p.id);
  dlg.showModal();
  dlg.scrollTop = 0;
}

dlg.addEventListener("close", () => {
  if (abierta && location.hash === "#" + abierta.id){
    if (history.state && history.state.planta) history.back();         // la abrimos nosotros: deshacer el pushState
    else history.replaceState(null, "", location.pathname + location.search); // llegó por link compartido
  }
  abierta = null;
});
// Tocar el fondo oscuro cierra el detalle
dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });

function sincronizarURL(){
  const id = decodeURIComponent(location.hash.slice(1));
  const p = id && PLANTAS.find(x => x.id === id);
  if (p && !dlg.open) abrir(p, true);
  else if (!p && dlg.open) dlg.close();
}
window.addEventListener("popstate", sincronizarURL);

$("det-share").onclick = async () => {
  if (!abierta) return;
  const btn = $("det-share");
  const url = location.href.split("#")[0] + "#" + abierta.id;
  const datos = { title: abierta.nombre + " - " + CONFIG.nombre, text: "Mirá esta planta: " + abierta.nombre, url };
  // 1) Menú nativo de compartir (celular: WhatsApp, Instagram, etc.)
  if (navigator.share && (!navigator.canShare || navigator.canShare(datos))){
    try { await navigator.share(datos); return; }
    catch (e){
      if (e.name === "AbortError") return;                 // el usuario cerró el menú: no es un error
      console.warn("No se pudo compartir, pruebo copiar el link:", e);
    }
  }
  // 2) Copiar al portapapeles (solo funciona en https o localhost)
  try { await navigator.clipboard.writeText(url); btn.textContent = "¡Link copiado!"; }
  // 3) Último recurso: mostrar el link para copiarlo a mano
  catch (e){ console.warn("No se pudo copiar el link:", e); window.prompt("Copiá este link:", url); }
};

// Aviso para quien carga datos: ids faltantes o repetidos rompen los links
const vistos = new Set();
PLANTAS.forEach(p => {
  if (!p.id) console.warn("Planta sin id:", p.nombre);
  else if (vistos.has(p.id)) console.warn("id repetido:", p.id);
  vistos.add(p.id);
  // Sin lugar válido la planta no aparece al filtrar por Interior/Exterior
  if (!lugaresDe(p).length) console.warn("Planta sin lugar (interior/exterior):", p.nombre);
});

function dibujar(){
  const g = $("grid"); g.replaceChildren();
  const lista = PLANTAS.filter(p =>
    (activa === "Todas" || categoriasDe(p).includes(activa)) &&
    (lugarActivo === "Todos" || lugaresDe(p).includes(lugarActivo)));
  if (!lista.length) g.appendChild(el("p", "empty", "No hay plantas con esos filtros."));
  lista.forEach((p, i) => { const c = crearTarjeta(p); c.style.setProperty("--i", i); g.appendChild(c); });
  const consulta = tarjetaConsulta();
  consulta.style.setProperty("--i", lista.length);
  g.appendChild(consulta);
}

// Última tarjeta del catálogo: invita a encargar o consultar por plantas que no están
function tarjetaConsulta(){
  const c = el("article", "card consulta");
  const icono = el("div", "consulta-ico"); icono.innerHTML = leaf;
  const pie = el("div", "foot");
  const encargar = el("button", "btn", "Encargar planta"); encargar.type = "button";
  encargar.onclick = () => Carrito.encargar();
  pie.appendChild(encargar);
  if (CONFIG.whatsapp){
    const a = el("a", "consulta-wa", "Preguntar por WhatsApp");
    a.href = urlWA("Hola! Estoy buscando una planta que no vi en el catálogo: ");
    a.target = "_blank"; a.rel = "noopener";
    pie.appendChild(a);
  }
  c.append(icono, el("h3", "", "¿No encontrás la planta que buscás?"),
    el("p", "desc", "Puede que la tengamos o que la consigamos. Encargala y te la cotizamos."), pie);
  return c;
}

// Un grupo de botones de filtro; al elegir, el foco vuelve al botón activo para no perderse con el teclado
function grupoFiltros(id, titulo, opciones, actual, elegir){
  const cont = $(id);
  cont.replaceChildren(el("span", "filtro-titulo", titulo));
  opciones.forEach(([valor, texto]) => {
    const b = el("button", "chip", texto); b.type = "button";
    b.setAttribute("aria-pressed", valor === actual);
    b.onclick = () => {
      elegir(valor); filtros(); dibujar();
      $(id).querySelector('[aria-pressed="true"]').focus();
    };
    cont.appendChild(b);
  });
}

function filtros(){
  grupoFiltros("filtros", "Tipo", [["Todas", "Todas"], ...CATEGORIAS.map(c => [c, c])], activa, v => activa = v);
  grupoFiltros("filtros-lugar", "Lugar", [["Todos", "Todos"], ["interior", "Interior"], ["exterior", "Exterior"]], lugarActivo, v => lugarActivo = v);
}

// Carrusel del encabezado: fundido entre plantas; se pausa con mouse/foco y no rota si el sistema pide reducir movimiento
function carrusel(){
  const ids = CONFIG.heroPlantas || [];
  const lista = (ids.length ? ids.map(id => PLANTAS.find(p => p.id === id)) : PLANTAS).filter(p => p && p.foto);
  if (!lista.length){ $("hero-img").hidden = true; return; }
  const stage = $("hero-stage"), cap = $("hero-cap");
  const imgs = lista.map((p, i) => {
    const img = el("img"); img.alt = ""; img.decoding = "async";
    if (i < 2) img.src = p.foto;   // el resto se carga justo antes de mostrarse
    if (i === 0) img.className = "on";
    stage.appendChild(img);
    return img;
  });
  let i = 0, pausa = false;
  const mostrar = n => {
    imgs[i].classList.remove("on");
    i = (n + lista.length) % lista.length;
    imgs[i].classList.add("on");
    const sig = (i + 1) % lista.length;
    if (!imgs[sig].src) imgs[sig].src = lista[sig].foto;
    cap.textContent = lista[i].nombre;
    cap.setAttribute("aria-label", "Ver " + lista[i].nombre);
  };
  mostrar(0);
  cap.onclick = () => abrir(lista[i]);
  const caja = $("hero-img");
  caja.addEventListener("mouseenter", () => pausa = true);
  caja.addEventListener("mouseleave", () => pausa = false);
  caja.addEventListener("focusin", () => pausa = true);
  caja.addEventListener("focusout", () => pausa = false);
  if (lista.length > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches){
    setInterval(() => { if (!pausa && !document.hidden && !dlg.open) mostrar(i + 1); }, 3500);
  }
}

$("encargar-linea").onclick = () => Carrito.encargar();

filtros(); dibujar(); carrusel(); sincronizarURL();
