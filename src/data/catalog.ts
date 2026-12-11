import { BlockType, PaletteItem, SiteBlock } from '../types/builder';

export const BUILTIN_IMAGES = {
  heroWorkspace: '/src/assets/images/template_hero_workspace_1796985264550.jpg',
  headphones: '/src/assets/images/template_product_headphones_1796985264474.jpg',
  smartwatch: '/src/assets/images/template_product_smartwatch_1796985265078.jpg',
  portfolioStudio: '/src/assets/images/template_portfolio_studio_1796985264519.jpg',
};

export const IMAGE_PRESETS = [
  { label: 'Futuristik Studiya', url: BUILTIN_IMAGES.heroWorkspace },
  { label: 'Simsiz Quloqchin', url: BUILTIN_IMAGES.headphones },
  { label: 'Titan Smart Soat', url: BUILTIN_IMAGES.smartwatch },
  { label: 'Dizayn Ofisi', url: BUILTIN_IMAGES.portfolioStudio },
];

export const FONT_OPTIONS = [
  { label: 'Plus Jakarta Sans', value: "'Plus Jakarta Sans', sans-serif" },
  { label: 'Outfit (Zamonaviy)', value: "'Outfit', sans-serif" },
  { label: 'Playfair Display (Klassik)', value: "'Playfair Display', serif" },
  { label: 'Lora (Adabiy)', value: "'Lora', serif" },
  { label: 'JetBrains Mono (Kod)', value: "'JetBrains Mono', monospace" },
];

export const PALETTE_ITEMS: PaletteItem[] = [
  {
    type: 'hero',
    label: 'Hero Bo‘limi',
    category: 'tayyor',
    description: 'Sarlavha, tavsif va asosiy tugmali bosh qism',
  },
  {
    type: 'navbar',
    label: 'Navigatsiya (Navbar)',
    category: 'tayyor',
    description: 'Brend nomi, havolalar va harakat tugmasi',
  },
  {
    type: 'footer',
    label: 'Quyi qism (Footer)',
    category: 'tayyor',
    description: 'Mualliflik huquqi va tezkor havolalar',
  },
  {
    type: 'heading',
    label: 'Sarlavha',
    category: 'asosiy',
    description: 'Katta va aniq bo‘lim sarlavhasi (H1–H3)',
  },
  {
    type: 'text',
    label: 'Matn bloki',
    category: 'asosiy',
    description: 'Paragraf va tavsif matnlari uchun',
  },
  {
    type: 'button',
    label: 'Tugma',
    category: 'asosiy',
    description: 'Harakatga undovchi interaktiv tugma',
  },
  {
    type: 'link',
    label: 'Havola',
    category: 'asosiy',
    description: 'Sahifa yoki tashqi manzilga yo‘naltiruvchi havola',
  },
  {
    type: 'image',
    label: 'Rasm',
    category: 'media',
    description: 'Yuqori sifatli rasm va izoh',
  },
  {
    type: 'video',
    label: 'Video',
    category: 'media',
    description: 'YouTube, Vimeo yoki MP4 video pleer',
  },
  {
    type: 'productCard',
    label: 'Mahsulot kartasi',
    category: 'tayyor',
    description: 'Rasm, narx, nom va buyurtma tugmasi',
  },
  {
    type: 'contactForm',
    label: 'Kontakt formasi',
    category: 'tayyor',
    description: 'Ism, email va xabar yuborish shakli',
  },
  {
    type: 'columns',
    label: 'Ustunli tizim (2/3)',
    category: 'tuzilma',
    description: '2 yoki 3 ustunli moslashuvchan panjara',
  },
  {
    type: 'backgroundSection',
    label: 'Fon bloki',
    category: 'tuzilma',
    description: 'Maxsus rang yoki gradientli konteyner',
  },
  {
    type: 'divider',
    label: 'Ajratuvchi chiziq',
    category: 'tuzilma',
    description: 'Bo‘limlar orasida nozik gorizontal chiziq',
  },
  {
    type: 'spacer',
    label: 'Bo‘sh joy',
    category: 'tuzilma',
    description: 'Elementlar orasidagi vertikal masofa',
  },
];

export function generateId(prefix = 'blk'): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}-${Date.now().toString(36).slice(-4)}`;
}

export function createBlock(type: BlockType): SiteBlock {
  const id = generateId(type);

  switch (type) {
    case 'heading':
      return {
        id,
        type,
        label: 'Sarlavha',
        props: {
          text: 'Yangi avlod raqamli tajriba',
          headingLevel: 'h2',
        },
        style: {
          color: '#f8fafc',
          backgroundColor: 'transparent',
          fontFamily: "'Outfit', sans-serif",
          fontSize: 34,
          fontWeight: '700',
          textAlign: 'left',
          paddingTop: 12,
          paddingBottom: 12,
          paddingX: 20,
          marginTop: 0,
          marginBottom: 8,
          borderWidth: 0,
          borderColor: '#334155',
          borderStyle: 'none',
          borderRadius: 8,
          boxShadow: 'none',
          animation: 'fadeIn',
        },
      };

    case 'text':
      return {
        id,
        type,
        label: 'Matn bloki',
        props: {
          text: 'Bu yerga loyihangiz, xizmatlaringiz yoki mahsulotingiz haqida aniq va ta’sirchan tavsif matnini yozishingiz mumkin.',
        },
        style: {
          color: '#cbd5e1',
          backgroundColor: 'transparent',
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontSize: 16,
          fontWeight: '400',
          textAlign: 'left',
          paddingTop: 8,
          paddingBottom: 16,
          paddingX: 20,
          marginTop: 0,
          marginBottom: 8,
          borderWidth: 0,
          borderColor: '#334155',
          borderStyle: 'none',
          borderRadius: 8,
          boxShadow: 'none',
          animation: 'none',
        },
      };

    case 'button':
      return {
        id,
        type,
        label: 'Tugma',
        props: {
          text: 'Batafsil ko‘rish',
          href: '#aloqa',
          openInNewTab: false,
          variant: 'primary',
        },
        style: {
          color: '#ffffff',
          backgroundColor: '#7c3aed',
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontSize: 15,
          fontWeight: '600',
          textAlign: 'left',
          paddingTop: 12,
          paddingBottom: 12,
          paddingX: 24,
          marginTop: 8,
          marginBottom: 8,
          borderWidth: 0,
          borderColor: '#22d3ee',
          borderStyle: 'none',
          borderRadius: 10,
          boxShadow: 'neon',
          animation: 'none',
        },
      };

    case 'link':
      return {
        id,
        type,
        label: 'Havola',
        props: {
          text: 'Barcha xizmatlar bilan tanishish →',
          href: 'https://example.com',
          openInNewTab: true,
        },
        style: {
          color: '#22d3ee',
          backgroundColor: 'transparent',
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontSize: 15,
          fontWeight: '500',
          textAlign: 'left',
          paddingTop: 8,
          paddingBottom: 8,
          paddingX: 20,
          marginTop: 4,
          marginBottom: 4,
          borderWidth: 0,
          borderColor: '#334155',
          borderStyle: 'none',
          borderRadius: 6,
          boxShadow: 'none',
          animation: 'none',
        },
      };

    case 'image':
      return {
        id,
        type,
        label: 'Rasm',
        props: {
          src: BUILTIN_IMAGES.heroWorkspace,
          alt: 'Zamonaviy ish maydoni ko‘rinishi',
          caption: 'Minimalistik dizayn va yuqori aniqlikdagi vizual tasvir',
          aspectRatio: '16/9',
        },
        style: {
          color: '#94a3b8',
          backgroundColor: 'transparent',
          paddingTop: 12,
          paddingBottom: 12,
          paddingX: 20,
          marginTop: 8,
          marginBottom: 8,
          borderWidth: 1,
          borderColor: 'rgba(148, 163, 184, 0.18)',
          borderStyle: 'solid',
          borderRadius: 16,
          boxShadow: 'md',
          animation: 'fadeIn',
        },
      };

    case 'video':
      return {
        id,
        type,
        label: 'Video',
        props: {
          src: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
          caption: 'Video taqdimot',
          aspectRatio: '16/9',
        },
        style: {
          color: '#94a3b8',
          backgroundColor: '#0f172a',
          paddingTop: 12,
          paddingBottom: 12,
          paddingX: 20,
          marginTop: 8,
          marginBottom: 8,
          borderWidth: 1,
          borderColor: 'rgba(34, 211, 238, 0.25)',
          borderStyle: 'solid',
          borderRadius: 16,
          boxShadow: 'lg',
          animation: 'fadeIn',
        },
      };

    case 'navbar':
      return {
        id,
        type,
        label: 'Navigatsiya',
        props: {
          brandName: 'NovaStudio',
          links: [
            { label: 'Bosh sahifa', href: '#bosh' },
            { label: 'Xizmatlar', href: '#xizmatlar' },
            { label: 'Mahsulotlar', href: '#mahsulotlar' },
            { label: 'Aloqa', href: '#aloqa' },
          ],
          ctaText: 'Boshlash',
          ctaHref: '#aloqa',
        },
        style: {
          color: '#f8fafc',
          backgroundColor: 'rgba(11, 17, 32, 0.85)',
          fontFamily: "'Outfit', sans-serif",
          fontSize: 15,
          fontWeight: '500',
          paddingTop: 16,
          paddingBottom: 16,
          paddingX: 28,
          marginTop: 0,
          marginBottom: 0,
          borderWidth: 1,
          borderColor: 'rgba(148, 163, 184, 0.16)',
          borderStyle: 'solid',
          borderRadius: 0,
          boxShadow: 'none',
          animation: 'none',
        },
      };

    case 'footer':
      return {
        id,
        type,
        label: 'Quyi qism (Footer)',
        props: {
          brandName: 'NovaStudio',
          copyright: '© 2026 NovaStudio. Barcha huquqlar himoyalangan.',
          footerLinks: [
            { label: 'Maxfiylik siyosati', href: '#maxfiylik' },
            { label: 'Foydalanish shartlari', href: '#shartlar' },
            { label: 'Bog‘lanish', href: '#aloqa' },
          ],
        },
        style: {
          color: '#94a3b8',
          backgroundColor: '#070b17',
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontSize: 14,
          fontWeight: '400',
          paddingTop: 32,
          paddingBottom: 32,
          paddingX: 28,
          marginTop: 16,
          marginBottom: 0,
          borderWidth: 1,
          borderColor: 'rgba(148, 163, 184, 0.14)',
          borderStyle: 'solid',
          borderRadius: 0,
          boxShadow: 'none',
          animation: 'none',
        },
      };

    case 'productCard':
      return {
        id,
        type,
        label: 'Mahsulot kartasi',
        props: {
          title: 'Aero Pro Quloqchin',
          description: 'Faol shovqinni bostirish va 40 soatlik avtonom ishlash quvvati.',
          price: '1 450 000 so‘m',
          badgeText: 'Yangi model',
          src: BUILTIN_IMAGES.headphones,
          buttonText: 'Buyurtma berish',
          buttonHref: '#aloqa',
        },
        style: {
          color: '#f8fafc',
          backgroundColor: '#0f172a',
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontSize: 16,
          fontWeight: '500',
          paddingTop: 20,
          paddingBottom: 20,
          paddingX: 20,
          marginTop: 8,
          marginBottom: 8,
          borderWidth: 1,
          borderColor: 'rgba(139, 92, 246, 0.25)',
          borderStyle: 'solid',
          borderRadius: 16,
          boxShadow: 'lg',
          animation: 'slideUp',
        },
      };

    case 'columns':
      return {
        id,
        type,
        label: 'Ustunli tizim',
        props: {
          columnCount: 2,
          gap: 20,
          columns: [
            [
              {
                ...createBlock('heading'),
                props: { text: 'Tezkor integratsiya', headingLevel: 'h3' },
                style: { ...createBlock('heading').style, fontSize: 22, paddingX: 0 },
              },
              {
                ...createBlock('text'),
                props: {
                  text: 'Barcha qurilmalarda bir xil sifatda ishlaydigan moslashuvchan arxitektura.',
                },
                style: { ...createBlock('text').style, paddingX: 0 },
              },
            ],
            [
              {
                ...createBlock('heading'),
                props: { text: 'Yuqori xavfsizlik', headingLevel: 'h3' },
                style: { ...createBlock('heading').style, fontSize: 22, paddingX: 0 },
              },
              {
                ...createBlock('text'),
                props: {
                  text: 'Ma’lumotlar va eksport qilinadigan kodlar to‘liq tekshiruvdan o‘tkaziladi.',
                },
                style: { ...createBlock('text').style, paddingX: 0 },
              },
            ],
          ],
        },
        style: {
          backgroundColor: 'transparent',
          paddingTop: 20,
          paddingBottom: 20,
          paddingX: 24,
          marginTop: 8,
          marginBottom: 8,
          borderWidth: 0,
          borderColor: 'rgba(148, 163, 184, 0.15)',
          borderStyle: 'none',
          borderRadius: 12,
          boxShadow: 'none',
          animation: 'fadeIn',
        },
      };

    case 'spacer':
      return {
        id,
        type,
        label: 'Bo‘sh joy',
        props: {},
        style: {
          height: 48,
          backgroundColor: 'transparent',
          marginTop: 0,
          marginBottom: 0,
        },
      };

    case 'divider':
      return {
        id,
        type,
        label: 'Ajratuvchi chiziq',
        props: {},
        style: {
          borderColor: 'rgba(148, 163, 184, 0.25)',
          borderWidth: 1,
          borderStyle: 'solid',
          paddingTop: 16,
          paddingBottom: 16,
          paddingX: 24,
        },
      };

    case 'backgroundSection':
      return {
        id,
        type,
        label: 'Fon bloki',
        props: {
          overlayOpacity: 0.2,
          children: [
            {
              ...createBlock('heading'),
              props: {
                text: 'Maxsus ajratilgan bo‘lim',
                headingLevel: 'h2',
              },
              style: { ...createBlock('heading').style, textAlign: 'center', paddingX: 0 },
            },
            {
              ...createBlock('text'),
              props: {
                text: 'Bu konteyner fon rangi, gradient va ichki bo‘shliqlarni alohida boshqarish imkonini beradi.',
              },
              style: { ...createBlock('text').style, textAlign: 'center', paddingX: 0 },
            },
          ],
        },
        style: {
          color: '#f8fafc',
          backgroundColor: '#0f172a',
          backgroundGradient: 'linear-gradient(135deg, rgba(139, 92, 246, 0.22), rgba(34, 211, 238, 0.14))',
          paddingTop: 48,
          paddingBottom: 48,
          paddingX: 32,
          marginTop: 12,
          marginBottom: 12,
          borderWidth: 1,
          borderColor: 'rgba(139, 92, 246, 0.3)',
          borderStyle: 'solid',
          borderRadius: 20,
          boxShadow: 'lg',
          animation: 'slideUp',
        },
      };

    case 'contactForm':
      return {
        id,
        type,
        label: 'Kontakt formasi',
        props: {
          formTitle: 'Biz bilan bog‘laning',
          nameLabel: 'Ismingiz',
          emailLabel: 'Elektron pochta',
          messageLabel: 'Xabaringiz',
          submitText: 'Xabar yuborish',
          successMessage: 'Xabaringiz muvaffaqiyatli qabul qilindi!',
        },
        style: {
          color: '#f8fafc',
          backgroundColor: '#0f172a',
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontSize: 15,
          fontWeight: '500',
          paddingTop: 32,
          paddingBottom: 32,
          paddingX: 28,
          marginTop: 16,
          marginBottom: 16,
          borderWidth: 1,
          borderColor: 'rgba(34, 211, 238, 0.22)',
          borderStyle: 'solid',
          borderRadius: 18,
          boxShadow: 'lg',
          animation: 'slideUp',
        },
      };

    case 'hero':
      return {
        id,
        type,
        label: 'Hero Bo‘limi',
        props: {
          kicker: 'Kelajak texnologiyasi',
          text: 'G‘oyangizni bir necha daqiqada jonli veb-saytga aylantiring',
          subtitle:
            'Kod yozmasdan zamonaviy interfeyslar yarating, barcha qurilmalarda sinab ko‘ring va toza HTML/CSS/JS ko‘rinishida yuklab oling.',
          buttonText: 'Loyihani boshlash',
          buttonHref: '#aloqa',
          secondaryButtonText: 'Imkoniyatlar',
          secondaryButtonHref: '#xizmatlar',
          src: BUILTIN_IMAGES.heroWorkspace,
        },
        style: {
          color: '#f8fafc',
          backgroundColor: '#080d1d',
          backgroundGradient: 'linear-gradient(145deg, rgba(15, 23, 42, 0.96), rgba(30, 27, 75, 0.85))',
          fontFamily: "'Outfit', sans-serif",
          fontSize: 42,
          fontWeight: '700',
          textAlign: 'left',
          paddingTop: 56,
          paddingBottom: 56,
          paddingX: 32,
          marginTop: 0,
          marginBottom: 16,
          borderWidth: 1,
          borderColor: 'rgba(139, 92, 246, 0.22)',
          borderStyle: 'solid',
          borderRadius: 20,
          boxShadow: 'neon',
          animation: 'fadeIn',
        },
      };
  }
}

export function cloneBlock(block: SiteBlock): SiteBlock {
  const copy = structuredClone(block);
  const reassignIds = (b: SiteBlock): SiteBlock => {
    b.id = generateId(b.type);
    if (b.props.columns) {
      b.props.columns = b.props.columns.map((col) => col.map(reassignIds));
    }
    if (b.props.children) {
      b.props.children = b.props.children.map(reassignIds);
    }
    return b;
  };
  return reassignIds(copy);
}
