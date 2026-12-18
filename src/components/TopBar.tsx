import {
  CheckCircle2,
  Download,
  FileDown,
  FolderOpen,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Trees,
} from 'lucide-react';
import { useRef } from 'react';

interface TopBarProps {
  title: string;
  isDemo: boolean;
  saveStatus: 'saved' | 'saving';
  exporting: boolean;
  exportDpiLabel: string;
  onChangeTitle: (title: string) => void;
  onLoadDemo: () => void;
  onClearPhotos: () => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onPrimaryPdfExport: () => void;
}

export function TopBar({
  title,
  isDemo,
  saveStatus,
  exporting,
  exportDpiLabel,
  onChangeTitle,
  onLoadDemo,
  onClearPhotos,
  onExportJson,
  onImportJson,
  onPrimaryPdfExport,
}: TopBarProps) {
  const jsonInputRef = useRef<HTMLInputElement>(null);
  const isOfflineSingleFile =
    typeof __OFFLINE_SINGLEFILE__ !== 'undefined' && __OFFLINE_SINGLEFILE__;

  return (
    <header className="topbar">
      <div className="topbar-brand">
        <div className="brand-mark" aria-hidden="true">
          <Trees size={20} />
        </div>
        <div className="brand-titles">
          <span className="brand-kicker">
            Yuletide Press • Christmas Insert Studio
          </span>
          <div className="project-title-row">
            <input
              type="text"
              className="project-title-input"
              aria-label="Project title"
              value={title}
              onChange={(e) => onChangeTitle(e.target.value)}
              placeholder="Holiday Card Insert"
            />
            <span className="save-badge">
              <CheckCircle2 size={13} />
              {saveStatus === 'saving' ? 'Saving…' : 'Saved locally'}
            </span>
          </div>
        </div>
      </div>

      <div className="topbar-actions">
        {isDemo ? (
          <button
            type="button"
            className="btn btn-sm"
            onClick={onClearPhotos}
            title="Clear the sample holiday photos so you can upload your own"
          >
            <Trash2 size={14} />
            Clear Demo
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-sm"
            onClick={onLoadDemo}
            title="Restore the 9-photo sample holiday project"
          >
            <RotateCcw size={14} />
            Load Demo
          </button>
        )}

        <button
          type="button"
          className="btn btn-sm"
          onClick={onExportJson}
          title="Download a JSON backup of your photos, captions, and layout"
        >
          <Save size={14} />
          Backup
        </button>

        <button
          type="button"
          className="btn btn-sm"
          onClick={() => jsonInputRef.current?.click()}
          title="Restore a previously saved JSON backup"
        >
          <FolderOpen size={14} />
          Restore
        </button>
        <input
          ref={jsonInputRef}
          type="file"
          accept="application/json,.json"
          style={{ display: 'none' }}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onImportJson(file);
            e.target.value = '';
          }}
        />

        {!isOfflineSingleFile ? (
          <a
            href="./christmas-card-insert-studio-offline.html"
            download="christmas-card-insert-studio-offline.html"
            className="btn btn-sm"
            style={{ textDecoration: 'none' }}
            title="Download a portable single-file HTML version to run offline on your computer"
          >
            <FileDown size={14} />
            Offline App (.html)
          </a>
        ) : (
          <span className="btn btn-sm" style={{ cursor: 'default' }}>
            <Sparkles size={13} />
            Offline Mode
          </span>
        )}

        <button
          type="button"
          className="btn btn-primary"
          onClick={onPrimaryPdfExport}
          disabled={exporting}
        >
          <Download size={15} />
          {exporting
            ? `Rendering ${exportDpiLabel}…`
            : `Download ${exportDpiLabel} PDF`}
        </button>
      </div>
    </header>
  );
}
