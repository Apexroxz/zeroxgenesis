import { useNavigate } from 'react-router-dom';
import { useWallet } from '@/lib/wallet-context';
import { TOKENS, BALANCES, fmtPrice, fmtChg } from '@/lib/tokens';
import { motion } from 'framer-motion';
import { ArrowUpRight, ArrowLeftRight, BarChart3, Copy, RefreshCw } from 'lucide-react';
import PageTransition from '@/components/PageTransition';

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};
const fadeItem = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { wallet, prices, pricesCached, pricesLoading, txHistory, copyAddr, refreshPrices } = useWallet();

  const totalBalance = Object.entries(BALANCES).reduce((acc, [sym, amt]) => {
    return acc + amt * (prices[sym]?.usd || 0);
  }, 0);

  const miniPriceSyms = ['BTC', 'ETH', 'SOL', 'BNB', 'XRP'];

  return (
    <PageTransition>
      <div className="relative z-[1] pb-[80px] md:pb-5">
        {/* Hero Balance */}
        <div className="px-5 md:px-7 pt-8 md:pt-10 pb-6">
          <div className="font-mono text-[10px] text-muted-foreground tracking-[3px] uppercase flex items-center gap-2 mb-2">
            Portfolio Balance
            {pricesCached && (
              <span className="text-[9px] text-accent-foreground bg-accent px-1.5 py-0.5 rounded-full">(cached)</span>
            )}
          </div>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="font-display font-black text-[clamp(2.6rem,6vw,4rem)] tracking-tight leading-none"
          >
            $<span className="text-primary">{(wallet ? totalBalance : 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </motion.div>
          {!wallet && (
            <div className="font-mono text-xs text-muted-foreground mt-2">Connect wallet to view balance</div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-4 gap-2.5 px-5 md:px-7 pb-6 md:flex md:gap-3 md:flex-wrap">
          {[
            { icon: <ArrowUpRight size={20} />, label: 'Send', action: () => navigate('/send') },
            { icon: <ArrowLeftRight size={20} />, label: 'Swap', action: () => navigate('/swap') },
            { icon: <BarChart3 size={20} />, label: 'Market', action: () => navigate('/market') },
            { icon: <Copy size={20} />, label: 'Receive', action: copyAddr },
          ].map((a, i) => (
            <motion.div
              key={a.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 + 0.15 }}
              onClick={a.action}
              className="glass-card flex flex-col items-center gap-2 px-4 py-4 rounded-2xl cursor-pointer transition-all min-w-[76px] hover:border-primary/40 hover:-translate-y-0.5 active:scale-95"
            >
              <span className="text-primary">{a.icon}</span>
              <span className="font-mono text-[9px] text-muted-foreground tracking-wider uppercase">{a.label}</span>
            </motion.div>
          ))}
        </div>

        {/* Main Grid */}
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 gap-4 px-5 md:px-7 pb-6"
        >
          {/* Holdings */}
          <motion.div variants={fadeItem}>
            <GlassCard
              title="Holdings"
              action={pricesLoading ? undefined : 'Refresh'}
              actionIcon={<RefreshCw size={10} className={pricesLoading ? 'animate-spin' : ''} />}
              loadingAction={pricesLoading}
              onAction={refreshPrices}
            >
              {Object.entries(BALANCES).map(([sym, amt]) => {
                const tk = TOKENS.find(t => t.sym === sym);
                const p = prices[sym] || { usd: 0, chg: 0 };
                const val = (amt * p.usd).toFixed(2);
                const up = p.chg >= 0;
                return (
                  <div key={sym} className="flex items-center justify-between py-3 border-b border-border/50 last:border-b-0">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center text-base border"
                        style={{ background: (tk?.color || '#333') + '18', color: tk?.color, borderColor: (tk?.color || '#fff') + '30' }}
                      >
                        {tk?.icon}
                      </div>
                      <div>
                        <div className="font-display font-bold text-[15px] tracking-wider">{sym}</div>
                        <div className="font-mono text-[10px] text-muted-foreground">{tk?.name}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-sm font-medium">{amt}</div>
                      <div className="font-mono text-[10px] text-muted-foreground">${val}</div>
                      <div className={`font-mono text-[10px] ${up ? 'text-success' : 'text-destructive'}`}>{fmtChg(p.chg)}</div>
                    </div>
                  </div>
                );
              })}
            </GlassCard>
          </motion.div>

          {/* Transactions */}
          <motion.div variants={fadeItem}>
            <GlassCard title="Recent Activity" action="Explorer ↗">
              {txHistory.map((tx, i) => (
                <div key={i} className="flex items-center justify-between py-3 border-b border-border/50 last:border-b-0">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm ${
                    tx.dir === 'out' ? 'bg-destructive/10 text-destructive' : 'bg-success-dim text-success'
                  }`}>
                    {tx.dir === 'out' ? '↗' : '↙'}
                  </div>
                  <div className="flex-1 mx-3">
                    <div className="font-mono text-xs">{tx.addr}</div>
                    <div className="font-mono text-[10px] text-muted-foreground mt-0.5">{tx.time}</div>
                  </div>
                  <div className="text-right">
                    <div className={`font-mono text-xs font-medium ${tx.dir === 'out' ? 'text-destructive' : 'text-success'}`}>{tx.amt}</div>
                    <a href={`https://etherscan.io/tx/${tx.hash}`} target="_blank" rel="noopener noreferrer" className="font-mono text-[9px] text-primary hover:underline block no-underline mt-0.5">
                      {tx.hash} ↗
                    </a>
                  </div>
                </div>
              ))}
            </GlassCard>
          </motion.div>

          {/* Live Prices */}
          <motion.div variants={fadeItem}>
            <GlassCard title="Trending" action="See All →" onAction={() => navigate('/market')}>
              {miniPriceSyms.map(sym => {
                const tk = TOKENS.find(t => t.sym === sym);
                const p = prices[sym] || { usd: 0, chg: 0 };
                const up = p.chg >= 0;
                return (
                  <div key={sym} className="flex items-center justify-between py-2.5 border-b border-border/50 last:border-b-0">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-sm border"
                        style={{ background: (tk?.color || '#333') + '18', color: tk?.color, borderColor: (tk?.color || '#fff') + '30' }}
                      >
                        {tk?.icon}
                      </div>
                      <div>
                        <div className="font-display font-bold text-sm tracking-wider">{sym}</div>
                        <div className="font-mono text-[9px] text-muted-foreground">{tk?.name}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs">{fmtPrice(p.usd)}</span>
                      <span className={`font-mono text-[10px] px-2 py-0.5 rounded-full ${up ? 'text-success bg-success-dim' : 'text-destructive bg-destructive/10'}`}>
                        {fmtChg(p.chg)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </GlassCard>
          </motion.div>

          {/* Security */}
          <motion.div variants={fadeItem}>
            <GlassCard title="Security" badge="● Active">
              {[
                { icon: '🔐', title: 'Non-Custodial', sub: 'You hold your keys' },
                { icon: '🛡️', title: 'Encrypted', sub: 'TLS 1.3 + wallet signing' },
                { icon: '⛓️', title: 'On-chain', sub: 'Every tx is immutable' },
              ].map(s => (
                <div key={s.title} className="flex items-center justify-between py-2.5">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-success-dim text-success border border-success/15">
                      {s.icon}
                    </div>
                    <div>
                      <div className="font-display font-bold text-[13px] tracking-wider">{s.title}</div>
                      <div className="font-mono text-[10px] text-muted-foreground">{s.sub}</div>
                    </div>
                  </div>
                  <span className="text-success font-mono text-xs">✓</span>
                </div>
              ))}
            </GlassCard>
          </motion.div>
        </motion.div>
      </div>
    </PageTransition>
  );
}

function GlassCard({ title, action, actionIcon, badge, onAction, loadingAction, children }: {
  title: string;
  action?: string;
  actionIcon?: React.ReactNode;
  badge?: string;
  onAction?: () => void;
  loadingAction?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="glass-card rounded-2xl overflow-hidden">
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-border/50">
        <span className="font-mono text-[10px] tracking-[2px] text-muted-foreground uppercase">{title}</span>
        {loadingAction ? (
          <span className="font-mono text-[10px] text-primary tracking-wider flex items-center gap-1.5">
            {actionIcon}
            Loading…
          </span>
        ) : action ? (
          <span className="font-mono text-[10px] text-primary cursor-pointer tracking-wider hover:underline flex items-center gap-1" onClick={onAction}>
            {actionIcon}{action}
          </span>
        ) : null}
        {badge && <span className="font-mono text-[10px] text-success">{badge}</span>}
      </div>
      <div className="px-5 py-4">{children}</div>
    </div>
  );
}
