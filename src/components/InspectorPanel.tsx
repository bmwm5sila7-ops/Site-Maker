import React, { useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Copy,
  Palette,
  Plus,
  Sliders,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { FONT_OPTIONS, IMAGE_PRESETS } from '../data/catalog';
import {
  AnimationPreset,
  BlockProps,
  BlockStyle,
  ShadowPreset,
  SiteBlock,
  SitePage,
} from '../types/builder';

interface InspectorPanelProps {
  selectedBlock: SiteBlock | null;
  activePage: SitePage;
  globalBackground: string;
  globalFont: string;
  onUpdateBlock: (id: string, updater: (b: SiteBlock) => SiteBlock) => void;
  onMoveBlock: (id: string, dir: 'up' | 'down') => void;
  onDuplicateBlock: (id: string) => void;
  onDeleteBlock: (id: string) => void;
  onUpdateGlobal: (patch: { backgroundColor?: string; fontFamily?: string }) => void;
  onUpdatePageMeta: (pageId: string, patch: { name?: string; title?: string }) => void;
}

const COLOR_SWATCHES = [
  '#f8fafc',
  '#cbd5e1',
  '#22d3ee',
  '#a78bfa',
  '#7c3aed',
  '#060916',
  '#0f172a',
  '#1e1b4b',
  'transparent',
];

const GRADIENT_PRESETS = [
  { label: 'Yo‘q', value: '' },
  {
    label: 'Neon Binafsha',
    value: 'linear-gradient(135deg, rgba(124, 58, 237, 0.35), rgba(6, 182, 212, 0.2))',
  },
  {
    label: 'Tun Ko‘ki',
    value: 'linear-gradient(145deg, rgba(15, 23, 42, 0.96), rgba(30, 27, 75, 0.88))',
  },
  {
    label: 'Moviy Nur',
    value: 'linear-gradient(135deg, rgba(14, 116, 144, 0.35), rgba(15, 23, 42, 0.9))',
  },
];

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  selectedBlock,
  activePage,
  globalBackground,
  globalFont,
  onUpdateBlock,
  onMoveBlock,
  onDuplicateBlock,
  onDeleteBlock,
  onUpdateGlobal,
  onUpdatePageMeta,
}) => {
  const [tab, setTab] = useState<'content' | 'style' | 'layout'>('content');

  if (!selectedBlock) {
    return (
      <aside className="flex h-full flex-col border-l border-white/10 bg-[#080d1d]/80 backdrop-blur-xl">
        <div className="border-b border-white/10 p-4">
          <h2 className="font-display text-sm font-semibold text-white">Sahifa sozlamalari</h2>
          <p className="mt-1 text-xs text-slate-400">
            Tahrirlash uchun sahifadagi biror blokni bosing yoki umumiy uslubni sozlang.
          </p>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-4 text-xs">
          <div className="space-y-2">
            <label className="block font-medium text-slate-300">Sahifa nomi</label>
            <input
              type="text"
              value={activePage.name}
              onChange={(e) => onUpdatePageMeta(activePage.id, { name: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-slate-950/75 px-3 py-2 text-slate-100 outline-none focus:border-cyan-400/50"
            />
          </div>

          <div className="space-y-2">
            <label className="block font-medium text-slate-300">Brauzer sarlavhasi (Title)</label>
            <input
              type="text"
              value={activePage.title}
              onChange={(e) => onUpdatePageMeta(activePage.id, { title: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-slate-950/75 px-3 py-2 text-slate-100 outline-none focus:border-cyan-400/50"
            />
          </div>

          <div className="space-y-2">
            <label className="block font-medium text-slate-300">Sayt fon rangi</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={globalBackground || '#060916'}
                onChange={(e) => onUpdateGlobal({ backgroundColor: e.target.value })}
                className="h-9 w-12 cursor-pointer rounded-lg border border-white/15 bg-transparent"
              />
              <input
                type="text"
                value={globalBackground}
                onChange={(e) => onUpdateGlobal({ backgroundColor: e.target.value })}
                className="flex-1 rounded-xl border border-white/10 bg-slate-950/75 px-3 py-2 font-mono text-slate-200 outline-none focus:border-cyan-400/50"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block font-medium text-slate-300">Asosiy shrift</label>
            <select
              value={globalFont}
              onChange={(e) => onUpdateGlobal({ fontFamily: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-slate-950/90 px-3 py-2 text-slate-100 outline-none focus:border-cyan-400/50"
            >
              {FONT_OPTIONS.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </aside>
    );
  }

  const updateProps = (patch: Partial<BlockProps>) => {
    onUpdateBlock(selectedBlock.id, (b) => ({
      ...b,
      props: { ...b.props, ...patch },
    }));
  };

  const updateStyle = (patch: Partial<BlockStyle>) => {
    onUpdateBlock(selectedBlock.id, (b) => ({
      ...b,
      style: { ...b.style, ...patch },
    }));
  };

  const s = selectedBlock.style || {};
  const p = selectedBlock.props || {};

  const renderContentFields = () => {
    switch (selectedBlock.type) {
      case 'heading':
        return (
          <>
            <Field label="Sarlavha matni">
              <textarea
                rows={3}
                value={p.text || ''}
                onChange={(e) => updateProps({ text: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Daraja (HTML teg)">
              <div className="grid grid-cols-3 gap-1.5">
                {(['h1', 'h2', 'h3'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => updateProps({ headingLevel: lvl })}
                    className={`rounded-lg py-1.5 font-mono text-xs uppercase transition ${
                      (p.headingLevel || 'h2') === lvl
                        ? 'bg-violet-600/40 text-cyan-200 ring-1 ring-cyan-400/40'
                        : 'border border-white/10 bg-slate-950/60 text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </Field>
          </>
        );

      case 'text':
        return (
          <Field label="Matn mazmuni">
            <textarea
              rows={5}
              value={p.text || ''}
              onChange={(e) => updateProps({ text: e.target.value })}
              className={inputCls}
            />
          </Field>
        );

      case 'button':
      case 'link':
        return (
          <>
            <Field label={selectedBlock.type === 'button' ? 'Tugma matni' : 'Havola matni'}>
              <input
                type="text"
                value={p.text || ''}
                onChange={(e) => updateProps({ text: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Manzil (URL yoki #bo‘lim)">
              <input
                type="text"
                value={p.href || ''}
                onChange={(e) => updateProps({ href: e.target.value })}
                placeholder="https://example.com yoki #aloqa"
                className={inputCls}
              />
            </Field>
            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(p.openInNewTab)}
                onChange={(e) => updateProps({ openInNewTab: e.target.checked })}
                className="rounded border-white/20 bg-slate-900 accent-cyan-400"
              />
              <span>Yangi oynada ochish</span>
            </label>
            {selectedBlock.type === 'button' && (
              <Field label="Tugma ko‘rinishi">
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateProps({ variant: 'primary' })}
                    className={`rounded-lg py-1.5 text-xs ${
                      p.variant !== 'outline'
                        ? 'bg-violet-600/40 text-cyan-200 ring-1 ring-cyan-400/40'
                        : 'border border-white/10 text-slate-300'
                    }`}
                  >
                    To‘ldirilgan
                  </button>
                  <button
                    type="button"
                    onClick={() => updateProps({ variant: 'outline' })}
                    className={`rounded-lg py-1.5 text-xs ${
                      p.variant === 'outline'
                        ? 'bg-violet-600/40 text-cyan-200 ring-1 ring-cyan-400/40'
                        : 'border border-white/10 text-slate-300'
                    }`}
                  >
                    Chegarali
                  </button>
                </div>
              </Field>
            )}
          </>
        );

      case 'image':
        return (
          <>
            <Field label="Rasm manzili (URL)">
              <input
                type="text"
                value={p.src || ''}
                onChange={(e) => updateProps({ src: e.target.value })}
                placeholder="https://... yoki tayyor rasm tanlang"
                className={inputCls}
              />
            </Field>
            <Field label="Tayyor rasmlar">
              <div className="grid grid-cols-2 gap-1.5">
                {IMAGE_PRESETS.map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => updateProps({ src: preset.url })}
                    className="truncate rounded-lg border border-white/10 bg-slate-950/70 px-2 py-1.5 text-[11px] text-slate-300 hover:border-cyan-400/40 hover:text-white"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Alt tavsif (SEO)">
              <input
                type="text"
                value={p.alt || ''}
                onChange={(e) => updateProps({ alt: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Rasm osti izohi">
              <input
                type="text"
                value={p.caption || ''}
                onChange={(e) => updateProps({ caption: e.target.value })}
                className={inputCls}
              />
            </Field>
          </>
        );

      case 'video':
        return (
          <>
            <Field label="Video URL (YouTube, Vimeo yoki MP4)">
              <input
                type="text"
                value={p.src || ''}
                onChange={(e) => updateProps({ src: e.target.value })}
                placeholder="https://www.youtube.com/watch?v=..."
                className={inputCls}
              />
            </Field>
            <Field label="Video izohi">
              <input
                type="text"
                value={p.caption || ''}
                onChange={(e) => updateProps({ caption: e.target.value })}
                className={inputCls}
              />
            </Field>
          </>
        );

      case 'navbar':
        return (
          <>
            <Field label="Brend nomi">
              <input
                type="text"
                value={p.brandName || ''}
                onChange={(e) => updateProps({ brandName: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Harakat tugmasi matni">
              <input
                type="text"
                value={p.ctaText || ''}
                onChange={(e) => updateProps({ ctaText: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Harakat tugmasi havolasi">
              <input
                type="text"
                value={p.ctaHref || ''}
                onChange={(e) => updateProps({ ctaHref: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Menyu havolalari">
              <div className="space-y-2">
                {(p.links || []).map((item, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={item.label}
                      onChange={(e) => {
                        const next = [...(p.links || [])];
                        next[idx] = { ...next[idx], label: e.target.value };
                        updateProps({ links: next });
                      }}
                      placeholder="Nomi"
                      className={`${inputCls} w-1/2`}
                    />
                    <input
                      type="text"
                      value={item.href}
                      onChange={(e) => {
                        const next = [...(p.links || [])];
                        next[idx] = { ...next[idx], href: e.target.value };
                        updateProps({ links: next });
                      }}
                      placeholder="#manzil"
                      className={`${inputCls} w-1/2`}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = (p.links || []).filter((_, i) => i !== idx);
                        updateProps({ links: next });
                      }}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    updateProps({
                      links: [...(p.links || []), { label: 'Yangi havola', href: '#' }],
                    })
                  }
                  className="flex w-full items-center justify-center gap-1 rounded-lg border border-white/10 py-1.5 text-xs text-cyan-300 hover:bg-white/5"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Havola qo‘shish</span>
                </button>
              </div>
            </Field>
          </>
        );

      case 'footer':
        return (
          <>
            <Field label="Brend nomi">
              <input
                type="text"
                value={p.brandName || ''}
                onChange={(e) => updateProps({ brandName: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Mualliflik huquqi matni">
              <input
                type="text"
                value={p.copyright || ''}
                onChange={(e) => updateProps({ copyright: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Footer havolalari">
              <div className="space-y-2">
                {(p.footerLinks || []).map((item, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={item.label}
                      onChange={(e) => {
                        const next = [...(p.footerLinks || [])];
                        next[idx] = { ...next[idx], label: e.target.value };
                        updateProps({ footerLinks: next });
                      }}
                      className={`${inputCls} w-1/2`}
                    />
                    <input
                      type="text"
                      value={item.href}
                      onChange={(e) => {
                        const next = [...(p.footerLinks || [])];
                        next[idx] = { ...next[idx], href: e.target.value };
                        updateProps({ footerLinks: next });
                      }}
                      className={`${inputCls} w-1/2`}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateProps({
                          footerLinks: (p.footerLinks || []).filter((_, i) => i !== idx),
                        })
                      }
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    updateProps({
                      footerLinks: [
                        ...(p.footerLinks || []),
                        { label: 'Havola', href: '#' },
                      ],
                    })
                  }
                  className="flex w-full items-center justify-center gap-1 rounded-lg border border-white/10 py-1.5 text-xs text-cyan-300 hover:bg-white/5"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Havola qo‘shish</span>
                </button>
              </div>
            </Field>
          </>
        );

      case 'productCard':
        return (
          <>
            <Field label="Mahsulot nomi">
              <input
                type="text"
                value={p.title || ''}
                onChange={(e) => updateProps({ title: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Tavsif">
              <textarea
                rows={3}
                value={p.description || ''}
                onChange={(e) => updateProps({ description: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Narx">
              <input
                type="text"
                value={p.price || ''}
                onChange={(e) => updateProps({ price: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Qisqa belgi (ixtiyoriy)">
              <input
                type="text"
                value={p.badgeText || ''}
                onChange={(e) => updateProps({ badgeText: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Mahsulot rasmi URL">
              <input
                type="text"
                value={p.src || ''}
                onChange={(e) => updateProps({ src: e.target.value })}
                className={inputCls}
              />
            </Field>
            <div className="grid grid-cols-2 gap-1.5">
              {IMAGE_PRESETS.slice(1, 3).map((preset) => (
                <button
                  key={preset.url}
                  type="button"
                  onClick={() => updateProps({ src: preset.url })}
                  className="truncate rounded-lg border border-white/10 bg-slate-950/70 px-2 py-1 text-[11px] text-slate-300 hover:border-cyan-400/40"
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <Field label="Tugma matni va havolasi">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={p.buttonText || ''}
                  onChange={(e) => updateProps({ buttonText: e.target.value })}
                  className={inputCls}
                />
                <input
                  type="text"
                  value={p.buttonHref || ''}
                  onChange={(e) => updateProps({ buttonHref: e.target.value })}
                  className={inputCls}
                />
              </div>
            </Field>
          </>
        );

      case 'hero':
        return (
          <>
            <Field label="Yuqori qisqa sarlavha">
              <input
                type="text"
                value={p.kicker || ''}
                onChange={(e) => updateProps({ kicker: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Asosiy sarlavha">
              <textarea
                rows={3}
                value={p.text || ''}
                onChange={(e) => updateProps({ text: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Tavsif matni">
              <textarea
                rows={3}
                value={p.subtitle || ''}
                onChange={(e) => updateProps({ subtitle: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Asosiy tugma va havola">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={p.buttonText || ''}
                  onChange={(e) => updateProps({ buttonText: e.target.value })}
                  className={inputCls}
                />
                <input
                  type="text"
                  value={p.buttonHref || ''}
                  onChange={(e) => updateProps({ buttonHref: e.target.value })}
                  className={inputCls}
                />
              </div>
            </Field>
            <Field label="Ikkinchi tugma va havola">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={p.secondaryButtonText || ''}
                  onChange={(e) => updateProps({ secondaryButtonText: e.target.value })}
                  className={inputCls}
                />
                <input
                  type="text"
                  value={p.secondaryButtonHref || ''}
                  onChange={(e) => updateProps({ secondaryButtonHref: e.target.value })}
                  className={inputCls}
                />
              </div>
            </Field>
            <Field label="Hero rasmi URL">
              <input
                type="text"
                value={p.src || ''}
                onChange={(e) => updateProps({ src: e.target.value })}
                className={inputCls}
              />
            </Field>
          </>
        );

      case 'contactForm':
        return (
          <>
            <Field label="Forma sarlavhasi">
              <input
                type="text"
                value={p.formTitle || ''}
                onChange={(e) => updateProps({ formTitle: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Ism maydoni nomi">
              <input
                type="text"
                value={p.nameLabel || ''}
                onChange={(e) => updateProps({ nameLabel: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Email maydoni nomi">
              <input
                type="text"
                value={p.emailLabel || ''}
                onChange={(e) => updateProps({ emailLabel: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Xabar maydoni nomi">
              <input
                type="text"
                value={p.messageLabel || ''}
                onChange={(e) => updateProps({ messageLabel: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Yuborish tugmasi">
              <input
                type="text"
                value={p.submitText || ''}
                onChange={(e) => updateProps({ submitText: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Muvaffaqiyatli xabar matni">
              <input
                type="text"
                value={p.successMessage || ''}
                onChange={(e) => updateProps({ successMessage: e.target.value })}
                className={inputCls}
              />
            </Field>
          </>
        );

      case 'columns':
        return (
          <>
            <Field label="Ustunlar soni">
              <div className="grid grid-cols-2 gap-2">
                {([2, 3] as const).map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => {
                      const cols = [...(p.columns || [[], []])];
                      while (cols.length < cnt) cols.push([]);
                      updateProps({ columnCount: cnt, columns: cols });
                    }}
                    className={`rounded-lg py-2 text-xs font-medium ${
                      (p.columnCount || 2) === cnt
                        ? 'bg-violet-600/40 text-cyan-200 ring-1 ring-cyan-400/40'
                        : 'border border-white/10 text-slate-300'
                    }`}
                  >
                    {cnt} ustun
                  </button>
                ))}
              </div>
            </Field>
            <Field label={`Ustunlar orasidagi masofa: ${p.gap ?? 20}px`}>
              <input
                type="range"
                min={8}
                max={48}
                value={p.gap ?? 20}
                onChange={(e) => updateProps({ gap: Number(e.target.value) })}
                className="w-full accent-cyan-400"
              />
            </Field>
          </>
        );

      case 'spacer':
        return (
          <Field label={`Bo‘sh joy balandligi: ${s.height ?? 48}px`}>
            <input
              type="range"
              min={8}
              max={200}
              value={s.height ?? 48}
              onChange={(e) => updateStyle({ height: Number(e.target.value) })}
              className="w-full accent-cyan-400"
            />
          </Field>
        );

      default:
        return (
          <p className="text-xs text-slate-400">
            Ushbu blokning ko‘rinish va joylashuv sozlamalarini «Ko‘rinish» va «Tartib» bo‘limlaridan o‘zgartiring.
          </p>
        );
    }
  };

  return (
    <aside className="flex h-full flex-col border-l border-white/10 bg-[#080d1d]/80 backdrop-blur-xl">
      {/* Header */}
      <div className="border-b border-white/10 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[11px] text-cyan-300">Tanlangan element</div>
            <h2 className="font-display text-sm font-semibold text-white truncate">
              {selectedBlock.label}
            </h2>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onMoveBlock(selectedBlock.id, 'up')}
              title="Yuqoriga"
              className="rounded-lg border border-white/10 p-1.5 text-slate-300 hover:bg-white/10"
            >
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onMoveBlock(selectedBlock.id, 'down')}
              title="Pastga"
              className="rounded-lg border border-white/10 p-1.5 text-slate-300 hover:bg-white/10"
            >
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDuplicateBlock(selectedBlock.id)}
              title="Nusxalash"
              className="rounded-lg border border-white/10 p-1.5 text-slate-300 hover:bg-white/10 hover:text-cyan-300"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDeleteBlock(selectedBlock.id)}
              title="O‘chirish"
              className="rounded-lg border border-white/10 p-1.5 text-slate-300 hover:bg-rose-500/20 hover:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Sub-tabs */}
        <div className="mt-3 grid grid-cols-3 gap-1 rounded-xl border border-white/10 bg-slate-950/70 p-1">
          <button
            type="button"
            onClick={() => setTab('content')}
            className={`flex items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-medium transition ${
              tab === 'content'
                ? 'bg-violet-600/40 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sliders className="h-3.5 w-3.5" />
            <span>Kontent</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('style')}
            className={`flex items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-medium transition ${
              tab === 'style'
                ? 'bg-violet-600/40 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Palette className="h-3.5 w-3.5" />
            <span>Ko‘rinish</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('layout')}
            className={`flex items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-medium transition ${
              tab === 'layout'
                ? 'bg-violet-600/40 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Tartib</span>
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 space-y-4 overflow-y-auto p-4 text-xs">
        {tab === 'content' && renderContentFields()}

        {tab === 'style' && (
          <>
            <Field label="Matn rangi">
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={s.color && s.color.startsWith('#') ? s.color : '#f8fafc'}
                  onChange={(e) => updateStyle({ color: e.target.value })}
                  className="h-8 w-10 cursor-pointer rounded border border-white/15 bg-transparent"
                />
                <input
                  type="text"
                  value={s.color || ''}
                  onChange={(e) => updateStyle({ color: e.target.value })}
                  placeholder="#f8fafc"
                  className={inputCls}
                />
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {COLOR_SWATCHES.filter((c) => c !== 'transparent').map((swatch) => (
                  <button
                    key={swatch}
                    type="button"
                    onClick={() => updateStyle({ color: swatch })}
                    className="h-5 w-5 rounded-md border border-white/20"
                    style={{ backgroundColor: swatch }}
                    title={swatch}
                  />
                ))}
              </div>
            </Field>

            <Field label="Fon rangi">
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={
                    s.backgroundColor && s.backgroundColor.startsWith('#')
                      ? s.backgroundColor
                      : '#0f172a'
                  }
                  onChange={(e) =>
                    updateStyle({ backgroundColor: e.target.value, backgroundGradient: '' })
                  }
                  className="h-8 w-10 cursor-pointer rounded border border-white/15 bg-transparent"
                />
                <input
                  type="text"
                  value={s.backgroundColor || ''}
                  onChange={(e) =>
                    updateStyle({ backgroundColor: e.target.value, backgroundGradient: '' })
                  }
                  placeholder="transparent"
                  className={inputCls}
                />
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {COLOR_SWATCHES.map((swatch) => (
                  <button
                    key={swatch}
                    type="button"
                    onClick={() =>
                      updateStyle({ backgroundColor: swatch, backgroundGradient: '' })
                    }
                    className="h-5 w-5 rounded-md border border-white/20"
                    style={{
                      background:
                        swatch === 'transparent'
                          ? 'repeating-conic-gradient(#334155 0% 25%, #0f172a 0% 50%) 50% / 8px 8px'
                          : swatch,
                    }}
                    title={swatch}
                  />
                ))}
              </div>
            </Field>

            <Field label="Fon gradienti">
              <div className="grid grid-cols-2 gap-1.5">
                {GRADIENT_PRESETS.map((g) => (
                  <button
                    key={g.label}
                    type="button"
                    onClick={() => updateStyle({ backgroundGradient: g.value })}
                    className={`rounded-lg border px-2 py-1.5 text-[11px] ${
                      (s.backgroundGradient || '') === g.value
                        ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200'
                        : 'border-white/10 bg-slate-950/70 text-slate-300'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </Field>

            <Field label="Shrift oilasi">
              <select
                value={s.fontFamily || FONT_OPTIONS[0].value}
                onChange={(e) => updateStyle({ fontFamily: e.target.value })}
                className={inputCls}
              >
                {FONT_OPTIONS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </Field>

            <div className="grid grid-cols-2 gap-2">
              <Field label={`O‘lcham: ${s.fontSize ?? 16}px`}>
                <input
                  type="range"
                  min={12}
                  max={64}
                  value={s.fontSize ?? 16}
                  onChange={(e) => updateStyle({ fontSize: Number(e.target.value) })}
                  className="w-full accent-cyan-400"
                />
              </Field>
              <Field label="Qalinlik">
                <select
                  value={s.fontWeight || '400'}
                  onChange={(e) =>
                    updateStyle({ fontWeight: e.target.value as BlockStyle['fontWeight'] })
                  }
                  className={inputCls}
                >
                  <option value="400">Oddiy (400)</option>
                  <option value="500">O‘rta (500)</option>
                  <option value="600">Yarim qalin (600)</option>
                  <option value="700">Qalin (700)</option>
                </select>
              </Field>
            </div>

            <Field label="Matn tekislash">
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'left' as const, icon: <AlignLeft className="h-3.5 w-3.5" />, title: 'Chap' },
                  { id: 'center' as const, icon: <AlignCenter className="h-3.5 w-3.5" />, title: 'Markaz' },
                  { id: 'right' as const, icon: <AlignRight className="h-3.5 w-3.5" />, title: 'O‘ng' },
                ].map((al) => (
                  <button
                    key={al.id}
                    type="button"
                    onClick={() => updateStyle({ textAlign: al.id })}
                    title={al.title}
                    className={`flex items-center justify-center rounded-lg py-1.5 ${
                      (s.textAlign || 'left') === al.id
                        ? 'bg-violet-600/40 text-cyan-200 ring-1 ring-cyan-400/40'
                        : 'border border-white/10 text-slate-300'
                    }`}
                  >
                    {al.icon}
                  </button>
                ))}
              </div>
            </Field>
          </>
        )}

        {tab === 'layout' && (
          <>
            <div className="grid grid-cols-3 gap-2">
              <Field label="Ichki tepa">
                <input
                  type="number"
                  min={0}
                  max={120}
                  value={s.paddingTop ?? 0}
                  onChange={(e) => updateStyle({ paddingTop: Number(e.target.value) })}
                  className={inputCls}
                />
              </Field>
              <Field label="Ichki past">
                <input
                  type="number"
                  min={0}
                  max={120}
                  value={s.paddingBottom ?? 0}
                  onChange={(e) => updateStyle({ paddingBottom: Number(e.target.value) })}
                  className={inputCls}
                />
              </Field>
              <Field label="Ichki yon">
                <input
                  type="number"
                  min={0}
                  max={120}
                  value={s.paddingX ?? 0}
                  onChange={(e) => updateStyle({ paddingX: Number(e.target.value) })}
                  className={inputCls}
                />
              </Field>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Field label="Tashqi tepa (Margin)">
                <input
                  type="number"
                  min={0}
                  max={120}
                  value={s.marginTop ?? 0}
                  onChange={(e) => updateStyle({ marginTop: Number(e.target.value) })}
                  className={inputCls}
                />
              </Field>
              <Field label="Tashqi past (Margin)">
                <input
                  type="number"
                  min={0}
                  max={120}
                  value={s.marginBottom ?? 0}
                  onChange={(e) => updateStyle({ marginBottom: Number(e.target.value) })}
                  className={inputCls}
                />
              </Field>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <Field label="Chegara turi">
                <select
                  value={s.borderStyle || 'none'}
                  onChange={(e) =>
                    updateStyle({ borderStyle: e.target.value as BlockStyle['borderStyle'] })
                  }
                  className={inputCls}
                >
                  <option value="none">Yo‘q</option>
                  <option value="solid">Chiziq</option>
                  <option value="dashed">Uzuk</option>
                </select>
              </Field>
              <Field label="Qalinligi">
                <input
                  type="number"
                  min={0}
                  max={8}
                  value={s.borderWidth ?? 0}
                  onChange={(e) => updateStyle({ borderWidth: Number(e.target.value) })}
                  className={inputCls}
                />
              </Field>
              <Field label="Rangi">
                <input
                  type="color"
                  value={
                    s.borderColor && s.borderColor.startsWith('#') ? s.borderColor : '#334155'
                  }
                  onChange={(e) => updateStyle({ borderColor: e.target.value })}
                  className="h-9 w-full cursor-pointer rounded border border-white/15 bg-transparent"
                />
              </Field>
            </div>

            <Field label={`Burchak radiusi: ${s.borderRadius ?? 0}px`}>
              <input
                type="range"
                min={0}
                max={40}
                value={s.borderRadius ?? 0}
                onChange={(e) => updateStyle({ borderRadius: Number(e.target.value) })}
                className="w-full accent-cyan-400"
              />
            </Field>

            <Field label="Soya effekti">
              <select
                value={s.boxShadow || 'none'}
                onChange={(e) => updateStyle({ boxShadow: e.target.value as ShadowPreset })}
                className={inputCls}
              >
                <option value="none">Soyasiz</option>
                <option value="sm">Yengil soya</option>
                <option value="md">O‘rtacha soya</option>
                <option value="lg">Kuchli soya</option>
                <option value="neon">Neon nurli soya</option>
              </select>
            </Field>

            <Field label="Animatsiya">
              <select
                value={s.animation || 'none'}
                onChange={(e) => updateStyle({ animation: e.target.value as AnimationPreset })}
                className={inputCls}
              >
                <option value="none">Animatsiyasiz</option>
                <option value="fadeIn">Silliq paydo bo‘lish</option>
                <option value="slideUp">Pastdan ko‘tarilish</option>
                <option value="zoomIn">Kattalashib chiqish</option>
                <option value="glowPulse">Neon nurlanish</option>
              </select>
            </Field>
          </>
        )}
      </div>
    </aside>
  );
};

const inputCls =
  'w-full rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 outline-none focus:border-cyan-400/50';

const Field: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="space-y-1.5">
    <label className="block text-[11px] font-medium text-slate-300">{label}</label>
    {children}
  </div>
);
