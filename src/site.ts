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
 * Where the contact form posts: FormSubmit (formsubmit.co), which forwards each
 * message to CONTACT_EMAIL. Nothing is stored on this site.
 *
 * FormSubmit needs one activation: the first message sent from the live site
 * makes it email an "Activate Form" link to CONTACT_EMAIL, and nothing is
 * delivered until that link is clicked.
 *
 * With JavaScript the form posts to the /ajax/ variant and answers on the page.
 * Without it, the form posts here directly and FormSubmit's own captcha and
 * thank-you pages take over. Empty this and the form goes back to inert, with
 * the "not connected" notice: a form that looks live and silently drops
 * messages is worse than none.
 */
const FORM_ENDPOINT = CONTACT_EMAIL ? `https://formsubmit.co/${CONTACT_EMAIL}` : '';
const FORM_AJAX_ENDPOINT = FORM_ENDPOINT.replace('https://formsubmit.co/', 'https://formsubmit.co/ajax/');

export const site = {
  name: 'Hamza Kamkoum',
  role: 'Software engineer',
  email: CONTACT_EMAIL || PLACEHOLDER_EMAIL,
  emailIsPlaceholder: CONTACT_EMAIL.length === 0,
  github: 'https://github.com/kamkoum04',
  linkedin: 'https://www.linkedin.com/in/hamza-kamkoum-31643b25b/',
  formEndpoint: FORM_ENDPOINT,
  formAjaxEndpoint: FORM_AJAX_ENDPOINT,
  formIsLive: FORM_ENDPOINT.length > 0,
} as const;
