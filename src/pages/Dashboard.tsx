import { useNavigate } from 'react-router-dom';
import { useWallet } from '@/lib/wallet-context';
import { TOKENS, BALANCES, fmtPrice, fmtChg } from '@/lib/tokens';
import { memo, useMemo } from 'react';
import { PortfolioChart } from '@/components/PortfolioChart';

const MINI_PRICE_SYMS = ['BTC', 'ETH', 'SOL', 'BNB', 'XRP'] as const;

const ACTIONS = [
  { icon: '↗', label: 'Send', path: '/send' },
  { icon: '⇄', label: 'Swap', path: '/swap' },
  { icon: '◎', label: 'Market', path: '/market' },
] as const;

const SECURITY_ITEMS = [
  { icon: '🔐', title: 'Non-Custodial', sub: 'You hold your keys' },
  { icon: '🛡️', title: 'End-to-End Encrypted', sub: 'TLS 1.3 + wallet signing' },
  { icon: '⛓️', title: 'On-chain Verification', sub: 'Every tx is immutable' },
] as const;

const SECURITY_STRIP = ['🔒 NON-CUSTODIAL', '⛓️ ON-CHAIN', '🌐 CENSORSHIP-RESISTANT', '🔐 ENCRYPTED', '⚡ PERMISSIONLESS'] as const;

// Pre-compute token lookup map
const TOKEN_MAP = new Map(TOKENS.map(t => [t.sym, t]));
const BALANCE_ENTRIES = Object.entries(BALANCES);

export default function Dashboard() {
  const navigate = useNavigate();
  const { wallet, prices, pricesCached, pricesLoading, txHistory, copyAddr, refreshPrices } = useWallet();

  const totalBalance = useMemo(() => 
    BALANCE_ENTRIES.reduce((acc, [sym, amt]) => acc + amt * (prices[sym]?.usd || 0), 0),
    [prices]
  );

  return (
    <div className="relative z-[1] animate-fade-up pb-[80px] md:pb-5">
      {/* Hero */}
      <div className="px-4 md:px-7 pt-8 md:pt-10 pb-5 md:pb-7 flex flex-col gap-1.5">
        <div className="font-mono text-[11px] text-muted-foreground tracking-[2px] uppercase flex items-center gap-2">
          // PORTFOLIO BALANCE
          {pricesCached && (
            <span className="text-[9px] text-accent-foreground bg-accent px-1.5 py-0.5 rounded">(cached)</span>
          )}
        </div>
        <div className="font-display font-black text-[clamp(2.4rem,5vw,3.8rem)] tracking-tight leading-none">
          $<span className="text-primary">{(wallet ? totalBalance : 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
        </div>
        {!wallet && (
          <div className="font-mono text-xs flex items-center gap-2 mt-1">
            <span className="text-success">Connect wallet to view balance</span>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="grid grid-cols-4 gap-2 px-4 md:px-7 pb-5 md:pb-7 md:flex md:gap-2.5 md:flex-wrap">
        {ACTIONS.map(a => (
          <div
            key={a.label}
            onClick={() => navigate(a.path)}
            className="flex flex-col items-center gap-1.5 px-6 py-4 bg-card border border-border rounded-xl cursor-pointer transition-all min-w-[80px] hover:border-primary hover:bg-primary-dim hover:-translate-y-0.5 active:scale-95"
          >
            <span className="text-[1.4rem]">{a.icon}</span>
            <span className="font-mono text-[10px] text-muted-foreground tracking-wider uppercase">{a.label}</span>
          </div>
        ))}
        <div
          onClick={copyAddr}
          className="flex flex-col items-center gap-1.5 px-6 py-4 bg-card border border-border rounded-xl cursor-pointer transition-all min-w-[80px] hover:border-primary hover:bg-primary-dim hover:-translate-y-0.5 active:scale-95"
        >
          <span className="text-[1.4rem]">⎘</span>
          <span className="font-mono text-[10px] text-muted-foreground tracking-wider uppercase">Receive</span>
        </div>
      </div>

      {/* Portfolio Chart */}
      <div className="px-4 md:px-7 pb-3.5">
        <PortfolioChart prices={prices} />
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 px-4 md:px-7 pb-5 md:pb-7">
        <Card
          title="Holdings"
          action={pricesLoading ? undefined : '↻ Refresh'}
          loadingAction={pricesLoading}
          onAction={refreshPrices}
        >
          {BALANCE_ENTRIES.map(([sym, amt]) => {
            const tk = TOKEN_MAP.get(sym);
            const p = prices[sym] || { usd: 0, chg: 0 };
            const val = (amt * p.usd).toFixed(2);
            const up = p.chg >= 0;
            return (
              <div key={sym} className="flex items-center justify-between py-2.5 border-b border-border last:border-b-0">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-[34px] h-[34px] rounded-full flex items-center justify-center text-base border"
                    style={{ background: (tk?.color || '#333') + '22', color: tk?.color, borderColor: (tk?.color || '#fff') + '33' }}
                  >
                    {tk?.icon}
                  </div>
                  <div>
                    <div className="font-display font-bold text-[15px] tracking-wider">{sym}</div>
                    <div className="font-mono text-[10px] text-muted-foreground">{tk?.name}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-[13px]">{amt}</div>
                  <div className="font-mono text-[10px] text-muted-foreground">${val}</div>
                  <div className={`font-mono text-[10px] ${up ? 'text-success' : 'text-destructive'}`}>{fmtChg(p.chg)}</div>
                </div>
              </div>
            );
          })}
        </Card>

        <Card title="Transactions" action="View on Explorer ↗">
          {txHistory.map((tx, i) => (
            <div key={i} className="flex items-center justify-between py-2.5 border-b border-border last:border-b-0">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm border ${
                tx.dir === 'out' ? 'bg-destructive/10 border-destructive/20' : 'bg-success-dim border-success/20'
              }`}>
                {tx.dir === 'out' ? '↗' : '↙'}
              </div>
              <div className="flex-1 mx-2.5">
                <div className="font-mono text-[11px]">{tx.addr}</div>
                <div className="font-mono text-[10px] text-faint mt-0.5">{tx.time}</div>
              </div>
              <div className="text-right">
                <div className={`font-mono text-xs ${tx.dir === 'out' ? 'text-destructive' : 'text-success'}`}>{tx.amt}</div>
                <a href={`https://etherscan.io/tx/${tx.hash}`} target="_blank" rel="noopener noreferrer" className="font-mono text-[9px] text-primary hover:underline mt-0.5 block no-underline">
                  {tx.hash} ↗
                </a>
              </div>
            </div>
          ))}
        </Card>

        <Card title="Live Prices" action="Full Market →" onAction={() => navigate('/market')}>
          {MINI_PRICE_SYMS.map(sym => {
            const tk = TOKEN_MAP.get(sym);
            const p = prices[sym] || { usd: 0, chg: 0 };
            const up = p.chg >= 0;
            return (
              <div key={sym} className="flex items-center justify-between py-2 border-b border-border last:border-b-0">
                <div className="flex items-center gap-2">
                  <span className="text-base">{tk?.icon}</span>
                  <div>
                    <div className="font-display font-bold text-sm tracking-wider">{sym}</div>
                    <div className="font-mono text-[9px] text-muted-foreground">{tk?.name}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs">{fmtPrice(p.usd)}</span>
                  <span className={`font-mono text-[11px] px-2 py-0.5 rounded ${up ? 'text-success bg-success-dim' : 'text-destructive bg-destructive/10'}`}>
                    {fmtChg(p.chg)}
                  </span>
                </div>
              </div>
            );
          })}
        </Card>

        <Card title="Security" badge="● SECURE">
          {SECURITY_ITEMS.map(s => (
            <div key={s.title} className="flex items-center justify-between py-2 last:border-b-0">
              <div className="flex items-center gap-2.5">
                <div className="w-[34px] h-[34px] rounded-full flex items-center justify-center bg-success-dim text-success border border-success/20">
                  {s.icon}
                </div>
                <div>
                  <div className="font-display font-bold text-[13px] tracking-wider">{s.title}</div>
                  <div className="font-mono text-[10px] text-muted-foreground">{s.sub}</div>
                </div>
              </div>
              <span className="text-success font-mono text-[11px]">✓</span>
            </div>
          ))}
        </Card>
      </div>

      {/* Security Strip */}
      <div className="flex items-center justify-center gap-3 md:gap-5 px-4 md:px-7 py-4 mb-2 border-t border-border bg-muted flex-wrap">
        {SECURITY_STRIP.map(s => (
          <div key={s} className="flex items-center gap-1.5 font-mono text-[9px] text-faint tracking-wider">{s}</div>
        ))}
      </div>
    </div>
  );
}

const Card = memo(function Card({ title, action, badge, onAction, loadingAction, children }: {
  title: string;
  action?: string;
  badge?: string;
  onAction?: () => void;
  loadingAction?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-card border border-border rounded-[14px] overflow-hidden">
      <div className="flex items-center justify-between px-[18px] py-3.5 border-b border-border bg-muted">
        <span className="font-mono text-[11px] tracking-[2px] text-muted-foreground uppercase">{title}</span>
        {loadingAction ? (
          <span className="font-mono text-[10px] text-primary tracking-wider flex items-center gap-1.5">
            <svg className="animate-spin w-3 h-3" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Loading…
          </span>
        ) : action ? (
          <span className="font-mono text-[10px] text-primary cursor-pointer tracking-wider hover:underline" onClick={onAction}>
            {action}
          </span>
        ) : null}
        {badge && <span className="font-mono text-[10px] text-success">{badge}</span>}
      </div>
      <div className="px-[18px] py-4">{children}</div>
    </div>
  );
});
