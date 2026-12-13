import {
  Columns2,
  Eye,
  FileSpreadsheet,
  FlipHorizontal2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { getCardTrimDimensionsIn } from '../data/presets';
import {
  renderCardBack,
  renderCardFront,
  type ImageCache,
} from '../engine/cardRenderer';
import { computeCardLayout, hitTestCell } from '../engine/gridLayout';
import {
  computeSheetImposition,
  renderSheetPage,
} from '../engine/sheetComposer';
import type { CardPhotoItem, CardProject } from '../types';
import { getHomeSplitBackProject } from '../utils/pdfExporter';

export type PreviewViewMode = 'front' | 'back' | 'side-by-side' | 'sheet';

interface PreviewStageProps {
  project: CardProject;
  imageCache: ImageCache;
  imageVersion: number;
  viewMode: PreviewViewMode;
  selectedSlotIndex: number | null;
  onChangeViewMode: (mode: PreviewViewMode) => void;
  onSelectSlot: (slotIndex: number | null) => void;
  onUpdateItem: (photoIndex: number, patch: Partial<CardPhotoItem>) => void;
  onUploadFiles: (files: FileList | File[], targetPhotoIndex?: number) => void;
}

const PREVIEW_DPI = 150;
const SHEET_PREVIEW_DPI = 96;

function screenDeltaToLocal(
  dx: number,
  dy: number,
  rotation: 0 | 90 | 180 | 270
): { lx: number; ly: number } {
  if (rotation === 90) return { lx: dy, ly: -dx };
  if (rotation === 180) return { lx: -dx, ly: -dy };
  if (rotation === 270) return { lx: -dy, ly: dx };
  return { lx: dx, ly: dy };
}

export function PreviewStage({
  project,
  imageCache,
  imageVersion,
  viewMode,
  selectedSlotIndex,
  onChangeViewMode,
  onSelectSlot,
  onUpdateItem,
  onUploadFiles,
}: PreviewStageProps) {
  const frontCanvasRef = useRef<HTMLCanvasElement>(null);
  const backCanvasRef = useRef<HTMLCanvasElement>(null);
  const sheetFrontCanvasRef = useRef<HTMLCanvasElement>(null);
  const sheetBackCanvasRef = useRef<HTMLCanvasElement>(null);
  const stageAreaRef = useRef<HTMLDivElement>(null);

  const [sheetSubView, setSheetSubView] = useState<'both' | 'front' | 'back'>(
    'both'
  );
  const [draggingPan, setDraggingPan] = useState(false);
  const [stageSize, setStageSize] = useState({ width: 820, height: 560 });

  useEffect(() => {
    const el = stageAreaRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageSize({ width: rect.width, height: rect.height });
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const panSessionRef = useRef<{
    photoIdx: number;
    startClientX: number;
    startClientY: number;
    startPanX: number;
    startPanY: number;
    rotation: 0 | 90 | 180 | 270;
    zoom: number;
    slotWIn: number;
    slotHIn: number;
    moved: boolean;
  } | null>(null);

  const { widthIn: cardW, heightIn: cardH } = getCardTrimDimensionsIn(project);
  const layout = computeCardLayout(project);
  const plan = computeSheetImposition(project);
  const backPlanProject =
    project.printConfig.workflow === 'home-split'
      ? getHomeSplitBackProject(project)
      : project;
  const backPlan = computeSheetImposition(backPlanProject);

  // Render Front Card Canvas
  useEffect(() => {
    if (viewMode !== 'front' && viewMode !== 'side-by-side') return;
    const canvas = frontCanvasRef.current;
    if (!canvas) return;
    const wPx = Math.round(cardW * PREVIEW_DPI);
    const hPx = Math.round(cardH * PREVIEW_DPI);
    if (canvas.width !== wPx) canvas.width = wPx;
    if (canvas.height !== hPx) canvas.height = hPx;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.clearRect(0, 0, wPx, hPx);
    renderCardFront(ctx, project, imageCache, PREVIEW_DPI, {
      selectedSlotIndex,
      layout,
    });
  }, [project, imageCache, imageVersion, viewMode, selectedSlotIndex, cardW, cardH, layout]);

  // Render Back Card Canvas
  useEffect(() => {
    if (viewMode !== 'back' && viewMode !== 'side-by-side') return;
    const canvas = backCanvasRef.current;
    if (!canvas) return;
    const wPx = Math.round(cardW * PREVIEW_DPI);
    const hPx = Math.round(cardH * PREVIEW_DPI);
    if (canvas.width !== wPx) canvas.width = wPx;
    if (canvas.height !== hPx) canvas.height = hPx;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.clearRect(0, 0, wPx, hPx);
    renderCardBack(ctx, project, imageCache, PREVIEW_DPI, { layout });
  }, [project, imageCache, imageVersion, viewMode, cardW, cardH, layout]);

  // Render Print Sheet Canvases
  useEffect(() => {
    if (viewMode !== 'sheet') return;

    if (sheetSubView === 'both' || sheetSubView === 'front') {
      const fCanvas = sheetFrontCanvasRef.current;
      if (fCanvas) {
        const fw = Math.round(plan.sheetWidthIn * SHEET_PREVIEW_DPI);
        const fh = Math.round(plan.sheetHeightIn * SHEET_PREVIEW_DPI);
        if (fCanvas.width !== fw) fCanvas.width = fw;
        if (fCanvas.height !== fh) fCanvas.height = fh;
        const fctx = fCanvas.getContext('2d');
        if (fctx) {
          fctx.imageSmoothingEnabled = true;
          fctx.imageSmoothingQuality = 'high';
          renderSheetPage(
            fctx,
            project,
            imageCache,
            'front',
            SHEET_PREVIEW_DPI,
            plan
          );
        }
      }
    }

    if (sheetSubView === 'both' || sheetSubView === 'back') {
      const bCanvas = sheetBackCanvasRef.current;
      if (bCanvas) {
        const bw = Math.round(backPlan.sheetWidthIn * SHEET_PREVIEW_DPI);
        const bh = Math.round(backPlan.sheetHeightIn * SHEET_PREVIEW_DPI);
        if (bCanvas.width !== bw) bCanvas.width = bw;
        if (bCanvas.height !== bh) bCanvas.height = bh;
        const bctx = bCanvas.getContext('2d');
        if (bctx) {
          bctx.imageSmoothingEnabled = true;
          bctx.imageSmoothingQuality = 'high';
          renderSheetPage(
            bctx,
            backPlanProject,
            imageCache,
            'back',
            SHEET_PREVIEW_DPI,
            backPlan
          );
        }
      }
    }
  }, [
    project,
    backPlanProject,
    imageCache,
    imageVersion,
    viewMode,
    sheetSubView,
    plan,
    backPlan,
  ]);

  const canvasClientToCardInches = (
    clientX: number,
    clientY: number
  ): { xIn: number; yIn: number } | null => {
    const canvas = frontCanvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    return {
      xIn: ((clientX - rect.left) / rect.width) * cardW,
      yIn: ((clientY - rect.top) / rect.height) * cardH,
    };
  };

  const handleFrontPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = canvasClientToCardInches(e.clientX, e.clientY);
    if (!pt) return;
    const cell = hitTestCell(layout, pt.xIn, pt.yIn);
    if (!cell) {
      onSelectSlot(null);
      return;
    }

    onSelectSlot(cell.slotIndex);
    if (cell.isGreetingTile || cell.photoIndex === null) return;
    const item = project.items[cell.photoIndex];
    if (!item) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    setDraggingPan(true);
    panSessionRef.current = {
      photoIdx: cell.photoIndex,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startPanX: item.panX,
      startPanY: item.panY,
      rotation: item.rotation,
      zoom: item.zoom,
      slotWIn: cell.wIn,
      slotHIn: cell.hIn,
      moved: false,
    };
  };

  const handleFrontPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const sess = panSessionRef.current;
    const canvas = frontCanvasRef.current;
    if (!sess || !canvas) return;
    const dx = e.clientX - sess.startClientX;
    const dy = e.clientY - sess.startClientY;
    if (Math.hypot(dx, dy) > 2) sess.moved = true;

    const rect = canvas.getBoundingClientRect();
    const pxPerIn = rect.width / cardW;
    const { lx, ly } = screenDeltaToLocal(dx, dy, sess.rotation);

    const sensitivity = 1 / Math.max(24, sess.slotWIn * pxPerIn * 0.45 * sess.zoom);
    const nextPanX = Math.max(-1, Math.min(1, sess.startPanX + lx * sensitivity));
    const nextPanY = Math.max(-1, Math.min(1, sess.startPanY + ly * sensitivity));

    onUpdateItem(sess.photoIdx, { panX: nextPanX, panY: nextPanY });
  };

  const handleFrontPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (panSessionRef.current) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      panSessionRef.current = null;
      setDraggingPan(false);
    }
  };

  const handleFrontWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    const pt = canvasClientToCardInches(e.clientX, e.clientY);
    if (!pt) return;
    const cell = hitTestCell(layout, pt.xIn, pt.yIn);
    if (!cell || cell.isGreetingTile || cell.photoIndex === null) return;
    const item = project.items[cell.photoIndex];
    if (!item) return;

    const delta = e.deltaY < 0 ? 0.1 : -0.1;
    const nextZoom = Math.max(1, Math.min(3, Number((item.zoom + delta).toFixed(2))));
    if (nextZoom !== item.zoom) {
      onSelectSlot(cell.slotIndex);
      onUpdateItem(cell.photoIndex, { zoom: nextZoom });
    }
  };

  const handleFrontDrop = (e: React.DragEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (!e.dataTransfer.files?.length) return;
    const pt = canvasClientToCardInches(e.clientX, e.clientY);
    const cell = pt ? hitTestCell(layout, pt.xIn, pt.yIn) : null;
    if (cell && !cell.isGreetingTile && cell.photoIndex !== null) {
      onUploadFiles(e.dataTransfer.files, cell.photoIndex);
      onSelectSlot(cell.slotIndex);
    } else {
      onUploadFiles(e.dataTransfer.files);
    }
  };

  // Fit cards cleanly within measured stage viewport without vertical clipping
  const cardAspect = cardW / cardH;
  const availH = Math.max(240, stageSize.height - 82);
  const availCardW =
    viewMode === 'side-by-side'
      ? Math.max(200, (stageSize.width - 88) / 2)
      : Math.max(260, stageSize.width - 64);
  const cardDisplayW = Math.min(
    availCardW,
    availH * cardAspect,
    viewMode === 'side-by-side' ? 430 : 540
  );

  const availSheetW =
    sheetSubView === 'both'
      ? Math.max(200, (stageSize.width - 88) / 2)
      : Math.max(260, stageSize.width - 64);
  const sheetFrontDisplayW = Math.min(
    availSheetW,
    availH * (plan.sheetWidthIn / plan.sheetHeightIn),
    540
  );
  const sheetBackDisplayW = Math.min(
    availSheetW,
    availH * (backPlan.sheetWidthIn / backPlan.sheetHeightIn),
    540
  );

  const selectedCell =
    selectedSlotIndex !== null
      ? layout.cells.find((c) => c.slotIndex === selectedSlotIndex)
      : undefined;
  const selectedItem =
    selectedCell && !selectedCell.isGreetingTile && selectedCell.photoIndex !== null
      ? project.items[selectedCell.photoIndex]
      : undefined;

  return (
    <main className="stage">
      <div className="stage-toolbar">
        <div className="view-tabs" role="tablist" aria-label="Preview modes">
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'front'}
            className={`view-tab ${viewMode === 'front' ? 'active' : ''}`}
            onClick={() => onChangeViewMode('front')}
          >
            <Eye size={14} />
            Front
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'back'}
            className={`view-tab ${viewMode === 'back' ? 'active' : ''}`}
            onClick={() => onChangeViewMode('back')}
          >
            <FlipHorizontal2 size={14} />
            Back (Captions)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'side-by-side'}
            className={`view-tab ${viewMode === 'side-by-side' ? 'active' : ''}`}
            onClick={() => onChangeViewMode('side-by-side')}
          >
            <Columns2 size={14} />
            Side-by-Side
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'sheet'}
            className={`view-tab ${viewMode === 'sheet' ? 'active' : ''}`}
            onClick={() => onChangeViewMode('sheet')}
          >
            <FileSpreadsheet size={14} />
            Print Sheet ({plan.actualNUp})
          </button>
        </div>

        <div className="stage-meta">
          <span className="stage-chip">
            {cardW.toFixed(2).replace(/\.00$/, '')}&quot; ×{' '}
            {cardH.toFixed(2).replace(/\.00$/, '')}&quot;
          </span>

          {viewMode === 'sheet' && (
            <div className="pill-group">
              {(['both', 'front', 'back'] as const).map((sub) => (
                <button
                  key={sub}
                  type="button"
                  className={`pill-btn ${sheetSubView === sub ? 'active' : ''}`}
                  onClick={() => setSheetSubView(sub)}
                >
                  {sub === 'both'
                    ? 'Both Pages'
                    : sub === 'front'
                      ? 'Page 1 Fronts'
                      : 'Page 2 Backs'}
                </button>
              ))}
            </div>
          )}

          {selectedItem &&
            selectedCell?.photoIndex !== null &&
            (viewMode === 'front' || viewMode === 'side-by-side') && (
              <div className="pill-group">
                <button
                  type="button"
                  className="pill-btn"
                  title="Zoom out"
                  onClick={() =>
                    onUpdateItem(selectedCell!.photoIndex!, {
                      zoom: Math.max(
                        1,
                        Number((selectedItem.zoom - 0.15).toFixed(2))
                      ),
                    })
                  }
                >
                  <ZoomOut size={13} />
                </button>
                <span className="stage-chip">
                  #{selectedCell!.photoNumber} • {selectedItem.zoom.toFixed(2)}×
                </span>
                <button
                  type="button"
                  className="pill-btn"
                  title="Zoom in"
                  onClick={() =>
                    onUpdateItem(selectedCell!.photoIndex!, {
                      zoom: Math.min(
                        3,
                        Number((selectedItem.zoom + 0.15).toFixed(2))
                      ),
                    })
                  }
                >
                  <ZoomIn size={13} />
                </button>
              </div>
            )}
        </div>
      </div>

      <div ref={stageAreaRef} className="stage-canvas-area">
        {(viewMode === 'front' || viewMode === 'side-by-side') && (
          <div className="canvas-card-wrap">
            <div className="canvas-label">
              Front Photo Grid • {cardW}&quot; × {cardH}&quot;
            </div>
            <canvas
              ref={frontCanvasRef}
              className={`preview-canvas interactive ${draggingPan ? 'dragging' : ''}`}
              style={{ width: `${Math.round(cardDisplayW)}px` }}
              onPointerDown={handleFrontPointerDown}
              onPointerMove={handleFrontPointerMove}
              onPointerUp={handleFrontPointerUp}
              onPointerCancel={handleFrontPointerUp}
              onWheel={handleFrontWheel}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleFrontDrop}
            />
          </div>
        )}

        {(viewMode === 'back' || viewMode === 'side-by-side') && (
          <div className="canvas-card-wrap">
            <div className="canvas-label">
              Back / Page 2 •{' '}
              {project.backStyle === 'thumbnail-list'
                ? 'Thumbnail List'
                : project.backStyle === 'spatial-grid'
                  ? 'Matching Spatial Grid'
                  : 'Numbered List + Key'}
            </div>
            <canvas
              ref={backCanvasRef}
              className="preview-canvas"
              style={{ width: `${Math.round(cardDisplayW)}px` }}
            />
          </div>
        )}

        {viewMode === 'sheet' && (
          <>
            {(sheetSubView === 'both' || sheetSubView === 'front') && (
              <div className="canvas-card-wrap">
                <div className="canvas-label">
                  Page 1: Fronts ({plan.perSheet} per {plan.sheetWidthIn}&quot;×
                  {plan.sheetHeightIn}&quot; sheet
                  {plan.frontRotationDeg !== 0
                    ? ` • Rotated ${plan.frontRotationDeg}°`
                    : ''}
                  )
                </div>
                <canvas
                  ref={sheetFrontCanvasRef}
                  className="preview-canvas"
                  style={{ width: `${Math.round(sheetFrontDisplayW)}px` }}
                />
              </div>
            )}

            {(sheetSubView === 'both' || sheetSubView === 'back') && (
              <div className="canvas-card-wrap">
                <div className="canvas-label">
                  Page 2: Backs ({backPlan.perSheet} per{' '}
                  {backPlan.sheetWidthIn}&quot;×{backPlan.sheetHeightIn}&quot;
                  sheet •{' '}
                  {project.printConfig.workflow === 'home-split'
                    ? 'Plain Paper Cut Sheet'
                    : `${project.printConfig.duplexFlip} flip (${backPlan.backRotationDeg >= 0 ? `+${backPlan.backRotationDeg}` : backPlan.backRotationDeg}°)`}
                  )
                </div>
                <canvas
                  ref={sheetBackCanvasRef}
                  className="preview-canvas"
                  style={{ width: `${Math.round(sheetBackDisplayW)}px` }}
                />
              </div>
            )}
          </>
        )}
      </div>

      <div className="stage-footer-hint">
        <span>
          {viewMode === 'sheet'
            ? `Print Sheet: ${plan.perSheet} cards/sheet • Bleed: ${plan.bleedIn > 0 ? '1/16"' : 'None'} • Crop Marks: ${project.printConfig.showCropMarks ? 'Outer Margin Ticks' : 'Off'}`
            : 'Click any photo to edit its linked back caption • Drag inside a photo to pan • Scroll wheel to zoom'}
        </span>
        <span>100% private — all rendering happens in your browser</span>
      </div>
    </main>
  );
}
