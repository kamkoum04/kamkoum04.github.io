/**
 * The wordmark: the name, with the mark standing in for the K of the last name.
 *
 *     Hamza [K]amkoum
 *
 * The header, the footer and the brand intro all draw it from these two
 * pieces, so the three cannot disagree about where the mark goes. The mark
 * itself carries alt="K" wherever it is drawn: a screen reader, a search
 * engine and anyone who copies the name all get "Hamza Kamkoum", never
 * "Hamza amkoum". checks/wordmark.test.mjs holds the built page to that.
 *
 * How big the mark is and how much air it takes is one rule, `.name-k` in
 * src/styles/global.css, for the same reason.
 */

export interface NameParts {
  /** Everything before the K, including the space that ends the first name. */
  before: string;
  /** Everything after the K. */
  after: string;
}

export function splitName(name: string): NameParts {
  const at = name.lastIndexOf(' ') + 1;
  if (name[at] !== 'K') {
    // The mark is a K. In place of any other letter it would misspell the name.
    throw new Error(
      `The mark is a K and stands in for the first letter of the last name, but "${name}" has "${name[at] ?? ''}" there. ` +
        'Change site.name in src/site.ts, or draw the mark beside the name instead.',
    );
  }
  return { before: name.slice(0, at), after: name.slice(at + 1) };
}
