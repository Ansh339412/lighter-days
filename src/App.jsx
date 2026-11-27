import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
} from 'react';
import HTMLFlipBook from 'react-pageflip';
import { useReducedMotion } from 'framer-motion';
import {
  Bookmark as BookmarkIcon,
  Download,
  Sliders,
  Volume2,
  VolumeX,
  BookOpen,
} from 'lucide-react';

import {
  DEFAULT_EBOOK_SETTINGS,
  EBOOK_CHAPTERS,
  TOTAL_PASSAGES_COUNT,
  buildBookPages,
  getFolioLabel,
} from './constants/journalConfig.js';
import { audioEngine } from './utils/audioEngine.js';
import ClosedHardcover from './components/ClosedHardcover.jsx';
import BookPageLeaf, { stopFlipPropagation } from './components/BookPageLeaf.jsx';
import { AppearanceModal, ExportEbookModal } from './components/EbookModals.jsx';

const SETTINGS_STORAGE_KEY = 'lighter_days_ebook_settings';
const KEPT_STORAGE_KEY = 'lighter_days_ebook_kept_quotes';

const EbookContext = createContext(null);

function loadStoredJson(key, fallback) {
  if (typeof window === 'undefined' || !window.localStorage) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (_e) {
    return fallback;
  }
}

function saveStoredJson(key, val) {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(val));
  } catch (_e) {}
}

export function computeBookGeometry(winW, winH) {
  const isMobile = winW < 900;
  if (isMobile) {
    const pageWidth = Math.max(288, Math.min(510, winW - 34));
    const pageHeight = Math.max(460, Math.min(720, winH - 150));
    return { isMobile: true, pageWidth, pageHeight };
  }
  const maxSpreadWidth = Math.min(1100, winW - 88);
  const pageWidth = Math.max(400, Math.floor(maxSpreadWidth / 2));
  const pageHeight = Math.max(510, Math.min(700, winH - 148));
  return { isMobile: false, pageWidth, pageHeight };
}

const BOOK_STRUCTURE = buildBookPages();
const TOTAL_PAGES = BOOK_STRUCTURE.pages.length;

// Individual E-Book Leaf subscribed to context so StPageFlip DOM stays rock-solid
const ConnectedEbookLeaf = React.forwardRef(function ConnectedEbookLeaf({ pageIndex }, ref) {
  const ctx = useContext(EbookContext);
  const pageDescriptor = BOOK_STRUCTURE.pages[pageIndex];

  let runningLeft = ctx.settings.bookTitle || 'LIGHTER DAYS';
  let runningRight = '';
  let centerAction = null;
  let body = null;

  if (pageDescriptor.type === 'frontispiece') {
    runningLeft = 'Ex Libris';
    runningRight = ctx.settings.editionLabel;
    body = (
      <div
        style={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '0.5rem 0.25rem',
        }}
      >
        <div
          style={{
            border: '1px solid var(--paper-rule-strong)',
            backgroundColor: 'var(--paper-secondary)',
            padding: '1.5rem 1.25rem',
            textAlign: 'center',
            marginTop: '0.35rem',
          }}
        >
          <p className="chapter-numeral" style={{ marginBottom: '0.45rem' }}>
            Ex Libris
          </p>
          <h2 className="chapter-heading" style={{ fontSize: '1.6rem', marginBottom: '0.25rem' }}>
            {ctx.settings.bookTitle}
          </h2>
          <p className="chapter-epigraph" style={{ marginBottom: '0.8rem' }}>
            {ctx.settings.bookSubtitle}
          </p>
          <div
            style={{
              width: 44,
              height: 1,
              backgroundColor: 'var(--gold)',
              margin: '0 auto 0.8rem',
            }}
          />
          <div className="font-editorial" style={{ fontSize: '1.12rem', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            {ctx.settings.displayName}
          </div>
          <div className="font-ui" style={{ fontSize: '0.68rem', color: 'var(--ink-muted)', marginTop: '0.25rem' }}>
            Six Chapters · {TOTAL_PASSAGES_COUNT} Enduring Passages
          </div>
        </div>

        <p
          style={{
            fontStyle: 'italic',
            fontSize: '0.9rem',
            lineHeight: 1.72,
            color: 'var(--ink-muted)',
            textAlign: 'center',
            padding: '0 0.5rem',
            margin: '1rem 0',
          }}
        >
          “A good book of short, honest words is meant to be opened anywhere — in the quiet before work begins, in the middle of a difficult week, or when evening asks you to set the day down.”
        </p>

        <div
          style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', flexWrap: 'wrap' }}
          onMouseDown={stopFlipPropagation}
          onPointerDown={stopFlipPropagation}
          onTouchStart={stopFlipPropagation}
        >
          <button
            type="button"
            className="ink-btn"
            onClick={() => ctx.setActiveModal('appearance')}
          >
            Paper & Theme
          </button>
          <button
            type="button"
            className="ink-btn"
            onClick={() => ctx.setActiveModal('export')}
          >
            Export PDF
          </button>
          <button type="button" className="ink-btn" onClick={ctx.handleCloseBook}>
            Close Cover
          </button>
        </div>
      </div>
    );
  } else if (pageDescriptor.type === 'toc') {
    runningLeft = 'Contents';
    runningRight = 'Anthology Index';
    const ribbonFolio = getFolioLabel(ctx.settings.ribbonPageIndex ?? 2);

    body = (
      <div
        style={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
        onMouseDown={stopFlipPropagation}
        onPointerDown={stopFlipPropagation}
        onTouchStart={stopFlipPropagation}
      >
        <div>
          <p className="chapter-numeral">Table of Contents</p>
          <h2 className="chapter-heading" style={{ marginBottom: '0.2rem' }}>
            Chapters
          </h2>
          <p className="chapter-epigraph" style={{ marginBottom: '0.7rem' }}>
            Drag any page corner, swipe across a leaf, or select a chapter to turn directly to it.
          </p>

          <ul className="toc-list">
            {EBOOK_CHAPTERS.map((ch) => {
              const targetIdx = BOOK_STRUCTURE.chapterStartIndices[ch.id];
              return (
                <li key={ch.id}>
                  <button
                    type="button"
                    className="toc-item-btn"
                    onClick={() => ctx.turnToPage(targetIdx)}
                  >
                    <span className="toc-numeral">{ch.numeral}</span>
                    <span style={{ display: 'flex', flexDirection: 'column' }}>
                      <span className="toc-chapter-title">{ch.title}</span>
                      <span className="toc-chapter-sub" style={{ marginLeft: 0 }}>
                        {ch.subtitle}
                      </span>
                    </span>
                    <span className="toc-leader" aria-hidden="true" />
                    <span className="toc-folio">{getFolioLabel(targetIdx)}</span>
                  </button>
                </li>
              );
            })}

            <li>
              <button
                type="button"
                className="toc-item-btn"
                onClick={() => ctx.turnToPage(BOOK_STRUCTURE.keptStartIndex)}
              >
                <span className="toc-numeral">★</span>
                <span style={{ display: 'flex', flexDirection: 'column' }}>
                  <span className="toc-chapter-title">
                    Kept Passages ({ctx.keptQuoteIds.length})
                  </span>
                  <span className="toc-chapter-sub" style={{ marginLeft: 0 }}>
                    Passages marked for return reading
                  </span>
                </span>
                <span className="toc-leader" aria-hidden="true" />
                <span className="toc-folio">
                  {getFolioLabel(BOOK_STRUCTURE.keptStartIndex)}
                </span>
              </button>
            </li>
          </ul>
        </div>

        <div
          style={{
            paddingTop: '0.65rem',
            borderTop: '1px solid var(--paper-rule)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.5rem',
            flexWrap: 'wrap',
          }}
        >
          <span style={{ fontSize: '0.8rem', fontStyle: 'italic', color: 'var(--ink-muted)' }}>
            Silk ribbon rests at folio {ribbonFolio}
          </span>
          <button
            type="button"
            className="ink-btn primary"
            onClick={() => ctx.turnToPage(ctx.settings.ribbonPageIndex ?? 2)}
          >
            Open to Ribbon (p. {ribbonFolio})
          </button>
        </div>
      </div>
    );
  } else if (pageDescriptor.type === 'chapter-opener') {
    const { chapter } = pageDescriptor;
    runningLeft = `Chapter ${chapter.numeral}`;
    runningRight = chapter.title;
    body = (
      <div className="chapter-opener-plate">
        <p className="chapter-numeral" style={{ fontSize: '0.86rem' }}>
          Chapter {chapter.numeral}
        </p>
        <h2
          className="chapter-heading"
          style={{ fontSize: '1.9rem', marginTop: '0.25rem', marginBottom: '0.45rem' }}
        >
          {chapter.title}
        </h2>
        <p className="chapter-epigraph" style={{ maxWidth: '34ch', margin: 0 }}>
          {chapter.subtitle}
        </p>
        <div className="chapter-opener-ornament" aria-hidden="true" />
        <p
          style={{
            fontSize: '0.92rem',
            lineHeight: 1.76,
            color: 'var(--ink)',
            maxWidth: '38ch',
            margin: 0,
          }}
        >
          {chapter.epigraph}
        </p>
      </div>
    );
  } else if (pageDescriptor.type === 'quote') {
    const { chapter, quoteObj } = pageDescriptor;
    const isKept = ctx.keptQuoteIds.includes(quoteObj.id);
    runningLeft = `Chapter ${chapter.numeral} · ${chapter.title}`;
    runningRight = `Passage ${quoteObj.number}`;

    centerAction = (
      <button
        type="button"
        className="page-turn-inline-btn"
        style={{
          color: isKept ? 'var(--gold)' : 'var(--ink-muted)',
          fontWeight: isKept ? 600 : 400,
        }}
        onClick={() => ctx.toggleKeepQuote(quoteObj.id)}
        aria-label={isKept ? 'Remove passage from Kept list' : 'Keep this passage'}
      >
        {isKept ? '★ Kept' : '☆ Keep Passage'}
      </button>
    );

    body = (
      <article className="quote-leaf-layout">
        <p className="quote-passage-number">Passage {quoteObj.number}</p>
        <blockquote className="quote-blockquote">“{quoteObj.quote}”</blockquote>
        <p className="quote-attribution">— {quoteObj.author}</p>
        {quoteObj.source && <p className="quote-source">{quoteObj.source}</p>}
        <div className="quote-ornament-rule" aria-hidden="true" />
        {quoteObj.reflection && <p className="quote-reflection">{quoteObj.reflection}</p>}
      </article>
    );
  } else if (pageDescriptor.type === 'kept-passages') {
    runningLeft = 'Index of Favourites';
    runningRight = 'Kept Passages';

    // Map keptQuoteIds back to quote objects + their page indices
    const keptEntries = [];
    BOOK_STRUCTURE.pages.forEach((p, idx) => {
      if (p.type === 'quote' && ctx.keptQuoteIds.includes(p.quoteObj.id)) {
        keptEntries.push({
          ...p.quoteObj,
          chapterNumeral: p.chapter.numeral,
          pageIndex: idx,
        });
      }
    });

    body = (
      <div
        onMouseDown={stopFlipPropagation}
        onPointerDown={stopFlipPropagation}
        onTouchStart={stopFlipPropagation}
      >
        <p className="chapter-numeral">Personal Markings</p>
        <h2 className="chapter-heading">Kept Passages</h2>
        <p className="chapter-epigraph">
          Passages you marked with a star while reading. Select any line to turn back to its leaf.
        </p>

        {keptEntries.length === 0 ? (
          <p style={{ fontStyle: 'italic', color: 'var(--ink-muted)', marginTop: '1rem' }}>
            No passages marked yet. Tap “☆ Keep Passage” at the foot of any quote leaf to preserve it here.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            {keptEntries.map((item) => (
              <div
                key={item.id}
                style={{
                  padding: '0.55rem 0.7rem',
                  borderLeft: '2px solid var(--gold)',
                  backgroundColor: 'var(--paper-secondary)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.4rem' }}>
                  <span className="font-ui" style={{ fontSize: '0.65rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--gold)' }}>
                    Passage {item.number} · {item.author}
                  </span>
                  <div style={{ display: 'flex', gap: '0.35rem' }}>
                    <button
                      type="button"
                      className="page-turn-inline-btn"
                      onClick={() => ctx.turnToPage(item.pageIndex)}
                    >
                      p. {getFolioLabel(item.pageIndex)} →
                    </button>
                    <button
                      type="button"
                      className="page-turn-inline-btn"
                      onClick={() => ctx.toggleKeepQuote(item.id)}
                      aria-label="Remove from Kept Passages"
                    >
                      ×
                    </button>
                  </div>
                </div>
                <p style={{ margin: '0.25rem 0 0', fontSize: '0.84rem', fontStyle: 'italic' }}>
                  “{item.quote}”
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  } else if (pageDescriptor.type === 'colophon') {
    runningLeft = 'Colophon';
    runningRight = ctx.settings.bookTitle;
    body = (
      <div className="chapter-opener-plate">
        <p className="chapter-numeral">Colophon</p>
        <h3 className="chapter-heading" style={{ fontSize: '1.45rem' }}>
          {ctx.settings.bookTitle}
        </h3>
        <div className="chapter-opener-ornament" aria-hidden="true" />
        <p
          style={{
            fontSize: '0.86rem',
            lineHeight: 1.75,
            color: 'var(--ink-muted)',
            maxWidth: '34ch',
            margin: '0 0 1.3rem',
          }}
        >
          Typeset in Cormorant Garamond and Lora upon warm rag paper leaves. Bound digitally as a private pocket edition for{' '}
          <strong>{ctx.settings.displayName}</strong>.
        </p>

        <div
          style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}
          onMouseDown={stopFlipPropagation}
          onPointerDown={stopFlipPropagation}
          onTouchStart={stopFlipPropagation}
        >
          <button type="button" className="ink-btn" onClick={() => ctx.turnToPage(1)}>
            Return to Contents
          </button>
          <button type="button" className="ink-btn primary" onClick={ctx.handleCloseBook}>
            Close Hardcover
          </button>
        </div>
      </div>
    );
  }

  return (
    <BookPageLeaf
      ref={ref}
      pageIndex={pageIndex}
      totalPages={TOTAL_PAGES}
      runningLeft={runningLeft}
      runningRight={runningRight}
      onPrevPage={ctx.flipPrev}
      onNextPage={ctx.flipNext}
      centerAction={centerAction}
    >
      {body}
    </BookPageLeaf>
  );
});

export default function App() {
  const osReducedMotion = useReducedMotion();

  const [settings, setSettings] = useState(() => ({
    ...DEFAULT_EBOOK_SETTINGS,
    ...(loadStoredJson(SETTINGS_STORAGE_KEY, null) || {}),
  }));

  const [keptQuoteIds, setKeptQuoteIds] = useState(() =>
    loadStoredJson(KEPT_STORAGE_KEY, [])
  );

  const [isBookOpen, setIsBookOpen] = useState(false);
  const [isOpeningCover, setIsOpeningCover] = useState(false);
  const [currentPageIndex, setCurrentPageIndex] = useState(() => {
    const saved = loadStoredJson(SETTINGS_STORAGE_KEY, null)?.lastOpenedPage;
    return Number.isInteger(saved) ? Math.max(0, Math.min(TOTAL_PAGES - 1, saved)) : 2;
  });

  // Modals: null | 'appearance' | 'export'
  const [activeModal, setActiveModal] = useState(null);

  const [geometry, setGeometry] = useState(() =>
    typeof window !== 'undefined'
      ? computeBookGeometry(window.innerWidth, window.innerHeight)
      : { isMobile: false, pageWidth: 500, pageHeight: 640 }
  );

  const flipBookRef = useRef(null);
  const effectiveReducedMotion = Boolean(osReducedMotion || settings.reducedMotion);

  // Apply paper theme & type scale
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme || 'classic-ivory');
    document.documentElement.setAttribute('data-font-size', settings.fontSize || 'medium');
  }, [settings.theme, settings.fontSize]);

  // Debounced resize handler
  useEffect(() => {
    let timer = null;
    const onResize = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        setGeometry(computeBookGeometry(window.innerWidth, window.innerHeight));
      }, 150);
    };
    window.addEventListener('resize', onResize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  useEffect(() => {
    return () => {
      audioEngine.dispose();
    };
  }, []);

  const handleUpdateSettings = useCallback((nextSettings) => {
    setSettings(nextSettings);
    saveStoredJson(SETTINGS_STORAGE_KEY, nextSettings);
  }, []);

  const toggleKeepQuote = useCallback((quoteId) => {
    setKeptQuoteIds((prev) => {
      const next = prev.includes(quoteId)
        ? prev.filter((id) => id !== quoteId)
        : [...prev, quoteId];
      saveStoredJson(KEPT_STORAGE_KEY, next);
      return next;
    });
  }, []);

  const handleOpenBook = () => {
    if (effectiveReducedMotion) {
      setIsBookOpen(true);
      return;
    }
    setIsOpeningCover(true);
    if (settings.soundEnabled) {
      audioEngine.playPageTurn();
    }
    setTimeout(() => {
      setIsBookOpen(true);
      setIsOpeningCover(false);
    }, 560);
  };

  const handleCloseBook = useCallback(() => {
    setIsBookOpen(false);
  }, []);

  const turnToPage = useCallback(
    (targetPage) => {
      const clamped = Math.max(0, Math.min(TOTAL_PAGES - 1, targetPage));
      const api = flipBookRef.current?.pageFlip?.();
      if (api) {
        if (effectiveReducedMotion) {
          api.turnToPage(clamped);
        } else {
          api.flip(clamped);
        }
      }
      setCurrentPageIndex(clamped);
    },
    [effectiveReducedMotion]
  );

  const flipPrev = useCallback(() => {
    const api = flipBookRef.current?.pageFlip?.();
    if (api) {
      if (effectiveReducedMotion) api.turnToPrevPage();
      else api.flipPrev();
    }
  }, [effectiveReducedMotion]);

  const flipNext = useCallback(() => {
    const api = flipBookRef.current?.pageFlip?.();
    if (api) {
      if (effectiveReducedMotion) api.turnToNextPage();
      else api.flipNext();
    }
  }, [effectiveReducedMotion]);

  const handlePageFlipEvent = useCallback(
    (e) => {
      const nextIdx = Number(e?.data ?? 0);
      setCurrentPageIndex(nextIdx);
      if (settings.soundEnabled) {
        audioEngine.playPageTurn();
      }
      setSettings((prev) => {
        const updated = { ...prev, lastOpenedPage: nextIdx };
        saveStoredJson(SETTINGS_STORAGE_KEY, updated);
        return updated;
      });
    },
    [settings.soundEnabled]
  );

  // Keyboard arrow navigation
  useEffect(() => {
    if (!isBookOpen || activeModal) return undefined;
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'select' || tag === 'textarea') return;
      if (e.key === 'ArrowRight') {
        flipNext();
      } else if (e.key === 'ArrowLeft') {
        flipPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isBookOpen, activeModal, flipNext, flipPrev]);

  const isCurrentSpreadBookmarked = useMemo(() => {
    const rb = settings.ribbonPageIndex ?? 2;
    if (geometry.isMobile) return rb === currentPageIndex;
    return currentPageIndex - (currentPageIndex % 2) === rb - (rb % 2);
  }, [settings.ribbonPageIndex, currentPageIndex, geometry.isMobile]);

  const placeRibbonHere = useCallback(() => {
    handleUpdateSettings({
      ...settings,
      ribbonPageIndex: currentPageIndex,
    });
  }, [settings, currentPageIndex, handleUpdateSettings]);

  const activeChapterId = useMemo(() => {
    if (currentPageIndex < 2) return 'contents';
    if (currentPageIndex >= BOOK_STRUCTURE.keptStartIndex) return 'kept';
    let current = EBOOK_CHAPTERS[0].id;
    for (const ch of EBOOK_CHAPTERS) {
      if (currentPageIndex >= BOOK_STRUCTURE.chapterStartIndices[ch.id]) {
        current = ch.id;
      }
    }
    return current;
  }, [currentPageIndex]);

  const contextValue = useMemo(
    () => ({
      settings,
      keptQuoteIds,
      toggleKeepQuote,
      setActiveModal,
      handleCloseBook,
      turnToPage,
      flipPrev,
      flipNext,
    }),
    [settings, keptQuoteIds, toggleKeepQuote, handleCloseBook, turnToPage, flipPrev, flipNext]
  );

  const flipBookPages = useMemo(
    () =>
      Array.from({ length: TOTAL_PAGES }, (_, idx) => (
        <ConnectedEbookLeaf key={`ebook-leaf-${idx}`} pageIndex={idx} />
      )),
    []
  );

  const flipBookInstanceKey = `${geometry.isMobile ? 'mobile' : 'desktop'}-${geometry.pageWidth}x${geometry.pageHeight}`;

  return (
    <EbookContext.Provider value={contextValue}>
      <div className="desk-stage">
        {/* Subtle Paper Grain Overlay */}
        <svg className="paper-grain-overlay" aria-hidden="true">
          <filter id="paper-noise-filter">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.82"
              numOctaves="3"
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#paper-noise-filter)" />
        </svg>

        {/* Quiet Top Desk Bar */}
        <header className="desk-topbar">
          <button
            type="button"
            className="desk-brand"
            onClick={() => (isBookOpen ? turnToPage(0) : handleOpenBook())}
            title={isBookOpen ? 'Turn to Ex Libris Frontispiece' : 'Open Hardcover Book'}
          >
            <span className="desk-brand-title">{settings.bookTitle || 'LIGHTER DAYS'}</span>
            <span className="desk-brand-owner">
              {settings.displayName || 'Ansh'}’s Edition
            </span>
          </button>

          <nav className="desk-actions" aria-label="E-book reading controls">
            {isBookOpen && (
              <button
                type="button"
                className="desk-btn"
                onClick={() => turnToPage(1)}
                title="Table of Contents"
              >
                <BookOpen size={14} />
                <span>Contents</span>
              </button>
            )}

            {isBookOpen && (
              <button
                type="button"
                className={`desk-btn ${isCurrentSpreadBookmarked ? 'is-active' : ''}`}
                onClick={() =>
                  isCurrentSpreadBookmarked
                    ? turnToPage(1)
                    : turnToPage(settings.ribbonPageIndex ?? 2)
                }
                title="Jump to Silk Ribbon Bookmark"
              >
                <BookmarkIcon size={14} />
                <span>Ribbon (p. {getFolioLabel(settings.ribbonPageIndex ?? 2)})</span>
              </button>
            )}

            <button
              type="button"
              className={`desk-btn ${settings.soundEnabled ? 'is-active' : ''}`}
              onClick={() =>
                handleUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled })
              }
              aria-label={
                settings.soundEnabled ? 'Disable page-turn sound' : 'Enable page-turn sound'
              }
              title="Toggle page-turn paper rustle"
            >
              {settings.soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
            </button>

            <button
              type="button"
              className="desk-btn"
              onClick={() => setActiveModal('appearance')}
              title="Paper Themes, Type Scale & Cover Title"
            >
              <Sliders size={14} />
              <span>Theme</span>
            </button>

            <button
              type="button"
              className="desk-btn"
              onClick={() => setActiveModal('export')}
              title="Download Typeset Hardcover PDF"
            >
              <Download size={14} />
              <span>PDF</span>
            </button>
          </nav>
        </header>

        {/* Main Stage: Closed 3D Leather Hardcover OR Open Hardcover Spread */}
        {!isBookOpen ? (
          <ClosedHardcover
            settings={settings}
            onOpenBook={handleOpenBook}
            isOpening={isOpeningCover}
            reducedMotion={effectiveReducedMotion}
          />
        ) : (
          <main className="open-book-workspace">
            <div className="open-book-casing">
              {/* Interactive Silk Ribbon Bookmark */}
              <button
                type="button"
                className={`book-ribbon-bookmark ${geometry.isMobile ? 'is-mobile' : ''} ${
                  isCurrentSpreadBookmarked ? 'is-current-spread' : ''
                }`}
                onClick={placeRibbonHere}
                aria-label={
                  isCurrentSpreadBookmarked
                    ? 'Silk ribbon marks this spread'
                    : 'Move silk ribbon bookmark to this spread'
                }
                title={
                  isCurrentSpreadBookmarked
                    ? 'Silk ribbon marks this spread'
                    : 'Click to place silk ribbon bookmark on this spread'
                }
              />

              <div className={`open-book-paper-stack ${geometry.isMobile ? 'is-mobile' : ''}`}>
                {!geometry.isMobile && (
                  <>
                    <div className="book-central-spine" aria-hidden="true" />
                    <div className="book-central-stitch" aria-hidden="true" />
                  </>
                )}

                <HTMLFlipBook
                  key={flipBookInstanceKey}
                  ref={flipBookRef}
                  className="journal-flipbook"
                  style={{
                    width: geometry.isMobile ? geometry.pageWidth : geometry.pageWidth * 2,
                    height: geometry.pageHeight,
                  }}
                  width={geometry.pageWidth}
                  height={geometry.pageHeight}
                  size="fixed"
                  minWidth={280}
                  maxWidth={640}
                  minHeight={420}
                  maxHeight={820}
                  startZIndex={0}
                  autoSize={true}
                  showCover={false}
                  mobileScrollSupport={true}
                  clickEventForward={true}
                  usePortrait={geometry.isMobile}
                  startPage={currentPageIndex}
                  drawShadow={!effectiveReducedMotion}
                  maxShadowOpacity={0.32}
                  flippingTime={effectiveReducedMotion ? 120 : 680}
                  swipeDistance={30}
                  showPageCorners={!effectiveReducedMotion}
                  disableFlipByClick={false}
                  useMouseEvents={true}
                  renderOnlyPageLengthChange={true}
                  onFlip={handlePageFlipEvent}
                >
                  {flipBookPages}
                </HTMLFlipBook>
              </div>
            </div>
          </main>
        )}

        {/* Quiet Chapter Strip */}
        <footer className="desk-chapter-strip" aria-label="Chapter navigation">
          {isBookOpen ? (
            <>
              <button
                type="button"
                className={`chapter-index-pill ${activeChapterId === 'contents' ? 'active' : ''}`}
                onClick={() => turnToPage(1)}
              >
                Contents
              </button>
              {EBOOK_CHAPTERS.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  className={`chapter-index-pill ${activeChapterId === ch.id ? 'active' : ''}`}
                  onClick={() => turnToPage(BOOK_STRUCTURE.chapterStartIndices[ch.id])}
                >
                  {ch.shortLabel}
                </button>
              ))}
              <button
                type="button"
                className={`chapter-index-pill ${activeChapterId === 'kept' ? 'active' : ''}`}
                onClick={() => turnToPage(BOOK_STRUCTURE.keptStartIndex)}
              >
                ★ Kept ({keptQuoteIds.length})
              </button>
              <button
                type="button"
                className="chapter-index-pill"
                onClick={handleCloseBook}
              >
                Close Book
              </button>
            </>
          ) : (
            <span
              className="font-serif-body"
              style={{ fontSize: '0.8rem', fontStyle: 'italic', color: 'var(--desk-ink)', opacity: 0.78 }}
            >
              Six chapters · {TOTAL_PASSAGES_COUNT} enduring passages · Drag corners or swipe to turn leaves
            </span>
          )}
        </footer>

        <AppearanceModal
          isOpen={activeModal === 'appearance'}
          onClose={() => setActiveModal(null)}
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
        />

        <ExportEbookModal
          isOpen={activeModal === 'export'}
          onClose={() => setActiveModal(null)}
          settings={settings}
          keptQuoteIds={keptQuoteIds}
        />
      </div>
    </EbookContext.Provider>
  );
}
