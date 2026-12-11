import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  FileArchive,
  FileJson,
  FileUp,
  Info,
  ShieldCheck,
  X,
} from 'lucide-react';
import { SiteProject } from '../types/builder';
import {
  downloadProjectZip,
  generateProjectExport,
  triggerFileDownload,
} from '../utils/exporter';
import {
  exportProjectJsonText,
  getProjectJsonFilename,
  parseImportedJsonFile,
} from '../utils/storage';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: SiteProject;
  onImportProject: (project: SiteProject) => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  project,
  onImportProject,
}) => {
  const [activeTab, setActiveTab] = useState<'html' | 'css' | 'js' | 'json'>('html');
  const [selectedPageIdx, setSelectedPageIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [zipBusy, setZipBusy] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const exportData = useMemo(() => generateProjectExport(project), [project]);

  if (!isOpen) return null;

  const activeHtmlPage =
    exportData.pages[selectedPageIdx] || exportData.pages[0];

  const jsonCode = exportProjectJsonText(project);

  const currentCode =
    activeTab === 'html'
      ? activeHtmlPage?.html || ''
      : activeTab === 'css'
        ? exportData.css
        : activeTab === 'js'
          ? exportData.js
          : jsonCode;

  const currentFilename =
    activeTab === 'html'
      ? activeHtmlPage?.filename || 'index.html'
      : activeTab === 'css'
        ? 'styles.css'
        : activeTab === 'js'
          ? 'script.js'
          : getProjectJsonFilename(project.name);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors in restricted frames
    }
  };

  const handleDownloadZip = async () => {
    if (!exportData.security.safe) return;
    setZipBusy(true);
    try {
      const blob = await downloadProjectZip(exportData);
      triggerFileDownload(blob, `${exportData.safeProjectSlug}.zip`, 'application/zip');
    } finally {
      setZipBusy(false);
    }
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    const res = await parseImportedJsonFile(file);
    if (!res.valid || !res.project) {
      setImportError(res.error || 'JSON faylini o‘qishda xatolik.');
      return;
    }
    onImportProject(res.project);
    onClose();
  };

  const sizeKb = (exportData.security.totalBytes / 1024).toFixed(1);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#090e20] shadow-2xl"
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-6 py-4">
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              Kodni eksport qilish va loyiha fayllari
            </h2>
            <p className="text-xs text-slate-400">
              Tartibli, mustaqil ishlaydigan HTML5, CSS3, JavaScript hamda loyiha JSON fayli
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportJson}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/10"
            >
              <FileUp className="h-4 w-4 text-cyan-400" />
              <span>JSON import</span>
            </button>

            <button
              type="button"
              disabled={!exportData.security.safe || zipBusy}
              onClick={handleDownloadZip}
              className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-violet-600/25 disabled:opacity-50"
            >
              <FileArchive className="h-4 w-4" />
              <span>{zipBusy ? 'Tayyorlanmoqda...' : 'ZIP yuklab olish'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Yopish"
              className="rounded-xl p-2 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Security Audit Banner */}
        <div className="border-b border-white/10 px-6 py-3 bg-slate-950/50">
          {exportData.security.safe ? (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-300">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>
                  Xavfsizlik tekshiruvi muvaffaqiyatli o‘tdi: zararli skriptlar va xavfli havolalar aniqlanmadi.
                </span>
              </div>
              <span className="font-mono text-slate-400 tabular-nums">
                {exportData.pages.length} sahifa · {sizeKb} KB / 5120 KB
              </span>
            </div>
          ) : (
            <div className="space-y-1 text-xs text-amber-300">
              <div className="flex items-center gap-2 font-semibold">
                <AlertTriangle className="h-4 w-4 text-amber-400" />
                <span>Eksport ogohlantirishlari:</span>
              </div>
              <ul className="list-disc pl-6 space-y-0.5">
                {exportData.security.warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          )}
          {importError && <p className="mt-2 text-xs text-rose-300">{importError}</p>}
        </div>

        {/* File tabs & actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-6 py-2.5 bg-slate-900/40">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'html', label: 'HTML' },
                { id: 'css', label: 'styles.css' },
                { id: 'js', label: 'script.js' },
                { id: 'json', label: 'Loyiha JSON' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  activeTab === t.id
                    ? 'bg-violet-600/40 text-cyan-200 ring-1 ring-cyan-400/40'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}

            {activeTab === 'html' && exportData.pages.length > 1 && (
              <select
                value={selectedPageIdx}
                onChange={(e) => setSelectedPageIdx(Number(e.target.value))}
                aria-label="Sahifani tanlash"
                className="ml-2 rounded-lg border border-white/15 bg-slate-950 px-2.5 py-1 text-xs text-cyan-200 outline-none"
              >
                {exportData.pages.map((p, idx) => (
                  <option key={p.id} value={idx}>
                    {p.filename} ({p.name})
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-200 hover:bg-white/10"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Nusxalandi' : 'Nusxalash'}</span>
            </button>
            <button
              type="button"
              onClick={() => triggerFileDownload(currentCode, currentFilename)}
              className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-200 hover:bg-white/10"
            >
              {activeTab === 'json' ? (
                <FileJson className="h-3.5 w-3.5 text-violet-400" />
              ) : (
                <Download className="h-3.5 w-3.5 text-cyan-400" />
              )}
              <span>{currentFilename} yuklash</span>
            </button>
          </div>
        </div>

        {/* Code viewer */}
        <div className="flex-1 overflow-auto bg-[#040712] p-5">
          <pre className="font-mono text-xs leading-relaxed text-slate-200 whitespace-pre">
            <code>{currentCode}</code>
          </pre>
        </div>

        {/* Honest Storage & Optional Cloud Sync Architecture Notice */}
        <div className="flex items-start gap-2.5 border-t border-white/10 bg-slate-950/70 px-6 py-3 text-xs text-slate-400">
          <Info className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
          <p>
            <span className="text-slate-200 font-medium">Saqlash holati:</span> Loyihangiz hozircha brauzeringizdagi lokal xotiraga avtomatik saqlanadi. Boshqa qurilmalarga o‘tkazish uchun JSON eksport/importdan foydalaning. Ko‘p qurilmali bulut sinxronizatsiyasi ixtiyoriy backend (masalan, Firebase yoki PostgreSQL API) ulanganda faollashadi.
          </p>
        </div>
      </div>
    </div>
  );
};
