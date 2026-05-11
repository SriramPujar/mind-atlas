import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Mind Atlas — Visual Consciousness Research OS',
  description: 'An immersive cognitive operating system for mapping consciousness, researching the mind, and visualizing the evolution of thought.',
  keywords: ['consciousness', 'mind mapping', 'thought visualization', 'philosophy', 'neuroscience', 'research'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body style={{ background: 'var(--bg-void)', overflow: 'hidden' }}>
        {children}
      </body>
    </html>
  );
}
