import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { THEMES, EBOOK_CHAPTERS } from '../constants/journalConfig.js';
import { downloadQuotesEbookPdf, filterQuotesForPdf } from '../utils/pdfExporter.js';

export function AppearanceModal({ isOpen, onClose, settings, onUpdateSettings }) {
  const [draft, setDraft] = useState(settings);

  useEffect(() => {
    if (isOpen) setDraft(settings);
  }, [isOpen, settings]);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    onUpdateSettings({
      ...draft,
      displayName: draft.displayName.trim() || 'Ansh',
      bookTitle: draft.bookTitle.trim() || 'LIGHTER DAYS',
      bookSubtitle: draft.bookSubtitle.trim() || 'A Pocket Anthology of Enduring Words',
    });
    onClose();
  };

  return (
    <div className="sheet-backdrop" role="dialog" aria-modal="true" aria-label="Book Appearance & Edition Settings">
      <form className="paper-modal" onSubmit={handleSave}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <div>
            <p className="chapter-numeral">Bindery & Typography</p>
            <h2 className="chapter-heading">Edition & Paper Settings</h2>
          </div>
          <button type="button" className="ink-btn" onClick={onClose}>
            <X size={15} /> Close
          </button>
        </div>

        <p className="chapter-epigraph">
          Customize your hardcover embossing, paper stock, type scale, and reading sound.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.85rem' }}>
          <div>
            <label className="field-label" htmlFor="eb-owner">Ex Libris Name</label>
            <input
              id="eb-owner"
              className="journal-input"
              value={draft.displayName}
              onChange={(e) => setDraft((p) => ({ ...p, displayName: e.target.value }))}
              maxLength={40}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="eb-title">Cover Title</label>
            <input
              id="eb-title"
              className="journal-input"
              value={draft.bookTitle}
              onChange={(e) => setDraft((p) => ({ ...p, bookTitle: e.target.value }))}
              maxLength={36}
            />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label className="field-label" htmlFor="eb-sub">Cover Subtitle</label>
            <input
              id="eb-sub"
              className="journal-input"
              value={draft.bookSubtitle}
              onChange={(e) => setDraft((p) => ({ ...p, bookSubtitle: e.target.value }))}
              maxLength={64}
            />
          </div>
        </div>

        <hr className="section-divider" />

        <label className="field-label">Paper & Hardcover Theme</label>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '0.6rem',
            marginTop: '0.35rem',
          }}
        >
          {THEMES.map((theme) => {
            const active = draft.theme === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => setDraft((p) => ({ ...p, theme: theme.id }))}
                style={{
                  textAlign: 'left',
                  padding: '0.65rem 0.75rem',
                  backgroundColor: 'var(--paper-secondary)',
                  border: active ? '2px solid var(--gold)' : '1px solid var(--paper-rule-strong)',
                  borderRadius: '2px',
                  cursor: 'pointer',
                  color: 'var(--ink)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                  <span
                    style={{
                      width: 14,
                      height: 14,
                      backgroundColor: theme.coverHex,
                      border: '1px solid rgba(0,0,0,0.3)',
                      display: 'inline-block',
                    }}
                  />
                  <span
                    style={{
                      width: 14,
                      height: 14,
                      backgroundColor: theme.paperHex,
                      border: '1px solid rgba(0,0,0,0.25)',
                      display: 'inline-block',
                    }}
                  />
                  <strong className="font-editorial" style={{ fontSize: '1rem' }}>
                    {theme.name}
                  </strong>
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)', lineHeight: 1.4 }}>
                  {theme.description}
                </div>
              </button>
            );
          })}
        </div>

        <hr className="section-divider" />

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.85rem' }}>
          <div>
            <span className="field-label" style={{ display: 'inline', marginRight: '0.5rem' }}>
              Type Scale:
            </span>
            {['small', 'medium', 'large'].map((sz) => (
              <button
                key={sz}
                type="button"
                className={`mood-stamp ${draft.fontSize === sz ? 'selected' : ''}`}
                style={{ marginRight: '0.3rem', textTransform: 'capitalize' }}
                onClick={() => setDraft((p) => ({ ...p, fontSize: sz }))}
              >
                {sz}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '1rem', fontSize: '0.85rem' }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={Boolean(draft.soundEnabled)}
                onChange={(e) => setDraft((p) => ({ ...p, soundEnabled: e.target.checked }))}
              />
              Page-turn paper sound
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={Boolean(draft.reducedMotion)}
                onChange={(e) => setDraft((p) => ({ ...p, reducedMotion: e.target.checked }))}
              />
              Reduced motion
            </label>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.55rem', marginTop: '1.2rem' }}>
          <button type="button" className="ink-btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="ink-btn primary">
            Apply Edition Settings
          </button>
        </div>
      </form>
    </div>
  );
}

export function ExportEbookModal({ isOpen, onClose, settings, keptQuoteIds }) {
  const [scope, setScope] = useState('all'); // 'all' | 'chapter' | 'kept'
  const [chapterId, setChapterId] = useState(EBOOK_CHAPTERS[0].id);
  const [notice, setNotice] = useState('');

  if (!isOpen) return null;

  const matchedChapters = filterQuotesForPdf({ scope, chapterId }, keptQuoteIds);
  const passageCount = matchedChapters.reduce((sum, ch) => sum + ch.quotes.length, 0);

  const handleDownload = () => {
    downloadQuotesEbookPdf({
      settings,
      options: { scope, chapterId },
      keptQuoteIds,
    });
    setNotice(`Typeset hardcover PDF downloaded (${passageCount} passages).`);
  };

  return (
    <div className="sheet-backdrop" role="dialog" aria-modal="true" aria-label="Export E-Book PDF">
      <div className="paper-modal">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <div>
            <p className="chapter-numeral">Typeset Edition Export</p>
            <h2 className="chapter-heading">Download Printed-Style PDF</h2>
          </div>
          <button type="button" className="ink-btn" onClick={onClose}>
            <X size={15} /> Close
          </button>
        </div>

        <p className="chapter-epigraph">
          Generates an A5 hardcover-proportioned PDF with an antique gold-framed leather cover page, chapter title leaves, cream rag pages, and numbered folios.
        </p>

        <label className="field-label">Choose Edition Scope</label>
        <div className="mood-row" style={{ marginBottom: '0.85rem' }}>
          {[
            { id: 'all', label: 'Complete Anthology (All 6 Chapters)' },
            { id: 'chapter', label: 'Single Chapter' },
            { id: 'kept', label: `Kept Passages (${keptQuoteIds.length})` },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`mood-stamp ${scope === opt.id ? 'selected' : ''}`}
              onClick={() => {
                setScope(opt.id);
                setNotice('');
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {scope === 'chapter' && (
          <div style={{ marginBottom: '0.85rem' }}>
            <label className="field-label" htmlFor="pdf-ch">Select Chapter</label>
            <select
              id="pdf-ch"
              className="journal-input"
              style={{ backgroundColor: 'var(--paper-secondary)', padding: '0.45rem' }}
              value={chapterId}
              onChange={(e) => setChapterId(e.target.value)}
            >
              {EBOOK_CHAPTERS.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  Chapter {ch.numeral} — {ch.title}
                </option>
              ))}
            </select>
          </div>
        )}

        <div
          style={{
            padding: '0.6rem 0.75rem',
            backgroundColor: 'var(--paper-secondary)',
            border: '1px solid var(--paper-rule)',
            fontSize: '0.85rem',
            marginBottom: '0.95rem',
          }}
        >
          Passages included in this PDF: <strong>{passageCount}</strong>
        </div>

        {notice && (
          <p style={{ fontSize: '0.84rem', color: 'var(--sage)', marginBottom: '0.85rem' }}>
            {notice}
          </p>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.55rem' }}>
          <button type="button" className="ink-btn" onClick={onClose}>
            Close
          </button>
          <button type="button" className="ink-btn primary" onClick={handleDownload}>
            Download Typeset PDF
          </button>
        </div>
      </div>
    </div>
  );
}
