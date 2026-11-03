/* Carrito de pedidos. Guarda en localStorage dos tipos de ítem:
   - planta del catálogo: { id, tamano, cant } (los precios se leen siempre de data.js)
   - encargo de una planta que no está: { encargo: "Monstera", cant } (siempre "a cotizar")
   El mensaje lo arma pedido.js. */
(function () {
  const CLAVE = "vivero-carrito-v1";
  const MAX = 999;
  const LARGO_ENCARGO = 60;
  const CAT_ENCARGOS = "Encargos";
  const planta = id => PLANTAS.find(p => p.id === id);
  // En el mensaje cada planta va en su categoría principal y los encargos al final
  const ordenCategorias = [...new Set(PLANTAS.map(p => categoriasDe(p)[0])), CAT_ENCARGOS];
  const dlgC = $("carrito");

  // ---------- Datos ----------
  const esEncargo = it => typeof it.encargo === "string";
  const limpiarEncargo = texto => texto.replace(/\s+/g, " ").trim().slice(0, LARGO_ENCARGO);
  const sinTildes = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  // Identifica una línea del carrito: misma planta y tamaño (o mismo encargo) suman cantidad
  const clave = it => esEncargo(it) ? "encargo|" + sinTildes(it.encargo) : it.id + "|" + it.tamano;

  function esValido(it){
    if (!it || !Number.isInteger(it.cant) || it.cant < 1 || it.cant > MAX) return false;
    if (esEncargo(it)) return it.encargo.length >= 2 && it.encargo.length <= LARGO_ENCARGO;
    if (typeof it.id !== "string") return false;
    const p = planta(it.id);
    if (!p) return false;                                   // la planta ya no está en el catálogo
    const tamanos = preciosDe(p).map(o => o.tamano).filter(Boolean);
    return tamanos.length ? tamanos.includes(it.tamano) : it.tamano === null;
  }

  function leer(){
    try {
      const datos = JSON.parse(localStorage.getItem(CLAVE) || "[]");
      if (!Array.isArray(datos)) return [];
      const vistos = new Set();
      return datos
        .map(it => it && (typeof it.encargo === "string"
          ? { encargo: limpiarEncargo(it.encargo), cant: it.cant }
          : { id: it.id, tamano: it.tamano || null, cant: it.cant }))
        .filter(it => {
          if (!esValido(it) || vistos.has(clave(it))) return false;
          vistos.add(clave(it));
          return true;
        });
    } catch (e) { return []; }
  }

  function guardar(){
    try { localStorage.setItem(CLAVE, JSON.stringify(items)); }
    catch (e) { /* sin storage (modo privado, bloqueado): el carrito funciona igual hasta recargar */ }
  }

  let items = leer();

  function unitDe(it){
    if (esEncargo(it)) return null;
    const o = preciosDe(planta(it.id)).find(x => (x.tamano || null) === it.tamano);
    return o && typeof o.precio === "number" ? o.precio : null;
  }

  const lineas = () => items.map(it => {
    if (esEncargo(it)) return { nombre: it.encargo, categoria: CAT_ENCARGOS, tamano: null, cant: it.cant, unit: null };
    const p = planta(it.id);
    return { nombre: p.nombre, categoria: categoriasDe(p)[0], tamano: it.tamano, cant: it.cant, unit: unitDe(it) };
  });

  // ---------- Avisos ----------
  let timerAviso;
  function aviso(texto){
    const t = $("toast");
    t.textContent = texto; t.classList.add("on");
    // Los dos diálogos son modales y tapan el toast: el aviso se repite en sus zonas para lectores de pantalla
    $("det-aviso").textContent = texto;
    $("car-aviso").textContent = texto;
    clearTimeout(timerAviso);
    timerAviso = setTimeout(() => t.classList.remove("on"), 2600);
  }

  // Suma una unidad si la línea ya existe, o la agrega
  function sumar(nuevo, textoAviso){
    const it = items.find(x => clave(x) === clave(nuevo));
    if (it) it.cant = Math.min(MAX, it.cant + 1); else items.push(nuevo);
    guardar(); pintarLista(); pintarResumen();
    const btn = $("car-btn"); btn.classList.remove("bump"); void btn.offsetWidth; btn.classList.add("bump");
    aviso(textoAviso);
  }

  // ---------- API usada desde main.js ----------
  function agregar(id, tamano){
    const nuevo = { id, tamano: tamano || null, cant: 1 };
    if (!esValido(nuevo)) { console.warn("No se pudo agregar al carrito:", id, tamano); return false; }
    sumar(nuevo, "Agregaste " + planta(id).nombre + (nuevo.tamano ? " (" + nuevo.tamano + ")" : "") + " al pedido");
    return true;
  }

  // Abre el carrito con el campo de encargo listo para escribir
  function encargar(){
    abrirCarrito();
    mostrarEncargo(true);
  }

  // ---------- Lista ----------
  function setCant(it, n, actualizar){
    it.cant = n; guardar(); actualizar(); pintarResumen();
  }

  function quitar(it){
    const idx = items.indexOf(it);
    items.splice(idx, 1); guardar(); pintarLista(); pintarResumen();
    const botones = $("car-items").querySelectorAll(".ci-quitar");
    (botones[idx] || botones[idx - 1] || $("car-titulo")).focus();   // que el foco no se pierda
  }

  function fila(it){
    const p = esEncargo(it) ? null : planta(it.id), unit = unitDe(it);
    const titulo = p ? p.nombre : it.encargo;
    const nombre = titulo + (it.tamano ? " (" + it.tamano + ")" : "");
    const li = el("li", "ci");

    const thumb = el("div", "ci-foto");
    if (p && p.foto){ const img = el("img"); img.src = p.foto; img.alt = ""; img.loading = "lazy"; thumb.appendChild(img); }
    else thumb.innerHTML = leaf;

    const info = el("div", "ci-info");
    info.appendChild(el("p", "ci-nombre", titulo));
    if (it.tamano) info.appendChild(el("p", "ci-tam", NOMBRE_TAMANO[it.tamano]));
    if (!p) info.appendChild(el("p", "ci-tam", "Encargo"));
    info.appendChild(unit === null ? el("p", "ci-unit cotizar", "A cotizar") : el("p", "ci-unit", fmt(unit) + " c/u"));

    const cant = el("div", "ci-cant");
    const menos = el("button", "ci-paso", "−"); menos.type = "button"; menos.setAttribute("aria-label", "Restar una unidad de " + nombre);
    const mas = el("button", "ci-paso", "+"); mas.type = "button"; mas.setAttribute("aria-label", "Sumar una unidad de " + nombre);
    const inp = el("input");
    Object.assign(inp, { type: "number", min: 1, max: MAX, step: 1, inputMode: "numeric" });
    inp.setAttribute("aria-label", "Cantidad de " + nombre);
    cant.append(menos, inp, mas);

    const sub = el("p", "ci-sub");
    const btnQuitar = el("button", "ci-quitar", "Quitar"); btnQuitar.type = "button";
    btnQuitar.setAttribute("aria-label", "Quitar " + nombre + " del pedido");

    // Se actualiza la fila en el lugar (sin redibujar la lista) para no perder el foco del teclado
    const actualizar = () => {
      inp.value = it.cant;
      menos.setAttribute("aria-disabled", it.cant <= 1);
      mas.setAttribute("aria-disabled", it.cant >= MAX);
      sub.textContent = unit === null ? "A cotizar" : fmt(unit * it.cant);
      sub.classList.toggle("cotizar", unit === null);
    };
    menos.onclick = () => { if (it.cant > 1) setCant(it, it.cant - 1, actualizar); };
    mas.onclick = () => { if (it.cant < MAX) setCant(it, it.cant + 1, actualizar); };
    // Cantidad escrita a mano: solo enteros de 1 a 999; si no, vuelve a la última válida
    const confirmar = () => {
      const v = inp.value.trim(), n = Number(v);
      if (/^\d{1,3}$/.test(v) && n >= 1 && n <= MAX){ if (n !== it.cant) setCant(it, n, actualizar); else actualizar(); }
      else inp.value = it.cant;
    };
    inp.addEventListener("change", confirmar);
    inp.addEventListener("keydown", e => { if (e.key === "Enter"){ e.preventDefault(); confirmar(); } });
    btnQuitar.onclick = () => quitar(it);

    actualizar();
    li.append(thumb, info, sub, cant, btnQuitar);
    return li;
  }

  function pintarLista(){
    $("car-items").replaceChildren(...items.map(fila));
  }

  function pintarResumen(){
    const unidades = items.reduce((s, it) => s + it.cant, 0);
    const cont = $("car-contador");
    cont.textContent = unidades > MAX ? MAX + "+" : unidades;
    cont.hidden = !unidades;
    $("car-btn").setAttribute("aria-label", unidades ? "Ver pedido: " + unidades + (unidades === 1 ? " planta" : " plantas") : "Ver pedido: vacío");

    const vacio = !items.length;
    $("car-vacio").hidden = !vacio;
    $("car-resumen").hidden = vacio;
    $("car-vaciar").hidden = vacio;
    $("car-confirmar").disabled = vacio;
    if (vacio) return;
    const t = Pedido.total(lineas());
    $("car-total").textContent = t.todasACotizar ? "A cotizar" : fmt(t.suma);
    $("car-nota").textContent = t.hayACotizar && !t.todasACotizar ? "más las plantas a cotizar" : "";
  }

  // ---------- Vistas: lista → datos → listo ----------
  function vista(nombre){
    $("car-vista-lista").hidden = nombre !== "lista";
    $("car-form").hidden = nombre !== "datos";
    $("car-listo").hidden = nombre !== "listo";
  }

  function abrirCarrito(){
    vista("lista"); pintarLista(); pintarResumen();
    if (!dlgC.open) dlgC.showModal();
    // #pedido en la URL: el botón "atrás" del celular cierra el carrito en vez de salir de la página
    if (location.hash !== "#pedido") history.pushState({ carrito: true }, "", "#pedido");
  }

  dlgC.addEventListener("close", () => {
    if (location.hash === "#pedido"){
      if (history.state && history.state.carrito) history.back();
      else history.replaceState(null, "", location.pathname + location.search);
    }
  });
  window.addEventListener("popstate", () => { if (dlgC.open && location.hash !== "#pedido") dlgC.close(); });
  dlgC.addEventListener("click", e => { if (e.target === dlgC) dlgC.close(); });   // tocar el fondo cierra

  $("car-btn").onclick = abrirCarrito;
  $("car-cerrar").onclick = () => dlgC.close();
  $("car-vaciar").onclick = () => {
    if (!confirm("¿Vaciar el carrito? Se van a quitar todas las plantas.")) return;
    items = []; guardar(); pintarLista(); pintarResumen();
    $("car-titulo").focus();
  };
  $("car-confirmar").onclick = () => {
    if (!items.length) return;
    vista("datos");
    $("cli-nombre").focus();
  };
  $("car-volver").onclick = () => { vista("lista"); $("car-confirmar").focus(); };

  // ---------- Encargo de una planta que no está en el catálogo ----------
  function mostrarEncargo(abierto){
    $("car-encargo-form").hidden = !abierto;
    $("car-encargo-abrir").setAttribute("aria-expanded", abierto);
    if (abierto) $("car-encargo-nombre").focus();
  }

  $("car-encargo-abrir").onclick = () => mostrarEncargo($("car-encargo-form").hidden);
  $("car-encargo-form").addEventListener("submit", e => {
    e.preventDefault();
    const inp = $("car-encargo-nombre");
    const texto = limpiarEncargo(inp.value);
    if (texto.length < 2){
      $("car-encargo-error").textContent = "Escribí el nombre de la planta que buscás.";
      inp.setAttribute("aria-invalid", "true");
      inp.focus();
      return;
    }
    $("car-encargo-error").textContent = "";
    inp.removeAttribute("aria-invalid");
    sumar({ encargo: texto, cant: 1 }, "Agregaste el encargo: " + texto);
    inp.value = "";
    mostrarEncargo(false);
    $("car-encargo-abrir").focus();
  });
  $("car-volver2").onclick = () => { vista("lista"); pintarLista(); pintarResumen(); $("car-confirmar").focus(); };

  // ---------- Formulario ----------
  const REGLAS = {
    nombre:    v => v ? "" : "Ingresá tu nombre.",
    telefono:  v => !v ? "Ingresá tu teléfono." : v.replace(/\D/g, "").length < 8 ? "El teléfono tiene que tener al menos 8 números." : "",
    ciudad:    v => v ? "" : "Ingresá tu ciudad.",
    provincia: v => v ? "" : "Ingresá tu provincia.",
  };
  let intento = false;

  function validar(campo){
    const inp = $("cli-" + campo);
    const error = REGLAS[campo](inp.value.trim());
    $("err-" + campo).textContent = error;
    inp.setAttribute("aria-invalid", error ? "true" : "false");
    return !error;
  }

  Object.keys(REGLAS).forEach(campo => {
    const inp = $("cli-" + campo);
    inp.addEventListener("blur", () => { if (intento || inp.value.trim()) validar(campo); });
    inp.addEventListener("input", () => { if (inp.getAttribute("aria-invalid") === "true") validar(campo); });
  });

  async function copiar(texto){
    try { await navigator.clipboard.writeText(texto); return true; }
    catch (e) {
      // Plan B: seleccionar el texto del textarea y copiar a la antigua
      const ta = $("car-texto");
      ta.value = texto; ta.focus(); ta.select();
      try { return document.execCommand("copy"); } catch (e2) { return false; }
    }
  }

  $("car-form").addEventListener("submit", e => {
    e.preventDefault();
    intento = true;
    const invalidos = Object.keys(REGLAS).filter(c => !validar(c));
    if (invalidos.length){ $("cli-" + invalidos[0]).focus(); return; }
    if (!items.length){ vista("lista"); return; }

    const cliente = {};
    Object.keys(REGLAS).forEach(c => cliente[c] = $("cli-" + c).value.trim());
    const r = Pedido.preparar({
      waNumero: WHATSAPP_NUMERO, numero: Pedido.numero(new Date()),
      cliente, lineas: lineas(), orden: ordenCategorias,
    });

    // Primero se muestra la pantalla final (el textarea tiene que estar visible para el plan B de copiado)
    $("car-texto").value = r.mensaje;
    $("car-largo").hidden = !r.largo;
    $("car-largo-msg").textContent = "El pedido es largo. Ya lo copiamos: pegalo en el chat y enviá.";
    $("car-abrir").href = r.url;
    vista("listo");

    if (r.largo) copiar(r.mensaje).then(ok => {
      if (!ok) $("car-largo-msg").textContent = "El pedido es largo y no pudimos copiarlo solo: tocá «Copiar pedido», pegalo en el chat y enviá.";
    });
    // WhatsApp se abre en el mismo gesto del usuario (sin esperas antes) para que el navegador no lo bloquee.
    // El carrito NO se vacía: si el cliente vuelve atrás, sigue todo cargado.
    const w = window.open(r.url, "_blank");
    try { if (w) w.opener = null; } catch (err) {}
    $("car-listo-titulo").focus();
  });

  $("car-copiar").onclick = async () => {
    const ok = await copiar($("car-texto").value);
    $("car-copiar").textContent = ok ? "¡Copiado!" : "Seleccioná el texto de abajo y copialo";
    setTimeout(() => $("car-copiar").textContent = "Copiar pedido", 2500);
  };

  pintarLista(); pintarResumen();
  if (location.hash === "#pedido") abrirCarrito();

  window.Carrito = { agregar, encargar };
})();
