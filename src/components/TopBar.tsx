import React, { useState } from 'react';
import {
  Check,
  Code2,
  ExternalLink,
  Eye,
  EyeOff,
  FilePlus2,
  Layers,
  LayoutTemplate,
  Monitor,
  Pencil,
  Redo2,
  Save,
  Smartphone,
  Tablet,
  Undo2,
} from 'lucide-react';
import { DevicePreview, SitePage } from '../types/builder';

interface TopBarProps {
  projectName: string;
  onRenameProject: (name: string) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onSave: () => void;
  lastSavedText: string;
  device: DevicePreview;
  onChangeDevice: (device: DevicePreview) => void;
  isPreviewMode: boolean;
  onTogglePreview: () => void;
  onOpenNewTab: () => void;
  onOpenExport: () => void;
  onOpenTemplates: () => void;
  onOpenPages: () => void;
  onNewProject: () => void;
  activePage: SitePage;
  pageCount: number;
}

export const TopBar: React.FC<TopBarProps> = ({
  projectName,
  onRenameProject,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onSave,
  lastSavedText,
  device,
  onChangeDevice,
  isPreviewMode,
  onTogglePreview,
  onOpenNewTab,
  onOpenExport,
  onOpenTemplates,
  onOpenPages,
  onNewProject,
  activePage,
  pageCount,
}) => {
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(projectName);

  const commitName = () => {
    const cleaned = draftName.trim();
    if (cleaned) {
      onRenameProject(cleaned);
    } else {
      setDraftName(projectName);
    }
    setEditingName(false);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#070b18]/85 backdrop-blur-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 px-3 py-2.5 lg:px-5">
        {/* Zone 1: Brand + Editable Project Name */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 text-white shadow-lg shadow-violet-500/20">
              <Code2 className="h-5 w-5" />
            </div>
            <span className="font-display text-base font-bold tracking-tight text-white whitespace-nowrap">
              Site Maker
            </span>
          </div>

          <span className="hidden sm:inline text-slate-600" aria-hidden="true">
            /
          </span>

          {editingName ? (
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                onBlur={commitName}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitName();
                  if (e.key === 'Escape') {
                    setDraftName(projectName);
                    setEditingName(false);
                  }
                }}
                autoFocus
                maxLength={60}
                aria-label="Loyiha nomi"
                className="w-40 sm:w-48 rounded-lg border border-cyan-400/50 bg-slate-900/90 px-2.5 py-1 text-sm text-white outline-none focus:ring-2 focus:ring-cyan-400/30"
              />
              <button
                type="button"
                onClick={commitName}
                className="rounded-lg p-1.5 text-cyan-400 hover:bg-white/5"
                title="Tasdiqlash"
              >
                <Check className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setDraftName(projectName);
                setEditingName(true);
              }}
              className="group flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-medium text-slate-200 hover:bg-white/5 transition-colors max-w-[180px] sm:max-w-[220px]"
              title="Loyiha nomini tahrirlash"
            >
              <span className="truncate">{projectName}</span>
              <Pencil className="h-3.5 w-3.5 text-slate-400 opacity-70 group-hover:opacity-100 shrink-0" />
            </button>
          )}
        </div>

        {/* Zone 2: History, Pages, Templates, Device Preview */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-xl border border-white/10 bg-slate-900/70 p-0.5">
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              title="Bekor qilish (Ctrl+Z)"
              aria-label="Bekor qilish"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 transition hover:bg-white/10 hover:text-white disabled:opacity-35 disabled:pointer-events-none"
            >
              <Undo2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              title="Qaytarish (Ctrl+Shift+Z)"
              aria-label="Qaytarish"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 transition hover:bg-white/10 hover:text-white disabled:opacity-35 disabled:pointer-events-none"
            >
              <Redo2 className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenPages}
            className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-violet-400/40 hover:bg-white/10 whitespace-nowrap shrink-0"
            title="Sahifalarni boshqarish"
          >
            <Layers className="h-3.5 w-3.5 text-cyan-400" />
            <span className="max-w-[110px] truncate">{activePage.name}</span>
            <span className="font-mono text-slate-400">({pageCount})</span>
          </button>

          <button
            type="button"
            onClick={onOpenTemplates}
            className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-violet-400/40 hover:bg-white/10 whitespace-nowrap shrink-0"
          >
            <LayoutTemplate className="h-3.5 w-3.5 text-violet-400" />
            <span>Shablonlar</span>
          </button>

          <button
            type="button"
            onClick={onNewProject}
            className="hidden md:flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-white/20 hover:bg-white/10 whitespace-nowrap shrink-0"
            title="Bo‘sh yangi loyiha yaratish"
          >
            <FilePlus2 className="h-3.5 w-3.5 text-slate-300" />
            <span>Yangi</span>
          </button>

          {/* Device switcher */}
          <div
            className="hidden sm:flex items-center rounded-xl border border-white/10 bg-slate-900/70 p-0.5"
            role="group"
            aria-label="Ekran o‘lchami"
          >
            <button
              type="button"
              onClick={() => onChangeDevice('desktop')}
              title="Kompyuter ko‘rinishi"
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
                device === 'desktop'
                  ? 'bg-violet-600/30 text-cyan-300 ring-1 ring-cyan-400/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Monitor className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onChangeDevice('tablet')}
              title="Planshet ko‘rinishi"
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
                device === 'tablet'
                  ? 'bg-violet-600/30 text-cyan-300 ring-1 ring-cyan-400/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Tablet className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onChangeDevice('mobile')}
              title="Telefon ko‘rinishi"
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
                device === 'mobile'
                  ? 'bg-violet-600/30 text-cyan-300 ring-1 ring-cyan-400/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Smartphone className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Zone 3: Save, Preview, Open Tab, Export */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onSave}
            title={`Saqlash (${lastSavedText})`}
            className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10 whitespace-nowrap shrink-0"
          >
            <Save className="h-3.5 w-3.5 text-cyan-400" />
            <span className="hidden xl:inline">Saqlash</span>
            <span className="hidden 2xl:inline text-slate-400 font-mono">· {lastSavedText}</span>
          </button>

          <button
            type="button"
            onClick={onTogglePreview}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition whitespace-nowrap shrink-0 ${
              isPreviewMode
                ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-200'
                : 'border-white/10 bg-slate-900/70 text-slate-200 hover:bg-white/10'
            }`}
          >
            {isPreviewMode ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            <span>{isPreviewMode ? 'Tahrir' : 'Ko‘rish'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenNewTab}
            title="Yangi tabda ochish"
            className="hidden sm:flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-900/70 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10 whitespace-nowrap shrink-0"
          >
            <ExternalLink className="h-3.5 w-3.5 text-slate-300" />
            <span className="hidden lg:inline">Yangi tab</span>
          </button>

          <button
            type="button"
            onClick={onOpenExport}
            className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-3.5 py-1.5 text-xs font-semibold text-white shadow-md shadow-violet-600/25 transition hover:opacity-95 whitespace-nowrap shrink-0"
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>Eksport</span>
          </button>
        </div>
      </div>
    </header>
  );
};
