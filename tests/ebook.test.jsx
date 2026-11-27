import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import App, { computeBookGeometry } from '../src/App.jsx';
import {
  buildBookPages,
  EBOOK_CHAPTERS,
  BASE_EBOOK_CHAPTERS,
  TOTAL_PASSAGES_COUNT,
} from '../src/constants/journalConfig.js';
import { ORIGINAL_LIGHTER_DAYS_PASSAGES } from '../src/data/originalPassages.js';
import { auditPassageCollection } from '../src/utils/duplicateCheck.js';
import { generateQuotesEbookPdf } from '../src/utils/pdfExporter.js';

beforeEach(() => {
  cleanup();
  vi.useRealTimers();
  window.localStorage.clear();

  let rafCount = 0;
  window.requestAnimationFrame = (cb) => {
    if (rafCount < 45) {
      rafCount += 1;
      return setTimeout(() => cb(performance.now()), 5);
    }
    return 0;
  };

  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });

  Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
    configurable: true,
    value: 1000,
  });
  Object.defineProperty(HTMLElement.prototype, 'offsetHeight', {
    configurable: true,
    value: 640,
  });

  HTMLCanvasElement.prototype.getContext = vi.fn(() => ({
    clearRect: vi.fn(),
    fillRect: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    closePath: vi.fn(),
    stroke: vi.fn(),
    fill: vi.fn(),
    clip: vi.fn(),
    createLinearGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
  }));
});

describe('Lighter Days — 130-Passage Hardcover Anthology & Duplicate Audit', () => {
  it('preserves all 30 existing passages and integrates 100 unique Lighter Days originals across 6 chapters', () => {
    const existingCount = BASE_EBOOK_CHAPTERS.reduce((sum, ch) => sum + ch.quotes.length, 0);
    expect(existingCount).toBe(30);
    expect(ORIGINAL_LIGHTER_DAYS_PASSAGES.length).toBe(100);
    expect(TOTAL_PASSAGES_COUNT).toBe(130);
    expect(EBOOK_CHAPTERS.length).toBe(6);

    // Chapters I–V: 5 existing + 15 new = 20 each; Chapter VI: 5 existing + 25 new = 30
    expect(EBOOK_CHAPTERS[0].quotes.length).toBe(20);
    expect(EBOOK_CHAPTERS[1].quotes.length).toBe(20);
    expect(EBOOK_CHAPTERS[2].quotes.length).toBe(20);
    expect(EBOOK_CHAPTERS[3].quotes.length).toBe(20);
    expect(EBOOK_CHAPTERS[4].quotes.length).toBe(20);
    expect(EBOOK_CHAPTERS[5].quotes.length).toBe(30);

    // Every new passage has required schema fields & credits Lighter Days
    for (const p of ORIGINAL_LIGHTER_DAYS_PASSAGES) {
      expect(p.id).toMatch(/^ld-\d{3}$/);
      expect(p.chapterId).toMatch(/^chapter-[1-6]$/);
      expect(p.quote.length).toBeGreaterThan(15);
      expect(p.author).toBe('Lighter Days');
      expect(['Original', 'The Lighter Days Collection']).toContain(p.source);
    }
  });

  it('passes exact, normalized, unique-ID, and semantic near-duplicate checks across all 130 passages', () => {
    const allPassages = EBOOK_CHAPTERS.flatMap((ch) => ch.quotes);
    expect(allPassages.length).toBe(130);

    const audit = auditPassageCollection(allPassages, 0.55);
    expect(audit.duplicateIds).toEqual([]);
    expect(audit.exactDuplicates).toEqual([]);
    expect(audit.normalizedDuplicates).toEqual([]);
    expect(audit.semanticNearDuplicates).toEqual([]);
  });

  it('builds a balanced 140-page book structure with accurate chapter indices and folio numbers', () => {
    const { pages, chapterStartIndices, keptStartIndex } = buildBookPages();
    // 2 front + 6 chapter openers + 130 quotes + 2 closing = 140 pages (70 two-page spreads)
    expect(pages.length).toBe(140);
    expect(pages.length % 2).toBe(0);
    expect(chapterStartIndices['chapter-1']).toBe(2);
    expect(chapterStartIndices['chapter-2']).toBe(23);
    expect(chapterStartIndices['chapter-3']).toBe(44);
    expect(chapterStartIndices['chapter-4']).toBe(65);
    expect(chapterStartIndices['chapter-5']).toBe(86);
    expect(chapterStartIndices['chapter-6']).toBe(107);
    expect(keptStartIndex).toBe(138);
  });

  it('opens hardcover, navigates chapters & pages, preserves reading progress & kept passages', async () => {
    window.localStorage.setItem(
      'lighter_days_ebook_settings',
      JSON.stringify({
        displayName: 'Ansh',
        bookTitle: 'LIGHTER DAYS',
        reducedMotion: true,
        lastOpenedPage: 8, // Preserved reading progress inside Chapter I originals
      })
    );

    render(<App />);
    expect(screen.getByText(/130 enduring passages/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Open Book/i }));
    await act(async () => {
      await new Promise((r) => setTimeout(r, 35));
    });

    // Verify reading progress opened to saved spread (pages 8 & 9 -> ld-001 & ld-002)
    const page8 = document.querySelector('[data-page-index="8"]');
    const page9 = document.querySelector('[data-page-index="9"]');
    expect(page8.style.display).toBe('block');
    expect(page9.style.display).toBe('block');
    expect(
      screen.getByText(/Small promises kept daily become a life you can trust\./i)
    ).toBeTruthy();

    // Jump to Chapter VI via chapter navigation strip
    fireEvent.click(screen.getByRole('button', { name: 'VI · Begin Now' }));
    await act(async () => {
      await new Promise((r) => setTimeout(r, 35));
    });
    expect(
      screen.getByText(/How we spend our days is, of course, how we spend our lives\./i)
    ).toBeTruthy();

    // Mark a passage as Kept
    const keepButtons = screen.getAllByRole('button', { name: /Keep this passage/i });
    fireEvent.click(keepButtons[0]);
    expect(screen.getByText('★ Kept (1)')).toBeTruthy();
  });

  it('persists paper theme selection, exports all 130 passages cleanly to PDF, and stays responsive', () => {
    window.localStorage.setItem(
      'lighter_days_ebook_settings',
      JSON.stringify({ displayName: 'Ansh', bookTitle: 'LIGHTER DAYS', reducedMotion: true })
    );

    render(<App />);
    fireEvent.click(screen.getByTitle('Paper Themes, Type Scale & Cover Title'));
    fireEvent.click(screen.getByText('Midnight Library'));
    fireEvent.click(screen.getByRole('button', { name: /Apply Edition Settings/i }));

    expect(document.documentElement.getAttribute('data-theme')).toBe('midnight-library');

    const fullDoc = generateQuotesEbookPdf({
      settings: { displayName: 'Ansh', bookTitle: 'LIGHTER DAYS' },
      options: { scope: 'all' },
      keptQuoteIds: ['q-01', 'ld-001', 'ld-100'],
    });
    // 1 Cover + 6 Chapter Openers + 130 Quote Pages = 137 pages
    expect(fullDoc.getNumberOfPages()).toBe(137);

    expect(computeBookGeometry(1440, 900).isMobile).toBe(false);
    expect(computeBookGeometry(1280, 800).isMobile).toBe(false);
    expect(computeBookGeometry(768, 1024).isMobile).toBe(true);
    expect(computeBookGeometry(390, 844).pageWidth).toBeLessThanOrEqual(370);
    expect(computeBookGeometry(360, 800).pageWidth).toBeLessThanOrEqual(340);
  });
});
