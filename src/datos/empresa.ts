export const BOCETO = true;

const MAPA_MATRIZ = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1161.2652777815656!2d-99.23017211946183!3d19.60758044672973!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x85d21dbf37cea4e1%3A0xda23330f41549a3b!2sSecurity%20Control%20And%20Designs%20SA%20de%20CV!5e0!3m2!1ses-419!2smx!4v1590726853630!5m2!1ses-419!2smx';

export const empresa = {
  nombre: 'Security Control And Designs S.A. de C.V.',
  corto: 'SCD',
  desde: 2013,
  telefono: { texto: '+52 55 5887 2432', enlace: 'tel:+525558872432' },
  whatsapp: { texto: '+52 55 5887 2432', enlace: 'https://wa.me/525558872432' },
  correo: 'marketing@securitycontroldesign.com',
  direccion: ['Escaramuza No. 6, Villas de la Hacienda', '52929 Atizapán de Zaragoza, Estado de México'],
  // Sucursales: dirección y mapa son opcionales; aparecen en cuanto se llenan.
  sucursales: [
    {
      ciudad: 'Atizapán de Zaragoza', corto: 'Atizapán', region: 'Estado de México', pais: 'México', matriz: true,
      direccion: ['Escaramuza No. 6, Villas de la Hacienda', 'C.P. 52929'],
      mapa: 'https://www.google.com/maps/search/?api=1&query=Security+Control+And+Designs&query_place_id=ChIJ4aTON78d0oURO5pUQQ8zI9o',
      embed: MAPA_MATRIZ,
    },
    {
      ciudad: 'Mérida', corto: 'Mérida', region: 'Yucatán', pais: 'México', matriz: false,
      direccion: ['Calle 11 con 22 #283, Plaza de la Construcción, Local 24', 'Santa Gertrudis Copo, C.P. 97305'],
      mapa: 'https://www.google.com/maps/place/Security+Control+and+Designs,+S.A.+de+C.V./@21.0393364,-89.5995788,17z/data=!4m6!3m5!1s0x8f56779c0cbf8ef9:0xd00e937e7ae57dda!8m2!3d21.0393364!4d-89.5995788!16s%2Fg%2F11syxd7r22',
      embed: 'https://maps.google.com/maps?q=Security+Control+and+Designs+S.A.+de+C.V.,+Calle+11+283,+Santa+Gertrudis+Copo,+M%C3%A9rida,+Yuc.&z=16&output=embed',
    },
    {
      ciudad: 'Querétaro', corto: 'Querétaro', region: 'Querétaro', pais: 'México', matriz: false,
      direccion: ['Sierra de Tilaco 102 B, Zona Dos Extendida', 'Villas del Sol, C.P. 76046'],
      mapa: 'https://www.google.com/maps/search/?api=1&query=20.5825512%2C-100.3786355',
      embed: 'https://maps.google.com/maps?q=20.5825512,-100.3786355&z=17&output=embed',
    },
    {
      ciudad: 'Bogotá', corto: 'Bogotá', region: 'Cundinamarca', pais: 'Colombia', matriz: false,
      direccion: ['Carrera 10 #15-39, Edificio Unión, Oficina 806'],
      mapa: 'https://www.google.com/maps/search/?api=1&query=4.6038768%2C-74.0759545',
      embed: 'https://maps.google.com/maps?q=4.6038768,-74.0759545&z=17&output=embed',
    },
  ],
  // Redes sociales del pie: cada una aparece en cuanto tenga su enlace. Vacías = no se muestran.
  redes: {
    facebook: 'https://www.facebook.com/p/Security-Control-And-designs-SA-de-CV-100063524122904/',
    instagram: 'https://www.instagram.com/securitycontroldesign/',
    linkedin: 'https://www.linkedin.com/company/security-control-and-designs/',
    youtube: '',
    tiktok: 'https://www.tiktok.com/@securitycontroldesigns',
    x: '',
  },
  mapa: MAPA_MATRIZ,
};
