import { memo } from 'react';
import { ArrowRight, Info } from 'lucide-react';

const EARN_OPTIONS = [
  { sym: 'USDC', name: 'USD Coin', icon: '◈', color: '#2775ca', apy: 2.87 },
  { sym: 'USDT', name: 'Tether', icon: '◇', color: '#26a17b', apy: 1.73 },
  { sym: 'ETH', name: 'Ethereum', icon: '◎', color: '#627eea', apy: 1.36 },
  { sym: 'DAI', name: 'Dai', icon: '◉', color: '#f5ac37', apy: 0.87 },
] as const;

const EarnCard = memo(function EarnCard({ opt }: { opt: typeof EARN_OPTIONS[number] }) {
  return (
    <button className="bg-card border border-border rounded-2xl p-5 flex flex-col items-center gap-3 hover:border-primary/30 transition-all active:scale-[0.97] cursor-pointer">
      <div
        className="w-14 h-14 rounded-full flex items-center justify-center text-2xl border-2"
        style={{ background: opt.color + '18', color: opt.color, borderColor: opt.color + '40' }}
      >
        {opt.icon}
      </div>
      <div className="font-semibold text-base">{opt.sym}</div>
      <div className="px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-semibold">
        {opt.apy}% APY
      </div>
    </button>
  );
});

export default function EarnPage() {
  return (
    <div className="relative z-[1] animate-fade-up max-w-[900px] mx-auto px-5 md:px-8 py-6 md:py-8 pb-[80px] md:pb-[60px]">
      <h1 className="text-3xl font-bold mb-6">Earn</h1>

      {/* Hero banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/80 to-primary-dark p-6 pb-8 mb-6">
        <div className="absolute -right-8 -bottom-8 w-40 h-40 rounded-full bg-primary-foreground/10 blur-2xl" />
        <div className="absolute right-12 top-6 w-20 h-20 rounded-full bg-primary-foreground/8 blur-xl" />
        <h2 className="text-xl font-bold text-primary-foreground mb-2 relative z-10">
          One account to access all yield pools
        </h2>
        <p className="text-sm text-primary-foreground/70 mb-5 relative z-10 max-w-[280px]">
          Earn passive income on your crypto holdings with competitive APY rates.
        </p>
        <div className="flex items-center gap-2 text-primary-foreground relative z-10 cursor-pointer hover:gap-3 transition-all">
          <span className="text-sm font-medium">Learn how it works</span>
          <ArrowRight size={16} />
        </div>
      </div>

      {/* Earn Options */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <span className="font-semibold text-sm">Earn Options</span>
          <button className="text-muted-foreground hover:text-foreground transition-colors">
            <Info size={16} />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3 p-4">
          {EARN_OPTIONS.map(opt => (
            <EarnCard key={opt.sym} opt={opt} />
          ))}
        </div>
      </div>

      {/* Info section */}
      <div className="mt-6 bg-card border border-border rounded-2xl p-5">
        <h3 className="font-semibold text-sm mb-3">How it works</h3>
        <div className="space-y-3">
          {[
            { step: '1', title: 'Select a pool', desc: 'Choose a token and view current APY rates.' },
            { step: '2', title: 'Deposit tokens', desc: 'Deposit your tokens to start earning yield.' },
            { step: '3', title: 'Earn rewards', desc: 'Rewards accrue automatically and compound daily.' },
          ].map(item => (
            <div key={item.step} className="flex items-start gap-3">
              <div className="w-7 h-7 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary text-xs font-bold shrink-0">
                {item.step}
              </div>
              <div>
                <div className="font-medium text-sm">{item.title}</div>
                <div className="text-xs text-muted-foreground">{item.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
