import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

const geistSans = Geist({ subsets: ['latin'] });
const geistMono = Geist_Mono({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Eye2-2API - AI Model API Proxy',
  description: 'A powerful API proxy for multiple AI models with streaming support',
  viewport: {
    width: 'device-width',
    initialScale: 1,
    userScalable: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className={`${geistSans.className} ${geistMono.className} bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-slate-100`}>
        {children}
      </body>
    </html>
  );
}
