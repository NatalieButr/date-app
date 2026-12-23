import type { Metadata } from 'next';
import { Cinzel } from 'next/font/google';
import type { ReactNode } from 'react';

import { Providers } from '@/_app/providers';
import '@/_app/styles/globals.css';

// The `dark` class on <html> must stay: the `dark:` utilities in shared/ui only apply under it.
const cinzel = Cinzel({ subsets: ['latin'], variable: '--font-cinzel', display: 'swap' });

export const metadata: Metadata = {
  title: 'Spark',
  description: 'AI-powered dating app',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={`dark ${cinzel.variable}`}>
      <body className="min-h-dvh antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
