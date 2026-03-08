const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

const ALLOWED_IDS = new Set([
  'bitcoin', 'ethereum', 'solana', 'binancecoin', 'ripple', 'cardano',
  'dogecoin', 'avalanche-2', 'polkadot', 'matic-network', 'chainlink',
  'uniswap', 'litecoin', 'cosmos', 'stellar', 'tron', 'near', 'aptos',
  'arbitrum', 'optimism', 'usd-coin', 'tether', 'dai',
]);



Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Public endpoint - no auth required (permissionless Web3 app)

    const { ids } = await req.json();
    if (!ids || typeof ids !== 'string') {
      return new Response(JSON.stringify({ error: 'Invalid request' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const requested = ids.split(',').map(s => s.trim());
    const safe = requested.filter(id => ALLOWED_IDS.has(id));
    if (safe.length === 0) {
      return new Response(JSON.stringify({ error: 'No valid token ids' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const res = await fetch(
      `https://api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(safe.join(','))}&vs_currencies=usd&include_24hr_change=true`
    );
    const data = await res.json();

    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    console.error('coingecko-prices error:', e);
    return new Response(JSON.stringify({ error: 'Failed to fetch price data' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
