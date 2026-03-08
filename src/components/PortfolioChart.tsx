import { memo, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { BALANCES } from '@/lib/tokens';
import type { PriceInfo } from '@/lib/tokens';

// Generate simulated historical data based on current prices
function generateHistoryData(prices: Record<string, PriceInfo>) {
  const currentTotal = Object.entries(BALANCES).reduce(
    (acc, [sym, amt]) => acc + amt * (prices[sym]?.usd || 0), 0
  );
  
  const days = 30;
  const data = [];
  
  for (let i = days; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    // Simulate variance: random walk from ~85-100% of current value
    const noise = Math.sin(i * 0.7) * 0.04 + Math.cos(i * 0.3) * 0.03;
    const trend = (days - i) / days * 0.12; // gradual uptrend
    const factor = 0.88 + trend + noise;
    
    data.push({
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      value: +(currentTotal * factor).toFixed(2),
    });
  }
  
  return data;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-lg px-3 py-2 shadow-lg">
      <div className="font-mono text-[10px] text-muted-foreground">{label}</div>
      <div className="font-mono text-sm font-bold text-foreground">
        ${payload[0].value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </div>
    </div>
  );
};

export const PortfolioChart = memo(function PortfolioChart({ 
  prices 
}: { 
  prices: Record<string, PriceInfo>;
}) {
  const data = useMemo(() => generateHistoryData(prices), [prices]);
  
  const { min, max } = useMemo(() => {
    const values = data.map(d => d.value);
    return { min: Math.min(...values) * 0.98, max: Math.max(...values) * 1.02 };
  }, [data]);

  const isUp = data.length >= 2 && data[data.length - 1].value >= data[0].value;
  const strokeColor = isUp ? 'hsl(var(--success))' : 'hsl(var(--destructive))';
  const fillId = 'portfolioGradient';

  return (
    <div className="bg-card border border-border rounded-[14px] overflow-hidden">
      <div className="flex items-center justify-between px-[18px] py-3.5 border-b border-border bg-muted">
        <span className="font-mono text-[11px] tracking-[2px] text-muted-foreground uppercase">
          // PORTFOLIO · 30D
        </span>
        <span className={`font-mono text-[10px] ${isUp ? 'text-success' : 'text-destructive'}`}>
          {isUp ? '▲' : '▼'} {((data[data.length - 1].value / data[0].value - 1) * 100).toFixed(2)}%
        </span>
      </div>
      <div className="px-2 pt-4 pb-2 h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={strokeColor} stopOpacity={0.2} />
                <stop offset="100%" stopColor={strokeColor} stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="date"
              tick={{ fontSize: 9, fill: 'hsl(var(--muted-foreground))' }}
              axisLine={false}
              tickLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              domain={[min, max]}
              hide
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="value"
              stroke={strokeColor}
              strokeWidth={2}
              fill={`url(#${fillId})`}
              dot={false}
              activeDot={{ r: 4, strokeWidth: 2, fill: 'hsl(var(--background))' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
});
