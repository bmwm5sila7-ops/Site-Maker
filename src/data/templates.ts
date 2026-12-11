import { SiteProject } from '../types/builder';
import { BUILTIN_IMAGES, createBlock, generateId } from './catalog';

export interface ProjectTemplate {
  id: string;
  name: string;
  category: string;
  description: string;
  previewImage?: string;
  createProject: () => SiteProject;
}

export const PROJECT_TEMPLATES: ProjectTemplate[] = [
  {
    id: 'saas-startup',
    name: 'Texnologiya Startapi',
    category: 'SaaS / Platforma',
    description: 'Navigatsiya, Hero bo‘limi, 3 ustunli afzalliklar, kontakt formasi va footer.',
    previewImage: BUILTIN_IMAGES.heroWorkspace,
    createProject: () => {
      const homeId = generateId('page');
      const aboutId = generateId('page');

      const navbar = createBlock('navbar');
      navbar.props = {
        brandName: 'QuantumFlow',
        links: [
          { label: 'Bosh sahifa', href: 'index.html' },
          { label: 'Biz haqimizda', href: 'biz-haqimizda.html' },
          { label: 'Imkoniyatlar', href: '#xizmatlar' },
          { label: 'Aloqa', href: '#aloqa' },
        ],
        ctaText: 'Sinab ko‘rish',
        ctaHref: '#aloqa',
      };

      const hero = createBlock('hero');
      hero.props = {
        kicker: 'Bulutli avtomatlashtirish',
        text: 'Biznes jarayonlaringizni yagona boshqaruv markaziga birlashtiring',
        subtitle:
          'Tezkor tahlil, real vaqtda hamkorlik va jamoangiz unumdorligini ikki barobar oshiruvchi aqlli ish maydoni.',
        buttonText: 'Bepul boshlash',
        buttonHref: '#aloqa',
        secondaryButtonText: 'Batafsil',
        secondaryButtonHref: '#xizmatlar',
        src: BUILTIN_IMAGES.heroWorkspace,
      };

      const cols = createBlock('columns');
      cols.props.columnCount = 3;
      cols.props.columns = [
        [
          {
            ...createBlock('heading'),
            props: { text: '01. Tezkor ishga tushirish', headingLevel: 'h3' },
            style: { ...createBlock('heading').style, fontSize: 20, paddingX: 0, color: '#22d3ee' },
          },
          {
            ...createBlock('text'),
            props: {
              text: 'Tayyor modullar yordamida bir necha daqiqa ichida ishchi tizimni sozlang.',
            },
            style: { ...createBlock('text').style, paddingX: 0 },
          },
        ],
        [
          {
            ...createBlock('heading'),
            props: { text: '02. Moslashuvchan dizayn', headingLevel: 'h3' },
            style: { ...createBlock('heading').style, fontSize: 20, paddingX: 0, color: '#a78bfa' },
          },
          {
            ...createBlock('text'),
            props: {
              text: 'Kompyuter, planshet va mobil ekranlarga avtomatik moslashuvchi interfeys.',
            },
            style: { ...createBlock('text').style, paddingX: 0 },
          },
        ],
        [
          {
            ...createBlock('heading'),
            props: { text: '03. Xavfsiz eksport', headingLevel: 'h3' },
            style: { ...createBlock('heading').style, fontSize: 20, paddingX: 0, color: '#38bdf8' },
          },
          {
            ...createBlock('text'),
            props: {
              text: 'Barcha sahifalarni toza HTML, CSS va JavaScript ko‘rinishida yuklab oling.',
            },
            style: { ...createBlock('text').style, paddingX: 0 },
          },
        ],
      ];

      const contact = createBlock('contactForm');
      const footer = createBlock('footer');
      footer.props.brandName = 'QuantumFlow';
      footer.props.copyright = '© 2026 QuantumFlow. Barcha huquqlar himoyalangan.';

      const aboutHero = createBlock('backgroundSection');
      aboutHero.props.children = [
        {
          ...createBlock('heading'),
          props: { text: 'QuantumFlow jamoasi haqida', headingLevel: 'h1' },
          style: { ...createBlock('heading').style, textAlign: 'center', paddingX: 0, fontSize: 38 },
        },
        {
          ...createBlock('text'),
          props: {
            text: 'Biz 2024-yildan buyon raqamli mahsulotlar yaratish jarayonini soddalashtirish ustida ishlaymiz.',
          },
          style: { ...createBlock('text').style, textAlign: 'center', paddingX: 0 },
        },
      ];

      return {
        id: generateId('proj'),
        name: 'QuantumFlow Startap',
        updatedAt: new Date().toISOString(),
        activePageId: homeId,
        globalSettings: {
          backgroundColor: '#060916',
          fontFamily: "'Plus Jakarta Sans', sans-serif",
        },
        pages: [
          {
            id: homeId,
            name: 'Bosh sahifa',
            slug: 'index',
            title: 'QuantumFlow — Bosh sahifa',
            blocks: [navbar, hero, cols, contact, footer],
          },
          {
            id: aboutId,
            name: 'Biz haqimizda',
            slug: 'biz-haqimizda',
            title: 'QuantumFlow — Biz haqimizda',
            blocks: [
              { ...navbar, id: generateId('navbar') },
              aboutHero,
              { ...footer, id: generateId('footer') },
            ],
          },
        ],
      };
    },
  },
  {
    id: 'electronics-store',
    name: 'Elektronika Do‘koni',
    category: 'Onlayn Savdo',
    description: 'Mahsulot kartalari, narxlar, aksiya bo‘limi va buyurtma formasi.',
    previewImage: BUILTIN_IMAGES.headphones,
    createProject: () => {
      const homeId = generateId('page');

      const navbar = createBlock('navbar');
      navbar.props = {
        brandName: 'TechnoPulse',
        links: [
          { label: 'Katalog', href: '#katalog' },
          { label: 'Aksiyalar', href: '#aksiya' },
          { label: 'Buyurtma', href: '#aloqa' },
        ],
        ctaText: 'Savat',
        ctaHref: '#aloqa',
      };

      const hero = createBlock('hero');
      hero.props = {
        kicker: 'Premium audio va gadjetlar',
        text: 'Sof ovoz va zamonaviy texnologiyalar to‘plami',
        subtitle:
          'Rasmiy kafolatga ega simsiz quloqchinlar va aqlli soatlarni qulay narxlarda xarid qiling.',
        buttonText: 'Katalogni ko‘rish',
        buttonHref: '#katalog',
        secondaryButtonText: 'Bog‘lanish',
        secondaryButtonHref: '#aloqa',
        src: BUILTIN_IMAGES.smartwatch,
      };

      const product1 = createBlock('productCard');
      product1.props = {
        title: 'Studio ANC Quloqchin',
        description: 'Hi-Res audio, faol shovqinni bostirish va yumshoq charm qoplama.',
        price: '1 690 000 so‘m',
        badgeText: 'Ommabop',
        src: BUILTIN_IMAGES.headphones,
        buttonText: 'Buyurtma berish',
        buttonHref: '#aloqa',
      };

      const product2 = createBlock('productCard');
      product2.props = {
        title: 'Titan Chronos Soat',
        description: 'Sapfir oyna, AMOLED ekran va 14 kunlik batareya quvvati.',
        price: '2 450 000 so‘m',
        badgeText: 'Chegirma -15%',
        src: BUILTIN_IMAGES.smartwatch,
        buttonText: 'Buyurtma berish',
        buttonHref: '#aloqa',
      };

      const productsGrid = createBlock('columns');
      productsGrid.props.columnCount = 2;
      productsGrid.props.columns = [[product1], [product2]];

      const contact = createBlock('contactForm');
      contact.props.formTitle = 'Tezkor buyurtma berish';
      contact.props.submitText = 'Buyurtmani tasdiqlash';

      const footer = createBlock('footer');
      footer.props.brandName = 'TechnoPulse';
      footer.props.copyright = '© 2026 TechnoPulse Do‘koni. Toshkent, O‘zbekiston.';

      return {
        id: generateId('proj'),
        name: 'TechnoPulse Do‘koni',
        updatedAt: new Date().toISOString(),
        activePageId: homeId,
        globalSettings: {
          backgroundColor: '#050814',
          fontFamily: "'Plus Jakarta Sans', sans-serif",
        },
        pages: [
          {
            id: homeId,
            name: 'Do‘kon',
            slug: 'index',
            title: 'TechnoPulse — Elektronika Do‘koni',
            blocks: [navbar, hero, productsGrid, contact, footer],
          },
        ],
      };
    },
  },
  {
    id: 'creative-portfolio',
    name: 'Kreativ Portfolio',
    category: 'Shaxsiy / Studiya',
    description: 'Minimalist dizayner yoki agentlik portfeli uchun zamonaviy sahifa.',
    previewImage: BUILTIN_IMAGES.portfolioStudio,
    createProject: () => {
      const homeId = generateId('page');

      const navbar = createBlock('navbar');
      navbar.props = {
        brandName: 'Azizbek Studio',
        links: [
          { label: 'Loyihalar', href: '#loyihalar' },
          { label: 'Tajriba', href: '#tajriba' },
          { label: 'Aloqa', href: '#aloqa' },
        ],
        ctaText: 'Hamkorlik',
        ctaHref: '#aloqa',
      };

      const hero = createBlock('hero');
      hero.props = {
        kicker: 'Raqamli mahsulotlar dizayneri',
        text: 'Brendlar uchun unutilmas veb-tajribalar yarataman',
        subtitle:
          'UI/UX arxitektura, brending va yuqori konversiyali veb-platformalarni loyihalash bo‘yicha 6 yillik tajriba.',
        buttonText: 'Loyihani muhokama qilish',
        buttonHref: '#aloqa',
        secondaryButtonText: 'Portfelni ko‘rish',
        secondaryButtonHref: '#loyihalar',
        src: BUILTIN_IMAGES.portfolioStudio,
      };

      const divider = createBlock('divider');
      const section = createBlock('backgroundSection');
      section.props.children = [
        {
          ...createBlock('heading'),
          props: { text: 'Ish jarayoni va yondashuv', headingLevel: 'h2' },
          style: { ...createBlock('heading').style, textAlign: 'center', paddingX: 0 },
        },
        {
          ...createBlock('text'),
          props: {
            text: 'Har bir loyiha chuqur tahlil, prototiplash va foydalanuvchi qulayligini birinchi o‘ringa qo‘yish bilan boshlanadi.',
          },
          style: { ...createBlock('text').style, textAlign: 'center', paddingX: 0 },
        },
      ];

      const footer = createBlock('footer');
      footer.props.brandName = 'Azizbek Studio';
      footer.props.copyright = '© 2026 Azizbek Studio. Barcha huquqlar himoyalangan.';

      return {
        id: generateId('proj'),
        name: 'Azizbek Portfolio',
        updatedAt: new Date().toISOString(),
        activePageId: homeId,
        globalSettings: {
          backgroundColor: '#070a14',
          fontFamily: "'Outfit', sans-serif",
        },
        pages: [
          {
            id: homeId,
            name: 'Portfolio',
            slug: 'index',
            title: 'Azizbek Studio — Portfolio',
            blocks: [navbar, hero, divider, section, footer],
          },
        ],
      };
    },
  },
  {
    id: 'blank-project',
    name: 'Bo‘sh loyiha',
    category: 'Noldan boshlash',
    description: 'Toza varaq. O‘zingiz xohlagan bloklarni qo‘shib noldan yarating.',
    createProject: () => {
      const homeId = generateId('page');
      return {
        id: generateId('proj'),
        name: 'Yangi Loyiha',
        updatedAt: new Date().toISOString(),
        activePageId: homeId,
        globalSettings: {
          backgroundColor: '#060916',
          fontFamily: "'Plus Jakarta Sans', sans-serif",
        },
        pages: [
          {
            id: homeId,
            name: 'Bosh sahifa',
            slug: 'index',
            title: 'Mening Saytim',
            blocks: [],
          },
        ],
      };
    },
  },
];
