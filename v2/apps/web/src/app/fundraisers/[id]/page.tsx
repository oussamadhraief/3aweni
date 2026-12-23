import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Fundraiser, PublicUser } from '@3aweni/shared';
import { serverFetch } from '@/lib/server-api';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { formatCurrency, formatRelativeTime } from '@/lib/utils';
import { DonationsList } from './DonationsList';
import { ContactOwnerButton } from './ContactOwnerButton';
import { LiveDonationListener } from './LiveDonationListener';

type SingleView = {
  fundraiser: Fundraiser & { user: PublicUser };
  collectedAmount: number;
  totalDonations: number;
  topDonation: { user?: PublicUser | null; amount: number } | null;
  mostRecentDonation: { user?: PublicUser | null; amount: number; createdAt: string } | null;
  firstDonation: { user?: PublicUser | null; amount: number } | null;
};

export default async function FundraiserPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let data: SingleView;
  try {
    data = await serverFetch<SingleView>(`/api/fundraisers/${id}/view`);
  } catch {
    notFound();
  }
  const { fundraiser, collectedAmount, totalDonations } = data!;
  const progress = Math.min(100, Math.round((collectedAmount / fundraiser.goal) * 100));

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <LiveDonationListener fundraiserId={fundraiser.id ?? (fundraiser as unknown as { _id: string })._id} />
      <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <article>
          <div className="aspect-video overflow-hidden rounded-xl bg-slate-200">
            {fundraiser.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={fundraiser.image} alt={fundraiser.title} className="h-full w-full object-cover" />
            )}
          </div>
          <h1 className="mt-6 text-3xl font-bold">{fundraiser.title}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {fundraiser.state} · organized by {(fundraiser.user as PublicUser)?.name ?? 'a 3aweni user'}
          </p>
          {fundraiser.description && (
            <div className="prose prose-slate mt-6 max-w-none whitespace-pre-wrap">
              {fundraiser.description}
            </div>
          )}
          {fundraiser.secondaryImages && fundraiser.secondaryImages.length > 0 && (
            <div className="mt-8 grid grid-cols-2 gap-2 md:grid-cols-3">
              {fundraiser.secondaryImages.map((img) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={img} src={img} alt="" className="aspect-video w-full rounded object-cover" />
              ))}
            </div>
          )}
        </article>

        <aside className="space-y-4">
          <Card>
            <CardContent className="space-y-4 p-6">
              <div>
                <p className="text-3xl font-bold">{formatCurrency(collectedAmount)}</p>
                <p className="text-sm text-slate-500">
                  raised of {formatCurrency(fundraiser.goal)} goal
                </p>
              </div>
              <div className="h-2 w-full overflow-hidden rounded bg-slate-200">
                <div className="h-full bg-brand" style={{ width: `${progress}%` }} />
              </div>
              <p className="text-sm text-slate-500">{totalDonations} donations</p>
              <Link href={`/donate/${(fundraiser as unknown as { _id: string })._id ?? fundraiser.id}`}>
                <Button size="lg" className="w-full">
                  Donate now
                </Button>
              </Link>
              <ContactOwnerButton
                ownerId={
                  ((fundraiser.user as PublicUser)?.id ??
                    ((fundraiser.user as unknown as { _id: string })?._id ?? '')) as string
                }
                ownerName={(fundraiser.user as PublicUser)?.name ?? ''}
              />
            </CardContent>
          </Card>

          <DonationsList fundraiserId={(fundraiser as unknown as { _id: string })._id ?? fundraiser.id} />

          {data.mostRecentDonation && (
            <Card>
              <CardContent className="space-y-1 p-4 text-sm">
                <p className="font-semibold">Most recent donation</p>
                <p>
                  {formatCurrency(data.mostRecentDonation.amount)} ·{' '}
                  {formatRelativeTime(data.mostRecentDonation.createdAt)}
                </p>
              </CardContent>
            </Card>
          )}
        </aside>
      </div>
    </div>
  );
}
