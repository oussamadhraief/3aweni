import { redirect } from 'next/navigation';
import Link from 'next/link';
import {
  BarChart3,
  HandCoins,
  HeartHandshake,
  LayoutDashboard,
  MessageSquare,
  Settings,
} from 'lucide-react';
import { getSessionUser } from '@/lib/server-api';

const navItems = [
  { href: '/dashboard/stats', label: 'Overview', icon: BarChart3 },
  { href: '/dashboard/fundraisers', label: 'My fundraisers', icon: LayoutDashboard },
  { href: '/dashboard/messages', label: 'Messages', icon: MessageSquare },
  { href: '/dashboard/my-donations', label: 'Donations sent', icon: HandCoins },
  { href: '/dashboard/received-donations', label: 'Donations received', icon: HeartHandshake },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect('/login?from=/dashboard/stats');

  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 md:grid-cols-[14rem_1fr]">
      <aside className="space-y-1 rounded-xl border border-slate-200 bg-white p-3 md:sticky md:top-24 md:self-start">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </aside>
      <section>{children}</section>
    </div>
  );
}
