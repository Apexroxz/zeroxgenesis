import { useState, useMemo, memo, useCallback } from 'react';
import { Search, Star, ArrowUpDown, LayoutGrid, List } from 'lucide-react';
import { useWallet } from '@/lib/wallet-context';
import { TOKENS, fmtPrice, fmtChg } from '@/lib/tokens';
import { useWatchlist } from '@/hooks/use-watchlist';

type SortKey = 'name' | 'price' | 'change';
type SortDir = 'asc' | 'desc';

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: 'name', label: 'Name' },
  { key: 'price', label: 'Price' },
  { key: 'change', label: '24h %' },
];

const TokenCard = memo(function TokenCard({ t, p, isFav, isLoggedIn, onToggle }: {
  t: typeof TOKENS[0];
  p: { usd: number; chg: number };
  isFav: boolean;
  isLoggedIn: boolean;
  onToggle: () => void;
}) {
  const up = p.chg >= 0;
  return (
    <div className="bg-card border border-border rounded-xl p-4 transition-colors cursor-default hover:border-primary/25 relative group">
      {isLoggedIn && (
        <button
          onClick={onToggle}
          className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity"
          title={isFav ? 'Remove from watchlist' : 'Add to watchlist'}
        >
          <Star
            size={16}
            className={isFav ? 'fill-primary text-primary' : 'text-muted-foreground hover:text-primary'}
          />
        </button>
      )}
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2.5">
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center text-lg border"
            style={{ background: t.color + '22', color: t.color, borderColor: t.color + '44' }}
          >
            {t.icon}
          </div>
          <div>
            <div className="font-display font-bold text-base tracking-wider">{t.sym}</div>
            <div className="font-mono text-[9px] text-muted-foreground">{t.name}</div>
          </div>
        </div>
        <span className={`font-mono text-[11px] px-2.5 py-[3px] rounded ${up ? 'text-success bg-success-dim' : 'text-destructive bg-destructive/10'}`}>
          {fmtChg(p.chg)}
        </span>
      </div>
      <div className="font-mono text-lg">{fmtPrice(p.usd)}</div>
    </div>
  );
});

const TokenRow = memo(function TokenRow({ t, p, isFav, isLoggedIn, onToggle }: {
  t: typeof TOKENS[0];
  p: { usd: number; chg: number };
  isFav: boolean;
  isLoggedIn: boolean;
  onToggle: () => void;
}) {
  const up = p.chg >= 0;
  return (
    <div className="flex items-center gap-3 px-4 py-3 border-b border-border last:border-b-0 hover:bg-muted/40 transition-colors">
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center text-sm border shrink-0"
        style={{ background: t.color + '22', color: t.color, borderColor: t.color + '44' }}
      >
        {t.icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-display font-bold text-sm tracking-wider">{t.sym}</div>
        <div className="font-mono text-[9px] text-muted-foreground truncate">{t.name}</div>
      </div>
      <div className="font-mono text-sm text-right min-w-[80px]">{fmtPrice(p.usd)}</div>
      <span className={`font-mono text-[11px] px-2.5 py-[3px] rounded min-w-[70px] text-center ${up ? 'text-success bg-success-dim' : 'text-destructive bg-destructive/10'}`}>
        {fmtChg(p.chg)}
      </span>
      {isLoggedIn && (
        <button onClick={onToggle} className="shrink-0" title={isFav ? 'Remove from watchlist' : 'Add to watchlist'}>
          <Star size={14} className={isFav ? 'fill-primary text-primary' : 'text-muted-foreground hover:text-primary'} />
        </button>
      )}
    </div>
  );
});

type ViewMode = 'grid' | 'list';

export default function MarketPage() {
  const { prices, pricesLoading } = useWallet();
  const { favorites, toggle, isLoggedIn } = useWatchlist();
  const [query, setQuery] = useState('');
  const [showFavOnly, setShowFavOnly] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [sortDir, setSortDir] = useState<SortDir>('asc');

  const handleSort = useCallback((key: SortKey) => {
    setSortKey(prev => {
      if (prev === key) {
        setSortDir(d => d === 'asc' ? 'desc' : 'asc');
        return key;
      }
      setSortDir(key === 'price' || key === 'change' ? 'desc' : 'asc');
      return key;
    });
  }, []);

  const lowerQuery = query.toLowerCase();
  const filtered = useMemo(() => {
    const list = TOKENS.filter(t => {
      const matchesSearch =
        t.sym.toLowerCase().includes(lowerQuery) ||
        t.name.toLowerCase().includes(lowerQuery);
      const matchesFav = !showFavOnly || favorites.has(t.sym);
      return matchesSearch && matchesFav;
    });

    return list.sort((a, b) => {
      let cmp = 0;
      const pa = prices[a.sym] || { usd: 0, chg: 0 };
      const pb = prices[b.sym] || { usd: 0, chg: 0 };

      switch (sortKey) {
        case 'name': cmp = a.sym.localeCompare(b.sym); break;
        case 'price': cmp = pa.usd - pb.usd; break;
        case 'change': cmp = pa.chg - pb.chg; break;
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [lowerQuery, showFavOnly, favorites, prices, sortKey, sortDir]);

  // Stable toggle callbacks per token
  const handleToggle = useCallback((sym: string) => toggle(sym), [toggle]);

  return (
    <div className="relative z-[1] animate-fade-up max-w-[900px] mx-auto px-4 md:px-5 py-6 md:py-8 pb-[80px] md:pb-[60px]">
      <div className="font-display font-black text-[2rem] tracking-[2px] mb-1.5">LIVE MARKET</div>
      <div className="font-mono text-[11px] text-muted-foreground tracking-wider mb-6">// REAL-TIME PRICES VIA COINGECKO API</div>

      <div className="flex gap-3 mb-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search token..."
            className="w-full bg-card border border-border rounded-xl pl-10 pr-4 py-2.5 font-mono text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-colors"
          />
        </div>
        {isLoggedIn && (
          <button
            onClick={() => setShowFavOnly(f => !f)}
            className={`flex items-center gap-2 px-4 rounded-xl border font-mono text-xs tracking-wider transition-colors ${
              showFavOnly
                ? 'bg-primary/15 border-primary/40 text-primary'
                : 'bg-card border-border text-muted-foreground hover:border-primary/25'
            }`}
          >
            <Star size={14} className={showFavOnly ? 'fill-primary' : ''} />
            WATCHLIST
          </button>
        )}
      </div>

      {/* Sort + View toggle */}
      <div className="flex items-center gap-2 mb-5">
        <ArrowUpDown size={13} className="text-muted-foreground" />
        <span className="font-mono text-[10px] text-muted-foreground tracking-wider mr-1">SORT:</span>
        {SORT_OPTIONS.map(opt => {
          const active = sortKey === opt.key;
          return (
            <button
              key={opt.key}
              onClick={() => handleSort(opt.key)}
              className={`font-mono text-[10px] tracking-wider px-2.5 py-1 rounded-lg border transition-colors ${
                active
                  ? 'bg-primary/15 border-primary/40 text-primary'
                  : 'bg-card border-border text-muted-foreground hover:border-primary/25'
              }`}
            >
              {opt.label} {active && (sortDir === 'asc' ? '↑' : '↓')}
            </button>
          );
        })}
        <div className="ml-auto flex items-center gap-1">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-1.5 rounded-lg border transition-colors ${
              viewMode === 'grid'
                ? 'bg-primary/15 border-primary/40 text-primary'
                : 'bg-card border-border text-muted-foreground hover:border-primary/25'
            }`}
            title="Grid view"
          >
            <LayoutGrid size={14} />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-1.5 rounded-lg border transition-colors ${
              viewMode === 'list'
                ? 'bg-primary/15 border-primary/40 text-primary'
                : 'bg-card border-border text-muted-foreground hover:border-primary/25'
            }`}
            title="List view"
          >
            <List size={14} />
          </button>
        </div>
      </div>

      {pricesLoading && (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-3 mb-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-card border border-border rounded-xl p-4 animate-pulse">
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-9 h-9 rounded-full bg-muted" />
                <div className="flex-1">
                  <div className="w-12 h-4 bg-muted rounded mb-1" />
                  <div className="w-16 h-2.5 bg-muted/60 rounded" />
                </div>
              </div>
              <div className="w-20 h-5 bg-muted rounded" />
            </div>
          ))}
        </div>
      )}

      {filtered.length === 0 && !pricesLoading && (
        <div className="text-center font-mono text-sm text-muted-foreground py-12">
          {showFavOnly ? 'No favorites yet. Star tokens to add them.' : 'No tokens found.'}
        </div>
      )}

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-3">
          {filtered.map(t => {
            const p = prices[t.sym] || { usd: 0, chg: 0 };
            return (
              <TokenCard
                key={t.sym}
                t={t}
                p={p}
                isFav={favorites.has(t.sym)}
                isLoggedIn={isLoggedIn}
                onToggle={() => handleToggle(t.sym)}
              />
            );
          })}
        </div>
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          {/* List header */}
          <div className="flex items-center gap-3 px-4 py-2.5 border-b border-border bg-muted">
            <div className="w-8 shrink-0" />
            <div className="flex-1 font-mono text-[10px] text-muted-foreground tracking-wider">TOKEN</div>
            <div className="font-mono text-[10px] text-muted-foreground tracking-wider min-w-[80px] text-right">PRICE</div>
            <div className="font-mono text-[10px] text-muted-foreground tracking-wider min-w-[70px] text-center">24H</div>
            {isLoggedIn && <div className="w-[14px] shrink-0" />}
          </div>
          {filtered.map(t => {
            const p = prices[t.sym] || { usd: 0, chg: 0 };
            return (
              <TokenRow
                key={t.sym}
                t={t}
                p={p}
                isFav={favorites.has(t.sym)}
                isLoggedIn={isLoggedIn}
                onToggle={() => handleToggle(t.sym)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
        })}
      </div>
    </div>
  );
}
