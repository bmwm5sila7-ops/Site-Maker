export type BlockType =
  | 'heading'
  | 'text'
  | 'image'
  | 'video'
  | 'button'
  | 'link'
  | 'navbar'
  | 'footer'
  | 'productCard'
  | 'columns'
  | 'spacer'
  | 'divider'
  | 'backgroundSection'
  | 'contactForm'
  | 'hero';

export type AnimationPreset = 'none' | 'fadeIn' | 'slideUp' | 'zoomIn' | 'glowPulse';

export type DevicePreview = 'desktop' | 'tablet' | 'mobile';

export type ShadowPreset = 'none' | 'sm' | 'md' | 'lg' | 'neon';

export interface BlockStyle {
  color?: string;
  backgroundColor?: string;
  backgroundGradient?: string;
  backgroundImage?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: '400' | '500' | '600' | '700';
  textAlign?: 'left' | 'center' | 'right';
  paddingTop?: number;
  paddingBottom?: number;
  paddingX?: number;
  marginTop?: number;
  marginBottom?: number;
  borderWidth?: number;
  borderColor?: string;
  borderStyle?: 'none' | 'solid' | 'dashed';
  borderRadius?: number;
  boxShadow?: ShadowPreset;
  animation?: AnimationPreset;
  height?: number;
}

export interface NavLinkItem {
  label: string;
  href: string;
}

export interface BlockProps {
  // Heading / Text / Button / Link
  text?: string;
  headingLevel?: 'h1' | 'h2' | 'h3';
  href?: string;
  openInNewTab?: boolean;
  variant?: 'primary' | 'secondary' | 'outline';

  // Media (Image / Video)
  src?: string;
  alt?: string;
  caption?: string;
  aspectRatio?: 'auto' | '16/9' | '4/3' | '1/1';

  // Navbar
  brandName?: string;
  links?: NavLinkItem[];
  ctaText?: string;
  ctaHref?: string;

  // Footer
  copyright?: string;
  footerLinks?: NavLinkItem[];

  // Product Card
  title?: string;
  description?: string;
  price?: string;
  badgeText?: string;
  buttonText?: string;
  buttonHref?: string;

  // Hero
  kicker?: string;
  subtitle?: string;
  secondaryButtonText?: string;
  secondaryButtonHref?: string;

  // Contact Form
  formTitle?: string;
  nameLabel?: string;
  emailLabel?: string;
  messageLabel?: string;
  submitText?: string;
  successMessage?: string;

  // Columns
  columnCount?: 2 | 3;
  gap?: number;
  columns?: SiteBlock[][];

  // Background Section
  children?: SiteBlock[];
  overlayOpacity?: number;
}

export interface SiteBlock {
  id: string;
  type: BlockType;
  label: string;
  props: BlockProps;
  style: BlockStyle;
}

export interface SitePage {
  id: string;
  name: string;
  slug: string;
  title: string;
  blocks: SiteBlock[];
}

export interface SiteProject {
  id: string;
  name: string;
  updatedAt: string;
  activePageId: string;
  pages: SitePage[];
  globalSettings: {
    backgroundColor: string;
    fontFamily: string;
  };
}

export interface PaletteItem {
  type: BlockType;
  label: string;
  category: 'asosiy' | 'media' | 'tuzilma' | 'tayyor';
  description: string;
}

export interface SecurityReport {
  safe: boolean;
  warnings: string[];
  totalBytes: number;
  maxBytes: number;
}
