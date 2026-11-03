/* Armado del pedido para WhatsApp. Lógica pura: no toca la página, así se puede probar sola.
   Cada línea del pedido: { nombre, categoria, tamano, cant, unit }  (unit = precio unitario, o null si es "a cotizar") */
(function (global) {
  const LIMITE_URL = 2000;   // links más largos se cortan en algunos celulares/navegadores
  const dos = n => String(n).padStart(2, "0");
  const plata = n => "$" + n.toLocaleString("es-AR");

  // #DDMM-HHMM con la hora del navegador. Ej: 21/10 22:16 → "2110-2216"
  function numero(fecha) {
    return dos(fecha.getDate()) + dos(fecha.getMonth() + 1) + "-" + dos(fecha.getHours()) + dos(fecha.getMinutes());
  }

  function total(lineas) {
    const conPrecio = lineas.filter(l => typeof l.unit === "number");
    return {
      suma: conPrecio.reduce((s, l) => s + l.unit * l.cant, 0),
      hayACotizar: conPrecio.length < lineas.length,
      todasACotizar: lineas.length > 0 && conPrecio.length === 0,
    };
  }

  function lineaTotal(lineas) {
    const t = total(lineas);
    if (t.todasACotizar) return "*Total:* A cotizar";
    return "*Total:* " + plata(t.suma) + (t.hayACotizar ? " (más las plantas a cotizar)" : "");
  }

  // Agrupa por categoría respetando el orden del catálogo (orden) y, si falta alguna, el orden de aparición
  function agrupar(lineas, orden) {
    const grupos = new Map();
    (orden || []).forEach(c => grupos.set(c, []));
    lineas.forEach(l => {
      const c = l.categoria || "Otras";
      if (!grupos.has(c)) grupos.set(c, []);
      grupos.get(c).push(l);
    });
    return [...grupos].filter(([, ls]) => ls.length);
  }

  function mensaje({ numero, cliente, lineas, orden }) {
    const L = [
      "*Pedido #" + numero + "* — Destino: " + cliente.ciudad + ", " + cliente.provincia,
      "",
      "*Cliente:* " + cliente.nombre,
      "*Teléfono:* " + cliente.telefono,
      "",
      "*Detalle:*",
    ];
    agrupar(lineas, orden).forEach(([cat, ls], i) => {
      if (i > 0) L.push("");
      L.push("_" + cat.toUpperCase() + "_");
      ls.forEach(l => {
        const nombre = l.nombre + (l.tamano ? " (" + l.tamano + ")" : "");
        L.push(l.cant + "x " + nombre + " — " + (typeof l.unit === "number" ? plata(l.unit * l.cant) : "⚠️ *A COTIZAR*"));
      });
    });
    L.push("", lineaTotal(lineas), "", "*Pago:* a coordinar por este chat");
    return L.join("\n");
  }

  // api.whatsapp.com y no wa.me: con wa.me, la app de WhatsApp para Windows rompe los emojis (⚠️ llega como "�")
  const linkWA = (waNumero, texto) => "https://api.whatsapp.com/send?phone=" + waNumero + "&text=" + encodeURIComponent(texto);

  // Devuelve { mensaje, url, largo }. Si el link completo supera el límite NO se recorta:
  // se abre WhatsApp con un texto corto y el mensaje completo queda para copiar y pegar.
  function preparar({ waNumero, numero, cliente, lineas, orden }) {
    const completo = mensaje({ numero, cliente, lineas, orden });
    const url = linkWA(waNumero, completo);
    if (url.length <= LIMITE_URL) return { mensaje: completo, url, largo: false };
    const corto = "Hola! Hice el pedido #" + numero + " desde el catálogo. Te pego el detalle:";
    return { mensaje: completo, url: linkWA(waNumero, corto), largo: true };
  }

  const api = { LIMITE_URL, numero, total, mensaje, preparar };
  global.Pedido = api;
  if (typeof module === "object" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
