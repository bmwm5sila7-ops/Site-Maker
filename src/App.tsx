import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { Layers, PanelLeft, Sliders } from 'lucide-react';
import { EditorCanvas } from './components/EditorCanvas';
import { ExportModal } from './components/ExportModal';
import { InspectorPanel } from './components/InspectorPanel';
import { PagesModal } from './components/PagesModal';
import { PaletteSidebar } from './components/PaletteSidebar';
import { TemplatesModal } from './components/TemplatesModal';
import { TopBar } from './components/TopBar';
import { PALETTE_ITEMS, cloneBlock, createBlock, generateId } from './data/catalog';
import { PROJECT_TEMPLATES } from './data/templates';
import { useHistory } from './hooks/useHistory';
import { BlockType, DevicePreview, SiteBlock, SitePage, SiteProject } from './types/builder';
import {
  addChildToContainer,
  duplicateBlockInTree,
  findBlockById,
  moveBlockInTree,
  removeBlockFromTree,
  updateBlockInTree,
} from './utils/blockTree';
import { generateInlinePreviewHtml } from './utils/exporter';
import { sanitizeFilename } from './utils/security';
import { loadProjectFromLocalStorage, saveProjectToLocalStorage } from './utils/storage';

function getInitialProject(): SiteProject {
  const saved = loadProjectFromLocalStorage();
  if (saved) return saved;
  return PROJECT_TEMPLATES[0].createProject();
}

export default function App() {
  const {
    state: project,
    set: setProject,
    undo,
    redo,
    reset: resetHistory,
    canUndo,
    canRedo,
  } = useHistory<SiteProject>(getInitialProject);

  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [device, setDevice] = useState<DevicePreview>('desktop');
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [mobilePane, setMobilePane] = useState<'palette' | 'canvas' | 'inspector'>('canvas');

  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [pagesOpen, setPagesOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [lastSavedText, setLastSavedText] = useState('Saqlandi');
  const [activeDragLabel, setActiveDragLabel] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 8 } })
  );

  const activePage: SitePage = useMemo(() => {
    return (
      project.pages.find((p) => p.id === project.activePageId) || project.pages[0]
    );
  }, [project]);

  const selectedBlock: SiteBlock | null = useMemo(() => {
    return findBlockById(activePage.blocks, selectedBlockId);
  }, [activePage.blocks, selectedBlockId]);

  const updateActivePageBlocks = useCallback(
    (updater: (blocks: SiteBlock[]) => SiteBlock[]) => {
      setProject((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        pages: prev.pages.map((p) =>
          p.id === prev.activePageId ? { ...p, blocks: updater(p.blocks) } : p
        ),
      }));
    },
    [setProject]
  );

  // Auto-save to localStorage
  useEffect(() => {
    const timer = setTimeout(() => {
      const res = saveProjectToLocalStorage(project);
      if (res.ok) {
        const now = new Date();
        const hh = String(now.getHours()).padStart(2, '0');
        const mm = String(now.getMinutes()).padStart(2, '0');
        setLastSavedText(`${hh}:${mm}`);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [project]);

  const handleManualSave = useCallback(() => {
    const res = saveProjectToLocalStorage(project);
    if (res.ok) {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      setLastSavedText(`${hh}:${mm} saqlandi`);
    }
  }, [project]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const isMod = e.metaKey || e.ctrlKey;
      if (!isMod) return;

      if (e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if (
        (e.key.toLowerCase() === 'z' && e.shiftKey) ||
        e.key.toLowerCase() === 'y'
      ) {
        e.preventDefault();
        redo();
      } else if (e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleManualSave();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [undo, redo, handleManualSave]);

  const handleAddBlock = useCallback(
    (type: BlockType) => {
      const newBlock = createBlock(type);
      if (selectedBlock?.type === 'backgroundSection') {
        updateActivePageBlocks((blocks) =>
          addChildToContainer(blocks, selectedBlock.id, newBlock)
        );
      } else if (selectedBlock?.type === 'columns') {
        updateActivePageBlocks((blocks) =>
          addChildToContainer(blocks, selectedBlock.id, newBlock, 0)
        );
      } else {
        updateActivePageBlocks((blocks) => [...blocks, newBlock]);
      }
      setSelectedBlockId(newBlock.id);
      setMobilePane('canvas');
    },
    [selectedBlock, updateActivePageBlocks]
  );

  const handleAddNested = useCallback(
    (containerId: string, type: BlockType, columnIndex?: number) => {
      const newBlock = createBlock(type);
      updateActivePageBlocks((blocks) =>
        addChildToContainer(blocks, containerId, newBlock, columnIndex)
      );
      setSelectedBlockId(newBlock.id);
    },
    [updateActivePageBlocks]
  );

  const handleSelectBlock = useCallback((id: string | null) => {
    setSelectedBlockId(id);
  }, []);

  const handleUpdateBlock = useCallback(
    (id: string, updater: (b: SiteBlock) => SiteBlock) => {
      updateActivePageBlocks((blocks) => updateBlockInTree(blocks, id, updater));
    },
    [updateActivePageBlocks]
  );

  const handleMoveBlock = useCallback(
    (id: string, dir: 'up' | 'down') => {
      updateActivePageBlocks((blocks) => moveBlockInTree(blocks, id, dir));
    },
    [updateActivePageBlocks]
  );

  const handleDuplicateBlock = useCallback(
    (id: string) => {
      updateActivePageBlocks((blocks) => duplicateBlockInTree(blocks, id));
    },
    [updateActivePageBlocks]
  );

  const handleDeleteBlock = useCallback(
    (id: string) => {
      updateActivePageBlocks((blocks) => removeBlockFromTree(blocks, id));
      if (selectedBlockId === id) {
        setSelectedBlockId(null);
      }
    },
    [selectedBlockId, updateActivePageBlocks]
  );

  const handleDragStart = (event: DragStartEvent) => {
    const data = event.active.data.current as
      | { source?: string; blockType?: BlockType; blockId?: string }
      | undefined;
    if (data?.source === 'palette' && data.blockType) {
      const item = PALETTE_ITEMS.find((p) => p.type === data.blockType);
      setActiveDragLabel(item?.label || data.blockType);
    } else if (data?.source === 'canvas' && data.blockId) {
      const blk = findBlockById(activePage.blocks, data.blockId);
      setActiveDragLabel(blk?.label || 'Blok');
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveDragLabel(null);
    const { active, over } = event;
    if (!over) return;

    const activeData = active.data.current as
      | { source?: string; blockType?: BlockType; blockId?: string }
      | undefined;

    // 1. Dragged from left palette into canvas
    if (activeData?.source === 'palette' && activeData.blockType) {
      const newBlock = createBlock(activeData.blockType);
      updateActivePageBlocks((blocks) => {
        if (over.id === 'canvas-root-dropzone') {
          return [...blocks, newBlock];
        }
        const overIndex = blocks.findIndex((b) => b.id === over.id);
        if (overIndex === -1) return [...blocks, newBlock];
        const next = [...blocks];
        next.splice(overIndex + 1, 0, newBlock);
        return next;
      });
      setSelectedBlockId(newBlock.id);
      return;
    }

    // 2. Reordering top-level blocks on canvas
    if (active.id !== over.id) {
      updateActivePageBlocks((blocks) => {
        const oldIdx = blocks.findIndex((b) => b.id === active.id);
        const newIdx = blocks.findIndex((b) => b.id === over.id);
        if (oldIdx === -1 || newIdx === -1) return blocks;
        return arrayMove(blocks, oldIdx, newIdx);
      });
    }
  };

  const handleOpenInNewTab = () => {
    const html = generateInlinePreviewHtml(
      project,
      activePage,
      window.location.origin
    );
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  };

  const handleLoadProject = (nextProject: SiteProject) => {
    resetHistory(nextProject);
    setSelectedBlockId(null);
    setIsPreviewMode(false);
  };

  const handleNewBlankProject = () => {
    const blank = PROJECT_TEMPLATES.find((t) => t.id === 'blank-project');
    if (blank) {
      handleLoadProject(blank.createProject());
    }
  };

  // Multi-page handlers
  const handleAddPage = (name: string) => {
    const newId = generateId('page');
    const slug = sanitizeFilename(name, `page-${project.pages.length + 1}`);
    const newPage: SitePage = {
      id: newId,
      name,
      slug: slug === 'index' ? `page-${project.pages.length + 1}` : slug,
      title: `${project.name} — ${name}`,
      blocks: [],
    };
    setProject((prev) => ({
      ...prev,
      activePageId: newId,
      pages: [...prev.pages, newPage],
    }));
    setSelectedBlockId(null);
  };

  const handleRenamePage = (pageId: string, name: string) => {
    setProject((prev) => ({
      ...prev,
      pages: prev.pages.map((p, idx) =>
        p.id === pageId
          ? {
              ...p,
              name,
              slug: idx === 0 ? 'index' : sanitizeFilename(name, p.slug),
            }
          : p
      ),
    }));
  };

  const handleDuplicatePage = (pageId: string) => {
    const source = project.pages.find((p) => p.id === pageId);
    if (!source) return;
    const copyId = generateId('page');
    const copyPage: SitePage = {
      id: copyId,
      name: `${source.name} (nusxa)`,
      slug: sanitizeFilename(`${source.slug}-nusxa`, `page-${project.pages.length + 1}`),
      title: `${source.title} (nusxa)`,
      blocks: source.blocks.map(cloneBlock),
    };
    setProject((prev) => ({
      ...prev,
      activePageId: copyId,
      pages: [...prev.pages, copyPage],
    }));
    setSelectedBlockId(null);
  };

  const handleDeletePage = (pageId: string) => {
    if (project.pages.length <= 1) return;
    setProject((prev) => {
      const remaining = prev.pages.filter((p) => p.id !== pageId);
      const nextActive =
        prev.activePageId === pageId ? remaining[0].id : prev.activePageId;
      return {
        ...prev,
        activePageId: nextActive,
        pages: remaining,
      };
    });
    setSelectedBlockId(null);
  };

  const selectedContainerLabel =
    selectedBlock?.type === 'backgroundSection' || selectedBlock?.type === 'columns'
      ? selectedBlock.label
      : null;

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#050814] text-slate-100">
      <TopBar
        projectName={project.name}
        onRenameProject={(name) => setProject((prev) => ({ ...prev, name }))}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={undo}
        onRedo={redo}
        onSave={handleManualSave}
        lastSavedText={lastSavedText}
        device={device}
        onChangeDevice={setDevice}
        isPreviewMode={isPreviewMode}
        onTogglePreview={() => {
          setIsPreviewMode((v) => !v);
          setSelectedBlockId(null);
        }}
        onOpenNewTab={handleOpenInNewTab}
        onOpenExport={() => setExportOpen(true)}
        onOpenTemplates={() => setTemplatesOpen(true)}
        onOpenPages={() => setPagesOpen(true)}
        onNewProject={handleNewBlankProject}
        activePage={activePage}
        pageCount={project.pages.length}
      />

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex flex-1 min-h-0 overflow-hidden">
          {/* Left Panel: Element Palette */}
          {!isPreviewMode && (
            <div
              className={`${
                mobilePane === 'palette' ? 'flex w-full' : 'hidden'
              } lg:flex lg:w-[280px] lg:shrink-0 h-full`}
            >
              <div className="w-full h-full">
                <PaletteSidebar
                  onAddBlock={handleAddBlock}
                  selectedContainerLabel={selectedContainerLabel}
                />
              </div>
            </div>
          )}

          {/* Center Canvas */}
          <div
            className={`${
              mobilePane === 'canvas' || isPreviewMode ? 'flex' : 'hidden'
            } lg:flex flex-1 min-w-0 h-full`}
          >
            <EditorCanvas
              page={activePage}
              globalBackground={project.globalSettings.backgroundColor}
              globalFont={project.globalSettings.fontFamily}
              device={device}
              selectedId={selectedBlockId}
              isPreviewMode={isPreviewMode}
              onSelect={handleSelectBlock}
              onMove={handleMoveBlock}
              onDuplicate={handleDuplicateBlock}
              onDelete={handleDeleteBlock}
              onQuickAdd={handleAddBlock}
              onAddNested={handleAddNested}
              onOpenTemplates={() => setTemplatesOpen(true)}
            />
          </div>

          {/* Right Panel: Inspector */}
          {!isPreviewMode && (
            <div
              className={`${
                mobilePane === 'inspector' ? 'flex w-full' : 'hidden'
              } lg:flex lg:w-[320px] lg:shrink-0 h-full`}
            >
              <div className="w-full h-full">
                <InspectorPanel
                  selectedBlock={selectedBlock}
                  activePage={activePage}
                  globalBackground={project.globalSettings.backgroundColor}
                  globalFont={project.globalSettings.fontFamily}
                  onUpdateBlock={handleUpdateBlock}
                  onMoveBlock={handleMoveBlock}
                  onDuplicateBlock={handleDuplicateBlock}
                  onDeleteBlock={handleDeleteBlock}
                  onUpdateGlobal={(patch) =>
                    setProject((prev) => ({
                      ...prev,
                      globalSettings: { ...prev.globalSettings, ...patch },
                    }))
                  }
                  onUpdatePageMeta={(pageId, patch) =>
                    setProject((prev) => ({
                      ...prev,
                      pages: prev.pages.map((p) =>
                        p.id === pageId ? { ...p, ...patch } : p
                      ),
                    }))
                  }
                />
              </div>
            </div>
          )}
        </div>

        <DragOverlay>
          {activeDragLabel ? (
            <div className="rounded-xl border border-cyan-400/60 bg-slate-900/95 px-4 py-2 text-xs font-semibold text-cyan-200 shadow-2xl backdrop-blur-md">
              {activeDragLabel}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Mobile Compact Zone Switcher (<lg) */}
      {!isPreviewMode && (
        <nav
          aria-label="Mobil boshqaruv paneli"
          className="grid grid-cols-3 border-t border-white/10 bg-[#070b18]/95 backdrop-blur-xl lg:hidden"
        >
          <button
            type="button"
            onClick={() => setMobilePane('palette')}
            className={`flex min-h-[48px] items-center justify-center gap-1.5 text-xs font-medium transition ${
              mobilePane === 'palette' ? 'text-cyan-300 bg-white/5' : 'text-slate-400'
            }`}
          >
            <PanelLeft className="h-4 w-4" />
            <span>Elementlar</span>
          </button>
          <button
            type="button"
            onClick={() => setMobilePane('canvas')}
            className={`flex min-h-[48px] items-center justify-center gap-1.5 text-xs font-medium transition ${
              mobilePane === 'canvas' ? 'text-cyan-300 bg-white/5' : 'text-slate-400'
            }`}
          >
            <Layers className="h-4 w-4" />
            <span>Muharrir</span>
          </button>
          <button
            type="button"
            onClick={() => setMobilePane('inspector')}
            className={`flex min-h-[48px] items-center justify-center gap-1.5 text-xs font-medium transition ${
              mobilePane === 'inspector' ? 'text-cyan-300 bg-white/5' : 'text-slate-400'
            }`}
          >
            <Sliders className="h-4 w-4" />
            <span>Sozlamalar</span>
          </button>
        </nav>
      )}

      <TemplatesModal
        isOpen={templatesOpen}
        onClose={() => setTemplatesOpen(false)}
        onSelectTemplate={handleLoadProject}
      />

      <PagesModal
        isOpen={pagesOpen}
        onClose={() => setPagesOpen(false)}
        pages={project.pages}
        activePageId={project.activePageId}
        onSelectPage={(id) => {
          setProject((prev) => ({ ...prev, activePageId: id }));
          setSelectedBlockId(null);
        }}
        onAddPage={handleAddPage}
        onRenamePage={handleRenamePage}
        onDuplicatePage={handleDuplicatePage}
        onDeletePage={handleDeletePage}
      />

      <ExportModal
        isOpen={exportOpen}
        onClose={() => setExportOpen(false)}
        project={project}
        onImportProject={handleLoadProject}
      />
    </div>
  );
}
