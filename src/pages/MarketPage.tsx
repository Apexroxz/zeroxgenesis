import { useState } from 'react';
import { Search } from 'lucide-react';
import { useWallet } from '@/lib/wallet-context';
import { TOKENS, fmtPrice, fmtChg } from '@/lib/tokens';

export default function MarketPage() {
  const { prices } = useWallet();
  const [query, setQuery] = useState('');

  const filtered = TOKENS.filter(t =>
    t.sym.toLowerCase().includes(query.toLowerCase()) ||
    t.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="relative z-[1] animate-fade-up max-w-[900px] mx-auto px-4 md:px-5 py-6 md:py-8 pb-[60px]">
      <div className="font-display font-black text-[2rem] tracking-[2px] mb-1.5">LIVE MARKET</div>
      <div className="font-mono text-[11px] text-muted-foreground tracking-wider mb-6">// REAL-TIME PRICES VIA COINGECKO API</div>

      <div className="relative mb-5">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search token..."
          className="w-full bg-card border border-border rounded-xl pl-10 pr-4 py-2.5 font-mono text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-colors"
        />
      </div>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-3">
        {filtered.length === 0 && (
          <div className="col-span-full text-center font-mono text-sm text-muted-foreground py-12">No tokens found.</div>
        )}
        {filtered.map(t => {
          const p = prices[t.sym] || { usd: 0, chg: 0 };
          const up = p.chg >= 0;
          return (
            <div key={t.sym} className="bg-card border border-border rounded-xl p-4 transition-colors cursor-default hover:border-primary/25">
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
        })}
      </div>
    </div>
  );
}
