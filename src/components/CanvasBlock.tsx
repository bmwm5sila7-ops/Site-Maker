import React, { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  GripVertical,
  ImageOff,
  Menu,
  Plus,
  Trash2,
  Video as VideoIcon,
} from 'lucide-react';
import { BlockStyle, BlockType, SiteBlock } from '../types/builder';
import { sanitizeUrl, toSafeVideoEmbed } from '../utils/security';

interface CanvasBlockProps {
  block: SiteBlock;
  selectedId: string | null;
  isPreviewMode: boolean;
  isNested?: boolean;
  onSelect: (id: string) => void;
  onMove: (id: string, dir: 'up' | 'down') => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onAddNested?: (containerId: string, type: BlockType, columnIndex?: number) => void;
}

function getShadowStyle(preset?: BlockStyle['boxShadow']): string | undefined {
  switch (preset) {
    case 'sm':
      return '0 4px 12px rgba(2, 6, 23, 0.35)';
    case 'md':
      return '0 10px 25px rgba(2, 6, 23, 0.45)';
    case 'lg':
      return '0 20px 45px rgba(2, 6, 23, 0.55)';
    case 'neon':
      return '0 0 32px rgba(139, 92, 246, 0.28), 0 12px 30px rgba(2, 6, 23, 0.5)';
    default:
      return undefined;
  }
}

const ResilientImage: React.FC<{
  src?: string;
  alt?: string;
  className?: string;
  aspectRatio?: string;
}> = ({ src, alt, className = '', aspectRatio }) => {
  const [failed, setFailed] = useState(false);
  const safeSrc = sanitizeUrl(src, '');

  if (!safeSrc || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 rounded-xl border border-white/10 bg-gradient-to-br from-slate-900 via-slate-900 to-violet-950/50 p-6 text-center text-slate-400 ${className}`}
        style={aspectRatio && aspectRatio !== 'auto' ? { aspectRatio } : { minHeight: 160 }}
      >
        <ImageOff className="h-6 w-6 text-slate-500" />
        <span className="text-xs">{alt || 'Rasm manzili kiritilmagan'}</span>
      </div>
    );
  }

  return (
    <img
      src={safeSrc}
      alt={alt || 'Rasm'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      style={aspectRatio && aspectRatio !== 'auto' ? { aspectRatio } : undefined}
    />
  );
};

export const CanvasBlock: React.FC<CanvasBlockProps> = ({
  block,
  selectedId,
  isPreviewMode,
  isNested = false,
  onSelect,
  onMove,
  onDuplicate,
  onDelete,
  onAddNested,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState<string | null>(null);

  const sortable = useSortable({
    id: block.id,
    disabled: isPreviewMode || isNested,
    data: { source: 'canvas', blockId: block.id },
  });

  const isSelected = !isPreviewMode && selectedId === block.id;
  const s = block.style || {};

  const animClass =
    s.animation && s.animation !== 'none' ? `sm-anim-${s.animation}` : '';

  const containerStyle: React.CSSProperties = {
    color: s.color,
    background: s.backgroundGradient || s.backgroundColor || undefined,
    fontFamily: s.fontFamily,
    fontSize: s.fontSize ? `${s.fontSize}px` : undefined,
    fontWeight: s.fontWeight,
    textAlign: s.textAlign,
    paddingTop: s.paddingTop !== undefined ? `${s.paddingTop}px` : undefined,
    paddingBottom: s.paddingBottom !== undefined ? `${s.paddingBottom}px` : undefined,
    paddingLeft: s.paddingX !== undefined ? `${s.paddingX}px` : undefined,
    paddingRight: s.paddingX !== undefined ? `${s.paddingX}px` : undefined,
    marginTop: s.marginTop !== undefined ? `${s.marginTop}px` : undefined,
    marginBottom: s.marginBottom !== undefined ? `${s.marginBottom}px` : undefined,
    borderWidth:
      s.borderStyle && s.borderStyle !== 'none' && s.borderWidth ? `${s.borderWidth}px` : undefined,
    borderStyle: s.borderStyle && s.borderStyle !== 'none' ? s.borderStyle : undefined,
    borderColor: s.borderColor,
    borderRadius: s.borderRadius !== undefined ? `${s.borderRadius}px` : undefined,
    boxShadow: getShadowStyle(s.boxShadow),
    transform: CSS.Transform.toString(sortable.transform),
    transition: sortable.transition,
  };

  const handleLinkClick = (e: React.MouseEvent, href?: string) => {
    if (!isPreviewMode) {
      e.preventDefault();
      return;
    }
    const clean = sanitizeUrl(href, '#');
    if (clean === '#') {
      e.preventDefault();
    }
  };

  const renderContent = () => {
    switch (block.type) {
      case 'heading': {
        const Tag = block.props.headingLevel || 'h2';
        return (
          <Tag className="leading-tight break-words" style={{ textWrap: 'balance' } as React.CSSProperties}>
            {block.props.text || 'Sarlavha'}
          </Tag>
        );
      }

      case 'text':
        return <p className="leading-relaxed whitespace-pre-wrap break-words">{block.props.text}</p>;

      case 'button': {
        const alignClass =
          s.textAlign === 'center'
            ? 'justify-center'
            : s.textAlign === 'right'
              ? 'justify-end'
              : 'justify-start';
        const isOutline = block.props.variant === 'outline';
        const btnBg = isOutline
          ? 'transparent'
          : s.backgroundColor || 'linear-gradient(135deg, #7c3aed, #06b6d4)';
        return (
          <div className={`flex ${alignClass}`}>
            <a
              href={sanitizeUrl(block.props.href, '#')}
              target={block.props.openInNewTab && isPreviewMode ? '_blank' : undefined}
              rel={block.props.openInNewTab ? 'noopener noreferrer' : undefined}
              onClick={(e) => handleLinkClick(e, block.props.href)}
              className="inline-flex items-center justify-center font-semibold transition-transform hover:scale-[1.02]"
              style={{
                background: btnBg,
                color: s.color || '#ffffff',
                borderRadius: `${s.borderRadius ?? 10}px`,
                padding: `${s.paddingTop ?? 12}px ${s.paddingX ?? 24}px ${s.paddingBottom ?? 12}px`,
                border: isOutline ? `1px solid ${s.borderColor || '#22d3ee'}` : undefined,
                fontSize: s.fontSize ? `${s.fontSize}px` : '15px',
                boxShadow: getShadowStyle(s.boxShadow),
              }}
            >
              {block.props.text || 'Tugma'}
            </a>
          </div>
        );
      }

      case 'link':
        return (
          <div>
            <a
              href={sanitizeUrl(block.props.href, '#')}
              target={block.props.openInNewTab && isPreviewMode ? '_blank' : undefined}
              rel={block.props.openInNewTab ? 'noopener noreferrer' : undefined}
              onClick={(e) => handleLinkClick(e, block.props.href)}
              className="underline underline-offset-4 hover:opacity-80"
            >
              {block.props.text || 'Havola'}
            </a>
          </div>
        );

      case 'image':
        return (
          <figure>
            <ResilientImage
              src={block.props.src}
              alt={block.props.alt}
              aspectRatio={block.props.aspectRatio}
              className="w-full rounded-xl object-cover"
            />
            {block.props.caption && (
              <figcaption className="mt-2 text-xs text-slate-400">{block.props.caption}</figcaption>
            )}
          </figure>
        );

      case 'video': {
        const embed = toSafeVideoEmbed(block.props.src);
        return (
          <div>
            {!embed ? (
              <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-white/10 bg-slate-900/70 p-8 text-slate-400">
                <VideoIcon className="h-7 w-7 text-cyan-400" />
                <span className="text-xs">To‘g‘ri YouTube, Vimeo yoki MP4 manzilini kiriting</span>
              </div>
            ) : embed.kind === 'iframe' ? (
              <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black">
                <iframe
                  src={embed.url}
                  title={block.props.caption || 'Video'}
                  allowFullScreen
                  className="absolute inset-0 h-full w-full border-0"
                />
              </div>
            ) : (
              <video
                src={embed.url}
                controls
                className="w-full rounded-xl bg-black"
              />
            )}
            {block.props.caption && (
              <p className="mt-2 text-xs text-slate-400">{block.props.caption}</p>
            )}
          </div>
        );
      }

      case 'navbar':
        return (
          <header className="w-full backdrop-blur-md">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <span className="font-display text-lg font-bold tracking-tight whitespace-nowrap">
                {block.props.brandName || 'Site Maker'}
              </span>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setMobileMenuOpen((v) => !v);
                }}
                aria-label="Menyu"
                className="md:hidden rounded-lg border border-white/15 bg-white/5 p-2 text-slate-200"
              >
                <Menu className="h-4 w-4" />
              </button>

              <nav
                className={`${
                  mobileMenuOpen ? 'flex w-full flex-col items-start pt-3' : 'hidden'
                } md:flex md:w-auto md:flex-row md:items-center gap-5`}
              >
                {(block.props.links || []).map((link, idx) => (
                  <a
                    key={idx}
                    href={sanitizeUrl(link.href, '#')}
                    onClick={(e) => handleLinkClick(e, link.href)}
                    className="text-sm text-slate-300 hover:text-white transition-colors whitespace-nowrap"
                  >
                    {link.label}
                  </a>
                ))}
                {block.props.ctaText && (
                  <a
                    href={sanitizeUrl(block.props.ctaHref, '#')}
                    onClick={(e) => handleLinkClick(e, block.props.ctaHref)}
                    className="rounded-lg bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-1.5 text-xs font-semibold text-white whitespace-nowrap"
                  >
                    {block.props.ctaText}
                  </a>
                )}
              </nav>
            </div>
          </header>
        );

      case 'footer':
        return (
          <footer className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="font-display font-semibold text-white">
                {block.props.brandName || 'Site Maker'}
              </div>
              <p className="mt-1 text-xs text-slate-400">{block.props.copyright}</p>
            </div>
            <nav className="flex flex-wrap items-center gap-5">
              {(block.props.footerLinks || []).map((link, idx) => (
                <a
                  key={idx}
                  href={sanitizeUrl(link.href, '#')}
                  onClick={(e) => handleLinkClick(e, link.href)}
                  className="text-xs text-slate-400 hover:text-white transition-colors whitespace-nowrap"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </footer>
        );

      case 'productCard':
        return (
          <article className="flex flex-col gap-3.5">
            <ResilientImage
              src={block.props.src}
              alt={block.props.title}
              aspectRatio="4/3"
              className="w-full rounded-xl object-cover"
            />
            <div className="flex flex-col gap-2">
              {block.props.badgeText && (
                <span className="text-xs font-medium text-cyan-300">{block.props.badgeText}</span>
              )}
              <h3 className="font-display text-lg font-semibold text-white">
                {block.props.title}
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">{block.props.description}</p>
              <div className="mt-2 flex items-center justify-between gap-3 pt-2 border-t border-white/10">
                <span className="font-mono text-base font-bold text-white tabular-nums">
                  {block.props.price}
                </span>
                <a
                  href={sanitizeUrl(block.props.buttonHref, '#')}
                  onClick={(e) => handleLinkClick(e, block.props.buttonHref)}
                  className="rounded-lg bg-gradient-to-r from-violet-600 to-cyan-500 px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap"
                >
                  {block.props.buttonText || 'Buyurtma'}
                </a>
              </div>
            </div>
          </article>
        );

      case 'hero':
        return (
          <section className="grid grid-cols-1 md:grid-cols-12 gap-7 items-center">
            <div className={`${block.props.src ? 'md:col-span-7' : 'md:col-span-12'} space-y-4`}>
              {block.props.kicker && (
                <p className="text-xs font-semibold tracking-wide text-cyan-300">
                  {block.props.kicker}
                </p>
              )}
              <h1
                className="font-display font-bold leading-tight text-white"
                style={{
                  fontSize: s.fontSize ? `${s.fontSize}px` : '38px',
                  textWrap: 'balance',
                } as React.CSSProperties}
              >
                {block.props.text}
              </h1>
              {block.props.subtitle && (
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                  {block.props.subtitle}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                {block.props.buttonText && (
                  <a
                    href={sanitizeUrl(block.props.buttonHref, '#')}
                    onClick={(e) => handleLinkClick(e, block.props.buttonHref)}
                    className="rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/25"
                  >
                    {block.props.buttonText}
                  </a>
                )}
                {block.props.secondaryButtonText && (
                  <a
                    href={sanitizeUrl(block.props.secondaryButtonHref, '#')}
                    onClick={(e) => handleLinkClick(e, block.props.secondaryButtonHref)}
                    className="rounded-xl border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-medium text-slate-100 hover:bg-white/10"
                  >
                    {block.props.secondaryButtonText}
                  </a>
                )}
              </div>
            </div>
            {block.props.src && (
              <div className="md:col-span-5">
                <ResilientImage
                  src={block.props.src}
                  alt={block.props.text}
                  aspectRatio="16/9"
                  className="w-full rounded-2xl object-cover border border-white/10"
                />
              </div>
            )}
          </section>
        );

      case 'contactForm':
        return (
          <section className="max-w-xl">
            <h2 className="font-display text-2xl font-bold text-white mb-5">
              {block.props.formTitle || 'Biz bilan bog‘laning'}
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!isPreviewMode) return;
                setFormSubmitted(
                  block.props.successMessage || 'Xabaringiz muvaffaqiyatli qabul qilindi!'
                );
                e.currentTarget.reset();
              }}
              className="space-y-4"
            >
              <label className="block space-y-1.5 text-xs text-slate-300">
                <span>{block.props.nameLabel || 'Ismingiz'}</span>
                <input
                  type="text"
                  required
                  readOnly={!isPreviewMode}
                  placeholder="Ismingizni kiriting"
                  className="w-full rounded-xl border border-white/15 bg-slate-950/75 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-cyan-400"
                />
              </label>
              <label className="block space-y-1.5 text-xs text-slate-300">
                <span>{block.props.emailLabel || 'Elektron pochta'}</span>
                <input
                  type="email"
                  required
                  readOnly={!isPreviewMode}
                  placeholder="name@example.com"
                  className="w-full rounded-xl border border-white/15 bg-slate-950/75 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-cyan-400"
                />
              </label>
              <label className="block space-y-1.5 text-xs text-slate-300">
                <span>{block.props.messageLabel || 'Xabaringiz'}</span>
                <textarea
                  rows={3}
                  required
                  readOnly={!isPreviewMode}
                  placeholder="Xabar matnini yozing..."
                  className="w-full rounded-xl border border-white/15 bg-slate-950/75 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-cyan-400"
                />
              </label>
              <button
                type="submit"
                className="rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-95"
              >
                {block.props.submitText || 'Yuborish'}
              </button>
              {formSubmitted && (
                <p className="text-sm text-cyan-300 pt-1" role="status">
                  {formSubmitted}
                </p>
              )}
            </form>
          </section>
        );

      case 'columns': {
        const count = block.props.columnCount === 3 ? 3 : 2;
        const cols = (block.props.columns || [[], []]).slice(0, count);
        return (
          <div
            className={`grid grid-cols-1 ${
              count === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'
            }`}
            style={{ gap: `${block.props.gap ?? 20}px` }}
          >
            {cols.map((colBlocks, colIdx) => (
              <div
                key={colIdx}
                className={`flex flex-col gap-2 rounded-xl ${
                  isPreviewMode
                    ? ''
                    : 'border border-dashed border-white/15 bg-slate-950/30 p-3 min-h-[88px]'
                }`}
              >
                {colBlocks.length === 0 && !isPreviewMode && (
                  <div className="flex flex-1 items-center justify-center text-xs text-slate-500 py-4">
                    Ustun {colIdx + 1} bo‘sh
                  </div>
                )}
                {colBlocks.map((child) => (
                  <CanvasBlock
                    key={child.id}
                    block={child}
                    selectedId={selectedId}
                    isPreviewMode={isPreviewMode}
                    isNested
                    onSelect={onSelect}
                    onMove={onMove}
                    onDuplicate={onDuplicate}
                    onDelete={onDelete}
                    onAddNested={onAddNested}
                  />
                ))}
                {!isPreviewMode && onAddNested && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onAddNested(block.id, 'text', colIdx);
                    }}
                    className="mt-1 flex items-center justify-center gap-1 rounded-lg border border-white/10 bg-white/5 py-1.5 text-xs text-slate-300 hover:border-cyan-400/40 hover:text-cyan-200 transition"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Matn qo‘shish</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        );
      }

      case 'backgroundSection':
        return (
          <section className="space-y-3">
            {(block.props.children || []).length === 0 && !isPreviewMode && (
              <div className="py-6 text-center text-xs text-slate-400">
                Fon bloki bo‘sh — ichiga element qo‘shing
              </div>
            )}
            {(block.props.children || []).map((child) => (
              <CanvasBlock
                key={child.id}
                block={child}
                selectedId={selectedId}
                isPreviewMode={isPreviewMode}
                isNested
                onSelect={onSelect}
                onMove={onMove}
                onDuplicate={onDuplicate}
                onDelete={onDelete}
                onAddNested={onAddNested}
              />
            ))}
            {!isPreviewMode && onAddNested && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onAddNested(block.id, 'text');
                  }}
                  className="flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-slate-200 hover:border-cyan-400/40 hover:text-cyan-200 transition"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Ichiga blok qo‘shish</span>
                </button>
              </div>
            )}
          </section>
        );

      case 'divider':
        return (
          <hr
            className="w-full border-0 border-t"
            style={{
              borderColor: s.borderColor || 'rgba(148, 163, 184, 0.25)',
              borderTopWidth: `${s.borderWidth ?? 1}px`,
              borderStyle: s.borderStyle === 'dashed' ? 'dashed' : 'solid',
            }}
          />
        );

      case 'spacer':
        return (
          <div
            style={{ height: `${s.height ?? 48}px` }}
            className={
              isPreviewMode
                ? ''
                : 'flex items-center justify-center rounded-lg border border-dashed border-white/10 text-[11px] font-mono text-slate-500'
            }
          >
            {!isPreviewMode && `Bo‘sh joy · ${s.height ?? 48}px`}
          </div>
        );
    }
  };

  // Spacer & divider need cleaner padding handling so containerStyle doesn't double-border divider
  const effectiveStyle =
    block.type === 'divider'
      ? {
          ...containerStyle,
          borderWidth: undefined,
          borderStyle: undefined,
          borderColor: undefined,
        }
      : block.type === 'button'
        ? {
            marginTop: containerStyle.marginTop,
            marginBottom: containerStyle.marginBottom,
            transform: containerStyle.transform,
            transition: containerStyle.transition,
          }
        : containerStyle;

  return (
    <div
      ref={sortable.setNodeRef}
      style={effectiveStyle}
      onClick={(e) => {
        if (isPreviewMode) return;
        e.stopPropagation();
        onSelect(block.id);
      }}
      className={`relative group ${animClass} ${
        sortable.isDragging ? 'opacity-40 z-20' : ''
      } ${
        isPreviewMode
          ? ''
          : isSelected
            ? 'ring-2 ring-cyan-400 ring-offset-1 ring-offset-[#060916]'
            : 'hover:ring-1 hover:ring-violet-400/50'
      }`}
    >
      {/* Floating block action toolbar in edit mode */}
      {isSelected && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute -top-3.5 right-2 z-20 flex items-center gap-1 rounded-lg border border-cyan-400/40 bg-[#0b1224]/95 px-1.5 py-1 text-xs text-slate-200 shadow-lg backdrop-blur-md"
        >
          <span className="px-1.5 text-[11px] font-medium text-cyan-300">{block.label}</span>
          {!isNested && (
            <button
              type="button"
              {...sortable.attributes}
              {...sortable.listeners}
              title="Sudrab tartiblash"
              className="cursor-grab rounded p-1 text-slate-300 hover:bg-white/10 active:cursor-grabbing"
            >
              <GripVertical className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onMove(block.id, 'up')}
            title="Yuqoriga ko‘tarish"
            aria-label="Yuqoriga ko‘tarish"
            className="rounded p-1 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onMove(block.id, 'down')}
            title="Pastga tushirish"
            aria-label="Pastga tushirish"
            className="rounded p-1 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDuplicate(block.id)}
            title="Nusxalash"
            aria-label="Nusxalash"
            className="rounded p-1 text-slate-300 hover:bg-white/10 hover:text-cyan-300"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(block.id)}
            title="O‘chirish"
            aria-label="O‘chirish"
            className="rounded p-1 text-slate-300 hover:bg-rose-500/20 hover:text-rose-300"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {renderContent()}
    </div>
  );
};
