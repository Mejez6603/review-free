import type {Metadata} from 'next';
import './globals.css';
import { AppHeader } from '@/components/app-header';
import { Toaster } from '@/components/ui/toaster';
import { cn } from '@/lib/utils';
import { AnimatedShapes } from '@/components/animated-shapes';

export const metadata: Metadata = {
  title: 'Review Free',
  description: 'Turn any document into an interactive quiz in seconds.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&display=swap" rel="stylesheet" />
      </head>
      <body className={cn("font-body antialiased flex flex-col min-h-svh", "bg-background")}>
        <AppHeader />
        {children}
        <Toaster />
        <AnimatedShapes />
      </body>
    </html>
  );
}
