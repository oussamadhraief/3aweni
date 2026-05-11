import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-8 text-sm text-slate-500">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} 3aweni. Crowdfunding for Tunisia.</p>
          <div className="flex gap-4">
            <Link href="/search" className="hover:text-slate-900">
              Browse
            </Link>
            <Link href="/create/type" className="hover:text-slate-900">
              Start a fundraiser
            </Link>
            <Link href="/login" className="hover:text-slate-900">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
