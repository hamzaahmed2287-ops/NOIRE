"use client";

import { collection, getDocs, doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";

export const ADMIN_STORAGE_KEY = "noire_super_admin_v1";
export const DEFAULT_STORE_PRODUCTS = [];

export async function fetchProductsFromFirestore(includeInactive = false) {
  try {
    const snap = await getDocs(collection(db, "products"));
    const list = snap.docs.map((d, idx) => {
      const raw = d.data() || {};
      const priceVal = Number(raw.priceEgp ?? raw.price ?? 0);
      return {
        ...raw,
        id: raw.id || d.id,
        slug: raw.slug || raw.id || d.id,
        priceEgp: priceVal,
        price: priceVal,
        active: raw.active !== false && raw.visible !== false,
        visible: raw.visible !== false && raw.active !== false,
        sortOrder: raw.sortOrder ?? idx + 1,
      };
    });

    if (includeInactive) return list;
    return list.filter((p) => p.active !== false && p.visible !== false);
  } catch (err) {
    console.error("Firestore fetchProducts error:", err);
    return [];
  }
}

export async function fetchProductBySlugFromFirestore(slugOrId) {
  if (!slugOrId) return null;
  const target = String(slugOrId).trim().toLowerCase();

  try {
    const all = await fetchProductsFromFirestore(true);
    const found = all.find(
      (item) =>
        String(item.slug || "").toLowerCase() === target ||
        String(item.id || "").toLowerCase() === target
    );
    if (found) return found;

    const directRef = doc(db, "products", String(slugOrId));
    const directSnap = await getDoc(directRef);
    if (directSnap.exists()) {
      const raw = directSnap.data() || {};
      const priceVal = Number(raw.priceEgp ?? raw.price ?? 0);
      return {
        ...raw,
        id: raw.id || directSnap.id,
        slug: raw.slug || raw.id || directSnap.id,
        priceEgp: priceVal,
        price: priceVal,
      };
    }

    return null;
  } catch (err) {
    console.error("Firestore fetchProductBySlug error:", err);
    return null;
  }
}

export function getStorefrontProducts(includeInactive = false) {
  if (typeof window === "undefined") return DEFAULT_STORE_PRODUCTS;
  try {
    const raw = window.localStorage.getItem(ADMIN_STORAGE_KEY);
    if (!raw) return DEFAULT_STORE_PRODUCTS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed?.products)) return DEFAULT_STORE_PRODUCTS;
    if (includeInactive) return parsed.products;
    return parsed.products.filter(
      (item) => item && item.active !== false && item.visible !== false
    );
  } catch {
    return DEFAULT_STORE_PRODUCTS;
  }
}

export function getProductBySlugFromStore(slug) {
  const list = getStorefrontProducts(true);
  return (
    list.find(
      (item) =>
        String(item.slug || "").toLowerCase() === String(slug || "").toLowerCase() ||
        String(item.id || "").toLowerCase() === String(slug || "").toLowerCase()
    ) || null
  );
}