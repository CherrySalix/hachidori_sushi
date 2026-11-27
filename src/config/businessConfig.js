// ============================================================================
// CONFIGURACIÓN CENTRALIZADA DEL NEGOCIO (PLANTILLA REUTILIZABLE)
// ============================================================================
// Cambia este archivo para adaptar todo el catálogo, identidad visual,
// teléfonos de WhatsApp, categorías y productos a cualquier otro negocio.
// ============================================================================

import logoImg from '../assets/hachidori/logo.jfif';
import logoPatternImg from '../assets/hachidori/logo2.jpg';
import flyerImg from '../assets/hachidori/flyer.jpg';
import promoDemoImg from '../assets/hachidori/promo_demo.jpg';
import promoDemo2Img from '../assets/hachidori/promo_demo2.jpg';
import rolloDemoImg from '../assets/hachidori/rollo_demo.jpg';

export const businessConfig = {
  // Clave única en localStorage (cámbiala si clonas la plantilla para otro negocio)
  storageKey: 'hachidori_sushi_cart_v1',

  business: {
    name: 'Hachidori Sushi',
    handle: '@sushihachidori',
    tagline: 'Cuando pienses en sushi piensa en Hachidori',
    description:
      'Rollos empanizados, rollos frescos, kushiagues y hachiletas preparados al momento.',
    currency: 'MXN',
    currencySymbol: '$',
    countryCode: '52', // Código telefónico de México para enlaces wa.me
    logo: logoImg,
    heroBackground: logoPatternImg,
    hoursNote: 'Pedidos directos por WhatsApp · Recoge en local o envío a domicilio (Mandadito)',
    transferNote:
      'Al confirmar por WhatsApp te compartimos los datos CLABE / tarjeta para transferencia.',
  },

  // Teléfonos de atención y pedidos por WhatsApp
  whatsappNumbers: [
    {
      id: 'principal',
      label: 'Línea Principal',
      phone: '9381093629',
      display: '938 109 3629',
      isPrimary: true,
    },
    {
      id: 'secundario',
      label: 'Línea 2',
      phone: '9381334025',
      display: '938 133 4025',
      isPrimary: false,
    },
  ],

  // Paleta de marca (inyectada automáticamente como CSS variables en :root)
  theme: {
    bg: '#F8F7F4', // Papel arroz cálido — alta legibilidad móvil
    surface: '#FFFFFF', // Tarjetas limpias
    dark: '#0F1417', // Pizarra nori oscura
    ink: '#111315', // Tinta principal
    muted: '#596068', // Texto secundario
    primary: '#C82825', // Rojo bermellón del círculo Hachidori
    secondary: '#159A84', // Turquesa colibrí
    accent: '#D4A02E', // Dorado sombrero kasa
  },

  // Sugerencias rápidas para notas/alergias por producto
  quickNoteSuggestions: [
    'Sin picante',
    'Sin queso crema',
    'Salsa aparte',
    'Sin aguacate',
    'Extra salsa de anguila',
    'Sin ajonjolí',
  ],

  // Opciones de entrega disponibles en el Checkout
  deliveryOptions: [
    {
      id: 'pickup',
      label: 'Recoger en local',
      description: 'Pasa directo por tu pedido cuando te confirmemos.',
    },
    {
      id: 'delivery',
      label: 'Envío a domicilio (Mandadito)',
      description: 'Comparte tu ubicación GPS o referencia para enviarlo.',
    },
  ],

  // Categorías del menú (el orden aquí define el orden de las pestañas)
  categories: [
    { id: 'all', label: 'Todos' },
    { id: 'temporada', label: 'Temporada' },
    { id: 'empanizados', label: 'Rollos Empanizados' },
    { id: 'frescos', label: 'Rollos Frescos' },
    { id: 'kushiagues', label: 'Kushiagues' },
    { id: 'hachiletas', label: 'Hachiletas' },
  ],

  // Catálogo inicial (precios base en MXN fácilmente editables)
  products: [
    {
      id: 'sushi-lito',
      name: 'Sushi-Lito',
      category: 'temporada',
      price: 155,
      featured: true,
      badge: 'Por Temporada',
      spicy: true,
      inside: 'Chile jalapeño estilo popper y carne de res',
      outside: 'Queso gouda gratinado con tocino',
      description:
        'Edición especial de temporada: relleno intenso de jalapeño popper y res con cubierta gratinada.',
      image: promoDemo2Img,
      altImage: promoDemoImg,
    },
    {
      id: 'hachidori-crispy',
      name: 'Hachidori Crispy',
      category: 'empanizados',
      price: 135,
      featured: false,
      badge: 'Favorito',
      spicy: false,
      inside: 'Pollo teriyaki, aguacate, queso crema y piña',
      outside: 'Empanizado panko crujiente con salsa de anguila',
      description:
        'Rollo empanizado dorado al momento con equilibrio dulce-salado y textura crocante.',
      image: rolloDemoImg,
    },
    {
      id: 'mar-y-tierra-empanizado',
      name: 'Mar y Tierra Empanizado',
      category: 'empanizados',
      price: 145,
      featured: false,
      badge: null,
      spicy: false,
      inside: 'Camarón empanizado, carne de res, aguacate y queso crema',
      outside: 'Empanizado crujiente y ajonjolí tostado',
      description:
        'Combinación clásica de res y camarón con cubierta crujiente.',
      image: flyerImg,
    },
    {
      id: 'camaron-chipotle-crunch',
      name: 'Camarón Chipotle Crunch',
      category: 'empanizados',
      price: 140,
      featured: false,
      badge: null,
      spicy: true,
      inside: 'Camarón tempura, queso crema y pepino',
      outside: 'Empanizado panko con aderezo chipotle de la casa',
      description:
        'Rollo tibio empanizado con toque cremoso y picor suave de chipotle.',
      image: rolloDemoImg,
    },
    {
      id: 'mango-roll-fresco',
      name: 'Mango Fresh Roll',
      category: 'frescos',
      price: 135,
      featured: false,
      badge: 'Fresco',
      spicy: false,
      inside: 'Camarón empanizado, queso crema y aguacate',
      outside: 'Láminas de mango fresco y salsa de anguila',
      description:
        'Contraste fresco y frutal envuelto en mango natural con interior crujiente.',
      image: flyerImg,
    },
    {
      id: 'tampico-negro-roll',
      name: 'Tampico Ajonjolí Negro',
      category: 'frescos',
      price: 130,
      featured: false,
      badge: null,
      spicy: false,
      inside: 'Camarón cocido, aguacate, pepino y queso crema',
      outside: 'Ajonjolí negro tostado y pasta tampico cremosa',
      description:
        'Rollo frío clásico coronado con pasta tampico preparada en casa.',
      image: flyerImg,
    },
    {
      id: 'california-especial',
      name: 'California Especial',
      category: 'frescos',
      price: 120,
      featured: false,
      badge: null,
      spicy: false,
      inside: 'Surimi, pepino, aguacate y queso crema',
      outside: 'Topping de tampico con ajonjolí mixto',
      description:
        'Ligero, fresco y balanceado; ideal para acompañar con kushiagues.',
      image: flyerImg,
    },
    {
      id: 'kushiague-queso',
      name: 'Kushiague de Queso (3 pzas)',
      category: 'kushiagues',
      price: 85,
      featured: false,
      badge: 'Entrada',
      spicy: false,
      inside: 'Queso manchego y queso crema',
      outside: 'Brocheta empanizada dorada con salsa kushiague',
      description:
        'Tres brochetas crujientes por fuera y fundidas por dentro, servidas con aderezo.',
      image: flyerImg,
    },
    {
      id: 'kushiague-camaron-queso',
      name: 'Kushiague Camarón y Queso (3 pzas)',
      category: 'kushiagues',
      price: 95,
      featured: false,
      badge: null,
      spicy: false,
      inside: 'Camarón entero y queso manchego',
      outside: 'Empanizado japonés panko en brocheta',
      description:
        'Tres brochetas calientes de camarón con centro de queso derretido.',
      image: flyerImg,
    },
    {
      id: 'hachileta-clasica',
      name: 'Hachileta Clásica (2 pzas)',
      category: 'hachiletas',
      price: 90,
      featured: false,
      badge: 'De la Casa',
      spicy: false,
      inside: 'Arroz sazonado, surimi, queso crema y aguacate',
      outside: 'Paleta crujiente empanizada con aderezo de la casa',
      description:
        'La especialidad práctica de Hachidori en formato paleta lista para dippear.',
      image: flyerImg,
    },
    {
      id: 'hachileta-camaron-res',
      name: 'Hachileta Mixta Res y Camarón (2 pzas)',
      category: 'hachiletas',
      price: 105,
      featured: false,
      badge: null,
      spicy: true,
      inside: 'Carne de res sazonada, camarón, queso crema y jalapeño suave',
      outside: 'Paleta panko crujiente con salsa de anguila y chipotle',
      description:
        'Dos hachiletas generosas con relleno mixto y salsa agridulce ligeramente picante.',
      image: promoDemoImg,
    },
  ],
};

export default businessConfig;
