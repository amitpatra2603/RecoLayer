import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Providers } from './providers';
import './globals.css';

// Using Inter for both roles until Geist is available via next/font/google in this Next.js version.
// --font-geist and --font-inter both resolve to Inter locally; swap to Geist when upgrading to Next.js 15.
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const geistFallback = Inter({
  subsets: ['latin'],
  variable: '--font-geist',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800', '900'],
});

export const metadata: Metadata = {
  title: 'RecoLayer — Plug Intelligence into your Ecommerce',
  description:
    'Deliver personalised recommendations, smart upsells, and behaviour-driven insights at scale.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${geistFallback.variable} ${inter.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
