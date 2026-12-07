import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

// jsdom doesn't implement these; the app calls them when navigating between steps.
window.HTMLElement.prototype.scrollIntoView = function scrollIntoView() {};
