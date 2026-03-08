import { useState, useMemo, memo, useCallback } from 'react';
import { Search, TrendingUp, ChevronRight } from 'lucide-react';
import { useWallet } from '@/lib/wallet-context';
import { TOKENS, fmtPrice, fmtChg } from '@/lib/tokens';

const CATEGORIES = ['All', 'Layer 1', 'DeFi', 'Stablecoins', 'Meme'] as const;

const CATEGORY_MAP: Record<string, string[]> = {
  'Layer 1': ['BTC', 'ETH', 'SOL', 'BNB', 'ADA', 'AVAX', 'DOT', 'NEAR', 'APT', 'ATOM'],
  'DeFi': ['UNI', 'LINK', 'ARB', 'OP'],
  'Stablecoins': ['USDC', 'USDT', 'DAI'],
  'Meme': ['DOGE'],
};

export default function InvestPage() {
  const { prices } = useWallet();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('All');

  const topMovers = useMemo(() =>
    [...TOKENS]
      .filter(t => prices[t.sym]?.chg != null)
      .sort((a, b) => Math.abs(prices[b.sym]?.chg || 0) - Math.abs(prices[a.sym]?.chg || 0))
      .slice(0, 5),
    [prices]
  );

  const trending = useMemo(() =>
    [...TOKENS]
      .filter(t => prices[t.sym]?.usd)
      .sort((a, b) => (prices[b.sym]?.usd || 0) - (prices[a.sym]?.usd || 0))
      .slice(0, 3),
    [prices]
  );

  const filtered = useMemo(() => {
    const lq = query.toLowerCase();
    return TOKENS.filter(t => {
      const matchSearch = !lq || t.sym.toLowerCase().includes(lq) || t.name.toLowerCase().includes(lq);
      const matchCat = category === 'All' || (CATEGORY_MAP[category]?.includes(t.sym));
      return matchSearch && matchCat;
    });
  }, [query, category]);

  return (
    <div className="relative z-[1] animate-fade-up max-w-[900px] mx-auto px-5 md:px-8 py-6 md:py-8 pb-[80px] md:pb-[60px]">
      <h1 className="text-3xl font-bold mb-1">Invest</h1>
      <p className="text-sm text-muted-foreground mb-5">Discover and track crypto assets</p>

      {/* Search */}
      <div className="relative mb-5">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search tokens..."
          className="w-full bg-card border border-border rounded-2xl pl-10 pr-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-colors"
        />
      </div>

      {/* Category tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
              category === cat
                ? 'bg-primary text-primary-foreground'
                : 'bg-card border border-border text-muted-foreground hover:text-foreground'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Trending */}
      {!query && category === 'All' && (
        <>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-sm">Trending</h2>
          </div>
          <div className="flex gap-3 mb-6 overflow-x-auto pb-1">
            {trending.map(t => {
              const p = prices[t.sym] || { usd: 0, chg: 0 };
              const up = p.chg >= 0;
              return (
                <div key={t.sym} className="min-w-[160px] bg-card border border-border rounded-2xl p-4 flex-shrink-0">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">{t.icon}</span>
                    <span className="font-semibold">{t.sym}</span>
                  </div>
                  <div className="font-semibold text-lg">{fmtPrice(p.usd)}</div>
                  <div className={`text-xs font-medium ${up ? 'text-success' : 'text-destructive'}`}>{fmtChg(p.chg)}</div>
                </div>
              );
            })}
          </div>

          {/* Top movers */}
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-sm">Today's Top Movers</h2>
          </div>
          <div className="flex gap-3 mb-6 overflow-x-auto pb-1">
            {topMovers.map(t => {
              const p = prices[t.sym] || { usd: 0, chg: 0 };
              const up = p.chg >= 0;
              return (
                <div key={t.sym} className="flex flex-col items-center min-w-[72px] flex-shrink-0">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-base border mb-1.5"
                    style={{ background: t.color + '22', color: t.color, borderColor: t.color + '44' }}
                  >
                    {t.icon}
                  </div>
                  <span className="text-xs font-medium">{t.sym}</span>
                  <span className={`text-[10px] font-medium ${up ? 'text-success' : 'text-destructive'}`}>{fmtChg(p.chg)}</span>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Token List */}
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-semibold text-sm">{category === 'All' ? 'All Tokens' : category}</h2>
      </div>
      <div className="bg-card border border-border rounded-2xl overflow-hidden divide-y divide-border">
        {filtered.map((t, i) => {
          const p = prices[t.sym] || { usd: 0, chg: 0 };
          const up = p.chg >= 0;
          return (
            <div key={t.sym} className="flex items-center gap-3 px-4 py-3.5 hover:bg-muted/30 transition-colors">
              <span className="text-xs text-muted-foreground w-5 text-right">{i + 1}</span>
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-sm border shrink-0"
                style={{ background: t.color + '22', color: t.color, borderColor: t.color + '44' }}
              >
                {t.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm">{t.name}</div>
                <div className="text-[11px] text-muted-foreground">{t.sym}</div>
              </div>
              <div className="text-right">
                <div className="font-semibold text-sm">{fmtPrice(p.usd)}</div>
                <div className={`text-[11px] font-medium ${up ? 'text-success' : 'text-destructive'}`}>{fmtChg(p.chg)}</div>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="text-center py-12 text-sm text-muted-foreground">No tokens found</div>
        )}
      </div>
    </div>
  );
}
