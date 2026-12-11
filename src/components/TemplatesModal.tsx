import React, { useRef, useState } from 'react';
import { FileUp, LayoutTemplate, Sparkles, X } from 'lucide-react';
import { PROJECT_TEMPLATES, ProjectTemplate } from '../data/templates';
import { SiteProject } from '../types/builder';
import { parseImportedJsonFile } from '../utils/storage';

interface TemplatesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTemplate: (project: SiteProject) => void;
}

export const TemplatesModal: React.FC<TemplatesModalProps> = ({
  isOpen,
  onClose,
  onSelectTemplate,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleChoose = (template: ProjectTemplate) => {
    onSelectTemplate(template.createProject());
    onClose();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    const res = await parseImportedJsonFile(file);
    if (!res.valid || !res.project) {
      setImportError(res.error || 'Faylni ochib bo‘lmadi.');
      return;
    }
    onSelectTemplate(res.project);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[88vh] flex flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#090e20] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <LayoutTemplate className="h-5 w-5 text-cyan-400" />
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Tayyor shablonlar va loyihalar
              </h2>
              <p className="text-xs text-slate-400">
                Shablonlardan birini tanlang yoki saqlangan JSON loyihani yuklang
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 rounded-xl border border-cyan-400/35 bg-cyan-500/10 px-3 py-2 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20"
            >
              <FileUp className="h-4 w-4" />
              <span>JSON ochish</span>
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

        {importError && (
          <div className="mx-6 mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
            {importError}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 overflow-y-auto p-6">
          {PROJECT_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => handleChoose(tpl)}
              className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900/60 text-left transition hover:border-cyan-400/50 hover:bg-slate-900"
            >
              <div className="relative h-40 w-full overflow-hidden bg-gradient-to-br from-slate-900 via-[#0e152d] to-violet-950/60">
                {tpl.previewImage ? (
                  <img
                    src={tpl.previewImage}
                    alt={tpl.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <Sparkles className="h-9 w-9 text-violet-400/70" />
                  </div>
                )}
              </div>
              <div className="p-4">
                <div className="text-xs text-cyan-300 font-medium">{tpl.category}</div>
                <h3 className="mt-1 font-display text-base font-semibold text-white">
                  {tpl.name}
                </h3>
                <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                  {tpl.description}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
