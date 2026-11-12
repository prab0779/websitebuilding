import { useState, useEffect, useCallback } from "react";
import { supabase } from "../lib/supabase";
import { Item } from "../types/Item";

const CACHE_KEY = "aotr_items_cache_v5";
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes
const BATCH_SIZE = 1000; // PostgREST default max

const SELECT_COLS = `
  id, name, value, demand, rate_of_change, prestige, status,
  obtained_from, gem_tax, gold_tax, category, rarity, emoji
`;

function transform(data: any[]): Item[] {
  const seen = new Set<string>();
  return (data || []).filter(row => {
    // Guard against duplicate rows (same id or same name+category) from stale caches or re-fetches
    const key = `${row.id}|${String(row.name).toLowerCase()}|${row.category}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).map(row => ({
    id: row.id,
    name: row.name,
    value: Number(row.value) || 0,
    demand: row.demand,
    rateOfChange: row.rate_of_change,
    prestige: row.prestige,
    status: row.status,
    obtainedFrom: row.obtained_from,
    gemTax: row.gem_tax,
    goldTax: row.gold_tax,
    category: row.category,
    rarity: row.rarity,
    emoji: row.emoji,
  }));
}

function dedupe(items: Item[]): Item[] {
  const seen = new Set<string>();
  return items.filter(i => {
    const key = `${i.id}|${i.name.toLowerCase()}|${i.category}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function getCache(): Item[] | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { data, timestamp } = JSON.parse(raw);
    if (Date.now() - timestamp > CACHE_TTL) {
      localStorage.removeItem(CACHE_KEY);
      return null;
    }
    return dedupe(data as Item[]);
  } catch {
    localStorage.removeItem(CACHE_KEY);
    return null;
  }
}

function setCache(items: Item[]) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ data: items, timestamp: Date.now() }));
  } catch {}
}

async function fetchAllItems(): Promise<Item[]> {
  const all: Item[] = [];
  let offset = 0;

  while (true) {
    const { data, error } = await supabase
      .from("items")
      .select(SELECT_COLS)
      .order("value", { ascending: false })
      .range(offset, offset + BATCH_SIZE - 1);

    if (error) throw error;

    all.push(...transform(data ?? []));

    if ((data?.length ?? 0) < BATCH_SIZE) break;
    offset += BATCH_SIZE;
  }

  return all;
}

export const useItems = () => {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (bust = false) => {
    if (bust) localStorage.removeItem(CACHE_KEY);

    const cached = bust ? null : getCache();
    if (cached) {
      setItems(cached);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const all = dedupe(await fetchAllItems());
      setCache(all);
      setItems(all);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch items");
    } finally {
      setLoading(false);
    }
  }, []);

  const refresh = useCallback(() => load(true), [load]);

  useEffect(() => { load(); }, []);

  const createItem = useCallback(async (data: Omit<Item, 'id'>) => {
    const id = crypto.randomUUID();
    const row = {
      id,
      name: data.name,
      value: data.value,
      demand: data.demand,
      rate_of_change: data.rateOfChange,
      prestige: data.prestige,
      status: data.status,
      obtained_from: data.obtainedFrom || 'Unknown',
      gem_tax: data.gemTax ?? null,
      gold_tax: data.goldTax ?? null,
      category: data.category,
      rarity: data.rarity ?? null,
      emoji: data.emoji,
    };

    const { error: err } = await supabase.from("items").insert(row);
    if (err) return { error: err.message };

    localStorage.removeItem(CACHE_KEY);
    setItems(prev => [{ ...data, id }, ...prev]);
    return { error: null };
  }, []);

  const updateItem = useCallback(async (id: string, data: Partial<Item>) => {
    const row: Record<string, any> = {};
    if (data.name !== undefined) row.name = data.name;
    if (data.value !== undefined) row.value = data.value;
    if (data.demand !== undefined) row.demand = data.demand;
    if (data.rateOfChange !== undefined) row.rate_of_change = data.rateOfChange;
    if (data.prestige !== undefined) row.prestige = data.prestige;
    if (data.status !== undefined) row.status = data.status;
    if (data.obtainedFrom !== undefined) row.obtained_from = data.obtainedFrom;
    if (data.gemTax !== undefined) row.gem_tax = data.gemTax;
    if (data.goldTax !== undefined) row.gold_tax = data.goldTax;
    if (data.category !== undefined) row.category = data.category;
    if (data.rarity !== undefined) row.rarity = data.rarity;
    if (data.emoji !== undefined) row.emoji = data.emoji;

    const { error: err } = await supabase.from("items").update(row).eq("id", id);
    if (err) return { error: err.message };

    localStorage.removeItem(CACHE_KEY);
    setItems(prev => prev.map(i => i.id === id ? { ...i, ...data } : i));
    return { error: null };
  }, []);

  const deleteItem = useCallback(async (id: string) => {
    const { error: err } = await supabase.from("items").delete().eq("id", id);
    if (err) return { error: err.message };

    localStorage.removeItem(CACHE_KEY);
    setItems(prev => prev.filter(i => i.id !== id));
    return { error: null };
  }, []);

  return { items, loading, error, refresh, createItem, updateItem, deleteItem };
};
