import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CATEGORY_LABELS, FUNDRAISER_CATEGORIES } from '@3aweni/shared';
import { TrendingFundraisers } from '@/components/fundraisers/TrendingFundraisers';

export default function HomePage() {
  return (
    <div>
      <section className="bg-gradient-to-br from-brand-50 via-white to-brand-100">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 md:grid-cols-2 md:items-center">
          <div>
            <h1 className="text-4xl font-bold leading-tight text-slate-900 md:text-5xl">
              Raise funds for what matters.
            </h1>
            <p className="mt-4 text-lg text-slate-600">
              Start a 3aweni fundraiser in minutes and rally your community around a cause,
              an emergency, or a dream.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/create/type">
                <Button size="lg">Start a fundraiser</Button>
              </Link>
              <Link href="/search">
                <Button size="lg" variant="outline">
                  Browse fundraisers
                </Button>
              </Link>
            </div>
          </div>
          <div className="hidden md:block">
            <Card className="p-6">
              <h3 className="mb-3 text-lg font-semibold">Trending this week</h3>
              <TrendingFundraisers />
            </Card>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16">
        <h2 className="text-2xl font-bold">Discover by category</h2>
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          {FUNDRAISER_CATEGORIES.map((cat) => (
            <Link key={cat} href={`/discover/${cat}`}>
              <Card className="h-full transition hover:shadow-md">
                <CardContent className="py-6">
                  <p className="text-lg font-medium capitalize">{CATEGORY_LABELS[cat]}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-slate-100">
        <div className="mx-auto max-w-7xl px-4 py-16 md:grid md:grid-cols-3 md:gap-10">
          <HowStep number={1} title="Tell your story">
            Share who you are raising money for and what the funds are used for.
          </HowStep>
          <HowStep number={2} title="Share your link">
            Every donation and kind word gets you closer to your goal.
          </HowStep>
          <HowStep number={3} title="Receive funds">
            Track progress, thank donors, and withdraw once you are ready.
          </HowStep>
        </div>
      </section>
    </div>
  );
}

function HowStep({
  number,
  title,
  children,
}: {
  number: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-6 md:mb-0">
      <div className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand text-white">
        {number}
      </div>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-2 text-slate-600">{children}</p>
    </div>
  );
}
