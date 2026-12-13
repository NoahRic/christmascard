import {
  LayoutGrid,
  RectangleVertical,
  Sparkles,
  SquareSplitHorizontal,
} from 'lucide-react';
import { HERO_LAYOUTS, TRIM_PRESETS } from '../data/presets';
import type { CardProject, GridMode, TrimPresetId } from '../types';

interface SizeGridTabProps {
  project: CardProject;
  onUpdate: (patch: Partial<CardProject>) => void;
}

const UNIFORM_PRESETS = [
  { label: '2×2 (4)', rows: 2, cols: 2 },
  { label: '2×3 (6)', rows: 3, cols: 2 },
  { label: '3×3 (9)', rows: 3, cols: 3 },
  { label: '3×4 (12)', rows: 4, cols: 3 },
];

export function SizeGridTab({ project, onUpdate }: SizeGridTabProps) {
  const is3x3Uniform =
    project.gridMode === 'uniform' &&
    project.gridRows === 3 &&
    project.gridCols === 3;
  const centerGreetingActive = is3x3Uniform && project.greetingSlotIndex === 4;

  const handleTrimSelect = (id: TrimPresetId) => {
    const preset = TRIM_PRESETS.find((p) => p.id === id);
    const patch: Partial<CardProject> = { trimPresetId: id };
    if (preset && id !== 'custom') {
      patch.customWidthIn = preset.widthIn;
      patch.customHeightIn = preset.heightIn;
    }
    // Helpful default: if user picks 3x5 while on Letter, offer/enable 4-up automatically if coming from 2-up
    if (id === '3x5' && project.printConfig.sheetPresetId === 'letter') {
      patch.printConfig = {
        ...project.printConfig,
        nUpMode: '4-up',
      };
    } else if (
      id !== '3x5' &&
      project.printConfig.sheetPresetId === 'letter' &&
      project.printConfig.nUpMode === '4-up'
    ) {
      patch.printConfig = {
        ...project.printConfig,
        nUpMode: '2-up',
      };
    }
    onUpdate(patch);
  };

  const handleHeroSelect = (mode: GridMode) => {
    onUpdate({
      gridMode: mode,
      greetingSlotIndex: null,
    });
  };

  return (
    <>
      <section className="panel-section">
        <div className="section-header">
          <h2 className="section-title">Insert Trim Size</h2>
          <div className="pill-group">
            <button
              type="button"
              className={`pill-btn ${project.orientation === 'portrait' ? 'active' : ''}`}
              onClick={() => onUpdate({ orientation: 'portrait' })}
            >
              <RectangleVertical size={13} />
              Portrait
            </button>
            <button
              type="button"
              className={`pill-btn ${project.orientation === 'landscape' ? 'active' : ''}`}
              onClick={() => onUpdate({ orientation: 'landscape' })}
            >
              <SquareSplitHorizontal size={13} />
              Landscape
            </button>
          </div>
        </div>

        <div className="choice-grid">
          {TRIM_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`choice-card ${project.trimPresetId === preset.id ? 'active' : ''}`}
              onClick={() => handleTrimSelect(preset.id)}
            >
              <span className="choice-title">{preset.shortLabel}</span>
              <span className="choice-sub">{preset.hint}</span>
            </button>
          ))}
        </div>

        {project.trimPresetId === 'custom' && (
          <div className="field-row">
            <label className="field-label">
              Width (inches)
              <input
                type="number"
                className="text-input"
                min={2}
                max={8.5}
                step={0.125}
                value={project.customWidthIn}
                onChange={(e) =>
                  onUpdate({
                    customWidthIn: Math.max(
                      2,
                      Math.min(8.5, Number(e.target.value) || 4)
                    ),
                  })
                }
              />
            </label>
            <label className="field-label">
              Height (inches)
              <input
                type="number"
                className="text-input"
                min={2}
                max={11}
                step={0.125}
                value={project.customHeightIn}
                onChange={(e) =>
                  onUpdate({
                    customHeightIn: Math.max(
                      2,
                      Math.min(11, Number(e.target.value) || 6)
                    ),
                  })
                }
              />
            </label>
          </div>
        )}

        {project.trimPresetId === '3x5' && (
          <div className="info-box pine">
            <strong>4-up Sheet Bonus:</strong> Four 3&quot; × 5&quot; inserts
            fit cleanly on a single 8.5&quot; × 11&quot; Letter sheet — cutting
            Kinko&apos;s print cost in half!
          </div>
        )}
      </section>

      <section className="panel-section">
        <div className="section-header">
          <h2 className="section-title">Front Photo Grid</h2>
          <span className="range-val">
            <LayoutGrid size={13} style={{ verticalAlign: 'middle' }} />{' '}
            {project.gridMode === 'uniform'
              ? `${project.gridRows} × ${project.gridCols}`
              : HERO_LAYOUTS[project.gridMode].label}
          </span>
        </div>

        <div className="pill-group">
          {UNIFORM_PRESETS.map((p) => {
            const active =
              project.gridMode === 'uniform' &&
              project.gridRows === p.rows &&
              project.gridCols === p.cols;
            return (
              <button
                key={p.label}
                type="button"
                className={`pill-btn ${active ? 'active' : ''}`}
                onClick={() =>
                  onUpdate({
                    gridMode: 'uniform',
                    gridRows: p.rows,
                    gridCols: p.cols,
                    greetingSlotIndex:
                      project.greetingSlotIndex !== null &&
                      project.greetingSlotIndex < p.rows * p.cols
                        ? project.greetingSlotIndex
                        : null,
                  })
                }
              >
                {p.label}
              </button>
            );
          })}
        </div>

        <div className="field-row">
          <label className="field-label">
            Rows ({project.gridMode === 'uniform' ? project.gridRows : 'Hero'})
            <input
              type="range"
              min={1}
              max={4}
              step={1}
              value={project.gridRows}
              onChange={(e) =>
                onUpdate({
                  gridMode: 'uniform',
                  gridRows: Number(e.target.value),
                  greetingSlotIndex: null,
                })
              }
            />
          </label>
          <label className="field-label">
            Columns ({project.gridMode === 'uniform' ? project.gridCols : 'Hero'})
            <input
              type="range"
              min={1}
              max={4}
              step={1}
              value={project.gridCols}
              onChange={(e) =>
                onUpdate({
                  gridMode: 'uniform',
                  gridCols: Number(e.target.value),
                  greetingSlotIndex: null,
                })
              }
            />
          </label>
        </div>
      </section>

      <section className="panel-section">
        <h2 className="section-title">Hero Collage Presets</h2>
        <div className="choice-grid">
          {(Object.keys(HERO_LAYOUTS) as Array<Exclude<GridMode, 'uniform'>>).map(
            (heroId) => {
              const def = HERO_LAYOUTS[heroId];
              return (
                <button
                  key={heroId}
                  type="button"
                  className={`choice-card ${project.gridMode === heroId ? 'active' : ''}`}
                  onClick={() => handleHeroSelect(heroId)}
                >
                  <span className="choice-title">{def.label}</span>
                  <span className="choice-sub">{def.description}</span>
                </button>
              );
            }
          )}
        </div>
      </section>

      <section className="panel-section">
        <h2 className="section-title">Festive Greeting Tile</h2>
        <p className="section-hint">
          Have 8 photos instead of 9? Turn a grid slot (like the center square)
          into a festive greeting &amp; family signature tile.
        </p>

        <button
          type="button"
          className={`btn ${centerGreetingActive ? 'btn-primary' : ''} btn-full`}
          onClick={() => {
            if (centerGreetingActive) {
              onUpdate({ greetingSlotIndex: null });
            } else {
              onUpdate({
                gridMode: 'uniform',
                gridRows: 3,
                gridCols: 3,
                greetingSlotIndex: 4,
              });
            }
          }}
        >
          <Sparkles size={15} />
          {centerGreetingActive
            ? 'Center Greeting Tile Active (3×3 with 8 Photos)'
            : 'Use Center Greeting Tile (3×3 for 8 Photos)'}
        </button>

        {project.greetingSlotIndex !== null && (
          <div className="panel-section" style={{ marginTop: 4 }}>
            <label className="field-label">
              Tile Headline
              <input
                type="text"
                className="text-input"
                value={project.greetingTileHeadline}
                onChange={(e) =>
                  onUpdate({ greetingTileHeadline: e.target.value })
                }
              />
            </label>
            <label className="field-label">
              Tile Message
              <textarea
                className="text-area"
                value={project.greetingTileSubtext}
                onChange={(e) =>
                  onUpdate({ greetingTileSubtext: e.target.value })
                }
              />
            </label>
          </div>
        )}
      </section>
    </>
  );
}
