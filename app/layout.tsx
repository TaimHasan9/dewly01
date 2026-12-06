import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'dewly — Single-Active Skincare',
  description:
    'Single-active skincare formulated in small batches in Lisbon. Interactive 3D packaging, full label transparency, and six-week unretouched results.',
  openGraph: {
    title: 'dewly — Single-Active Skincare',
    description:
      'Single-active skincare formulated in small batches in Lisbon. Interactive 3D packaging, full label transparency, and six-week unretouched results.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'dewly — Single-Active Skincare',
    description:
      'Single-active skincare formulated in small batches in Lisbon. Interactive 3D packaging, full label transparency, and six-week unretouched results.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${ibmPlexMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="font-sans antialiased bg-[#faf9fc] text-[#141418] selection:bg-[#141418] selection:text-white"
      >
        {children}
      </body>
    </html>
  );
}
