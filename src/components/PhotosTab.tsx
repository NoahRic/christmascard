import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ImagePlus,
  RefreshCw,
  RotateCw,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { calculateEffectiveDpi, computeCardLayout } from '../engine/gridLayout';
import type { CardPhotoItem, CardProject } from '../types';

interface PhotosTabProps {
  project: CardProject;
  selectedSlotIndex: number | null;
  importing: boolean;
  onSelectSlot: (slotIndex: number | null) => void;
  onUploadFiles: (files: FileList | File[], targetPhotoIndex?: number) => void;
  onUpdateItem: (photoIndex: number, patch: Partial<CardPhotoItem>) => void;
  onSwapItems: (indexA: number, indexB: number) => void;
  onRemoveItem: (photoIndex: number) => void;
  onUpdateProject: (patch: Partial<CardProject>) => void;
  onClearDemo: () => void;
}

export function PhotosTab({
  project,
  selectedSlotIndex,
  importing,
  onSelectSlot,
  onUploadFiles,
  onUpdateItem,
  onSwapItems,
  onRemoveItem,
  onUpdateProject,
  onClearDemo,
}: PhotosTabProps) {
  const dropInputRef = useRef<HTMLInputElement>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);
  const [replaceTargetIdx, setReplaceTargetIdx] = useState<number | null>(null);
  const [draggingOver, setDraggingOver] = useState(false);
  const cardRefs = useRef<Record<number, HTMLDivElement | null>>({});

  const layout = computeCardLayout(project);

  useEffect(() => {
    if (selectedSlotIndex !== null && cardRefs.current[selectedSlotIndex]) {
      cardRefs.current[selectedSlotIndex]?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }
  }, [selectedSlotIndex]);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDraggingOver(false);
    if (e.dataTransfer.files?.length) {
      onUploadFiles(e.dataTransfer.files);
    }
  };

  return (
    <>
      {project.isDemo && (
        <div className="demo-banner">
          <div className="demo-banner-text">
            <strong>Sample Holiday Insert Loaded.</strong> Try clicking photos on
            the card, switching back layouts, or clear these samples to upload
            your own family photos.
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={onClearDemo}
          >
            <Trash2 size={13} />
            Clear Demo &amp; Upload Your Photos
          </button>
        </div>
      )}

      <section className="panel-section">
        <div
          className={`dropzone ${draggingOver ? 'dragging' : ''}`}
          role="button"
          tabIndex={0}
          onClick={() => dropInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              dropInputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDraggingOver(true);
          }}
          onDragLeave={() => setDraggingOver(false)}
          onDrop={handleDrop}
        >
          <UploadCloud size={22} color="#1B3B2B" />
          <div className="dropzone-title">
            {importing
              ? 'Converting & Optimizing Photos…'
              : 'Drop Photos Here or Click to Browse'}
          </div>
          <div className="dropzone-sub">
            Supports JPG, PNG, WebP &amp; iPhone HEIC • Fills{' '}
            {layout.activePhotoSlots} active slots
          </div>
          <input
            ref={dropInputRef}
            type="file"
            multiple
            accept="image/*,.heic,.heif"
            style={{ display: 'none' }}
            onChange={(e) => {
              if (e.target.files?.length) {
                onUploadFiles(e.target.files);
              }
              e.target.value = '';
            }}
          />
        </div>

        <input
          ref={replaceInputRef}
          type="file"
          accept="image/*,.heic,.heif"
          style={{ display: 'none' }}
          onChange={(e) => {
            if (e.target.files?.length && replaceTargetIdx !== null) {
              onUploadFiles(e.target.files, replaceTargetIdx);
            }
            setReplaceTargetIdx(null);
            e.target.value = '';
          }}
        />
      </section>

      <section className="panel-section">
        <div className="section-header">
          <h2 className="section-title">
            Grid Slots &amp; Linked Back Captions ({layout.cells.length})
          </h2>
          <span className="section-hint" style={{ fontSize: 11.5 }}>
            Swapping moves captions too
          </span>
        </div>

        <div className="slot-list">
          {layout.cells.map((cell) => {
            const isSelected = selectedSlotIndex === cell.slotIndex;

            if (cell.isGreetingTile) {
              return (
                <div
                  key={`slot-${cell.slotIndex}`}
                  ref={(el) => {
                    cardRefs.current[cell.slotIndex] = el;
                  }}
                  className={`slot-card ${isSelected ? 'selected' : ''}`}
                  style={{ background: 'var(--bg-subtle)' }}
                  onClick={() => onSelectSlot(cell.slotIndex)}
                >
                  <div className="slot-header-bar">
                    <span className="choice-title">
                      <Sparkles size={14} color="#B58E3E" />
                      Slot #{cell.slotIndex + 1} — Festive Greeting Tile
                    </span>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        onUpdateProject({ greetingSlotIndex: null });
                      }}
                    >
                      Use Photo Instead
                    </button>
                  </div>
                  <label className="field-label">
                    Tile Headline
                    <input
                      type="text"
                      className="text-input"
                      value={project.greetingTileHeadline}
                      onChange={(e) =>
                        onUpdateProject({ greetingTileHeadline: e.target.value })
                      }
                    />
                  </label>
                  <label className="field-label">
                    Tile Message
                    <textarea
                      className="text-area"
                      value={project.greetingTileSubtext}
                      onChange={(e) =>
                        onUpdateProject({ greetingTileSubtext: e.target.value })
                      }
                    />
                  </label>
                </div>
              );
            }

            const photoIdx = cell.photoIndex!;
            const item = project.items[photoIdx];
            const dpi = item
              ? calculateEffectiveDpi(item, cell.wIn, cell.hIn)
              : 0;
            const lowDpi = item && dpi > 0 && dpi < 200;

            return (
              <div
                key={`slot-${cell.slotIndex}`}
                ref={(el) => {
                  cardRefs.current[cell.slotIndex] = el;
                }}
                className={`slot-card ${isSelected ? 'selected' : ''}`}
                onClick={() => onSelectSlot(cell.slotIndex)}
              >
                <div className="slot-card-top">
                  <div
                    className="slot-thumb"
                    onClick={(e) => {
                      if (!item) {
                        e.stopPropagation();
                        setReplaceTargetIdx(photoIdx);
                        replaceInputRef.current?.click();
                      }
                    }}
                    style={!item ? { cursor: 'pointer' } : undefined}
                    title={item ? `Slot ${cell.photoNumber}` : 'Click to add photo'}
                  >
                    {item ? (
                      <img
                        src={item.dataUrl}
                        alt={item.label || `Slot ${cell.photoNumber}`}
                        style={{
                          transform: `rotate(${item.rotation}deg)`,
                        }}
                      />
                    ) : (
                      <ImagePlus size={20} />
                    )}
                    <span className="slot-num-tag">{cell.photoNumber}</span>
                  </div>

                  <div className="slot-meta">
                    <div className="slot-header-bar">
                      <span style={{ fontSize: 12, fontWeight: 700 }}>
                        Photo #{cell.photoNumber}
                      </span>
                      {item ? (
                        <span className={`dpi-badge ${lowDpi ? 'warn' : 'ok'}`}>
                          {lowDpi ? (
                            <AlertTriangle size={11} />
                          ) : (
                            <CheckCircle2 size={11} />
                          )}
                          {dpi} DPI {lowDpi ? '(Low)' : ''}
                        </span>
                      ) : (
                        <span className="section-hint">Empty slot</span>
                      )}
                    </div>

                    {item ? (
                      <>
                        <input
                          type="text"
                          className="text-input"
                          placeholder={`Short title for #${cell.photoNumber} (e.g. Tahoe Trip)`}
                          aria-label={`Photo ${cell.photoNumber} label`}
                          value={item.label}
                          onChange={(e) =>
                            onUpdateItem(photoIdx, { label: e.target.value })
                          }
                        />
                        <textarea
                          className="text-area"
                          rows={2}
                          placeholder={`Back description / memory for photo #${cell.photoNumber}…`}
                          aria-label={`Photo ${cell.photoNumber} caption`}
                          value={item.caption}
                          onChange={(e) =>
                            onUpdateItem(photoIdx, { caption: e.target.value })
                          }
                        />
                      </>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setReplaceTargetIdx(photoIdx);
                          replaceInputRef.current?.click();
                        }}
                      >
                        <ImagePlus size={13} />
                        Add Photo to #{cell.photoNumber}
                      </button>
                    )}
                  </div>
                </div>

                <div className="slot-actions-row">
                  <button
                    type="button"
                    className="btn btn-sm"
                    disabled={photoIdx === 0 || !item}
                    title="Move earlier (carries caption)"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSwapItems(photoIdx, photoIdx - 1);
                    }}
                  >
                    <ArrowUp size={12} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    disabled={photoIdx >= project.items.length - 1 || !item}
                    title="Move later (carries caption)"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSwapItems(photoIdx, photoIdx + 1);
                    }}
                  >
                    <ArrowDown size={12} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      setReplaceTargetIdx(photoIdx);
                      replaceInputRef.current?.click();
                    }}
                  >
                    <RefreshCw size={12} />
                    {item ? 'Replace' : 'Upload'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      onUpdateProject({ greetingSlotIndex: cell.slotIndex });
                    }}
                    title="Turn this slot into a festive greeting tile"
                  >
                    <Sparkles size={12} />
                    Greeting Tile
                  </button>
                  {item && (
                    <>
                      <button
                        type="button"
                        className={`btn btn-sm ${isSelected ? 'btn-primary' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectSlot(isSelected ? null : cell.slotIndex);
                        }}
                      >
                        <SlidersHorizontal size={12} />
                        Frame
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-ghost"
                        title="Remove photo"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveItem(photoIdx);
                        }}
                      >
                        <Trash2 size={12} />
                      </button>
                    </>
                  )}
                </div>

                {item && isSelected && (
                  <div
                    className="framing-drawer"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="field-row">
                      <div className="range-field">
                        <div className="range-top">
                          <span>Zoom</span>
                          <span className="range-val">
                            {item.zoom.toFixed(2)}×
                          </span>
                        </div>
                        <input
                          type="range"
                          min={1}
                          max={3}
                          step={0.05}
                          value={item.zoom}
                          onChange={(e) =>
                            onUpdateItem(photoIdx, {
                              zoom: Number(e.target.value),
                            })
                          }
                        />
                      </div>

                      <div className="range-field">
                        <div className="range-top">
                          <span>Print Brightness</span>
                          <span className="range-val">
                            {Math.round(item.brightness * 100)}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0.8}
                          max={1.3}
                          step={0.02}
                          value={item.brightness}
                          onChange={(e) =>
                            onUpdateItem(photoIdx, {
                              brightness: Number(e.target.value),
                            })
                          }
                        />
                      </div>
                    </div>

                    <div className="range-field">
                      <div className="range-top">
                        <span>Color Warmth</span>
                        <span className="range-val">
                          {item.warmth > 0 ? `+${item.warmth}` : item.warmth}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={-20}
                        max={20}
                        step={1}
                        value={item.warmth}
                        onChange={(e) =>
                          onUpdateItem(photoIdx, {
                            warmth: Number(e.target.value),
                          })
                        }
                      />
                    </div>

                    <div className="slot-actions-row">
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() =>
                          onUpdateItem(photoIdx, {
                            rotation: ((item.rotation + 90) % 360) as
                              | 0
                              | 90
                              | 180
                              | 270,
                          })
                        }
                      >
                        <RotateCw size={12} />
                        Rotate 90°
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() =>
                          onUpdateItem(photoIdx, {
                            panX: 0,
                            panY: 0,
                            zoom: 1,
                            rotation: 0,
                            brightness: 1,
                            warmth: 0,
                          })
                        }
                      >
                        Reset Framing
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
