import { useId, useRef, useState } from 'react';
import {
  Plus,
  Trash2,
  FileText,
  Check,
  Download,
  RotateCcw,
  AlertCircle,
  LoaderCircle,
  X,
  Eye,
} from 'lucide-react';
import type { LineItem, QuoteEditorProps } from '../types';
import { isValidQuote, itemTotal, money, numericError, totals } from '../lib/quote';

export function QuoteEditor({ quote, onChange, status = 'ready', onRetry }: QuoteEditorProps) {
  const prefix = useId();
  const [notice, setNotice] = useState('');
  const [preview, setPreview] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const sum = totals(quote);
  const formatMoney = (minorUnits: number) => money(minorUnits, quote.currency);
  const valid = isValidQuote(quote);
  function updateItem(id: string, patch: Partial<LineItem>) {
    onChange({
      ...quote,
      items: quote.items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    });
    setNotice('');
  }
  function addItem() {
    const id = crypto.randomUUID();
    onChange({
      ...quote,
      items: [...quote.items, { id, name: '', description: '', quantity: '1', rate: '0' }],
    });
    setNotice('Line item added.');
    requestAnimationFrame(() => document.getElementById(`${prefix}-${id}-name`)?.focus());
  }
  function download() {
    const blob = new Blob([JSON.stringify({ ...quote, totalsInMinorUnits: sum }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${quote.id}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice('Quote exported as JSON.');
  }
  function numericField(item: LineItem, field: 'quantity' | 'rate', index: number) {
    const error = numericError(item[field], field);
    const id = `${prefix}-${item.id}-${field}`;
    return (
      <div className={`numeric-field ${field}`}>
        <label className="sr-only" htmlFor={id}>
          {field === 'rate' ? 'Unit price' : 'Quantity'} for item {index + 1}
        </label>
        <div className="input-wrap">
          {field === 'rate' && <span>{quote.currency === 'INR' ? '₹' : '$'}</span>}
          <input
            id={id}
            inputMode="decimal"
            value={item[field]}
            aria-invalid={!!error}
            aria-describedby={error ? `${id}-error` : undefined}
            onChange={(e) => updateItem(item.id, { [field]: e.target.value })}
          />
        </div>
        {error && (
          <small className="field-error" id={`${id}-error`}>
            {error}
          </small>
        )}
      </div>
    );
  }
  if (status === 'loading')
    return (
      <section className="state-card" aria-busy="true" aria-label="Loading quotation">
        <LoaderCircle className="spin" size={32} />
        <h2>Getting your quote ready</h2>
        <p>Loading the project details and line items…</p>
      </section>
    );
  if (status === 'error')
    return (
      <section className="state-card" role="alert">
        <AlertCircle size={32} />
        <h2>We couldn’t load this quote</h2>
        <p>Your changes are still here. Try loading it again.</p>
        <button className="primary" onClick={onRetry}>
          <RotateCcw size={16} />
          Try again
        </button>
      </section>
    );
  return (
    <>
      <div className="editor-grid">
        <div className="editor-main">
          <section className="card project-card" aria-labelledby={`${prefix}-details`}>
            <div className="card-heading">
              <h2 id={`${prefix}-details`}>Quote details</h2>
              <span className="muted">{quote.id}</span>
            </div>
            <div className="details-grid">
              <div>
                <span className="eyebrow">PREPARED FOR</span>
                <div className="client">
                  <span className="avatar">{quote.initials}</span>
                  <div>
                    <strong>{quote.client}</strong>
                    <span>{quote.email}</span>
                  </div>
                </div>
              </div>
              <div className="date-block">
                <span className="eyebrow">ISSUED ON</span>
                <strong>{formatDate(quote.issued)}</strong>
              </div>
              <div className="date-block">
                <span className="eyebrow">VALID UNTIL</span>
                <strong>{formatDate(quote.validUntil)}</strong>
              </div>
            </div>
          </section>
          <section className="card items-card" aria-labelledby={`${prefix}-items`}>
            <div className="card-heading">
              <div className="heading-inline">
                <h2 id={`${prefix}-items`}>Line items</h2>
                <span className="count">{quote.items.length}</span>
              </div>
              <span className="muted">All amounts in {quote.currency}</span>
            </div>
            {quote.items.length ? (
              <>
                <div className="table-heading" aria-hidden="true">
                  <span>ITEM & DESCRIPTION</span>
                  <span>QTY</span>
                  <span>UNIT PRICE</span>
                  <span>AMOUNT</span>
                  <span />
                </div>
                <div className="item-list">
                  {quote.items.map((item, index) => (
                    <div className="item-row" key={item.id}>
                      <div className="item-description">
                        <span className="item-number" aria-hidden="true">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <div>
                          <label className="sr-only" htmlFor={`${prefix}-${item.id}-name`}>
                            Item {index + 1} name
                          </label>
                          <input
                            id={`${prefix}-${item.id}-name`}
                            className="name-input"
                            placeholder="Item name"
                            maxLength={120}
                            value={item.name}
                            aria-invalid={!item.name.trim()}
                            aria-describedby={
                              !item.name.trim() ? `${prefix}-${item.id}-name-error` : undefined
                            }
                            onChange={(e) => updateItem(item.id, { name: e.target.value })}
                          />
                          {!item.name.trim() && (
                            <small className="field-error" id={`${prefix}-${item.id}-name-error`}>
                              Item name is required
                            </small>
                          )}
                          <label className="sr-only" htmlFor={`${prefix}-${item.id}-description`}>
                            Item {index + 1} description
                          </label>
                          <input
                            id={`${prefix}-${item.id}-description`}
                            className="description-input"
                            placeholder="Add a description (optional)"
                            maxLength={250}
                            value={item.description}
                            onChange={(e) => updateItem(item.id, { description: e.target.value })}
                          />
                        </div>
                      </div>
                      {numericField(item, 'quantity', index)}
                      {numericField(item, 'rate', index)}
                      <div className="row-amount">
                        <span className="mobile-label">Amount</span>
                        <strong>{formatMoney(itemTotal(item))}</strong>
                      </div>
                      <button
                        className="icon-button remove"
                        aria-label={`Remove item ${index + 1}: ${item.name || 'Untitled'}`}
                        onClick={() => {
                          onChange({
                            ...quote,
                            items: quote.items.filter((row) => row.id !== item.id),
                          });
                          setNotice('Line item removed.');
                          addButton.current?.focus();
                        }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="empty-state">
                <FileText size={30} />
                <h3>A fresh start for your next quote</h3>
                <p>Add your first line item to start building the project.</p>
              </div>
            )}
            <div className="add-row">
              <button ref={addButton} className="text-button" onClick={addItem}>
                <Plus size={17} />
                Add line item
              </button>
              <span>Make room for the details.</span>
            </div>
          </section>
          <section className="card notes-card">
            <div className="card-heading">
              <h2>
                <label htmlFor={`${prefix}-notes`}>Notes & payment terms</label>
              </h2>
              <span className="optional">Optional</span>
            </div>
            <textarea
              id={`${prefix}-notes`}
              maxLength={2000}
              rows={3}
              placeholder="Add a personal note or payment terms…"
              value={quote.notes}
              onChange={(e) => onChange({ ...quote, notes: e.target.value })}
            />
            <p className="note-help">These details will be included in your quote.</p>
          </section>
        </div>
        <aside className="summary-column" aria-label="Quote summary">
          <section className="card summary-card">
            <div className="card-heading">
              <h2>Quote summary</h2>
              <FileText size={19} className="muted" />
            </div>
            <div className="summary-body">
              <div className="summary-line">
                <span>Subtotal</span>
                <strong data-testid="subtotal">{formatMoney(sum.subtotal)}</strong>
              </div>
              {(['discount', 'tax'] as const).map((field) => {
                const error = numericError(quote[field], 'percent');
                const id = `${prefix}-${field}`;
                return (
                  <div className="adjustment" key={field}>
                    <div className="summary-line">
                      <label htmlFor={id}>
                        {field === 'discount' ? 'Discount' : 'Tax'}
                        <span className="percent-input">
                          <input
                            id={id}
                            aria-label={`${field === 'discount' ? 'Discount' : 'Tax'} percentage`}
                            inputMode="decimal"
                            value={quote[field]}
                            aria-invalid={!!error}
                            aria-describedby={error ? `${id}-error` : undefined}
                            onChange={(e) => onChange({ ...quote, [field]: e.target.value })}
                          />
                          <span>%</span>
                        </span>
                      </label>
                      <strong>
                        {field === 'discount' ? '−' : ''}
                        {formatMoney(sum[field])}
                      </strong>
                    </div>
                    {error && (
                      <small className="field-error" id={`${id}-error`}>
                        {error}
                      </small>
                    )}
                  </div>
                );
              })}
              <div className="total-block">
                <div>
                  <span>Total amount</span>
                  <span className="currency">{quote.currency}</span>
                </div>
                <strong data-testid="total">{formatMoney(sum.total)}</strong>
                <span>Tax calculated after discount</span>
              </div>
              <button
                className="primary full"
                disabled={!valid}
                onClick={() => {
                  setPreview(true);
                  dialog.current?.showModal();
                }}
              >
                <Eye size={17} />
                Review quote
              </button>
              <button className="secondary full" disabled={!valid} onClick={download}>
                <Download size={16} />
                Export quote
              </button>
              {!valid && (
                <p className="validation-hint">
                  {quote.items.length
                    ? 'Complete the highlighted fields to review or export.'
                    : 'Add a line item to review or export your quote.'}
                </p>
              )}
              <p className="summary-foot">
                <Check size={14} />
                Totals update as you type
              </p>
            </div>
          </section>
          <div className="tip">
            <span className="tip-icon">✦</span>
            <div>
              <strong>Clarity makes a great first impression.</strong>
              <p>A little detail in your line items helps clients see the value in your work.</p>
            </div>
          </div>
        </aside>
      </div>
      <div className="notice" role="status" aria-live="polite">
        {notice}
      </div>
      <dialog ref={dialog} onClose={() => setPreview(false)} aria-labelledby={`${prefix}-review`}>
        <div className="dialog-head">
          <span className="brand small-brand">
            folio<span>.</span>
          </span>
          <button
            className="icon-button"
            aria-label="Close quote preview"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
        </div>
        {preview && (
          <>
            <span className="eyebrow">QUOTATION · {quote.id}</span>
            <h2 id={`${prefix}-review`}>{quote.title}</h2>
            <p className="muted">
              Prepared for {quote.client} · Valid until {formatDate(quote.validUntil)}
            </p>
            <div className="preview-items">
              {quote.items.map((item) => (
                <div key={item.id}>
                  <div>
                    <strong>{item.name}</strong>
                    <p>{item.description}</p>
                    <small>
                      {item.quantity} × {formatMoney(Math.round(Number(item.rate) * 100))}
                    </small>
                  </div>
                  <strong>{formatMoney(itemTotal(item))}</strong>
                </div>
              ))}
            </div>
            <div className="preview-totals">
              <p>
                Subtotal <strong>{formatMoney(sum.subtotal)}</strong>
              </p>
              <p>
                Discount ({quote.discount}%) <strong>−{formatMoney(sum.discount)}</strong>
              </p>
              <p>
                Tax ({quote.tax}%) <strong>{formatMoney(sum.tax)}</strong>
              </p>
              <p className="preview-total">
                Total <strong>{formatMoney(sum.total)}</strong>
              </p>
            </div>
            <p className="preview-notes">{quote.notes}</p>
            <button className="primary full" onClick={download}>
              <Download size={16} />
              Export quote as JSON
            </button>
          </>
        )}
      </dialog>
    </>
  );
}
function formatDate(value: string) {
  return new Date(`${value}T12:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
