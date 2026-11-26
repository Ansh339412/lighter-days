import React from 'react';
import { motion } from 'framer-motion';

export default function ClosedHardcover({
  settings,
  onOpenBook,
  isOpening,
  reducedMotion,
}) {
  const title = settings.bookTitle || 'LIGHTER DAYS';
  const subtitle = settings.bookSubtitle || 'A Pocket Anthology of Enduring Words';
  const ownerName = settings.displayName || 'Ansh';
  const edition = settings.editionLabel || 'Personal Hardcover Edition';

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onOpenBook();
    }
  };

  return (
    <div className="closed-book-scene">
      <motion.div
        className="hardcover-3d-wrapper"
        role="button"
        tabIndex={0}
        aria-label={`Open ${title}, hardcover edition belonging to ${ownerName}`}
        onClick={onOpenBook}
        onKeyDown={handleKeyDown}
        initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 14, rotateX: 4 }}
        animate={
          reducedMotion
            ? { opacity: 1 }
            : isOpening
            ? { scale: 1.03, rotateX: 0, transition: { duration: 0.42, ease: 'easeOut' } }
            : { opacity: 1, y: 0, rotateX: 3, transition: { duration: 0.55, ease: 'easeOut' } }
        }
        whileHover={reducedMotion || isOpening ? undefined : { y: -3, rotateY: -3 }}
      >
        {/* Back leather board, stacked cream fore-edge paper block & peeking silk ribbon */}
        <div className="hardcover-back-board" aria-hidden="true" />
        <div className="hardcover-paper-block" aria-hidden="true" />
        <div className="closed-ribbon-tail" aria-hidden="true" />

        {/* Front Leather Cover with 3D swing when opening */}
        <motion.div
          className="hardcover-front"
          animate={
            !reducedMotion && isOpening
              ? {
                  rotateY: -138,
                  transition: { duration: 0.62, ease: [0.22, 1, 0.36, 1] },
                }
              : { rotateY: 0 }
          }
        >
          <div className="hardcover-spine-hinge" aria-hidden="true">
            <span className="spine-band" style={{ top: '14%' }} />
            <span className="spine-band" style={{ top: '34%' }} />
            <span className="spine-band" style={{ top: '66%' }} />
            <span className="spine-band" style={{ top: '86%' }} />
          </div>

          <div className="hardcover-inner-frame">
            <div className="embossed-edition">{edition}</div>

            <div className="embossed-centerpiece">
              <div className="embossed-ornament-rule" aria-hidden="true" />
              <h1 className="embossed-title">{title}</h1>
              <p className="embossed-subtitle">{subtitle}</p>
              <div className="embossed-ornament-rule" aria-hidden="true" />
            </div>

            <div className="embossed-owner-block">
              <span className="embossed-owner-label">Ex Libris</span>
              <span className="embossed-owner-name">{ownerName}</span>
            </div>
          </div>
        </motion.div>
      </motion.div>

      <button
        type="button"
        className="open-journal-trigger"
        onClick={onOpenBook}
        disabled={isOpening}
      >
        {isOpening ? 'Opening Cover…' : 'Open Book'}
      </button>
    </div>
  );
}
