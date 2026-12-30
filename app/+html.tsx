import { ScrollViewStyleReset } from 'expo-router/html';
import type { ReactNode } from 'react';

// Web only: the HTML shell around the app. Runs in Node at build time, not in the browser.
export default function Root({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta
          name="description"
          content="Habit tracker with streaks, XP and a friendly leaderboard. Demo build."
        />
        <meta name="theme-color" content="#2F7D5B" />
        <ScrollViewStyleReset />
        {/* Keeps the background from flashing white in dark mode before the app renders. */}
        <style dangerouslySetInnerHTML={{ __html: background }} />
      </head>
      <body>{children}</body>
    </html>
  );
}

const background = `
body { background-color: #ECEAE3; }
@media (prefers-color-scheme: dark) { body { background-color: #0B0D0C; } }`;
