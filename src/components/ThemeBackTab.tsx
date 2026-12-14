import { useState } from 'react';
import { THEME_CATEGORIES, THEME_LIST } from '../data/presets';
import type {
  BackInkMode,
  BackStyle,
  CardProject,
  HeaderPosition,
  ThemeCategory,
} from '../types';

interface ThemeBackTabProps {
  project: CardProject;
  onUpdate: (patch: Partial<CardProject>) => void;
}

const HEADER_POSITIONS: Array<{ id: HeaderPosition; label: string }> = [
  { id: 'top', label: 'Top' },
  { id: 'bottom', label: 'Bottom' },
  { id: 'both', label: 'Both' },
  { id: 'none', label: 'None' },
];

const BACK_STYLES: Array<{ id: BackStyle; title: string; sub: string }> = [
  {
    id: 'thumbnail-list',
    title: 'Thumbnail List',
    sub: 'Mini photo chip beside each story — front stays clean & number-free',
  },
  {
    id: 'spatial-grid',
    title: 'Matching Spatial Grid',
    sub: 'Caption boxes mirror your front photo grid layout',
  },
  {
    id: 'numbered-list',
    title: 'Numbered List + Key',
    sub: 'Compact numbered entries with a mini grid-key legend on the back',
  },
];

export function ThemeBackTab({ project, onUpdate }: ThemeBackTabProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ThemeCategory>('All');

  const visibleThemes =
    selectedCategory === 'All'
      ? THEME_LIST
      : THEME_LIST.filter((t) => t.category === selectedCategory);

  return (
    <>
      <section className="panel-section">
        <div className="section-header">
          <h2 className="section-title">Christmas Stationery Theme</h2>
          <span className="hint-badge">{THEME_LIST.length} styles</span>
        </div>

        <div className="theme-filter-row" role="tablist" aria-label="Filter themes by style">
          <button
            type="button"
            className={`theme-filter-chip ${selectedCategory === 'All' ? 'active' : ''}`}
            onClick={() => setSelectedCategory('All')}
          >
            All
          </button>
          {THEME_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`theme-filter-chip ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="theme-grid-scroll">
          <div className="theme-grid">
            {visibleThemes.map((theme) => (
              <button
                key={theme.id}
                type="button"
                className={`theme-card ${project.themeId === theme.id ? 'active' : ''}`}
                onClick={() => onUpdate({ themeId: theme.id })}
              >
                <div className="theme-card-top">
                  <div className="theme-swatches">
                    {theme.swatchColors.map((hex, i) => (
                      <span
                        key={`${theme.id}-${i}`}
                        className="theme-dot"
                        style={{ background: hex }}
                      />
                    ))}
                  </div>
                  <span className="theme-cat-tag">{theme.category}</span>
                </div>
                <span className="theme-name">{theme.name}</span>
                <span className="theme-tag">{theme.tagline}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="panel-section">
        <div className="section-header">
          <h2 className="section-title">Header &amp; Footer Banner</h2>
        </div>

        <div className="pill-group">
          {HEADER_POSITIONS.map((pos) => (
            <button
              key={pos.id}
              type="button"
              className={`pill-btn ${project.headerPosition === pos.id ? 'active' : ''}`}
              onClick={() => onUpdate({ headerPosition: pos.id })}
            >
              {pos.label}
            </button>
          ))}
        </div>

        {(project.headerPosition === 'top' ||
          project.headerPosition === 'both') && (
          <label className="field-label">
            Top Headline
            <textarea
              rows={2}
              className="text-area"
              style={{ minHeight: 46 }}
              value={project.headerText}
              onChange={(e) => onUpdate({ headerText: e.target.value })}
              placeholder={'Merry Christmas 2026\nThe Richards Family'}
            />
          </label>
        )}

        {(project.headerPosition === 'bottom' ||
          project.headerPosition === 'both') && (
          <label className="field-label">
            Bottom Signature
            <textarea
              rows={2}
              className="text-area"
              style={{ minHeight: 46 }}
              value={project.footerText}
              onChange={(e) => onUpdate({ footerText: e.target.value })}
              placeholder="With love from the Richards Family"
            />
          </label>
        )}

        <label className="toggle-row">
          <span>Show subtle 1–N number badges on front photos</span>
          <input
            type="checkbox"
            checked={project.showFrontNumbers}
            onChange={(e) => onUpdate({ showFrontNumbers: e.target.checked })}
          />
        </label>
      </section>

      <section className="panel-section">
        <h2 className="section-title">Frame &amp; Photo Spacing</h2>
        <div className="range-field">
          <div className="range-top">
            <span>Outer Border Width</span>
            <span className="range-val">
              {project.borderWidthIn.toFixed(2)}&quot;
            </span>
          </div>
          <input
            type="range"
            min={0.08}
            max={0.45}
            step={0.02}
            value={project.borderWidthIn}
            onChange={(e) =>
              onUpdate({ borderWidthIn: Number(e.target.value) })
            }
          />
        </div>

        <div className="field-row">
          <div className="range-field">
            <div className="range-top">
              <span>Photo Gap</span>
              <span className="range-val">
                {project.photoGapIn.toFixed(2)}&quot;
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={0.18}
              step={0.01}
              value={project.photoGapIn}
              onChange={(e) => onUpdate({ photoGapIn: Number(e.target.value) })}
            />
          </div>

          <div className="range-field">
            <div className="range-top">
              <span>Corner Radius</span>
              <span className="range-val">
                {project.cornerRadiusIn.toFixed(2)}&quot;
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={0.14}
              step={0.01}
              value={project.cornerRadiusIn}
              onChange={(e) =>
                onUpdate({ cornerRadiusIn: Number(e.target.value) })
              }
            />
          </div>
        </div>
      </section>

      <section className="panel-section">
        <h2 className="section-title">Back / Page 2 Caption Style</h2>
        <div className="slot-list" style={{ gap: 7 }}>
          {BACK_STYLES.map((style) => (
            <button
              key={style.id}
              type="button"
              className={`choice-card ${project.backStyle === style.id ? 'active' : ''}`}
              onClick={() => onUpdate({ backStyle: style.id })}
            >
              <span className="choice-title">{style.title}</span>
              <span className="choice-sub">{style.sub}</span>
            </button>
          ))}
        </div>

        <div className="section-header" style={{ marginTop: 4 }}>
          <span style={{ fontSize: 12.5, fontWeight: 600 }}>Back Ink Mode</span>
          <div className="pill-group">
            {(
              [
                { id: 'festive', label: 'Matching Festive' },
                { id: 'bw-ink-saver', label: 'Clean B&W Ink-Saver' },
              ] as Array<{ id: BackInkMode; label: string }>
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`pill-btn ${project.backInkMode === opt.id ? 'active' : ''}`}
                onClick={() => onUpdate({ backInkMode: opt.id })}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {project.backStyle !== 'spatial-grid' && (
          <div className="section-header">
            <span style={{ fontSize: 12.5, fontWeight: 600 }}>
              Caption Columns
            </span>
            <div className="pill-group">
              {(['auto', 1, 2] as const).map((colOpt) => (
                <button
                  key={String(colOpt)}
                  type="button"
                  className={`pill-btn ${project.backColumns === colOpt ? 'active' : ''}`}
                  onClick={() => onUpdate({ backColumns: colOpt })}
                >
                  {colOpt === 'auto' ? 'Auto' : `${colOpt}-Col`}
                </button>
              ))}
            </div>
          </div>
        )}

        {project.backStyle === 'spatial-grid' && (
          <>
            <label className="toggle-row">
              <span>Mirror grid horizontally (align directly behind photo)</span>
              <input
                type="checkbox"
                checked={project.mirrorSpatialGrid}
                onChange={(e) =>
                  onUpdate({ mirrorSpatialGrid: e.target.checked })
                }
              />
            </label>
            <label className="toggle-row">
              <span>Show mini photo badge inside each caption box</span>
              <input
                type="checkbox"
                checked={project.showSpatialThumbBadge}
                onChange={(e) =>
                  onUpdate({ showSpatialThumbBadge: e.target.checked })
                }
              />
            </label>
          </>
        )}

        <div className="range-field">
          <div className="range-top">
            <span>Back Text Size Scale</span>
            <span className="range-val">
              {Math.round(project.backFontScale * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0.8}
            max={1.25}
            step={0.05}
            value={project.backFontScale}
            onChange={(e) =>
              onUpdate({ backFontScale: Number(e.target.value) })
            }
          />
        </div>

        <label className="field-label">
          Back Title
          <textarea
            rows={2}
            className="text-area"
            style={{ minHeight: 46 }}
            value={project.backHeaderTitle}
            onChange={(e) => onUpdate({ backHeaderTitle: e.target.value })}
            placeholder="2026 Highlights & Photo Notes"
          />
        </label>

        <label className="field-label">
          Optional Family Note / Intro
          <textarea
            className="text-area"
            value={project.familyNote}
            onChange={(e) => onUpdate({ familyNote: e.target.value })}
            placeholder="Add a short holiday note or leave blank to give captions maximum room…"
          />
        </label>
      </section>
    </>
  );
}
