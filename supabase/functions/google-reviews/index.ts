// Edge function: reads SupremEnergies' Google reviews through the linked
// Google Business Profile connection. Public endpoint, 1h in-memory cache.
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/google_business_profile";
const ACCOUNT = "accounts/100410257632790451576";
const LOCATION = "locations/1326176448100640403";
const MAPS_URI = "https://maps.google.com/maps?cid=9174683158014431348";
const STARS: Record<string, number> = { ONE: 1, TWO: 2, THREE: 3, FOUR: 4, FIVE: 5 };
const ONE_HOUR = 60 * 60 * 1000;

let cache: { expiresAt: number; payload: unknown } | null = null;

function originalText(comment?: string): string {
  if (!comment) return "";
  const m = comment.match(/\(Original\)\n([\s\S]*)$/);
  return (m ? m[1] : comment.replace(/^\(Translated by Google\)\s*/, "")).trim();
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    if (cache && cache.expiresAt > Date.now()) {
      return new Response(JSON.stringify({ ...(cache.payload as object), cached: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const lovableKey = Deno.env.get("LOVABLE_API_KEY");
    const gbpKey = Deno.env.get("GOOGLE_BUSINESS_PROFILE_API_KEY");
    if (!lovableKey || !gbpKey) throw new Error("Missing Google Business Profile credentials");

    const res = await fetch(`${GATEWAY_URL}/my_business/v4/${ACCOUNT}/${LOCATION}/reviews?pageSize=20`, {
      headers: { Authorization: `Bearer ${lovableKey}`, "X-Connection-Api-Key": gbpKey },
    });
    if (!res.ok) throw new Error(`Reviews failed [${res.status}]: ${await res.text()}`);
    const data = await res.json();

    const reviews = (data.reviews || [])
      .map((r: any) => ({
        author: r.reviewer?.displayName || "Client Google",
        photo: r.reviewer?.profilePhotoUrl || null,
        rating: STARS[r.starRating] || 5,
        text: originalText(r.comment),
        relativeTime: "",
        publishTime: r.createTime || null,
      }))
      .filter((r: { text: string }) => r.text);

    const payload = {
      name: "SupremEnergies",
      rating: typeof data.averageRating === "number" ? data.averageRating : null,
      totalReviews: typeof data.totalReviewCount === "number" ? data.totalReviewCount : null,
      googleMapsUri: MAPS_URI,
      reviews,
    };
    cache = { expiresAt: Date.now() + ONE_HOUR, payload };
    return new Response(JSON.stringify(payload), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("google-reviews error:", error instanceof Error ? error.message : error);
    return new Response(JSON.stringify({ error: "Google reviews unavailable", reviews: [] }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
