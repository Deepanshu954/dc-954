import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';

import { person, site } from '../content/facts.ts';
import { b612, saira } from './fonts.ts';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(site.address),
  alternates: { canonical: '/' },
  title: site.title,
  description: site.description,
  openGraph: { type: 'website', title: site.title, description: site.description, siteName: person.handle },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#00090d' };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${saira.variable} ${b612.variable}`}>
      <body>{children}</body>
    </html>
  );
}
