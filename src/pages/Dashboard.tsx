import { useNavigate } from 'react-router-dom';
import { useWallet } from '@/lib/wallet-context';
import { TOKENS, BALANCES, fmtPrice, fmtChg } from '@/lib/tokens';
import { memo, useMemo } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { PortfolioChart } from '@/components/PortfolioChart';
import { ArrowUpRight, ArrowDownLeft, ArrowLeftRight, TrendingUp, Eye, Wallet, Clock } from 'lucide-react';

const MINI_PRICE_SYMS = ['BTC', 'ETH', 'SOL', 'BNB', 'XRP'] as const;
const TOKEN_MAP = new Map(TOKENS.map(t => [t.sym, t]));
const BALANCE_ENTRIES = Object.entries(BALANCES);

export default function Dashboard() {
  const navigate = useNavigate();
  const { wallet, prices, pricesCached, pricesLoading, txHistory, copyAddr, refreshPrices, connectWallet } = useWallet();
  const { user, profile } = useAuth();

  const totalBalance = useMemo(() =>
    BALANCE_ENTRIES.reduce((acc, [sym, amt]) => acc + amt * (prices[sym]?.usd || 0), 0),
    [prices]
  );

  const dailyChange = useMemo(() => {
    const total = BALANCE_ENTRIES.reduce((acc, [sym, amt]) => {
      const p = prices[sym];
      if (!p) return acc;
      return acc + amt * p.usd * (p.chg / 100);
    }, 0);
    return total;
  }, [prices]);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const displayName = profile?.display_name || user?.email?.split('@')[0] || 'anon';

  return (
    <div className="relative z-[1] animate-fade-up pb-24 md:pb-5">
      {/* Greeting + Balance Hero */}
      <div className="px-4 md:px-8 pt-6 md:pt-10 pb-5 md:pb-6">
        <div className="flex items-center gap-3 mb-5 md:mb-6">
          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg shrink-0">
            {displayName[0].toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="text-muted-foreground text-xs md:text-sm">{greeting},</div>
            <div className="font-semibold text-base md:text-lg text-foreground truncate">{displayName}</div>
          </div>
        </div>

        <div className="text-center mb-2">
          <div className="text-muted-foreground text-xs md:text-sm flex items-center justify-center gap-1.5 mb-2">
            Balance <Eye size={14} />
          </div>
          <div className="text-4xl md:text-[clamp(2.5rem,6vw,3.5rem)] font-bold tracking-tight leading-none mb-1">
            ${(wallet ? totalBalance : 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className={`text-sm font-medium ${dailyChange >= 0 ? 'text-success' : 'text-destructive'}`}>
            {dailyChange >= 0 ? '+' : ''}{dailyChange.toFixed(2)}$ · Today
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-3 mt-5 md:mt-6 max-w-sm mx-auto">
          {wallet ? (
            <>
              <button
                onClick={copyAddr}
                className="flex-1 py-3 rounded-2xl bg-primary text-primary-foreground font-semibold text-sm transition-all hover:opacity-90 active:scale-[0.97] border-none cursor-pointer"
              >
                Deposit
              </button>
              <button
                onClick={() => navigate('/send')}
                className="flex-1 py-3 rounded-2xl bg-secondary text-secondary-foreground font-semibold text-sm transition-all hover:opacity-90 active:scale-[0.97] border-none cursor-pointer"
              >
                Send
              </button>
            </>
          ) : (
            <button
              onClick={connectWallet}
              className="flex-1 py-3.5 rounded-2xl bg-primary text-primary-foreground font-semibold text-sm transition-all hover:opacity-90 active:scale-[0.97] border-none cursor-pointer"
            >
              Connect Wallet
            </button>
          )}
        </div>
      </div>

      {/* Portfolio Chart */}
      <div className="px-4 md:px-8 pb-4">
        <PortfolioChart prices={prices} />
      </div>

      {/* Quick Actions */}
      <div className="px-4 md:px-8 pb-4">
        <div className="grid grid-cols-4 gap-2">
          {[
            { icon: ArrowUpRight, label: 'Send', path: '/send', color: 'text-primary' },
            { icon: ArrowDownLeft, label: 'Receive', action: copyAddr, color: 'text-success' },
            { icon: ArrowLeftRight, label: 'Swap', path: '/swap', color: 'text-accent-foreground' },
            { icon: TrendingUp, label: 'Invest', path: '/invest', color: 'text-primary' },
          ].map(a => (
            <button
              key={a.label}
              onClick={() => a.path ? navigate(a.path) : a.action?.()}
              className="flex flex-col items-center gap-1.5 md:gap-2 py-3 rounded-2xl bg-card border border-border hover:border-primary/30 transition-all active:scale-95 cursor-pointer"
            >
              <div className={`w-9 h-9 md:w-10 md:h-10 rounded-full bg-muted flex items-center justify-center ${a.color}`}>
                <a.icon size={18} />
              </div>
              <span className="text-[10px] md:text-xs text-muted-foreground font-medium">{a.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Watchlist */}
      <div className="px-4 md:px-8 pb-4">
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-4 md:px-5 py-3 border-b border-border">
            <span className="font-semibold text-sm">Watchlist</span>
            <button onClick={() => navigate('/market')} className="text-xs text-primary font-medium hover:underline bg-transparent border-none cursor-pointer">Edit</button>
          </div>
          <div className="flex gap-2.5 md:gap-3 p-3 md:p-4 overflow-x-auto scrollbar-none">
            {MINI_PRICE_SYMS.map(sym => {
              const tk = TOKEN_MAP.get(sym);
              const p = prices[sym] || { usd: 0, chg: 0 };
              const up = p.chg >= 0;
              return (
                <div
                  key={sym}
                  className="min-w-[120px] md:min-w-[140px] bg-muted/50 border border-border rounded-xl p-3 md:p-3.5 flex-shrink-0 cursor-pointer hover:border-primary/30 transition-all active:scale-[0.97]"
                  onClick={() => navigate('/market')}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div
                      className="w-6 h-6 md:w-7 md:h-7 rounded-full flex items-center justify-center text-xs border"
                      style={{ background: (tk?.color || '#333') + '22', color: tk?.color, borderColor: (tk?.color || '#fff') + '33' }}
                    >
                      {tk?.icon}
                    </div>
                    <span className="font-semibold text-xs md:text-sm">{sym}</span>
                  </div>
                  <div className="font-semibold text-sm md:text-base">{fmtPrice(p.usd)}</div>
                  <div className={`text-[10px] md:text-xs font-medium ${up ? 'text-success' : 'text-destructive'}`}>
                    {up ? '▲' : '▼'} {Math.abs(p.chg).toFixed(2)}%
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Holdings */}
      <div className="px-4 md:px-8 pb-4">
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-4 md:px-5 py-3 border-b border-border">
            <span className="font-semibold text-sm">Holdings</span>
            {!pricesLoading && (
              <button onClick={refreshPrices} className="text-xs text-primary font-medium hover:underline bg-transparent border-none cursor-pointer">↻ Refresh</button>
            )}
          </div>
          <div className="divide-y divide-border">
            {BALANCE_ENTRIES.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 px-5 text-center">
                <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-3">
                  <Wallet size={20} className="text-muted-foreground" />
                </div>
                <p className="text-sm font-medium text-muted-foreground mb-1">No holdings yet</p>
                <p className="text-xs text-muted-foreground/70">Connect your wallet and deposit tokens to see them here</p>
              </div>
            ) : (
              BALANCE_ENTRIES.map(([sym, amt]) => {
                const tk = TOKEN_MAP.get(sym);
                const p = prices[sym] || { usd: 0, chg: 0 };
                const val = (amt * p.usd).toFixed(2);
                const up = p.chg >= 0;
                return (
                  <div key={sym} className="flex items-center justify-between px-4 md:px-5 py-3 md:py-3.5">
                    <div className="flex items-center gap-2.5 md:gap-3 min-w-0">
                      <div
                        className="w-8 h-8 md:w-9 md:h-9 rounded-full flex items-center justify-center text-sm md:text-base border shrink-0"
                        style={{ background: (tk?.color || '#333') + '22', color: tk?.color, borderColor: (tk?.color || '#fff') + '33' }}
                      >
                        {tk?.icon}
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-sm">{sym}</div>
                        <div className="text-[11px] text-muted-foreground truncate">{tk?.name}</div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-semibold text-sm">${val}</div>
                      <div className={`text-[11px] ${up ? 'text-success' : 'text-destructive'}`}>{fmtChg(p.chg)}</div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Activity */}
      <div className="px-4 md:px-8 pb-4">
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-4 md:px-5 py-3 border-b border-border">
            <span className="font-semibold text-sm">Activity</span>
            <span className="text-xs text-primary font-medium">View All</span>
          </div>
          <div className="divide-y divide-border">
            {txHistory.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 px-5 text-center">
                <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-3">
                  <Clock size={20} className="text-muted-foreground" />
                </div>
                <p className="text-sm font-medium text-muted-foreground mb-1">No activity yet</p>
                <p className="text-xs text-muted-foreground/70">Your transactions will appear here</p>
              </div>
            ) : (
              txHistory.slice(0, 3).map((tx, i) => (
                <div key={i} className="flex items-center gap-3 px-4 md:px-5 py-3 md:py-3.5">
                  <div className={`w-8 h-8 md:w-9 md:h-9 rounded-full flex items-center justify-center text-sm shrink-0 ${
                    tx.dir === 'out' ? 'bg-destructive/10 text-destructive' : 'bg-success/10 text-success'
                  }`}>
                    {tx.dir === 'out' ? <ArrowUpRight size={16} /> : <ArrowDownLeft size={16} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm">{tx.dir === 'out' ? 'Sent' : 'Received'}</div>
                    <div className="text-[11px] text-muted-foreground">{tx.time}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className={`font-medium text-sm ${tx.dir === 'out' ? 'text-destructive' : 'text-success'}`}>{tx.amt}</div>
                    <div className="text-[10px] text-muted-foreground">{tx.addr}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
