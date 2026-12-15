export const ruta = (camino: string) => import.meta.env.BASE_URL.replace(/\/$/, '') + camino;
