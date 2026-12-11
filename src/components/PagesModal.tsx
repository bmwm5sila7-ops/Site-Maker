import React, { useState } from 'react';
import { Check, Copy, Layers, Plus, Trash2, X } from 'lucide-react';
import { SitePage } from '../types/builder';
import { sanitizeFilename } from '../utils/security';

interface PagesModalProps {
  isOpen: boolean;
  onClose: () => void;
  pages: SitePage[];
  activePageId: string;
  onSelectPage: (pageId: string) => void;
  onAddPage: (name: string) => void;
  onRenamePage: (pageId: string, name: string) => void;
  onDuplicatePage: (pageId: string) => void;
  onDeletePage: (pageId: string) => void;
}

export const PagesModal: React.FC<PagesModalProps> = ({
  isOpen,
  onClose,
  pages,
  activePageId,
  onSelectPage,
  onAddPage,
  onRenamePage,
  onDuplicatePage,
  onDeletePage,
}) => {
  const [newPageName, setNewPageName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  if (!isOpen) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newPageName.trim();
    if (!cleaned) return;
    onAddPage(cleaned);
    setNewPageName('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/15 bg-[#090e20] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Layers className="h-5 w-5 text-cyan-400" />
            <h2 className="font-display text-base font-bold text-white">
              Sahifalar boshqaruvi ({pages.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="rounded-xl p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <form onSubmit={handleCreate} className="flex gap-2">
            <input
              type="text"
              value={newPageName}
              onChange={(e) => setNewPageName(e.target.value)}
              placeholder="Yangi sahifa nomi (masalan: Xizmatlar)"
              maxLength={40}
              className="flex-1 rounded-xl border border-white/15 bg-slate-950/80 px-3.5 py-2 text-xs text-white placeholder:text-slate-500 outline-none focus:border-cyan-400/50"
            />
            <button
              type="submit"
              className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              <span>Qo‘shish</span>
            </button>
          </form>

          <div className="max-h-72 space-y-2 overflow-y-auto">
            {pages.map((page, index) => {
              const isActive = page.id === activePageId;
              const fileLabel =
                index === 0 || page.slug === 'index'
                  ? 'index.html'
                  : `${sanitizeFilename(page.slug)}.html`;

              return (
                <div
                  key={page.id}
                  className={`flex items-center justify-between gap-3 rounded-xl border p-3 transition ${
                    isActive
                      ? 'border-cyan-400/50 bg-cyan-500/10'
                      : 'border-white/10 bg-slate-900/60 hover:border-white/20'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    {editingId === page.id ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && editingName.trim()) {
                              onRenamePage(page.id, editingName.trim());
                              setEditingId(null);
                            }
                          }}
                          autoFocus
                          className="w-full rounded-lg border border-cyan-400/40 bg-slate-950 px-2.5 py-1 text-xs text-white outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (editingName.trim()) {
                              onRenamePage(page.id, editingName.trim());
                            }
                            setEditingId(null);
                          }}
                          className="rounded-lg p-1 text-cyan-300 hover:bg-white/10"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          onSelectPage(page.id);
                          onClose();
                        }}
                        className="w-full text-left"
                      >
                        <div className="text-sm font-medium text-white truncate">
                          {page.name}
                        </div>
                        <div className="mt-0.5 text-[11px] font-mono text-slate-400">
                          {fileLabel} · {page.blocks.length} ta blok
                        </div>
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(page.id);
                        setEditingName(page.name);
                      }}
                      className="rounded-lg px-2 py-1 text-xs text-slate-300 hover:bg-white/10"
                    >
                      Nomlash
                    </button>
                    <button
                      type="button"
                      onClick={() => onDuplicatePage(page.id)}
                      title="Sahifani nusxalash"
                      className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-cyan-300"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={pages.length <= 1}
                      onClick={() => onDeletePage(page.id)}
                      title="Sahifani o‘chirish"
                      className="rounded-lg p-1.5 text-slate-300 hover:bg-rose-500/20 hover:text-rose-300 disabled:opacity-30 disabled:pointer-events-none"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
