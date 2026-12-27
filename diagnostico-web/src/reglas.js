// Única fuente de los textos comerciales: cada frase sale de una medida de la auditoría.
const peor = (lista) => (lista.some((x) => x[0] === 'mal') ? 'mal' : lista.some((x) => x[0] === 'ojo') ? 'ojo' : 'bien');
const paso = (ico, titulo, fallas, bien) => {
  const estado = peor(fallas);
  const elegidas = fallas.filter((f) => f[0] === estado).map((f) => f[1]);
  return { ico, titulo, estado, texto: elegidas.slice(0, 2).join(' ') || bien };
};
const num = (n) => n.toLocaleString('es-CL');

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
  const plan = [
    a.paginasConRut || a.relleno || a.rotos ? 'Corregir lo urgente y los enlaces' : 'Acordar objetivos y accesos',
    a.lcp > 2.5 || a.velocidad < 90 ? 'Hacer el sitio más rápido' : 'Mejorar lectura y uso en celular',
    'Datos para Google y contacto',
    'Medición y comparación antes y después',
  ];
  return { titular, camino, barras, plan, // lo que más importa va primero en el correo
    principal: a.paginasConRut ? 'hay páginas abiertas con RUT de personas.' : a.relleno ? 'un botón de WhatsApp apunta a un número de relleno.' : (urgentes[0] || mejoras[0])?.texto };
}
