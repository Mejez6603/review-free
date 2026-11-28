import type {Metadata} from 'next';
import './globals.css';
import { AppHeader } from '@/components/layout/app-header';
import { SplashScreen } from '@/components/layout/splash-screen';
import { START_SCRIPT } from '@/lib/splash/start-script';
import { Toaster } from '@/components/ui/toaster';
import { cn } from '@/lib/utils';
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/config/site';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
  },
  twitter: { card: 'summary_large_image' },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  return (
    <html lang="en" className="h-full" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: START_SCRIPT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&display=swap" rel="stylesheet" />
      </head>
      <body className={cn("font-body antialiased flex flex-col min-h-svh", "bg-background")}>
        <SplashScreen />
        <AppHeader />
        {children}
        <Toaster />
      </body>
    </html>
  );
}
