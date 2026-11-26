import React from 'react';
import { getFolioLabel } from '../constants/journalConfig.js';

export function stopFlipPropagation(e) {
  e.stopPropagation();
}

const BookPageLeaf = React.forwardRef(function BookPageLeaf(
  {
    pageIndex,
    totalPages,
    runningLeft,
    runningRight,
    onPrevPage,
    onNextPage,
    centerAction,
    children,
  },
  ref
) {
  const isLeft = pageIndex % 2 === 0;
  const folio = getFolioLabel(pageIndex);

  return (
    <div
      ref={ref}
      className={`book-page ${isLeft ? '--left' : '--right'}`}
      data-page-index={pageIndex}
    >
      <div className="book-page-inner">
        <header className="page-running-header">
          <span>{runningLeft || ''}</span>
          <span>{runningRight || ''}</span>
        </header>

        <div className="page-body-scroll">{children}</div>

        <footer
          className="page-running-footer"
          onMouseDown={stopFlipPropagation}
          onPointerDown={stopFlipPropagation}
          onTouchStart={stopFlipPropagation}
        >
          {isLeft ? (
            <>
              <button
                type="button"
                className="page-turn-inline-btn"
                onClick={onPrevPage}
                disabled={pageIndex <= 0}
                aria-label="Previous page"
              >
                ← Previous
              </button>
              <span>{centerAction || null}</span>
              <span aria-label={`Page ${folio}`}>{folio}</span>
            </>
          ) : (
            <>
              <span aria-label={`Page ${folio}`}>{folio}</span>
              <span>{centerAction || null}</span>
              <button
                type="button"
                className="page-turn-inline-btn"
                onClick={onNextPage}
                disabled={pageIndex >= totalPages - 1}
                aria-label="Next page"
              >
                Next →
              </button>
            </>
          )}
        </footer>
      </div>
    </div>
  );
});

export default BookPageLeaf;
