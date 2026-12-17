"use client";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "./supabase";

/** Loads from Supabase with loading and error states. */
export function useData<T>(query: () => PromiseLike<{ data: unknown; error: { message: string } | null }>, deps: unknown[]) {
  const [state, set] = useState<{ data: T | null; error: string; loading: boolean }>({ data: null, error: "", loading: !!supabase });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!supabase) return;
    let live = true;
    set((s) => ({ ...s, loading: true }));
    query().then(({ data, error }) => { if (live) set({ data: data as T, error: error?.message ?? "", loading: false }); });
    return () => { live = false; };
  }, [...deps, tick]);
  return { ...state, reload: useCallback(() => setTick((t) => t + 1), []) };
}
