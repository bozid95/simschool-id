import { normalizeImageUrl } from '../types';

export function resolveHeroSlides(website: {
  heroImageUrl?: string | null;
  heroImages?: string[];
}): string[] {
  const seen = new Set<string>();
  const slides: string[] = [];
  for (const raw of [website.heroImageUrl, ...(website.heroImages ?? [])]) {
    const normalized = normalizeImageUrl(raw);
    if (!normalized || seen.has(normalized)) continue;
    seen.add(normalized);
    slides.push(normalized);
    if (slides.length >= 5) break;
  }
  return slides;
}
