import { ruta } from './ruta';

export const foto = (id: string, ancho: number, alto: number) => ruta(`/fotos/${id}-${ancho}x${alto}.webp`);

export const recorte = (archivo: string, caja: number[]) => ruta(`/logos/${archivo}#svgView(viewBox(${caja.join(',')}))`);

export const FOTO_PORTADA = 'photo-1542718786-2e81a9d3dfac';
