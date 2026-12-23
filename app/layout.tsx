import './globals.css';
import { Suspense } from 'react';
import type { Metadata } from 'next';

// Font definitions using next/font/google
import { Instrument_Sans } from 'next/font/google';
import { Mulish } from 'next/font/google';
import { Source_Code_Pro } from 'next/font/google';

const instrumentSans = Instrument_Sans({
  variable: '--font-instrument-sans',
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  fallback: ['system-ui', 'sans-serif'],
});

const mulish = Mulish({
  variable: '--font-mulish',
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  fallback: ['system-ui', 'sans-serif'],
});

const sourceCodePro = Source_Code_Pro({
  variable: '--font-source-code-pro',
  weight: ['400', '500', '600'],
  subsets: ['latin'],
  fallback: ['monospace'],
});

const metadata: Metadata = {
  title: 'ClassMate - Dashboard',
  description: 'ClassMate Teaching Assistant Dashboard',
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${instrumentSans.variable} ${mulish.variable} ${sourceCodePro.variable} h-full antialiased`}
    >
      <head>
        {/* Material Symbols font - loaded via Google Fonts CDN */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=block"
        />
      </head>
      <body className="min-h-full flex flex-col">
        <Suspense fallback={<div aria-label="Memuat ClassMate" className="min-h-screen bg-slate-50" />}>
          {children}
        </Suspense>
      </body>
    </html>
  );
}

// Export the metadata
export { metadata };
