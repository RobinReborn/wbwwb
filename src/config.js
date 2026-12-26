import { edition } from './textStrings.js';

// Text & link used by the "share" buttons at the very end.
export const SHARE_TEXT = edition.shareText;
export const SHARE_URL = edition.shareUrl;

/** Open an external link in a new tab, without giving it access to this page. */
export const openLink = (href) => window.open(href, '_blank', 'noopener,noreferrer');
