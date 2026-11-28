/** Remembers, until the tab is closed, that the splash screen has been shown. */
export const SPLASH_SEEN_KEY = 'reviewFreeSplash';
export const SPLASH_SEEN_CLASS = 'splash-seen';

/**
 * Runs before the page is first drawn. It applies the saved dark theme, so the screen
 * does not flash white, and hides the splash screen if it was already shown.
 * 'reviewFreeTheme' is the same setting the header's theme button saves.
 */
export const START_SCRIPT = `try {
  if (localStorage.getItem('reviewFreeTheme') === 'dark') document.documentElement.classList.add('dark');
  if (sessionStorage.getItem('${SPLASH_SEEN_KEY}')) document.documentElement.classList.add('${SPLASH_SEEN_CLASS}');
} catch (e) {}`;
