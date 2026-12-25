import { Playfair_Display, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const metadata = {
  title: 'Pohon Harapan & Kasih — Kado Natal 3D Interaktif',
  description:
    'Hadiah web Natal 3D interaktif bersama keluarga: putar pohon, gantung doa real-time, buka kado voucher momen, refleksi Natal, dan kuis keluarga.',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#05100c',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={`${playfair.variable} ${jakarta.variable}`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
