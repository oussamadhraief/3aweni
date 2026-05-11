'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthProvider';
import { Button } from '@/components/ui/button';
import { LogOut, PlusCircle, LayoutDashboard } from 'lucide-react';

export function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push('/');
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-2xl font-bold text-brand">3aweni</span>
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          <Link href="/search" className="text-sm text-slate-600 hover:text-slate-900">
            Search
          </Link>
          <Link href="/discover/health" className="text-sm text-slate-600 hover:text-slate-900">
            Discover
          </Link>
          <Link href="/create/type" className="text-sm text-slate-600 hover:text-slate-900">
            Start a fundraiser
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Button variant="ghost" size="sm" onClick={() => router.push('/create/type')}>
                <PlusCircle className="h-4 w-4" />
                <span className="hidden sm:inline">New</span>
              </Button>
              <Button variant="ghost" size="sm" onClick={() => router.push('/dashboard/stats')}>
                <LayoutDashboard className="h-4 w-4" />
                <span className="hidden sm:inline">Dashboard</span>
              </Button>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" onClick={() => router.push('/login')}>
                Login
              </Button>
              <Button size="sm" onClick={() => router.push('/register')}>
                Sign up
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
