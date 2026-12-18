/**
 * Single source of truth for contact details.
 *
 * Each fact is one constant, with everything else derived from it. Do not
 * hand-maintain a second field that says the same thing.
 */

/** The real address. If emptied, the placeholder ships and is marked as one. */
const CONTACT_EMAIL = 'kamkoumh4@gmail.com';
const PLACEHOLDER_EMAIL = 'hello@example.com';

/**
 * The contact form has no destination yet. Front end is built and wired to this
 * one value: set it to a form-service endpoint (Web3Forms, Formspree, or an own
 * /api route) and the form activates, the disabled state lifts and the "not
 * connected" notice disappears. Until then the form is deliberately inert —
 * a form that looks live and silently drops messages is worse than none.
 */
const FORM_ENDPOINT = '';

export const site = {
  name: 'Hamza Kamkoum',
  role: 'Software engineer',
  email: CONTACT_EMAIL || PLACEHOLDER_EMAIL,
  emailIsPlaceholder: CONTACT_EMAIL.length === 0,
  github: 'https://github.com/kamkoum04',
  linkedin: 'https://www.linkedin.com/in/hamza-kamkoum-31643b25b/',
  formEndpoint: FORM_ENDPOINT,
  formIsLive: FORM_ENDPOINT.length > 0,
} as const;
