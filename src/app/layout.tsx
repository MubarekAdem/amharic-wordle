import type { Metadata, Viewport } from 'next';
import { DM_Sans, Noto_Sans_Ethiopic, Source_Serif_4 } from 'next/font/google';
import './globals.css';

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const notoEthiopic = Noto_Sans_Ethiopic({
  subsets: ['ethiopic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-ethiopic',
  display: 'swap',
});

const sourceSerif = Source_Serif_4({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'ቃል ጨዋታ · Amharic Wordle',
  description:
    'Daily and unlimited Amharic Wordle with a built-in Fyn Geez phonetic and 7-order Fidel keyboard.',
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FAF8F2' },
    { media: '(prefers-color-scheme: dark)', color: '#161A18' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="am"
      className={`${dmSans.variable} ${notoEthiopic.variable} ${sourceSerif.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased selection:bg-[#E2EDDF] selection:text-[#274832]">
        {children}
      </body>
    </html>
  );
}
