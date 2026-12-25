import { Product } from '../types/store';

function normalizeWord(word: string): string {
  const w = word.toLowerCase().replace(/[^a-z0-9-]/g, '');
  if (w.length > 3 && w.endsWith('es')) {
    return w.slice(0, -2);
  }
  if (w.length > 3 && w.endsWith('s')) {
    return w.slice(0, -1);
  }
  return w;
}

export function matchesProductSearch(product: Product, rawQuery: string): boolean {
  const trimmed = rawQuery.trim().toLowerCase();
  if (!trimmed) return true;

  const queryTokens = trimmed
    .split(/[\s,]+/)
    .map((t) => t.trim())
    .filter(Boolean);

  if (queryTokens.length === 0) return true;

  const searchableTexts = [
    product.name.toLowerCase(),
    product.brand.toLowerCase(),
    product.category.toLowerCase(),
    product.categoryLabel.toLowerCase(),
    product.subCategory.toLowerCase(),
    ...(product.tags || []).map((tag) => tag.toLowerCase()),
  ];

  const productWords = new Set<string>();
  for (const text of searchableTexts) {
    for (const part of text.split(/[\s,/&"+-]+/)) {
      if (part) {
        productWords.add(part);
        productWords.add(normalizeWord(part));
      }
    }
    productWords.add(text);
  }

  return queryTokens.every((token) => {
    const normToken = normalizeWord(token);

    if (productWords.has(token) || productWords.has(normToken)) {
      return true;
    }

    return searchableTexts.some((text) => {
      const words = text.split(/[\s,/&"+-]+/);
      return words.some(
        (w) =>
          w.startsWith(token) ||
          (normToken.length >= 3 && w.startsWith(normToken)) ||
          (token.length >= 4 && w.includes(token))
      );
    });
  });
}
