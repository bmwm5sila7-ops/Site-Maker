import { BlockType, SiteBlock, SitePage, SiteProject } from '../types/builder';

export const MAX_EXPORT_BYTES = 5 * 1024 * 1024; // 5 MB limit
export const MAX_JSON_IMPORT_BYTES = 2 * 1024 * 1024; // 2 MB JSON limit

const ALLOWED_BLOCK_TYPES = new Set<BlockType>([
  'heading',
  'text',
  'image',
  'video',
  'button',
  'link',
  'navbar',
  'footer',
  'productCard',
  'columns',
  'spacer',
  'divider',
  'backgroundSection',
  'contactForm',
  'hero',
]);

/**
 * Escapes HTML special characters to neutralize XSS payloads in user-supplied text.
 */
export function escapeHtml(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Validates and sanitizes URLs for href and src attributes.
 * Blocks javascript:, vbscript:, data:text/html, and malformed schemes.
 */
export function sanitizeUrl(rawUrl: unknown, fallback = '#'): string {
  if (typeof rawUrl !== 'string') return fallback;
  const trimmed = rawUrl.trim();
  if (!trimmed) return fallback;

  // Strip control characters and whitespace tricks (e.g. "java\tscript:")
  const normalized = trimmed.replace(/[\u0000-\u001F\u007F\s]+/g, '').toLowerCase();

  if (
    normalized.startsWith('javascript:') ||
    normalized.startsWith('vbscript:') ||
    normalized.startsWith('data:text/html') ||
    normalized.startsWith('data:application/')
  ) {
    return fallback;
  }

  // Allow safe relative paths, hash links, mailto, tel, http, https, and safe raster image data URLs
  if (
    trimmed.startsWith('/') ||
    trimmed.startsWith('#') ||
    trimmed.startsWith('./') ||
    /^https?:\/\//i.test(trimmed) ||
    /^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(trimmed) ||
    /^tel:[+\d\s()-]{5,20}$/i.test(trimmed) ||
    /^data:image\/(png|jpeg|jpg|webp|gif);base64,[a-z0-9+/=]+$/i.test(trimmed)
  ) {
    return trimmed;
  }

  // If user typed a bare domain like example.com, do not allow unknown protocol
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+([/?#].*)?$/i.test(trimmed)) {
    return `https://${trimmed}`;
  }

  return fallback;
}

/**
 * Sanitizes a filename or slug to prevent path traversal and invalid OS characters.
 */
export function sanitizeFilename(rawName: unknown, fallback = 'site-maker-project'): string {
  if (typeof rawName !== 'string') return fallback;
  const cleaned = rawName
    .toLowerCase()
    .trim()
    .replace(/\.{2,}/g, '')
    .replace(/[/\\:*?"<>|\u0000-\u001F]/g, '-')
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 64);

  return cleaned || fallback;
}

/**
 * Strips potentially dangerous CSS injections (e.g., expression(), url(javascript:), semicolons).
 */
export function sanitizeCssValue(value: unknown, fallback = ''): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  const lower = trimmed.toLowerCase();
  if (
    lower.includes('expression(') ||
    lower.includes('javascript:') ||
    lower.includes('vbscript:') ||
    lower.includes('@import') ||
    /[{};<>]/.test(trimmed)
  ) {
    return fallback;
  }
  return trimmed;
}

/**
 * Converts a YouTube or Vimeo share URL into a safe embed URL when possible.
 */
export function toSafeVideoEmbed(rawUrl: unknown): { kind: 'iframe' | 'video'; url: string } | null {
  const safe = sanitizeUrl(rawUrl, '');
  if (!safe) return null;

  try {
    if (safe.startsWith('/')) {
      return { kind: 'video', url: safe };
    }
    const parsed = new URL(safe);
    const host = parsed.hostname.toLowerCase();

    if (host === 'www.youtube.com' || host === 'youtube.com' || host === 'youtu.be') {
      let videoId = '';
      if (host === 'youtu.be') {
        videoId = parsed.pathname.slice(1).split('/')[0];
      } else if (parsed.pathname.startsWith('/embed/')) {
        videoId = parsed.pathname.split('/embed/')[1]?.split('/')[0] ?? '';
      } else {
        videoId = parsed.searchParams.get('v') ?? '';
      }
      if (/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
        return { kind: 'iframe', url: `https://www.youtube.com/embed/${videoId}` };
      }
    }

    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const match = parsed.pathname.match(/\/(\d{5,15})/);
      if (match) {
        return { kind: 'iframe', url: `https://player.vimeo.com/video/${match[1]}` };
      }
    }

    if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(parsed.pathname)) {
      return { kind: 'video', url: safe };
    }
  } catch {
    return null;
  }

  return null;
}

/**
 * Scans generated HTML, CSS, and JS bundles for unexpected script injections and size limits.
 */
export function scanExportSecurity(
  pages: Array<{ filename: string; html: string }>,
  css: string,
  js: string
): { safe: boolean; warnings: string[]; totalBytes: number; maxBytes: number } {
  const warnings: string[] = [];
  const encoder = new TextEncoder();

  let totalBytes = encoder.encode(css).length + encoder.encode(js).length;

  for (const page of pages) {
    const safeName = sanitizeFilename(page.filename.replace(/\.html$/i, ''), 'index');
    if (`${safeName}.html` !== page.filename && page.filename !== 'index.html') {
      warnings.push(`Fayl nomi xavfsiz formatga keltirildi: ${page.filename}`);
    }

    totalBytes += encoder.encode(page.html).length;

    // Inspect body contents (excluding our trusted <script src="script.js" defer></script>)
    const bodyMatch = page.html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
    const bodyContent = (bodyMatch ? bodyMatch[1] : page.html).replace(
      /<script\s+src="script\.js"\s+defer><\/script>/gi,
      ''
    );

    if (/<script\b/i.test(bodyContent)) {
      warnings.push(`${page.filename} ichida ruxsat etilmagan <script> tegi aniqlandi.`);
    }
    if (/\son[a-z]+\s*=/i.test(bodyContent)) {
      warnings.push(`${page.filename} ichida inline hodisa atributi (on*) aniqlandi.`);
    }
    if (/javascript\s*:/i.test(bodyContent)) {
      warnings.push(`${page.filename} ichida xavfli javascript: havolasi aniqlandi.`);
    }
  }

  if (/\beval\s*\(|\bnew\s+Function\s*\(/i.test(js)) {
    warnings.push('JavaScript kodida xavfli eval/Function chaqiruvi aniqlandi.');
  }

  if (/expression\s*\(|javascript\s*:/i.test(css)) {
    warnings.push('CSS kodida xavfli expression yoki javascript: qiymati aniqlandi.');
  }

  if (totalBytes > MAX_EXPORT_BYTES) {
    warnings.push(
      `Eksport hajmi (${(totalBytes / (1024 * 1024)).toFixed(2)} MB) maksimal ruxsat etilgan 5 MB chegaradan oshib ketdi.`
    );
  }

  return {
    safe: warnings.length === 0,
    warnings,
    totalBytes,
    maxBytes: MAX_EXPORT_BYTES,
  };
}

function sanitizeBlockRecursive(raw: unknown, depth = 0): SiteBlock | null {
  if (!raw || typeof raw !== 'object' || depth > 4) return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.id !== 'string' || typeof obj.type !== 'string') return null;
  if (!ALLOWED_BLOCK_TYPES.has(obj.type as BlockType)) return null;

  const props = (obj.props && typeof obj.props === 'object' ? { ...obj.props } : {}) as Record<
    string,
    unknown
  >;

  if (typeof props.href === 'string') props.href = sanitizeUrl(props.href, '#');
  if (typeof props.src === 'string') props.src = sanitizeUrl(props.src, '');
  if (typeof props.ctaHref === 'string') props.ctaHref = sanitizeUrl(props.ctaHref, '#');
  if (typeof props.buttonHref === 'string') props.buttonHref = sanitizeUrl(props.buttonHref, '#');
  if (typeof props.secondaryButtonHref === 'string') {
    props.secondaryButtonHref = sanitizeUrl(props.secondaryButtonHref, '#');
  }

  if (Array.isArray(props.links)) {
    props.links = props.links
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
      .map((item) => ({
        label: typeof item.label === 'string' ? item.label.slice(0, 60) : 'Havola',
        href: sanitizeUrl(item.href, '#'),
      }));
  }

  if (Array.isArray(props.footerLinks)) {
    props.footerLinks = props.footerLinks
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
      .map((item) => ({
        label: typeof item.label === 'string' ? item.label.slice(0, 60) : 'Havola',
        href: sanitizeUrl(item.href, '#'),
      }));
  }

  if (Array.isArray(props.columns)) {
    props.columns = props.columns.slice(0, 3).map((col) =>
      Array.isArray(col)
        ? col
            .map((child) => sanitizeBlockRecursive(child, depth + 1))
            .filter((b): b is SiteBlock => b !== null)
        : []
    );
  }

  if (Array.isArray(props.children)) {
    props.children = props.children
      .map((child) => sanitizeBlockRecursive(child, depth + 1))
      .filter((b): b is SiteBlock => b !== null);
  }

  const rawStyle = (obj.style && typeof obj.style === 'object' ? { ...obj.style } : {}) as Record<
    string,
    unknown
  >;
  if (typeof rawStyle.backgroundImage === 'string') {
    rawStyle.backgroundImage = sanitizeUrl(rawStyle.backgroundImage, '');
  }
  if (typeof rawStyle.color === 'string') {
    rawStyle.color = sanitizeCssValue(rawStyle.color, '#f8fafc');
  }
  if (typeof rawStyle.backgroundColor === 'string') {
    rawStyle.backgroundColor = sanitizeCssValue(rawStyle.backgroundColor, 'transparent');
  }

  return {
    id: obj.id.slice(0, 80),
    type: obj.type as BlockType,
    label: typeof obj.label === 'string' ? obj.label.slice(0, 80) : obj.type,
    props: props as SiteBlock['props'],
    style: rawStyle as SiteBlock['style'],
  };
}

/**
 * Validates and sanitizes an imported JSON project object before loading it into the editor.
 */
export function validateProjectJson(raw: unknown): {
  valid: boolean;
  project?: SiteProject;
  error?: string;
} {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: 'JSON tuzilmasi noto‘g‘ri.' };
  }

  const candidate = raw as Record<string, unknown>;
  if (typeof candidate.name !== 'string' || !Array.isArray(candidate.pages) || candidate.pages.length === 0) {
    return { valid: false, error: 'Loyiha nomi yoki sahifalar ro‘yxati topilmadi.' };
  }

  const cleanPages: SitePage[] = [];
  for (const rawPage of candidate.pages.slice(0, 20)) {
    if (!rawPage || typeof rawPage !== 'object') continue;
    const pageObj = rawPage as Record<string, unknown>;
    if (typeof pageObj.id !== 'string' || !Array.isArray(pageObj.blocks)) continue;

    const cleanBlocks = pageObj.blocks
      .map((block) => sanitizeBlockRecursive(block, 0))
      .filter((b): b is SiteBlock => b !== null);

    cleanPages.push({
      id: pageObj.id.slice(0, 64),
      name: typeof pageObj.name === 'string' ? pageObj.name.slice(0, 50) : 'Sahifa',
      slug: sanitizeFilename(pageObj.slug, 'page'),
      title: typeof pageObj.title === 'string' ? pageObj.title.slice(0, 100) : 'Sayt sahifasi',
      blocks: cleanBlocks,
    });
  }

  if (cleanPages.length === 0) {
    return { valid: false, error: 'Loyiha ichida yaroqli sahifa topilmadi.' };
  }

  const activePageId =
    typeof candidate.activePageId === 'string' &&
    cleanPages.some((p) => p.id === candidate.activePageId)
      ? candidate.activePageId
      : cleanPages[0].id;

  const globalSettings =
    candidate.globalSettings && typeof candidate.globalSettings === 'object'
      ? (candidate.globalSettings as Record<string, unknown>)
      : {};

  return {
    valid: true,
    project: {
      id: typeof candidate.id === 'string' ? candidate.id.slice(0, 64) : `proj-${Date.now()}`,
      name: candidate.name.trim().slice(0, 80) || 'Yangi Loyiha',
      updatedAt:
        typeof candidate.updatedAt === 'string' ? candidate.updatedAt : new Date().toISOString(),
      activePageId,
      pages: cleanPages,
      globalSettings: {
        backgroundColor: sanitizeCssValue(globalSettings.backgroundColor, '#060916'),
        fontFamily: sanitizeCssValue(globalSettings.fontFamily, "'Plus Jakarta Sans', sans-serif"),
      },
    },
  };
}
