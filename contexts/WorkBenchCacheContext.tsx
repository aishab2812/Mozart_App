import { WorkbenchItem } from "@/types/api";
import createContextHook from "@nkzw/create-context-hook";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useMemo, useState } from "react";

const CACHE_KEY = "@mozart_workbench_cache";
const MAX_CACHE_ITEMS = 10;

interface WorkbenchCacheState {
  cachedItems: WorkbenchItem[];
  addToCache: (items: WorkbenchItem[]) => Promise<void>;
  clearCache: () => Promise<void>;
  isLoading: boolean;
}

export const [WorkbenchCacheProvider, useWorkbenchCache] = createContextHook((): WorkbenchCacheState => {
  const [cachedItems, setCachedItems] = useState<WorkbenchItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadCache();
  }, []);

  const loadCache = async () => {
    try {
      console.log("[Cache] Loading workbench cache");
      const cached = await AsyncStorage.getItem(CACHE_KEY);
      if (cached) {
        const items = JSON.parse(cached) as WorkbenchItem[];
        console.log(`[Cache] Loaded ${items.length} items from cache`);
        setCachedItems(items);
      }
    } catch (error) {
      console.error("[Cache] Failed to load cache:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const addToCache = useCallback(async (items: WorkbenchItem[]) => {
    try {
      const uniqueItems = Array.from(
        new Map(
          [...items, ...cachedItems]
            .slice(0, MAX_CACHE_ITEMS)
            .map(item => [item.id, item])
        ).values()
      );
      
      const limitedItems = uniqueItems.slice(0, MAX_CACHE_ITEMS);
      console.log(`[Cache] Caching ${limitedItems.length} items`);
      
      await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(limitedItems));
      setCachedItems(limitedItems);
    } catch (error) {
      console.error("[Cache] Failed to add to cache:", error);
    }
  }, [cachedItems]);

  const clearCache = useCallback(async () => {
    try {
      console.log("[Cache] Clearing cache");
      await AsyncStorage.removeItem(CACHE_KEY);
      setCachedItems([]);
    } catch (error) {
      console.error("[Cache] Failed to clear cache:", error);
    }
  }, []);

  return useMemo(() => ({
    cachedItems,
    addToCache,
    clearCache,
    isLoading,
  }), [cachedItems, addToCache, clearCache, isLoading]);
});
