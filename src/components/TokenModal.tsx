import { TOKENS, fmtPrice, type Token, type PriceInfo } from '@/lib/tokens';

interface TokenModalProps {
  open: boolean;
  prices: Record<string, PriceInfo>;
  onSelect: (token: Token) => void;
  onClose: () => void;
}

export default function TokenModal({ open, prices, onSelect, onClose }: TokenModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[500] flex items-center justify-center"
      onClick={onClose}
    >
      <div
        className="bg-card border border-border-bright rounded-2xl w-[300px] overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.6)] animate-fade-up"
        onClick={e => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-border font-mono text-xs tracking-[2px] uppercase text-muted-foreground">
          Select Token
        </div>
        <div className="max-h-[320px] overflow-y-auto">
          {TOKENS.map(t => (
            <div
              key={t.sym}
              className="flex items-center gap-3 px-5 py-3 cursor-pointer transition-colors hover:bg-muted font-mono text-xs"
              onClick={() => onSelect(t)}
            >
              <span>{t.icon}</span>
              <span className="font-bold w-[50px] text-foreground">{t.sym}</span>
              <span className="text-muted-foreground text-[10px]">{t.name}</span>
              <span className="ml-auto text-primary text-[10px]">{fmtPrice(prices[t.sym]?.usd)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
