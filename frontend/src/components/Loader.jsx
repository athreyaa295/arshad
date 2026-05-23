export function Loader({ size = 'md', text }) {
  const sizeMap = { sm: 'w-5 h-5 border-2', md: 'w-10 h-10 border-3', lg: 'w-16 h-16 border-4' };
  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <div className={`${sizeMap[size]} rounded-full border-dark-600 border-t-brand-500 animate-spin`} />
      {text && <p className="text-dark-400 text-sm animate-pulse">{text}</p>}
    </div>
  );
}

export function PageLoader({ text = 'Loading...' }) {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Loader size="lg" text={text} />
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="card overflow-hidden">
      <div className="aspect-[4/3] skeleton" />
      <div className="p-4 space-y-2">
        <div className="h-3 skeleton rounded w-1/3" />
        <div className="h-4 skeleton rounded w-full" />
        <div className="h-4 skeleton rounded w-4/5" />
        <div className="h-4 skeleton rounded w-1/2" />
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 8 }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
      {Array(count).fill(null).map((_, i) => <SkeletonCard key={i} />)}
    </div>
  );
}

export default Loader;
