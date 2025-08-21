import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { Figtree } from 'next/font/google';
import { cn } from '@/lib/utils';

const figtree = Figtree({
  subsets: ['latin'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  title: 'AintoGH ANC Scheduler',
  description: 'Antenatal Care Local Area Network Scheduler',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={cn('min-h-screen bg-background font-sans antialiased', figtree.variable)}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
