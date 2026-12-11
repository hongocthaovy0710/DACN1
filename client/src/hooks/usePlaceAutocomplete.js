import { useEffect, useState } from "react";
import { searchPlaces } from "@/services/geoapifyApi";

export default function usePlaceAutocomplete(
  query,
  { enabled = true, delay = 500 } = {},
) {
  const [result, setResult] = useState({ query: "", items: [] });
  useEffect(() => {
    if (!enabled || !query.trim()) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const items = await searchPlaces(query, { signal: controller.signal });
        if (!controller.signal.aborted) setResult({ query, items });
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Place search failed:", error);
          setResult({ query, items: [] });
        }
      }
    }, delay);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, enabled, delay]);
  return {
    suggestions: enabled && result.query === query ? result.items : [],
    clearSuggestions: () => setResult({ query, items: [] }),
  };
}
