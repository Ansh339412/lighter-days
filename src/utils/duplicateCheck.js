// =============================================================================
// DUPLICATE & SEMANTIC SIMILARITY VERIFICATION UTILITY
// Verifies exact, normalized, and token-overlap similarity across all passages.
// =============================================================================

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'if', 'in', 'on', 'at', 'to', 'for',
  'of', 'with', 'by', 'from', 'as', 'is', 'are', 'was', 'were', 'be', 'been',
  'being', 'it', 'its', 'you', 'your', 'yours', 'yourself', 'we', 'our', 'that',
  'this', 'these', 'those', 'what', 'when', 'where', 'who', 'how', 'not', 'no',
  'do', 'does', 'did', 'dont', 'can', 'could', 'may', 'will', 'would', 'than',
  'then', 'so', 'too', 'very', 'just', 'only', 'even', 'some', 'every', 'have',
  'has', 'had',
]);

export function normalizeQuoteText(text = '') {
  return String(text)
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stemToken(word) {
  return word
    .replace(/(ing|ed|ly|es|s)$/, '')
    .trim();
}

export function extractMeaningfulTokens(text = '') {
  const norm = normalizeQuoteText(text);
  if (!norm) return new Set();
  const tokens = norm
    .split(' ')
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w))
    .map(stemToken)
    .filter((w) => w.length >= 3);
  return new Set(tokens);
}

export function computeJaccardSimilarity(textA, textB) {
  const setA = extractMeaningfulTokens(textA);
  const setB = extractMeaningfulTokens(textB);
  if (setA.size === 0 || setB.size === 0) return 0;

  let intersection = 0;
  for (const token of setA) {
    if (setB.has(token)) intersection += 1;
  }
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export function auditPassageCollection(passages = [], similarityThreshold = 0.6) {
  const exactSeen = new Map();
  const normalizedSeen = new Map();
  const idSeen = new Set();

  const duplicateIds = [];
  const exactDuplicates = [];
  const normalizedDuplicates = [];
  const semanticNearDuplicates = [];

  passages.forEach((p) => {
    if (idSeen.has(p.id)) {
      duplicateIds.push(p.id);
    }
    idSeen.add(p.id);

    const exact = p.quote.trim();
    if (exactSeen.has(exact)) {
      exactDuplicates.push([exactSeen.get(exact), p.id]);
    } else {
      exactSeen.set(exact, p.id);
    }

    const norm = normalizeQuoteText(p.quote);
    if (normalizedSeen.has(norm)) {
      normalizedDuplicates.push([normalizedSeen.get(norm), p.id]);
    } else {
      normalizedSeen.set(norm, p.id);
    }
  });

  for (let i = 0; i < passages.length; i += 1) {
    for (let j = i + 1; j < passages.length; j += 1) {
      const sim = computeJaccardSimilarity(passages[i].quote, passages[j].quote);
      if (sim >= similarityThreshold) {
        semanticNearDuplicates.push({
          firstId: passages[i].id,
          secondId: passages[j].id,
          similarity: Number(sim.toFixed(3)),
        });
      }
    }
  }

  return {
    totalPassages: passages.length,
    duplicateIds,
    exactDuplicates,
    normalizedDuplicates,
    semanticNearDuplicates,
  };
}
