import { Skeleton } from '@/components/ui/skeleton';

type PublicPageSkeletonVariant = 'home' | 'grid' | 'list' | 'article';

function NavbarSkeleton() {
  return (
    <header className="h-16 border-b bg-background">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-4">
        <div className="flex items-center gap-3">
          <Skeleton className="size-9 rounded-full" />
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-4 w-32 rounded-md" />
            <Skeleton className="hidden h-2.5 w-20 rounded-md sm:block" />
          </div>
        </div>
        <div className="hidden items-center gap-2 md:flex">
          <Skeleton className="h-7 w-16 rounded-full" />
          <Skeleton className="h-7 w-20 rounded-full" />
          <Skeleton className="h-7 w-18 rounded-full" />
          <Skeleton className="h-7 w-20 rounded-full" />
        </div>
        <Skeleton className="size-8 rounded-md md:hidden" />
      </div>
    </header>
  );
}

function HeaderBandSkeleton({ maxWidthClass = 'max-w-6xl' }: { maxWidthClass?: string }) {
  return (
    <section className="border-b bg-muted/20 py-8 md:py-10">
      <div className={`mx-auto flex ${maxWidthClass} flex-wrap items-end justify-between gap-4 px-4`}>
        <div className="flex max-w-2xl flex-col gap-2">
          <Skeleton className="h-3 w-36 rounded-md" />
          <Skeleton className="h-8 w-56 rounded-md sm:w-72" />
          <Skeleton className="h-4 w-64 rounded-md sm:w-96" />
        </div>
        <Skeleton className="h-9 w-36 rounded-md" />
      </div>
    </section>
  );
}

function FilterPillsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton key={i} className={`h-8 rounded-full ${i === 0 ? 'w-20' : 'w-24'}`} />
      ))}
    </div>
  );
}

export function HomeContentSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-8 md:py-12">
      {/* Hero banner */}
      <Skeleton className="h-72 w-full rounded-xl md:h-80" />

      {/* 4-col stats strip */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex flex-col gap-2 rounded-xl border border-border/75 bg-card p-5">
            <Skeleton className="h-7 w-16 rounded-md" />
            <Skeleton className="h-4 w-24 rounded-md" />
          </div>
        ))}
      </div>

      {/* Sambutan split */}
      <div className="grid items-center gap-6 rounded-xl border border-border/75 bg-card p-6 md:grid-cols-[200px_1fr] md:p-8">
        <Skeleton className="mx-auto size-40 rounded-2xl md:mx-0 md:size-48" />
        <div className="flex flex-col gap-3">
          <Skeleton className="h-3 w-32 rounded-md" />
          <Skeleton className="h-7 w-64 rounded-md" />
          <Skeleton className="h-4 w-full rounded-md" />
          <Skeleton className="h-4 w-11/12 rounded-md" />
          <Skeleton className="h-4 w-4/5 rounded-md" />
          <Skeleton className="mt-2 h-9 w-32 rounded-md" />
        </div>
      </div>

      {/* 4-col compact card grid */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-44 rounded-md" />
          <Skeleton className="h-4 w-24 rounded-md" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="flex flex-col overflow-hidden rounded-xl border border-border/75 bg-card"
            >
              <Skeleton className="aspect-16/10 w-full rounded-none" />
              <div className="flex flex-col gap-2 p-4">
                <Skeleton className="h-4 w-4/5 rounded-md" />
                <Skeleton className="h-3.5 w-3/5 rounded-md" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PublicPageSkeleton({ variant = 'grid' }: { variant?: PublicPageSkeletonVariant }) {
  return (
    <div className="min-h-svh bg-background">
      <NavbarSkeleton />

      {variant === 'home' && <HomeContentSkeleton />}

      {variant === 'grid' && (
        <>
          <HeaderBandSkeleton maxWidthClass="max-w-6xl" />
          <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 md:py-10">
            <FilterPillsSkeleton count={4} />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="flex flex-col overflow-hidden rounded-xl border border-border/75 bg-card"
                >
                  <Skeleton className="aspect-16/10 w-full rounded-none" />
                  <div className="flex flex-col gap-2.5 p-5">
                    <Skeleton className="h-5 w-3/4 rounded-md" />
                    <Skeleton className="h-4 w-1/2 rounded-md" />
                  </div>
                </div>
              ))}
            </div>
          </main>
        </>
      )}

      {variant === 'list' && (
        <>
          <HeaderBandSkeleton maxWidthClass="max-w-5xl" />
          <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8 md:py-10">
            <FilterPillsSkeleton count={4} />
            <div className="flex flex-col gap-3.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="flex flex-col gap-4 rounded-xl border border-border/75 bg-card p-4 sm:flex-row sm:items-center"
                >
                  <Skeleton className="size-16 shrink-0 rounded-lg" />
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <Skeleton className="h-5 w-2/3 rounded-md" />
                    <Skeleton className="h-3.5 w-1/2 rounded-md" />
                    <Skeleton className="h-3.5 w-5/6 rounded-md" />
                  </div>
                </div>
              ))}
            </div>
          </main>
        </>
      )}

      {variant === 'article' && (
        <>
          <HeaderBandSkeleton maxWidthClass="max-w-4xl" />
          <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-8 md:py-12">
            <Skeleton className="h-64 w-full rounded-xl sm:h-80" />
            <div className="flex flex-col gap-3">
              <Skeleton className="h-4 w-full rounded-md" />
              <Skeleton className="h-4 w-11/12 rounded-md" />
              <Skeleton className="h-4 w-full rounded-md" />
              <Skeleton className="h-4 w-4/5 rounded-md" />
              <Skeleton className="mt-2 h-4 w-full rounded-md" />
              <Skeleton className="h-4 w-5/6 rounded-md" />
              <Skeleton className="h-4 w-2/3 rounded-md" />
            </div>
          </main>
        </>
      )}
    </div>
  );
}
