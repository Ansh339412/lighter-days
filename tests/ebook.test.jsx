import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import App, { computeBookGeometry } from '../src/App.jsx';
import { buildBookPages, EBOOK_CHAPTERS } from '../src/constants/journalConfig.js';
import { generateQuotesEbookPdf } from '../src/utils/pdfExporter.js';

beforeEach(() => {
  cleanup();
  vi.useRealTimers();
  window.localStorage.clear();

  let rafCount = 0;
  window.requestAnimationFrame = (cb) => {
    if (rafCount < 40) {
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

describe('Lighter Days — 3D Hardcover Motivational Quotes E-Book', () => {
  it('builds a balanced 40-page anthology where every chapter opener starts on an even Verso page', () => {
    const { pages, chapterStartIndices, keptStartIndex } = buildBookPages();
    expect(pages.length).toBe(40);
    expect(EBOOK_CHAPTERS.length).toBe(6);

    for (const ch of EBOOK_CHAPTERS) {
      expect(chapterStartIndices[ch.id] % 2).toBe(0);
    }
    expect(keptStartIndex).toBe(38);
  });

  it('opens from the closed leather hardcover into the two-page quote anthology and supports keeping passages', async () => {
    window.localStorage.setItem(
      'lighter_days_ebook_settings',
      JSON.stringify({ displayName: 'Ansh', bookTitle: 'LIGHTER DAYS', reducedMotion: true })
    );

    render(<App />);

    // Closed 3D leather cover
    expect(screen.getAllByText('LIGHTER DAYS').length).toBeGreaterThan(0);
    expect(screen.getByText('A Pocket Anthology of Enduring Words')).toBeTruthy();
    expect(screen.getByText('Ansh')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Open Book/i }));
    await act(async () => {
      await new Promise((r) => setTimeout(r, 35));
    });

    // Spread 2 (Pages 2 & 3): Chapter I Opener (left) + Passage 01 (right)
    const page2 = document.querySelector('[data-page-index="2"]');
    const page3 = document.querySelector('[data-page-index="3"]');
    expect(page2.style.display).toBe('block');
    expect(page3.style.display).toBe('block');
    expect(screen.getByText(/We are what we repeatedly do/i)).toBeTruthy();

    // Mark Passage 01 as Kept
    const keepButtons = screen.getAllByRole('button', { name: /Keep this passage/i });
    fireEvent.click(keepButtons[0]);

    const storedKept = JSON.parse(
      window.localStorage.getItem('lighter_days_ebook_kept_quotes') || '[]'
    );
    expect(storedKept).toContain('q-01');
    expect(screen.getByText('★ Kept (1)')).toBeTruthy();
  });

  it('persists paper theme selection and generates typeset hardcover PDFs', () => {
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
      keptQuoteIds: ['q-01'],
    });
    // 1 Cover + 6 Chapter Openers + 30 Quote Pages = 37 pages
    expect(fullDoc.getNumberOfPages()).toBe(37);
  });

  it('maintains zero horizontal overflow geometry across desktop and mobile viewports', () => {
    expect(computeBookGeometry(1440, 900).isMobile).toBe(false);
    expect(computeBookGeometry(1280, 800).isMobile).toBe(false);
    expect(computeBookGeometry(768, 1024).isMobile).toBe(true);
    expect(computeBookGeometry(390, 844).pageWidth).toBeLessThanOrEqual(370);
    expect(computeBookGeometry(360, 800).pageWidth).toBeLessThanOrEqual(340);
  });
});
