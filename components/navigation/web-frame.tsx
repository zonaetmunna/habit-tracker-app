import type { ReactNode } from 'react';

// Phones use the full screen; see web-frame.web.tsx for the browser.
export function WebFrame({ children }: { children: ReactNode }) {
  return children;
}
