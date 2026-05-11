import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { formatCurrency, truncate } from '@/lib/utils';

export interface FundraiserCardData {
  _id: string;
  title: string;
  image?: string | null;
  state: string;
  goal: number;
  description?: string | null;
  collectedAmount?: number;
}

export function FundraiserCard({ fundraiser }: { fundraiser: FundraiserCardData }) {
  const progress = fundraiser.collectedAmount
    ? Math.min(100, Math.round((fundraiser.collectedAmount / fundraiser.goal) * 100))
    : 0;
  return (
    <Link href={`/fundraisers/${fundraiser._id}`}>
      <Card className="h-full overflow-hidden transition hover:shadow-md">
        <div className="aspect-video overflow-hidden bg-slate-200">
          {fundraiser.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={fundraiser.image}
              alt={fundraiser.title}
              className="h-full w-full object-cover transition group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-slate-400">
              No image
            </div>
          )}
        </div>
        <CardContent className="space-y-2 p-4">
          <p className="line-clamp-2 font-semibold">{fundraiser.title}</p>
          {fundraiser.description && (
            <p className="line-clamp-2 text-sm text-slate-500">
              {truncate(fundraiser.description, 110)}
            </p>
          )}
          <div className="text-xs text-slate-500">{fundraiser.state}</div>
          <div className="h-1.5 w-full overflow-hidden rounded bg-slate-200">
            <div className="h-full bg-brand" style={{ width: `${progress}%` }} />
          </div>
          <div className="flex items-center justify-between text-xs text-slate-600">
            <span>
              {formatCurrency(fundraiser.collectedAmount ?? 0)} raised
            </span>
            <span>of {formatCurrency(fundraiser.goal)}</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
