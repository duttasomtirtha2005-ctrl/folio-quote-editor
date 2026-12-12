import { useEffect, useRef, useState } from 'react';
import { ChevronRight, LayoutGrid, RotateCcw, CircleHelp, X, Check } from 'lucide-react';
import { QuoteEditor } from './components/QuoteEditor';
import { mockQuotes } from './data/quotes';
import type { Quote } from './types';
export default function App() {
  const [quotes, setQuotes] = useState<Quote[]>(() => structuredClone(mockQuotes));
  const [active, setActive] = useState(0);
  const [status, setStatus] = useState<'ready' | 'loading' | 'error'>('loading');
  const [demo, setDemo] = useState('ready');
  const [saved, setSaved] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const help = useRef<HTMLDialogElement>(null);
  const reset = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    timer.current = setTimeout(() => setStatus('ready'), 650);
    return () => clearTimeout(timer.current);
  }, []);
  function load(index = active) {
    clearTimeout(timer.current);
    setActive(index);
    setStatus('loading');
    setDemo('ready');
    timer.current = setTimeout(() => setStatus('ready'), 650);
  }
  function demoState(value: string) {
    clearTimeout(timer.current);
    setDemo(value);
    if (value === 'empty') {
      setQuotes((current) => current.map((q, i) => (i === active ? { ...q, items: [] } : q)));
      setStatus('ready');
    } else setStatus(value as 'ready' | 'loading' | 'error');
  }
  return (
    <div className="app-shell" data-theme="dark-navy">
      <a className="skip-link" href="#main">
        Skip to quote editor
      </a>
      <header className="topbar">
        <a className="brand" href="./" aria-label="Folio home">
          folio<span>.</span>
        </a>
        <span className="workspace-divider" />
        <span className="workspace-name">Studio workspace</span>
        <span className="workspace-pill">PERSONAL WORKSPACE</span>
        <div className="topbar-right">
          <button
            className="icon-button help-button"
            aria-label="Help and keyboard tips"
            onClick={() => help.current?.showModal()}
          >
            <CircleHelp size={20} />
          </button>
          <span className="user-avatar" aria-label="User: Jamie Parker">
            JP
          </span>
        </div>
      </header>
      <div className="workspace">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <LayoutGrid size={15} />
          <span>Workspace</span>
          <ChevronRight size={13} />
          <span>Quotes</span>
          <ChevronRight size={13} />
          <span aria-current="page">{quotes[active].id}</span>
        </nav>
        <main id="main">
          <div className="page-heading">
            <div>
              <div className="title-line">
                <h1>Quote editor</h1>
                <span className="draft-badge">Draft</span>
              </div>
              <p>Great work starts with a clear quote.</p>
            </div>
            <button className="secondary reset-button" onClick={() => reset.current?.showModal()}>
              <RotateCcw size={15} />
              Reset quote
            </button>
          </div>
          <div className="project-bar">
            <div>
              <span className="project-symbol">
                <LayoutGrid size={20} />
              </span>
              <div>
                <span className="eyebrow">YOUR PROJECT</span>
                <h2>{quotes[active].title}</h2>
              </div>
            </div>
            <div className="dataset-select">
              <label htmlFor="dataset">Sample quote</label>
              <select
                id="dataset"
                value={active}
                onChange={(e) => {
                  setSaved(false);
                  load(Number(e.target.value));
                }}
              >
                <option value={0}>Acme Studio</option>
                <option value={1}>Orbit Labs</option>
              </select>
            </div>
          </div>
          <QuoteEditor
            key={active}
            quote={quotes[active]}
            status={status}
            onRetry={() => load()}
            onChange={(quote) => {
              setSaved(false);
              setQuotes((current) => current.map((q, i) => (i === active ? quote : q)));
            }}
          />
          <div className="demo-bar">
            <span>
              <span className="demo-badge">COMPONENT DEMO</span>Explore every state
            </span>
            <div>
              <label className="sr-only" htmlFor="demo-state">
                Demo state
              </label>
              <select id="demo-state" value={demo} onChange={(e) => demoState(e.target.value)}>
                <option value="ready">Ready</option>
                <option value="loading">Loading</option>
                <option value="empty">Empty</option>
                <option value="error">Error</option>
              </select>
            </div>
          </div>
        </main>
        <footer>
          <span className="footer-brand">folio.</span>
          <span>Thoughtful quotes. Better beginnings.</span>
          <span className="local-note">
            <Check size={13} />
            {saved ? 'Quote reset to sample data' : 'Demo workspace · changes stay in this tab'}
          </span>
        </footer>
      </div>
      <dialog ref={help} aria-labelledby="help-title">
        <div className="dialog-head">
          <h2 id="help-title">A little help</h2>
          <button
            className="icon-button"
            aria-label="Close help"
            onClick={() => help.current?.close()}
          >
            <X />
          </button>
        </div>
        <p>
          Edit item names, descriptions, quantities and unit prices directly. Totals update
          immediately; tax applies after the discount.
        </p>
        <p>
          Use Tab to move between fields and Escape to close a dialog. Review your quote before
          exporting it as a JSON file.
        </p>
        <p>
          Switch sample quotes to try the same component with a different client. The demo state
          selector shows loading, empty and error states. Reset restores the selected sample.
          Changes are held in memory and reset when you reload.
        </p>
      </dialog>
      <dialog ref={reset} aria-labelledby="reset-title">
        <div className="dialog-head">
          <h2 id="reset-title">Reset this quote?</h2>
          <button
            className="icon-button"
            aria-label="Cancel reset"
            onClick={() => reset.current?.close()}
          >
            <X />
          </button>
        </div>
        <p>Your edits to {quotes[active].client} will be replaced with the original sample data.</p>
        <div className="dialog-actions">
          <button className="secondary" onClick={() => reset.current?.close()}>
            Keep editing
          </button>
          <button
            className="primary"
            onClick={() => {
              clearTimeout(timer.current);
              setQuotes((current) =>
                current.map((q, i) => (i === active ? structuredClone(mockQuotes[active]) : q)),
              );
              setDemo('ready');
              setStatus('ready');
              setSaved(true);
              reset.current?.close();
            }}
          >
            Reset quote
          </button>
        </div>
      </dialog>
    </div>
  );
}
