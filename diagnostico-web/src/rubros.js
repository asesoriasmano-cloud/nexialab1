// Rubros que se buscan y cómo les habla el correo. filtro: etiquetas de OpenStreetMap.
const alojar = 'Quien va de viaje puede aburrirse de esperar antes de conocer el lugar.';
const hora = 'Quien busca hora puede cansarse y probar en otra parte.';
export const RUBROS = {
  alojamiento: { etiqueta: 'tourism', valores: 'hotel|guest_house|hostel|chalet|apartment|camp_site', busca: 'alguien que busca dónde alojar', espera: alojar },
  restaurantes: { etiqueta: 'amenity', valores: 'restaurant|cafe', busca: 'alguien que busca dónde comer', espera: 'Quien tiene hambre puede aburrirse de esperar antes de ver la carta.' },
  talleres: { etiqueta: 'shop', valores: 'car_repair|tyres', busca: 'alguien que necesita un taller', espera: 'Con el auto en pana, nadie quiere esperar.' },
  dentistas: { etiqueta: 'amenity', valores: 'dentist', busca: 'un paciente que busca hora', espera: hora },
  salud: { etiqueta: 'amenity', valores: 'clinic|doctors', busca: 'un paciente que busca hora', espera: hora },
  veterinarias: { etiqueta: 'amenity', valores: 'veterinary', busca: 'alguien que busca atención para su mascota', espera: 'Con una mascota enferma, nadie quiere esperar.' },
  gimnasios: { etiqueta: 'leisure', valores: 'fitness_centre', busca: 'alguien que quiere empezar a entrenar', espera: 'Quien recién se anima puede cansarse de esperar.' },
  ferreterias: { etiqueta: 'shop', valores: 'hardware|doityourself', busca: 'alguien que busca materiales', espera: 'Quien está en medio de un arreglo puede irse a otra parte.' },
  opticas: { etiqueta: 'shop', valores: 'optician', busca: 'alguien que necesita lentes', espera: 'Quien está comparando puede irse antes de ver lo que ofrecen.' },
  belleza: { etiqueta: 'shop', valores: 'beauty|hairdresser', busca: 'alguien que quiere reservar hora', espera: hora },
  conductores: { etiqueta: 'amenity', valores: 'driving_school', busca: 'alguien que quiere sacar su licencia', espera: 'Quien está comparando escuelas puede irse antes de ver sus cursos.' },
};

export const rubroDe = (tags = {}) => Object.keys(RUBROS).find((k) => new RegExp(`^(${RUBROS[k].valores})$`).test(tags[RUBROS[k].etiqueta] ?? ''));
