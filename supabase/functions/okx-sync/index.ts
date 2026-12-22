import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

// Limites OKX: 100 candles por requisição (público), 20 req / 2s por IP.
const OKX_LIMIT = 100;
const REQUEST_INTERVAL_MS = 150;
const MAX_BARS_PER_INTERVAL = 2000;

const INTERVAL_MAP: Record<string, { bar: string; ms: number }> = {
  "1H": { bar: "1H", ms: 3_600_000 },
  "4H": { bar: "4H", ms: 14_400_000 },
  "1D": { bar: "1D", ms: 86_400_000 },
  "1W": { bar: "1W", ms: 604_800_000 },
};

interface OkxCandle {
  ts: number;
  o: string;
  h: string;
  l: string;
  c: string;
  vol: string;
  confirm: string;
}

async function okxRequest(url: string): Promise<OkxCandle[]> {
  let lastError = "";
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch(url, { headers: { "Content-Type": "application/json" } });
      if (res.status === 429) {
        await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
        lastError = "rate limit 429";
        continue;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const body = await res.json();
      if (body.code !== "0") throw new Error(`OKX code ${body.code}: ${body.msg ?? ""}`);
      const rows = (body.data ?? []) as string[][];
      return rows.map((r) => ({
        ts: Number(r[0]),
        o: r[1],
        h: r[2],
        l: r[3],
        c: r[4],
        vol: r[5],
        confirm: r[8],
      }));
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
      await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
    }
  }
  throw new Error(`Falha OKX após retries: ${lastError}`);
}

async function syncInterval(
  supabase: ReturnType<typeof createClient>,
  interval: string
): Promise<{ interval: string; inserted: number; bars: number; oldest: string | null }> {
  const cfg = INTERVAL_MAP[interval];

  // Rebusca toda a janela a cada execução: o upsert traz os candles novos e
  // corrige os que foram salvos antes de fechar.
  const batch: Record<string, unknown>[] = [];
  let newestTs = 0;
  let oldestTs: number | null = null;
  let cursor: number | undefined; // paginação: candles mais antigos que cursor
  let requests = 0;

  while (batch.length < MAX_BARS_PER_INTERVAL && requests < 40) {
    const params = new URLSearchParams({
      instId: "BTC-USDT",
      bar: cfg.bar,
      limit: String(OKX_LIMIT),
    });
    if (cursor) params.set("after", String(cursor));

    const candles = await okxRequest(
      `https://www.okx.com/api/v5/market/history-candles?${params.toString()}`
    );
    requests++;
    if (candles.length === 0) break;

    for (const c of candles) {
      if (c.confirm !== "1") continue; // ignora candle ainda aberto
      batch.push({
        time_interval: interval,
        open_time: new Date(c.ts).toISOString(),
        open_price: c.o,
        high_price: c.h,
        low_price: c.l,
        close_price: c.c,
        volume: c.vol,
      });
      newestTs = Math.max(newestTs, c.ts);
      oldestTs = oldestTs === null ? c.ts : Math.min(oldestTs, c.ts);
    }

    // Paginação: "after" retorna candles mais antigos que o valor informado.
    const oldestInPage = Math.min(...candles.map((c) => c.ts));
    if (cursor === oldestInPage) break;
    cursor = oldestInPage;
    if (candles.length < OKX_LIMIT) break;
    await new Promise((r) => setTimeout(r, REQUEST_INTERVAL_MS));
  }

  if (batch.length > 0) {
    const { error: upsertError } = await supabase
      .from("candles")
      .upsert(batch, { onConflict: "time_interval,open_time" });
    if (upsertError) throw new Error(`Falha ao salvar candles (${interval}): ${upsertError.message}`);
  }

  const nowIso = new Date().toISOString();
  const { error: stateError } = await supabase
    .from("sync_state")
    .upsert(
      {
        source: "okx",
        entity: "candles",
        time_interval: interval,
        last_synced_at: nowIso,
        last_bar_time: newestTs ? new Date(newestTs).toISOString() : null,
        rows_synced: batch.length,
        last_error: null,
      },
      { onConflict: "source,entity,time_interval" }
    );
  if (stateError) throw new Error(`Falha ao registrar sync_state (${interval}): ${stateError.message}`);

  return {
    interval,
    inserted: batch.length,
    bars: batch.length,
    oldest: oldestTs ? new Date(oldestTs).toISOString() : null,
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    // verify_jwt=true garante JWT válido; cadastros públicos estão bloqueados,
    // então apenas o proprietário possui uma conta válida.
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false } }
    );

    const url = new URL(req.url);
    const requested = url.searchParams.get("interval");
    const intervals = requested && INTERVAL_MAP[requested] ? [requested] : Object.keys(INTERVAL_MAP);

    const results: Record<string, unknown>[] = [];
    for (const interval of intervals) {
      try {
        const r = await syncInterval(supabase, interval);
        results.push({ ...r, ok: true });
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        await supabase
          .from("sync_state")
          .upsert(
            {
              source: "okx",
              entity: "candles",
              time_interval: interval,
              last_synced_at: new Date().toISOString(),
              last_error: msg,
            },
            { onConflict: "source,entity,time_interval" }
          );
        results.push({ interval, ok: false, error: msg });
      }
    }

    return new Response(JSON.stringify({ ok: true, results }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ ok: false, error: err instanceof Error ? err.message : String(err) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
