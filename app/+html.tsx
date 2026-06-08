import { ScrollViewStyleReset } from 'expo-router/html';
import { type PropsWithChildren } from 'react';

/**
 * Custom HTML wrapper for Expo web static output.
 * Injects web-specific CSS and resets scroll view styles.
 */
export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <meta name="description" content="Kairo — Photography community & gear database" />
        <meta name="theme-color" content="#0D0F12" />

        {/* Web-specific styles */}
        <link rel="stylesheet" href="/styles.css" />

        {/* Disable body scrolling when modals are open */}
        <ScrollViewStyleReset />

        <style dangerouslySetInnerHTML={{ __html: responsiveCSS }} />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}

const responsiveCSS = `
  /* Ensure root takes full height */
  html, body, #root {
    height: 100%;
    margin: 0;
    padding: 0;
  }

  /* Better font rendering */
  * {
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  /* Improve tap targets */
  [role="button"], button, a {
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }

  /* Focus outline for accessibility */
  *:focus-visible {
    outline: 2px solid #E63946;
    outline-offset: 2px;
  }

  /* Responsive max-width for large screens */
  @media (min-width: 1200px) {
    #root > div {
      max-width: 1200px;
      margin: 0 auto;
    }
  }
`;