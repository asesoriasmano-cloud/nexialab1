// Única fuente de los textos comerciales: cada frase sale de una medida de la auditoría.
const peor = (lista) => (lista.some((x) => x[0] === 'mal') ? 'mal' : lista.some((x) => x[0] === 'ojo') ? 'ojo' : 'bien');
const paso = (ico, titulo, fallas, bien) => {
  const estado = peor(fallas);
  const elegidas = [...fallas.filter((f) => f[0] === 'mal'), ...fallas.filter((f) => f[0] === 'ojo')].map((f) => f[1]);
  return { ico, titulo, estado, texto: elegidas.slice(0, 2).join(' ') || bien };
};
const num = (n) => n.toLocaleString('es-CL');

// 1 a 10: cuánto conviene contactarlo (más problemas y con correo = más arriba).
export function puntaje(a, lead) {
  const { camino } = analizar(a);
  const n = (e) => camino.filter((c) => c.estado === e).length;
  return Math.max(1, Math.min(10, 3 * n('mal') + n('ojo') + (lead.correo ? 2 : 0)));
}

export function analizar(a) {
  const si = (cond, estado, texto) => (cond ? [[estado, texto]] : []);
  const camino = [
    paso('🔎', 'Lo buscan en Google', [
      ...si(!a.descripcion, 'ojo', 'Falta la descripción que Google puede mostrar.'),
      ...si(!a.sitemap, 'ojo', 'No encontramos el mapa del sitio para Google.'),
      ...si(a.seo < 90, 'ojo', 'Hay datos básicos para Google por completar.')], 'Los datos básicos para Google están.'),
    paso('📱', 'Entran desde el celular', [
      ...si(a.lcp > 6, 'mal', `Lo principal tardó ${num(a.lcp)} segundos en verse.`),
      ...si(a.lcp > 2.5 && a.lcp <= 6, 'ojo', `Lo principal tardó ${num(a.lcp)} segundos en verse.`),
      ...si(a.mb > 8, 'ojo', `La portada descargó ${num(a.mb)} MB.`),
      ...si(a.desborda, 'mal', 'La pantalla se sale hacia el lado.')], 'Carga a buen ritmo en la prueba.'),
    paso('💬', 'Intentan contactar', [
      ...si(a.relleno, 'mal', 'Un botón de WhatsApp apunta a un número de relleno.'),
      ...si(!a.contacto, 'ojo', 'No encontramos un enlace directo para llamar o escribir en la portada.')], 'Hay forma directa de contacto.'),
    paso('🔒', 'Confían en el sitio', [
      ...si(a.paginasConRut > 0, 'mal', 'Hay RUT visibles en páginas abiertas.'),
      ...si(a.rotos > 0, 'ojo', `${a.rotos} enlace(s) llevan a un error.`)], 'No vimos errores en las páginas revisadas.'),
    paso('📊', 'Se miden los resultados', [
      ...si(!a.analitica, 'ojo', 'No detectamos una herramienta que cuente visitas.')], 'Se detectó una herramienta de medición.'),
  ];
  const urgentes = camino.filter((c) => c.estado === 'mal');
  const mejoras = camino.filter((c) => c.estado === 'ojo');
  const titular = urgentes.length ? 'Hay algo en su web que conviene corregir ya.' : mejoras.length ? 'Su web funciona. Puede funcionar mejor.' : 'Su web está en buen estado.';
  const barras = [
    a.lcp > 2.5 && ['Segundos hasta ver lo principal', a.lcp, `${num(a.lcp)} s`, 2.5, '2,5 s o menos'],
    a.velocidad < 90 && ['Puntaje de velocidad', a.velocidad, `${a.velocidad} de 100`, 90, '90 o más'],
    a.accesibilidad < 90 && ['Facilidad de lectura y uso', a.accesibilidad, `${a.accesibilidad} de 100`, 90, '90 o más'],
    a.seo < 95 && ['Datos básicos para Google', a.seo, `${a.seo} de 100`, 95, '95 o más'],
  ].filter(Boolean);
  // Cada semana: qué se hace y qué recibe el cliente, según lo medido.
  const urgente = [a.paginasConRut && 'ocultar los datos personales expuestos', a.relleno && 'arreglar el botón de WhatsApp', a.rotos && 'reparar los enlaces con error'].filter(Boolean);
  const contactar = !a.contacto || a.relleno ? 'botones claros para llamar y escribir' : 'los botones de contacto revisados';
  const lista = (x) => new Intl.ListFormat('es').format(x);
  const google = [(!a.descripcion || a.seo < 95) && 'descripciones para Google', !a.sitemap && 'mapa del sitio'].filter(Boolean);
  const plan = [
    { icono: 'llave', titulo: urgente.length ? 'Apagar incendios' : 'Partir bien', texto: urgente.length ? `Vamos a ${lista(urgente)}.` : 'Acordamos objetivos, pedimos accesos y respaldamos el sitio.', recibe: urgente.length ? 'Lo urgente resuelto' : 'Respaldo y lista de trabajo' },
    { icono: 'rayo', titulo: a.lcp > 2.5 || a.velocidad < 90 ? 'Sitio más rápido' : 'Más fácil de usar', texto: a.lcp > 2.5 || a.velocidad < 90 ? 'Achicamos fotos y videos para que cargue antes en el celular.' : 'Mejoramos letras, botones y lectura en el celular.', recibe: 'Comparación de velocidad' },
    { icono: 'buscar', titulo: 'Que lo encuentren', texto: `Dejamos ${lista([...google, contactar])}.`, recibe: 'Sitio listo para Google y contacto' },
    { icono: 'grafico', titulo: 'Medir', texto: 'Instalamos un contador de visitas y repetimos esta revisión.', recibe: 'Informe antes y después' },
  ];
  return { titular, camino, barras, plan, // lo que más importa va primero en el correo
    principal: a.paginasConRut ? 'hay páginas abiertas con RUT de personas.' : a.relleno ? 'un botón de WhatsApp apunta a un número de relleno.' : (camino[1].estado !== 'bien' && a.lcp > 2.5 && (camino[1].estado === 'mal' || !urgentes.length)
      ? `con señal lenta (prueba simulada), la portada tardó cerca de ${Math.round(a.lcp)} segundos en mostrar lo principal.`
      : (urgentes[0] || mejoras[0])?.texto) };
}
