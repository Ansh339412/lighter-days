import { jsPDF } from 'jspdf';
import { EBOOK_CHAPTERS } from '../constants/journalConfig.js';

export function filterQuotesForPdf(options = {}, keptQuoteIds = []) {
  const { scope = 'all', chapterId = 'chapter-1' } = options;
  const keptSet = new Set(keptQuoteIds);

  if (scope === 'chapter') {
    return EBOOK_CHAPTERS.filter((ch) => ch.id === chapterId);
  }

  if (scope === 'kept') {
    return EBOOK_CHAPTERS.map((ch) => ({
      ...ch,
      quotes: ch.quotes.filter((q) => keptSet.has(q.id)),
    })).filter((ch) => ch.quotes.length > 0);
  }

  return EBOOK_CHAPTERS;
}

export function generateQuotesEbookPdf({ settings = {}, options = {}, keptQuoteIds = [] }) {
  const selectedChapters = filterQuotesForPdf(options, keptQuoteIds);

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a5',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 48;
  const usableWidth = pageWidth - marginX * 2;

  const bookTitle = (settings.bookTitle || 'LIGHTER DAYS').toUpperCase();
  const subtitle = settings.bookSubtitle || 'A Pocket Anthology of Enduring Words';
  const ownerName = settings.displayName || 'Ansh';
  const exportDate = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const paintCover = () => {
    doc.setFillColor(54, 37, 31); // #36251F dark walnut leather
    doc.rect(0, 0, pageWidth, pageHeight, 'F');

    doc.setDrawColor(177, 138, 80); // #B18A50 antique gold
    doc.setLineWidth(1);
    doc.rect(26, 26, pageWidth - 52, pageHeight - 52);
    doc.setLineWidth(0.4);
    doc.rect(31, 31, pageWidth - 62, pageHeight - 62);

    doc.setTextColor(177, 138, 80);
    doc.setFont('times', 'normal');
    doc.setFontSize(8.5);
    doc.text((settings.editionLabel || 'PERSONAL HARDCOVER EDITION').toUpperCase(), pageWidth / 2, 94, {
      align: 'center',
    });

    doc.setLineWidth(0.6);
    doc.line(pageWidth / 2 - 34, 210, pageWidth / 2 + 34, 210);

    doc.setFont('times', 'bold');
    doc.setFontSize(22);
    doc.text(bookTitle, pageWidth / 2, 246, { align: 'center' });

    doc.setFont('times', 'italic');
    doc.setFontSize(12);
    doc.text(subtitle, pageWidth / 2, 270, { align: 'center' });

    doc.line(pageWidth / 2 - 34, 292, pageWidth / 2 + 34, 292);

    doc.setFont('times', 'italic');
    doc.setFontSize(10);
    doc.text('Ex Libris', pageWidth / 2, pageHeight - 134, { align: 'center' });

    doc.setFont('times', 'bold');
    doc.setFontSize(13);
    doc.text(ownerName.toUpperCase(), pageWidth / 2, pageHeight - 114, { align: 'center' });

    doc.setFont('times', 'normal');
    doc.setFontSize(8.5);
    doc.text(`Typeset Edition · ${exportDate}`, pageWidth / 2, pageHeight - 62, {
      align: 'center',
    });
  };

  const paintInteriorSheet = (folio, rightHeader) => {
    doc.setFillColor(240, 229, 205); // #F0E5CD cream rag paper
    doc.rect(0, 0, pageWidth, pageHeight, 'F');

    doc.setDrawColor(185, 168, 140);
    doc.setLineWidth(0.4);
    doc.line(marginX, 38, pageWidth - marginX, 38);
    doc.line(marginX, pageHeight - 38, pageWidth - marginX, pageHeight - 38);

    doc.setFont('times', 'italic');
    doc.setFontSize(8.5);
    doc.setTextColor(112, 92, 77);
    doc.text(bookTitle, marginX, 31);
    if (rightHeader) {
      doc.text(rightHeader, pageWidth - marginX, 31, { align: 'right' });
    }

    doc.setFont('times', 'normal');
    doc.setFontSize(9);
    doc.text(`— ${folio} —`, pageWidth / 2, pageHeight - 22, { align: 'center' });
  };

  // Cover Page
  paintCover();

  let folio = 1;

  if (selectedChapters.length === 0) {
    doc.addPage();
    paintInteriorSheet(folio, 'Kept Passages');
    doc.setFont('times', 'italic');
    doc.setFontSize(11);
    doc.setTextColor(70, 55, 43);
    doc.text(
      'No passages have been marked in Kept Passages yet.',
      pageWidth / 2,
      pageHeight / 2,
      { align: 'center' }
    );
    return doc;
  }

  selectedChapters.forEach((chapter) => {
    // Chapter Opener Page
    doc.addPage();
    paintInteriorSheet(folio, `Chapter ${chapter.numeral}`);
    folio += 1;

    doc.setTextColor(177, 138, 80);
    doc.setFont('times', 'bold');
    doc.setFontSize(10);
    doc.text(`CHAPTER ${chapter.numeral}`, pageWidth / 2, 165, { align: 'center' });

    doc.setTextColor(70, 55, 43);
    doc.setFont('times', 'bold');
    doc.setFontSize(20);
    doc.text(chapter.title, pageWidth / 2, 198, { align: 'center' });

    doc.setFont('times', 'italic');
    doc.setFontSize(10.5);
    doc.setTextColor(112, 92, 77);
    const subLines = doc.splitTextToSize(chapter.subtitle, usableWidth - 30);
    doc.text(subLines, pageWidth / 2, 222, { align: 'center' });

    doc.setDrawColor(177, 138, 80);
    doc.setLineWidth(0.6);
    doc.line(pageWidth / 2 - 28, 256, pageWidth / 2 + 28, 256);

    doc.setFont('times', 'normal');
    doc.setFontSize(11);
    doc.setTextColor(70, 55, 43);
    const epiLines = doc.splitTextToSize(chapter.epigraph, usableWidth - 20);
    doc.text(epiLines, pageWidth / 2, 286, { align: 'center' });

    // One finely typeset page per quote
    chapter.quotes.forEach((q) => {
      doc.addPage();
      paintInteriorSheet(folio, `Chapter ${chapter.numeral} · ${chapter.title}`);
      folio += 1;

      let y = 112;

      doc.setTextColor(177, 138, 80);
      doc.setFont('times', 'normal');
      doc.setFontSize(8.5);
      doc.text(`PASSAGE ${q.number}`, marginX, y);
      y += 32;

      doc.setTextColor(70, 55, 43);
      doc.setFont('times', 'italic');
      doc.setFontSize(15);
      const quoteLines = doc.splitTextToSize(`“${q.quote}”`, usableWidth);
      doc.text(quoteLines, marginX, y);
      y += quoteLines.length * 21 + 14;

      doc.setFont('times', 'bold');
      doc.setFontSize(10);
      doc.text(`— ${q.author.toUpperCase()}`, marginX, y);
      y += 14;

      if (q.source) {
        doc.setFont('times', 'italic');
        doc.setFontSize(9.5);
        doc.setTextColor(112, 92, 77);
        doc.text(q.source, marginX, y);
        y += 28;
      }

      doc.setDrawColor(177, 138, 80);
      doc.setLineWidth(0.45);
      doc.line(marginX, y, marginX + 48, y);
      y += 22;

      if (q.reflection) {
        doc.setFont('times', 'normal');
        doc.setFontSize(10.5);
        doc.setTextColor(70, 55, 43);
        const refLines = doc.splitTextToSize(q.reflection, usableWidth);
        doc.text(refLines, marginX, y);
      }
    });
  });

  return doc;
}

export function downloadQuotesEbookPdf({ settings, options, keptQuoteIds, filename }) {
  const doc = generateQuotesEbookPdf({ settings, options, keptQuoteIds });
  const safeName =
    filename ||
    `${(settings?.bookTitle || 'lighter-days').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-ebook.pdf`;
  doc.save(safeName);
}
