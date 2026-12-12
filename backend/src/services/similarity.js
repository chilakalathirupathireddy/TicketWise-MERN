const STOP = new Set('the a an and or but is are was were be to of in on for with my our your it this that i we you not no have has had can could please hi hello thanks thank me at as from by do does did will would'.split(' '));

export const tokenize = (text = '') =>
  new Set(text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w)));

// Jaccard similarity: shared words / all distinct words. 0 = nothing in common, 1 = identical.
export function jaccard(a, b) {
  if (!a.size || !b.size) return 0;
  let shared = 0;
  for (const t of a) if (b.has(t)) shared++;
  return shared / (a.size + b.size - shared);
}

export const ticketSimilarity = (x, y) =>
  // Subject is weighted more heavily than the description.
  0.6 * jaccard(tokenize(x.subject), tokenize(y.subject)) + 0.4 * jaccard(tokenize(`${x.subject} ${x.description}`), tokenize(`${y.subject} ${y.description}`));
