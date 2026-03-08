export function SkeletonTokenCard() {
  return (
    <div className="glass-card rounded-2xl p-4 animate-pulse">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-full bg-muted/50" />
          <div>
            <div className="w-12 h-4 bg-muted/50 rounded mb-1" />
            <div className="w-16 h-2.5 bg-muted/40 rounded" />
          </div>
        </div>
        <div className="w-14 h-5 bg-muted/40 rounded" />
      </div>
      <div className="w-20 h-5 bg-muted/50 rounded" />
    </div>
  );
}

export function SkeletonHolding() {
  return (
    <div className="flex items-center justify-between py-3 animate-pulse">
      <div className="flex items-center gap-2.5">
        <div className="w-10 h-10 rounded-full bg-muted/50" />
        <div>
          <div className="w-10 h-3.5 bg-muted/50 rounded mb-1" />
          <div className="w-14 h-2.5 bg-muted/40 rounded" />
        </div>
      </div>
      <div className="text-right">
        <div className="w-10 h-3 bg-muted/50 rounded mb-1" />
        <div className="w-14 h-2.5 bg-muted/40 rounded" />
      </div>
    </div>
  );
}
