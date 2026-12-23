import '../styles/globals.css';
import type { Metadata } from 'next';
import '@fontsource-variable/inter';
import { Toaster } from 'sonner';
import { getSessionUser } from '@/lib/server-api';
import { AuthProvider } from '@/contexts/AuthProvider';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export const metadata: Metadata = {
  title: '3aweni — Crowdfunding for Tunisia',
  description: 'Start or support fundraisers that matter to your community.',
  icons: { icon: '/favicon.ico' },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();

  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">
        <AuthProvider initialUser={user}>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <Toaster position="top-right" richColors />
        </AuthProvider>
      </body>
    </html>
  );
}
