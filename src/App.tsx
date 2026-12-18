import { Image, LayoutGrid, Palette, Printer } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { PhotosTab } from './components/PhotosTab';
import { PreviewStage, type PreviewViewMode } from './components/PreviewStage';
import { PrintExportTab } from './components/PrintExportTab';
import { SizeGridTab } from './components/SizeGridTab';
import { ThemeBackTab } from './components/ThemeBackTab';
import { TopBar } from './components/TopBar';
import { createDemoProject } from './data/demoProject';
import { preloadProjectImages, type ImageCache } from './engine/cardRenderer';
import {
  downloadProjectJson,
  loadSavedProject,
  parseProjectJsonFile,
  saveProject,
} from './storage/projectStore';
import type { CardPhotoItem, CardProject } from './types';
import { processPhotoFile } from './utils/imageLoader';
import {
  exportDuplexPdf,
  exportSingleCardPng,
  exportSplitBackPdf,
  exportSplitFrontPdf,
  formatExportDpiLabel,
  getExportDpis,
  renderPrintPagesDataUrls,
} from './utils/pdfExporter';

type SidebarTab = 'photos' | 'size-grid' | 'theme-back' | 'print';

export function App() {
  const [project, setProject] = useState<CardProject>(() =>
    createDemoProject()
  );
  const [loadedFromStore, setLoadedFromStore] = useState(false);
  const [activeTab, setActiveTab] = useState<SidebarTab>('photos');
  const [viewMode, setViewMode] = useState<PreviewViewMode>('side-by-side');
  const [selectedSlotIndex, setSelectedSlotIndex] = useState<number | null>(
    null
  );
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');
  const [importing, setImporting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [imageVersion, setImageVersion] = useState(0);
  const [printPages, setPrintPages] = useState<
    Array<{ label: string; dataUrl: string; widthIn: number; heightIn: number }>
  >([]);

  const imageCacheRef = useRef<ImageCache>(new Map());
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3400);
  }, []);

  // Load saved IndexedDB project once on mount
  useEffect(() => {
    let active = true;
    loadSavedProject().then((loaded) => {
      if (!active) return;
      setProject(loaded);
      setLoadedFromStore(true);
    });
    return () => {
      active = false;
    };
  }, []);

  // Preload images into cache whenever project items change
  useEffect(() => {
    let active = true;
    preloadProjectImages(project, imageCacheRef.current).then(() => {
      if (active) setImageVersion((v) => v + 1);
    });
    return () => {
      active = false;
    };
  }, [project.items]);

  // Debounced auto-save to IndexedDB
  useEffect(() => {
    if (!loadedFromStore) return;
    setSaveStatus('saving');
    const timer = window.setTimeout(() => {
      saveProject(project).then(() => setSaveStatus('saved'));
    }, 350);
    return () => window.clearTimeout(timer);
  }, [project, loadedFromStore]);

  const updateProject = useCallback((patch: Partial<CardProject>) => {
    setProject((prev) => ({
      ...prev,
      ...patch,
      updatedAt: Date.now(),
    }));
  }, []);

  const updateItem = useCallback(
    (photoIndex: number, patch: Partial<CardPhotoItem>) => {
      setProject((prev) => {
        const nextItems = [...prev.items];
        if (!nextItems[photoIndex]) return prev;
        nextItems[photoIndex] = { ...nextItems[photoIndex], ...patch };
        return {
          ...prev,
          isDemo: false,
          items: nextItems,
          updatedAt: Date.now(),
        };
      });
    },
    []
  );

  const swapItems = useCallback((indexA: number, indexB: number) => {
    setProject((prev) => {
      if (
        indexA < 0 ||
        indexB < 0 ||
        indexA >= prev.items.length ||
        indexB >= prev.items.length
      ) {
        return prev;
      }
      const nextItems = [...prev.items];
      const temp = nextItems[indexA];
      nextItems[indexA] = nextItems[indexB];
      nextItems[indexB] = temp;
      return {
        ...prev,
        isDemo: false,
        items: nextItems,
        updatedAt: Date.now(),
      };
    });
    showToast('Swapped photos & moved linked captions');
  }, [showToast]);

  const removeItem = useCallback((photoIndex: number) => {
    setProject((prev) => {
      const nextItems = prev.items.filter((_, idx) => idx !== photoIndex);
      return {
        ...prev,
        isDemo: false,
        items: nextItems,
        updatedAt: Date.now(),
      };
    });
  }, []);

  const handleUploadFiles = useCallback(
    async (files: FileList | File[], targetPhotoIndex?: number) => {
      const fileArr = Array.from(files);
      if (fileArr.length === 0) return;

      setImporting(true);
      try {
        const baseIdx = project.isDemo ? 0 : project.items.length;
        const converted = await Promise.all(
          fileArr.map((file, idx) =>
            processPhotoFile(file, baseIdx + idx + 1)
          )
        );

        setProject((prev) => {
          // If still showing demo items and uploading multiple fresh photos, replace demo cleanly
          const startingItems = prev.isDemo && targetPhotoIndex === undefined
            ? []
            : [...prev.items];

          if (targetPhotoIndex !== undefined) {
            const existing = startingItems[targetPhotoIndex];
            const firstNew = converted[0];
            if (existing) {
              // Preserve existing label/caption if user had already written one when replacing
              firstNew.label = existing.label || firstNew.label;
              firstNew.caption = existing.caption;
            }
            startingItems[targetPhotoIndex] = firstNew;
            for (let i = 1; i < converted.length; i++) {
              startingItems.push(converted[i]);
            }
          } else {
            startingItems.push(...converted);
          }

          return {
            ...prev,
            isDemo: false,
            items: startingItems,
            updatedAt: Date.now(),
          };
        });

        showToast(
          `Added ${converted.length} photo${converted.length > 1 ? 's' : ''}`
        );
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to load photo';
        showToast(msg);
      } finally {
        setImporting(false);
      }
    },
    [project.isDemo, project.items.length, showToast]
  );

  const handleClearDemo = useCallback(() => {
    setProject((prev) => ({
      ...prev,
      isDemo: false,
      items: [],
      updatedAt: Date.now(),
    }));
    setSelectedSlotIndex(null);
    showToast('Cleared sample photos — drop your own photos anytime');
  }, [showToast]);

  const handleLoadDemo = useCallback(() => {
    setProject(createDemoProject());
    setSelectedSlotIndex(null);
    showToast('Loaded 9-photo holiday sample insert');
  }, [showToast]);

  const handleImportJson = useCallback(
    async (file: File) => {
      try {
        const parsed = await parseProjectJsonFile(file);
        setProject(parsed);
        setSelectedSlotIndex(null);
        showToast('Restored project from JSON backup');
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : 'Invalid JSON backup file'
        );
      }
    },
    [showToast]
  );

  const runExport = useCallback(
    async (fn: () => Promise<void>, successMessage: string) => {
      setExporting(true);
      try {
        await fn();
        showToast(successMessage);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Export failed');
      } finally {
        setExporting(false);
      }
    },
    [showToast]
  );

  const exportDpiLabel = formatExportDpiLabel(project.printConfig);

  const handlePrimaryPdfExport = useCallback(() => {
    const label = formatExportDpiLabel(project.printConfig);
    if (project.printConfig.workflow === 'home-split') {
      void runExport(async () => {
        await exportSplitFrontPdf(project, imageCacheRef.current);
        await exportSplitBackPdf(project, imageCacheRef.current);
      }, `Downloaded Front & Back ${label} PDFs`);
    } else {
      void runExport(
        () => exportDuplexPdf(project, imageCacheRef.current),
        `Downloaded 2-Page ${label} Duplex PDF`
      );
    }
  }, [project, runExport]);

  const handleBrowserPrint = useCallback(() => {
    void runExport(async () => {
      const pages = await renderPrintPagesDataUrls(
        project,
        imageCacheRef.current,
        true,
        true
      );
      setPrintPages(pages);
      window.setTimeout(() => {
        window.print();
      }, 150);
    }, 'Opening browser print dialog at 100% scale');
  }, [project, runExport]);

  const handleStageSelectSlot = useCallback((slotIndex: number | null) => {
    setSelectedSlotIndex(slotIndex);
    if (slotIndex !== null) {
      setActiveTab('photos');
    }
  }, []);

  return (
    <>
      <div className="studio-shell">
        <TopBar
          title={project.title}
          isDemo={project.isDemo}
          saveStatus={saveStatus}
          exporting={exporting}
          exportDpiLabel={exportDpiLabel}
          onChangeTitle={(title) => updateProject({ title })}
          onLoadDemo={handleLoadDemo}
          onClearPhotos={handleClearDemo}
          onExportJson={() => {
            downloadProjectJson(project);
            showToast('Downloaded JSON project backup');
          }}
          onImportJson={handleImportJson}
          onPrimaryPdfExport={handlePrimaryPdfExport}
        />

        <div className="workspace">
          <aside className="sidebar">
            <nav className="sidebar-tabs" aria-label="Studio controls">
              <button
                type="button"
                className={`tab-btn ${activeTab === 'photos' ? 'active' : ''}`}
                onClick={() => setActiveTab('photos')}
              >
                <Image size={16} />
                Photos
              </button>
              <button
                type="button"
                className={`tab-btn ${activeTab === 'size-grid' ? 'active' : ''}`}
                onClick={() => setActiveTab('size-grid')}
              >
                <LayoutGrid size={16} />
                Size &amp; Grid
              </button>
              <button
                type="button"
                className={`tab-btn ${activeTab === 'theme-back' ? 'active' : ''}`}
                onClick={() => setActiveTab('theme-back')}
              >
                <Palette size={16} />
                Theme &amp; Back
              </button>
              <button
                type="button"
                className={`tab-btn ${activeTab === 'print' ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab('print');
                  setViewMode('sheet');
                }}
              >
                <Printer size={16} />
                Print
              </button>
            </nav>

            <div className="sidebar-scroll">
              {activeTab === 'photos' && (
                <PhotosTab
                  project={project}
                  selectedSlotIndex={selectedSlotIndex}
                  importing={importing}
                  onSelectSlot={setSelectedSlotIndex}
                  onUploadFiles={handleUploadFiles}
                  onUpdateItem={updateItem}
                  onSwapItems={swapItems}
                  onRemoveItem={removeItem}
                  onUpdateProject={updateProject}
                  onClearDemo={handleClearDemo}
                />
              )}

              {activeTab === 'size-grid' && (
                <SizeGridTab project={project} onUpdate={updateProject} />
              )}

              {activeTab === 'theme-back' && (
                <ThemeBackTab project={project} onUpdate={updateProject} />
              )}

              {activeTab === 'print' && (
                <PrintExportTab
                  project={project}
                  exporting={exporting}
                  onUpdateProject={updateProject}
                  onExportDuplexPdf={() =>
                    runExport(
                      () => exportDuplexPdf(project, imageCacheRef.current),
                      `Downloaded 2-Page ${exportDpiLabel} Duplex PDF`
                    )
                  }
                  onExportSplitFrontPdf={() =>
                    runExport(
                      () => exportSplitFrontPdf(project, imageCacheRef.current),
                      `Downloaded Front Photo Sheet (${getExportDpis(project.printConfig).frontDpi} DPI)`
                    )
                  }
                  onExportSplitBackPdf={() =>
                    runExport(
                      () => exportSplitBackPdf(project, imageCacheRef.current),
                      `Downloaded Back Caption Sheet (${getExportDpis(project.printConfig).backDpi} DPI)`
                    )
                  }
                  onExportCardPng={(side) => {
                    const { frontDpi, backDpi } = getExportDpis(
                      project.printConfig
                    );
                    const dpi = side === 'front' ? frontDpi : backDpi;
                    return runExport(
                      () =>
                        exportSingleCardPng(
                          project,
                          imageCacheRef.current,
                          side
                        ),
                      `Downloaded ${dpi} DPI ${side} PNG`
                    );
                  }}
                  onBrowserPrint={handleBrowserPrint}
                />
              )}
            </div>
          </aside>

          <PreviewStage
            project={project}
            imageCache={imageCacheRef.current}
            imageVersion={imageVersion}
            viewMode={viewMode}
            selectedSlotIndex={selectedSlotIndex}
            onChangeViewMode={setViewMode}
            onSelectSlot={handleStageSelectSlot}
            onUpdateItem={updateItem}
            onUploadFiles={handleUploadFiles}
          />
        </div>
      </div>

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}

      <div className="print-only-container" aria-hidden="true">
        {printPages.map((pg) => (
          <img
            key={pg.label}
            src={pg.dataUrl}
            alt={pg.label}
            className="print-page-sheet"
            style={{
              width: `${pg.widthIn}in`,
              height: `${pg.heightIn}in`,
            }}
          />
        ))}
      </div>
    </>
  );
}

export default App;
