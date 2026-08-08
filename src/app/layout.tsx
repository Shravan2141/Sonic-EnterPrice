import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/components/ThemeProvider';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Sonic Enterprise — 4K CCTV Cameras, Weighing Machines & Biometrics',
  description: 'Leading manufacturer and distributor of 4K IP CCTV surveillance cameras, digital electronic weighing scales, industrial crane scales, and biometric access systems.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <meta name="google-adsense-account" content="ca-pub-4345035291972827" />
        <script
          dangerouslySetInnerHTML={{
            __html: `if(typeof window!=='undefined'){window.__name=window.__name||function(f){return f;};}`,
          }}
        />
      </head>
      <body className={`${inter.className} min-h-screen flex flex-col antialiased selection:bg-zinc-800 selection:text-white dark:selection:bg-white dark:selection:text-zinc-950`}>
        <ThemeProvider attribute={['data-theme', 'class']} defaultTheme="dark" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}

