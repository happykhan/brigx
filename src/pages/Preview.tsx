import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ProductNav from '@/components/ProductNav';
import ResultViewer from '@/components/ResultViewer';
import { readFileText } from '@/lib/fileAccess';
import { parseResultSnapshotJson, type ResultSnapshot } from '@/lib/resultSnapshot';
import { fetchRemoteJson } from '@/lib/remoteJson';
import { importSession } from '@/lib/session';

interface ViewerPayload {
  snapshot: ResultSnapshot;
  editableSession: boolean;
}

function parseViewerPayload(json: string): ViewerPayload {
  try {
    const session = importSession(json);
    if (!session.result) {
      throw new Error('This older session has no embedded result to preview');
    }
    return { snapshot: session.result, editableSession: true };
  } catch (sessionError) {
    if (sessionError instanceof Error && sessionError.message.includes('no embedded result')) {
      throw sessionError;
    }
    return { snapshot: parseResultSnapshotJson(json), editableSession: false };
  }
}

export default function ViewerPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const sourceUrl = searchParams.get('url');
  const [snapshot, setSnapshot] = useState<ResultSnapshot | null>(null);
  const [editableSession, setEditableSession] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [urlInput, setUrlInput] = useState(sourceUrl ?? '');
  const [retry, setRetry] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!sourceUrl) return;
    let cancelled = false;
    setSnapshot(null);
    setError(null);
    fetchRemoteJson(sourceUrl)
      .then(parseViewerPayload)
      .then(payload => {
        if (cancelled) return;
        setSnapshot(payload.snapshot);
        setEditableSession(payload.editableSession);
      })
      .catch(cause => {
        if (!cancelled) setError(cause instanceof Error ? cause.message : 'Could not load the public session');
      });
    return () => { cancelled = true; };
  }, [sourceUrl, retry]);

  const handleFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const payload = parseViewerPayload(await readFileText(file));
      if (sourceUrl) {
        setSearchParams({}, { replace: true });
        setUrlInput('');
      }
      setSnapshot(payload.snapshot);
      setEditableSession(payload.editableSession);
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Invalid BRIGX result file');
    }
    event.target.value = '';
  };

  const fileInput = (
    <input
      ref={inputRef}
      type="file"
      accept=".json,.brigx-result.json,.brigx-session.json,application/json"
      className="hidden"
      aria-label="BRIGX result file"
      onChange={handleFile}
    />
  );

  if (snapshot) {
    const editUrl = sourceUrl && editableSession
      ? `/app?${new URLSearchParams({ url: sourceUrl }).toString()}`
      : undefined;
    return (
      <>
        <ProductNav />
        {fileInput}
        <ResultViewer
          snapshot={snapshot}
          mode={sourceUrl ? 'remote' : 'file'}
          onOpenFile={() => inputRef.current?.click()}
          editUrl={editUrl}
        />
      </>
    );
  }

  if (sourceUrl && !error) {
    return (
      <>
        <ProductNav />
        <main className="publication-page publication-message">Opening read-only result…</main>
      </>
    );
  }

  return (
    <>
      <ProductNav />
      <main className="publication-page publication-message preview-file-picker">
        <span className="product-kicker">BRIGX result viewer</span>
        <h1>{error ?? 'Open a read-only BRIGX result'}</h1>
        <p>Paste a public BRIGX session URL, or choose a BRIGX result or session file. Files are loaded directly in your browser.</p>
        <form
          className="preview-url-form"
          onSubmit={event => {
            event.preventDefault();
            const value = urlInput.trim();
            if (!value) return;
            if (value === sourceUrl) setRetry(count => count + 1);
            else setSearchParams({ url: value });
          }}
        >
          <label htmlFor="public-session-url">Public BRIGX session URL</label>
          <p id="public-session-help">Supports public GitHub files, GitLab.com, GitHub Gists and Zenodo. Up to 25 MB.</p>
          <div>
            <input
              id="public-session-url"
              aria-describedby="public-session-help"
              type="url"
              value={urlInput}
              onChange={event => setUrlInput(event.target.value)}
              placeholder="https://gitlab.com/owner/repo/-/blob/main/session.brigx-session.json"
              required
            />
            <button type="submit" className="gx-btn gx-btn-primary">Open in viewer</button>
          </div>
        </form>
        <button type="button" className="gx-btn gx-btn-primary" onClick={() => inputRef.current?.click()}>Choose result or session file</button>
        <Link to="/app">Return to BRIGX</Link>
        {fileInput}
      </main>
    </>
  );
}
