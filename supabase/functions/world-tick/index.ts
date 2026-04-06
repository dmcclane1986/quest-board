import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const DECAY_PER_TICK = 0.5; // per 5-minute tick → ~6/hr

Deno.serve(async (_req: Request) => {
  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // 1. Fetch current house stats
    const { data: stats, error: statsErr } = await supabase
      .from("house_stats")
      .select("*")
      .eq("id", 1)
      .single();

    if (statsErr || !stats) {
      return new Response(JSON.stringify({ error: "house_stats not found" }), { status: 500 });
    }

    // 2. Determine which categories are paused by recently completed bounties
    const now = new Date();
    const { data: pausedBounties } = await supabase
      .from("bounties")
      .select("category, pause_until")
      .gt("pause_until", now.toISOString());

    const pausedCategories = new Set(
      (pausedBounties ?? []).map((b: { category: string }) => b.category)
    );

    // 3. Decay stats (clamped 0–100), skipping paused categories
    const newSanity = pausedCategories.has("Sanity")
      ? stats.current_sanity
      : Math.max(0, stats.current_sanity - DECAY_PER_TICK);

    const newFortitude = pausedCategories.has("Fortitude")
      ? stats.current_fortitude
      : Math.max(0, stats.current_fortitude - DECAY_PER_TICK);

    const newHarmony = pausedCategories.has("Harmony")
      ? stats.current_harmony
      : Math.max(0, stats.current_harmony - DECAY_PER_TICK);

    await supabase
      .from("house_stats")
      .update({
        current_sanity: newSanity,
        current_fortitude: newFortitude,
        current_harmony: newHarmony,
        last_decay_tick: now.toISOString(),
      })
      .eq("id", 1);

    // 4. Market state: close expired windows, randomly open new ones
    const { data: market } = await supabase
      .from("market_state")
      .select("*")
      .eq("id", 1)
      .single();

    if (market) {
      if (market.is_active && market.closes_at && new Date(market.closes_at) <= now) {
        await supabase.from("market_state").update({ is_active: false }).eq("id", 1);
      } else if (!market.is_active) {
        // ~15% chance per tick to open a market event
        if (Math.random() < 0.15) {
          const isBlack = Math.random() < 0.3;
          const durationMs = isBlack ? 10 * 60 * 60 * 1000 : 2 * 60 * 60 * 1000;
          await supabase.from("market_state").update({
            is_active: true,
            market_type: isBlack ? "Black" : "Merchant",
            opens_at: now.toISOString(),
            closes_at: new Date(now.getTime() + durationMs).toISOString(),
          }).eq("id", 1);
        }
      }
    }

    // 5. Auto-expire encounter bounties past their expiry
    await supabase
      .from("bounties")
      .update({ is_completed: true })
      .eq("is_encounter", true)
      .eq("is_completed", false)
      .lt("expires_at", now.toISOString());

    return new Response(
      JSON.stringify({
        ok: true,
        decayed: { sanity: newSanity, fortitude: newFortitude, harmony: newHarmony },
        paused: Array.from(pausedCategories),
      }),
      { headers: { "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500 });
  }
});
