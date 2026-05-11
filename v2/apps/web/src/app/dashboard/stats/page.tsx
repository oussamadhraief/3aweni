'use client';

import { useEffect, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { api } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency, formatRelativeTime } from '@/lib/utils';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler);

interface Stats {
  weeklyReceived: number[];
  totalDonations: number;
  totalFundraisers: number;
  totalMoneySent: number;
  totalMoneyReceived: number;
  messages: Array<{ _id: string; name: string; message: string; createdAt: string }>;
  lastFiveDonationsReceived: Array<{
    _id: string;
    amount: number;
    createdAt: string;
    user?: { name?: string } | null;
  }>;
}

export default function DashboardStatsPage() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    api
      .get<Stats>('/api/me/stats')
      .then((res) => setStats(res.data))
      .catch(() => setStats(null));
  }, []);

  if (!stats) return <p className="text-slate-500">Loading...</p>;

  const chartData = {
    labels: ['5 weeks ago', '4 weeks ago', '3 weeks ago', '2 weeks ago', 'This week'],
    datasets: [
      {
        label: 'Money received',
        data: stats.weeklyReceived,
        borderColor: '#0f766e',
        backgroundColor: 'rgba(15,118,110,0.15)',
        fill: true,
        tension: 0.3,
      },
    ],
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Overview</h1>
      <div className="grid gap-4 md:grid-cols-4">
        <KpiCard label="Total received" value={formatCurrency(stats.totalMoneyReceived)} />
        <KpiCard label="Total sent" value={formatCurrency(stats.totalMoneySent)} />
        <KpiCard label="Donations received" value={String(stats.totalDonations)} />
        <KpiCard label="Fundraisers" value={String(stats.totalFundraisers)} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Donations over the last 5 weeks</CardTitle>
        </CardHeader>
        <CardContent>
          <Line data={chartData} />
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent donations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {stats.lastFiveDonationsReceived.length === 0 ? (
              <p className="text-sm text-slate-500">No donations yet.</p>
            ) : (
              stats.lastFiveDonationsReceived.map((d) => (
                <div key={d._id} className="flex items-center justify-between text-sm">
                  <p>{d.user?.name ?? 'Anonymous'}</p>
                  <p className="font-semibold text-brand">{formatCurrency(d.amount)}</p>
                  <p className="text-xs text-slate-400">{formatRelativeTime(d.createdAt)}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Recent messages</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {stats.messages.length === 0 ? (
              <p className="text-sm text-slate-500">Inbox empty.</p>
            ) : (
              stats.messages.map((m) => (
                <div key={m._id} className="text-sm">
                  <p className="font-semibold">{m.name}</p>
                  <p className="line-clamp-2 text-slate-500">{m.message}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function KpiCard({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardContent className="py-6">
        <p className="text-sm text-slate-500">{label}</p>
        <p className="mt-1 text-2xl font-bold">{value}</p>
      </CardContent>
    </Card>
  );
}
