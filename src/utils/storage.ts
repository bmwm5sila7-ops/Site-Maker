import { SiteProject } from '../types/builder';
import { MAX_JSON_IMPORT_BYTES, sanitizeFilename, validateProjectJson } from './security';

const STORAGE_KEY = 'site_maker_active_project_v1';

export function saveProjectToLocalStorage(project: SiteProject): { ok: boolean; error?: string } {
  try {
    const serialized = JSON.stringify(project);
    if (serialized.length > 4 * 1024 * 1024) {
      return { ok: false, error: 'Loyiha hajmi brauzer xotirasi chegarasidan katta.' };
    }
    localStorage.setItem(STORAGE_KEY, serialized);
    return { ok: true };
  } catch {
    return { ok: false, error: 'Lokal xotiraga saqlashda xatolik yuz berdi.' };
  }
}

export function loadProjectFromLocalStorage(): SiteProject | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const result = validateProjectJson(parsed);
    return result.valid && result.project ? result.project : null;
  } catch {
    return null;
  }
}

export function exportProjectJsonText(project: SiteProject): string {
  return JSON.stringify(project, null, 2);
}

export function getProjectJsonFilename(projectName: string): string {
  return `${sanitizeFilename(projectName, 'site-maker-loyiha')}.sitemaker.json`;
}

export async function parseImportedJsonFile(
  file: File
): Promise<{ valid: boolean; project?: SiteProject; error?: string }> {
  if (file.size > MAX_JSON_IMPORT_BYTES) {
    return { valid: false, error: 'JSON fayl hajmi 2 MB dan oshmasligi kerak.' };
  }
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    return validateProjectJson(parsed);
  } catch {
    return { valid: false, error: 'Fayl yaroqli JSON formatida emas.' };
  }
}
