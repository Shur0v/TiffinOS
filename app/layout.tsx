import type { Metadata } from 'next';
import {
  Plus_Jakarta_Sans,
  DM_Sans,
  JetBrains_Mono,
  Noto_Sans_Bengali,
} from 'next/font/google';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-plus-jakarta-sans',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

const notoSansBengali = Noto_Sans_Bengali({
  subsets: ['bengali'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-bengali',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'TiffinOS — Bangladesh Catering Operating System',
  description:
    'Region-based multi-role catering management ecosystem for Bangladesh connecting customers, catering vendors, delivery riders, and platform admins with monthly meal calendars, smart cutoffs, shortest-route delivery planning, and demand heatmaps.',
  openGraph: {
    title: 'TiffinOS — Bangladesh Catering Operating System',
    description:
      'Region-based multi-role catering management ecosystem for Bangladesh connecting customers, catering vendors, delivery riders, and platform admins.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TiffinOS — Bangladesh Catering Operating System',
    description:
      'Monthly meal calendars, smart cutoffs, shortest-route delivery planning, and regional demand heatmaps for Bangladesh.',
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
      className={`${plusJakartaSans.variable} ${dmSans.variable} ${jetbrainsMono.variable} ${notoSansBengali.variable}`}
    >
      <body
        suppressHydrationWarning
        className="font-sans bg-canvas text-ink antialiased overflow-x-hidden"
      >
        {children}
      </body>
    </html>
  );
}
