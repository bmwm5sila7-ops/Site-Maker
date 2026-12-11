import React, { useMemo, useState } from 'react';
import { useDraggable } from '@dnd-kit/core';
import {
  Box,
  Columns2,
  Heading,
  Image,
  Link2,
  Mail,
  Minus,
  MousePointerClick,
  PanelBottom,
  PanelTop,
  Plus,
  Search,
  ShoppingBag,
  Space,
  Sparkles,
  Type,
  Video,
} from 'lucide-react';
import { PALETTE_ITEMS } from '../data/catalog';
import { BlockType, PaletteItem } from '../types/builder';

interface PaletteSidebarProps {
  onAddBlock: (type: BlockType) => void;
  selectedContainerLabel?: string | null;
}

const BLOCK_ICONS: Record<BlockType, React.ReactNode> = {
  hero: <Sparkles className="h-4 w-4 text-cyan-400" />,
  navbar: <PanelTop className="h-4 w-4 text-violet-400" />,
  footer: <PanelBottom className="h-4 w-4 text-violet-400" />,
  heading: <Heading className="h-4 w-4 text-cyan-400" />,
  text: <Type className="h-4 w-4 text-slate-300" />,
  button: <MousePointerClick className="h-4 w-4 text-violet-400" />,
  link: <Link2 className="h-4 w-4 text-cyan-400" />,
  image: <Image className="h-4 w-4 text-cyan-400" />,
  video: <Video className="h-4 w-4 text-violet-400" />,
  productCard: <ShoppingBag className="h-4 w-4 text-cyan-400" />,
  contactForm: <Mail className="h-4 w-4 text-violet-400" />,
  columns: <Columns2 className="h-4 w-4 text-cyan-400" />,
  backgroundSection: <Box className="h-4 w-4 text-violet-400" />,
  divider: <Minus className="h-4 w-4 text-slate-400" />,
  spacer: <Space className="h-4 w-4 text-slate-400" />,
};

const CATEGORIES: Array<{ id: 'all' | PaletteItem['category']; label: string }> = [
  { id: 'all', label: 'Barchasi' },
  { id: 'tayyor', label: 'Tayyor' },
  { id: 'asosiy', label: 'Asosiy' },
  { id: 'media', label: 'Media' },
  { id: 'tuzilma', label: 'Tuzilma' },
];

const DraggablePaletteCard: React.FC<{
  item: PaletteItem;
  onAdd: (type: BlockType) => void;
}> = ({ item, onAdd }) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `palette-${item.type}`,
    data: { source: 'palette', blockType: item.type },
  });

  return (
    <div
      ref={setNodeRef}
      className={`group flex items-center justify-between gap-2.5 rounded-xl border border-white/10 bg-slate-900/60 p-2.5 transition duration-150 hover:border-cyan-400/40 hover:bg-slate-900/95 ${
        isDragging ? 'opacity-50 ring-2 ring-cyan-400' : ''
      }`}
    >
      <div
        {...listeners}
        {...attributes}
        className="flex flex-1 items-start gap-2.5 cursor-grab active:cursor-grabbing min-w-0 select-none"
      >
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-slate-950/80">
          {BLOCK_ICONS[item.type]}
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-medium text-slate-100 truncate">{item.label}</div>
          <div className="text-xs text-slate-400 line-clamp-1">{item.description}</div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onAdd(item.type)}
        title={`${item.label} qo‘shish`}
        aria-label={`${item.label} qo‘shish`}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition hover:border-cyan-400/50 hover:bg-cyan-500/20 hover:text-cyan-200"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
};

export const PaletteSidebar: React.FC<PaletteSidebarProps> = ({
  onAddBlock,
  selectedContainerLabel,
}) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | PaletteItem['category']>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PALETTE_ITEMS.filter((item) => {
      const catMatch = category === 'all' || item.category === category;
      const textMatch =
        !q ||
        item.label.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [query, category]);

  return (
    <aside className="flex h-full flex-col border-r border-white/10 bg-[#080d1d]/80 backdrop-blur-xl">
      <div className="border-b border-white/10 p-3.5">
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="font-display text-sm font-semibold text-white">Elementlar paneli</h2>
          <span className="text-xs text-slate-400 font-mono">{filtered.length} ta</span>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Blok qidirish..."
            className="w-full rounded-xl border border-white/10 bg-slate-950/70 py-2 pl-8 pr-3 text-xs text-slate-100 placeholder:text-slate-500 outline-none focus:border-cyan-400/50"
          />
        </div>

        <div className="mt-2.5 flex flex-wrap gap-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition whitespace-nowrap ${
                category === cat.id
                  ? 'bg-violet-600/35 text-cyan-200 ring-1 ring-cyan-400/30'
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {selectedContainerLabel && (
          <div className="mt-2.5 rounded-lg border border-cyan-400/25 bg-cyan-500/10 px-2.5 py-1.5 text-xs text-cyan-200">
            Qo‘shish joyi: <span className="font-semibold">{selectedContainerLabel}</span>
          </div>
        )}
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto p-3">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-slate-900/40 p-4 text-center text-xs text-slate-400">
            Qidiruv bo‘yicha mos element topilmadi.
          </div>
        ) : (
          filtered.map((item) => (
            <DraggablePaletteCard key={item.type} item={item} onAdd={onAddBlock} />
          ))
        )}
      </div>

      <div className="border-t border-white/10 p-3 text-xs text-slate-400">
        Blokni sudrab tashlang yoki <span className="text-cyan-300 font-medium">+</span> tugmasini bosing.
      </div>
    </aside>
  );
};
