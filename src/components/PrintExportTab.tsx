import {
  CheckSquare,
  Download,
  FileImage,
  Printer,
  Scissors,
  Sparkles,
} from 'lucide-react';
import {
  SHEET_PRESETS,
  getCardTrimDimensionsIn,
  getSheetDimensionsIn,
} from '../data/presets';
import {
  canFitNUp,
  computeSheetImposition,
} from '../engine/sheetComposer';
import type {
  CardProject,
  NUpMode,
  PrintConfig,
  PrintQuality,
  PrintWorkflow,
  SheetPresetId,
} from '../types';
import { formatExportDpiLabel, getExportDpis } from '../utils/pdfExporter';

interface PrintExportTabProps {
  project: CardProject;
  exporting: boolean;
  onUpdateProject: (patch: Partial<CardProject>) => void;
  onExportDuplexPdf: () => void;
  onExportSplitFrontPdf: () => void;
  onExportSplitBackPdf: () => void;
  onExportCardPng: (side: 'front' | 'back') => void;
  onBrowserPrint: () => void;
}

const WORKFLOW_OPTIONS: Array<{
  id: PrintWorkflow;
  title: string;
  sub: string;
}> = [
  {
    id: 'kinkos-duplex',
    title: 'Kinko’s / FedEx Duplex',
    sub: '2-page 8.5"×11" PDF (Page 1 Fronts, Page 2 aligned Backs)',
  },
  {
    id: 'home-split',
    title: 'Home Photo Paper + Page 2',
    sub: 'Front on glossy photo paper, separate plain-paper caption sheet',
  },
  {
    id: 'home-manual-duplex',
    title: 'Home Manual Duplex',
    sub: '2-page 8.5"×11" PDF with flip & mm alignment calibration',
  },
];

export function PrintExportTab({
  project,
  exporting,
  onUpdateProject,
  onExportDuplexPdf,
  onExportSplitFrontPdf,
  onExportSplitBackPdf,
  onExportCardPng,
  onBrowserPrint,
}: PrintExportTabProps) {
  const pc = project.printConfig;
  const { widthIn: cardW, heightIn: cardH } = getCardTrimDimensionsIn(project);
  const { widthIn: sheetW, heightIn: sheetH } = getSheetDimensionsIn(
    pc.sheetPresetId
  );
  const plan = computeSheetImposition(project);

  const fits2Up = canFitNUp(
    cardW,
    cardH,
    sheetW,
    sheetH,
    '2-up',
    pc.cutSpacingMode
  );
  const fits4Up = canFitNUp(
    cardW,
    cardH,
    sheetW,
    sheetH,
    '4-up',
    pc.cutSpacingMode
  );

  const updatePrint = (patch: Partial<PrintConfig>) => {
    onUpdateProject({
      printConfig: {
        ...pc,
        ...patch,
      },
    });
  };

  const handleWorkflowChange = (wf: PrintWorkflow) => {
    if (wf === 'kinkos-duplex' || wf === 'home-manual-duplex') {
      const fits4Letter = canFitNUp(
        cardW,
        cardH,
        8.5,
        11,
        '4-up',
        pc.cutSpacingMode
      );
      const fits2Letter = canFitNUp(
        cardW,
        cardH,
        8.5,
        11,
        '2-up',
        pc.cutSpacingMode
      );
      updatePrint({
        workflow: wf,
        sheetPresetId: 'letter',
        nUpMode:
          pc.nUpMode === '4-up' && fits4Letter
            ? '4-up'
            : fits2Letter
              ? '2-up'
              : '1-up',
      });
    } else {
      updatePrint({ workflow: wf });
    }
  };

  const handleSheetChange = (sheetId: SheetPresetId) => {
    if (sheetId !== 'letter') {
      updatePrint({ sheetPresetId: sheetId, nUpMode: '1-up' });
    } else {
      const fits4 = canFitNUp(cardW, cardH, 8.5, 11, '4-up', pc.cutSpacingMode);
      const fits2 = canFitNUp(cardW, cardH, 8.5, 11, '2-up', pc.cutSpacingMode);
      updatePrint({
        sheetPresetId: 'letter',
        nUpMode:
          project.trimPresetId === '3x5' && fits4
            ? '4-up'
            : fits2
              ? '2-up'
              : '1-up',
      });
    }
  };

  return (
    <>
      <section className="panel-section">
        <h2 className="section-title">Print Workflow</h2>
        <div className="slot-list" style={{ gap: 7 }}>
          {WORKFLOW_OPTIONS.map((wf) => (
            <button
              key={wf.id}
              type="button"
              className={`choice-card ${pc.workflow === wf.id ? 'active' : ''}`}
              onClick={() => handleWorkflowChange(wf.id)}
            >
              <span className="choice-title">{wf.title}</span>
              <span className="choice-sub">{wf.sub}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="panel-section">
        <h2 className="section-title">Paper Sheet &amp; Cards Per Sheet</h2>

        {pc.workflow === 'home-split' ? (
          <div className="slot-list" style={{ gap: 7 }}>
            {SHEET_PRESETS.map((sheet) => (
              <button
                key={sheet.id}
                type="button"
                className={`choice-card ${pc.sheetPresetId === sheet.id ? 'active' : ''}`}
                onClick={() => handleSheetChange(sheet.id)}
              >
                <span className="choice-title">{sheet.label}</span>
                <span className="choice-sub">{sheet.description}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="info-box">
            Printing on <strong>8.5&quot; × 11&quot; US Letter</strong>{' '}
            (standard duplex cardstock / paper).
          </div>
        )}

        {pc.sheetPresetId === 'letter' && (
          <div className="pill-group">
            {(['4-up', '2-up', '1-up'] as NUpMode[]).map((mode) => {
              const disabled =
                (mode === '4-up' && !fits4Up) ||
                (mode === '2-up' && !fits2Up);
              return (
                <button
                  key={mode}
                  type="button"
                  disabled={disabled}
                  className={`pill-btn ${plan.actualNUp === mode ? 'active' : ''}`}
                  onClick={() => updatePrint({ nUpMode: mode })}
                >
                  {mode === '4-up'
                    ? '4-up (Save 50%)'
                    : mode === '2-up'
                      ? '2-up (Recommended)'
                      : '1-up (Centered)'}
                </button>
              );
            })}
          </div>
        )}

        <div className="info-box pine">
          <strong>Sheet Plan:</strong> {plan.perSheet} insert
          {plan.perSheet > 1 ? 's' : ''} per sheet ({plan.cols}×{plan.rows} grid
          {plan.frontRotationDeg !== 0 ? ', rotated 90° for best fit' : ''})
          {' • '}Margins: {plan.marginXIn.toFixed(2)}&quot; side /{' '}
          {plan.marginYIn.toFixed(2)}&quot; top.
          {plan.gapAdjustedToZero &&
            ' (Gap auto-set to 0" so Half-Letter fits cleanly on 8.5×11.)'}
        </div>
      </section>

      <section className="panel-section">
        <h2 className="section-title">Cut Marks &amp; Bleed</h2>

        <div className="pill-group">
          <button
            type="button"
            className={`pill-btn ${pc.cutSpacingMode === 'spaced-bleed' ? 'active' : ''}`}
            onClick={() => updatePrint({ cutSpacingMode: 'spaced-bleed' })}
          >
            <Scissors size={12} />
            0.25&quot; Gap + Bleed
          </button>
          <button
            type="button"
            className={`pill-btn ${pc.cutSpacingMode === 'edge-to-edge' ? 'active' : ''}`}
            onClick={() => updatePrint({ cutSpacingMode: 'edge-to-edge' })}
          >
            Edge-to-Edge (Fewer Cuts)
          </button>
        </div>

        <label className="toggle-row">
          <span>Show outer corner crop marks</span>
          <input
            type="checkbox"
            checked={pc.showCropMarks}
            onChange={(e) => updatePrint({ showCropMarks: e.target.checked })}
          />
        </label>

        <label className="toggle-row">
          <span>Faint dashed trim guide on Back sheet</span>
          <input
            type="checkbox"
            checked={pc.showBackDashedCutLines}
            onChange={(e) =>
              updatePrint({ showBackDashedCutLines: e.target.checked })
            }
          />
        </label>
      </section>

      {pc.workflow === 'home-manual-duplex' && (
        <section className="panel-section">
          <h2 className="section-title">Home Duplex Flip &amp; Alignment</h2>
          <div className="pill-group">
            <button
              type="button"
              className={`pill-btn ${pc.duplexFlip === 'long-edge' ? 'active' : ''}`}
              onClick={() => updatePrint({ duplexFlip: 'long-edge' })}
            >
              Long-Edge Flip (Standard)
            </button>
            <button
              type="button"
              className={`pill-btn ${pc.duplexFlip === 'short-edge' ? 'active' : ''}`}
              onClick={() => updatePrint({ duplexFlip: 'short-edge' })}
            >
              Short-Edge Flip
            </button>
          </div>

          <div className="field-row">
            <div className="range-field">
              <div className="range-top">
                <span>Back X Nudge</span>
                <span className="range-val">{pc.nudgeXMm.toFixed(1)} mm</span>
              </div>
              <input
                type="range"
                min={-5}
                max={5}
                step={0.5}
                value={pc.nudgeXMm}
                onChange={(e) =>
                  updatePrint({ nudgeXMm: Number(e.target.value) })
                }
              />
            </div>

            <div className="range-field">
              <div className="range-top">
                <span>Back Y Nudge</span>
                <span className="range-val">{pc.nudgeYMm.toFixed(1)} mm</span>
              </div>
              <input
                type="range"
                min={-5}
                max={5}
                step={0.5}
                value={pc.nudgeYMm}
                onChange={(e) =>
                  updatePrint({ nudgeYMm: Number(e.target.value) })
                }
              />
            </div>
          </div>
        </section>
      )}

      {pc.workflow === 'home-split' && project.backInkMode === 'festive' && (
        <div className="info-box warn">
          <strong>Tip for Home Page 2:</strong> Printing captions on plain paper?
          Save color ink with one click:
          <div style={{ marginTop: 6 }}>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => onUpdateProject({ backInkMode: 'bw-ink-saver' })}
            >
              <Sparkles size={12} />
              Switch Back to B&amp;W Ink-Saver
            </button>
          </div>
        </div>
      )}

      <section className="panel-section">
        <div className="section-header">
          <h2 className="section-title">Print Quality</h2>
          <span className="hint-badge">{formatExportDpiLabel(pc)}</span>
        </div>

        <div className="pill-group">
          {([
            { id: 'normal', label: 'Normal (300 DPI)' },
            {
              id: 'high',
              label:
                pc.workflow === 'kinkos-duplex'
                  ? 'High (600 DPI)'
                  : 'High (720 / 600 DPI)',
            },
          ] as Array<{ id: PrintQuality; label: string }>).map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`pill-btn ${(pc.printQuality ?? 'normal') === opt.id ? 'active' : ''}`}
              onClick={() => updatePrint({ printQuality: opt.id })}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <p className="muted-note" style={{ margin: '6px 0 0' }}>
          {(pc.printQuality ?? 'normal') === 'high'
            ? pc.workflow === 'kinkos-duplex'
              ? 'Front 600 DPI · Back 600 DPI lossless PNG for sharp duplex prints.'
              : 'Front 720 DPI (photo inkjet finest) · Back 600 DPI lossless PNG (crisp laser text).'
            : 'Front 300 DPI · Back 300 DPI lossless PNG — fast exports and compact PDFs.'}
        </p>
      </section>

      <section className="panel-section">
        <h2 className="section-title">
          Download Print Files ({formatExportDpiLabel(pc)})
        </h2>

        {(() => {
          const { frontDpi, backDpi } = getExportDpis(pc);
          const dpiLabel = formatExportDpiLabel(pc);
          return (
            <>
              {pc.workflow === 'home-split' ? (
                <div className="slot-list" style={{ gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-full"
                    disabled={exporting}
                    onClick={onExportSplitFrontPdf}
                  >
                    <Download size={15} />
                    {exporting
                      ? `Generating ${frontDpi} DPI PDF…`
                      : `1. Download Front Photo Sheet (${frontDpi} DPI)`}
                  </button>
                  <button
                    type="button"
                    className="btn btn-berry btn-full"
                    disabled={exporting}
                    onClick={onExportSplitBackPdf}
                  >
                    <Download size={15} />
                    {exporting
                      ? `Generating ${backDpi} DPI PDF…`
                      : `2. Download Back Caption Sheet (${backDpi} DPI)`}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary btn-full"
                  disabled={exporting}
                  onClick={onExportDuplexPdf}
                >
                  <Download size={15} />
                  {exporting
                    ? `Generating ${dpiLabel} PDF…`
                    : `Download 2-Page Duplex ${dpiLabel} PDF`}
                </button>
              )}

              <div className="field-row">
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={exporting}
                  onClick={() => onExportCardPng('front')}
                >
                  <FileImage size={13} />
                  Front {frontDpi} DPI PNG
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={exporting}
                  onClick={() => onExportCardPng('back')}
                >
                  <FileImage size={13} />
                  Back {backDpi} DPI PNG
                </button>
              </div>
            </>
          );
        })()}

        <button
          type="button"
          className="btn btn-full"
          disabled={exporting}
          onClick={onBrowserPrint}
        >
          <Printer size={14} />
          Direct Browser Print (100% Scale)
        </button>
      </section>

      <section className="panel-section">
        <div className="info-box">
          <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <CheckSquare size={14} color="#1B3B2B" />
            {pc.workflow === 'kinkos-duplex'
              ? 'FedEx Office / Kinko’s Print Checklist'
              : pc.workflow === 'home-split'
                ? 'Home Split Print Checklist'
                : 'Home Manual Duplex Checklist'}
          </strong>
          {pc.workflow === 'kinkos-duplex' ? (
            <ol className="checklist">
              <li>
                Select <strong>80lb or 100lb Cover / Matte or Gloss Cardstock</strong>{' '}
                (8.5&quot; × 11&quot;).
              </li>
              <li>
                Set Scale to <strong>100% / Actual Size</strong> — turn OFF
                &ldquo;Fit to Page&rdquo;.
              </li>
              <li>
                Enable <strong>2-Sided / Double-Sided (Long-Edge Flip)</strong>.
              </li>
            </ol>
          ) : pc.workflow === 'home-split' ? (
            <ol className="checklist">
              <li>
                Print <strong>Front PDF</strong> (or Front PNG) onto photo paper
                at <strong>100% Actual Size</strong>.
              </li>
              <li>
                Print <strong>Back Caption PDF</strong> onto regular 8.5&quot; ×
                11&quot; paper and trim along the dashed guide.
              </li>
            </ol>
          ) : (
            <ol className="checklist">
              <li>Print Page 1 first on plain test paper at 100% Scale.</li>
              <li>
                Re-insert sheet for Page 2, check alignment against light, and
                adjust X/Y mm nudges if needed.
              </li>
            </ol>
          )}
        </div>
      </section>
    </>
  );
}
