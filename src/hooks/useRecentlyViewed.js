import { useCallback, useState } from "react";

const STORAGE_KEY = "kr5_recently_viewed_v1";
const MAX_ITEMS = 5;

function readIds() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(Number).filter(Boolean).slice(0, MAX_ITEMS) : [];
  } catch {
    return [];
  }
}

export default function useRecentlyViewed() {
  const [ids, setIds] = useState(readIds);

  const addViewed = useCallback((productId) => {
    const id = Number(productId);
    if (!id) return;
    setIds((prev) => {
      const next = [id, ...prev.filter((x) => x !== id)].slice(0, MAX_ITEMS);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  return { ids, addViewed };
}