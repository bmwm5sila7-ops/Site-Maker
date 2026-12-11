import JSZip from 'jszip';
import { BlockStyle, SecurityReport, SiteBlock, SitePage, SiteProject } from '../types/builder';
import {
  escapeHtml,
  sanitizeCssValue,
  sanitizeFilename,
  sanitizeUrl,
  scanExportSecurity,
  toSafeVideoEmbed,
} from './security';

export interface ExportedPageFile {
  id: string;
  name: string;
  filename: string;
  html: string;
}

export interface ProjectExportResult {
  projectName: string;
  safeProjectSlug: string;
  pages: ExportedPageFile[];
  css: string;
  js: string;
  security: SecurityReport;
}

function getShadowCss(preset?: BlockStyle['boxShadow']): string {
  switch (preset) {
    case 'sm':
      return '0 4px 12px rgba(2, 6, 23, 0.35)';
    case 'md':
      return '0 10px 25px rgba(2, 6, 23, 0.45)';
    case 'lg':
      return '0 20px 45px rgba(2, 6, 23, 0.55)';
    case 'neon':
      return '0 0 32px rgba(139, 92, 246, 0.25), 0 12px 30px rgba(2, 6, 23, 0.5)';
    default:
      return 'none';
  }
}

function buildBlockCssRules(block: SiteBlock, rules: string[]): void {
  const s = block.style || {};
  const cls = `.sm-block-${sanitizeFilename(block.id, 'blk')}`;
  const props: string[] = [];

  if (s.color) props.push(`color: ${sanitizeCssValue(s.color, '#f8fafc')};`);
  if (s.backgroundGradient) {
    props.push(`background: ${sanitizeCssValue(s.backgroundGradient, 'transparent')};`);
  } else if (s.backgroundColor && s.backgroundColor !== 'transparent') {
    props.push(`background-color: ${sanitizeCssValue(s.backgroundColor, 'transparent')};`);
  }

  if (s.fontFamily) props.push(`font-family: ${sanitizeCssValue(s.fontFamily)};`);
  if (typeof s.fontSize === 'number') props.push(`font-size: ${Math.max(10, Math.min(96, s.fontSize))}px;`);
  if (s.fontWeight) props.push(`font-weight: ${sanitizeCssValue(s.fontWeight, '400')};`);
  if (s.textAlign) props.push(`text-align: ${sanitizeCssValue(s.textAlign, 'left')};`);

  const pt = typeof s.paddingTop === 'number' ? s.paddingTop : 0;
  const pb = typeof s.paddingBottom === 'number' ? s.paddingBottom : 0;
  const px = typeof s.paddingX === 'number' ? s.paddingX : 0;
  if (pt || pb || px) {
    props.push(`padding: ${pt}px ${px}px ${pb}px ${px}px;`);
  }

  const mt = typeof s.marginTop === 'number' ? s.marginTop : 0;
  const mb = typeof s.marginBottom === 'number' ? s.marginBottom : 0;
  if (mt || mb) {
    props.push(`margin-top: ${mt}px; margin-bottom: ${mb}px;`);
  }

  if (s.borderStyle && s.borderStyle !== 'none' && (s.borderWidth ?? 0) > 0) {
    const bw = Math.min(12, Math.max(1, s.borderWidth ?? 1));
    const bc = sanitizeCssValue(s.borderColor, 'rgba(148,163,184,0.2)');
    props.push(`border: ${bw}px ${sanitizeCssValue(s.borderStyle, 'solid')} ${bc};`);
  }

  if (typeof s.borderRadius === 'number' && s.borderRadius > 0) {
    props.push(`border-radius: ${Math.min(64, s.borderRadius)}px;`);
  }

  const shadow = getShadowCss(s.boxShadow);
  if (shadow !== 'none') {
    props.push(`box-shadow: ${shadow};`);
  }

  if (block.type === 'spacer') {
    props.push(`height: ${Math.max(8, Math.min(240, s.height ?? 48))}px;`);
  }

  if (props.length > 0) {
    rules.push(`${cls} {\n  ${props.join('\n  ')}\n}`);
  }

  if (block.props.columns) {
    block.props.columns.forEach((col) => col.forEach((child) => buildBlockCssRules(child, rules)));
  }
  if (block.props.children) {
    block.props.children.forEach((child) => buildBlockCssRules(child, rules));
  }
}

function renderBlockHtml(block: SiteBlock, indent = '      ', assetOrigin = ''): string {
  const safeClass = `sm-block-${sanitizeFilename(block.id, 'blk')}`;
  const animClass =
    block.style.animation && block.style.animation !== 'none'
      ? ` sm-anim-${sanitizeFilename(block.style.animation)}`
      : '';
  const resolveAsset = (url: string) => {
    const clean = sanitizeUrl(url, '');
    if (assetOrigin && clean.startsWith('/')) {
      return `${assetOrigin}${clean}`;
    }
    return clean;
  };

  switch (block.type) {
    case 'heading': {
      const tag =
        block.props.headingLevel === 'h1' || block.props.headingLevel === 'h3'
          ? block.props.headingLevel
          : 'h2';
      return `${indent}<${tag} class="sm-heading ${safeClass}${animClass}">${escapeHtml(block.props.text || '')}</${tag}>`;
    }

    case 'text':
      return `${indent}<p class="sm-text ${safeClass}${animClass}">${escapeHtml(block.props.text || '')}</p>`;

    case 'button': {
      const href = escapeHtml(sanitizeUrl(block.props.href, '#'));
      const target = block.props.openInNewTab ? ' target="_blank" rel="noopener noreferrer"' : '';
      const align = block.style.textAlign || 'left';
      return `${indent}<div class="sm-btn-wrap sm-align-${align}${animClass}">\n${indent}  <a href="${href}"${target} class="sm-btn ${safeClass}">${escapeHtml(block.props.text || 'Tugma')}</a>\n${indent}</div>`;
    }

    case 'link': {
      const href = escapeHtml(sanitizeUrl(block.props.href, '#'));
      const target = block.props.openInNewTab ? ' target="_blank" rel="noopener noreferrer"' : '';
      return `${indent}<div class="${safeClass}${animClass}">\n${indent}  <a href="${href}"${target} class="sm-link">${escapeHtml(block.props.text || 'Havola')}</a>\n${indent}</div>`;
    }

    case 'image': {
      const src = escapeHtml(resolveAsset(block.props.src || ''));
      const alt = escapeHtml(block.props.alt || 'Rasm');
      const caption = block.props.caption
        ? `\n${indent}  <figcaption class="sm-caption">${escapeHtml(block.props.caption)}</figcaption>`
        : '';
      return `${indent}<figure class="sm-media ${safeClass}${animClass}">\n${indent}  <img src="${src}" alt="${alt}" loading="lazy" />${caption}\n${indent}</figure>`;
    }

    case 'video': {
      const embed = toSafeVideoEmbed(block.props.src);
      const caption = block.props.caption
        ? `\n${indent}  <p class="sm-caption">${escapeHtml(block.props.caption)}</p>`
        : '';
      if (!embed) {
        return `${indent}<div class="sm-video-empty ${safeClass}${animClass}">Video manzili ko‘rsatilmagan</div>`;
      }
      if (embed.kind === 'iframe') {
        return `${indent}<div class="sm-media ${safeClass}${animClass}">\n${indent}  <div class="sm-video-frame"><iframe src="${escapeHtml(embed.url)}" title="Video" allowfullscreen loading="lazy"></iframe></div>${caption}\n${indent}</div>`;
      }
      return `${indent}<div class="sm-media ${safeClass}${animClass}">\n${indent}  <video controls src="${escapeHtml(resolveAsset(embed.url))}" class="sm-video-el"></video>${caption}\n${indent}</div>`;
    }

    case 'navbar': {
      const linksHtml = (block.props.links || [])
        .map(
          (l) =>
            `<a href="${escapeHtml(sanitizeUrl(l.href, '#'))}" class="sm-nav-link">${escapeHtml(l.label)}</a>`
        )
        .join('');
      const ctaHtml = block.props.ctaText
        ? `<a href="${escapeHtml(sanitizeUrl(block.props.ctaHref, '#'))}" class="sm-nav-cta">${escapeHtml(block.props.ctaText)}</a>`
        : '';
      return `${indent}<header class="sm-navbar ${safeClass}${animClass}">\n${indent}  <div class="sm-navbar-inner">\n${indent}    <a href="index.html" class="sm-brand">${escapeHtml(block.props.brandName || 'Site Maker')}</a>\n${indent}    <button type="button" class="sm-nav-toggle" aria-label="Menyu">☰</button>\n${indent}    <nav class="sm-nav-links">${linksHtml}${ctaHtml}</nav>\n${indent}  </div>\n${indent}</header>`;
    }

    case 'footer': {
      const linksHtml = (block.props.footerLinks || [])
        .map(
          (l) =>
            `<a href="${escapeHtml(sanitizeUrl(l.href, '#'))}" class="sm-footer-link">${escapeHtml(l.label)}</a>`
        )
        .join('');
      return `${indent}<footer class="sm-footer ${safeClass}${animClass}">\n${indent}  <div class="sm-footer-inner">\n${indent}    <div>\n${indent}      <strong class="sm-footer-brand">${escapeHtml(block.props.brandName || 'Brand')}</strong>\n${indent}      <p class="sm-footer-copy">${escapeHtml(block.props.copyright || '')}</p>\n${indent}    </div>\n${indent}    <nav class="sm-footer-links">${linksHtml}</nav>\n${indent}  </div>\n${indent}</footer>`;
    }

    case 'productCard': {
      const src = escapeHtml(resolveAsset(block.props.src || ''));
      const badge = block.props.badgeText
        ? `<span class="sm-product-tag">${escapeHtml(block.props.badgeText)}</span>`
        : '';
      return `${indent}<article class="sm-product-card ${safeClass}${animClass}">\n${indent}  ${src ? `<img src="${src}" alt="${escapeHtml(block.props.title || 'Mahsulot')}" class="sm-product-img" />` : ''}\n${indent}  <div class="sm-product-body">\n${indent}    ${badge}\n${indent}    <h3 class="sm-product-title">${escapeHtml(block.props.title || 'Mahsulot')}</h3>\n${indent}    <p class="sm-product-desc">${escapeHtml(block.props.description || '')}</p>\n${indent}    <div class="sm-product-foot">\n${indent}      <span class="sm-product-price">${escapeHtml(block.props.price || '')}</span>\n${indent}      <a href="${escapeHtml(sanitizeUrl(block.props.buttonHref, '#'))}" class="sm-btn sm-btn-sm">${escapeHtml(block.props.buttonText || 'Buyurtma')}</a>\n${indent}    </div>\n${indent}  </div>\n${indent}</article>`;
    }

    case 'hero': {
      const src = escapeHtml(resolveAsset(block.props.src || ''));
      const kicker = block.props.kicker
        ? `<p class="sm-hero-kicker">${escapeHtml(block.props.kicker)}</p>`
        : '';
      const secondaryBtn = block.props.secondaryButtonText
        ? `<a href="${escapeHtml(sanitizeUrl(block.props.secondaryButtonHref, '#'))}" class="sm-btn sm-btn-outline">${escapeHtml(block.props.secondaryButtonText)}</a>`
        : '';
      return `${indent}<section class="sm-hero ${safeClass}${animClass}">\n${indent}  <div class="sm-hero-grid">\n${indent}    <div class="sm-hero-content">\n${indent}      ${kicker}\n${indent}      <h1 class="sm-hero-title">${escapeHtml(block.props.text || '')}</h1>\n${indent}      <p class="sm-hero-sub">${escapeHtml(block.props.subtitle || '')}</p>\n${indent}      <div class="sm-hero-actions">\n${indent}        <a href="${escapeHtml(sanitizeUrl(block.props.buttonHref, '#'))}" class="sm-btn">${escapeHtml(block.props.buttonText || 'Boshlash')}</a>\n${indent}        ${secondaryBtn}\n${indent}      </div>\n${indent}    </div>\n${indent}    ${src ? `<div class="sm-hero-media"><img src="${src}" alt="${escapeHtml(block.props.text || 'Hero')}" /></div>` : ''}\n${indent}  </div>\n${indent}</section>`;
    }

    case 'contactForm': {
      const successMsg = escapeHtml(
        block.props.successMessage || 'Xabaringiz muvaffaqiyatli yuborildi!'
      );
      return `${indent}<section id="aloqa" class="sm-form-wrap ${safeClass}${animClass}">\n${indent}  <h2 class="sm-form-title">${escapeHtml(block.props.formTitle || 'Biz bilan bog‘laning')}</h2>\n${indent}  <form class="sm-contact-form" data-success="${successMsg}">\n${indent}    <label class="sm-field"><span>${escapeHtml(block.props.nameLabel || 'Ismingiz')}</span><input type="text" name="name" required placeholder="Ismingizni kiriting" /></label>\n${indent}    <label class="sm-field"><span>${escapeHtml(block.props.emailLabel || 'Elektron pochta')}</span><input type="email" name="email" required placeholder="name@example.com" /></label>\n${indent}    <label class="sm-field"><span>${escapeHtml(block.props.messageLabel || 'Xabaringiz')}</span><textarea name="message" rows="4" required placeholder="Loyihangiz haqida yozing..."></textarea></label>\n${indent}    <button type="submit" class="sm-btn">${escapeHtml(block.props.submitText || 'Yuborish')}</button>\n${indent}    <p class="sm-form-status" aria-live="polite"></p>\n${indent}  </form>\n${indent}</section>`;
    }

    case 'columns': {
      const count = block.props.columnCount === 3 ? 3 : 2;
      const cols = (block.props.columns || [[], []]).slice(0, count);
      const colsHtml = cols
        .map(
          (colBlocks) =>
            `${indent}  <div class="sm-col">\n${colBlocks
              .map((child) => renderBlockHtml(child, `${indent}    `, assetOrigin))
              .join('\n')}\n${indent}  </div>`
        )
        .join('\n');
      return `${indent}<div class="sm-columns sm-cols-${count} ${safeClass}${animClass}">\n${colsHtml}\n${indent}</div>`;
    }

    case 'backgroundSection': {
      const inner = (block.props.children || [])
        .map((child) => renderBlockHtml(child, `${indent}  `, assetOrigin))
        .join('\n');
      return `${indent}<section class="sm-bg-section ${safeClass}${animClass}">\n${inner}\n${indent}</section>`;
    }

    case 'divider':
      return `${indent}<div class="${safeClass}"><hr class="sm-divider" /></div>`;

    case 'spacer':
      return `${indent}<div class="sm-spacer ${safeClass}" aria-hidden="true"></div>`;
  }
}

export function generateProjectExport(project: SiteProject): ProjectExportResult {
  const safeProjectSlug = sanitizeFilename(project.name, 'site-maker-loyiha');
  const cssBlockRules: string[] = [];

  for (const page of project.pages) {
    for (const block of page.blocks) {
      buildBlockCssRules(block, cssBlockRules);
    }
  }

  const globalBg = sanitizeCssValue(project.globalSettings.backgroundColor, '#060916');
  const globalFont = sanitizeCssValue(
    project.globalSettings.fontFamily,
    "'Plus Jakarta Sans', sans-serif"
  );

  const css = `/* Site Maker tomonidan yaratilgan toza CSS uslublar */
*, *::before, *::after {
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
}

body {
  margin: 0;
  background-color: ${globalBg};
  color: #f8fafc;
  font-family: ${globalFont};
  line-height: 1.6;
}

img {
  max-width: 100%;
  display: block;
}

a {
  color: inherit;
}

.sm-container {
  max-width: 1180px;
  margin: 0 auto;
  padding: 24px 20px;
}

.sm-heading {
  margin: 0;
  line-height: 1.2;
}

.sm-text {
  margin: 0;
  line-height: 1.65;
}

.sm-btn-wrap {
  display: flex;
}
.sm-align-center { justify-content: center; }
.sm-align-right { justify-content: flex-end; }
.sm-align-left { justify-content: flex-start; }

.sm-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 24px;
  border-radius: 10px;
  background: linear-gradient(135deg, #7c3aed, #06b6d4);
  color: #ffffff;
  font-weight: 600;
  text-decoration: none;
  border: none;
  cursor: pointer;
  transition: transform 0.18s ease, opacity 0.18s ease;
}
.sm-btn:hover {
  transform: translateY(-1px);
  opacity: 0.94;
}
.sm-btn-sm {
  padding: 8px 16px;
  font-size: 14px;
}
.sm-btn-outline {
  background: transparent;
  border: 1px solid rgba(148, 163, 184, 0.35);
}

.sm-link {
  color: #22d3ee;
  text-decoration: underline;
  text-underline-offset: 4px;
}

.sm-media {
  margin: 0;
  overflow: hidden;
}
.sm-media img {
  width: 100%;
  border-radius: 12px;
  object-fit: cover;
}
.sm-caption {
  margin-top: 8px;
  font-size: 13px;
  color: #94a3b8;
}

.sm-video-frame {
  position: relative;
  padding-bottom: 56.25%;
  height: 0;
  overflow: hidden;
  border-radius: 12px;
}
.sm-video-frame iframe, .sm-video-el {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border: 0;
  border-radius: 12px;
}

.sm-navbar {
  backdrop-filter: blur(14px);
}
.sm-navbar-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
}
.sm-brand {
  font-weight: 700;
  font-size: 20px;
  text-decoration: none;
}
.sm-nav-toggle {
  display: none;
  background: rgba(255, 255, 255, 0.08);
  color: #f8fafc;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 8px;
  padding: 6px 12px;
  cursor: pointer;
}
.sm-nav-links {
  display: flex;
  align-items: center;
  gap: 20px;
}
.sm-nav-link {
  text-decoration: none;
  color: #cbd5e1;
  font-size: 15px;
}
.sm-nav-link:hover {
  color: #ffffff;
}
.sm-nav-cta {
  padding: 8px 16px;
  border-radius: 8px;
  background: #7c3aed;
  color: #ffffff;
  text-decoration: none;
  font-size: 14px;
  font-weight: 600;
}

.sm-hero-grid {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 32px;
  align-items: center;
}
.sm-hero-kicker {
  margin: 0 0 10px 0;
  color: #22d3ee;
  font-size: 14px;
  font-weight: 600;
}
.sm-hero-title {
  margin: 0 0 16px 0;
  font-size: clamp(28px, 4vw, 44px);
  line-height: 1.15;
}
.sm-hero-sub {
  margin: 0 0 24px 0;
  color: #cbd5e1;
  font-size: 17px;
}
.sm-hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
.sm-hero-media img {
  width: 100%;
  border-radius: 14px;
  object-fit: cover;
}

.sm-columns {
  display: grid;
  gap: 20px;
}
.sm-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.sm-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.sm-col {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.sm-product-card {
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.sm-product-img {
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  border-radius: 12px;
}
.sm-product-tag {
  display: inline-block;
  font-size: 12px;
  color: #22d3ee;
  margin-bottom: 6px;
}
.sm-product-title {
  margin: 0 0 8px 0;
  font-size: 20px;
}
.sm-product-desc {
  margin: 0 0 16px 0;
  color: #94a3b8;
  font-size: 14px;
}
.sm-product-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.sm-product-price {
  font-weight: 700;
  font-size: 18px;
}

.sm-form-title {
  margin: 0 0 20px 0;
  font-size: 24px;
}
.sm-contact-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 560px;
}
.sm-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 14px;
  color: #cbd5e1;
}
.sm-field input, .sm-field textarea {
  padding: 10px 14px;
  border-radius: 10px;
  border: 1px solid rgba(148, 163, 184, 0.25);
  background: rgba(2, 6, 23, 0.7);
  color: #f8fafc;
  font: inherit;
}
.sm-form-status {
  margin: 0;
  font-size: 14px;
  color: #22d3ee;
}

.sm-footer-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
}
.sm-footer-copy {
  margin: 6px 0 0 0;
  font-size: 13px;
  color: #64748b;
}
.sm-footer-links {
  display: flex;
  gap: 18px;
  flex-wrap: wrap;
}
.sm-footer-link {
  text-decoration: none;
  font-size: 14px;
  color: #94a3b8;
}
.sm-footer-link:hover {
  color: #f8fafc;
}

.sm-divider {
  border: 0;
  border-top: 1px solid rgba(148, 163, 184, 0.22);
  margin: 0;
}

@keyframes smFadeIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes smSlideUp { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: translateY(0); } }
@keyframes smZoomIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
@keyframes smGlowPulse {
  0%, 100% { box-shadow: 0 0 0 rgba(139, 92, 246, 0); }
  50% { box-shadow: 0 0 28px rgba(34, 211, 238, 0.25); }
}

.sm-anim-fadeIn { animation: smFadeIn 0.55s ease both; }
.sm-anim-slideUp { animation: smSlideUp 0.6s ease both; }
.sm-anim-zoomIn { animation: smZoomIn 0.5s ease both; }
.sm-anim-glowPulse { animation: smGlowPulse 3s ease-in-out infinite; }

@media (max-width: 768px) {
  .sm-hero-grid, .sm-cols-2, .sm-cols-3 {
    grid-template-columns: 1fr;
  }
  .sm-nav-toggle {
    display: inline-block;
  }
  .sm-nav-links {
    display: none;
    width: 100%;
    flex-direction: column;
    align-items: flex-start;
    padding-top: 12px;
  }
  .sm-nav-links.is-open {
    display: flex;
  }
}

/* Tanlangan elementlar uchun individual uslublar */
${cssBlockRules.join('\n\n')}
`;

  const js = `// Site Maker tomonidan yaratilgan interaktiv skript
document.addEventListener('DOMContentLoaded', function () {
  // Mobil menyu boshqaruvi
  var toggles = document.querySelectorAll('.sm-nav-toggle');
  toggles.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var nav = btn.parentElement ? btn.parentElement.querySelector('.sm-nav-links') : null;
      if (nav) {
        nav.classList.toggle('is-open');
      }
    });
  });

  // Kontakt formasi yuborilishi
  var forms = document.querySelectorAll('.sm-contact-form');
  forms.forEach(function (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var status = form.querySelector('.sm-form-status');
      var successText = form.getAttribute('data-success') || 'Xabaringiz yuborildi!';
      if (status) {
        status.textContent = successText;
      }
      form.reset();
    });
  });
});
`;

  const pages: ExportedPageFile[] = project.pages.map((page, index) => {
    const filename =
      index === 0 || page.slug === 'index'
        ? 'index.html'
        : `${sanitizeFilename(page.slug, `page-${index + 1}`)}.html`;

    const bodyBlocks = page.blocks.map((b) => renderBlockHtml(b, '      ')).join('\n');

    const html = `<!doctype html>
<html lang="uz">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(page.title || project.name)}</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&family=Lora:wght@400;600&family=Outfit:wght@500;700&family=Playfair+Display:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <main class="sm-container">
${bodyBlocks || '      <p class="sm-text">Bu sahifada hali bloklar mavjud emas.</p>'}
    </main>
    <script src="script.js" defer></script>
  </body>
</html>`;

    return {
      id: page.id,
      name: page.name,
      filename,
      html,
    };
  });

  const security = scanExportSecurity(
    pages.map((p) => ({ filename: p.filename, html: p.html })),
    css,
    js
  );

  return {
    projectName: project.name,
    safeProjectSlug,
    pages,
    css,
    js,
    security,
  };
}

/**
 * Builds a single-file standalone HTML document suitable for opening in a new browser tab via Blob URL.
 */
export function generateInlinePreviewHtml(
  project: SiteProject,
  page: SitePage,
  origin = ''
): string {
  const exported = generateProjectExport(project);
  const bodyBlocks = page.blocks.map((b) => renderBlockHtml(b, '      ', origin)).join('\n');

  return `<!doctype html>
<html lang="uz">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(page.title || project.name)} — Oldindan ko‘rish</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&family=Lora:wght@400;600&family=Outfit:wght@500;700&family=Playfair+Display:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
    <style>${exported.css}</style>
  </head>
  <body>
    <main class="sm-container">
${bodyBlocks || '      <p class="sm-text">Bu sahifada hali bloklar mavjud emas.</p>'}
    </main>
    <script>${exported.js}</script>
  </body>
</html>`;
}

export async function downloadProjectZip(result: ProjectExportResult): Promise<Blob> {
  const zip = new JSZip();
  for (const page of result.pages) {
    zip.file(page.filename, page.html);
  }
  zip.file('styles.css', result.css);
  zip.file('script.js', result.js);
  zip.file(
    'README.txt',
    `${result.projectName}\n====================\nSite Maker orqali eksport qilindi.\nIshga tushirish: index.html faylini brauzerda oching yoki istalgan statik hostingga (Vercel, Netlify, GitHub Pages) yuklang.\n`
  );
  return zip.generateAsync({ type: 'blob' });
}

export function triggerFileDownload(blobOrText: Blob | string, filename: string, mime = 'text/plain'): void {
  const blob =
    blobOrText instanceof Blob ? blobOrText : new Blob([blobOrText], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
