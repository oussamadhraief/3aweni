import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CATEGORY_LABELS, FUNDRAISER_CATEGORIES, type FundraiserCategory } from '@3aweni/shared';
import { serverFetch } from '@/lib/server-api';
import { FundraiserCard, FundraiserCardData } from '@/components/fundraisers/FundraiserCard';

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const category = (await params).category as FundraiserCategory;
  if (!FUNDRAISER_CATEGORIES.includes(category)) notFound();

  const data = await serverFetch<{ items: FundraiserCardData[] }>(
    `/api/fundraisers/category/${category}`,
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <nav className="mb-6 text-sm text-slate-500">
        <Link href="/" className="hover:text-slate-900">
          Home
        </Link>
        <span> / </span>
        <span>Discover</span>
        <span> / </span>
        <span className="capitalize">{CATEGORY_LABELS[category]}</span>
      </nav>
      <h1 className="mb-6 text-3xl font-bold">{CATEGORY_LABELS[category]}</h1>
      {data.items.length === 0 ? (
        <p className="text-slate-500">No fundraisers in this category yet.</p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {data.items.map((f) => (
            <FundraiserCard key={f._id} fundraiser={f} />
          ))}
        </div>
      )}
    </div>
  );
}
