import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { LayoutTemplate, Plus, Sparkles } from 'lucide-react';
import { BlockType, DevicePreview, SiteBlock, SitePage } from '../types/builder';
import { CanvasBlock } from './CanvasBlock';

interface EditorCanvasProps {
  page: SitePage;
  globalBackground: string;
  globalFont: string;
  device: DevicePreview;
  selectedId: string | null;
  isPreviewMode: boolean;
  onSelect: (id: string | null) => void;
  onMove: (id: string, dir: 'up' | 'down') => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onQuickAdd: (type: BlockType) => void;
  onAddNested: (containerId: string, type: BlockType, columnIndex?: number) => void;
  onOpenTemplates: () => void;
}

export const EditorCanvas: React.FC<EditorCanvasProps> = ({
  page,
  globalBackground,
  globalFont,
  device,
  selectedId,
  isPreviewMode,
  onSelect,
  onMove,
  onDuplicate,
  onDelete,
  onQuickAdd,
  onAddNested,
  onOpenTemplates,
}) => {
  const { setNodeRef, isOver } = useDroppable({
    id: 'canvas-root-dropzone',
    data: { source: 'canvas-root' },
  });

  const frameWidthClass =
    device === 'mobile'
      ? 'max-w-[385px]'
      : device === 'tablet'
        ? 'max-w-[768px]'
        : 'max-w-[1160px]';

  const blockIds = page.blocks.map((b: SiteBlock) => b.id);

  return (
    <main
      onClick={() => onSelect(null)}
      className="relative flex-1 overflow-y-auto bg-[radial-gradient(circle_at_top,rgba(139,92,246,0.12),transparent_45%),radial-gradient(circle_at_bottom_right,rgba(34,211,238,0.08),transparent_40%)] p-3 sm:p-6 lg:p-8"
    >
      {/* Subtle canvas grid info bar */}
      <div className="mx-auto mb-3 flex items-center justify-between text-xs text-slate-400 max-w-[1160px]">
        <div className="flex items-center gap-2">
          <span>Sahifa:</span>
          <span className="font-medium text-slate-200">{page.name}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-slate-400">{page.blocks.length} ta blok</span>
        </div>
        <div className="font-mono text-slate-400">
          {device === 'desktop' ? 'Kompyuter (1160px)' : device === 'tablet' ? 'Planshet (768px)' : 'Telefon (385px)'}
        </div>
      </div>

      {/* Viewport Frame */}
      <div
        ref={setNodeRef}
        onClick={(e) => {
          e.stopPropagation();
          if (!isPreviewMode) onSelect(null);
        }}
        style={{
          backgroundColor: globalBackground || '#060916',
          fontFamily: globalFont || "'Plus Jakarta Sans', sans-serif",
        }}
        className={`mx-auto min-h-[72vh] w-full ${frameWidthClass} rounded-2xl border transition-all duration-200 shadow-2xl ${
          isOver
            ? 'border-cyan-400 ring-2 ring-cyan-400/30'
            : 'border-white/15'
        } p-4 sm:p-6`}
      >
        {page.blocks.length === 0 ? (
          <div className="flex min-h-[55vh] flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-slate-950/40 p-8 text-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600/30 to-cyan-500/30 border border-white/10 text-cyan-300">
              <Sparkles className="h-6 w-6" />
            </div>
            <h3 className="font-display text-lg font-semibold text-white">
              Sahifa hozircha bo‘sh
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-slate-400">
              Chap paneldan elementlarni sudrab tashlang yoki quyidagi tezkor tugmalar orqali sahifani boshlang.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onQuickAdd('hero');
                }}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-violet-600/20"
              >
                <Plus className="h-4 w-4" />
                <span>Hero bo‘limi qo‘shish</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenTemplates();
                }}
                className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-medium text-slate-200 hover:bg-white/10"
              >
                <LayoutTemplate className="h-4 w-4 text-violet-400" />
                <span>Shablondan boshlash</span>
              </button>
            </div>
          </div>
        ) : (
          <SortableContext items={blockIds} strategy={verticalListSortingStrategy}>
            <div className="space-y-2">
              {page.blocks.map((block) => (
                <CanvasBlock
                  key={block.id}
                  block={block}
                  selectedId={selectedId}
                  isPreviewMode={isPreviewMode}
                  onSelect={onSelect}
                  onMove={onMove}
                  onDuplicate={onDuplicate}
                  onDelete={onDelete}
                  onAddNested={onAddNested}
                />
              ))}
            </div>
          </SortableContext>
        )}
      </div>
    </main>
  );
};
