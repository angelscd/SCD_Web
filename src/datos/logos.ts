import { recorte } from './imagenes';

export interface Logo { nombre: string | null; logo: string; proporcion: number }
type Fila = [string | null, string, number[]];
const arma = (filas: Fila[]): Logo[] => filas.map(([nombre, archivo, caja]) => ({ nombre, logo: recorte(archivo, caja), proporcion: caja[2] / caja[3] }));

const A = 'clientes-1.svg', B = 'clientes-2.svg', C = 'clientes-3.svg';
export const clientes = arma([
  ['KIO Networks', A, [41.8, 30.2, 85.8, 66.4]],
  ['Cryoinfra', B, [5, 46, 161.6, 37.2]],
  ['WTC Ciudad de México', B, [225, 23.8, 104.6, 75]],
  ['Pepsi Center WTC', C, [29.2, 25.4, 108.4, 70.2]],
  ['Grupo Salinas', A, [33, 168.6, 104, 73.2]],
  ['Zurich', B, [28.4, 171, 103.8, 69.4]],
  ['Cinépolis', B, [204, 193, 145.4, 36.6]],
  ['Gunderson-Gimsa', C, [12, 189.6, 146.2, 18.4]],
  ['México Telecom Partners', A, [35.8, 314.2, 98, 71.2]],
  ['GIA', B, [21.2, 336.8, 131, 34]],
  ['Prudential', B, [231.4, 318.4, 91.8, 71]],
  ['GAYA', C, [8.2, 323, 151.4, 42.6]],
  ['Discovery Channel', A, [29.6, 467.8, 111, 52.4]],
  ['4e de México', B, [54.8, 461.4, 63.2, 59]],
  ['Transportes Medrano', B, [208.6, 479.8, 137, 33.6]],
  ['Turner International', C, [8, 470.2, 156.4, 36.2]],
  ['Cinemex', A, [15.4, 610.6, 143.6, 41]],
  ['Teletec', B, [18.4, 614, 136.2, 40.8]],
  ['Club de Golf Vallescondido', B, [242.6, 601.2, 68.6, 74.6]],
  [null, C, [40, 608.2, 81.8, 52.6]],
  ['Grupo MKN', A, [26.2, 747.6, 114, 62]],
  ['KMD Architects', B, [20.8, 768.8, 136.4, 16.6]],
  ['Nissan', B, [210.8, 767, 140.8, 20.2]],
  ['AT&T', C, [30.4, 755.6, 106.2, 43]],
  ['Pasteko', A, [29.4, 896.8, 108.8, 38.4]],
  ['IGSA', B, [47.2, 879.2, 69.2, 69.2]],
  ['ICRC', B, [241.2, 874.6, 72.2, 84.8]],
  ['Tecnotrust', C, [14.6, 894.4, 141.2, 43.8]],
  ['Naciones Unidas', A, [21.4, 1027.8, 125.2, 66.4]],
  ['ODATA', B, [9.4, 1058.8, 153.8, 19.8]],
  ['Atalait', B, [203.2, 1038.2, 155, 49.4]],
  ['Actinver', C, [20.4, 1046, 138.4, 31.2]],
]);

const M = 'marcas.svg';
export const marcas = arma([
  ['Ganz', M, [57.5, 0, 323.5, 178]],
  ['DKS DoorKing', M, [621.5, 3, 427.5, 139]],
  ['STid', M, [1242, 13, 374, 120]],
  ['CrucialTrak', M, [0, 279, 522, 158]],
  ['DSX', M, [664, 286, 282, 189]],
  ['dormakaba', M, [1010, 365, 623, 66]],
  ['Siemens', M, [586, 606, 460, 72]],
  ['Syscom', 'syscom.svg', [3, 2.4, 534, 59]],
]);

const D = 'distintivos.svg';
export const distintivos = arma([
  ['Círculo de Proveedores, Distintivo Oro', D, [19.5, 8, 440, 200]],
  ['CIAL Dun & Bradstreet', D, [17, 221, 441, 91.5]],
  ['SUMe, Sustentabilidad para México', D, [17, 369, 442, 179]],
]);
