import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'Bezpieczna winda',
  description: 'O której wyjść z domu, żeby nie spotkać sąsiada w windzie.',
};

export const viewport: Viewport = { themeColor: '#6f757b' };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="pl">
      <body>{children}</body>
    </html>
  );
}
