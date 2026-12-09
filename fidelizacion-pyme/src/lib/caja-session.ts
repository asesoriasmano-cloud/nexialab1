/** Cookie httpOnly con el id de la sesión de caja (abierta con PIN) de un negocio. */
export const cajaCookie = (businessId: string) => `pf_caja_${businessId}`;
