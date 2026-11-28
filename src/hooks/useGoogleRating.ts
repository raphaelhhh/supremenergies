import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

// Last known values, shown while loading or if Google is unreachable.
const FALLBACK = { rating: 5, totalReviews: 22 };

export function formatRating(rating: number) {
  return Number.isInteger(rating) ? `${rating}/5` : `${rating.toFixed(1).replace(".", ",")}/5`;
}

export function useGoogleRating() {
  const { data } = useQuery({
    queryKey: ["google-rating"],
    staleTime: 60 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke<{ rating: number | null; totalReviews: number | null; error?: string }>("google-reviews");
      if (error || !data || data.error) throw new Error("unavailable");
      return data;
    },
  });
  return {
    rating: data?.rating ?? FALLBACK.rating,
    totalReviews: data?.totalReviews ?? FALLBACK.totalReviews,
  };
}
