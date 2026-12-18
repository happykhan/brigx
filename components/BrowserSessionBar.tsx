interface BrowserSessionBarProps {
  onSave: (compress: boolean) => void;
  onLoad: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onReportBug: () => void;
}

export default function BrowserSessionBar({ onSave, onLoad, onReportBug }: BrowserSessionBarProps) {
  return (
    <nav className="browser-session-bar" aria-label="Browser session controls">
      <div className="product-width browser-session-inner">
        <div>
          <button type="button" onClick={() => onSave(false)}>Save session</button>
          {typeof CompressionStream !== 'undefined' && (
            <button type="button" onClick={() => onSave(true)} title="Save a gzip-compressed session for local use">Save .gz</button>
          )}
          <label>
            Load session
            <input type="file" accept=".json,.gz" onChange={onLoad} className="sr-only" />
          </label>
          <button type="button" onClick={onReportBug}>Report a bug</button>
        </div>
      </div>
    </nav>
  );
}
