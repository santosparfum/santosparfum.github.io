// Promociones navideñas. Cada promo junta productos del catálogo (por su id)
// y tiene un precio especial. El "antes" se calcula solo, sumando los productos.
window.PROMOS = {
  title: "Navidad Santos Parfum",
  subtitle: "Combos de regalo con las fragancias más pedidas de la temporada",
  validUntil: "Hasta el 6 de enero o hasta agotar existencias",
  items: [
    {
      id: "promo-duo-arabe",
      name: "Dúo Árabe Navideño",
      tag: "El más vendido",
      text: "Khamrah en cofre y Yara: las dos fragancias árabes que todos están pidiendo.",
      products: ["1052500000102", "1052500000012"],
      price: 149900
    },
    {
      id: "promo-noche-de-paz",
      name: "Noche de Paz · Para él",
      tag: "Para él",
      text: "Club de Nuit Intense y 9PM: frescura de día y seducción de noche.",
      products: ["1052500000004", "1052500000095"],
      price: 134900
    },
    {
      id: "promo-dulce-navidad",
      name: "Dulce Navidad · Para ella",
      tag: "Para ella",
      text: "Yum Yum en cofre y Yum Boujee Marshmallow: los gourmand del momento.",
      products: ["1052500000129", "1052500001636"],
      price: 149900
    },
    {
      id: "promo-mandarin-sky",
      name: "Odyssey Mandarin Sky x2",
      tag: "Viral",
      text: "Mandarin Sky y su versión Elixir: el dúo cítrico que arrasa en redes.",
      products: ["1052500000005", "1052500000810"],
      price: 144900
    },
    {
      id: "promo-el-y-ella",
      name: "Él & Ella Born in Roma",
      tag: "En pareja",
      text: "Born in Roma y Donna: el regalo perfecto para compartir en pareja.",
      products: ["1052500000174", "1052500000296"],
      price: 109900
    },
    {
      id: "promo-clasicos",
      name: "Clásicos que nunca fallan",
      tag: "Para él",
      text: "Le Beau Le Parfum y Sauvage: dos íconos que siempre quedan bien.",
      products: ["1052500000002", "1052500000837"],
      price: 122900
    },
    {
      id: "promo-amigo-secreto",
      name: "Kit Amigo Secreto",
      tag: "Detalle ideal",
      text: "Splash Vainilla Lace, splash Pure Seduction y crema Coconut Passion.",
      products: ["1052500000767", "1052500000798", "1052500000687"],
      price: 69900
    }
  ]
};
