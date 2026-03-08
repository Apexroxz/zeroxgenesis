import { useWallet } from '@/lib/wallet-context';
import { TOKENS, fmtPrice, fmtChg } from '@/lib/tokens';

export default function MarketPage() {
  const { prices } = useWallet();

  return (
    <div className="relative z-[1] animate-fade-up max-w-[900px] mx-auto px-4 md:px-5 py-6 md:py-8 pb-[60px]">
      <div className="font-display font-black text-[2rem] tracking-[2px] mb-1.5">LIVE MARKET</div>
      <div className="font-mono text-[11px] text-muted-foreground tracking-wider mb-6">// REAL-TIME PRICES VIA COINGECKO API</div>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-3">
        {TOKENS.map(t => {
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
